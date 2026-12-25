// Messy Paws. A clean white rug, eight cats and far too much paint. Whoever
// covers the most when the whistle goes wins.
Party.add("paint", (G) => {
  const HX = 14.5,
    HZ = 8.6,
    CELL = 0.5,
    GX = Math.round((HX * 2) / CELL),
    GZ = Math.round((HZ * 2) / CELL),
    PX = 32;
  const S = Stage.open({ sky: "#ffe7c9", fov: 32, reach: 19, sunAt: [-9, 22, 11], fill: 1.75, sun: 2.1, top: "#ffffff", ground: "#ffd9b8" });
  S.sky("#ffc98f", "#fff2df");
  const { cast } = G;
  // ---- the room -----------------------------------------------------------
  const room = S.group(S.scene);
  for (let i = 0; i < 17; i++) S.slab(room, i % 2 ? "#d99c62" : "#e3aa70", 0, -0.32, -15 + i * 2.4, 62, 0.4, 2.34, 0.05);
  S.slab(room, "#7ec8c2", 0, 6, -16.4, 62, 13, 0.6, 0.1);
  S.slab(room, "#ffffff", 0, 0.4, -15.9, 62, 1.1, 0.5, 0.1);
  for (let i = 0; i < 11; i++) S.slab(room, "#92d5cf", -25 + i * 5, 6.4, -16.05, 1.6, 10, 0.1, 0.04);
  S.slab(room, "#fff8ec", 0, 0, 0, HX * 2 + 1.6, 0.34, HZ * 2 + 1.6, 0.16);
  for (let i = 0; i < 40; i++) for (const s of [-1, 1]) S.slab(room, "#ffe2b8", s * (HX + 1.15), 0, -HZ - 0.4 + (i / 39) * (HZ * 2 + 0.8), 0.9, 0.12, 0.22, 0.05);
  S.fuse(room, true);
  Props.sofa(S, S.scene, -8.6, -12.6, 0, "#ff7d9c");
  Props.sofa(S, S.scene, 8.4, -12.6, 0, "#ffb347");
  Props.catTree(S, S.scene, 0, -12.8);
  if (G.season === "xmas") Props.tree(S, S.scene, -17.6, -11.4, 1);
  else Props.lamp(S, S.scene, -16.6, -11.6);
  Props.lamp(S, S.scene, 16.8, -11.6);
  // ---- the rug ------------------------------------------------------------
  const page = S.sketch(GX * PX / 2, GZ * PX / 2, (c, w, h) => {
    c.fillStyle = "#fffdf7";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#f1e4cf";
    c.lineWidth = 5;
    for (let i = 1; i < 3; i++) c.strokeRect(i * 22, i * 22, w - i * 44, h - i * 44);
  });
  const ink = page.getContext("2d");
  const skin = S.picture(page, { alpha: false, lit: true });
  // It changes all the time, so skip the smaller copies phones would rebuild.
  skin.map.generateMipmaps = false;
  skin.map.minFilter = THREE.LinearFilter;
  const rug = S.shape(S.scene, "plane", skin, 0, 0.19, 0, HX * 2, HZ * 2, 1, -Math.PI / 2);
  rug.castShadow = false;
  rug.receiveShadow = true;
  const own = new Int8Array(GX * GZ).fill(-1),
    area = cast.map(() => 0);
  let fresh = false;
  const cellAt = (x, z) => {
    const i = Math.floor((x + HX) / CELL),
      j = Math.floor((z + HZ) / CELL);
    return i < 0 || j < 0 || i >= GX || j >= GZ ? -1 : j * GX + i;
  };
  function blot(x, z, r, who) {
    const i0 = Math.max(0, Math.floor((x - r + HX) / CELL)),
      i1 = Math.min(GX - 1, Math.floor((x + r + HX) / CELL)),
      j0 = Math.max(0, Math.floor((z - r + HZ) / CELL)),
      j1 = Math.min(GZ - 1, Math.floor((z + r + HZ) / CELL));
    let won = 0;
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const cx = (i + 0.5) * CELL - HX - x,
          cz = (j + 0.5) * CELL - HZ - z;
        if (cx * cx + cz * cz > r * r) continue;
        const k = j * GX + i,
          was = own[k];
        if (was === who) continue;
        if (was >= 0) area[was]--;
        if (who >= 0) area[who]++;
        own[k] = who;
        won++;
      }
    const s = PX / 2 / CELL;
    ink.fillStyle = who < 0 ? "#fffdf7" : cast[who].color;
    ink.beginPath();
    ink.arc((x + HX) * s, (z + HZ) * s, r * s * 1.06, 0, 7);
    ink.fill();
    fresh = true;
    return won;
  }
  // A big blot with drips round the edge.
  function splash(x, z, r, who) {
    const won = blot(x, z, r, who);
    for (let i = 0; i < 11; i++) {
      const a = i * 0.571 + Math.random() * 0.4,
        d = r * (0.95 + Math.random() * 0.5);
      blot(x + Math.cos(a) * d, z + Math.sin(a) * d, r * (0.1 + Math.random() * 0.16), who);
    }
    S.burst(x, 0.5, z, { n: 30, color: [cast[who].color, "#ffffff"], speed: 6, up: 5, size: 0.34, floor: 0.25 });
    return won;
  }
  const share = (p) => (area[p.seat] / (GX * GZ)) * 100;
  // ---- cats, pots and the robot --------------------------------------------
  cast.forEach((p, i) => {
    const a = (i / cast.length) * Math.PI * 2 + 0.5;
    p.rig = S.critter(p, 0.92);
    p.ready = S.shape(S.scene, "ring", S.mat(p.color, { flat: true, alpha: 0.85 }), 0, 0.24, 0, 2.3, 2.3, 0.4, Math.PI / 2);
    Object.assign(p, { seat: i, x: Math.cos(a) * 9.6, z: Math.sin(a) * 5.6, vx: 0, vz: 0, face: [-Math.cos(a), -Math.sin(a)], cool: 1, big: 0, stun: 0, step: 0, foot: 1, hop: 0, goal: null });
  });
  const pots = Array.from({ length: 3 }, () => {
    const g = S.group(S.scene, 0, -9, 0);
    S.shape(g, "cup", "#e8eef7", 0, 0.7, 0, 1.6, 1.4, 1.6, Math.PI);
    S.shape(g, "disc", "#ff5ca8", 0, 1.42, 0, 1.4, 0.06, 1.4);
    S.shape(g, "ring", "#9fb0cc", 0, 1.5, 0, 1.8, 1.8, 0.7);
    for (const [i, c] of ["#ffd23d", "#38a9ff", "#2fd06f"].entries()) S.shape(g, "ball", c, Math.cos(i * 2.1) * 0.35, 1.46, Math.sin(i * 2.1) * 0.35, 0.42, 0.14, 0.42);
    S.fuse(g);
    return { g, x: 0, z: 0, on: false, wait: 5 + Math.random() * 6 };
  });
  const robot = { x: 0, z: 0, a: 0.7, wait: 12, g: S.group(S.scene, 0, -9, 0) };
  S.shape(robot.g, "disc", "#f4f7fb", 0, 0.42, 0, 2.5, 0.62, 2.5);
  S.shape(robot.g, "disc", "#2b3558", 0, 0.75, 0, 1.7, 0.1, 1.7);
  S.shape(robot.g, "ball", S.mat("#4be3a0", { glow: 1 }), 0, 0.86, -0.75, 0.3);
  for (const s of [-1, 1]) S.shape(robot.g, "ball", "#ffffff", s * 0.42, 0.95, -0.42, 0.44);
  for (const s of [-1, 1]) S.shape(robot.g, "ball", "#1a2040", s * 0.42, 1, -0.6, 0.22);
  let started = false,
    tally = 0,
    lead = null;
  function splat(p) {
    p.cool = 4.2;
    p.hop = 0.42;
    G.sfx.splat();
    S.shake(0.2);
    const won = splash(p.x, p.z, p.big > 0 ? 3.1 : 2.3, p.seat);
    G.buzz(p, 90);
    if (won > 26) S.float("SPLAT!", p.x, 3.4, p.z, p.color, 52);
    for (const q of cast) {
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      if (q === p || d > 2.9 || q.stun > 0) continue;
      Object.assign(q, { stun: 0.8, vx: ((q.x - p.x) / (d || 1)) * 9, vz: ((q.z - p.z) / (d || 1)) * 9, hop: 0.4 });
      G.buzz(q, 160);
    }
  }
  function pose(p, dt, t) {
    const v = Math.hypot(p.vx, p.vz),
      up = p.hop > 0 ? Math.sin((p.hop / 0.42) * Math.PI) * 1.5 : 0;
    p.rig.root.position.set(p.x, 0.2 + up, p.z);
    p.rig.root.scale.setScalar(p.rig.base * (p.big > 0 ? 1.3 : 1));
    p.rig.turn(p.face[0], p.face[1], Math.min(1, dt * 14));
    p.rig.animate(t, dt, { speed: Math.min(9, v * 1.25), pose: p.stun > 0 ? "stun" : up > 0.2 ? "air" : "idle", happy: true });
    p.ready.position.set(p.x, 0.24, p.z);
    p.ready.visible = p.cool <= 0;
    p.ready.scale.setScalar(1);
    p.ready.scale.set(2.2 + Math.sin(t * 7) * 0.12, 2.2 + Math.sin(t * 7) * 0.12, 0.4);
  }
  cast.forEach((p) => (p.rig.base = p.rig.root.scale.x));
  const show = (p) => G.view(p, { l: "stick", a: "SPLAT", glow: p.cool <= 0, live: Math.round(share(p)) + "% of the rug", mood: p.color });
  return {
    seconds: 70,
    zoom: 0.72,
    lean: 0.5,
    chip: (p) => Math.round(share(p)) + "%",
    unit: (p) => Math.round(share(p)) + "% of the rug",
    keys: ["Run with the arrow keys. Your paws paint", "Space makes a big splat", "Grab paint pots. Mind the robot"],
    pads: () => cast.forEach(show),
    idle(dt, t) {
      S.cam(0, 20, 22.4, 0, -0.6, 0.3);
      for (const p of cast) pose(p, dt, t);
    },
    go() {
      started = true;
    },
    play(dt, t) {
      for (const p of cast) {
        p.cool -= dt;
        p.big -= dt;
        p.stun -= dt;
        p.hop -= dt;
        const free = p.stun <= 0;
        let x = free ? p.pad.x : 0,
          z = free ? p.pad.y : 0;
        const m = Math.hypot(x, z);
        if (m > 1) {
          x /= m;
          z /= m;
        }
        if (m > 0.15) p.face = [x, z];
        // Your own paint is slippery and fast. Everyone else's is sticky.
        const on = own[cellAt(p.x, p.z)] ?? -1;
        const speed = (on === p.seat ? 7.9 : on >= 0 ? 5.7 : 6.7) * (p.big > 0 ? 1.08 : 1);
        const k = 1 - Math.exp(-dt * (free ? 10 : 3));
        p.vx += (x * speed - p.vx) * k;
        p.vz += (z * speed - p.vz) * k;
        p.x = clamp(p.x + p.vx * dt, -HX + 0.4, HX - 0.4);
        p.z = clamp(p.z + p.vz * dt, -HZ + 0.4, HZ - 0.4);
        if (p.tap("a") && free && p.cool <= 0) splat(p);
        p.step -= Math.hypot(p.vx, p.vz) * dt;
        if (p.step < 0) {
          p.step = 0.32;
          blot(p.x, p.z, p.big > 0 ? 1.45 : 0.82, p.seat);
        }
      }
      for (let i = 0; i < cast.length; i++)
        for (let j = i + 1; j < cast.length; j++) {
          const a = cast[i],
            b = cast[j],
            dx = b.x - a.x,
            dz = b.z - a.z,
            q = Math.hypot(dx, dz) || 0.01,
            r = 1.15 + (a.big > 0 || b.big > 0 ? 0.35 : 0);
          if (q > r) continue;
          const push = (r - q) / q / 2;
          a.x -= dx * push;
          a.z -= dz * push;
          b.x += dx * push;
          b.z += dz * push;
        }
      for (const o of pots) {
        o.wait -= dt;
        if (!o.on && o.wait < 0) {
          Object.assign(o, { on: true, x: (Math.random() - 0.5) * HX * 1.7, z: (Math.random() - 0.5) * HZ * 1.6, y: 12 });
        }
        if (!o.on) continue;
        o.y = Math.max(0.2, o.y - dt * 20);
        o.g.position.set(o.x, o.y + (o.y < 0.3 ? Math.abs(Math.sin(t * 3)) * 0.25 : 0), o.z);
        o.g.rotation.y = t;
        const p = o.y < 1 && cast.find((p) => Math.hypot(p.x - o.x, p.z - o.z) < 1.5);
        if (!p) continue;
        o.on = false;
        o.wait = 7 + Math.random() * 6;
        o.g.position.y = -9;
        p.big = 7;
        p.cool = 0;
        G.sfx.power();
        G.buzz(p, 120);
        S.float("Big paws!", p.x, 3.6, p.z, "#ffe14d", 50);
        splash(p.x, p.z, 1.9, p.seat);
      }
      robot.wait -= dt;
      if (robot.wait < 0) {
        if (robot.g.position.y < 0) {
          Object.assign(robot, { x: 0, z: -HZ + 1, a: 0.6 + Math.random() * 1.8 });
          G.sfx.whirr();
          S.float("Robot's on!", 0, 3.6, -HZ + 1, "#ffffff", 54);
        }
        robot.x += Math.cos(robot.a) * 4.6 * dt;
        robot.z += Math.sin(robot.a) * 4.6 * dt;
        if (Math.abs(robot.x) > HX - 1.3 || Math.abs(robot.z) > HZ - 1.3) {
          robot.x = clamp(robot.x, -HX + 1.3, HX - 1.3);
          robot.z = clamp(robot.z, -HZ + 1.3, HZ - 1.3);
          robot.a = Math.atan2(-robot.z, -robot.x) + (Math.random() - 0.5) * 1.7;
        }
        robot.g.position.set(robot.x, 0.2, robot.z);
        robot.g.rotation.y = -robot.a - Math.PI / 2;
        blot(robot.x, robot.z, 1.15, -1);
        for (const p of cast) {
          const d = Math.hypot(p.x - robot.x, p.z - robot.z);
          if (d > 1.7 || p.stun > 0) continue;
          Object.assign(p, { stun: 0.6, hop: 0.4, vx: ((p.x - robot.x) / (d || 1)) * 10, vz: ((p.z - robot.z) / (d || 1)) * 10 });
          G.sfx.bonk();
          G.buzz(p, 130);
        }
      }
      if (fresh) skin.map.needsUpdate = true;
      fresh = false;
      tally -= dt;
      if (tally < 0) {
        tally = 0.4;
        for (const p of cast) if (area[p.seat] !== p.score) G.score(p, area[p.seat] - p.score);
        const top = [...cast].sort((a, b) => b.score - a.score)[0];
        if (top !== lead && share(top) > 5) {
          if (lead) S.float(top.name + " takes the lead!", 0, 5.4, -5, "#ffffff", 46);
          lead = top;
        }
      }
      for (const p of cast) {
        pose(p, dt, t);
        show(p);
      }
    },
    end() {
      for (const p of cast) p.score = area[p.seat];
    },
    bot(p, dt) {
      p.think -= dt;
      const near = p.goal && Math.hypot(p.goal.x - p.x, p.goal.z - p.z) < 0.9;
      if (p.think < 0 || near) {
        p.think = 1.2 + Math.random();
        const pot = pots.find((o) => o.on && Math.hypot(o.x - p.x, o.z - p.z) < 7);
        if (pot && Math.random() < 0.7) p.goal = pot;
        else {
          let best = -99;
          for (let i = 0; i < 10; i++) {
            const a = Math.random() * 6.283,
              r = 2 + Math.random() * 6,
              x = clamp(p.x + Math.cos(a) * r, -HX + 1, HX - 1),
              z = clamp(p.z + Math.sin(a) * r, -HZ + 1, HZ - 1);
            let v = -r * 0.12 + Math.random() * [3, 1.6, 0.6][G.level];
            for (let s = 1; s <= 4; s++) v += own[cellAt(p.x + ((x - p.x) * s) / 4, p.z + ((z - p.z) * s) / 4)] === p.seat ? -0.5 : 1;
            if (v > best) {
              best = v;
              p.goal = { x, z };
            }
          }
        }
      }
      const dx = p.goal.x - p.x,
        dz = p.goal.z - p.z,
        d = Math.hypot(dx, dz) || 1,
        s = [0.72, 0.87, 1][G.level];
      p.pad.x = (dx / d) * s;
      p.pad.y = (dz / d) * s;
      if (p.cool <= 0 && own[cellAt(p.x, p.z)] !== p.seat && Math.random() < [0.008, 0.02, 0.05][G.level]) p.hit("a");
    },
    draw(pen, W) {
      for (const p of cast) Stage.tag(p, p.x, 3.3 + (p.big > 0 ? 0.8 : 0), p.z);
      if (!started) return;
      // One bar shows who owns the rug.
      const w = Math.min(760, W * 0.46),
        x = W / 2 - w / 2;
      Stage.panel(x - 6, 104, w + 12, 30, "#14204ae0", 15);
      let at = x;
      pen.save();
      pen.beginPath();
      pen.roundRect(x, 109, w, 20, 10);
      pen.clip();
      for (const p of [...cast].sort((a, b) => area[b.seat] - area[a.seat])) {
        const bit = (area[p.seat] / (GX * GZ)) * w;
        pen.fillStyle = p.color;
        pen.fillRect(at, 109, bit + 1, 20);
        at += bit;
      }
      pen.restore();
    },
    debug: { area, share },
  };
});
