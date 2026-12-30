// Hosted TV and controllers. The pairing endpoint is part of this same Vercel
// project. A direct, reliable WebRTC channel carries the controls and scores.
// If a network blocks WebRTC, a co-located pair can stay on the WebSocket.
const QR = require("qrcode/lib/browser");
const { attachRoom } = require("./room.cjs");
const random = (n) => crypto.getRandomValues(new Uint8Array(n));
const token = () =>
  [...random(16)].map((n) => n.toString(16).padStart(2, "0")).join("");
const randomCode = () =>
  [...random(6)]
    .map((n) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[n % 32])
    .join("");
const valid = (code) => /^[A-HJ-NP-Z2-9]{6}$/.test(code);
class Endpoint {
  constructor(write, shutdown) {
    this.readyState = 1;
    this.write = write;
    this.shutdown = shutdown;
    this.listeners = {};
  }
  on(type, handler) {
    this.listeners[type] = handler;
  }
  send(data) {
    if (this.readyState === 1) this.write(data);
  }
  receive(data) {
    if (this.readyState === 1 && typeof data === "string")
      this.listeners.message?.(data);
  }
  close(code = 1000) {
    if (this.readyState !== 1) return;
    this.readyState = 3;
    this.listeners.close?.();
    this.shutdown(code);
  }
}
async function gather(pc, offer) {
  const done = new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      pc.onicegatheringstatechange = pc.onicecandidate = null;
      resolve();
    };
    const timer = setTimeout(finish, 1450);
    // Our own address and the public one are enough. Waiting for every
    // network adapter to answer can add a second to each join.
    pc.onicecandidate = (e) => {
      if (e.candidate?.type === "srflx") setTimeout(finish, 60);
    };
    pc.onicegatheringstatechange = () => {
      if (pc.iceGatheringState === "complete") finish();
    };
  });
  await pc.setLocalDescription(offer);
  await done;
  if (pc.signalingState === "closed" || !pc.localDescription)
    throw Error("Closed");
  return pc.localDescription.sdp;
}
function makePeer() {
  return new RTCPeerConnection({
    iceServers: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }],
    bundlePolicy: "max-bundle",
  });
}
class HostedConnection {
  constructor(controller, room) {
    this.readyState = 0;
    this.controller = controller;
    this.links = new Map();
    this.seen = new Map();
    this.timers = new Set();
    this.secret = controller ? token() : (sessionStorage.tvSecret ??= token());
    this.code = controller
      ? room
      : valid(sessionStorage.room)
        ? sessionStorage.room
        : randomCode();
    queueMicrotask(() => this.connect());
  }
  after(cb, ms) {
    const handle = setTimeout(() => {
      this.timers.delete(handle);
      if (this.readyState < 2) cb();
    }, ms);
    this.timers.add(handle);
    return handle;
  }
  message(data) {
    if (this.readyState === 1) this.onmessage?.({ data });
  }
  open() {
    if (this.readyState !== 0) return;
    this.readyState = 1;
    this.onopen?.();
  }
  connect(again = false) {
    if (!valid(this.code)) return this.close(4004);
    const ws = (this.ws = new WebSocket(
      location.origin.replace(/^http/, "ws") + "/api/pair",
    ));
    const init = () => {
      if (this.readyState >= 2 || ws !== this.ws) return;
      if (again) {
        again = false;
        this.signal("offer", { sdp: this.sdp });
      }
      if (this.started) return;
      this.started = true;
      if (this.controller) this.connectPhone();
      else this.signal("host");
    };
    ws.onopen = init;
    this.after(init, 1500);
    ws.onmessage = (e) => {
      if (this.ws !== ws || this.readyState >= 2) return;
      let msg;
      try {
        msg = JSON.parse(e.data);
      } catch {
        return;
      }
      this.dispatch(msg);
    };
    ws.onclose = (event) => {
      if (ws !== this.ws || this.readyState >= 2) return;
      // Duplicate tabs can inherit sessionStorage. Never let two copied TV
      // credentials repeatedly replace one another on the signal server.
      if (!this.controller && event.code === 4001) {
        sessionStorage.removeItem("room");
        sessionStorage.removeItem("tvSecret");
        this.close(4001);
        return;
      }
      if (this.controller) {
        if (this.transport === "relay") this.close();
        else if (!this.transport) init();
        return;
      }
      for (const [id, link] of this.links) if (link.relay) link.end.close();
      // A Vercel Function can time out. Established direct channels continue
      // without a signalling transport while the TV registers the next socket.
      init();
      this.after(() => {
        this.started = false;
        this.connect();
      }, 2200);
    };
  }
  async signal(kind, extra = {}) {
    if (this.readyState >= 2) return;
    // Phones on the same connection may offer to join, unless it is locked.
    if (kind === "host" || kind === "poll")
      extra = { near: ![...(this.rooms?.values() ?? [])][0]?.locked };
    const body = JSON.stringify({
      kind,
      code: this.code,
      secret: this.secret,
      ...extra,
    });
    if (this.ws?.readyState === 1) {
      this.ws.send(body);
      return;
    }
    if (kind === "relay") return;
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 6500);
    try {
      const response = await fetch("/api/pair", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        signal: abort.signal,
        cache: "no-store",
      });
      if (!response.ok) throw Error();
      const next = await response.json();
      if (this.readyState < 2) this.dispatch(next);
    } catch {
      if (this.readyState === 0 && kind === "host") this.close();
    } finally {
      clearTimeout(timeout);
    }
  }
  dispatch(m) {
    if (!m || typeof m !== "object") return;
    if (m.error) {
      if (m.error === "taken" && !this.controller && this.readyState === 0) {
        this.code = randomCode();
        this.ws?.close();
        this.started = false;
        this.connect();
        return;
      }
      if (this.readyState === 0)
        this.close(m.error === "missing" ? 4004 : 1000);
      else if (!this.controller && m.error === "missing") this.signal("host");
      return;
    }
    if (this.controller) {
      if (m.kind === "sent" && m.relay) this.canRelay = true;
      if (m.kind === "answer" && !this.answer && !this.transport) {
        this.answer = true;
        this.pc
          .setRemoteDescription({ type: "answer", sdp: m.sdp })
          .catch(() => this.tryRelay());
        // Home Wi-Fi links up well within this. Past it, something blocks it.
        this.after(() => this.tryRelay(), 2200);
      }
      if (m.kind === "relay" && this.transport === "relay")
        this.inbound(m.data);
      return;
    }
    if (m.kind === "offers") {
      if (!this.readyState) this.host();
      if (!this.polling) {
        this.polling = true;
        const poll = () => {
          this.signal("poll");
          this.after(poll, document.hidden ? 6800 : 2250);
        };
        this.after(poll, 1900);
      }
      for (const [id, expires] of this.seen)
        if (expires < Date.now()) this.seen.delete(id);
      for (const offer of m.offers || []) this.accept(offer);
    }
    if (m.kind === "relay") {
      const link = this.links.get(m.client);
      if (!link) return;
      if (m.data === "@relay" && !link.live) {
        link.relay = true;
        link.live = true;
        link.last = performance.now();
        link.channel?.close();
        link.pc.close();
      } else if (link.relay) this.toTV(link, m.data);
    }
    if (m.kind === "gone" && this.links.get(m.client)?.relay)
      this.links.get(m.client).end.close();
  }
  host() {
    this.rooms = new Map();
    this.local = new Endpoint(
      (data) => queueMicrotask(() => this.message(data)),
      () => {},
    );
    attachRoom(this.local, this.rooms, randomCode, (room) => {
      const url = location.origin + "/" + room.code;
      QR.toDataURL(url, { margin: 2, width: 360, color: { dark: "#101b39" } })
        .then((qr) => {
          this.message(
            JSON.stringify({
              type: "room",
              url,
              qr,
              code: room.code,
              hosted: true,
            }),
          );
        })
        .catch(() => this.close());
    });
    this.open();
  }
  async accept({ sdp, client, expires }) {
    if (
      this.links.has(client) ||
      this.seen.has(client) ||
      this.links.size >= 20 ||
      this.readyState !== 1
    )
      return;
    this.seen.set(client, Date.now() + 21000);
    const pc = makePeer();
    const link = { pc, client, last: Date.now() };
    this.links.set(client, link);
    const end = (link.end = new Endpoint(
      (data) => {
        if (link.relay) this.signal("relay", { client, data });
        else if (
          link.channel?.readyState === "open" &&
          link.channel.bufferedAmount < 48000
        )
          link.channel.send(data);
      },
      (reason) => {
        this.links.delete(client);
        if (reason === 4001 || reason === 4002 || reason === 4008)
          end.write("@" + reason);
        this.after(() => pc.close(), 100);
        if (this.readyState >= 2) pc.close();
      },
    ));
    attachRoom(end, this.rooms, randomCode, () => {}, true);
    const monitor = () => {
      if (end.readyState !== 1) return;
      if (Date.now() - link.last > (link.live ? 8200 : 15000)) {
        end.close();
        return;
      }
      if (link.live) end.send("@ping");
      this.after(monitor, 1650);
    };
    this.after(monitor, 1650);
    pc.ondatachannel = (e) => {
      const ch = e.channel;
      if (link.channel || link.relay || ch.label !== "pad") {
        ch.close();
        return;
      }
      link.channel = ch;
      ch.onopen = () => {
        link.live = true;
        link.last = Date.now();
      };
      ch.onmessage = (event) => {
        if (!link.relay) {
          link.live = true;
          this.toTV(link, event.data);
        }
      };
      ch.onclose = () => {
        if (link.live && !link.relay) end.close();
      };
    };
    try {
      await pc.setRemoteDescription({ type: "offer", sdp });
      const reply = await gather(pc, await pc.createAnswer());
      if (this.links.has(client)) this.signal("answer", { sdp: reply, client });
    } catch {
      if (!link.relay) end.close();
    }
  }
  toTV(link, data) {
    if (typeof data !== "string" || data.length > 1500) return;
    link.last = Date.now();
    if (data !== "@pong") link.end.receive(data);
  }
  tryRelay() {
    if (
      this.transport ||
      this.readyState >= 2 ||
      !this.canRelay ||
      this.ws?.readyState !== 1
    )
      return;
    this.transport = "relay";
    this.signal("relay", { data: "@relay" });
    this.pc?.close();
    this.phoneReady();
  }
  phoneReady() {
    this.last = Date.now();
    this.open();
    const check = () => {
      if (Date.now() - this.last > 8900) return this.close();
      this.after(check, 1900);
    };
    this.after(check, 1900);
  }
  async connectPhone() {
    try {
      const pc = (this.pc = makePeer());
      const channel = (this.channel = pc.createDataChannel("pad", {
        ordered: true,
      }));
      channel.onopen = () => {
        if (this.transport || this.readyState >= 2) return;
        this.transport = "direct";
        this.phoneReady();
        this.ws?.close();
      };
      channel.onmessage = (e) => {
        if (this.transport === "direct") this.inbound(e.data);
      };
      channel.onclose = () => {
        if (this.transport === "direct") this.close();
      };
      const sdp = (this.sdp = await gather(pc, await pc.createOffer()));
      this.signal("offer", { sdp });
      const check = () => {
        if (this.transport || this.answer) return;
        this.signal("check");
        this.after(check, 750);
      };
      this.after(check, 900);
      // Retry the offer if simultaneous phones raced while writing a cache
      // mailbox on separate instances. The TV de-duplicates by client key.
      this.after(() => {
        if (!this.transport && !this.answer && !this.canRelay)
          this.signal("offer", { sdp });
      }, 4400);
      this.after(() => this.tryRelay(), 4100);
      // Only the server that holds the TV can pass messages on. Call again
      // until we reach that one, or until the direct link opens.
      let calls = 0;
      const redial = () => {
        if (this.transport || this.canRelay || ++calls > 5) return;
        const old = this.ws;
        this.connect(true);
        old?.close();
        this.after(() => this.tryRelay(), 1500);
        this.after(redial, 2000);
      };
      this.after(redial, 3200);
    } catch {
      this.close();
    }
  }
  inbound(data) {
    this.last = Date.now();
    if (typeof data !== "string" || data.length > 4096) return;
    if (data === "@ping") return this.send("@pong");
    if (/^@40(01|02|08)$/.test(data)) return this.close(Number(data.slice(1)));
    this.message(data);
  }
  send(raw) {
    if (this.readyState !== 1) return;
    if (this.controller) {
      if (this.transport === "relay") this.signal("relay", { data: raw });
      else if (
        this.channel?.readyState === "open" &&
        this.channel.bufferedAmount < 16384
      )
        this.channel.send(raw);
      return;
    }
    if (!this.initialized) {
      const m = JSON.parse(raw);
      if (m.type !== "host") return;
      this.initialized = true;
      raw = JSON.stringify({ type: "host", code: this.code });
    }
    this.local.receive(raw);
  }
  close(code = 1000) {
    if (this.readyState >= 2) return;
    this.readyState = 3;
    this.pc?.close();
    this.ws?.close();
    this.local?.close();
    for (const link of this.links.values()) link.end.close();
    for (const timer of this.timers) clearTimeout(timer);
    this.onclose?.({ code });
  }
}
window.HostedConnection = HostedConnection;
// Visit counts, without cookies. Room codes and invite numbers are cut off
// before anything is sent, so only "play", "tv" or "controller" is counted.
if (/^https:/.test(location.protocol) && location.hostname !== "localhost") {
  window.va = (...args) => (window.vaq = window.vaq || []).push(args);
  window.va("beforeSend", (event) => {
    const at = new URL(event.url);
    const page = /^\/[a-z0-9]{4,6}\/?$/i.test(at.pathname)
      ? "/controller"
      : at.searchParams.has("tv")
        ? "/tv"
        : at.searchParams.has("play")
          ? "/play"
          : at.pathname;
    return { ...event, url: at.origin + page };
  });
  const script = document.createElement("script");
  script.src = "/_vercel/insights/script.js";
  script.defer = true;
  document.head.append(script);
}
