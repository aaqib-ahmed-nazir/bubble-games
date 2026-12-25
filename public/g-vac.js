// Vacuum Panic. A yarn-throwing gallery: every player has their own sights.
// Robot vacuums, dust bunnies and mice pop out of a messy lounge, then the
// Vacuum King rolls in for the last twenty seconds.
Party.add("vac", (G) => {
  const S = Stage.open({ sky: "#3b2a6b", fov: 38, reach: 17, sunAt: [-6, 15, 13], fill: 1.7, sun: 2.1, top: "#fff2ff", ground: "#c79be8" });
  S.cam(0, 5.4, 15.4, 0, 3.5, -2);
  const set = S.group(S.scene);
  for (let i = 0; i < 15; i++) S.slab(set, i % 2 ? "#a26bd6" : "#935ccb", 0, -0.12, -9 + i * 1.2, 44, 0.24, 1.18, 0.03);
  S.slab(set, "#5f41ad", 0, 7, -9.5, 44, 15, 0.4, 0.05);
  for (let i = 0; i < 18; i++) S.slab(set, i % 2 ? "#6a4aba" : "#7352c6", -20 + i * 2.4, 7, -9.25, 1.2, 14, 0.12, 0.05);
  S.slab(set, "#fff3df", 0, 0.5, -9.1, 44, 1, 0.3, 0.1);
  S.fuse(set, true);
  Props.windowPane(S, S.scene, -8.8, 7, -9.05);
  Props.windowPane(S, S.scene, 8.8, 7, -9.05);
  const props = S.group(S.scene);
  Props.shelf(S, props, 0, 7.6, -8.7, 7);
  Props.shelf(S, props, 0, 5, -8.7, 7);
  Props.sofa(S, props, 0, -5.4, 0, "#ff7a59").scale.setScalar(1.25);
  Props.sofa(S, props, -9.4, -2.6, 0.35, "#17a589");
  Props.catTree(S, props, 10.6, -4.6);
  for (const x of [-4.6, 4.6]) {
    S.slab(props, "#b97a4b", x, 0.75, 0.9, 3, 1.5, 1.3, 0.16);
    S.slab(props, "#d69a63", x, 1.55, 0.9, 3.3, 0.22, 1.6, 0.08);
  }
  // Grandma's vase. Please don't.
  const vase = S.group(S.scene, 4.6, 1.66, 0.9);
  S.shape(vase, "ball", "#3fa9f5", 0, 0.62, 0, 1.15, 1.25, 1.15);
  S.shape(vase, "tube", "#ffffff", 0, 1.26, 0, 0.6, 0.4, 0.6);
  S.shape(vase, "tube", "#ffd23d", 0, 0.62, 0, 1.17, 0.2, 1.17);
  for (let i = 0; i < 5; i++) {
    S.shape(vase, "tube", "#3aa85a", (i - 2) * 0.14, 1.8, 0, 0.06, 1, 0.06, 0, 0, -(i - 2) * 0.24);
    S.shape(vase, "ball", ["#ff6fae", "#ffd23d", "#fff"][i % 3], (i - 2) * 0.36, 2.36, 0, 0.44);
  }
  let vaseDown = 0;
  const makers = {
    robot(g, gold) {
      const c = gold ? S.mat("#ffc21c", { metal: 0.5, rough: 0.3 }) : "#3c4468";
      S.shape(g, "disc", c, 0, 0.42, 0, 2.3, 0.6, 2.3);
      S.shape(g, "disc", gold ? "#fff2b0" : "#58628f", 0, 0.75, 0, 1.7, 0.16, 1.7);
      S.shape(g, "dome", S.mat(gold ? "#ff5ca8" : "#ff3046", { glow: 0.8 }), 0, 0.82, 0, 0.7, 0.6, 0.7);
      for (const s of [-1, 1]) {
        S.shape(g, "ball", "#ffffff", s * 0.42, 0.62, 1.02, 0.56, 0.5, 0.3);
        S.shape(g, "ball", "#221527", s * 0.38, 0.6, 1.16, 0.26);
        S.slab(g, "#221527", s * 0.44, 0.98, 1.06, 0.62, 0.13, 0.14, 0.04, 0, 0, s * 0.42);
      }
    },
    bunny(g) {
      for (let i = 0; i < 9; i++) S.shape(g, "ball", i % 2 ? "#b9b3cf" : "#cfcae0", Math.cos(i * 0.7) * 0.55, 0.75 + Math.sin(i * 1.9) * 0.4, Math.sin(i * 0.7) * 0.4, 0.95);
      for (const s of [-1, 1]) {
        S.shape(g, "ball", "#cfcae0", s * 0.34, 1.75, 0, 0.34, 1.2, 0.3, 0, 0, -s * 0.24);
        S.shape(g, "ball", "#221527", s * 0.28, 0.92, 0.75, 0.24, 0.32, 0.2);
      }
      S.shape(g, "ball", "#ff8fb2", 0, 0.68, 0.85, 0.2);
    },
    mouse(g) {
      S.shape(g, "ball", "#ffd13d", 0, 0.62, 0, 1.1, 1, 1.6);
      for (const s of [-1, 1]) {
        S.shape(g, "ball", "#ffd13d", s * 0.44, 1.15, 0.3, 0.6, 0.6, 0.24);
        S.shape(g, "ball", "#ff9e6b", s * 0.44, 1.15, 0.42, 0.36, 0.36, 0.12);
        S.shape(g, "ball", "#221527", s * 0.24, 0.78, 0.72, 0.16);
      }
      S.shape(g, "ball", "#ff5c7a", 0, 0.56, 0.85, 0.2);
      S.shape(g, "tube", "#ff9e6b", 0, 0.6, -1.1, 0.08, 1.2, 0.08, 1.1);
    },
    ufo(g) {
      S.shape(g, "ball", "#8f7bff", 0, 0.4, 0, 2.6, 0.8, 2.6);
      S.shape(g, "dome", S.mat("#9ff4ff", { rough: 0.1 }), 0, 0.6, 0, 1.4, 1.6, 1.4);
      S.shape(g, "ball", "#7be05a", 0, 0.98, 0.1, 0.7);
      for (const s of [-1, 1]) S.shape(g, "ball", "#221527", s * 0.16, 1.04, 0.44, 0.17, 0.24, 0.1);
      for (let i = 0; i < 8; i++) S.shape(g, "ball", S.mat(Props.bulbs[i % 5], { glow: 0.8 }), Math.cos(i * 0.785) * 1.15, 0.36, Math.sin(i * 0.785) * 1.15, 0.24);
    },
  };
  // Lanes: from, to, how they appear.
  const spots = [
    { x: 0, y: 2.8, z: -6.4, up: 2.6 },
    { x: -3.3, y: 2.8, z: -6.4, up: 2.6 },
    { x: 3.3, y: 2.8, z: -6.4, up: 2.6 },
    { x: -9.6, y: 2.2, z: -3.8, up: 2.4 },
    { x: -4.6, y: 1.7, z: -0.4, up: 2 },
    { x: 11.3, y: 4.6, z: -4.4, up: 1.6 },
    { x: 9.8, y: 2.8, z: -4.9, up: 1.6 },
  ];
  const targets = [],
    shots = [];
  let next = 0.2,
    boss = null,
    bossSeen = false;
  const points = { robot: 2, bunny: 1, mouse: 4, ufo: 3, gold: 6 };
  function spawn() {
    const roll = Math.random();
    const kind = roll < 0.4 ? "robot" : roll < 0.75 ? "bunny" : roll < 0.88 ? "ufo" : "mouse";
    const gold = kind === "robot" && Math.random() < 0.12;
    const g = S.group(S.scene);
    makers[kind](g, gold);
    S.fuse(g);
    const e = { kind: gold ? "gold" : kind, g, t: 0, hp: 1, r: kind === "mouse" ? 0.95 : 1.25, dead: 0 };
    if (kind === "bunny") {
      const free = spots.filter((s) => !targets.some((q) => q.spot === s));
      e.spot = free[Math.floor(Math.random() * free.length)];
      if (!e.spot) return S.scene.remove(g);
      e.life = 2.6 + Math.random();
      g.scale.setScalar(1.25);
    } else {
      const dir = Math.random() < 0.5 ? 1 : -1;
      e.dir = dir;
      e.x = -dir * 15.5;
      e.z = kind === "ufo" ? -6 + Math.random() * 3 : kind === "mouse" ? 3.4 : [2.6, -1.6, -3.2][Math.floor(Math.random() * 3)];
      e.y = kind === "ufo" ? 6.6 + Math.random() * 3.2 : 0;
      e.v = (kind === "mouse" ? 8.4 : kind === "ufo" ? 5 : gold ? 7 : 3.7) * (0.85 + Math.random() * 0.4);
      e.wave = Math.random() * 6;
      g.rotation.y = kind === "ufo" ? 0 : (dir * Math.PI) / 2.6;
    }
    targets.push(e);
  }
  function makeBoss() {
    const g = S.group(S.scene, 0, 0, -17);
    const body = S.group(g);
    S.shape(body, "ball", "#d32f5c", 0, 2.9, 0, 6.4, 5.4, 5.6);
    S.shape(body, "tube", "#2c2348", 0, 1.3, 0, 6.2, 1.1, 5.8);
    S.shape(body, "tube", "#ffd23d", 0, 2, 0, 6.5, 0.36, 5.9);
    for (const s of [-1, 1]) {
      S.shape(body, "tube", "#2c2348", s * 2.7, 0.8, 0.6, 1.7, 0.9, 1.7, 0, 0, Math.PI / 2);
      S.slab(body, "#2c2348", s * 1.25, 4.75, 2.35, 1.9, 0.36, 0.4, 0.1, 0, 0, s * 0.42);
      for (let i = 0; i < 3; i++) S.shape(body, "cone", "#ffffff", s * (0.35 + i * 0.62), 1.95, 2.72 - i * 0.22, 0.5, 0.7, 0.4, Math.PI);
    }
    S.slab(body, "#5c1633", 0, 2.25, 2.55, 3.6, 0.5, 0.5, 0.2);
    for (let i = 0; i < 7; i++) S.shape(body, "cone", S.mat("#ffc21c", { metal: 0.5, rough: 0.3 }), (i - 3) * 0.55, 6.1, 0.2 - Math.abs(i - 3) * 0.12, 0.62, 1.3 + (i % 2) * 0.4, 0.62);
    S.shape(body, "tube", S.mat("#ffc21c", { metal: 0.5, rough: 0.3 }), 0, 5.45, 0, 4, 0.5, 3.4);
    S.fuse(body);
    const eyes = [-1, 1].map((s) => {
      const e = S.group(g, s * 1.2, 3.8, 2.3);
      S.shape(e, "ball", S.mat("#fff36b", { glow: 0.5 }), 0, 0, 0, 1.6, 1.5, 0.9);
      S.shape(e, "ball", "#221527", 0, 0, 0.35, 0.7, 0.8, 0.4);
      return e;
    });
    const hose = Array.from({ length: 12 }, (_, i) => S.shape(g, "ball", i % 2 ? "#6f7bb0" : "#8d99d0", 0, 0, 0, 1.05 - i * 0.02));
    const nozzle = S.group(g);
    S.slab(nozzle, "#2c2348", 0, 0, 0, 2.6, 0.8, 1.1, 0.2);
    boss = { g, eyes, hose, nozzle, hp: 26 + G.cast.length * 12, t: 0, r: 2.9, flash: 0 };
    boss.max = boss.hp;
    G.sfx.alert();
    G.sfx.whirr();
    S.shake(0.7);
    S.float("THE VACUUM KING!", 0, 8.4, -4, "#ffdf17", 84);
    for (const p of G.cast) G.buzz(p, 200);
  }
  const cols = Math.min(8, G.cast.length);
  for (const [i, p] of G.cast.entries()) {
    p.px = (i - (cols - 1) / 2) * Math.min(3.4, 19 / cols);
    p.combo = 0;
    p.cool = 0;
    p.sx = (i + 0.5) / cols;
    p.sy = 0.5;
    p.throwing = 0;
  }
  const ray = new THREE.Raycaster();
  function sights(p, dt) {
    // Pointer covers the whole picture above the score chips.
    const tx = (p.pad.x + 1) / 2,
      ty = 0.03 + ((p.pad.y + 1) / 2) * 0.8;
    const k = p.bot ? 1 : Math.min(1, dt * 26);
    p.sx += (tx - p.sx) * k;
    p.sy += (ty - p.sy) * k;
  }
  function centre(e) {
    return new THREE.Vector3(e.g.position.x, e.g.position.y + (e.kind === "ufo" ? 0.6 : 0.8), e.g.position.z);
  }
  function fire(p) {
    p.cool = 0.17;
    p.throwing = 0.16;
    ray.setFromCamera(new THREE.Vector2(p.sx * 2 - 1, 1 - p.sy * 2), S.camera);
    const o = ray.ray.origin,
      d = ray.ray.direction;
    // Where the yarn will land: a target near the sights, otherwise the room.
    let depth = 24,
      prey = null,
      best = 1e9;
    for (const e of targets) {
      if (e.dead) continue;
      const c = centre(e),
        along = c.clone().sub(o).dot(d),
        miss = ray.ray.distanceToPoint(c);
      if (miss < e.r + 0.35 && miss < best) {
        best = miss;
        prey = e;
        depth = along;
      }
    }
    if (boss && boss.hp > 0 && !prey) {
      const c = new THREE.Vector3(boss.g.position.x, 3, boss.g.position.z);
      if (ray.ray.distanceToPoint(c) < boss.r) {
        prey = boss;
        depth = c.sub(o).dot(d) - 2;
      }
    }
    const v = new THREE.Vector3(4.6, 2.9, 0.9);
    const vaseHit = !prey && !vaseDown && ray.ray.distanceToPoint(v) < 0.95;
    if (vaseHit) depth = v.clone().sub(o).dot(d);
    const to = o.clone().addScaledVector(d, depth);
    const mesh = S.group(S.scene);
    S.shape(mesh, "ball", p.color, 0, 0, 0, 0.62);
    S.shape(mesh, "ring", "#ffffff", 0, 0, 0, 0.68, 0.68, 0.5, 0.6, 0.6);
    shots.push({ p, prey, vaseHit, mesh, from: new THREE.Vector3(p.px * 0.9, 1.9, 9), to, t: 0, time: 0.19 + depth * 0.004 });
    G.sfx.throw();
  }
  function land(s) {
    S.scene.remove(s.mesh);
    const { p, prey } = s,
      { x, y, z } = s.to;
    if (boss && prey === boss) {
      // Yarn already in the air when the King falls just splats.
      if (boss.hp <= 0) return S.burst(x, y, z, { n: 6, color: p.color, speed: 2.6, size: 0.18 });
      boss.hp--;
      boss.flash = 0.12;
      const eye = boss.eyes.some((e) => Math.hypot(e.position.x + boss.g.position.x - x, e.position.y - y) < 1.05);
      G.score(p, eye ? 3 : 1, { x, y: y + 0.6, z });
      S.burst(x, y, z, { n: 10, color: [p.color, "#fff36b"], speed: 5, size: 0.24 });
      eye ? G.sfx.ding() : G.sfx.bonk();
      if (boss.hp <= 0) {
        G.sfx.boom();
        S.shake(1.2);
        G.score(p, 10, { x: 0, y: 7, z: -4 });
        S.float(p.name + " toppled the King!", 0, 9, -4, "#fff", 56);
        for (let i = 0; i < 6; i++) S.burst(boss.g.position.x + (Math.random() - 0.5) * 5, 1.5 + Math.random() * 4, boss.g.position.z + 2, { n: 26, color: ["#d32f5c", "#ffd23d", "#8d99d0", "#ffffff"], speed: 9, size: 0.5, up: 7, life: 1.4 });
        S.scene.remove(boss.g);
      }
      return;
    }
    if (prey && !prey.dead) {
      prey.dead = 0.001;
      p.combo++;
      const n = points[prey.kind] + (p.combo >= 6 ? 2 : p.combo >= 3 ? 1 : 0);
      G.score(p, n, { x, y: y + 0.9, z }, p.combo >= 3 ? "#ff9ff0" : undefined);
      S.burst(x, y, z, { n: 18, color: [p.color, "#fff", prey.kind === "bunny" ? "#cfcae0" : "#ffd23d"], speed: 6, size: 0.3, up: 4 });
      G.sfx.pop(Math.min(6, p.combo));
      if (prey.kind === "mouse" || prey.kind === "gold") G.sfx.ding();
      G.buzz(p, 30);
      return;
    }
    p.combo = 0;
    if (s.vaseHit && !vaseDown) {
      vaseDown = 9;
      vase.visible = false;
      S.burst(4.6, 2.6, 0.9, { n: 34, color: ["#3fa9f5", "#fff", "#ff6fae", "#3aa85a"], speed: 6, size: 0.3, up: 4 });
      G.sfx.boom();
      G.sfx.sad();
      G.score(p, -5, { x: 4.6, y: 4, z: 0.9 });
      S.float(Hype.shout("vase"), 4.6, 5.2, 0.9, "#ff8d8d", 48);
      G.buzz(p, 400);
    } else S.burst(x, y, z, { n: 6, color: p.color, speed: 2.6, size: 0.18 });
  }
  const live = (p) => G.view(p, { l: "aim", a: "FIRE", live: "🧶 " + p.score + (p.combo >= 3 ? "  x" + p.combo + "!" : "") });
  return {
    seconds: 70,
    unit: (p) => p.score + " pts",
    keys: ["Move the mouse or arrow keys to aim", "Click or press Space to throw yarn", "Quick hits build a combo. Mind the vase!"],
    idle(dt, t) {
      for (const p of G.cast) {
        sights(p, dt);
      }
    },
    pads: () => G.cast.forEach(live),
    play(dt, t) {
      next -= dt;
      const crowd = 8 + Math.ceil(G.cast.length / 2) - (boss?.hp > 0 ? 4 : 0);
      if (next < 0 && targets.length < crowd) {
        spawn();
        next = 0.14 + Math.random() * 0.3;
      }
      if (G.left < 24 && !bossSeen) {
        bossSeen = true;
        makeBoss();
      }
      if (vaseDown > 0) {
        vaseDown -= dt;
        if (vaseDown <= 0) {
          vaseDown = 0;
          vase.visible = true;
          S.burst(4.6, 2.4, 0.9, { n: 10, color: "#fff36b", speed: 2 });
        }
      }
      for (const e of [...targets]) {
        e.t += dt;
        const g = e.g;
        if (e.dead) {
          e.dead += dt;
          g.position.y += dt * 5;
          g.rotation.y += dt * 24;
          g.scale.multiplyScalar(Math.exp(-dt * 9));
          if (e.dead > 0.3) {
            S.scene.remove(g);
            targets.splice(targets.indexOf(e), 1);
          }
          continue;
        }
        if (e.spot) {
          const k = Math.min(1, e.t * 4.5, Math.max(0, (e.life - e.t) * 4.5));
          g.position.set(e.spot.x, e.spot.y - e.spot.up * (1 - k), e.spot.z);
          g.rotation.z = Math.sin(e.t * 9) * 0.14;
          if (e.t > e.life) {
            S.scene.remove(g);
            targets.splice(targets.indexOf(e), 1);
          }
        } else {
          e.x += e.dir * e.v * dt;
          g.position.set(e.x, e.y + (e.kind === "ufo" ? Math.sin(e.t * 2.6 + e.wave) * 0.9 : e.kind === "mouse" ? Math.abs(Math.sin(e.t * 13)) * 0.3 : 0), e.z);
          if (e.kind === "ufo") g.rotation.y += dt * 2.4;
          else g.rotation.z = Math.sin(e.t * 21) * 0.04;
          if (Math.abs(e.x) > 16) {
            S.scene.remove(g);
            targets.splice(targets.indexOf(e), 1);
          }
        }
      }
      if (boss && boss.hp > 0) {
        boss.t += dt;
        boss.flash -= dt;
        const k = Math.min(1, boss.t / 1.4);
        boss.g.position.set(Math.sin(boss.t * 0.9) * 4.8 * k, 0, -17 + 14.6 * (1 - (1 - k) ** 2));
        boss.g.rotation.y = Math.cos(boss.t * 0.9) * 0.25;
        boss.g.scale.setScalar(1 + (boss.flash > 0 ? 0.05 : 0) + Math.sin(t * 24) * 0.006);
        const tip = [3.6 + Math.sin(t * 1.7) * 2.4, 1.2 + Math.abs(Math.sin(t * 2.3)) * 3.2, 4.2];
        boss.hose.forEach((h, i) => {
          const f = i / 11;
          h.position.set(2.4 + (tip[0] - 2.4) * f + Math.sin(f * 3.1 + t * 3) * 0.5, 4.4 + (tip[1] - 4.4) * f + Math.sin(f * 3.14) * 2.6, 0.4 + (tip[2] - 0.4) * f);
        });
        boss.nozzle.position.set(...tip);
        boss.nozzle.rotation.set(0.5, 0, Math.sin(t * 2) * 0.4);
        boss.eyes.forEach((e) => (e.scale.y = boss.flash > 0 ? 0.3 : 1));
      }
      for (const p of G.cast) {
        p.cool -= dt;
        p.throwing -= dt;
        sights(p, dt);
        if (p.cool <= 0 && (p.tap("a") || (p.pad.a && p.cool < -0.13))) fire(p);
        live(p);
      }
      for (const s of [...shots]) {
        s.t += dt / s.time;
        s.mesh.position.lerpVectors(s.from, s.to, Math.min(1, s.t));
        s.mesh.position.y += Math.sin(Math.min(1, s.t) * Math.PI) * 0.9;
        s.mesh.rotation.x -= dt * 22;
        if (s.t >= 1) {
          shots.splice(shots.indexOf(s), 1);
          land(s);
        }
      }
    },
    span: [0.03, 0.8],
    bot(p, dt) {
      p.think -= dt;
      const alive = (e) => e && !e.dead && (e === boss ? boss.hp > 0 : targets.includes(e));
      if (!alive(p.prey) || p.think < -2) {
        // Friends spread out rather than all chasing the same one.
        const taken = new Set(G.cast.map((q) => q !== p && q.bot && q.prey));
        const left = targets.filter((e) => !e.dead);
        const free = left.filter((e) => !taken.has(e));
        const open = free.length ? free : left;
        p.prey = boss?.hp > 0 && Math.random() < 0.55 ? boss : open[Math.floor(Math.random() * open.length)];
        p.think = [0.62, 0.36, 0.2][G.level] * (0.7 + Math.random() * 0.8);
      }
      if (!alive(p.prey)) return;
      const c = p.prey === boss ? new THREE.Vector3(boss.g.position.x + Math.sin(p.slot) * 1.2, 3.8, boss.g.position.z + 2) : centre(p.prey);
      const at = c.project(S.camera);
      const tx = clamp(at.x, -1, 1),
        ty = clamp(((1 - at.y) / 2 - 0.03) / 0.4 - 1, -1, 1);
      const k = 1 - Math.exp(-dt * [3.6, 5.6, 8.5][G.level]);
      p.pad.x += (tx - p.pad.x) * k;
      p.pad.y += (ty - p.pad.y) * k;
      if (p.think < 0 && Math.hypot(tx - p.pad.x, ty - p.pad.y) < [0.13, 0.09, 0.06][G.level]) {
        p.hit("a");
        p.think = [0.75, 0.46, 0.28][G.level] * (0.7 + Math.random() * 0.7);
      }
    },
    draw(pen, W, H) {
      if (boss && boss.hp > 0) {
        const w = 460,
          x = W / 2 - w / 2,
          f = boss.hp / boss.max;
        pen.fillStyle = "#14204ae8";
        pen.beginPath();
        pen.roundRect(x - 8, 92, w + 16, 42, 21);
        pen.fill();
        pen.fillStyle = f < 0.35 ? "#ff4b5c" : "#ff5ca8";
        pen.beginPath();
        pen.roundRect(x, 100, Math.max(26, w * f), 26, 13);
        pen.fill();
        Stage.text("VACUUM KING", W / 2, 114, 24, "#fff");
      }
      for (const p of G.cast) {
        const x = p.sx * W,
          y = p.sy * H,
          r = 27 + (p.throwing > 0 ? 10 : 0);
        pen.lineWidth = 11;
        pen.strokeStyle = "#ffffff";
        pen.beginPath();
        pen.arc(x, y, r, 0, 7);
        pen.stroke();
        pen.lineWidth = 6;
        pen.strokeStyle = p.color;
        pen.stroke();
        pen.fillStyle = p.color;
        pen.beginPath();
        pen.arc(x, y, 5, 0, 7);
        pen.fill();
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2;
          pen.beginPath();
          pen.moveTo(x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3));
          pen.lineTo(x + Math.cos(a) * (r + 15), y + Math.sin(a) * (r + 15));
          pen.stroke();
        }
        Stage.text(p.name, x, y + r + 30, 21, "#fff");
      }
    },
  };
});
