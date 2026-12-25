// The LAN WebSocket server and the hosted TV enforce the same seat rules.
// The TV owns the race. A remote can only request a seat and operate its own kart.
const Racer = require("./public/driver.js");
function send(ws, msg) {
  if (ws?.readyState === 1) ws.send(JSON.stringify(msg));
}
const unit = (n) =>
  Number.isFinite(n) ? Math.round(Math.max(-1, Math.min(1, n)) * 1000) / 1000 : 0;
const whole = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
// Party controls. Rebuild every message from checked fields so a phone can
// only ever steer, tap, choose or doodle as itself.
function partyInput(m, id) {
  if (m.type === "pad")
    return {
      type: "pad",
      id,
      x: unit(m.x),
      y: unit(m.y),
      a: m.a === true,
      b: m.b === true,
    };
  if (m.type === "gaze") return { type: "gaze", id, x: unit(m.x), y: unit(m.y) };
  if (m.type === "pick" && whole(m.n, 63) && whole(m.t, 1e6))
    return { type: "pick", id, n: m.n, t: m.t };
  if (m.type === "ink") {
    if (m.clear === true) return { type: "ink", id, clear: true };
    if (
      !Array.isArray(m.p) ||
      m.p.length > 80 ||
      m.p.length % 2 ||
      !m.p.every((n) => whole(n, 1000)) ||
      !whole(m.c, 9) ||
      !whole(m.w, 2)
    )
      return null;
    return { type: "ink", id, p: m.p, c: m.c, w: m.w, start: m.start === true };
  }
  return null;
}
const gameId = (v) =>
  typeof v === "string" && /^[a-z]{2,12}$/.test(v) ? v : "";
