const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  http = require("node:http"),
  net = require("node:net"),
  { fork } = require("node:child_process"),
  { EventEmitter, once } = require("node:events");
const WS = require("ws");
const { attachRoom } = require("../room.cjs");
const { createPairing, attachPairing, local } = require("../lib/pair.cjs");
const Racer = require("../public/driver.js");

// In-memory socket for unit-level room protocol attacks.
class FakeSocket extends EventEmitter {
  readyState = 1;
  sent = [];
  closeCode = null;
  send(raw) {
    this.sent.push(JSON.parse(raw));
  }
  close(code = 1000) {
    if (this.readyState !== 1) return;
    this.readyState = 3;
    this.closeCode = code;
    this.emit("close");
  }
  say(msg) {
    this.emit("message", Buffer.from(JSON.stringify(msg)), false);
  }
  raw(data, binary = false) {
    this.emit("message", data, binary);
  }
  last(type) {
    return this.sent.filter((m) => m.type === type).at(-1);
  }
}

function makeRoom(code = "ABCD") {
  const rooms = new Map();
  const plug = (controllerOnly = false) => {
    const ws = new FakeSocket();
    attachRoom(ws, rooms, () => code, () => {}, controllerOnly);
    return ws;
  };
  const host = plug(false);
  host.say({ type: "host", code });
  return { rooms, host, plug, code };
}

function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.unref();
    s.on("error", reject);
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
}

async function startServer(t, extraEnv = {}) {
  const port = await freePort();
  assert.notEqual(port, 3000, "test server must never bind port 3000");
  const child = fork("./server.cjs", {
    silent: true,
    env: { ...process.env, PORT: String(port), MOTION_HTTPS: "off", ...extraEnv },
  });
  t.after(() => child.kill());
  await once(child.stdout, "data");
  return { port, origin: "http://127.0.0.1:" + port, child };
}

function rawRequest(port, reqLines) {
  return new Promise((resolve, reject) => {
    const sock = net.connect(port, "127.0.0.1", () => {
      sock.write(reqLines.join("\r\n") + "\r\n\r\n");
    });
    const chunks = [];
    sock.on("data", (d) => chunks.push(d));
    sock.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      const [head, ...rest] = raw.split("\r\n\r\n");
      const [statusLine, ...headerLines] = head.split("\r\n");
      const status = Number(statusLine.split(" ")[1]);
      const headers = {};
      for (const line of headerLines) {
        const idx = line.indexOf(":");
        if (idx > 0) headers[line.slice(0, idx).toLowerCase()] = line.slice(idx + 1).trim();
      }
      resolve({ status, headers, body: rest.join("\r\n\r\n") });
    });
    sock.on("error", reject);
  });
}

// ---- Room protocol: malformed, extreme, nested and prototype-pollution payloads ----

test("room rejects prototype pollution, deeply nested, binary, oversized and wrong-type payloads", () => {
  const { host, plug, rooms, code } = makeRoom();
  const ws = plug(true);

  // Prototype-pollution keys in unjoined and joined messages.
  for (const raw of [
    '{"type":"host","code":"__proto__","__proto__":{"polluted":true}}',
    '{"type":"join","code":"__proto__","id":"player-0001","name":"Evil"}',
    '{"type":"join","code":"constructor","id":"player-0001","name":"Evil"}',
    '{"type":"join","code":"toString","id":"player-0001","name":"Evil"}',
    '{"type":"seats","code":"hasOwnProperty","id":"player-0001"}',
    '{"type":"join","code":"ABCD","id":"player-0001","name":"Alice","__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}}}',
  ]) {
    ws.raw(Buffer.from(raw), false);
  }
  assert.equal(({}).polluted, undefined);
  assert.equal(Object.prototype.polluted, undefined);
  assert.equal(rooms.size, 1);

  // Deeply nested JSON within and above size limits, binary frames, primitives and arrays.
  const deepSmall = '{"a":'.repeat(200) + "1" + "}".repeat(200);
  const deepHuge = '{"a":'.repeat(600) + "1" + "}".repeat(600);
  const before = host.sent.length;
  for (const payload of [
    Buffer.from(deepSmall),
    Buffer.from(deepHuge),
    Buffer.from("[]"),
    Buffer.from("[1,2,3]"),
    Buffer.from("123"),
    Buffer.from('"hello"'),
    Buffer.from("true"),
    Buffer.from("false"),
    Buffer.from("null"),
    Buffer.from("{not-json"),
    Buffer.from("x".repeat(1501)),
    null,
    undefined,
  ]) {
    ws.raw(payload, false);
  }
  // Binary frame must be ignored even if valid JSON bytes.
  ws.raw(Buffer.from(JSON.stringify({ type: "pad", x: 1, y: 1, a: true, b: true })), true);
  assert.equal(host.sent.length, before);

  // Host oversized payload (>16384 bytes) is dropped.
  const hostSentBefore = ws.sent.length;
  host.raw(Buffer.from(JSON.stringify({ type: "pad", id: "player-0001", v: { l: "show", note: "a".repeat(17000) } })), false);
  assert.equal(ws.sent.length, hostSentBefore);
  assert.equal(({}).polluted, undefined);
});

