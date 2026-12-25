// Only the TV runs the simulation. This rendezvous service holds WebRTC
// offers briefly, never the grid, driver names, positions or saved progress.
// The regional cache connects sockets that land on different Function instances.
const { createHash } = require("node:crypto");
const { WebSocketServer } = require("ws");
const isCode = (code) =>
  typeof code === "string" && /^[A-HJ-NP-Z2-9]{6}$/.test(code);
const isKey = (key) => typeof key === "string" && /^[a-f0-9]{32}$/.test(key);
const digest = (key) => createHash("sha256").update(key).digest("hex");
const isPal = (code) => typeof code === "string" && /^[a-f0-9]{16}$/.test(code);
const MAX_PALS = 5;
const MAX_BODY_BYTES = 12800;
// The game only negotiates one WebRTC data channel. Never forward media
// sessions or arbitrary payloads to another browser's RTC implementation.
function description(s) {
  if (
    typeof s !== "string" ||
    Buffer.byteLength(s) >= 11000 ||
    !/^v=0\r?\n/.test(s) ||
    /\r(?!\n)|\0/.test(s)
  )
    return false;
  const media = s.split(/\r?\n/).filter((line) => /^\s*m\s*=/i.test(line));
  return (
    media.length === 1 &&
    /^m=application [0-9]{1,5} (?:UDP\/DTLS\/SCTP webrtc-datachannel|DTLS\/SCTP [0-9]{1,5})$/.test(
      media[0],
    )
  );
}
const local = () => {
  const map = new Map();
  return {
    async get(key) {
      const row = map.get(key);
      if (row?.expires > Date.now()) return row.value;
      map.delete(key);
    },
    async set(key, value, { ttl }) {
      if (map.size > 1000) map.delete(map.keys().next().value);
      map.set(key, { value, expires: Date.now() + ttl * 1000 });
    },
  };
};
function createPairing(cache = local()) {
  const hosts = new Map(),
    waiting = new Map(),
    updates = new Map();
  const send = (ws, data) => {
    if (ws?.readyState === 1 && ws.bufferedAmount < 98304)
      ws.send(JSON.stringify(data));
  };
  // Scope a code to the exact site. A preview URL cannot join production rooms.
  const roomKey = (site, code) => digest(site + ":" + code).slice(0, 32);
  const pending = async (key) => {
    const items = await cache.get("offers-" + key);
    return Array.isArray(items)
      ? items.filter((o) => o.expires > Date.now()).slice(-12)
      : [];
  };
  const maxPending = 12;
  // The cache API has no atomic append. Serialize read/modify/write for one
  // key on this instance. Other rooms continue independently.
  async function inOrder(key, work) {
    const previous = updates.get(key) ?? Promise.resolve();
    const next = previous.catch(() => {}).then(work);
    updates.set(key, next);
    try {
      return await next;
    } finally {
      if (updates.get(key) === next) updates.delete(key);
    }
  }
  // Invite perks: which random numbers played from this random number's link.
  // It only ever unlocks clothes, so a forgotten or forged count is harmless.
  async function pals(m, site) {
    const mine =
      isPal(m.code) &&
      (m.kind === "friends" || (isPal(m.friend) && m.friend !== m.code));
    if (!mine) return { error: "invalid" };
    const key = "pals-" + roomKey(site, m.code);
    return inOrder(key, async () => {
      const saved = await cache.get(key);
      const list = Array.isArray(saved) ? saved : [];
      if (m.kind === "friend") {
        const id = digest(m.friend).slice(0, 16);
        if (!list.includes(id) && list.length < MAX_PALS) {
          list.push(id);
          await cache.set(key, list, { ttl: 60 * 86400 });
        }
      }
      return { kind: "friends", friends: list.length };
    });
  }
  // Rooms opened from one home connection, so a phone there can offer to join
  // without a scan. A long list means a shared network such as a school or a
  // mobile carrier, where the rooms belong to strangers. Then nobody is told.
  const MAX_NEAR = 3;
  const told = new Map();
  const nearKey = (site, net) => "near-" + digest(site + ":net:" + net).slice(0, 32);
  async function nearby(site, net) {
    const saved = net && (await cache.get(nearKey(site, net)));
    const list = Array.isArray(saved) ? saved.filter((r) => r.until > Date.now()) : [];
    return list.length > MAX_NEAR ? [] : list.map((r) => r.code);
  }
  function announce(site, net, code, on) {
    if (!net) return;
    const key = nearKey(site, net);
    return inOrder(key, async () => {
      const saved = await cache.get(key);
      const old = Array.isArray(saved) ? saved : [];
      const list = old.filter((r) => r.code !== code && r.until > Date.now());
      if (on) list.unshift({ code, until: Date.now() + 25000 });
      if (on || list.length !== old.length)
        await cache.set(key, list.slice(0, 12), { ttl: 110 });
    }).catch(() => {});
  }
  async function request(m, site, ws, net = ws?.net) {
    if (!ws && m?.kind === "near")
      return { kind: "near", rooms: await nearby(site, net) };
    if (!ws && (m?.kind === "friend" || m?.kind === "friends"))
      return pals(m, site);
    if (
      !m ||
      !isCode(m.code) ||
      !isKey(m.secret) ||
      !["host", "poll", "offer", "answer", "check"].includes(m.kind)
    )
      return { error: "invalid" };
    const key = roomKey(site, m.code);
    if (m.kind === "host" || m.kind === "poll" || m.kind === "offer") {
      const back = await inOrder(key, () => handle(m, key, ws));
      if (m.kind !== "offer" && !back.error) {
        // Repeat it often enough that a closed TV soon drops off the list.
        const on = m.near === true,
          last = told.get(key);
        if (!last || last.on !== on || last.at < Date.now() - 12000) {
          if (told.size > 1000) told.delete(told.keys().next().value);
          told.set(key, { on, at: Date.now() });
          await announce(site, net, m.code, on);
        }
      }
      return back;
    }
    return handle(m, key, ws);
  }
  async function handle(m, key, ws) {
    const auth = digest(m.secret);
    const localHost = hosts.get(key);
    const reg = localHost || (await cache.get("tv-" + key));
    if (m.kind === "host" || m.kind === "poll") {
      if (!reg && m.kind === "poll" && !ws?.tv) return { error: "missing" };
      if (reg && reg.auth !== auth) return { error: "taken" };
      if (ws && ws.client) return { error: "invalid" };
      if (!reg || m.kind === "host" || reg.refresh < Date.now()) {
        const refresh = Date.now() + 50000;
        await cache.set("tv-" + key, { auth, refresh }, { ttl: 110 });
        if (ws?.readyState === 1) {
          if (localHost && localHost.ws !== ws) localHost.ws.close(4001);
          ws.tv = key;
          ws.code = m.code;
          hosts.set(key, { auth, refresh, ws });
        }
      }
      return { kind: "offers", offers: await pending(key) };
    }
    if (!reg) return { error: "missing" };
    if (m.kind === "answer") {
      if (reg.auth !== auth || !isKey(m.client) || !description(m.sdp))
        return { error: "invalid" };
      const answer = { kind: "answer", sdp: m.sdp };
      const client = waiting.get(key + "-" + m.client);
      if (client) send(client, answer);
      else
        await cache.set("answer-" + key + "-" + m.client, answer, { ttl: 20 });
      return { kind: "sent" };
    }
    const id = auth.slice(0, 32);
    if (m.kind === "offer") {
      if (!description(m.sdp) || ws?.tv) return { error: "invalid" };
      const offer = { client: id, sdp: m.sdp, expires: Date.now() + 15000 };
      if (ws?.readyState === 1) {
        const prior = waiting.get(key + "-" + id);
        // A phone retries once if its initial cross-instance write was lost.
        // Only the original socket can repeat the exact same offer.
        if (ws.client) {
          if (prior !== ws || ws.retrySDP !== digest(m.sdp))
            return { error: "invalid" };
          ws.retrySDP = null;
        } else {
          ws.retrySDP = digest(m.sdp);
        }
        ws.client = id;
        ws.linkKey = key;
        waiting.set(key + "-" + id, ws);
        if (prior && prior !== ws) prior.close(4001);
      }
      if (localHost) {
        send(localHost.ws, { kind: "offers", offers: [offer] });
        return { kind: "sent", relay: !!ws };
      }
      const items = await pending(key);
      if (!items.some((o) => o.client === id)) {
        if (items.length >= maxPending) return { error: "busy" };
        await cache.set("offers-" + key, [...items, offer], { ttl: 16 });
      }
      return { kind: "sent" };
    }
    if (m.kind === "check")
      return (await cache.get("answer-" + key + "-" + id)) || { kind: "sent" };
    return { error: "invalid" };
  }
  function socket(ws, site, net) {
    ws.net = net;
    let since = Date.now(),
      total = 0,
      count = 0,
      signals = 0;
    let queue = Promise.resolve();
    const timer = setTimeout(() => {
      if (!ws.tv && !ws.client) ws.close();
    }, 10000);
    timer.unref?.();
    ws.on("error", () => ws.terminate());
    ws.on("message", async (raw, binary) => {
      if (binary || raw.length > MAX_BODY_BYTES) return ws.close(1009);
      if (ws.readyState !== 1) return;
      if (Date.now() - since >= 1000) {
        since = Date.now();
        total = count = signals = 0;
      }
      // Everything counts, including messages that turn out to be rubbish.
      if (++total > (ws.tv ? 344 : 184)) return ws.close(1008);
      let m;
      try {
        m = JSON.parse(raw);
      } catch {
        return;
      }
      if (!m || typeof m !== "object") return;
      if (m.kind === "relay") {
        if (
          ++count > (ws.tv ? 320 : 160) ||
          typeof m.data !== "string" ||
          m.data.length > (ws.tv ? 4096 : 1500)
        )
          return ws.close(1008);
        if (ws.tv && hosts.get(ws.tv)?.ws === ws && isKey(m.client)) {
          send(waiting.get(ws.tv + "-" + m.client), {
            kind: "relay",
            data: m.data,
          });
        } else if (
          ws.client &&
          waiting.get(ws.linkKey + "-" + ws.client) === ws
        ) {
          send(hosts.get(ws.linkKey)?.ws, {
            kind: "relay",
            client: ws.client,
            data: m.data,
          });
        }
        return;
      }
      if (++signals > 24) return ws.close(1008);
      // Serialize registration and subsequent messages. A socket binds to
      // one side of one room for its entire lifetime.
      queue = queue.then(async () => {
        if (ws.readyState !== 1) return;
        if (
          ws.tv &&
          (!isCode(m.code) ||
            roomKey(site, m.code) !== ws.tv ||
            !["answer", "poll"].includes(m.kind))
        )
          return;
        if (
          ws.client &&
          (!["check", "offer"].includes(m.kind) ||
            !isCode(m.code) ||
            roomKey(site, m.code) !== ws.linkKey ||
            !isKey(m.secret) ||
            digest(m.secret).slice(0, 32) !== ws.client ||
            waiting.get(ws.linkKey + "-" + ws.client) !== ws)
        )
          return;
        try {
          send(ws, await request(m, site, ws));
        } catch {
          send(ws, { error: "unavailable" });
        }
      });
    });
    ws.on("close", () => {
      clearTimeout(timer);
      if (ws.tv && hosts.get(ws.tv)?.ws === ws) {
        hosts.delete(ws.tv);
        told.delete(ws.tv);
        announce(site, net, ws.code, false);
      }
      if (ws.client && waiting.get(ws.linkKey + "-" + ws.client) === ws) {
        waiting.delete(ws.linkKey + "-" + ws.client);
        send(hosts.get(ws.linkKey)?.ws, { kind: "gone", client: ws.client });
      }
    });
  }
  return { request, socket };
}
function attachPairing(server, cache) {
  const broker = createPairing(cache);
  const budgets = new Map();
  const address = (req) =>
    String(
      (process.env.VERCEL === "1" && req.headers["x-real-ip"]) ||
        req.socket.remoteAddress ||
        "",
    ).replace(/^::ffff:/, "");
  // Every device in a home has its own IPv6 address but shares the first half.
  const network = (req) => {
    const ip = address(req);
    return ip.includes(":") && !ip.startsWith("::")
      ? ip.split(":").slice(0, 4).join(":")
      : ip;
  };
  function allowed(req) {
    const site = req.headers.host;
    const origin = req.headers.origin;
    if (
      !site ||
      !origin ||
      (origin !== "https://" + site &&
        !(process.env.VERCEL !== "1" && origin === "http://" + site))
    )
      return false;
    const ip = address(req);
    const now = Date.now();
    let budget = budgets.get(ip);
    if (!budget || budget.until < now) {
      if (budgets.size > 4000) budgets.delete(budgets.keys().next().value);
      budgets.set(ip, (budget = { until: now + 10000, total: 0 }));
    }
    return ++budget.total <= 160;
  }
  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: MAX_BODY_BYTES,
    perMessageDeflate: false,
  });
  server.on("upgrade", (req, sock, head) => {
    if (req.url !== "/api/pair" || !allowed(req) || wss.clients.size >= 480)
      return sock.destroy();
    wss.handleUpgrade(req, sock, head, (ws) =>
      broker.socket(ws, req.headers.host, network(req)),
    );
  });
  return async (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (
      req.method !== "POST" ||
      !allowed(req) ||
      !/^application\/json(?:\s*;|\s*$)/i.test(
        req.headers["content-type"] || "",
      )
    )
      return res.writeHead(403).end("{}");
    try {
      if (Number(req.headers["content-length"]) > MAX_BODY_BYTES)
        return res.writeHead(413).end("{}");
      let data;
      if (req.body != null) {
        data = Buffer.isBuffer(req.body)
          ? req.body.toString("utf8")
          : typeof req.body === "string"
            ? req.body
            : JSON.stringify(req.body);
      } else {
        let bytes = 0;
        const chunks = [];
        for await (const chunk of req) {
          bytes += Buffer.byteLength(chunk);
          if (bytes > MAX_BODY_BYTES) return res.writeHead(413).end("{}");
          chunks.push(Buffer.from(chunk));
        }
        data = Buffer.concat(chunks).toString("utf8");
      }
      if (Buffer.byteLength(data) > MAX_BODY_BYTES)
        return res.writeHead(413).end("{}");
      const response = await broker.request(
        JSON.parse(data),
        req.headers.host,
        null,
        network(req),
      );
      res.end(JSON.stringify(response));
    } catch {
      res.writeHead(400).end('{"error":"unavailable"}');
    }
  };
}
module.exports = { createPairing, attachPairing, local };
