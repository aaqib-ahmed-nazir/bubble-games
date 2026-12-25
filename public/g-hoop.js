// LeBubble Hoops. Shoot in the green, dunk up close, and keep out of
// LeBubble's ring. He always guards the leader, so nobody runs away with it.
Party.add("hoop", (G) => {
  const HX = 11.5,
    NEAR = 7.2,
    FAR = -4.6,
    RIM = { x: 0, y: 5.3, z: -5.4 },
    ARC = 8,
    PAINT = 3.7,
    RING = 2.7,
    FULL = 0.85,
    SWEET = 0.7;
  const S = Stage.open({ sky: "#2b1b52", fov: 32, reach: 17, sunAt: [-7, 18, 11], sun: 2, sunColor: "#fff0d8", fill: 1.9, top: "#fff3ea", ground: "#c98a5a" });
  S.cam(0, 14.2, 23.4, 0, 3.1, -0.8);
  // The floor is one picture: boards, paint and the three-point line.
  const floor = S.sketch(1024, 640, (c, w, h) => {
    const X = (x) => ((x + 16) / 32) * w,
      Z = (z) => ((z + 8) / 20) * h,
      k = w / 32;
    for (let i = 0; i < 32; i++) {
      c.fillStyle = ["#e0a262", "#dc9b59", "#e4a96b"][i % 3];
      c.fillRect((i * w) / 32, 0, w / 32 + 1, h);
    }
    c.lineWidth = 6;
    c.strokeStyle = "#fff";
    c.fillStyle = "#19b9d8";
    c.beginPath();
    c.arc(X(RIM.x), Z(RIM.z), PAINT * k, 0, 7);
    c.fill();
    c.stroke();
    c.beginPath();
    c.arc(X(RIM.x), Z(RIM.z), ARC * k, 0, 7);
    c.stroke();
    c.strokeRect(X(-13), Z(-7), 26 * k, 15.6 * k);
    c.font = 2.1 * k + "px Title";
    c.textAlign = "center";
    c.fillStyle = "#ffffff99";
    c.fillText("3 POINTS", X(0), Z(4.9));
    c.font = 1.3 * k + "px Title";
    c.fillText("DUNK", X(0), Z(-2.6));
  });
  const wood = S.picture(floor, { alpha: false, lit: true });
  S.shape(S.scene, "plane", wood, 0, 0, 2, 32, 20, 1, -Math.PI / 2).castShadow = false;
  const hall = S.group(S.scene);
  S.slab(hall, "#51338f", 0, 3.5, -13.6, 46, 15, 1, 0.2);
  for (let r = 0; r < 3; r++) S.slab(hall, r % 2 ? "#6b46b5" : "#5f3ca6", 0, 0.9 + r * 1.3, -9.4 - r * 1.5, 40, 1.8 + r * 0.2, 1.6, 0.2);
  // Hoop, board and stand.
  S.slab(hall, "#27233d", 0, 2.8, -8.2, 0.6, 6, 0.6, 0.2);
  S.slab(hall, "#27233d", 0, 6, -7.5, 0.4, 0.4, 1.9, 0.1);
  S.slab(hall, "#ffffff", 0, 6.7, -6.6, 5, 3.3, 0.24, 0.12);
  for (const [x, y, w, h] of [[0, 7.1, 1.9, 0.14], [0, 5.8, 1.9, 0.14], [-0.95, 6.45, 0.14, 1.4], [0.95, 6.45, 0.14, 1.4]]) S.slab(hall, "#ff473f", x, y, -6.45, w, h, 0.1, 0.04);
  S.fuse(hall);
  const crowd = [];
  const fans = ["#f0994a", "#ffd92e", "#fbfaf4", "#5fcf47", "#ffd3e0", "#a3adc6", "#a4623a"];
  for (let r = 0; r < 3; r++) {
    const row = S.group(S.scene, 0, 2.1 + r * 1.35, -9.2 - r * 1.5);
    for (let i = 0; i < 22; i++) {
      const x = -18.6 + i * 1.75 + (r % 2) * 0.8,
        c = fans[(i * 3 + r * 2) % 7];
      S.shape(row, "ball", c, x, 0.5, 0, 1.15, 1.2, 1);
      for (const s of [-1, 1]) {
        S.shape(row, "cone", c, x + s * 0.34, 1.12, 0, 0.36, 0.5, 0.3);
        S.shape(row, "ball", "#221527", x + s * 0.22, 0.6, 0.48, 0.15, 0.2, 0.1);
      }
    }
    S.fuse(row);
    crowd.push(row);
  }
  Props.lights(S, S.scene, [-17, 9.6, -12.8], [17, 9.6, -12.8], 26, 0.8);
  const rim = S.group(S.scene, RIM.x, RIM.y, RIM.z);
  S.shape(rim, "ring", "#ff6a2b", 0, 0, 0, 2.1, 2.1, 1.3, Math.PI / 2);
  const net = S.group(rim);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    S.shape(net, "tube", "#ffffff", Math.cos(a) * 0.68, -0.62, Math.sin(a) * 0.68, 0.06, 1.25, 0.06, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3);
  }
  for (const [y, r] of [[-0.45, 1.68], [-0.9, 1.4]]) S.shape(net, "ring", "#ffffff", 0, y, 0, r, r, 0.5, Math.PI / 2);
  S.fuse(net);
  // One ball model, shared by everyone.
  const model = S.group(S.scene, 0, -50, 0);
  S.shape(model, "ball", "#f07f2a", 0, 0, 0, 1);
  for (const [x, y, z] of [[1.02, 0.07, 1.02], [0.07, 1.02, 1.02], [1.02, 1.02, 0.07]]) S.shape(model, "ball", "#3a2430", 0, 0, 0, x, y, z);
  S.fuse(model);
  const starts = [[-8.5, 4.6], [8.5, 4.6], [-4.8, 6.2], [4.8, 6.2], [-10, 0.6], [10, 0.6], [-1.6, 6.6], [1.8, 6.6]];
  for (const [i, p] of G.cast.entries()) {
    [p.x, p.z] = starts[i];
    Object.assign(p, { y: 0, vx: 0, vz: 0, fx: 0, fz: -1, charge: 0, cool: 0, stun: 0, dunk: null, fresh: true, run: 0, beat: i * 0.3, shot: null, swing: 0 });
    p.rig = S.critter(p, 1);
    p.ball = model.clone();
    p.ball.scale.setScalar(0.95);
    S.scene.add(p.ball);
    p.spot = S.shape(S.scene, "ring", S.mat(p.color, { flat: true }), p.x, 0.06, p.z, 2, 2, 0.4, -Math.PI / 2);
  }
  // The King: a very large Bubble with a crown, a headband and nine lives.
  const king = { x: 0, z: -0.5, vx: 0, vz: 0, y: 0, cool: 0, think: 0, foe: null, hop: 0 };
  king.rig = S.critter({ slot: 0, look: [13, 0, 99, 0], color: "#19b9d8" }, 1.62);
  const kit = S.group(king.rig.torso);
  S.shape(kit, "ball", "#19b9d8", 0, 4.2, -0.8, 15.8, 15, 16);
  S.shape(kit, "ball", "#ffffff", 0, 9.8, -0.6, 12.8, 2, 13);
  S.shape(kit, "ball", "#ffffff", 0, -1.4, -0.8, 14.6, 1.8, 14.8);
  S.fuse(kit);
  const nine = S.picture(
    S.sketch(128, 128, (c) => {
      c.font = "118px Title";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.lineWidth = 14;
      c.strokeStyle = "#14204a";
      c.strokeText("9", 64, 70);
      c.fillStyle = "#fff";
      c.fillText("9", 64, 70);
    }),
  );
  S.shape(kit, "plane", nine, 0, 4.4, -9, 9, 9, 1, 0, Math.PI);
  S.shape(kit, "plane", nine, 0, 4.4, 7.5, 9, 9, 1);
  S.shape(king.rig.skull, "tube", "#ffffff", 0, 5.4, 0.2, 18.4, 2.6, 16.6, -0.1);
  const zone = S.shape(S.scene, "disc", S.mat("#ff3046", { flat: true, alpha: 0.2 }), 0, 0.03, 0, RING * 2, 0.02, RING * 2);
  const edge = S.shape(S.scene, S.keep(new THREE.TorusGeometry(RING, 0.09, 8, 48)), S.mat("#ff3046", { flat: true }), 0, 0.07, 0, 1, 1, 0.5, -Math.PI / 2);
  const away = (p) => Math.hypot(p.x - RIM.x, p.z - RIM.z);
  const guarded = (p) => king.cool <= 0 && Math.hypot(p.x - king.x, p.z - king.z) < RING;
  const green = (p) => (0.17 - Math.min(1, away(p) / 13) * 0.085) * (p.run >= 3 ? 1.35 : 1);
  function swat(p) {
    king.cool = 2.6;
    king.hop = 1;
    king.fx = p.x - king.x;
    king.fz = p.z - king.z;
    p.stun = 0.9;
    p.charge = 0;
    p.dunk = null;
    p.run = 0;
    p.cool = 1.7;
    const s = Math.sign(p.x - king.x) || 1;
    p.shot = { loose: true, x: p.x, y: 3, z: p.z, vx: s * 9, vy: 6, vz: 6, t: 1.1 };
    S.float(Hype.pick(["NOT TODAY!", "BLOCKED!", "TOO SMALL!", "NO SIR!"]), king.x, 6.2, king.z, "#ff8d8d", 56);
    S.burst(p.x, 2.6, p.z, { n: 16, color: ["#fff", "#f07f2a"], speed: 6, size: 0.24, floor: 0.1 });
    S.shake(0.4);
    G.sfx.splat();
    G.sfx.wrong();
    G.buzz(p, 320);
  }
  function make(p, worth, big) {
    p.run++;
    G.score(p, worth, { x: RIM.x + (p.x - RIM.x) * 0.12, y: 7.6, z: RIM.z });
    net.scale.set(1.25, 0.7, 1.25);
    S.burst(RIM.x, RIM.y - 0.6, RIM.z, { n: big ? 30 : 14, color: [p.color, "#ffffff", "#ffe14d"], speed: big ? 7 : 3.5, size: 0.22, floor: 0.1 });
    if (big) {
      G.sfx.boom();
      S.shake(0.45);
    } else G.sfx.ding();
    G.buzz(p, 60);
    if (p.run === 3) {
      S.float("ON FIRE!", p.x, 4.4, p.z, "#ffb02e", 52);
      if (!p.bot) Hype.cook();
    }
  }
  function shoot(p) {
    const c = p.charge / FULL,
      off = Math.abs(c - SWEET),
      half = green(p),
      far = away(p);
    p.charge = 0;
    p.swing = 0.35;
    if (guarded(p)) return swat(p);
    const good = off < half || (off < half * 1.9 && Math.random() < 0.35);
    const miss = (Math.random() < 0.5 ? -1 : 1) * 0.95;
    p.shot = { good, worth: far > ARC ? 3 : 2, f: 0, time: 0.62 + far * 0.035, x0: p.x, y0: 3, z0: p.z, x1: RIM.x + (good ? 0 : miss), z1: RIM.z + (good ? 0 : 0.3), high: 2.4 + far * 0.22 };
    p.cool = p.shot.time + 0.75;
    if (off < half && !p.bot) S.float("Perfect!", p.x, 4, p.z, "#8fecc6", 36);
    G.sfx.throw();
  }
  function fly(p, dt) {
    const b = p.shot,
      m = p.ball.position;
    p.ball.rotation.x -= dt * 9;
    if (b.loose) {
      b.t -= dt;
      b.vy -= 22 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.z += b.vz * dt;
      if (b.y < 0.5 && b.vy < 0) {
        b.y = 0.5;
        b.vy *= -0.6;
      }
      m.set(b.x, b.y, b.z);
      if (b.t <= 0) p.shot = null;
      return;
    }
    b.f = Math.min(1, b.f + dt / b.time);
    m.set(b.x0 + (b.x1 - b.x0) * b.f, b.y0 + (RIM.y - b.y0) * b.f + b.high * 4 * b.f * (1 - b.f), b.z0 + (b.z1 - b.z0) * b.f);
    if (p.run >= 3) S.burst(m.x, m.y, m.z, { n: 1, color: ["#ff8a1f", "#ffd23d"], speed: 0.6, up: 0.4, size: 0.3, life: 0.4, gravity: -2 });
    if (b.f < 1) return;
    if (b.good) {
      make(p, b.worth);
      p.shot = { loose: true, x: RIM.x, y: RIM.y - 0.4, z: RIM.z, vx: 0, vy: -4, vz: 1.4, t: 0.7 };
    } else {
      p.run = 0;
      G.sfx.bonk();
      p.shot = { loose: true, x: m.x, y: RIM.y + 0.3, z: m.z, vx: Math.sign(b.x1 - RIM.x) * 4, vy: 5, vz: 4, t: 0.8 };
    }
  }
  function slam(p, dt) {
    const d = p.dunk;
    d.f += dt / 0.62;
    const f = Math.min(1, d.f);
    p.x = d.x + (RIM.x + d.side - d.x) * f;
    p.z = d.z + (RIM.z + 1.1 - d.z) * f;
    p.y = f * 2.5 + 4 * f * (1 - f) * 2.2;
    if (d.f < 1) return;
    if (!d.done) {
      d.done = true;
      make(p, 2, true);
      S.float(Hype.pick(["SLAM!", "BOOM!", "POSTER!"]), p.x, 8.6, p.z, "#ffe14d", 60);
    }
    p.y = Math.max(0, 2.5 - (d.f - 1) * 6);
    p.z += dt * 5;
    if (p.y > 0) return;
    p.dunk = null;
    p.fresh = false;
    p.cool = 0.9;
    G.sfx.land();
  }
  function walk(p, dt) {
    const run = p.stun > 0 ? 0 : p.charge > 0 ? 1.6 : 6.4;
    const grip = Math.min(1, dt * 11);
    p.vx += (p.pad.x * run - p.vx) * grip;
    p.vz += (p.pad.y * run - p.vz) * grip;
    p.x = clamp(p.x + p.vx * dt, -HX, HX);
    p.z = clamp(p.z + p.vz * dt, FAR, NEAR);
    const v = Math.hypot(p.pad.x, p.pad.y);
    if (p.charge > 0 || p.swing > 0) {
      const d = away(p) || 1;
      p.fx = (RIM.x - p.x) / d;
      p.fz = (RIM.z - p.z) / d;
    } else if (v > 0.2) {
      p.fx = p.pad.x / v;
      p.fz = p.pad.y / v;
    }
    for (const q of [...G.cast, king]) {
      if (q === p || q.dunk) continue;
      const dx = p.x - q.x,
        dz = p.z - q.z,
        d = Math.hypot(dx, dz) || 0.01,
        r = q === king ? 1.7 : 1.15;
      if (d < r) {
        p.x = clamp(p.x + (dx / d) * (r - d) * 0.5, -HX, HX);
        p.z = clamp(p.z + (dz / d) * (r - d) * 0.5, FAR, NEAR);
      }
    }
  }
  function guard(dt, t) {
    king.cool -= dt;
    king.think -= dt;
    king.hop = Math.max(0, king.hop - dt * 1.7);
    if (king.think < 0 || !king.foe) {
      king.think = 1.5 + Math.random();
      const top = Math.max(...G.cast.map((p) => p.score));
      const list = G.cast.filter((p) => p.score === top);
      if (!list.includes(king.foe)) king.foe = Hype.pick(list);
    }
    const q = king.foe,
      d = away(q) || 1;
    // Stand between the leader and the hoop.
    const gx = q.x + ((RIM.x - q.x) / d) * 1.5,
      gz = Math.max(FAR + 0.6, q.z + ((RIM.z - q.z) / d) * 1.5);
    const dx = gx - king.x,
      dz = gz - king.z,
      far = Math.hypot(dx, dz) || 1;
    const run = king.cool > 0 ? 0 : [3, 3.9, 4.7][G.level] * Math.min(1, far);
    king.vx += ((dx / far) * run - king.vx) * Math.min(1, dt * 5);
    king.vz += ((dz / far) * run - king.vz) * Math.min(1, dt * 5);
    king.x += king.vx * dt;
    king.z += king.vz * dt;
    if (king.cool <= 0) {
      king.fx = q.x - king.x;
      king.fz = q.z - king.z;
    }
    show(dt, t);
  }
  function show(dt, t) {
    const v = Math.hypot(king.vx, king.vz),
      r = king.rig;
    r.root.position.set(king.x, Math.sin(king.hop * Math.PI) * 1.8, king.z);
    r.turn(king.fx ?? 0, king.fz ?? 1, Math.min(1, dt * 9));
    r.animate(t, dt, { speed: v * 0.7, pose: king.hop > 0.35 ? "throw" : king.cool > 0 ? "cheer" : v < 0.6 ? "wave" : "idle", happy: true });
    zone.visible = edge.visible = king.cool <= 0;
    zone.position.set(king.x, 0.03, king.z);
    edge.position.set(king.x, 0.07, king.z);
  }
  function pose(p, dt, t) {
    const v = Math.hypot(p.vx, p.vz),
      r = p.rig,
      busy = p.charge > 0 || p.dunk;
    p.swing -= dt;
    r.root.position.set(p.x, p.y + (p.swing > 0 ? 0.5 * Math.sin((p.swing / 0.35) * Math.PI) : 0), p.z);
    if (p.dunk) r.root.rotation.y = Math.PI * 2 * Math.min(1, p.dunk.f);
    else r.turn(p.fx, p.fz, Math.min(1, dt * 14));
    p.beat += dt * (2.4 + v * 0.2);
    r.animate(t, dt, { speed: p.dunk ? 0 : v, pose: p.stun > 0 ? "stun" : p.dunk || p.swing > 0 ? "throw" : p.charge > 0 ? "hold" : v < 0.8 && p.cool <= 0 ? "train" : "idle", beat: p.beat, happy: true });
    p.spot.position.set(p.x, 0.06, p.z);
    if (p.shot) return;
    p.ball.visible = p.cool < 0.25;
    if (busy) p.ball.position.set(p.x + p.fx * 0.5, p.y + (p.dunk ? 3 : 2.7), p.z + p.fz * 0.5);
    else p.ball.position.set(p.x + p.fx * 0.75 - p.fz * 0.75, 0.48 + Math.abs(Math.sin(p.beat * Math.PI)) * 0.95, p.z + p.fz * 0.75 + p.fx * 0.75);
  }
  const live = (p) =>
    G.view(p, {
      l: "stick",
      a: away(p) < PAINT && p.fresh ? "DUNK" : "SHOOT",
      live: "🏀 " + p.score + (guarded(p) ? " · Get away from him!" : p.run >= 3 ? " · On fire!" : ""),
      glow: p.run >= 3,
      mood: guarded(p) ? "#ff3046" : undefined,
    });
  const phone = document.body.classList.contains("handheld");
  return {
    seconds: 75,
    zoom: 0.86,
    lean: 0.28,
    unit: (p) => p.score + (p.score === 1 ? " point" : " points"),
    keys: ["Hold Space, let go in the green. Far shots score 3", "Run to the hoop and tap Space to dunk for 2", "LeBubble guards the leader. Don't shoot in his ring"],
    idle(dt, t) {
      for (const p of G.cast) pose(p, dt, t);
      show(dt, t);
    },
    go() {
      // He claps a cloud of chalk before every game.
      king.cool = 1.4;
      S.float("LEBUBBLE!", king.x, 7, king.z, "#8ff2ff", 70);
      S.burst(king.x, 4.8, king.z + 0.8, { n: 60, color: "#ffffff", speed: 4, up: 4, size: 0.34, gravity: 3, life: 1.3 });
    },
    pads: () => G.cast.forEach(live),
    play(dt, t) {
      guard(dt, t);
      net.scale.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, dt * 7));
      const loud = net.scale.x > 1.04 ? 0.35 : 0.1;
      crowd.forEach((r, i) => (r.position.y = 2.1 + i * 1.35 + Math.abs(Math.sin(t * 5 + i * 1.3)) * loud));
      for (const p of G.cast) {
        p.cool -= dt;
        p.stun -= dt;
        if (p.dunk) {
          p.tap("a");
          slam(p, dt);
        } else {
          walk(p, dt);
          if (away(p) > PAINT + 2) p.fresh = true;
          if (p.cool > 0 || p.stun > 0) p.tap("a");
          else if (p.charge > 0) {
            p.charge += dt;
            if (!p.pad.a || p.charge > FULL * 1.15) shoot(p);
          } else if (p.tap("a")) {
            if (away(p) > PAINT || !p.fresh) p.charge = 0.001;
            else if (guarded(p)) swat(p);
            else {
              p.dunk = { f: 0, x: p.x, z: p.z, side: clamp(p.x, -1, 1) * 0.6 };
              G.sfx.jump();
            }
          }
        }
        if (p.shot) fly(p, dt);
        pose(p, dt, t);
        live(p);
      }
    },
    bot(p, dt) {
      const pad = p.pad;
      if (p.charge > 0) {
        pad.a = p.charge / FULL < p.aim;
        pad.x = pad.y = 0;
        return;
      }
      pad.a = false;
      p.think -= dt;
      if (p.think < 0 || !p.goal) {
        p.think = 5;
        const a = 0.35 + Math.random() * 2.44;
        p.goal = p.fresh && Math.random() < 0.4 ? { dunk: true, x: 0, z: RIM.z + 2.6 } : { x: Math.cos(a) * 9.4, z: Math.min(NEAR - 0.4, RIM.z + Math.sin(a) * 9.6) };
        p.wait = Math.random() * [1.3, 0.8, 0.35][G.level];
      }
      const q = p.goal,
        dx = q.x - p.x,
        dz = q.z - p.z,
        d = Math.hypot(dx, dz) || 1;
      let x = d > 0.5 ? dx / d : 0,
        z = d > 0.5 ? dz / d : 0;
      // Slip round the big guy.
      const kx = p.x - king.x,
        kz = p.z - king.z,
        k = Math.hypot(kx, kz) || 1;
      if (king.cool <= 0 && k < RING + 0.9) {
        const side = kx * z - kz * x > 0 ? -1 : 1;
        x += (kx / k) * 0.8 + (-kz / k) * side * 0.6;
        z += (kz / k) * 0.8 + (kx / k) * side * 0.6;
      }
      const len = Math.max(1, Math.hypot(x, z)),
        slow = [0.7, 0.85, 1][G.level];
      pad.x = (x / len) * slow;
      pad.y = (z / len) * slow;
      if (p.cool > 0 || p.stun > 0) return;
      const careful = !guarded(p) || Math.random() < dt * [0.9, 0.4, 0.12][G.level];
      const there = q.dunk ? away(p) < PAINT - 0.2 && p.fresh : d < 0.9;
      if (!there || !careful) return;
      p.wait -= dt;
      if (p.wait > 0) return;
      p.aim = SWEET + (Math.random() + Math.random() - 1) * [0.42, 0.27, 0.17][G.level];
      pad.a = true;
      p.hit("a");
      p.goal = null;
    },
    draw(pen) {
      for (const p of G.cast) if (!p.bot || G.cast.length < 6) Stage.tag(p, p.x, p.y + 3.2, p.z);
      Stage.tag({ name: "👑 LeBubble", color: "#ffc21c" }, king.x, 5.6, king.z);
      for (const p of G.cast) {
        if (p.charge <= 0 || p.bot) continue;
        const at = S.project(p.x, 4.3, p.z),
          k = phone ? 1.7 : 1.1,
          w = 150 * k,
          h = 26 * k,
          x = at.x - w / 2,
          y = at.y - h / 2,
          half = green(p),
          full = 1.15;
        Stage.panel(x - 5, y - 5, w + 10, h + 10, "#101d45", (h + 10) / 2, "#fff", 4);
        Stage.panel(x + ((SWEET - half) / full) * w, y, ((half * 2) / full) * w, h, "#2ee67a", 6);
        Stage.panel(x + Math.min(1, p.charge / FULL / full) * w - 4 * k, y - 5, 8 * k, h + 10, "#ffe14d", 4, "#101d45", 2);
      }
    },
    debug: { king },
  };
});
