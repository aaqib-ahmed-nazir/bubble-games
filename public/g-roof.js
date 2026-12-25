// Rooftop Dash. Everyone runs side by side in their own lane of rooftop.
// Jump the gaps and chimneys, collect fish, try not to become a snowball.
Party.add("roof", (G) => {
  const S = Stage.open({ sky: "#2a3c86", fog: [46, 100], fov: 32, reach: 19, sunAt: [-9, 16, 12], sun: 1.85, sunColor: "#dfe4ff", fill: 1.55, top: "#c7d4ff", ground: "#8d6fd6" });
  S.sky("#0f1746", "#6b6fd0", { stars: 240 });
  const n = G.cast.length,
    depth = Math.max(5, n * 1.02 + 1.6);
  const lane = (i) => (n === 1 ? 0 : -depth / 2 + 1.1 + (i / (n - 1)) * (depth - 2.2));
  const moon = S.shape(S.scene, "disc", S.mat("#fff4c2", { flat: true }), 12, 20, -62, 17, 0.1, 17, Math.PI / 2);
  moon.material.fog = false;
  const sleigh = S.group(S.scene, -40, 18, -50);
  const dark = S.mat("#1b2154", { flat: true });
  S.shape(sleigh, "ball", dark, 0, 0, 0, 5, 2, 1);
  S.shape(sleigh, "ball", dark, -0.6, 1.5, 0, 1.6, 2, 1);
  for (let i = 0; i < 4; i++) {
    S.shape(sleigh, "ball", dark, 5 + i * 2.6, 0.2 + (i % 2) * 0.4, 0, 1.9, 0.9, 0.5);
    S.shape(sleigh, "ball", dark, 6 + i * 2.6, 1 + (i % 2) * 0.4, 0, 0.7, 0.8, 0.4);
    S.shape(sleigh, "tube", dark, 6.2 + i * 2.6, 1.7 + (i % 2) * 0.4, 0, 0.1, 1, 0.1, 0, 0, 0.3);
  }
  sleigh.traverse((m) => m.material && (m.material.fog = false));
  // Skyline cut-outs drift past at two speeds.
  const skyline = [];
  for (let layer = 0; layer < 2; layer++)
    for (let i = 0; i < 16; i++) {
      const h = 7 + ((i * 5 + layer * 3) % 6) * 1.7,
        g = S.group(S.scene, -48 + i * 6.4, -7, layer ? -15 : -27);
      S.slab(g, layer ? "#3a3f96" : "#4a50ae", 0, h / 2, 0, 5.2, h, 3, 0.2);
      S.slab(g, "#e8efff", 0, h, 0, 5.5, 0.5, 3.3, 0.2);
      for (let w = 0; w < 6; w++) if ((i + w * 3) % 4) S.slab(g, S.mat("#ffdf7a", { glow: 0.4 }), -1.3 + (w % 3) * 1.3, h - 1.6 - Math.floor(w / 3) * 1.7, 1.52, 0.6, 0.85, 0.1, 0.04);
      S.fuse(g);
      skyline.push([g, layer ? 0.42 : 0.2]);
    }
  S.snowfall({ n: 330, box: [44, 22, 18], at: [2, 8, 3], size: 0.17, speed: 2.2 });
  const roofs = [];
  let edge = -16,
    level = 0,
    pos = 0,
    speed = 7.2,
    count = 0;
  const tones = ["#d7655a", "#c98149", "#5c8fd6", "#8a6bd1", "#4aa887", "#d98a3d"];
  function addRoof(first) {
    const v = speed,
      wide = !first && count > 4 && Math.random() < 0.3;
    const gap = first ? 0 : wide ? v * 0.78 : v * (0.34 + Math.random() * 0.13);
    const w = first ? 34 : 11 + Math.random() * 9;
    const y = first ? 0 : clamp(level + (Math.random() - 0.5) * 2.2, -1.6, 1.8);
    level = y;
    const x0 = edge + gap,
      g = S.group(S.scene);
    const solid = S.group(g);
    S.slab(solid, tones[count % 6], w / 2, -5, 0, w, 9.7, depth + 0.4, 0.2);
    S.slab(solid, "#f7fbff", w / 2, -0.24, 0, w + 0.5, 0.5, depth + 1, 0.22);
    for (let i = 0; i < w; i += 1.25) S.shape(solid, "cone", "#e8f4ff", i + 0.4, -0.72, depth / 2 + 0.36, 0.26, 0.5 + ((i * 7) % 3) * 0.2, 0.26, Math.PI);
    for (let i = 1.6; i < w - 1; i += 2.7) {
      S.slab(solid, "#fff3df", i, -2.6, depth / 2 + 0.2, 1.5, 1.8, 0.16, 0.06);
      S.slab(solid, S.mat((i * 3) % 2 > 0.6 ? "#ffdf7a" : "#ffb95c", { glow: 0.5 }), i, -2.6, depth / 2 + 0.27, 1.2, 1.5, 0.12, 0.05);
    }
    const r = { x0, x1: x0 + w, y, g, blocks: [], fish: [], id: count };
    const spots = first ? [] : w > 14 ? [w * 0.4, w * 0.78] : [w * 0.55];
    for (const s of spots)
      if (Math.random() < 0.72) {
        const kind = Math.random();
        if (kind < 0.6) {
          S.slab(solid, "#b5563f", s, 0.62, 0, 1, 1.35, depth - 0.5, 0.1);
          S.slab(solid, "#f7fbff", s, 1.32, 0, 1.25, 0.28, depth - 0.2, 0.13);
          r.blocks.push({ x: x0 + s, w: 0.5, h: 1.3 });
        } else {
          for (let j = 0; j < n; j++) {
            const m = S.group(solid, s, 0, lane(j));
            S.shape(m, "ball", "#f7fcff", 0, 0.42, 0, 0.95);
            S.shape(m, "ball", "#f7fcff", 0, 1.06, 0, 0.66);
            S.shape(m, "cone", "#ff8a1f", -0.36, 1.08, 0, 0.12, 0.4, 0.12, 0, 0, Math.PI / 2);
            S.shape(m, "tube", "#27233d", 0, 1.44, 0, 0.44, 0.3, 0.44);
          }
          r.blocks.push({ x: x0 + s, w: 0.4, h: 1.25 });
        }
      }
    S.fuse(solid);
    g.position.y = y;
    // Fish arcs show the ideal jump.
    if (!first) {
      const arc = (cx, base, high, k) => {
        for (let i = 0; i < k; i++) {
          const f = (i / (k - 1)) * 2 - 1;
          r.fish.push({ x: cx + f * (k * 0.42), y: base + high * (1 - f * f), got: new Set(), mesh: null });
        }
      };
      arc(x0 - gap / 2, y + 1, wide ? 4 : 2, wide ? 5 : 4);
      if (r.blocks.length) arc(r.blocks[0].x, y + 1.1, 1.9, 3);
      else arc(x0 + w / 2, y + 0.9, 0, 4);
      const golden = Math.random() < 0.22;
      if (golden) r.fish.push({ x: x0 + w * 0.7, y: y + 4.6, gold: true, got: new Set() });
      for (const f of r.fish) {
        f.group = S.group(S.scene);
        f.each = G.cast.map((p, i) => {
          const m = S.group(f.group, 0, 0, lane(i));
          const c = f.gold ? S.mat("#ffc21c", { metal: 0.4, rough: 0.3 }) : i % 2 ? "#6fe0ff" : "#8fecc6";
          const s = f.gold ? 1.7 : 1;
          S.shape(m, "ball", c, 0, 0, 0, 0.62 * s, 0.36 * s, 0.2 * s);
          S.shape(m, "cone", c, -0.36 * s, 0, 0, 0.34 * s, 0.32 * s, 0.14 * s, 0, 0, -Math.PI / 2);
          S.shape(m, "ball", "#221527", 0.17 * s, 0.05 * s, 0.09 * s, 0.08 * s);
          return S.fuse(m);
        });
      }
    }
    roofs.push(r);
    edge = x0 + w;
    count++;
  }
  addRoof(true);
  while (edge < 46) addRoof();
  const RUN = -4.6;
  for (const [i, p] of G.cast.entries()) {
    Object.assign(p, { y: 0, vy: 0, jumps: 0, z: lane(i), dx: 0, trip: 0, out: 0, safe: 0, flip: 0 });
    p.rig = S.critter(p, 0.86);
    p.rig.root.rotation.order = "YXZ";
    p.float = S.group(S.scene);
    S.shape(p.float, "ball", S.mat(p.color, { rough: 0.25 }), 0, 3.4, 0, 1.6, 1.9, 1.6);
    S.shape(p.float, "tube", "#fff", 0, 2.3, 0, 0.04, 1, 0.04);
    p.float.visible = false;
  }
  const roofAt = (x) => roofs.find((r) => x > r.x0 - 0.15 && x < r.x1 + 0.15);
  let camY = 0;
  function pose(p, dt, t, running) {
    const x = RUN + p.dx;
    p.rig.root.position.set(x, p.y, p.z);
    p.rig.root.rotation.y = -Math.PI / 2 - 0.22;
    p.flip = Math.max(0, p.flip - dt * 2.4);
    p.rig.hips.rotation.x = 0;
    p.rig.animate(t, dt, { speed: running && !p.out ? 8 : 0, pose: p.trip > 0 ? "stun" : p.y > groundOf(p) + 0.1 || p.out ? "air" : "idle", happy: true });
    p.rig.root.rotation.x = -p.flip * Math.PI * 2;
    p.rig.root.visible = !(p.safe > 0 && Math.sin(t * 34) > 0.3);
    p.float.visible = p.out > 0;
    if (p.out > 0) p.float.position.set(x, p.y, p.z);
  }
  function groundOf(p) {
    const r = roofAt(pos + RUN + p.dx);
    return r ? r.y : -99;
  }
  function layout() {
    for (const r of roofs) {
      r.g.position.x = r.x0 - pos;
      for (const f of r.fish) {
        f.group.position.set(f.x - pos, f.y + Math.sin(S.time * 4 + f.x) * 0.08, 0);
        f.each.forEach((m) => (m.rotation.y = Math.sin(S.time * 3 + f.x) * 0.5));
      }
    }
  }
  const live = (p) => G.view(p, { l: "button", a: "JUMP", live: "🐟 " + p.score, mood: p.out ? "#8fdcff" : undefined });
  layout();
  S.cam(2.4, 6.4, 25, 2.4, 1.7, 0);
  return {
    seconds: 65,
    zoom: 0.78,
    lean: 0.6,
    unit: (p) => p.score + " fish",
    keys: ["You run by yourself", "Space jumps. Press it again in the air to flip", "Miss a roof and you drop three fish"],
    idle(dt, t) {
      layout();
      for (const p of G.cast) pose(p, dt, t, false);
    },
    pads: () => G.cast.forEach(live),
    play(dt, t) {
      speed = Math.min(12, speed + dt * 0.072);
      pos += speed * dt;
      while (edge < pos + 46) addRoof();
      while (roofs[0].x1 < pos - 24) {
        const r = roofs.shift();
        S.scene.remove(r.g);
        for (const f of r.fish) S.scene.remove(f.group);
        r.g.traverse((m) => m.isMesh && m.geometry.attributes.color && m.geometry.dispose());
      }
      for (const [g, k] of skyline) {
        g.position.x -= speed * k * dt;
        if (g.position.x < -52) g.position.x += 16 * 6.4;
      }
      sleigh.position.x += dt * 3.4;
      sleigh.position.y = 18 + Math.sin(t * 0.8) * 1.4;
      if (sleigh.position.x > 48) sleigh.position.x = -60;
      layout();
      for (const [i, p] of G.cast.entries()) {
        p.safe -= dt;
        p.trip -= dt;
        const x = pos + RUN + p.dx;
        if (p.out > 0) {
          // Balloons carry fallen cats to the next safe roof.
          p.out -= dt;
          p.y += (level * 0 + 5.4 - p.y) * Math.min(1, dt * 4);
          p.dx += (0 - p.dx) * Math.min(1, dt * 2);
          p.tap("a");
          const r = roofAt(x),
            r2 = roofAt(x + 3.4);
          if (p.out <= 0 && !(r && r === r2)) p.out = 0.05;
          if (p.out <= 0) {
            p.out = 0;
            p.vy = 0;
            p.jumps = 0;
            p.safe = 1.7;
            G.sfx.pop(4);
          }
        } else {
          p.dx += (0 - p.dx) * Math.min(1, dt * 0.8);
          const r = roofAt(x),
            floor = r ? r.y : -99,
            grounded = r && p.y <= floor + 0.02 && p.y > floor - 0.5;
          if (p.tap("a") && p.trip <= 0) {
            if (grounded || (p.jumps === 0 && p.y > -3)) {
              p.vy = 11.6;
              p.jumps = 1;
              G.sfx.jump();
              S.burst(RUN + p.dx, p.y + 0.1, p.z, { n: 6, color: "#fff", speed: 2, size: 0.2, up: 1 });
            } else if (p.jumps === 1) {
              p.vy = 10.6;
              p.jumps = 2;
              p.flip = 1;
              G.sfx.jump();
            }
          }
          // Letting go early makes a shorter hop.
          p.vy -= (p.vy > 0 && p.pad.a ? 25 : 34) * dt;
          const old = p.y;
          p.y += p.vy * dt;
          if (r && p.y <= floor && (old >= floor - 0.45 || p.vy > 0)) {
            if (p.vy < -9) {
              S.burst(RUN + p.dx, floor + 0.1, p.z, { n: 7, color: "#fff", speed: 2.6, size: 0.22, up: 1.4 });
              G.sfx.land();
            }
            p.y = floor;
            p.vy = 0;
            p.jumps = 0;
          }
          if (r && p.safe <= 0 && p.trip <= 0)
            for (const b of r.blocks)
              if (Math.abs(b.x - x) < b.w + 0.34 && p.y < r.y + b.h - 0.12) {
                p.trip = 0.55;
                p.safe = 1.5;
                p.dx -= 2.4;
                p.vy = 7;
                G.score(p, -1, { x: RUN, y: p.y + 2.6, z: p.z });
                G.sfx.bonk();
                G.buzz(p, 200);
                S.burst(RUN + p.dx, p.y + 1, p.z, { n: 12, color: ["#fff", "#b5563f"], speed: 4, size: 0.24 });
              }
          if (p.y < -7.5) {
            p.out = 1.5;
            p.vy = 0;
            G.score(p, -3, { x: RUN, y: 1, z: p.z });
            G.sfx.sad();
            G.buzz(p, 380);
          }
          for (const q of roofs)
            for (const f of q.fish)
              if (Math.abs(f.x - x) < 0.75 && !f.got.has(p.id) && Math.abs(f.y - (p.y + 1)) < 1.15) {
                f.got.add(p.id);
                f.each[i].visible = false;
                G.score(p, f.gold ? 5 : 1, f.gold ? { x: RUN, y: p.y + 2.6, z: p.z } : null);
                f.gold ? G.sfx.ding() : G.sfx.coin();
                S.burst(RUN + p.dx + 0.4, f.y, p.z, { n: f.gold ? 16 : 5, color: f.gold ? "#ffd23d" : "#8fecff", speed: 2.6, size: 0.16 });
              }
        }
        pose(p, dt, t, true);
        live(p);
      }
      const mid = roofAt(pos + RUN + 3)?.y ?? camY;
      camY += (mid - camY) * Math.min(1, dt * 1.6);
      S.eye.y = 6.4 + camY * 0.75;
      S.look.y = 1.7 + camY * 0.75;
    },
    bot(p) {
      if (p.out > 0) return;
      const x = pos + RUN + p.dx,
        r = roofAt(x);
      p.pad.a = p.vy > 0;
      if (p.plan == null) p.plan = (Math.random() - 0.4) * [1.7, 1.05, 0.5][G.level];
      p.clumsy ??= 0.4 + Math.random() * 1.5;
      const slip = [0.075, 0.04, 0.012][G.level] * p.clumsy;
      if (r && p.y <= r.y + 0.05) {
        const wall = r.blocks.find((b) => b.x > x && b.x - x < speed * 0.24 + 0.75 + p.plan * 0.35);
        const end = r.x1 - x < 0.85 + p.plan * 0.6;
        if ((wall || end) && p.goof !== r.id) {
          if (Math.random() < slip * 3) p.goof = r.id;
          else p.hit("a");
          p.plan = null;
        }
      } else if (p.jumps === 1 && p.vy < 1) {
        const land = roofAt(x + speed * 0.24);
        if (!land || p.y < land.y - 0.4) p.hit("a");
      } else if (!r && p.jumps === 0) p.hit("a");
    },
    draw() {
      for (const p of G.cast) Stage.tag(p, RUN + p.dx, p.y + 2.85, p.z);
    },
  };
});
