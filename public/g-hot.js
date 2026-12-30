// Hot Yarn. Somebody is holding a fizzing ball of yarn. Touch another cat to
// hand it over before it goes off. Nobody is out: a pop costs you the round.
Party.add("hot", (G) => {
  const S = Stage.open({ sky: "#1d1a4d", fov: 32, reach: 17, sunAt: [-8, 20, 10], sun: 2.1, sunColor: "#ffe9c9", fill: 1.55, top: "#efeaff", ground: "#a272c4" });
  S.sky("#17164a", "#7b4fa8", { stars: 170, moon: [250, 120, 30] });
  const { cast } = G,
    n = cast.length,
    RX = 11.4,
    RZ = 7.6,
    POPS = 7;
  // ---- a garden at night ---------------------------------------------------
  const garden = S.group(S.scene);
  S.shape(garden, "disc", "#3f9a68", 0, -0.55, 0, 60, 0.6, 46);
  S.shape(garden, "disc", "#f3dcae", 0, -0.24, 0, RX * 2 + 2.4, 0.4, RZ * 2 + 2.4);
  S.shape(garden, "disc", "#ffeccb", 0, -0.04, 0, RX * 2 + 1, 0.08, RZ * 2 + 1);
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * Math.PI * 2;
    S.shape(garden, "ball", i % 2 ? "#ffffff" : "#ff8fc4", Math.cos(a) * (RX + 1), 0.12, Math.sin(a) * (RZ + 1), 0.85, 0.6, 0.85);
  }
  const posts = [[-4.8, -2.2], [4.8, -2.2], [0, 2.7]].map(([x, z], i) => {
    const c = ["#ff7ab8", "#38a9ff", "#ffb52e"][i];
    S.shape(garden, "tube", "#e2b071", x, 1.1, z, 1.5, 2.2, 1.5);
    for (let k = 0; k < 7; k++) S.shape(garden, "tube", "#c48f51", x, 0.2 + k * 0.3, z, 1.56, 0.08, 1.56);
    S.shape(garden, "disc", c, x, 2.3, z, 2.5, 0.3, 2.5);
    S.shape(garden, "ball", "#ffffff", x, 2.62, z, 0.9);
    return { x, z, r: 0.8 };
  });
  for (let i = 0; i < 40; i++) {
    const a = i * 2.399,
      r = 1.35 + (i % 5) * 0.14;
    S.shape(garden, "ball", ["#ffd23d", "#ff8fc4", "#ffffff", "#b79bff"][i % 4], Math.cos(a) * RX * r, -0.1, Math.sin(a) * RZ * r * 1.1, 0.42);
    S.shape(garden, "ball", "#2f8456", Math.cos(a + 0.2) * RX * r, -0.2, Math.sin(a + 0.2) * RZ * r * 1.1, 0.9, 0.5, 0.9);
  }
  S.fuse(garden, true);
  for (const [x, z, s] of [[-15.5, -9, 1.5], [15.8, -9.4, 1.6], [-9.5, -13, 1.35], [9.8, -13.2, 1.4], [0, -14.5, 1.7], [-18.5, -1.5, 1.4], [18.8, -1.2, 1.4]]) Props.pine(S, S.scene, x, z, s, G.season === "xmas");
  Props.cottage(S, S.scene, 5, -17, -0.2, "#c98149", 1.1);
  Props.lights(S, S.scene, [-15.5, 6.6, -9], [0, 7.6, -14], 16, 1.3);
  Props.lights(S, S.scene, [0, 7.6, -14], [15.8, 6.6, -9], 16, 1.3);
  // ---- the cats and the yarn -------------------------------------------------
  cast.forEach((p, i) => {
    const a = (i / n) * Math.PI * 2 + 0.4;
    p.rig = S.critter(p, 0.94);
    p.spot = S.shape(S.scene, "ring", S.mat("#ff4b3d", { flat: true, alpha: 0.9 }), 0, 0.06, 0, 3, 3, 0.4, Math.PI / 2);
    p.spot.visible = false;
    Object.assign(p, { x: Math.cos(a) * 6.6, z: Math.sin(a) * 4.6, y: 0, vx: 0, vz: 0, vy: 0, face: [-Math.cos(a), -Math.sin(a)], cool: 0, rush: 0, stun: 0, free: 0, held: 0, pops: 0, soot: 0 });
  });
  function yarn() {
    const g = S.group(S.scene, 0, -9, 0),
      hot = S.keep(new THREE.MeshStandardMaterial({ color: "#ff5a3c", emissive: "#ff2a00", emissiveIntensity: 0.3, roughness: 0.7 }));
    S.shape(g, "ball", hot, 0, 0, 0, 1.25);
    for (let k = 0; k < 5; k++) S.shape(g, "ring", k % 2 ? "#ffd23d" : "#ffb199", 0, 0, 0, 1.36, 1.36, 0.66, k * 0.7, k * 1.3, 0);
    S.shape(g, "tube", "#ffffff", 0.2, 0.78, 0, 0.09, 0.5, 0.09, 0, 0, -0.4);
    const spark = S.shape(g, "ball", S.mat("#fff3a0", { flat: true }), 0.3, 1.02, 0, 0.3);
    return { g, hot, spark, who: null, fuse: 0, span: 1, tick: 0, from: null, fly: 0 };
  }
  // A full garden gets two.
  const balls = Array.from({ length: n > 5 ? 2 : 1 }, yarn);
  let round = 0,
    phase = "deal",
    time = 1.2,
    started = false;
  const free = (p) => p.free <= 0 && !balls.some((b) => b.who === p);
  function give(b, p, from) {
    b.from = from ? [from.x, 2.9, from.z] : [0, 11, 0];
    b.who = p;
    b.fly = from ? 0.18 : 0.6;
    b.len = b.fly;
    G.buzz(p, 220);
    if (from) {
      from.free = 0.9;
      from.stun = 0;
      p.stun = 0.32;
      G.sfx.pop(5);
      S.float("Tag!", p.x, 4.4, p.z, "#ffdf17", 50);
    }
  }
  function deal() {
    phase = "run";
    for (const p of cast) p.popped = false;
    // Whoever has held it least is dealt it next.
    const order = [...cast].sort((a, b) => a.pops - b.pops + (Math.random() - 0.5) * 1.6);
    balls.forEach((b, i) => {
      b.span = b.fuse = Math.max(5.2, 10.5 - round * 0.8) + Math.random() * 3 + i * 1.3;
      give(b, order[i], null);
    });
    G.sfx.alert();
  }
  function pop(b) {
    const p = b.who;
    b.who = null;
    b.g.position.y = -9;
    p.pops++;
    p.popped = true;
    p.soot = 1.8;
    Object.assign(p, { stun: 1.5, vy: 11, y: 0.05 });
    G.sfx.boom();
    S.shake(0.7);
    G.buzz(p, 400);
    S.burst(p.x, 1.8, p.z, { n: 60, color: ["#ff5a3c", "#ffd23d", "#ffffff", "#ff8fc4"], speed: 10, up: 7, size: 0.36, life: 1.4, gravity: 9, flat: 0.4 });
    S.float("POP!", p.x, 4.8, p.z, "#ff6b4d", 90);
    for (const q of cast) {
      if (q === p) continue;
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      if (d < 3.4) Object.assign(q, { stun: 0.4, vx: ((q.x - p.x) / (d || 1)) * 9, vz: ((q.z - p.z) / (d || 1)) * 9 });
    }
  }
  function pose(p, dt, t) {
    const has = balls.some((b) => b.who === p),
      v = Math.hypot(p.vx, p.vz);
    p.rig.root.position.set(p.x, p.y, p.z);
    p.rig.turn(p.face[0], p.face[1], Math.min(1, dt * 15));
    p.rig.animate(t, dt, { speed: Math.min(9, v * 1.2), pose: p.stun > 0 ? "stun" : p.y > 0.2 ? "air" : has ? "cheer" : "idle", happy: !has });
    p.spot.visible = has;
    p.spot.position.set(p.x, 0.07, p.z);
    p.spot.scale.set(3 + Math.sin(t * 12) * 0.25, 3 + Math.sin(t * 12) * 0.25, 0.4);
    if (p.soot > 0 && Math.random() < dt * 24) S.burst(p.x, p.y + 2.4, p.z, { n: 1, color: "#5a5570", speed: 0.6, up: 2, size: 0.42, gravity: -1.5, life: 0.9 });
  }
  const show = (p) => {
    const has = balls.find((b) => b.who === p);
    G.view(p, { l: "stick", a: "DASH", glow: !!has, live: has ? "PASS IT ON!" : phase === "run" ? "Run away!" : "Safe " + p.score, mood: has ? "#ff3d2e" : undefined });
  };
  return {
    seconds: 400,
    clock: false,
    zoom: 0.8,
    lean: 0.45,
    // Ties go to whoever held the yarn for less time, so say so.
    unit: (p) => Math.floor(p.score) + " pts · " + Math.round(p.held) + "s hot",
    banner: () => (started ? "Pop " + Math.min(POPS, round + 1) + " of " + POPS : "Hot Yarn"),
    keys: ["Run with the arrow keys", "Space dashes. Touch someone to pass the yarn", "Everyone who isn't holding it scores"],
    pads: () => cast.forEach(show),
    idle(dt, t) {
      S.cam(0, 13.2, 22.6, 0, 0.6, -0.9);
      for (const p of cast) pose(p, dt, t);
    },
    go() {
      started = true;
    },
    play(dt, t) {
      time -= dt;
      if (phase === "deal" && time < 0) deal();
      for (const p of cast) {
        for (const k of ["cool", "rush", "stun", "free", "soot"]) p[k] -= dt;
        const has = balls.some((b) => b.who === p),
          able = p.stun <= 0;
        let x = able ? p.pad.x : 0,
          z = able ? p.pad.y : 0;
        const m = Math.hypot(x, z);
        if (m > 1) {
          x /= m;
          z /= m;
        }
        if (m > 0.15) p.face = [x, z];
        if (p.tap("a") && able && p.cool <= 0) {
          p.rush = 0.24;
          p.cool = has ? 1.1 : 1.9;
          G.sfx.dash();
          S.burst(p.x, 0.5, p.z, { n: 7, color: ["#fff", p.color], speed: 3, size: 0.24, life: 0.5 });
        }
        // Holding it makes you just a little faster.
        const speed = has ? 7.7 : 6.7,
          k = 1 - Math.exp(-dt * (p.rush > 0 ? 24 : able ? 10 : 3));
        p.vx += ((p.rush > 0 ? p.face[0] * 15 : x * speed) - p.vx) * k;
        p.vz += ((p.rush > 0 ? p.face[1] * 15 : z * speed) - p.vz) * k;
        p.x += p.vx * dt;
        p.z += p.vz * dt;
        if (p.y > 0 || p.vy > 0) {
          p.vy -= 26 * dt;
          p.y = Math.max(0, p.y + p.vy * dt);
          if (!p.y) p.vy = 0;
        }
        for (const o of posts) {
          const dx = p.x - o.x,
            dz = p.z - o.z,
            d = Math.hypot(dx, dz) || 0.01;
          if (d < o.r + 0.55) {
            p.x = o.x + (dx / d) * (o.r + 0.55);
            p.z = o.z + (dz / d) * (o.r + 0.55);
          }
        }
        const r = Math.hypot(p.x / RX, p.z / RZ);
        if (r > 1) {
          p.x /= r;
          p.z /= r;
        }
        if (has) p.held += dt;
      }
      for (let i = 0; i < n; i++)
        for (let j = i + 1; j < n; j++) {
          const a = cast[i],
            b = cast[j],
            dx = b.x - a.x,
            dz = b.z - a.z,
            d = Math.hypot(dx, dz) || 0.01;
          if (d > 1.45) continue;
          if (phase === "run")
            for (const [p, q] of [[a, b], [b, a]]) {
              const ball = balls.find((o) => o.who === p && o.fly <= 0);
              if (ball && p.stun <= 0 && free(q)) {
                give(ball, q, p);
                break;
              }
            }
          if (d > 1.15) continue;
          const push = (1.15 - d) / d / 2;
          a.x -= dx * push;
          a.z -= dz * push;
          b.x += dx * push;
          b.z += dz * push;
        }
      if (phase === "run") {
        for (const b of balls) {
          if (!b.who) continue;
          b.fly -= dt;
          if (b.fly <= 0) b.fuse -= dt;
          const f = clamp(1 - b.fly / b.len, 0, 1),
            p = b.who,
            [fx, fy, fz] = b.from;
          b.g.position.set(fx + (p.x - fx) * f, fy + (p.y + 3.35 - fy) * f + Math.sin(f * Math.PI) * 1.2, fz + (p.z - fz) * f);
          // It swells, glows and ticks faster as the fuse runs down.
          const heat = 1 - clamp(b.fuse / b.span, 0, 1),
            beat = Math.sin(t * (6 + heat * 30));
          b.g.scale.setScalar(1 + heat * 0.35 + beat * (0.04 + heat * 0.1));
          b.g.rotation.y = t * 2;
          b.hot.emissiveIntensity = 0.3 + heat * 1.4 + beat * heat * 0.6;
          b.spark.scale.setScalar(0.24 + Math.random() * 0.26);
          if (Math.random() < dt * 26) S.burst(b.g.position.x + 0.3, b.g.position.y + 1, b.g.position.z, { n: 1, color: ["#fff3a0", "#ff8a1f"], speed: 1.6, up: 2.4, size: 0.16, life: 0.4 });
          b.tick -= dt;
          if (b.tick < 0) {
            b.tick = 0.75 - heat * 0.6;
            G.sfx.tick();
          }
          if (b.fuse < 0) pop(b);
        }
        if (balls.every((b) => !b.who)) {
          const last = round === POPS - 1;
          for (const p of cast) if (!p.popped) G.score(p, last ? 2 : 1, { x: p.x, y: 3.4, z: p.z });
          phase = "deal";
          time = 2;
          if (++round >= POPS) {
            phase = "end";
            time = 1.5;
          }
        }
      } else if (phase === "end" && time < 0) return G.done();
      S.glide(0, 13.2, 22.6, 0, 0.6, -0.9, dt * 2);
      for (const p of cast) {
        pose(p, dt, t);
        show(p);
      }
    },
    end() {
      // Level on points? Whoever held it for less time wins.
      for (const p of cast) p.score += Math.max(0, 0.9 - p.held / 100);
    },
    bot(p, dt) {
      p.think -= dt;
      const mine = balls.find((b) => b.who === p);
      if (p.think < 0) {
        p.think = [0.42, 0.26, 0.14][G.level] * (0.7 + Math.random() * 0.8);
        let x = 0,
          z = 0;
        if (mine) {
          const q = cast.filter((q) => q !== p && free(q)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
          if (q) {
            x = q.x + q.vx * 0.2 - p.x;
            z = q.z + q.vz * 0.2 - p.z;
            if (Math.hypot(x, z) < 3.6 && Math.random() < [0.2, 0.4, 0.65][G.level]) p.hit("a");
          }
        } else {
          for (const b of balls) {
            if (!b.who) continue;
            const dx = p.x - b.who.x,
              dz = p.z - b.who.z,
              d = Math.hypot(dx, dz) || 1;
            if (d > 7.5) continue;
            const w = (7.5 - d) / d;
            // Slip sideways instead of running into the hedge.
            const side = Math.sign(dx * -p.z + dz * p.x) || 1;
            x += (dx + -dz * 0.45 * side) * w;
            z += (dz + dx * 0.45 * side) * w;
            if (d < 2.3 && Math.random() < [0.08, 0.2, 0.4][G.level]) p.hit("a");
          }
          const r = Math.hypot(p.x / RX, p.z / RZ);
          x -= p.x * r * r * 0.5;
          z -= p.z * r * r * 0.7;
          if (Math.hypot(x, z) < 0.6) {
            x = Math.sin(p.slot * 5 + round) * 0.5;
            z = Math.cos(p.slot * 3 + G.left) * 0.5;
          }
        }
        for (const o of posts) {
          const dx = p.x - o.x,
            dz = p.z - o.z,
            d = Math.hypot(dx, dz) || 1;
          if (d < 2 && x * dx + z * dz < 0) {
            x += (-dz / d) * 3;
            z += (dx / d) * 3;
          }
        }
        const m = Math.hypot(x, z) || 1;
        p.go = [(x / m) * Math.min(1, m), (z / m) * Math.min(1, m)];
      }
      const s = [0.78, 0.9, 1][G.level];
      p.pad.x = (p.go?.[0] || 0) * s;
      p.pad.y = (p.go?.[1] || 0) * s;
    },
    draw(pen, W) {
      for (const p of cast) if (!balls.some((b) => b.who === p)) Stage.tag(p, p.x, p.y + 3.15, p.z);
      for (const b of balls) if (b.who) Stage.tag(b.who, b.who.x, b.who.y + 5, b.who.z, "🔥");
      if (!started) return;
      if (phase === "deal" && time > 0.2) Stage.text(round === POPS - 1 ? "Last one! Double points" : round ? "Next yarn..." : "Get ready to run!", W / 2, 230, 70, "#ffdf17");
    },
    debug: { report: () => JSON.stringify(cast.map((p) => [p.name, p.score.toFixed(2), p.pops, p.held.toFixed(1)])) },
  };
});