test("room clamps and sanitises NaN, Infinity, huge numbers and wrong types in inputs", () => {
  const { host, plug, code } = makeRoom();
  const ws = plug(true);
  ws.say({ type: "join", code, id: "player-0001", name: "Tester" });
  host.sent.length = 0;

  // JSON cannot encode NaN/Infinity directly, so test extremes, null, strings, objects and arrays.
  ws.say({ type: "pad", x: 1e308, y: -1e308, a: "true", b: 1 });
  assert.deepEqual(host.last("pad"), { type: "pad", id: "player-0001", x: 1, y: -1, a: false, b: false });

  ws.say({ type: "pad", x: null, y: {}, a: [], b: true });
  assert.deepEqual(host.last("pad"), { type: "pad", id: "player-0001", x: 0, y: 0, a: false, b: true });

  // Inject huge exponent that JSON.parse turns into Infinity!
  ws.raw(Buffer.from('{"type":"pad","x":1e500,"y":-1e500,"a":true,"b":false}'), false);
  assert.deepEqual(host.last("pad"), { type: "pad", id: "player-0001", x: 0, y: 0, a: true, b: false });

  ws.raw(Buffer.from('{"type":"input","turn":1e500,"gas":1,"brake":"true","drift":{},"auto":[],"use":"yes","paw":1}'), false);
  assert.deepEqual(host.last("input"), {
    type: "input",
    id: "player-0001",
    turn: 0,
    use: false,
    gas: false,
    brake: false,
    drift: false,
    auto: false,
  });

  ws.raw(Buffer.from('{"type":"input","turn":-1e308,"gas":true,"paw":true}'), false);
  assert.equal(host.last("input").turn, -1);
  assert.equal(host.last("input").paw, true);

  // Pick edge cases including huge exponent (-> Infinity) and negative t.
  const countBefore = host.sent.length;
  for (const raw of [
    '{"type":"pick","n":1e500,"t":1}',
    '{"type":"pick","n":0,"t":1e500}',
    '{"type":"pick","n":0,"t":-1}',
    '{"type":"pick","n":0,"t":1000001}',
    '{"type":"pick","n":64,"t":0}',
    '{"type":"pick","n":null,"t":0}',
  ]) {
    ws.raw(Buffer.from(raw), false);
  }
  assert.equal(host.sent.length, countBefore);
  ws.say({ type: "pick", n: 0, t: 0 });
  ws.say({ type: "pick", n: 63, t: 1e6 });
  assert.equal(host.sent.length, countBefore + 2);

  // Ink edge cases: negative coords, Infinity, wrong types, non-array array-like.
  const inkBefore = host.sent.length;
  for (const raw of [
    '{"type":"ink","p":[-1,0],"c":0,"w":0}',
    '{"type":"ink","p":[1e500,0],"c":0,"w":0}',
    '{"type":"ink","p":{"0":1,"1":2,"length":2},"c":0,"w":0}',
    '{"type":"ink","p":[1,2],"c":-1,"w":0}',
    '{"type":"ink","p":[1,2],"c":0,"w":-1}',
    '{"type":"ink","p":[1,2],"c":1.5,"w":0}',
    '{"type":"ink","clear":1}',
  ]) {
    ws.raw(Buffer.from(raw), false);
  }
  assert.equal(host.sent.length, inkBefore);

  // Look non-array and kart out-of-range / NaN / Infinity.
  const miscBefore = host.sent.length;
  ws.say({ type: "look", look: { 0: 1, 1: 1, 2: 1, 3: 1, length: 4 } });
  ws.raw(Buffer.from('{"type":"kart","kit":1e500}'), false);
  ws.say({ type: "kart", kit: 6 });
  ws.say({ type: "kart", kit: 1.5 });
  ws.say({ type: "kart", kit: null });
  assert.equal(host.sent.length, miscBefore);
});