function attachRoom(ws, rooms, nextCode, advertise, controllerOnly = false) {
  let room, id;
  let since = Date.now(),
    received = 0;
  ws.on("message", (raw, binary) => {
    const host = room?.host === ws;
    if (binary || raw == null || raw.length > (host ? 16384 : 1500)) return;
    // Two simultaneous thumbs plus tilt can send many events. Reject sustained
    // floods early, before parsing any more controller payloads.
    const now = Date.now();
    if (now - since >= 1000) {
      since = now;
      received = 0;
    }
    if (++received > (host ? 350 : room ? 210 : 35))
      return ws.close(4008, "Too many messages");
    let m;
    try {
      m = JSON.parse(raw);
    } catch {
      return;
    }
    if (!m || typeof m !== "object" || Array.isArray(m)) return;
    if (!room) {
      let code = typeof m.code === "string" ? m.code.toUpperCase() : "";
      if (m.type === "host" && !controllerOnly) {
        if (
          !/^([A-Z0-9]{4}|[A-Z0-9]{6})$/.test(code) ||
          code === "JOIN" ||
          rooms.has(code)
        ) {
          do {
            code = nextCode();
          } while (rooms.has(code));
        }
        room = {
          code,
          host: ws,
          players: new Map(),
          phase: "lobby",
          locked: false,
          allowed: new Set(),
        };
        rooms.set(code, room);
        advertise(room);
        return;
      }
      if (m.type !== "join" && m.type !== "seats") return;
      const r = rooms.get(code);
      if (!r)
        return send(ws, { error: "Waiting for the TV… Check your room link." });
      if (!Racer.identity(m.id))
        return send(ws, { error: "Reopen the room link to reconnect." });
      id = m.id;
      const old = r.players.get(id);
      const busy = [...r.players.values()]
        .filter((p) => p.id !== id)
        .map((p) => p.slot);
      if (r.keyboard) busy.push(r.keyboard.slot);
      const blocked = old
        ? ""
        : r.locked && !r.allowed.has(id)
          ? "Room locked. Ask the host to unlock it."
          : r.phase !== "lobby" && !r.open
            ? "Game underway. You can join when this round ends."
            : busy.length >= 8
              ? "Room full"
              : "";
      if (m.type === "seats") return send(ws, { type: "seats", busy, blocked });
      if (blocked) return send(ws, { error: blocked });
      const free = (slot) => !busy.includes(slot);
      let slot = old?.slot ?? Racer.pick(free);
      if (r.phase === "lobby" && Racer.slot(m.character)) {
        if (!free(m.character))
          return send(ws, {
            error: "That character is taken. Pick another or use Auto pick.",
          });
        slot = m.character;
      }
      if (!Racer.slot(slot)) return send(ws, { error: "Room full" });
      const name =
        old && r.phase !== "lobby" ? old.name : Racer.nickname(m.name);
      if (!name) return send(ws, { error: "Enter a racer name." });
      if (
        Racer.key(r.keyboard?.name) === Racer.key(name) ||
        [...r.players.values()].some(
          (p) => p.id !== id && Racer.key(p.name) === Racer.key(name),
        )
      ) {
        return send(ws, {
          error:
            "That name is already racing. Remove the old player on the TV or pick another name.",
        });
      }
      room = r;
      const kit = Racer.kit(old && r.phase !== "lobby" ? old.kit : m.kit);
      const look = Racer.look(m.look);
      const player = { id, name, slot, kit, look };
      const status = r.phase === "results" ? old?.status : null;
      r.players.set(id, { ...player, ws, status });
      old?.ws?.close(4001, "Moved to another tab");
      send(ws, {
        type: "joined",
        ...player,
        phase: r.phase,
        track: r.track,
        event: r.event,
        game: r.game,
      });
      if (status) send(ws, status);
      send(r.host, { type: "join", ...player });
      return;
    }
    if (host) {
      if (m.type === "remove") {
        const entry = room.players.get(m.id);
        if (entry) {
          room.allowed.delete(m.id);
          room.players.delete(m.id);
          entry.ws?.close(4002, "Removed by host");
          send(ws, { type: "leave", id: m.id, kicked: true });
        }
      }
      if (m.type === "phase") {
        if (!["lobby", "race", "paused", "results"].includes(m.phase)) return;
        room.phase = m.phase;
        if (m.locked === true && !room.locked)
          room.allowed = new Set(room.players.keys());
        room.locked = m.locked === true;
        // A game night takes latecomers between rounds.
        room.open = m.open === true;
        room.game = gameId(m.game);
        room.keyboard = Racer.slot(m.keyboard?.slot)
          ? { slot: m.keyboard.slot, name: Racer.nickname(m.keyboard.name) }
          : null;
        room.track = typeof m.track === "string" ? m.track.slice(0, 40) : "";
        room.event = typeof m.event === "string" ? m.event.slice(0, 40) : "";
        if (room.phase !== "lobby" && Array.isArray(m.reserved)) {
          for (const p of m.reserved.slice(0, 8)) {
            if (
              !Racer.identity(p?.id) ||
              room.players.has(p.id) ||
              room.players.size + Number(!!room.keyboard) >= 8
            )
              continue;
            if (
              !Racer.slot(p.slot) ||
              p.slot === room.keyboard?.slot ||
              [...room.players.values()].some((q) => q.slot === p.slot)
            )
              continue;
            room.players.set(p.id, {
              id: p.id,
              slot: p.slot,
              name: Racer.nickname(p.name),
              kit: Racer.kit(p.kit),
              look: Racer.look(p.look),
              ws: null,
            });
          }
        }
        for (const [key, p] of room.players) {
          if (m.phase !== "results") p.status = null;
          if (!p.ws && m.phase === "lobby") {
            room.players.delete(key);
            send(ws, { type: "leave", id: key });
            continue;
          }
          send(p.ws, {
            type: "phase",
            phase: room.phase,
            track: room.track,
            event: room.event,
            game: room.game,
          });
        }
      }
      if (m.type === "pad" && m.v && typeof m.v === "object")
        send(room.players.get(m.id)?.ws, { type: "pad", v: m.v });
      if (m.type === "status") {
        const player = room.players.get(m.id);
        if (player) {
          player.status = m;
          send(player.ws, m);
        }
      }
    } else if (room.players.get(id)?.ws === ws) {
      if (
        m.type === "kart" &&
        (room.phase === "lobby" || room.phase === "results") &&
        Racer.kit(m.kit) === m.kit &&
        room.players.get(id).kit !== m.kit
      ) {
        room.players.get(id).kit = m.kit;
        send(room.host, { type: "kart", id, kit: m.kit });
      }
      if (m.type === "look" && Array.isArray(m.look)) {
        const look = Racer.look(m.look);
        room.players.get(id).look = look;
        send(room.host, { type: "look", id, look });
      }
      const party = partyInput(m, id);
      if (party) send(room.host, party);
      if (m.type === "input")
        send(room.host, {
          type: "input",
          id,
          turn: Number.isFinite(m.turn) ? Math.max(-1, Math.min(1, m.turn)) : 0,
          use: m.use === true,
          ...(m.paw === true ? { paw: true } : {}),
          gas: m.gas === true,
          brake: m.brake === true,
          drift: m.drift === true,
          auto: m.auto === true,
        });
      if (m.type === "quit" && room.phase === "lobby") ws.close();
    }
  });
  ws.on("close", () => {
    if (!room) return;
    if (ws === room.host) {
      rooms.delete(room.code);
      for (const p of room.players.values()) p.ws?.close();
    } else if (room.players.get(id)?.ws === ws) {
      if (room.phase === "lobby") room.players.delete(id);
      else room.players.get(id).ws = null;
      send(room.host, { type: "leave", id });
    }
  });
}
module.exports = { attachRoom, send };
