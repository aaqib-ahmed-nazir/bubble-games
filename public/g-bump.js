// Bubble Bumpers. Everyone rolls inside a soap bubble on a giant sponge in
// the bath. Momentum does the work; a dash turns it into a knock-out.
Party.add("bump", (G) => {
  const S = Stage.open({
    sky: "#9be4f5",
    fov: 32,
    reach: 14,
    sunAt: [-7, 17, 8],
    fill: 1.85,
    sun: 2,
    top: "#ffffff",
    ground: "#a5e3ff",
  });
  S.cam(0, 17.2, 18.6, 0, -0.4, 1.2);
  // Bathroom: tiles, tub rim, water and very large bath toys.
  const tile = S.picture(
    S.sketch(256, 256, (c) => {
      c.fillStyle = "#6fcbe0";
      c.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 2; y++)
        for (let x = 0; x < 2; x++) {
          c.fillStyle = (x + y) % 2 ? "#d9f7fb" : "#c2eff6";
          c.beginPath();
          c.roundRect(x * 128 + 5, y * 128 + 5, 118, 118, 14);
          c.fill();
        }
    }),
    { alpha: false, lit: true },
  );
  tile.map.wrapS = tile.map.wrapT = THREE.RepeatWrapping;
  tile.map.repeat.set(12, 4);
  S.shape(S.scene, "plane", tile, 0, 6, -19, 74, 26, 1).castShadow = false;
  const tub = S.group(S.scene);
  S.shape(tub, "ring", "#ffffff", 0, -1.6, -1, 45, 33, 22, Math.PI / 2);
  S.fuse(tub);
  const water = S.shape(S.scene, "disc", S.mat("#35b8e8", { rough: 0.16 }), 0, -3, 0, 60, 0.4, 60);
  water.castShadow = false;
  const foam = [];
  for (let i = 0; i < 70; i++) {
    const a = i * 2.399,
      r = 9.6 + ((i * 37) % 80) / 11;
    const m = S.shape(S.scene, "ball", S.mat(i % 4 ? "#ffffff" : "#ffd9f1", { rough: 0.3 }), Math.cos(a) * r * 1.15, -2.75, Math.sin(a) * r * 0.86, 0.7 + (i % 5) * 0.36);
    m.castShadow = false;
    foam.push([m, a, r]);
  }
  const duck = S.group(S.scene, -14.6, -2.6, -8);
  S.shape(duck, "ball", "#ffd92e", 0, 1.3, 0, 5.4, 3.8, 4.2);
  S.shape(duck, "ball", "#ffd92e", 1.6, 4, 0, 3.2);
  S.shape(duck, "ball", "#ff8a1f", 3.3, 3.8, 0, 1.7, 0.7, 1.7);
  S.shape(duck, "ball", "#221527", 2.7, 4.6, 0.95, 0.5);
  S.shape(duck, "ball", "#221527", 2.7, 4.6, -0.95, 0.5);
  S.shape(duck, "cone", "#ffd92e", -2.7, 2.4, 0, 1.9, 2.4, 1.9, 0, 0, 0.8);
  S.fuse(duck);
  const boat = S.group(S.scene, 14.4, -2.4, -7);
  S.slab(boat, "#ff5a6c", 0, 0.8, 0, 6, 1.6, 3, 0.7);
  S.slab(boat, "#ffffff", 0, 2, 0, 3.4, 1.5, 2, 0.4);
  S.shape(boat, "tube", "#1f8fff", 0.4, 3.4, 0, 0.9, 1.8, 0.9);
  S.fuse(boat);
  // The sponge is a ring of wedges. They crumble from the outside in.
  const RINGS = [
    { r0: 0, r1: 4.2, n: 1 },
    { r0: 4.2, r1: 6.3, n: 10 },
    { r0: 6.3, r1: 8.4, n: 14 },
  ];
  const wedges = [];
  const spongeA = "#ffd35c",
    spongeB = "#ffc23a";
  for (const [ri, ring] of RINGS.entries())
    for (let i = 0; i < ring.n; i++) {
      const a0 = (i / ring.n) * Math.PI * 2,
        a1 = ((i + 1) / ring.n) * Math.PI * 2;
      let mesh;
      const g = S.group(S.scene);
      if (ri === 0) S.shape(g, "disc", spongeA, 0, -0.7, 0, ring.r1 * 2, 1.4, ring.r1 * 2);
      else {
        const s = new THREE.Shape();
        s.absarc(0, 0, ring.r1 - 0.05, a0 + 0.012, a1 - 0.012, false);
        s.absarc(0, 0, ring.r0 + 0.05, a1 - 0.012, a0 + 0.012, true);
        const geo = S.keep(new THREE.ExtrudeGeometry(s, { depth: 1.3, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 10 }));
        geo.rotateX(Math.PI / 2);
        mesh = S.shape(g, geo, i % 2 ? spongeA : spongeB, 0, -0.05, 0);
      }
      for (let k = 0; k < (ri ? 3 : 22); k++) {
        const a = ri ? a0 + ((k + 0.7) / 3.6) * (a1 - a0) : k * 2.4,
          r = ri ? ring.r0 + 0.5 + ((k * 7 + i * 3) % 10) * 0.13 : 0.5 + (k / 22) * 3.4;
        S.shape(g, "ball", "#f0a91f", Math.cos(a) * r, 0.0, Math.sin(a) * r, 0.3 + (k % 3) * 0.15, 0.06, 0.3 + (k % 2) * 0.12).castShadow = false;
      }
      S.fuse(g, true);
      wedges.push({ ring: ri, a0, a1, g, state: "ok", t: 0 });
    }
  const paw = S.group(S.scene);
  S.shape(paw, "disc", "#ff9fca", 0, 0.035, 0.7, 2.7, 0.03, 2.1);
  for (const [x, z] of [[-1.5, -0.4], [-0.55, -1.1], [0.55, -1.1], [1.5, -0.4]]) S.shape(paw, "disc", "#ff9fca", x, 0.035, z, 0.85, 0.03, 1);
  S.fuse(paw, true);
  const skin = (color) =>
    S.keep(
      new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.27, roughness: 0.05, metalness: 0.1, depthWrite: false, emissive: color, emissiveIntensity: 0.25 }),
    );
  for (const [i, p] of G.cast.entries()) {
    const a = (i / G.cast.length) * Math.PI * 2 + 0.4;
    Object.assign(p, { x: Math.cos(a) * 3.8, z: Math.sin(a) * 3.8, y: 0, vx: 0, vz: 0, vy: 0, cool: 0, dash: 0, out: 0, safe: 0, last: null, lastT: 0, falls: 0 });
    p.rig = S.critter(p, 0.82);
    p.ball = S.group(S.scene);
    p.shell = S.shape(p.ball, "ball", skin(p.color), 0, 0, 0, 2.7);
    p.shell.castShadow = false;
    const shine = S.mat("#ffffff", { flat: true, alpha: 0.75 });
    S.shape(p.ball, "ball", shine, -0.55, 0.75, 0.75, 0.42, 0.26, 0.2, -0.6, -0.5, 0.5);
    S.shape(p.ball, "ball", shine, 0.6, -0.6, 0.85, 0.18);
    p.stripe = S.shape(p.ball, "ring", S.mat(p.color, { flat: true, alpha: 0.55 }), 0, 0, 0, 3.0, 3.0, 0.7, Math.PI / 2);
    p.spin = new THREE.Quaternion();
    p.fx = -Math.cos(a);
    p.fz = -Math.sin(a);
  }
  const R = 1.3;
  let crumble = 13,
    warned = "";
  function under(x, z) {
    const r = Math.hypot(x, z);
    if (r < 4.2) return true;
    if (r > 8.55) return false;
    const a = (Math.atan2(z, x) + Math.PI * 2) % (Math.PI * 2);
    const ring = r < 6.3 ? 1 : 2;
    const w = wedges.find((w) => w.ring === ring && a >= w.a0 && a <= w.a1);
    return !w || w.state !== "gone";
  }
  function fall(p) {
    p.out = 2.1;
    p.falls++;
    G.sfx.splash();
    S.burst(p.x, -2.4, p.z, { n: 34, color: ["#bdf0ff", "#ffffff", "#6fd4f5"], speed: 6, up: 9, size: 0.36, gravity: 14 });
    G.buzz(p, 350);
    const by = p.last && p.lastT > 0 ? p.last : null;
    if (by) {
      G.score(by, 2, { x: by.x, y: 3, z: by.z });
      G.buzz(by, 70);
      S.float(by.name + " splashed " + p.name + "!", 0, 6.2, -4, "#fff", 40);
    }
    G.score(p, -1, { x: p.x, y: 0.6, z: p.z });
    p.last = null;
  }
  function pose(p, dt, t) {
    const v = Math.hypot(p.vx, p.vz);
    p.ball.position.set(p.x, p.y + R, p.z);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler((p.vz * dt) / R, 0, (-p.vx * dt) / R));
    p.spin.premultiply(q);
    p.stripe.quaternion.copy(p.spin);
    const s = 1 + (p.dash > 0 ? 0.12 : 0) + Math.sin(t * 5 + p.slot) * 0.012;
    p.shell.scale.setScalar(2.7 * s);
    p.rig.root.position.set(p.x, p.y + 0.12, p.z);
    p.rig.turn(p.fx, p.fz, Math.min(1, dt * 14));
    p.rig.animate(t, dt, { speed: Math.min(9, v * 1.3), pose: p.y < -0.3 ? "air" : p.dash > 0 ? "air" : "idle", happy: true });
    const show = p.out <= 0 && !(p.safe > 0 && Math.sin(t * 32) > 0.3);
    p.ball.visible = p.rig.root.visible = show;
  }
  const live = (p) =>
    G.view(p, {
      l: "stick",
      a: "DASH",
      live: "💦 " + p.score,
      glow: p.cool <= 0,
      mood: p.out > 0 ? "#35b8e8" : undefined,
    });
  return {
    seconds: 75,
    zoom: 0.72,
    unit: (p) => p.score + " pts",
    keys: ["Roll with the arrow keys", "Space dashes. Hit someone to send them flying", "Knock-outs score 2. Falling costs 1"],
    idle(dt, t) {
      for (const p of G.cast) pose(p, dt, t);
    },
    pads: () => G.cast.forEach(live),
    play(dt, t) {
      duck.position.y = -2.6 + Math.sin(t * 1.3) * 0.25;
      duck.rotation.z = Math.sin(t * 1.1) * 0.05;
      boat.position.y = -2.4 + Math.sin(t * 1.5 + 1) * 0.25;
      foam.forEach(([m, a, r], i) => {
        m.position.x = Math.cos(a + t * 0.02) * r * 1.15;
        m.position.y = -2.75 + Math.sin(t * 1.4 + i) * 0.12;
      });
      crumble -= dt;
      if (crumble < 0) {
        // Losing the edge keeps the last half minute tight.
        const ring = wedges.some((w) => w.ring === 2 && w.state === "ok") ? 2 : 1;
        const pool = wedges.filter((w) => w.ring === ring && w.state === "ok");
        const w = pool[Math.floor(Math.random() * pool.length)];
        if (w) {
          w.state = "shake";
          w.t = 1.6;
        }
        crumble = G.left < 30 ? 1.7 : 3.1;
      }
      for (const w of wedges) {
        if (w.state === "ok") continue;
        w.t -= dt;
        if (w.state === "shake") {
          w.g.position.set(Math.sin(t * 60) * 0.05, Math.sin(t * 45) * 0.05, Math.cos(t * 52) * 0.05);
          if (w.t < 0) {
            w.state = "gone";
            G.sfx.bonk();
          }
        } else if (w.g.position.y > -9) {
          w.g.position.y -= dt * (3 - w.t * 9);
          if (w.g.position.y <= -9) w.g.visible = false;
        }
      }
      for (const p of G.cast) {
        p.cool -= dt;
        p.dash -= dt;
        p.safe -= dt;
        p.lastT -= dt;
        if (p.out > 0) {
          p.out -= dt;
          p.tap("a");
          if (p.out <= 0) {
            const a = Math.random() * 6.28;
            Object.assign(p, { x: Math.cos(a) * 2, z: Math.sin(a) * 2, y: 7, vx: 0, vz: 0, vy: 0, safe: 2 });
          }
        } else {
          const airborne = p.y < -0.05;
          const ix = p.pad.x,
            iz = p.pad.y;
          const push = airborne ? 0 : 15.5;
          p.vx += ix * push * dt;
          p.vz += iz * push * dt;
          const drag = Math.exp(-dt * (p.dash > 0 ? 0.6 : 1.75));
          p.vx *= drag;
          p.vz *= drag;
          if (Math.hypot(ix, iz) > 0.2) {
            const d = Math.hypot(ix, iz);
            p.fx = ix / d;
            p.fz = iz / d;
          }
          if (p.tap("a") && p.cool <= 0 && !airborne) {
            p.vx += p.fx * 9.6;
            p.vz += p.fz * 9.6;
            p.dash = 0.42;
            p.cool = 1.7;
            G.sfx.dash();
            S.burst(p.x, 0.8, p.z, { n: 9, color: ["#ffffff", p.color], speed: 3, size: 0.26, up: 1.6, gravity: 1, life: 0.6 });
          }
          p.x += p.vx * dt;
          p.z += p.vz * dt;
          const floor = under(p.x, p.z);
          if (p.y > 0 || !floor || p.y < 0) {
            p.vy -= 26 * dt;
            p.y += p.vy * dt;
            if (floor && p.y <= 0 && p.y > -0.8) {
              if (p.vy < -6) G.sfx.pop(1);
              p.y = 0;
              p.vy = 0;
            }
            if (p.y < -3.4) fall(p);
          }
        }
      }
      for (let i = 0; i < G.cast.length; i++)
        for (let j = i + 1; j < G.cast.length; j++) {
          const a = G.cast[i],
            b = G.cast[j];
          if (a.out > 0 || b.out > 0 || a.safe > 0 || b.safe > 0) continue;
          const dx = b.x - a.x,
            dy = b.y - a.y,
            dz = b.z - a.z,
            d = Math.hypot(dx, dy, dz);
          if (d >= R * 2 || d < 0.001) continue;
          const nx = dx / Math.hypot(dx, dz || 0.001),
            nz = dz / Math.hypot(dx, dz || 0.001);
          const over = (R * 2 - d) / 2;
          a.x -= nx * over;
          a.z -= nz * over;
          b.x += nx * over;
          b.z += nz * over;
          const rel = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
          if (rel <= 0) continue;
          // A dash hits harder than it is hit back.
          const pa = a.dash > 0 ? 1.55 : 1,
            pb = b.dash > 0 ? 1.55 : 1,
            hit = rel * 1.12 + 1.2;
          a.vx -= nx * hit * (pb / pa) * 0.95;
          a.vz -= nz * hit * (pb / pa) * 0.95;
          b.vx += nx * hit * (pa / pb) * 0.95;
          b.vz += nz * hit * (pa / pb) * 0.95;
          a.last = b;
          b.last = a;
          a.lastT = b.lastT = 3.2;
          const force = Math.min(1, rel / 12);
          S.burst((a.x + b.x) / 2, 1.3, (a.z + b.z) / 2, { n: 6 + force * 16, color: ["#fff", a.color, b.color], speed: 3 + force * 5, size: 0.24, up: 2, gravity: 4 });
          G.sfx.pop(Math.round(force * 5));
          if (force > 0.45) {
            G.sfx.bonk();
            S.shake(force * 0.6);
            G.buzz(a, 60);
            G.buzz(b, 60);
          }
        }
      for (const p of G.cast) {
        pose(p, dt, t);
        live(p);
      }
    },
    bot(p, dt) {
      p.think -= dt;
      if (p.think < 0) {
        p.think = 0.4 + Math.random() * 0.8;
        const foes = G.cast.filter((q) => q !== p && q.out <= 0 && q.safe <= 0);
        p.foe = foes.sort((a, b) => Math.hypot(b.x, b.z) - Math.hypot(a.x, a.z) + (Math.random() - 0.5) * 5)[0];
        p.wob = (Math.random() - 0.5) * [1.1, 0.6, 0.25][G.level];
      }
      const r = Math.hypot(p.x, p.z);
      let x = 0,
        z = 0;
      const nextR = Math.hypot(p.x + p.vx * 0.5, p.z + p.vz * 0.5);
      const safeR = wedges.some((w) => w.ring === 2 && w.state === "gone") ? (wedges.some((w) => w.ring === 1 && w.state === "gone") ? 3.8 : 5.6) : 7.4;
      if (nextR > safeR) {
        x = -p.x / (r || 1);
        z = -p.z / (r || 1);
      } else if (p.foe) {
        const dx = p.foe.x - p.x,
          dz = p.foe.z - p.z,
          d = Math.hypot(dx, dz) || 1;
        x = dx / d + p.wob * (-dz / d);
        z = dz / d + p.wob * (dx / d);
        const outward = (dx * p.x + dz * p.z) / (d * (r || 1));
        if (d < 4.4 && p.cool <= 0 && (outward > -0.2 || Math.hypot(p.foe.x, p.foe.z) > 4.6) && r < 5.6 && Math.random() < [0.02, 0.05, 0.1][G.level]) p.hit("a");
      }
      const s = [0.68, 0.86, 1][G.level];
      p.pad.x = x * s;
      p.pad.y = z * s;
    },
    draw() {
      for (const p of G.cast) if (p.out <= 0) Stage.tag(p, p.x, p.y + 3.25, p.z);
    },
  };
});