test("room sanitises control, HTML, emoji, RTL, zero-width and very long names", () => {
  const { host, plug, code } = makeRoom();

  // Control-only, bidi-only and whitespace-only names must be rejected.
  for (const bad of ["", "   ", "\x00\x07\x1b", "\u202e\u202a\u200b\ufeff\u2066", "\r\n\t"]) {
    const ws = plug(true);
    ws.say({ type: "join", code, id: "badname-0001", name: bad });
    assert.match(ws.sent.at(-1).error, /Enter a racer name/);
  }

  // Long HTML/script/control/RTL string is stripped of controls/bidi and capped to 12 codepoints.
  const htmlPhone = plug(true);
  htmlPhone.say({
    type: "join",
    code,
    id: "html-player1",
    name: "\u202e<script>\x00alert(1)</script>" + "A".repeat(400),
  });
  const joinedHtml = htmlPhone.last("joined");
  assert.ok(joinedHtml);
  assert.ok(Array.from(joinedHtml.name).length <= 12);
  assert.equal(/[\p{Cf}\p{Cc}\p{Cs}]/u.test(joinedHtml.name), false);

  // Astral-plane emojis: 20 cats slice cleanly to 12 without producing lone surrogates.
  const emojiPhone = plug(true);
  emojiPhone.say({ type: "join", code, id: "emoji-play01", name: "🐱".repeat(20) });
  const joinedEmoji = emojiPhone.last("joined");
  assert.ok(joinedEmoji);
  assert.equal(Array.from(joinedEmoji.name).length, 12);
  assert.equal(joinedEmoji.name.isWellFormed(), true);

  // ZWJ family emoji has Cf joiners removed without leaving lone surrogates.
  const zwj = Racer.nickname("👨‍👩‍👧‍👦".repeat(6));
  assert.ok(Array.from(zwj).length <= 12);
  assert.equal(zwj.isWellFormed(), true);

  // Fullwidth / zero-width / case / whitespace variants collide as duplicate names.
  const alice = plug(true);
  alice.say({ type: "join", code, id: "alice-id-001", name: "Alice" });
  assert.equal(alice.last("joined").name, "Alice");
  for (const variant of ["ALICE", "  alice  ", "Ａｌｉｃｅ", "Al\u200bice", "Al\u202eice"]) {
    const dup = plug(true);
    dup.say({ type: "join", code, id: "dup-id-00001", name: variant });
    assert.match(dup.sent.at(-1).error, /already racing/, `expected duplicate rejection for ${JSON.stringify(variant)}`);
  }
});

test("room enforces rate limits for unjoined sockets, joined controllers and hosts", () => {
  // Unjoined socket flood (>35/s) -> closed 4008.
  const { rooms, host, plug, code } = makeRoom();
  const unjoined = plug(true);
  for (let i = 0; i < 40 && unjoined.readyState === 1; i++) {
    unjoined.say({ type: "seats", code, id: "flood-id-001" });
  }
  assert.equal(unjoined.closeCode, 4008);

  // Joined phone flooding unparseable JSON (>210/s) -> closed 4008 before JSON.parse work.
  const phone = plug(true);
  phone.say({ type: "join", code, id: "flood-id-002", name: "Spam" });
  assert.equal(phone.last("joined").id, "flood-id-002");
  for (let i = 0; i < 220 && phone.readyState === 1; i++) {
    phone.raw(Buffer.from("{broken"), false);
  }
  assert.equal(phone.closeCode, 4008);

  // Host flood (>350/s) -> closed 4008 and room removed.
  for (let i = 0; i < 360 && host.readyState === 1; i++) {
    host.say({ type: "phase", phase: "lobby" });
  }
  assert.equal(host.closeCode, 4008);
  assert.equal(rooms.size, 0);
});

