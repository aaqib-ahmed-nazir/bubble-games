// Lights Out. Hide and seek in the dark. The TV shows torch beams and glowing
// eyes, and only your own phone knows where you are. Anyone who is found gets
// a small torch and joins the hunt, so nobody sits out.
Party.add("hide", (G) => {
  const S = Stage.open({ sky: "#0b1030", fov: 33, reach: 18, sunAt: [-7, 20, 9], sun: 1.9, sunColor: "#ffe7c4", fill: 1.45, top: "#fff0dc", ground: "#a37fc0" });
  const { cast } = G,
    n = cast.length,
    RX = 13,
    RZ = 7.6,
    HIDE = 6.5,
    SEEK = 30,
    people = cast.filter((p) => !p.bot),
    ROUNDS = people.length > 3 ? 4 : 3;
  // On a screen of your own there is nobody to keep the secret from.
  const alone = (p) => p.id === "keys" && (directPlay || people.length === 1);
  // ---- the lounge ------------------------------------------------------------
  const room = S.group(S.scene);
  S.slab(room, "#c98d5a", 0, -0.3, 0, RX * 2 + 2, 0.6, RZ * 2 + 2, 0.2);
  for (let i = -6; i <= 6; i++) S.shape(room, "cube", "#b97c4c", 0, 0.012, i * 1.2, RX * 2 + 1.6, 0.02, 0.05);
  S.slab(room, "#7a56c9", 0, 1.1, -RZ - 0.9, RX * 2 + 2.4, 2.8, 0.7, 0.25);
  for (const s of [-1, 1]) S.slab(room, "#6a48b8", s * (RX + 0.9), 1.1, 0, 0.7, 2.8, RZ * 2 + 2.4, 0.25);
  S.shape(room, "disc", "#ff8fc4", 0, 0.03, 1, 7.2, 0.06, 5.4);
  S.shape(room, "disc", "#ffd9ec", 0, 0.06, 1, 5.8, 0.06, 4.2);
  S.fuse(room, true);
  // Everything here blocks both cats and torches: x, z, width, depth.
  const walls = [];
  const block = (x, z, w, d) => walls.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
  Props.sofa(S, S.scene, -6.9, -2.9, 0, "#3f7fe0");
  block(-6.9, -2.9, 7, 2.7);
  Props.sofa(S, S.scene, 6.2, 3.5, Math.PI, "#e8506a");
  block(6.2, 3.5, 7, 2.7);
  Props.catTree(S, S.scene, 7.4, -4.5);
  block(7.4, -4.5, 3.1, 2.7);
  const stuff = S.group(S.scene);
  const box = (x, z, w, h, d, color) => {
    S.slab(stuff, color, x, h / 2, z, w, h, d, 0.12);
    S.shape(stuff, "cube", "#f3d9a4", x, h + 0.01, z, w * 0.16, 0.03, d);
  };
  box(-0.4, -4.7, 2.6, 2.3, 2.1, "#d09a5e");
  block(-0.4, -4.7, 2.6, 2.1);
  box(-3.4, 4, 2.4, 1.9, 2.3, "#c98f52");
  box(-3.2, 3.9, 1.5, 3, 1.4, "#dca869");
  block(-3.4, 4, 2.4, 2.3);
  // A low bookcase, a toy chest and a cabinet.
  S.slab(stuff, "#94582f", 2.6, 1, -1.9, 3.6, 2, 1.1, 0.12);
  ["#e8354a", "#ffd23d", "#17b36b", "#1f8fff", "#a457f0", "#ff8a3d"].forEach((c, i) => S.slab(stuff, c, 1.25 + i * 0.52, 2.35, -1.9, 0.4, 0.75 + (i % 3) * 0.14, 0.75, 0.05));
  block(2.6, -1.9, 3.6, 1.1);
  S.slab(stuff, "#17916b", 11.4, 0.9, -0.2, 1.9, 1.8, 3, 0.2);
  S.slab(stuff, "#ffd23d", 11.4, 1.85, -0.2, 2, 0.3, 3.1, 0.12);
  block(11.4, -0.2, 2, 3.1);
  S.slab(stuff, "#b0673d", -11.5, 1.1, 1, 1.8, 2.2, 3, 0.16);
  S.shape(stuff, "cup", "#ff8a3d", -11.5, 2.6, 1, 1.2, 0.9, 1.2);
  for (let i = 0; i < 5; i++) S.shape(stuff, "ball", "#2f9e5c", -11.5 + Math.cos(i * 1.26) * 0.5, 3.4, 1 + Math.sin(i * 1.26) * 0.5, 0.9);
  block(-11.5, 1, 1.9, 3.1);
  S.fuse(stuff, true);
  Props.gift(S, S.scene, -8.6, 0, 4.7, 2.2, 1.9, 2, "#ff5ca8");
  Props.gift(S, S.scene, -7, 0, 4.3, 1.5, 1.3, 1.6, "#38a9ff", "#ffe14d", 0.3);
  block(-8, 4.6, 3.6, 2.3);
  const map = walls.map(([a, b, c, d]) => [a / RX, b / RZ, c / RX, d / RZ].map((v) => Math.round((v + 1) * 50)));

  // ---- the players -----------------------------------------------------------
  // Everybody gets a turn with the torch, people first. A second torch goes to
  // a computer when there is one, so people mostly hide from each other.
  const mixed = (list) => list.map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map(([, p]) => p);
  const queue = [...mixed(people), ...mixed(cast.filter((p) => p.bot))];
  const torches = n > 5 ? 2 : 1;
  const next = (ok) => {
    const p = queue.find(ok) || queue[0];
    queue.splice(queue.indexOf(p), 1);
    queue.push(p);
    return p;
  };
  for (const p of cast) {
    p.rig = S.critter(p, 0.94);
    p.torch = S.group(p.rig.root, 5, 13, -8);
    S.shape(p.torch, "tube", "#ffd23d", 0, 0, 0, 3, 7, 3, Math.PI / 2);
    S.shape(p.torch, "tube", S.mat("#fffbe0", { glow: 0.9 }), 0, 0, -4.4, 4.4, 2.2, 4.4, Math.PI / 2);
    Object.assign(p, { finds: 0, kept: 0, role: "hide" });
  }
  let round = -1,
    phase = "lit",
    time = 0,
    dark = 0,
    started = false,
    tick = 0,
    clock = 0,
    noise = null;
  const hunts = (p) => p.role !== "hide";
  const hiding = () => cast.filter((p) => p.role === "hide");
  const reach = (p) => (p.role === "seek" ? 9 : 5.6);
  const glare = (p) => (p.role === "seek" ? 7.5 : 4.5);
  const WIDE = 0.44;
  // How far a straight line gets before it meets furniture or a wall.
  function ray(x, z, dx, dz, far) {
    let best = far;
    if (dx) best = Math.min(best, ((dx > 0 ? RX : -RX) - x) / dx);
    if (dz) best = Math.min(best, ((dz > 0 ? RZ : -RZ) - z) / dz);
    for (const [x0, z0, x1, z1] of walls) {
      const a = dx ? (x0 - x) / dx : x > x0 && x < x1 ? -1e9 : 1e9,
        b = dx ? (x1 - x) / dx : x > x0 && x < x1 ? 1e9 : -1e9,
        c = dz ? (z0 - z) / dz : z > z0 && z < z1 ? -1e9 : 1e9,
        d = dz ? (z1 - z) / dz : z > z0 && z < z1 ? 1e9 : -1e9;
      const near = Math.max(Math.min(a, b), Math.min(c, d)),
        end = Math.min(Math.max(a, b), Math.max(c, d));
      if (near < end && end > 0 && near < best) best = Math.max(0, near);
    }
    return best;
  }
  const turnTo = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  function lights(p, q) {
    const dx = q.x - p.x,
      dz = q.z - p.z,
      d = Math.hypot(dx, dz) || 0.01;
    if (d > reach(p) || Math.abs(turnTo(Math.atan2(dx, dz) - p.aim)) > WIDE + 0.35 / d) return false;
    return ray(p.x, p.z, dx / d, dz / d, d) > d - 0.35;
  }
  function deal() {
    round++;
    const it = [next(() => true)];
    if (torches > 1) it.push(next((p) => p !== it[0] && (p.bot || people.length > ROUNDS)));
    let k = 0;
    cast.forEach((p) => {
      const seeks = it.includes(p),
        a = (k / Math.max(1, n - torches)) * Math.PI * 2;
      if (!seeks) k++;
      const at = seeks ? it.indexOf(p) * 2 - (torches - 1) : 0;
      Object.assign(p, {
        role: seeks ? "seek" : "hide",
        x: seeks ? at : Math.cos(a) * 2.9,
        z: seeks ? 1 : 1 + Math.sin(a) * 2.1,
        vx: 0,
        vz: 0,
        aim: seeks ? at * 0.4 : a,
        cool: 0,
        heat: 0,
        stun: 0,
        seen: 0,
        blink: 1 + Math.random() * 3,
        eyes: 0,
        beat: 0,
        flash: 0,
        plan: null,
        think: 0,
      });
      p.face = [Math.sin(p.aim), Math.cos(p.aim)];
    });
    phase = "lit";
    time = 2.4;
    noise = null;
    S.it = it;
  }
  function found(q, by) {
    by.finds++;
    G.score(by, by.role === "seek" ? 3 : 2, { x: by.x, y: 3.6, z: by.z });
    Object.assign(q, { role: "help", stun: 1.3, heat: 0, cool: 1.5, seen: 0 });
    G.sfx.pop(4);
    G.buzz(q, 350);
    G.buzz(by, 90);
    S.shake(0.25);
    S.burst(q.x, 1.8, q.z, { n: 26, color: ["#fff", "#ffe14d", q.color], speed: 6, up: 4, size: 0.28 });
    S.float("FOUND!", q.x, 4.6, q.z, "#ffdf17", 62);
  }
  function button(p) {
    if (!p.tap("a") || p.cool > 0 || p.stun > 0 || phase !== "seek") return;
    if (hunts(p)) {
      // A camera flash shows everyone nearby, even behind the sofa.
      p.flash = 0.75;
      p.cool = p.role === "seek" ? 8 : 12;
      G.sfx.ding();
      for (const q of hiding()) if (Math.hypot(q.x - p.x, q.z - p.z) < glare(p)) noise = { x: q.x, z: q.z, at: clock };
    } else {
      p.cool = 4;
      p.eyes = 1.3;
      p.call = 1;
      noise = { x: p.x, z: p.z, at: clock };
      G.score(p, 1);
      meow(p.slot % 2);
    }
  }
  function move(p, dt) {
    for (const k of ["cool", "stun", "flash", "eyes"]) p[k] = Math.max(0, p[k] - dt);
    p.call = Math.max(0, (p.call || 0) - dt * 1.1);
    const able = p.stun <= 0 && phase !== "lit" && !(phase === "hide" && hunts(p));
    let x = able ? p.pad.x : 0,
      z = able ? p.pad.y : 0;
    const m = Math.hypot(x, z);
    if (m > 1) {
      x /= m;
      z /= m;
    }
    if (m > 0.15) p.face = [x, z];
    const pace = p.role === "seek" ? 5.6 : p.role === "help" ? 5.2 : phase === "hide" ? 6.6 : 5,
      k = 1 - Math.exp(-dt * 11);
    p.vx += (x * pace - p.vx) * k;
    p.vz += (z * pace - p.vz) * k;
    p.x = clamp(p.x + p.vx * dt, 0.6 - RX, RX - 0.6);
    p.z = clamp(p.z + p.vz * dt, 0.6 - RZ, RZ - 0.6);
    const fat = 0.55;
    for (const [x0, z0, x1, z1] of walls) {
      if (p.x < x0 - fat || p.x > x1 + fat || p.z < z0 - fat || p.z > z1 + fat) continue;
      const out = [p.x - x0 + fat, x1 + fat - p.x, p.z - z0 + fat, z1 + fat - p.z],
        i = out.indexOf(Math.min(...out));
      if (i === 0) p.x = x0 - fat;
      else if (i === 1) p.x = x1 + fat;
      else if (i === 2) p.z = z0 - fat;
      else p.z = z1 + fat;
    }
    p.aim += turnTo(Math.atan2(p.face[0], p.face[1]) - p.aim) * (1 - Math.exp(-dt * 9));
    button(p);
  }
  function pose(p, dt, t) {
    const v = Math.hypot(p.vx || 0, p.vz || 0),
      won = phase === "end" && p.role === "hide";
    p.rig.root.visible = dark < 0.4 || hunts(p) || p.seen > 0 || alone(p);
    p.rig.root.position.set(p.x, p.stun > 0 ? Math.abs(Math.sin(p.stun * 7)) * 0.9 : 0, p.z);
    p.rig.turn(p.face[0], p.face[1], Math.min(1, dt * 14));
    p.rig.animate(t, dt, { speed: v * 1.3, pose: p.stun > 0 ? "stun" : won ? "cheer" : phase === "hide" && hunts(p) ? "sneak" : p.role === "hide" ? "sneak" : "hold", happy: won || p.role === "seek" });
    p.torch.visible = hunts(p) && p.stun <= 0;
  }
  const show = (p) => {
    const left = hiding().length;
    if (p.role === "hide")
      return G.view(p, {
        l: directPlay ? "stick" : "hide",
        a: "MEOW",
        me: [Math.round((p.x / RX + 1) * 50), Math.round((p.z / RZ + 1) * 50)],
        map,
        glow: phase === "seek" && p.cool <= 0,
        live: phase === "end" ? "You made it!" : phase === "hide" ? "HIDE! " + Math.ceil(time) : phase === "seek" ? "Stay hidden · " + p.score : "Lights out soon...",
        mood: p.beat > 0 ? "#ff3046" : "#3b2a78",
      });
    G.view(p, {
      l: "stick",
      a: "FLASH",
      glow: p.cool <= 0 && phase === "seek",
      live: phase === "hide" ? "No peeking! " + Math.ceil(time) : phase === "seek" ? "🔦 " + left + " still hiding" : "🔦 You have the torch",
      mood: "#ffb01f",
    });
  };
  // ---- the computer ----------------------------------------------------------
  const spots = [[-12, -6.7], [12, -6.7], [-12, 6.7], [12, 6.7]];
  for (const [a, b, c, d] of walls)
    for (const [x, z] of [[(a + c) / 2, b - 0.9], [(a + c) / 2, d + 0.9], [a - 0.9, (b + d) / 2], [c + 0.9, (b + d) / 2]])
      if (Math.abs(x) < RX - 0.6 && Math.abs(z) < RZ - 0.6 && !walls.some(([e, f, g, h]) => x > e - 0.5 && x < g + 0.5 && z > f - 0.5 && z < h + 0.5)) spots.push([x, z]);
  // Head for a place, and feel along the furniture when it is in the way.
  function steer(p, x, z, pace) {
    const dx = x - p.x,
      dz = z - p.z,
      d = Math.hypot(dx, dz);
    if (d < 0.5) return (p.pad.x = p.pad.y = 0), true;
    const want = Math.atan2(dx, dz);
    let go = want;
    for (const off of [0, 0.5, 1, 1.5, 2.1]) {
      const a = want + off * p.side,
        room = Math.min(1.7, d);
      const clear = [-0.5, 0.5].every((s) => ray(p.x + Math.cos(a) * s, p.z - Math.sin(a) * s, Math.sin(a), Math.cos(a), 1.7) >= room - 0.05);
      if (clear) {
        go = a;
        break;
      }
    }
    p.pad.x = Math.sin(go) * pace;
    p.pad.y = Math.cos(go) * pace;
    return false;
  }
  function bot(p, dt) {
    p.think -= dt;
    p.side ||= Math.random() < 0.5 ? 1 : -1;
    // Going nowhere? Try the other way round.
    p.lag = Math.hypot(p.vx, p.vz) < 1 && Math.hypot(p.pad.x, p.pad.y) > 0.3 ? (p.lag || 0) + dt : 0;
    if (p.lag > 0.5) {
      p.lag = 0;
      p.side *= -1;
      if (Math.random() < 0.5) p.plan = null;
    }
    const skill = [0.72, 0.86, 1][G.level];
    if (p.role === "hide") {
      const threat = cast.filter((q) => hunts(q) && Math.hypot(q.x - p.x, q.z - p.z) < 6).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
      const caught = p.heat > 0.05 || (threat && phase === "seek" && Math.abs(turnTo(Math.atan2(p.x - threat.x, p.z - threat.z) - threat.aim)) < 0.7);
      if (!p.plan || (caught && p.think < 0)) {
        p.think = [1.3, 0.8, 0.45][G.level];
        const far = (s) => {
          const from = threat || { x: 0, z: 1 },
            d = Math.hypot(s[0] - from.x, s[1] - from.z) || 1;
          const safe = ray(from.x, from.z, (s[0] - from.x) / d, (s[1] - from.z) / d, d) < d - 0.5 ? 5 : 0;
          return Math.min(d, 9) + safe - Math.hypot(s[0] - p.x, s[1] - p.z) * (phase === "hide" ? 0.25 : 0.7) + Math.random() * 6;
        };
        p.plan = spots.map((s) => [far(s), s]).sort((a, b) => b[0] - a[0])[0][1];
      }
      steer(p, ...p.plan, caught || phase === "hide" ? 1 : 0.55);
      if (phase === "seek" && p.cool <= 0 && !threat && Math.random() < dt * [0.04, 0.09, 0.14][G.level]) p.hit("a");
      return;
    }
    // Hunting: whoever is in the beam, then the last noise, then a look round.
    const prey = hiding()
      .filter((q) => lights(p, q) || Math.hypot(q.x - p.x, q.z - p.z) < 2)
      .sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
    if (prey) {
      p.plan = [prey.x, prey.z];
      p.think = 0.8;
    } else if (noise && clock - noise.at < 1.5 && p.heard !== noise.at && (p.role === "seek" || Math.random() < 0.3)) {
      p.heard = noise.at;
      const miss = [3, 1.6, 0.6][G.level];
      p.plan = [clamp(noise.x + (Math.random() - 0.5) * miss, -12, 12), clamp(noise.z + (Math.random() - 0.5) * miss, -6.8, 6.8)];
      p.think = 5;
    } else if (!p.plan || p.think < 0) {
      p.plan = spots[Math.floor(Math.random() * spots.length)];
      p.think = 5;
    }
    if (steer(p, ...p.plan, skill)) p.plan = null;
    if (p.cool <= 0 && Math.random() < dt * [0.1, 0.25, 0.5][G.level]) p.hit("a");
  }

  // ---- the dark --------------------------------------------------------------
  const at = (x, y, z) => S.project(x, y, z);
  function hole(pen, c, r, power) {
    const g = pen.createRadialGradient(c.x, c.y, 0, c.x, c.y, r);
    g.addColorStop(0, `rgba(0,0,0,${power})`);
    g.addColorStop(0.6, `rgba(0,0,0,${power * 0.85})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    pen.fillStyle = g;
    pen.beginPath();
    pen.arc(c.x, c.y, r, 0, 7);
    pen.fill();
  }
  function beam(pen, p, wide, power) {
    const far = reach(p),
      from = at(p.x, 0.6, p.z),
      tip = at(p.x + Math.sin(p.aim) * far, 0, p.z + Math.cos(p.aim) * far),
      side = at(p.x + far, 0, p.z),
      r = Math.max(Math.hypot(tip.x - from.x, tip.y - from.y), Math.hypot(side.x - from.x, side.y - from.y) * 0.8);
    const g = pen.createRadialGradient(from.x, from.y, 0, from.x, from.y, r);
    g.addColorStop(0, `rgba(0,0,0,${power})`);
    g.addColorStop(0.72, `rgba(0,0,0,${power * 0.92})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    pen.fillStyle = g;
    pen.beginPath();
    pen.moveTo(from.x, from.y);
    for (let i = 0; i <= 30; i++) {
      const a = p.aim + (i / 15 - 1) * wide,
        dx = Math.sin(a),
        dz = Math.cos(a);
      // Let the light climb a little way up whatever it lands on.
      const d = Math.min(far, ray(p.x, p.z, dx, dz, far) + 0.9),
        q = at(p.x + dx * d, 0, p.z + dz * d);
      pen.lineTo(q.x, q.y);
    }
    pen.closePath();
    pen.fill();
  }
  function night(pen, W) {
    const unit = Math.abs(at(1, 0, 0).x - at(0, 0, 0).x),
      H = Stage.H;
    pen.save();
    pen.globalAlpha = dark;
    pen.fillStyle = "#060a22";
    pen.fillRect(0, 0, W, H);
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = "destination-out";
    for (const p of cast) {
      if (hunts(p) && p.stun <= 0) {
        if (phase === "seek") {
          beam(pen, p, WIDE * 1.3, 0.3);
          beam(pen, p, WIDE * 1.14, 0.4);
          beam(pen, p, WIDE, 1);
        }
        hole(pen, at(p.x, 1.3, p.z), unit * 2, 1);
      } else if (p.stun > 0 || p.seen > 0) hole(pen, at(p.x, 1.3, p.z), unit * 2.1, 1);
      else if (alone(p)) hole(pen, at(p.x, 1.2, p.z), unit * 2, 0.7);
      if (p.flash > 0) hole(pen, at(p.x, 0.5, p.z), unit * glare(p) * 1.2, Math.min(1, p.flash * 2.2));
    }
    pen.globalCompositeOperation = "source-over";
    for (const p of cast) {
      if (p.role !== "hide") continue;
      if (p.call > 0) {
        // Everybody hears a meow, and sees where it came from.
        const c = at(p.x, 0.4, p.z);
        pen.globalAlpha = p.call;
        pen.strokeStyle = "#ffe14d";
        pen.lineWidth = 6;
        pen.beginPath();
        pen.ellipse(c.x, c.y, unit * (3.2 - p.call * 2.6), unit * (3.2 - p.call * 2.6) * 0.8, 0, 0, 7);
        pen.stroke();
        Stage.text("Meow!", c.x, c.y - unit * 2.6, 40, "#ffe14d");
      }
      if (p.rig.root.visible) continue;
      const v = Math.hypot(p.vx, p.vz) / 5,
        wink = p.blink < 0.45 ? Math.sin((p.blink / 0.45) * Math.PI) : 0,
        glow = clamp(Math.max(v * v * 0.95, wink * 0.9, p.eyes), 0, 1);
      if (glow < 0.04) continue;
      const c = at(p.x + p.face[0] * 0.3, 1.7, p.z);
      pen.globalAlpha = glow;
      for (const s of [-1, 1]) {
        pen.fillStyle = "#fff27a";
        pen.beginPath();
        pen.ellipse(c.x + s * unit * 0.3, c.y, unit * 0.2, unit * 0.25 * (0.35 + glow * 0.65), 0, 0, 7);
        pen.fill();
        pen.fillStyle = "#0a0e26";
        pen.beginPath();
        pen.ellipse(c.x + s * unit * 0.3, c.y, unit * 0.055, unit * 0.2 * (0.35 + glow * 0.65), 0, 0, 7);
        pen.fill();
      }
    }
    pen.restore();
  }
  deal();
  return {
    seconds: 400,
    clock: false,
    zoom: 0.85,
    lean: 0.35,
    unit: (p) => p.score + " pts · " + p.finds + (p.finds === 1 ? " find" : " finds"),
    banner: () => (!started ? "Lights Out" : phase === "seek" ? "🔦 " + Math.max(0, Math.ceil(time)) + "  · " + hiding().length + " hiding" : "Round " + (round + 1) + " of " + ROUNDS),
    keys: ["Run with the arrow keys. Moving makes your eyes glow", "Space: meow for a point, or flash if you have the torch", "Found? You get a torch too. Go and find the rest"],
    pads: () => cast.forEach(show),
    idle(dt, t) {
      S.cam(0, 21.5, 16.5, 0, 0, 0.7);
      if (phase !== "end") for (const p of cast) p.stun = 0;
      for (const p of cast) pose(p, dt, t);
    },
    go() {
      started = true;
    },
    play(dt, t) {
      time -= dt;
      clock += dt;
      dark += clamp((phase === "hide" || phase === "seek" ? 0.95 : 0) - dark, -dt * 3, dt * 3);
      for (const p of cast) move(p, dt);
      if (phase === "lit" && time < 0) {
        phase = "hide";
        time = HIDE;
        G.sfx.whirr();
        for (const p of hiding()) G.buzz(p, 120);
      } else if (phase === "hide" && time < 0) {
        phase = "seek";
        time = SEEK;
        tick = 5;
        G.sfx.whistle();
        S.shake(0.2);
      } else if (phase === "seek") {
        const left = hiding();
        if ((tick -= dt) < 0) {
          tick = 5;
          for (const p of left) {
            G.score(p, 1);
            p.kept += 5;
          }
        }
        for (const q of left) {
          q.blink -= dt;
          if (q.blink < 0) q.blink = 2.6 + Math.random() * 2.6;
          let by = null,
            near = 99;
          for (const p of cast) {
            if (!hunts(p) || p.stun > 0) continue;
            const d = Math.hypot(q.x - p.x, q.z - p.z);
            near = Math.min(near, d);
            if (d < 1.25) {
              by = p;
              q.heat = 1;
            } else if (lights(p, q)) by ??= p;
          }
          q.heat = clamp(q.heat + (by ? dt / 0.42 : -dt * 2), 0, 1);
          const shown = by || cast.some((p) => p.flash > 0 && Math.hypot(q.x - p.x, q.z - p.z) < glare(p));
          q.seen = shown ? 0.15 : Math.max(0, q.seen - dt);
          // Your heart thumps when a torch comes close.
          q.beat = near < 4.5 ? q.beat - dt || -0.01 : 0;
          if (near < 4.5 && q.beat <= 0) {
            q.beat = 0.35 + near * 0.12;
            G.buzz(q, 45);
          }
          if (by && q.heat >= 1) found(q, by);
        }
        if (time < 0 || !hiding().length) {
          phase = "end";
          time = 3;
          const safe = hiding();
          for (const p of safe) G.score(p, 3, { x: p.x, y: 3.6, z: p.z });
          safe.length ? G.sfx.win() : G.sfx.boom();
        }
      } else if (phase === "end" && time < 0) {
        if (round + 1 >= ROUNDS) return G.done();
        deal();
      }
      S.glide(0, 21.5, 16.5, 0, 0, 0.7, dt * 2);
      for (const p of cast) {
        pose(p, dt, t);
        show(p);
      }
    },
    bot(p, dt) {
      if (phase === "lit" || phase === "end") p.pad.x = p.pad.y = 0;
      else bot(p, dt);
    },
    draw(pen, W) {
      if (dark > 0.01) night(pen, W);
      for (const p of cast) if (dark < 0.4 || hunts(p) || (alone(p) && phase !== "end")) Stage.tag(p, p.x, 3.3, p.z, hunts(p) ? "🔦" : "");
      if (!started) return;
      const say = (a, b, tone = "#ffdf17") => {
        Stage.text(a, W / 2, 205, 72, tone);
        if (b) Stage.text(b, W / 2, 272, 38);
      };
      if (phase === "lit") say(S.it.map((p) => p.name).join(" & ") + (S.it.length > 1 ? " have" : " has") + " the torch!", "Everyone else: pick a hiding place");
      else if (phase === "hide") say("HIDE! " + Math.ceil(time), people.length > 1 && !directPlay ? "Your phone shows where you are" : "Stand still and your eyes stop glowing");
      else if (phase === "end") {
        const safe = hiding();
        say(safe.length ? (safe.length > 3 ? safe.length + " cats" : safe.map((p) => p.name).join(" & ")) + " got away!" : "Everyone found!", safe.length ? "+3 for staying hidden" : "Nowhere left to hide");
      }
    },
    debug: {
      report: () => JSON.stringify(cast.map((p) => [p.name, p.score, p.finds, p.kept])),
      get state() {
        return { phase, round, time, dark };
      },
    },
  };
});
