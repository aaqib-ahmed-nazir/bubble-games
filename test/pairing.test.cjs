const assert = require("node:assert/strict");
const test = require("node:test");
const { once } = require("node:events");
const http = require("node:http");
const WS = require("ws");
const { createPairing, attachPairing, local } = require("../lib/pair.cjs");
const { publicOrigin, defaultOrigin } = require("../tools/origin.cjs");

const site = "race.example";
const tv = { kind: "host", code: "DEQ2P4", secret: "7".repeat(32) };
const sdp =
  "v=0\r\no=- 1 1 IN IP4 0.0.0.0\r\ns=-\r\nt=0 0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\na=mid:0\r\n";
const offer = (i = 1) => ({
  kind: "offer",
  code: tv.code,
  secret: i.toString(16).padStart(32, "0"),
  sdp,
});

test("an eight-phone join burst preserves every distinct offer, including after an immediate retry", async () => {
  const cache = local(),
    phones = createPairing(cache),
    host = createPairing(cache);
  await host.request(tv, site);
  const clients = Array.from({ length: 8 }, (_, i) => offer(i + 1));
  const acks = await Promise.all(
    [...clients, ...clients].map((o) => phones.request(o, site)),
  );
  assert.ok(acks.every((a) => a.kind === "sent"));
  const inbox = (await host.request({ ...tv, kind: "poll" }, site)).offers;
  assert.equal(inbox.length, 8);
  assert.equal(new Set(inbox.map((o) => o.client)).size, 8);
  for (const o of inbox)
    assert.deepEqual(Object.keys(o).sort(), ["client", "expires", "sdp"]);
});

test("simultaneous room claims on one instance select one owner and release the queue after a cache error", async () => {
  const cache = local();
  let hiccup = true;
  const api = createPairing({
    ...cache,
    async get(key) {
      if (hiccup) {
        hiccup = false;
        throw Error("test offline");
      }
      return cache.get(key);
    },
  });
  const second = { ...tv, secret: "3".repeat(32) };
  const [first, owned, other] = await Promise.allSettled([
    api.request(tv, site),
    api.request(tv, site),
    api.request(second, site),
  ]);
  assert.equal(first.status, "rejected");
  assert.equal(owned.value.kind, "offers");
  assert.equal(other.value.error, "taken");
  assert.equal((await api.request(second, "preview.example")).kind, "offers");
});

test("pairing accepts only one browser data transport, in both directions", async () => {
  const api = createPairing();
  await api.request(tv, site);
  for (const valid of [
    sdp,
    sdp.replaceAll("\r\n", "\n"),
    sdp.replace("UDP/DTLS/SCTP webrtc-datachannel", "DTLS/SCTP 5000"),
  ]) {
    assert.equal(
      (await api.request({ ...offer(), sdp: valid }, site)).kind,
      "sent",
    );
  }
  for (const invalid of [
    null,
    123,
    "v=0",
    "v=0\r\na=m=application",
    sdp + "m=video 9 RTP/SAVPF 111\r\n",
    sdp + "m=audio 9 RTP/AVP 8\r\n",
    sdp + sdp,
    sdp + "\0",
    sdp + "\rm=audio",
    sdp + "a=" + "é".repeat(6000),
  ]) {
    assert.equal(
      (await api.request({ ...offer(), sdp: invalid }, site)).error,
      "invalid",
    );
    assert.equal(
      (
        await api.request(
          { ...tv, kind: "answer", client: offer().secret, sdp: invalid },
          site,
        )
      ).error,
      "invalid",
    );
  }
});

async function fixture(t, cache) {
  const server = http.createServer((req, res) => handle(req, res));
  const handle = attachPairing(server, cache);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const origin = "http://127.0.0.1:" + server.address().port;
  const sockets = [];
  t.after(() => {
    for (const ws of sockets) ws.terminate();
    server.closeAllConnections();
    server.close();
  });
  const post = (body, headers = {}) =>
    fetch(origin + "/api/pair", {
      method: "POST",
      body: typeof body === "string" ? body : JSON.stringify(body),
      headers: {
        Origin: origin,
        "Content-Type": "application/json",
        ...headers,
      },
    });
  const open = async () => {
    const ws = new WS(origin.replace("http:", "ws:") + "/api/pair", { origin });
    sockets.push(ws);
    await once(ws, "open");
    return ws;
  };
  return { origin, post, open };
}

test(
  "a connected phone can recover one lost offer across instances without changing its identity or data channel",
  { timeout: 6000 },
  async (t) => {
    const cache = local();
    const otherInstance = createPairing(cache);
    const { origin, open } = await fixture(t, cache);
    const site = new URL(origin).host;
    await otherInstance.request(tv, site);
    const phone = await open();
    const submit = async (packet) => {
      const next = once(phone, "message");
      phone.send(JSON.stringify(packet));
      return JSON.parse((await next)[0].toString());
    };
    const inbox = async () =>
      (await otherInstance.request({ ...tv, kind: "poll" }, site)).offers;
    const put = cache.set;
    let missed = false;
    cache.set = async (key, value, opts) => {
      if (!missed && key.startsWith("offers-")) {
        missed = true;
        return;
      }
      return put(key, value, opts);
    };
    assert.equal((await submit(offer())).kind, "sent");
    assert.deepEqual(await inbox(), []);
    phone.send(JSON.stringify(offer(2)));
    assert.equal(
      (await submit({ ...offer(), sdp: sdp.replace("9 UDP", "8 UDP") })).error,
      "invalid",
    );
    assert.deepEqual(await inbox(), []);
    assert.equal((await submit(offer())).kind, "sent");
    assert.equal((await inbox()).length, 1);
    assert.equal((await submit(offer())).error, "invalid");
    assert.equal((await inbox()).length, 1);
  },
);