test("seat hijack, token reuse, room lock with latecomers, keyboard cap and impersonation", () => {
  const { host, plug, code } = makeRoom();

  // Bad seat identities are rejected.
  for (const badId of ["short7", "a".repeat(65), "../admin1", "bad id 123", "id\nid1234", null, 12345678, {}]) {
    const ws = plug(true);
    ws.say({ type: "join", code, id: badId, name: "Valid" });
    assert.match(ws.sent.at(-1).error, /Reopen the room link/);
  }

  // Keyboard occupies one slot + name; 7 phones fill the room and an 8th is rejected.
  host.say({ type: "phase", phase: "lobby", keyboard: { slot: 2, name: "HostKey" } });
  const dupKey = plug(true);
  dupKey.say({ type: "join", code, id: "keydup-0001", name: "ｈｏｓｔｋｅｙ" });
  assert.match(dupKey.sent.at(-1).error, /already racing/);

  const phones = [];
  for (let i = 0; i < 7; i++) {
    const ws = plug(true);
    ws.say({ type: "join", code, id: "seat-id-000" + i, name: "P" + i });
    assert.equal(ws.last("joined").id, "seat-id-000" + i);
    assert.notEqual(ws.last("joined").slot, 2);
    phones.push(ws);
  }
  const ninth = plug(true);
  ninth.say({ type: "join", code, id: "seat-id-0009", name: "Extra" });
  assert.equal(ninth.sent.at(-1).error, "Room full");

  // Joined phone cannot impersonate TV (remove, status, phase) or re-join under another seat/name.
  const attacker = phones[0];
  const victim = phones[1];
  const victimSentBefore = victim.sent.length;
  attacker.say({ type: "remove", id: "seat-id-0001" });
  attacker.say({ type: "status", id: "seat-id-0001", rank: 1, status: "hacked" });
  attacker.say({ type: "phase", phase: "race", locked: true });
  attacker.say({ type: "join", code, id: "seat-id-0001", name: "Hijack" });
  assert.equal(victim.readyState, 1);
  assert.equal(victim.sent.length, victimSentBefore);

  // Remove one phone so there is space, then lock room and start an open party game.
  host.say({ type: "remove", id: "seat-id-0006" });
  assert.equal(phones[6].closeCode, 4002);
  host.say({ type: "phase", phase: "race", game: "snow", open: true, locked: true });

  // Room lock still blocks newcomers even while party game is open.
  const newcomer = plug(true);
  newcomer.say({ type: "join", code, id: "newcomer-001", name: "Gatecrash" });
  assert.match(newcomer.sent.at(-1).error, /locked/);

  // Quit message from a phone during race must NOT disconnect it.
  attacker.say({ type: "quit" });
  assert.equal(attacker.readyState, 1);

  // Reclaiming an active seat mid-race keeps victim's name, slot and kit (cannot overwrite them).
  const replacement = plug(true);
  const victimSlot = victim.last("joined").slot;
  replacement.say({
    type: "join",
    code,
    id: "seat-id-0001",
    name: "Renamed",
    character: 0,
    kit: 5,
  });
  assert.equal(victim.closeCode, 4001);
  const reclaimed = replacement.last("joined");
  assert.equal(reclaimed.name, "P1");
  assert.equal(reclaimed.slot, victimSlot);
  assert.equal(reclaimed.kit, 0);

  // Reclaiming a seat after host closes the room fails cleanly.
  host.close();
  const afterClose = plug(true);
  afterClose.say({ type: "join", code, id: "seat-id-0001", name: "P1" });
  assert.match(afterClose.sent.at(-1).error, /Waiting for the TV/);
});

// ---- HTTP server and WebSocket origin checks (server.cjs) ----

test("HTTP server blocks path traversal, encoded paths, unpublished files, odd methods and cross-origin WS", { timeout: 12000 }, async (t) => {
  const { port, origin } = await startServer(t);

  // Path traversal, encoded paths and case variations (sent raw so URL parser does not normalize).
  const blockedPaths = [
    "/../package.json",
    "/../../etc/passwd",
    "/%2e%2e/package.json",
    "/%2e%2e%2fpackage.json",
    "/..%2fpackage.json",
    "/..%5cpackage.json",
    "/public/index.html",
    "//index.html",
    "/./index.html",
    "/index.html/",
    "/index.html%00.js",
    "/INDEX.HTML",
    "/PARTY.JS",
    "/__proto__.js",
    "/constructor",
    // Unpublished repo / server files must never be served in LAN mode.
    "/server.cjs",
    "/room.cjs",
    "/hosted.js",
    "/credits.txt",
    "/package.json",
    "/package-lock.json",
    "/vercel.json",
    "/motion.cjs",
    "/test.cjs",
    "/.git/HEAD",
    "/.gitignore",
    "/README.md",
    "/SECURITY.md",
    "/api/pair",
    "/api/pair.js",
    "/lib/pair.cjs",
    "/tools/assets.cjs",
  ];
  for (const p of blockedPaths) {
    const res = await rawRequest(port, [`GET ${p} HTTP/1.1`, `Host: 127.0.0.1:${port}`, "Connection: close"]);
    assert.equal(res.status, 404, `expected 404 for ${p}, got ${res.status}`);
  }

  // Odd HTTP methods return 405 with Allow header.
  for (const method of ["POST", "PUT", "DELETE", "PATCH", "OPTIONS"]) {
    const res = await rawRequest(port, [`${method} / HTTP/1.1`, `Host: 127.0.0.1:${port}`, "Connection: close"]);
    assert.equal(res.status, 405, `expected 405 for ${method}`);
    assert.equal(res.headers.allow, "GET, HEAD");
  }

  // HEAD works and returns no body; controller paths are no-store; security headers exist.
  const headJs = await rawRequest(port, [`HEAD /party.js HTTP/1.1`, `Host: 127.0.0.1:${port}`, "Connection: close"]);
  assert.equal(headJs.status, 200);
  assert.equal(headJs.body, "");
  assert.equal(headJs.headers["x-content-type-options"], "nosniff");
  assert.equal(headJs.headers["referrer-policy"], "no-referrer");
  assert.equal(headJs.headers["x-frame-options"], "SAMEORIGIN");
  assert.equal(headJs.headers["cross-origin-resource-policy"], "same-origin");

  const ctrl = await rawRequest(port, [`GET /ABCD HTTP/1.1`, `Host: 127.0.0.1:${port}`, "Connection: close"]);
  assert.equal(ctrl.status, 200);
  assert.match(ctrl.headers["cache-control"], /no-store/);

  // Malicious Host header must not inject directives into CSP.
  const evilHost = await rawRequest(port, [
    "GET / HTTP/1.1",
    "Host: evil.example; script-src 'unsafe-inline'",
    "Connection: close",
  ]);
  assert.equal(evilHost.status, 200);
  assert.equal(evilHost.headers["content-security-policy"].includes("evil.example"), false);
  assert.equal(evilHost.headers["content-security-policy"].includes("script-src 'unsafe-inline'"), false);

  // WebSocket cross-origin and wrong-path checks.
  async function expectWsRejected(url, opts) {
    const ws = new WS(url, opts);
    t.after(() => ws.terminate());
    await new Promise((resolve, reject) => {
      ws.once("open", () => reject(new Error(`WS unexpectedly opened for ${url} (${JSON.stringify(opts)})`)));
      ws.once("error", resolve);
      ws.once("unexpected-response", (_, res) => {
        res.resume();
        resolve();
      });
    });
  }
  const wsBase = "ws://127.0.0.1:" + port;
  await expectWsRejected(wsBase, { origin: "https://evil.example" });
  await expectWsRejected(wsBase, { origin: "null" });
  await expectWsRejected(wsBase, { origin: origin + ".evil.example" });
  await expectWsRejected(wsBase, { origin: "https://127.0.0.1:" + port });
  await expectWsRejected(wsBase + "/other", { origin });

  // Same-origin WS succeeds, and an oversized frame (>16384 bytes) is rejected by ws maxPayload.
  const good = new WS(wsBase, { origin });
  t.after(() => good.terminate());
  await once(good, "open");
  const closed = once(good, "close");
  good.send("x".repeat(20000));
  assert.equal((await closed)[0], 1009);
});

