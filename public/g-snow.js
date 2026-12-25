// Snowball Showdown. Run, aim by facing, hold to charge. Hits freeze people
// into snowmen for a moment and Santa keeps dropping power-ups.
Party.add("snow", (G) => {
  const HX = 12.4,
    HZ = 6.6;
  const S = Stage.open({
    sky: "#24386f",
    fog: [34, 74],
    fov: 32,
    reach: 17,
    sunAt: [-9, 17, 9],
    sun: 1.9,
    sunColor: "#ffe9c9",
    fill: 2.15,
    top: "#d5e4ff",
    ground: "#b9c8ff",
  });
  S.sky("#111c4a", "#5a78cc", { stars: 170, moon: [330, 90, 22] });
  S.cam(0, 19.6, 21, 0, 0.2, 0.9);
  const set = S.group(S.scene);
  S.shape(set, "tube", "#eaf3ff", 0, -0.5, 0, 90, 1, 90).castShadow = false;
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4,
      r = 4 + (i % 9) * 1.5;
    S.shape(set, "ball", i % 2 ? "#dbe9ff" : "#ffffff", Math.cos(a) * r * 1.2, 0, Math.sin(a) * r * 0.6, 1.8, 0.1, 1.2).castShadow = false;
  }
  // The frozen pond is slippery.
  const pond = { x: 0, z: 0.2, r: 3.1 };
  S.shape(set, "disc", "#ffffff", pond.x, 0.02, pond.z, pond.r * 2.25, 0.08, pond.r * 1.9).castShadow = false;
  S.fuse(set, true);
  S.shape(S.scene, "disc", S.mat("#8fdcff", { rough: 0.12 }), pond.x, 0.05, pond.z, pond.r * 2, 0.06, pond.r * 1.66).castShadow = false;
  const far = S.group(S.scene);
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * Math.PI * 2,
      x = Math.cos(a) * (18 + (i % 3) * 2.5),
      z = Math.sin(a) * (12 + (i % 4) * 1.6) - 1;
    if (z < 9) Props.pine(S, far, x, z, 1 + (i % 3) * 0.3);
  }
  Props.cottage(S, far, -7.5, -12.2, 0.2, "#c98149", 1.15);
  Props.cottage(S, far, 8.6, -12.6, -0.25, "#d7655a", 1.1);
  for (const s of [-1, 1]) {
    Props.cane(S, far, s * 13.9, -7, 1.2, s * 0.1);
    Props.cane(S, far, s * 14.2, 2, 1.1, s * 0.1);
  }
  Props.snowman(S, far, -14.4, -3, 1.2);
  S.fuse(far);
  Props.tree(S, S.scene, 0.4, -12, 1.25);
  Props.lights(S, S.scene, [-13.9, 4, -7], [-1, 6, -10.5], 14, 1);
  Props.lights(S, S.scene, [13.9, 4, -7], [1.6, 6, -10.5], 14, 1);
  Stage.set.snowfall({ n: 420, box: [44, 20, 30], at: [0, 9, 0], size: 0.2 });
  // Snow forts block shots and feet.
  const walls = [];
  const forts = S.group(S.scene);
  for (const [x, z, w, d] of [[-6.4, -2.5, 3.2, 0.95], [6.4, -2.5, 3.2, 0.95], [-6.4, 3.2, 3.2, 0.95], [6.4, 3.2, 3.2, 0.95], [0, -4.6, 2.6, 0.95], [0, 5, 2.6, 0.95]]) {
    walls.push({ x, z, w: w / 2, d: d / 2 });
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 4 - r; i++) {
        const bw = w / 4;
        S.slab(forts, r ? "#ffffff" : "#d8e8ff", x + (i - (3 - r) / 2) * bw, 0.36 + r * 0.64, z, bw * 0.96, 0.66, d, 0.14);
      }
  }
  S.fuse(forts);
  const marker = S.mat("#000000", { flat: true, alpha: 0.16 });
  const balls = [],
    gifts = [];
  let giftAt = 5;
  const starts = [[-9.5, -4.6], [9.5, 4.6], [-9.5, 4.6], [9.5, -4.6], [-3, -5], [3, 5.6], [-3, 5.4], [3, -5]];
  for (const [i, p] of G.cast.entries()) {
    [p.x, p.z] = starts[i];
    p.vx = p.vz = 0;
    p.fx = -Math.sign(p.x);
    p.fz = 0;
    p.rig = S.critter(p, 1.04);
    p.rig.face(p.fx, 0);
    p.charge = p.frozen = p.cool = p.safe = p.swing = p.speedy = 0;
    p.power = "";
    p.ammo = 0;
    p.held = S.shape(p.rig.root, "ball", "#ffffff", 9, 30, 0, 1);
    p.held.visible = false;
    p.ice = S.group(S.scene);
    Props.snowman(S, p.ice, 0, 0, 1.12, p.color, p.color);
    S.fuse(p.ice);
    p.ice.visible = false;
    p.ring = S.shape(S.scene, "ring", S.mat(p.color, { flat: true }), p.x, 0.1, p.z, 2.1, 2.1, 0.5, -Math.PI / 2);
  }
  const powers = {
    triple: ["#ffb01f", "Triple shot!"],
    mega: ["#a457f0", "Mega snowball!"],
    cocoa: ["#ff6fae", "Hot cocoa zoomies!"],
    shield: ["#19b9d8", "Bubble shield!"],
  };
  function blocked(x, z, r) {
    return walls.find((w) => Math.abs(x - w.x) < w.w + r && Math.abs(z - w.z) < w.d + r);
  }
  function toss(p) {
    const f = Math.min(1, p.charge / 0.75),
      mega = p.power === "mega",
      spread = p.power === "triple" ? [-0.22, 0, 0.22] : [0];
    // Gentle aim help: turn up to 20 degrees towards someone in front.
    let ax = p.fx,
      az = p.fz,
      best = 0.93;
    for (const q of G.cast) {
      if (q === p || q.frozen > 0) continue;
      const dx = q.x + q.vx * 0.25 - p.x,
        dz = q.z + q.vz * 0.25 - p.z,
        d = Math.hypot(dx, dz) || 1,
        dot = (dx * p.fx + dz * p.fz) / d;
      if (dot > best && d < 15) {
        best = dot;
        ax = dx / d;
        az = dz / d;
      }
    }
    for (const s of spread) {
      const c = Math.cos(s),
        n = Math.sin(s),
        r = mega ? 0.95 : 0.34 + f * 0.34,
        v = mega ? 13 : 13 + f * 7;
      const dx = ax * c - az * n,
        dz = ax * n + az * c;
      const mesh = S.shape(S.scene, "ball", "#ffffff", p.x, 1.35, p.z, r * 2);
      balls.push({ p, x: p.x + dx * 0.9, y: 1.4, z: p.z + dz * 0.9, vx: dx * v, vz: dz * v, vy: 1.9, r, mesh, big: mega || f > 0.95 });
    }
    if (p.power === "triple" || mega) {
      p.ammo--;
      if (p.ammo <= 0) p.power = "";
    }
    p.swing = 0.24;
    p.cool = 0.3;
    G.sfx.throw();
  }
  function splat(b, wall) {
    S.scene.remove(b.mesh);
    balls.splice(balls.indexOf(b), 1);
    S.burst(b.x, Math.max(0.3, b.y), b.z, { n: b.big ? 26 : 13, color: ["#fff", "#dcebff"], speed: b.big ? 6 : 4, size: 0.26, up: 3.4, floor: 0.08 });
    if (wall) G.sfx.land();
  }
  function hit(b, q) {
    splat(b);
    if (q.power === "shield") {
      q.power = "";
      q.safe = 1;
      G.sfx.pop(5);
      S.float("Blocked!", q.x, 3, q.z, "#8ff2ff");
      return;
    }
    const lead = Math.max(...G.cast.map((c) => c.score));
    const n = q.score === lead && lead > 1 ? 2 : 1;
    G.score(b.p, n, { x: q.x, y: 3.1, z: q.z });
    q.frozen = b.big ? 1.9 : 1.35;
    q.charge = 0;
    q.vx = b.vx * 0.42;
    q.vz = b.vz * 0.42;
    G.sfx.splat();
    G.sfx.freeze();
    S.shake(b.big ? 0.5 : 0.22);
    G.buzz(q, 260);
    G.buzz(b.p, 40);
  }
  function dropGift() {
    let x, z;
    do {
      x = (Math.random() - 0.5) * 21;
      z = (Math.random() - 0.5) * 11;
    } while (blocked(x, z, 0.9));
    const kinds = Object.keys(powers),
      kind = kinds[Math.floor(Math.random() * kinds.length)];
    const mesh = Props.gift(S, S.scene, x, 0, z, 1.25, 1.05, 1.25, powers[kind][0]);
    S.fuse(mesh);
    const chute = S.group(mesh, 0, 0, 0);
    S.shape(chute, "dome", "#ff5a6c", 0, 2.1, 0, 2.5, 2, 2.5);
    for (const s of [-1, 1]) S.shape(chute, "tube", "#fff", s * 0.7, 1.4, 0, 0.05, 1.7, 0.05, 0, 0, -s * 0.5);
    const spot = S.shape(S.scene, "tube", marker, x, 0.12, z, 1.7, 0.02, 1.7);
    gifts.push({ x, z, y: 15, kind, mesh, chute, spot });
    G.sfx.ding();
  }
  function move(p, dt, t) {
    const onIce = Math.hypot((p.x - pond.x) / pond.r, (p.z - pond.z) / (pond.r * 0.83)) < 1;
    p.cool -= dt;
    p.safe -= dt;
    p.swing -= dt;
    p.speedy -= dt;
    let ix = p.pad.x,
      iz = p.pad.y;
    if (p.frozen > 0) {
      ix = iz = 0;
      p.frozen -= dt;
      if (p.frozen <= 0) {
        p.safe = 1.5;
        S.burst(p.x, 1.2, p.z, { n: 18, color: ["#fff", "#cfe4ff"], speed: 5, size: 0.28, floor: 0.08 });
        G.sfx.pop(2);
      }
      p.tap("a");
    }
    const top = p.charge > 0.12 ? 3.1 : p.speedy > 0 ? 8 : 5.5;
    const grip = onIce ? 1.7 : p.frozen > 0 ? 3 : 11;
    p.vx += (ix * top - p.vx) * Math.min(1, dt * grip);
    p.vz += (iz * top - p.vz) * Math.min(1, dt * grip);
    if (Math.hypot(ix, iz) > 0.2) {
      const d = Math.hypot(ix, iz);
      p.fx += (ix / d - p.fx) * Math.min(1, dt * 16);
      p.fz += (iz / d - p.fz) * Math.min(1, dt * 16);
      const n = Math.hypot(p.fx, p.fz) || 1;
      p.fx /= n;
      p.fz /= n;
    }
    const nx = clamp(p.x + p.vx * dt, -HX, HX),
      nz = clamp(p.z + p.vz * dt, -HZ, HZ);
    if (!blocked(nx, p.z, 0.5)) p.x = nx;
    if (!blocked(p.x, nz, 0.5)) p.z = nz;
    for (const q of G.cast) {
      if (q === p) continue;
      const dx = p.x - q.x,
        dz = p.z - q.z,
        d = Math.hypot(dx, dz) || 0.01;
      if (d < 1.15) {
        p.x += (dx / d) * (1.15 - d) * 0.5;
        p.z += (dz / d) * (1.15 - d) * 0.5;
      }
    }
    if (p.frozen <= 0) {
      if (p.pad.a && p.cool <= 0) p.charge += dt;
      else if (p.charge > 0) {
        p.tap("a");
        toss(p);
        p.charge = 0;
      } else if (p.cool <= 0 && p.tap("a")) {
        p.charge = 0.05;
        toss(p);
        p.charge = 0;
      }
    }
    pose(p, dt, t);
  }
  function pose(p, dt, t) {
    const v = Math.hypot(p.vx, p.vz),
      r = p.rig;
    r.root.position.set(p.x, 0, p.z);
    r.turn(p.fx, p.fz, Math.min(1, dt * 16));
    r.animate(t, dt, { speed: p.frozen > 0 ? 0 : v, pose: p.frozen > 0 ? "stun" : p.charge > 0.08 ? "throw" : p.swing > 0 ? "hold" : "idle" });
    r.root.visible = p.frozen <= 0 && !(p.safe > 0 && Math.sin(t * 34) > 0.35);
    p.ice.visible = p.frozen > 0;
    if (p.frozen > 0) {
      p.ice.position.set(p.x, 0, p.z);
      p.ice.rotation.set(0, Math.atan2(p.fx, p.fz), p.frozen < 0.5 ? Math.sin(t * 46) * 0.09 : 0);
    }
    const f = Math.min(1, p.charge / 0.75);
    p.held.visible = p.charge > 0.05 && p.frozen <= 0;
    p.held.scale.setScalar(p.power === "mega" ? 24 : 8 + f * 11);
    p.ring.position.set(p.x, 0.1, p.z);
    p.ring.scale.setScalar(p.power === "shield" ? 2.9 + Math.sin(t * 8) * 0.2 : 2.1);
  }
  const live = (p) =>
    G.view(p, {
      l: "stick",
      a: "THROW",
      live: "❄️ " + p.score + (p.power ? " · " + { triple: "Triple x" + p.ammo, mega: "Mega!", shield: "Shield" }[p.power] : p.speedy > 0 ? " · Cocoa!" : ""),
      glow: !!p.power,
      mood: p.frozen > 0 ? "#8fdcff" : undefined,
    });
  return {
    seconds: 75,
    zoom: 0.66,
    unit: (p) => p.score + (p.score === 1 ? " hit" : " hits"),
    keys: ["Run with the arrow keys", "Space throws. Hold it for a big one", "Open Santa's presents for power-ups"],
    idle(dt, t) {
      for (const p of G.cast) pose(p, dt, t);
    },
    pads: () => G.cast.forEach(live),
    play(dt, t) {
      giftAt -= dt;
      if (giftAt < 0 && gifts.length < 4) {
        dropGift();
        giftAt = 5.5 + Math.random() * 3;
      }
      for (const p of G.cast) {
        move(p, dt, t);
        live(p);
      }
      for (const g of [...gifts]) {
        g.y = Math.max(0.52, g.y - dt * 6);
        g.mesh.position.y = g.y + (g.y < 0.6 ? Math.abs(Math.sin(t * 3)) * 0.12 : 0);
        g.mesh.rotation.y += dt * (g.y > 0.6 ? 1.6 : 0.5);
        g.chute.visible = g.y > 0.6;
        const p = g.y < 1.5 && G.cast.find((p) => p.frozen <= 0 && Math.hypot(p.x - g.x, p.z - g.z) < 1.25);
        if (!p) continue;
        S.scene.remove(g.mesh, g.spot);
        gifts.splice(gifts.indexOf(g), 1);
        S.burst(g.x, 1, g.z, { n: 20, color: Props.wraps, speed: 4, size: 0.22, floor: 0.08, flat: 0.4 });
        G.sfx.power();
        S.float(powers[g.kind][1], g.x, 2.8, g.z, "#fff36b", 36);
        if (g.kind === "cocoa") p.speedy = 6;
        else {
          p.power = g.kind;
          p.ammo = g.kind === "triple" ? 5 : 2;
        }
        G.buzz(p, 90);
      }
      for (const b of [...balls]) {
        b.vy -= 6.4 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.z += b.vz * dt;
        b.mesh.position.set(b.x, b.y, b.z);
        if (Math.random() < 0.3) S.burst(b.x, b.y, b.z, { n: 1, color: "#fff", speed: 0.4, up: 0.2, size: 0.13, life: 0.4, gravity: 2 });
        const q = G.cast.find((q) => q !== b.p && q.frozen <= 0 && q.safe <= 0 && b.y < 2.7 && Math.hypot(q.x - b.x, q.z - b.z) < b.r + 0.62);
        if (q) hit(b, q);
        else if (b.y < 0.1 || (b.y < 1.45 && blocked(b.x, b.z, b.r * 0.5)) || Math.abs(b.x) > 16 || Math.abs(b.z) > 12) splat(b, true);
      }
    },
    bot(p, dt) {
      p.think -= dt;
      const foe = p.foe && p.foe.frozen <= 0 && p.foe.safe <= 0 ? p.foe : null;
      if (p.think < 0 || !foe) {
        p.think = 0.6 + Math.random() * (1.4 - G.level * 0.4);
        const open = G.cast.filter((q) => q !== p && q.frozen <= 0);
        p.foe = open.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) + Math.random() * 6 - Math.hypot(b.x - p.x, b.z - p.z) - Math.random() * 6)[0];
        p.side = Math.random() < 0.5 ? -1 : 1;
        p.present = gifts.find((g) => Math.hypot(g.x - p.x, g.z - p.z) < 7);
      }
      const q = p.present && gifts.includes(p.present) ? p.present : p.foe;
      if (!q) return Object.assign(p.pad, { x: 0, y: 0, a: false });
      const dx = q.x - p.x,
        dz = q.z - p.z,
        d = Math.hypot(dx, dz) || 1;
      const near = q === p.foe && d < 4.6;
      let x = near ? (-dz / d) * p.side : dx / d,
        y = near ? (dx / d) * p.side : dz / d;
      const w = blocked(p.x + x * 1.1, p.z + y * 1.1, 0.5);
      if (w) {
        x = p.x > w.x ? 1 : -1;
        y *= 0.2;
      }
      const aim = q === p.foe && d < 9.5;
      if (aim && p.charge > 0.05) {
        x = dx / d;
        y = dz / d;
      }
      const slow = [0.62, 0.82, 0.96][G.level];
      p.pad.x = x * slow;
      p.pad.y = y * slow;
      p.wind = aim ? (p.wind || 0) + dt : 0;
      const cycle = [2.1, 1.35, 0.9][G.level];
      p.pad.a = aim && p.wind % cycle > cycle * 0.62;
    },
    draw() {
      for (const p of G.cast) if (p.frozen <= 0) Stage.tag(p, p.x, 3.15, p.z);
    },
  };
});
