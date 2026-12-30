// Bubble Pop. A board each, the same colours for everyone, and any big pop
// sends grey junk to whoever is winning.
Party.add("pop", (G) => {
  const R = 0.866,
    COLS = 7,
    n = G.cast.length,
    lines = n > 6 ? 2 : 1,
    ROWS = lines > 1 || n < 4 ? 11 : 14,
    BW = 7.5,
    BH = ROWS * R + 0.7,
    KINDS = G.level ? 5 : 4,
    JUNK = 5;
  const S = Stage.open({ sky: "#2b2f86", fov: 20, fitted: true, reach: 34, sunAt: [-12, 26, 44], sun: 2.1, fill: 2, top: "#ffffff", ground: "#a9b7ff" });
  S.sky("#1c1e63", "#5fb5e8", { stars: 120 });
  const across = Math.ceil(n / lines),
    big = lines > 1 ? 0.94 : 1.45,
    PX = BW + 1.35,
    PY = BH + 2.4 + big * 2.9;
  function fit() {
    const aspect = S.camera.aspect;
    const high = Math.max((lines * PY + 0.4) / (directPlay ? 0.96 : 0.8), (across * PX + 0.8) / aspect);
    const d = high / 2 / Math.tan((10 * Math.PI) / 180);
    S.cam(0, high * 0.02, d, 0, high * 0.004, 0);
  }
  S.onresize = fit;
  fit();
  // Each colour also has its own shape, so nobody has to rely on colour.
  const tones = ["#ff3f57", "#ffcb1f", "#2c8dff", "#26c46b", "#a45cff", "#98a2ba"];
  const marks = ["♥", "★", "●", "▲", "✚", "✖"];
  const balls = tones.map((tone, i) => {
    const face = S.sketch(512, 256, (g, w, h) => {
      g.fillStyle = tone;
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#ffffffd9";
      g.font = "76px Title, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(marks[i], w / 4, h / 2 + 4);
    });
    const map = S.keep(new THREE.CanvasTexture(face));
    map.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.InstancedMesh(S.geo("ball"), S.keep(new THREE.MeshStandardMaterial({ map, roughness: 0.22 })), n * 130);
    mesh.frustumCulled = false;
    mesh.count = 0;
    S.scene.add(mesh);
    return mesh;
  });
  // Soap bubbles drift up behind the boards.
  const soap = S.mat("#ffffff", { alpha: 0.16, rough: 0.1 });
  for (let i = 0; i < 26; i++) {
    const b = S.shape(S.scene, "ball", soap, (((i * 7.3) % 60) - 30), ((i * 11) % 40) - 20, -9 - (i % 4) * 2, 1 + (i % 5) * 0.8);
    S.each((dt, t) => {
      b.position.y += dt * (0.7 + (i % 3) * 0.4);
      b.position.x += Math.sin(t + i) * dt * 0.5;
      if (b.position.y > 21) b.position.y = -21;
    });
  }
  const dots = new THREE.InstancedMesh(S.geo("ball"), S.mat("#ffffff", { flat: true }), n * 24);
  dots.frustumCulled = false;
  S.scene.add(dots);
  const dummy = new THREE.Object3D();
  const put = (mesh, x, y, z, s) => {
    if (mesh.count >= mesh.instanceMatrix.count) return;
    dummy.position.set(x, y, z);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    mesh.setMatrixAt(mesh.count++, dummy.matrix);
  };
  // Everyone gets the same run of colours.
  const run = Array.from({ length: 500 }, () => Math.floor(Math.random() * KINDS));
  const layers = Array.from({ length: 40 }, () => Array.from({ length: COLS }, () => Math.floor(Math.random() * KINDS)));
  const fresh = (p) => layers[p.layer++ % layers.length].map((c) => ({ c, s: 1 }));
  const off = (p, r) => ((r + p.par) % 2 ? 0.5 : 0);
  const at = (p, r, c) => [c + 0.5 + off(p, r), -(r * R + 0.5)];
  const cell = (p, r, c) => p.grid[r]?.[c] || null;
  function near(p, r, c) {
    const k = off(p, r) ? 0 : -1;
    return [[r, c - 1], [r, c + 1], [r - 1, c + k], [r - 1, c + k + 1], [r + 1, c + k], [r + 1, c + k + 1]];
  }
  function newBoard(p) {
    p.grid = [];
    for (let i = 0; i < (ROWS > 11 ? 6 : 5); i++) p.grid.unshift(fresh(p));
    p.par = 0;
  }
  function colour(p, i) {
    const live = new Set();
    for (const row of p.grid) for (const b of row) if (b && b.c < JUNK) live.add(b.c);
    const list = [...live].sort();
    return list.length ? list[run[i % run.length] % list.length] : run[i % run.length];
  }
  for (const [i, p] of G.cast.entries()) {
    const line = Math.floor(i / across),
      row = line ? n - across : across;
    p.ox = ((i % across) - (row - 1) / 2) * PX - BW / 2;
    p.oy = ((lines - 1) / 2 - line) * PY + PY / 2 - 0.9;
    Object.assign(p, { layer: 0, par: 0, shots: 0, shot: null, load: 0, ang: 0, sink: 0, joy: 0, hurt: 0, incoming: [] });
    newBoard(p);
    p.now = colour(p, 0);
    p.nxt = colour(p, 1);
    const b = S.group(S.scene, p.ox, p.oy, 0);
    S.slab(b, p.color, BW / 2, -BH / 2, -0.95, BW + 0.75, BH + 0.75, 0.5, 0.45);
    S.slab(b, "#17205c", BW / 2, -BH / 2, -0.72, BW + 0.15, BH + 0.15, 0.3, 0.25);
    S.slab(b, "#fff", BW / 2, -BH - 0.62, -0.4, BW + 0.4, 0.26, 1, 0.12);
    S.fuse(b);
    p.glow = S.slab(b, S.mat("#ff3046", { flat: true, alpha: 0.32 }), BW / 2, -BH / 2, -0.52, BW + 0.1, BH + 0.1, 0.1, 0.05);
    p.glow.visible = false;
    p.rig = S.critter(p, big);
    p.rig.root.position.set(p.ox + 1.3, p.oy - BH - 0.95 - big * 2.75, 0.3);
    p.gun = S.group(S.scene, p.ox + BW / 2, p.oy - BH - 1.6, 0.1);
    S.shape(p.gun, "tube", "#ffffff", 0, 0.5, 0, 1.15, 1.5, 1.15);
    S.shape(p.gun, "tube", p.color, 0, 1.2, 0, 1.3, 0.28, 1.3);
    S.shape(p.gun, "ball", "#ffffff", 0, -0.3, 0, 1.5);
    S.fuse(p.gun);
  }
  // ---- rules -------------------------------------------------------------
  function touching(p, x, y) {
    if (y > -0.5) return true;
    for (let r = Math.max(0, Math.floor(-y / R) - 2); r < p.grid.length; r++)
      for (let c = 0; c < COLS; c++)
        if (p.grid[r][c]) {
          const [bx, by] = at(p, r, c);
          if ((bx - x) ** 2 + (by - y) ** 2 < 0.72) return true;
        }
    return false;
  }
  function nook(p, x, y) {
    let best = null,
      d = 9;
    for (let r = 0; r <= p.grid.length; r++)
      for (let c = 0; c < COLS; c++) {
        if (cell(p, r, c) || (r && !near(p, r, c).some(([a, b]) => cell(p, a, b)))) continue;
        const [bx, by] = at(p, r, c),
          q = (bx - x) ** 2 + (by - y) ** 2;
        if (q < d) {
          d = q;
          best = [r, c];
        }
      }
    return best;
  }
  function step(b, len) {
    b.x += b.vx * len;
    b.y += b.vy * len;
    if (b.x < 0.5) {
      b.x = 1 - b.x;
      b.vx *= -1;
    } else if (b.x > BW - 0.5) {
      b.x = 2 * (BW - 0.5) - b.x;
      b.vx *= -1;
    }
  }
  const shell = (ang) => ({ x: BW / 2, y: -BH - 0.2, vx: Math.sin(ang), vy: Math.cos(ang) });
  function trace(p, ang) {
    const b = shell(ang),
      path = [];
    for (let i = 0; i < 160; i++) {
      step(b, 0.2);
      if (i % 4 === 3) path.push([b.x, b.y]);
      if (touching(p, b.x, b.y)) return { path, end: nook(p, b.x, b.y) };
    }
    return { path, end: null };
  }
  function blob(p, r, c, colour) {
    const seen = new Set([r + "," + c]),
      list = [[r, c]];
    for (let i = 0; i < list.length; i++)
      for (const [a, b] of near(p, ...list[i])) {
        const k = a + "," + b;
        if (!seen.has(k) && cell(p, a, b)?.c === colour) {
          seen.add(k);
          list.push([a, b]);
        }
      }
    return list;
  }
  function loose(p) {
    const held = new Set(),
      list = [];
    for (let c = 0; c < COLS; c++) if (cell(p, 0, c)) list.push([0, c]), held.add("0," + c);
    for (let i = 0; i < list.length; i++)
      for (const [a, b] of near(p, ...list[i])) {
        const k = a + "," + b;
        if (cell(p, a, b) && !held.has(k)) {
          held.add(k);
          list.push([a, b]);
        }
      }
    const gone = [];
    p.grid.forEach((row, r) => row.forEach((b, c) => b && !held.has(r + "," + c) && gone.push([r, c])));
    return gone;
  }
  const trim = (p) => {
    while (p.grid.length && p.grid.at(-1).every((b) => !b)) p.grid.pop();
  };
  function crack(p, list, drop) {
    for (const [r, c] of list) {
      const b = cell(p, r, c);
      if (!b) continue;
      const [x, y] = at(p, r, c);
      p.grid[r][c] = null;
      S.burst(p.ox + x, p.oy + y, 0.5, { n: 4, color: [tones[b.c], "#fff"], speed: drop ? 2 : 5, up: drop ? -1 : 3, size: 0.32, life: 0.7, gravity: drop ? 26 : 12 });
    }
  }
  function seat(p, r, c, ball) {
    while (p.grid.length <= r) p.grid.push(Array(COLS).fill(null));
    p.grid[r][c] = ball;
  }
  function land(p, shot) {
    const spot = nook(p, shot.x, shot.y);
    if (!spot) return;
    const [r, c] = spot;
    seat(p, r, c, { c: shot.c, s: 0.7 });
    const same = blob(p, r, c, shot.c);
    if (same.length >= 3) {
      // Junk only pops when something bursts right beside it.
      const junk = new Map();
      for (const q of same) for (const [a, b] of near(p, ...q)) if (cell(p, a, b)?.c === JUNK) junk.set(a + "," + b, [a, b]);
      crack(p, same);
      crack(p, [...junk.values()]);
      const fell = loose(p);
      crack(p, fell, true);
      trim(p);
      const total = same.length + junk.size + fell.length * 2;
      const [x, y] = [p.ox + shot.x, p.oy + shot.y];
      G.score(p, total, { x, y, z: 1 });
      for (let i = 0; i < Math.min(3, Math.ceil(total / 4)); i++) G.sfx.pop(i * 2 + 1);
      p.joy = 0.6;
      if (total >= 7) {
        S.float(total >= 12 ? Hype.shout("pop") : "Big pop!", p.ox + BW / 2, y - 1, 1, "#fff36b", 40);
        attack(p, Math.min(5, Math.floor((total - 3) / 3)), x, y);
        G.buzz(p, 90);
      }
      if (!p.grid.length) {
        S.float("ALL CLEAR!", p.ox + BW / 2, p.oy - BH / 2, 1, "#8fecc6", 54);
        G.score(p, 10);
        G.sfx.power();
        newBoard(p);
        p.sink = 5 * R;
      }
    } else G.sfx.place();
    if (p.grid.length > ROWS) squash(p);
  }
  function attack(p, count, x, y) {
    const rival = G.cast.filter((q) => q !== p).sort((a, b) => b.score - a.score || Math.random() - 0.5)[0];
    if (!rival) return;
    for (let i = 0; i < count; i++) rival.incoming.push({ x, y, t: -i * 0.12, bend: 2 + Math.random() * 3 });
  }
  function junk(p) {
    const open = [];
    for (let r = 0; r <= p.grid.length; r++)
      for (let c = 0; c < COLS; c++) {
        if (cell(p, r, c) || (r && !near(p, r, c).some(([a, b]) => a < r && cell(p, a, b)))) continue;
        if (p.grid.slice(r + 1).every((row) => !row[c])) open.push([r, c]);
      }
    if (!open.length) return;
    seat(p, ...open[Math.floor(Math.random() * open.length)], { c: JUNK, s: 0.1 });
    if (p.grid.length > ROWS) squash(p);
  }
  // Too full. The bottom pops away and costs points, but nobody goes out.
  function squash(p) {
    const list = [];
    for (let r = 4; r < p.grid.length; r++) for (let c = 0; c < COLS; c++) if (p.grid[r][c]) list.push([r, c]);
    crack(p, list, true);
    trim(p);
    p.hurt = 1.3;
    p.shot = null;
    G.score(p, -8, { x: p.ox + BW / 2, y: p.oy - BH + 2, z: 1 });
    S.float(Hype.shout("spill"), p.ox + BW / 2, p.oy - BH / 2, 1, "#ff9ca6", 50);
    G.sfx.splash();
    G.sfx.sad();
    G.buzz(p, 350);
  }
  function fire(p) {
    p.shot = { ...shell(p.ang), c: p.now };
    p.shots++;
    p.now = p.nxt;
    p.nxt = colour(p, p.shots + 1);
    p.load = 0.32;
    G.sfx.throw();
  }
  function paint(dt, t) {
    for (const m of balls) m.count = 0;
    dots.count = 0;
    for (const p of G.cast) {
      p.sink *= Math.exp(-dt * 7);
      p.joy -= dt;
      p.grid.forEach((row, r) =>
        row.forEach((b, c) => {
          if (!b) return;
          b.s += (1 - b.s) * Math.min(1, dt * 14);
          const [x, y] = at(p, r, c);
          put(balls[b.c], p.ox + x, p.oy + y + p.sink, 0, 0.97 * b.s);
        }),
      );
      p.gun.rotation.z = -p.ang;
      const gx = p.ox + BW / 2,
        gy = p.oy - BH - 1.6;
      if (p.hurt <= 0) {
        put(balls[p.now], gx + Math.sin(p.ang) * 1.35, gy + Math.cos(p.ang) * 1.35, 0.35, 0.97 * Math.min(1, 1 - p.load));
        put(balls[p.nxt], p.ox + BW - 1.1, gy - 0.7, 0.35, 0.66);
        if (p.way) p.way.slice(0, 11).forEach(([x, y], i) => put(dots, p.ox + x, p.oy + y, 0.1, 0.17 - i * 0.009));
      }
      if (p.shot) put(balls[p.shot.c], p.ox + p.shot.x, p.oy + p.shot.y, 0.1, 0.97);
      for (const q of p.incoming) {
        if (q.t < 0) continue;
        const e = q.t;
        put(balls[JUNK], q.x + (p.ox + BW / 2 - q.x) * e, q.y + (p.oy - BH * 0.6 - q.y) * e + Math.sin(e * Math.PI) * q.bend, 2, 0.9);
      }
      const low = p.grid.length >= ROWS - 1;
      p.glow.visible = p.hurt > 0 || (low && Math.sin(t * 9) > 0);
      p.rig.root.rotation.y = Math.PI - 0.35;
      p.rig.animate(t, dt, { pose: p.hurt > 0 ? "stun" : p.joy > 0 ? "cheer" : "idle", happy: !low });
    }
    for (const m of [...balls, dots]) m.instanceMatrix.needsUpdate = true;
  }
  const live = (p) => G.view(p, { l: "launch", c: tones[p.now], live: "🫧 " + p.score, mood: p.grid.length >= ROWS - 1 ? "#ff3046" : undefined });
  let push = 13;
  return {
    seconds: 100,
    unit: (p) => p.score + (p.score === 1 ? " bubble" : " bubbles"),
    keys: ["Left and right to aim", "Space to shoot. Match three or more", "Big pops send junk to the leader"],
    idle(dt, t) {
      for (const p of G.cast) p.way = trace(p, p.ang).path;
      paint(dt, t);
    },
    pads: () => G.cast.forEach(live),
    play(dt, t) {
      push -= dt;
      const row = push < 0;
      if (row) {
        push = G.left < 35 ? 8.5 : [15, 12.5, 10][G.level];
        G.sfx.bonk();
      }
      for (const p of G.cast) {
        p.load -= dt;
        p.hurt -= dt;
        p.ang = p.pad.x * 1.36;
        if (row) {
          p.grid.unshift(fresh(p));
          p.par ^= 1;
          p.sink += R;
          if (p.shot) p.shot.y -= 0.01;
          if (p.grid.length > ROWS) squash(p);
        }
        if (p.shot) {
          // Small steps keep fast shots from skipping through a gap.
          for (let i = 0; i < 6 && p.shot; i++) {
            step(p.shot, (dt * 27) / 6);
            if (touching(p, p.shot.x, p.shot.y)) {
              const s = p.shot;
              p.shot = null;
              land(p, s);
            }
          }
        } else if (p.tap("a") && p.load <= 0 && p.hurt <= 0) fire(p);
        p.incoming = p.incoming.filter((q) => {
          q.t += dt * 1.5;
          if (q.t < 1) return true;
          junk(p);
          G.sfx.bonk();
          G.buzz(p, 60);
          return false;
        });
        p.way = p.shot ? null : trace(p, p.ang).path;
        live(p);
      }
      paint(dt, t);
    },
    draw() {
      for (const p of G.cast) if (Stage.mine(p)) Stage.tag(p, p.ox + 1.3, p.oy - BH - 0.6, 0.3);
    },
    bot(p, dt) {
      if (p.plan == null) {
        p.think -= dt;
        if (p.think > 0 || p.shot || p.hurt > 0) return;
        let best = -1;
        const tries = [12, 20, 34][G.level];
        for (let i = 0; i < tries; i++) {
          const x = (i / (tries - 1)) * 1.7 - 0.85 + (Math.random() - 0.5) * 0.05;
          const end = trace(p, x * 1.36).end;
          if (!end) continue;
          const v = blob(p, ...end, p.now).length * 3 - end[0] * 0.5 + Math.random() * [5, 2.4, 0.6][G.level];
          if (v > best) {
            best = v;
            p.plan = x;
          }
        }
        p.plan ??= Math.random() - 0.5;
      }
      const d = p.plan - p.pad.x;
      p.pad.x += clamp(d, -dt * 1.5, dt * 1.5);
      if (Math.abs(d) < 0.004 && !p.shot && p.load <= 0) {
        p.hit("a");
        p.plan = null;
        p.think = [1.5, 0.8, 0.25][G.level] + Math.random() * 0.9;
      }
    },
  };
});