test("second host cannot hijack an existing room code or claim reserved JOIN code", () => {
  const { rooms, host, plug, code } = makeRoom("ABCD");
  const hijack = new FakeSocket();
  attachRoom(hijack, rooms, () => "WXYZ", () => {}, false);
  hijack.say({ type: "host", code });
  assert.equal(rooms.get(code).host, host);
  assert.equal(rooms.has("WXYZ"), true);
  assert.equal(rooms.get("WXYZ").host, hijack);

  const joinCode = new FakeSocket();
  attachRoom(joinCode, rooms, () => "QWER", () => {}, false);
  joinCode.say({ type: "host", code: "JOIN" });
  assert.equal(rooms.has("JOIN"), false);
  assert.equal(rooms.get("QWER").host, joinCode);
});

test("preview mode (WEB_BUILD=1) rejects LAN WebSocket on / and still blocks unpublished files", { timeout: 10000 }, async (t) => {
  const { port, origin } = await startServer(t, { WEB_BUILD: "1" });
  const res = await rawRequest(port, ["GET /server.cjs HTTP/1.1", `Host: 127.0.0.1:${port}`, "Connection: close"]);
  assert.equal(res.status, 404);

  const ws = new WS("ws://127.0.0.1:" + port + "/", { origin });
  t.after(() => ws.terminate());
  await new Promise((resolve, reject) => {
    ws.once("open", () => reject(new Error("LAN WS opened in WEB_BUILD=1 preview mode")));
    ws.once("error", resolve);
    ws.once("close", resolve);
    ws.once("unexpected-response", (_, r) => {
      r.resume();
      resolve();
    });
  });

  // /api/pair rejects GET and cross-origin POST in preview mode.
  const getPair = await fetch(origin + "/api/pair");
  assert.equal(getPair.status, 403);
  const badOriginPost = await fetch(origin + "/api/pair", {
    method: "POST",
    headers: { Origin: "https://evil.example", "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(badOriginPost.status, 403);
});

test("the trailer can be asked for in parts, as Safari does, and rejects bad ranges", { timeout: 10000 }, async (t) => {
  const { origin } = await startServer(t);
  const size = fs.statSync("public/trailer.mp4").size;
  const get = async (range) => {
    const r = await fetch(origin + "/trailer.mp4", { headers: range ? { range } : {} });
    return { status: r.status, part: r.headers.get("content-range"), length: (await r.arrayBuffer()).byteLength };
  };
  assert.deepEqual(await get(), { status: 200, part: null, length: size });
  assert.deepEqual(await get("bytes=0-1"), { status: 206, part: `bytes 0-1/${size}`, length: 2 });
  assert.deepEqual(await get(`bytes=${size - 5}-${size * 9}`), { status: 206, part: `bytes ${size - 5}-${size - 1}/${size}`, length: 5 });
  for (const bad of [`bytes=${size}-`, "bytes=9-3", "bytes=" + "9".repeat(400) + "-"])
    assert.equal((await get(bad)).status, 416, bad.slice(0, 20));
});

test("HTTP/1.0 request without Host header does not emit ws://undefined in CSP", { timeout: 10000 }, async (t) => {
  const { port } = await startServer(t);
  const res = await rawRequest(port, ["GET / HTTP/1.0"]);
  assert.equal(res.status, 200);
  assert.equal(
    res.headers["content-security-policy"].includes("ws://undefined"),
    false,
    `CSP leaked ws://undefined: ${res.headers["content-security-policy"]}`,
  );
});

// ---- Hosted pairing & relay attacks (lib/pair.cjs) ----

async function pairFixture(t, cache) {
  const server = http.createServer((req, res) => handle(req, res));
  const handle = attachPairing(server, cache);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const port = server.address().port;
  const origin = "http://127.0.0.1:" + port;
  const sockets = [];
  t.after(() => {
    for (const ws of sockets) ws.terminate();
    server.closeAllConnections();
    server.close();
  });
  const open = async (opts = { origin }, path = "/api/pair") => {
    const ws = new WS(origin.replace("http:", "ws:") + path, opts);
    sockets.push(ws);
    await once(ws, "open");
    return ws;
  };
  return { port, origin, open };
}

const VALID_SDP =
  "v=0\r\no=- 1 1 IN IP4 0.0.0.0\r\ns=-\r\nt=0 0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\na=mid:0\r\n";

test("pairing enforces pending-offer cap, IP budget, chunked body cap, cross-origin WS and prototype safety", { timeout: 10000 }, async (t) => {
  // Pending offer cap (12) on cross-instance cache.
  const cache = local();
  const tvApi = createPairing(cache);
  const phoneApi = createPairing(cache);
  const site = "pair.example";
  const tv = { kind: "host", code: "DEQ2P4", secret: "a".repeat(32) };
  assert.equal((await tvApi.request(tv, site)).kind, "offers");
  for (let i = 1; i <= 12; i++) {
    const res = await phoneApi.request(
      { kind: "offer", code: tv.code, secret: i.toString(16).padStart(32, "0"), sdp: VALID_SDP },
      site,
    );
    assert.equal(res.kind, "sent");
  }
  const thirteenth = await phoneApi.request(
    { kind: "offer", code: tv.code, secret: (13).toString(16).padStart(32, "0"), sdp: VALID_SDP },
    site,
  );
  assert.equal(thirteenth.error, "busy");

  // Prototype pollution and wrong-type bodies.
  assert.equal((await phoneApi.request(null, site)).error, "invalid");
  assert.equal((await phoneApi.request([], site)).error, "invalid");
  assert.equal((await phoneApi.request(JSON.parse('{"kind":"host","code":"__proto__","secret":"' + "a".repeat(32) + '","__proto__":{"polluted":true}}'), site)).error, "invalid");
  assert.equal(({}).polluted, undefined);

  // HTTP server checks: chunked >12800 bytes -> 413, bad methods/origins -> 403, cross-origin WS rejected.
  const { port, origin } = await pairFixture(t);
  const chunkedOversize = await new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: "127.0.0.1",
        port,
        path: "/api/pair",
        method: "POST",
        headers: {
          Origin: origin,
          "Content-Type": "application/json",
          "Transfer-Encoding": "chunked",
        },
      },
      (res) => {
        res.resume();
        res.on("end", () => resolve(res.statusCode));
      },
    );
    req.on("error", () => resolve(413));
    req.write('{"kind":"host","pad":"' + "a".repeat(13000) + '"}');
    req.end();
  });
  assert.equal(chunkedOversize, 413);

  for (const badOrigin of ["https://evil.example", "null", origin + ".evil.example"]) {
    const ws = new WS("ws://127.0.0.1:" + port + "/api/pair", { origin: badOrigin });
    t.after(() => ws.terminate());
    await new Promise((resolve, reject) => {
      ws.once("open", () => reject(new Error("cross-origin pairing WS opened")));
      ws.once("error", resolve);
      ws.once("close", resolve);
    });
  }
  // Missing Origin on /api/pair WS is also rejected.
  {
    const ws = new WS("ws://127.0.0.1:" + port + "/api/pair");
    t.after(() => ws.terminate());
    await new Promise((resolve, reject) => {
      ws.once("open", () => reject(new Error("originless pairing WS opened")));
      ws.once("error", resolve);
      ws.once("close", resolve);
    });
  }

  // IP rate budget (160 requests per 10s).
  let hitLimit = false;
  for (let i = 0; i < 170; i++) {
    const res = await fetch(origin + "/api/pair", {
      method: "POST",
      headers: { Origin: origin, "Content-Type": "application/json" },
      body: "{}",
    });
    if (res.status === 403) {
      hitLimit = true;
      break;
    }
  }
  assert.equal(hitLimit, true, "expected pairing IP budget to reject after 160 requests");
});