test(
  "the local signalling HTTP handler checks origin, method, JSON type, byte size and caching",
  { timeout: 6500 },
  async (t) => {
    const { origin, post } = await fixture(t);
    const first = await post(tv, {
      "Content-Type": "application/json; charset=utf-8",
    });
    assert.equal((await first.json()).kind, "offers");
    assert.match(first.headers.get("cache-control"), /no-store/);
    assert.equal(first.headers.get("x-content-type-options"), "nosniff");
    assert.equal(
      (await post(tv, { Origin: "https://unrelated.example" })).status,
      403,
    );
    assert.equal(
      (await post(tv, { "Content-Type": "application/jsonp" })).status,
      403,
    );
    assert.equal(
      (await post(tv, { "Content-Type": "text/plain" })).status,
      403,
    );
    assert.equal((await fetch(origin + "/api/pair")).status, 403);
    assert.equal((await post("{bad json")).status, 400);
    assert.equal((await post({ ...tv, extra: "é".repeat(6700) })).status, 413);
    assert.equal((await post({ ...tv, kind: "poll" })).status, 200);
  },
);

test(
  "local WebSocket pairing passes data only between the current phone and its TV and retires an old transport",
  { timeout: 6000 },
  async (t) => {
    const { open } = await fixture(t);
    const host = await open(),
      one = await open(),
      replacement = await open();
    const read = async (ws) =>
      JSON.parse((await once(ws, "message"))[0].toString());
    const write = (ws, m) => ws.send(JSON.stringify(m));
    let registered = read(host);
    write(host, tv);
    assert.equal((await registered).kind, "offers");
    const connect = async (client) => {
      const offered = read(host),
        ok = read(client);
      write(client, offer());
      assert.equal((await ok).relay, true);
      return (await offered).offers[0].client;
    };
    const id = await connect(one);
    const left = once(one, "close");
    assert.equal(await connect(replacement), id);
    assert.equal((await left)[0], 4001);
    const packet = read(host);
    write(replacement, { kind: "relay", data: "controller ready" });
    assert.deepEqual(await packet, {
      kind: "relay",
      data: "controller ready",
      client: id,
    });
    const ack = read(replacement);
    write(host, { kind: "relay", data: "joined", client: id });
    assert.deepEqual(await ack, { kind: "relay", data: "joined" });
    const ended = once(replacement, "close");
    write(replacement, { kind: "relay", data: "x".repeat(1501) });
    assert.equal((await ended)[0], 1008);
  },
);

test("canonical links use the configured production hostname only", () => {
  assert.equal(publicOrigin(), defaultOrigin);
  assert.equal(
    publicOrigin("https://racing.example/"),
    "https://racing.example/",
  );
  for (const raw of [
    "http://racing.example",
    "https://127.0.0.1",
    "https://192.168.0.50/",
    "https://racing.example/ABC123",
    "https://name@racing.example",
    "https://room.local",
    "https://racing.example/?player=test",
    "https://racing.example/#results",
  ]) {
    assert.throws(() => publicOrigin(raw));
  }
});

test("invite perks count each friend once, never the inviter, and stop at five", async () => {
  const cache = local(),
    api = createPairing(cache);
  const code = "ab".repeat(8),
    pal = (n) => n.toString(16).padStart(16, "0");
  const friend = (n) =>
    api.request({ kind: "friend", code, friend: pal(n) }, site);
  const total = async (where = site) =>
    (await api.request({ kind: "friends", code }, where)).friends;
  assert.equal(await total(), 0);
  await Promise.all([friend(1), friend(1), friend(2)]);
  assert.equal(await total(), 2);
  assert.equal(await total("preview.example"), 0);
  for (const bad of [
    { kind: "friend", code, friend: code },
    { kind: "friend", code },
    { kind: "friend", code: "x", friend: pal(3) },
    { kind: "friends", code: { toString: () => code } },
  ])
    assert.equal((await api.request(bad, site)).error, "invalid");
  for (let i = 3; i < 12; i++) await friend(i);
  assert.equal(await total(), 5);
});

test("a phone hears about rooms on its own connection only, and never on a crowded one", async () => {
  const { createPairing } = require("../lib/pair.cjs");
  const broker = createPairing();
  const key = (n) => String(n).padStart(32, "0");
  const host = (code, net, near = true, site = "a.test") => broker.request({ kind: "host", code, secret: key(code.charCodeAt(5)), near }, site, null, net);
  const near = async (net, site = "a.test") => (await broker.request({ kind: "near" }, site, null, net)).rooms;
  await host("AAAAAB", "1.1.1.1");
  assert.deepEqual(await near("1.1.1.1"), ["AAAAAB"]);
  assert.deepEqual(await near("2.2.2.2"), []);
  assert.deepEqual(await near("1.1.1.1", "b.test"), []);
  assert.deepEqual(await near(""), []);
  await host("AAAAAB", "1.1.1.1", false);
  assert.deepEqual(await near("1.1.1.1"), [], "a locked room is not offered");
  for (const c of "CDEF") await host("AAAAA" + c, "3.3.3.3");
  assert.deepEqual(await near("3.3.3.3"), [], "a carrier or school shares one address");
});