test("pairing WebSocket enforces relay size/rate/signal limits, room isolation and role binding", { timeout: 10000 }, async (t) => {
  const { open } = await pairFixture(t);
  const read = async (ws) => JSON.parse((await once(ws, "message"))[0].toString());
  const write = (ws, m) => ws.send(JSON.stringify(m));

  const tvA = await open();
  const tvB = await open();
  const phoneA = await open();
  const phoneB = await open();

  const regA = read(tvA);
  write(tvA, { kind: "host", code: "DEQ2P4", secret: "a".repeat(32) });
  assert.equal((await regA).kind, "offers");

  const regB = read(tvB);
  write(tvB, { kind: "host", code: "FJQ3DJ", secret: "b".repeat(32) });
  assert.equal((await regB).kind, "offers");

  const offerA = read(tvA), sentA = read(phoneA);
  write(phoneA, { kind: "offer", code: "DEQ2P4", secret: "1".repeat(32), sdp: VALID_SDP });
  await sentA;
  const clientA = (await offerA).offers[0].client;

  const offerB = read(tvB), sentB = read(phoneB);
  write(phoneB, { kind: "offer", code: "FJQ3DJ", secret: "2".repeat(32), sdp: VALID_SDP });
  await sentB;
  const clientB = (await offerB).offers[0].client;

  // Cross-room relay isolation: tvA cannot relay to clientB.
  let leaked = false;
  phoneB.once("message", () => (leaked = true));
  write(tvA, { kind: "relay", client: clientB, data: "cross-room" });
  // Bound clientA cannot pretend to be a host or poll tvB.
  write(phoneA, { kind: "poll", code: "FJQ3DJ", secret: "b".repeat(32) });
  write(phoneA, { kind: "answer", code: "DEQ2P4", secret: "a".repeat(32), client: clientA, sdp: VALID_SDP });
  await new Promise((r) => setTimeout(r, 60));
  assert.equal(leaked, false);

  // Non-string relay data closes with 1008.
  const badType = await open();
  const closedType = once(badType, "close");
  write(badType, { kind: "relay", data: { forged: true } });
  assert.equal((await closedType)[0], 1008);

  // TV relay data > 4096 chars closes with 1008.
  const closedTvSize = once(tvB, "close");
  write(tvB, { kind: "relay", client: clientB, data: "x".repeat(4097) });
  assert.equal((await closedTvSize)[0], 1008);

  // Phone relay flood (>160/s) closes with 1008.
  const closedFlood = once(phoneA, "close");
  for (let i = 0; i < 170 && phoneA.readyState === 1; i++) {
    write(phoneA, { kind: "relay", data: "hi" });
  }
  assert.equal((await closedFlood)[0], 1008);

  // Signal flood (>24/s) closes with 1008.
  const sigFlood = await open();
  const closedSig = once(sigFlood, "close");
  for (let i = 0; i < 30 && sigFlood.readyState === 1; i++) {
    write(sigFlood, { kind: "poll", code: "DEQ2P4", secret: "a".repeat(32) });
  }
  assert.equal((await closedSig)[0], 1008);

  // Binary frame closes with 1009.
  const binWs = await open();
  const closedBin = once(binWs, "close");
  binWs.send(Buffer.from([1, 2, 3, 4]));
  assert.equal((await closedBin)[0], 1009);
});

test("pairing WebSocket rate-limits malformed JSON and primitive floods", { timeout: 6000 }, async (t) => {
  const { open } = await pairFixture(t);
  const ws = await open();
  let closed = false;
  ws.on("close", () => (closed = true));
  for (let i = 0; i < 400 && !closed; i++) {
    ws.send(i % 2 ? "{broken" : "null");
  }
  await new Promise((r) => setTimeout(r, 150));
  assert.equal(closed, true, "pairing WebSocket did not rate-limit 400 malformed/primitive frames in <1s");
});

// ---- Corrupted localStorage data for Garage profiles and Party options ----

function loadGarage(storage) {
  const source = ["driver", "game", "invite", "garage"]
    .map((n) => fs.readFileSync("public/" + n + ".js", "utf8"))
    .join("\n");
  return new Function("localStorage", source + "\nreturn Garage;")(storage);
}

function makeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    _map: map,
  };
}

test("Garage survives corrupted, prototype-polluted and out-of-range localStorage profiles", () => {
  const corruptedPayloads = [
    "{not valid json",
    "null",
    "[]",
    "42",
    '"hello"',
    JSON.stringify({ profiles: "not-an-array", selected: 123 }),
    JSON.stringify({ profiles: [null, 42, {}, { id: "bad", name: "Ok" }, { id: "valid-id-1", name: "\u202e\x00   " }], selected: "__proto__" }),
    '{"__proto__":{"polluted":true},"profiles":[{"id":"driver-001","name":"Bob","__proto__":{"p":1},"food":1e30,"bonus":-50,"owned":[0,1,2,3,4,5],"closet":["hat13","__proto__","constructor"],"look":[99,-1,null,"1"],"kit":99,"races":"9","wins":1e500,"medals":["__proto__","win","win"],"stamps":[-1,0,99],"badges":["<script>","Ring Leader"],"recent":["bad","valid-id-1"],"last":{"key":"bad"}}]}',
  ];
  for (const raw of corruptedPayloads) {
    const storage = makeStorage({ "bubble-kart-garage-v1": raw });
    const G = loadGarage(storage);
    const w = G.wallet();
    assert.equal(Number.isSafeInteger(w.balance) && w.balance >= 0, true);
    assert.ok(Array.isArray(w.owned) && w.owned.includes(0));
    assert.ok(Array.isArray(w.look) && w.look.length === 4 && w.look.every((n) => Number.isInteger(n) && n >= 0));
    assert.equal(({}).polluted, undefined);
  }

  // More than 8 profiles in storage is bounded to 8.
  const many = Array.from({ length: 15 }, (_, i) => ({ id: "driver-000" + i, name: "Racer " + i }));
  const storage = makeStorage({ "bubble-kart-garage-v1": JSON.stringify({ profiles: many, selected: "driver-0000" }) });
  const G = loadGarage(storage);
  assert.equal(G.selectProfile("Ninth", 1, true), false);
});

test("Garage keeps storage enabled when localStorage is writable but contains corrupt JSON", () => {
  for (const bad of ["{corrupt", "null"]) {
    const storage = makeStorage({ "bubble-kart-garage-v1": bad });
    const G = loadGarage(storage);
    assert.equal(G.wallet().saved, false);
    assert.equal(G.selectProfile("Alice", 0, true), true);
    // bindSave must not hide the "Save my racer" checkbox when storage actually works.
    const label = { hidden: false };
    const checkbox = { checked: false, closest: () => label, setCustomValidity() {} };
    const input = { value: "Alice", dataset: {}, addEventListener() {} };
    const form = { querySelector: (sel) => (sel.includes("remember") ? checkbox : input) };
    G.bindSave(form);
    assert.equal(label.hidden, false, `corrupt JSON (${bad}) permanently disabled save UI even though storage works`);
  }
});

test("Party options safely ignore corrupted or hostile bubble-games-setup in localStorage", () => {
  const source = fs.readFileSync("public/party.js", "utf8");
  const loadParty = (raw) => {
    const storage = raw === undefined ? makeStorage() : makeStorage({ "bubble-games-setup": raw });
    return new Function("localStorage", "players", "colors", source + "\nreturn Party;")(
      storage,
      new Map(),
      ["#f00", "#0f0", "#00f", "#ff0", "#f0f", "#0ff", "#fff", "#000"],
    );
  };
  for (const bad of [
    "{broken",
    "null",
    "[]",
    "123",
    '{"fill":999,"level":-1,"decor":"<script>","rounds":100,"__proto__":{"polluted":true}}',
    '{"fill":"4","level":"1","decor":null,"rounds":null,"music":"constructor","hideCode":"yes"}',
    '{"picks":{"map":7,"mode":null,"extra":"x"}}',
  ]) {
    const P = loadParty(bad);
    assert.deepEqual(P.opts, { fill: 4, level: 1, decor: "auto", music: "mix", rounds: 5, hideCode: false, picks: { map: "living", mode: "pops" } });
    assert.equal(({}).polluted, undefined);
  }
  const good = loadParty('{"fill":8,"level":2,"decor":"xmas","rounds":7,"music":"tune-disco","hideCode":true}');
  assert.deepEqual(good.opts, { fill: 8, level: 2, decor: "xmas", music: "tune-disco", rounds: 7, hideCode: true, picks: { map: "living", mode: "pops" } });
});
