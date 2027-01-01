// Bubble Ops. Toy-sized pets with soap blasters, four giant rooms and three
// ways to play. Every person gets their own first-person window on the TV.
Party.add("ops", (G) => {
  const HX = 21,
    HZ = 15,
    STEP = 0.72,
    EYE = 1.95;
  const xmas = G.season === "xmas";
  // Team Pops counts bubbles, Bubble Crown chases one golden king, Catnip Hill
  // counts seconds on the hill, and in Vacuum Invasion everybody teams up.
  const mode = G.pick?.mode || "pops",
    hill = mode === "hill",
    vac = mode === "vac",
    crownMode = mode === "crown";
  const teams = crownMode
    ? G.cast.map((p) => ({ name: p.name, color: p.color, pops: 0, eyes: 0, held: 0, player: p }))
    : [
        { name: vac ? "Bubble Squad" : "Toe Beans", color: "#ff5c8a", pops: 0, eyes: 0, held: 0 },
        { name: vac ? "The vacuums" : "Whiskers", color: vac ? "#ff9a3d" : "#2fb4ff", pops: 0, eyes: 0, held: 0 },
      ];
  const tally = (m) => (crownMode ? m.player.score : hill ? Math.floor(m.held) : m.pops);
  const map = OpsMaps[G.pick?.map] || OpsMaps.living,
    GRAVITY = map.gravity || 23;
  const S = Stage.open({
    fov: 58,
    reach: 27,
    sunAt: [-13, 26, 15],
    sun: 2.1,
    fill: 1.75,
    fitted: true,
    ...map.stage,
  });
  S.sky(...map.dusk, { stars: 60 });

  // ---- the battlefield ---------------------------------------------------
  const solids = [];
  const block = (x, z, w, d, y0, y1) => solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0, y1 });
  const both = (fn) => [1, -1].forEach(fn);
  const set = S.group(S.scene),
    soft = S.group(S.scene);
  const lay = (g, tone, x, z, w, d, y0, y1, r = 0.14) => {
    block(x, z, w, d, y0, y1);
    S.slab(g, tone, x, (y0 + y1) / 2, z, w, y1 - y0, d, r);
  };
  const covers = ["#e8354a", "#1f8fff", "#17b36b", "#ffb01f", "#a457f0", "#19b9d8", "#ff7a3d"];
  // A stack of books is a wall, a hiding place or a staircase.
  function book(x, z, w, d, y0, y1, n) {
    block(x, z, w, d, y0, y1);
    const y = (y0 + y1) / 2,
      h = y1 - y0;
    S.slab(set, "#fff6e2", x, y, z, w - 0.14, h * 0.7, d - 0.14, 0.03);
    for (const s of [-1, 1]) S.slab(set, covers[n % 7], x, y + s * (h * 0.42), z, w, h * 0.17, d, 0.05);
    S.slab(set, covers[n % 7], x, y, z + (d / 2 - 0.06) * (n % 2 ? 1 : -1), w, h * 0.98, 0.14, 0.05);
  }
  const pads = [];
  const lying = (m, x, y, z, w, d) => {
    const p = S.shape(S.scene, "plane", m, x, y, z, w, d, 1, -Math.PI / 2);
    p.castShadow = false;
    p.receiveShadow = true;
    return p;
  };
  // Four walls of one pattern, with a skirting board and a rail.
  function walls(paper, trim) {
    for (const [x, z, w, ry] of [[0, -HZ, HX * 2, 0], [0, HZ, HX * 2, Math.PI], [-HX, 0, HZ * 2, Math.PI / 2], [HX, 0, HZ * 2, -Math.PI / 2]])
      for (let i = 0; i < 3; i++) {
        const part = w / 3,
          off = (i - 1) * part;
        S.shape(S.scene, "plane", paper, x + Math.cos(ry) * off, 6.5, z - Math.sin(ry) * off, part, 13, 1, 0, ry).castShadow = false;
      }
    both((s) => {
      S.slab(set, trim, 0, 0.7, s * (HZ - 0.12), HX * 2, 1.4, 0.3, 0.05);
      S.slab(set, trim, s * (HX - 0.12), 0.7, 0, 0.3, 1.4, HZ * 2, 0.05);
      S.slab(set, trim, 0, 12.9, s * HZ, HX * 2, 0.6, 0.6, 0.1);
      S.slab(set, trim, s * HX, 12.9, 0, 0.6, 0.6, HZ * 2, 0.1);
    });
  }
  const plan = map.build({ S, HX, HZ, xmas, set, soft, pads, covers, block, lay, book, both, lying, walls, art: {} });
  S.fuse(set);
  S.fuse(soft, true);

  // ---- moving about ------------------------------------------------------
  const near = (s, x, z, r) => x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r;
  function ground(x, z, feet) {
    let y = 0;
    for (const s of solids) if (s.y1 > y && s.y1 <= feet + STEP && near(s, x, z, 0.25)) y = s.y1;
    return y;
  }
  const bumped = (x, z, feet, r = 0.55) =>
    Math.abs(x) > HX - 0.8 || Math.abs(z) > HZ - 0.8 || solids.some((s) => s.y1 > feet + STEP && s.y0 < feet + 2.3 && near(s, x, z, r));
  // Dropping off the side of a staircase can leave someone pressed into it.
  function ease(p, dt, r) {
    const s = solids.find((s) => s.y1 > p.y + STEP && s.y0 < p.y + 2.3 && near(s, p.x, p.z, r - 0.01));
    if (!s) return;
    const [d, k, way] = [[p.x - s.x0 + r, "x", -1], [s.x1 + r - p.x, "x", 1], [p.z - s.z0 + r, "z", -1], [s.z1 + r - p.z, "z", 1]].sort((a, b) => a[0] - b[0])[0];
    p[k] += way * Math.min(d, dt * 5);
  }
  const inside = (x, y, z) => solids.find((s) => y > s.y0 && y < s.y1 && near(s, x, z, 0));
  // Does anything solid sit between two points?
  function clear(ax, ay, az, bx, by, bz) {
    const d = [bx - ax, by - ay, bz - az];
    return !solids.some((s) => {
      let lo = 0,
        hi = 1;
      for (const [o, v, a, b] of [[ax, d[0], s.x0, s.x1], [ay, d[1], s.y0, s.y1], [az, d[2], s.z0, s.z1]]) {
        if (Math.abs(v) < 1e-6) {
          if (o < a || o > b) return false;
          continue;
        }
        const p = (a - o) / v,
          q = (b - o) / v;
        lo = Math.max(lo, Math.min(p, q));
        hi = Math.min(hi, Math.max(p, q));
        if (lo > hi) return false;
      }
      return true;
    });
  }
  const sees = (p, q) => clear(p.x, p.y + EYE, p.z, q.x, q.y + (q.aim || 1.5), q.z);
  // Computer players follow a map of paths worked out from the furniture.
  const nodes = [];
  const spot = (x, z, y = 9) => nodes.push({ x, z, y: ground(x, z, y - STEP) });
  const PATH = plan.paths ? 10.5 : 3.7;
  if (plan.paths) for (const [x, z, y] of plan.paths) spot(x, z, y);
  else {
    for (const c of pads) spot(c.x, c.z, 0.8);
    const add = (x, z, y) => !bumped(x, z, y, 0.6) && Math.abs(ground(x, z, y) - y) < 0.01 && nodes.push({ x, z, y });
    for (let x = -20; x <= 20; x += 2.5)
      for (let z = -12.5; z <= 12.5; z += 2.5) {
        add(x, z, 0);
        for (const s of solids) if (s.y1 < 6 && near(s, x, z, -0.2)) add(x, z, s.y1);
      }
    // Every step of every staircase
    for (const s of solids) if (s.y1 < 3 && Math.min(s.x1 - s.x0, s.z1 - s.z0) < 1) nodes.push({ x: (s.x0 + s.x1) / 2, z: (s.z0 + s.z1) / 2, y: s.y1 });
  }
  function walks(a, b) {
    const d = Math.hypot(b.x - a.x, b.z - a.z),
      n = Math.ceil(d / 0.2);
    let y = a.y;
    for (let i = 1; i <= n; i++) {
      const x = a.x + ((b.x - a.x) * i) / n,
        z = a.z + ((b.z - a.z) * i) / n;
      if (bumped(x, z, y)) return false;
      y = ground(x, z, y);
    }
    return Math.abs(y - b.y) < 0.5;
  }
  const N = nodes.length,
    dist = nodes.map((a, i) => nodes.map((b, j) => (i === j ? 0 : Math.hypot(a.x - b.x, a.z - b.z) < PATH && walks(a, b) ? Math.hypot(a.x - b.x, a.z - b.z) : 1e9))),
    hop = nodes.map((_, i) => nodes.map((_, j) => (dist[i][j] < 1e9 ? j : -1)));
  const leaps = new Map();
  for (const p of pads) {
    const far = (n) => Math.hypot(n.x - p.x, n.z - p.z);
    const a = nodes.findIndex((n) => far(n) < 0.4);
    let b = -1;
    nodes.forEach((n, i) => n.y > 2 && far(n) < 5.5 && (b < 0 || far(n) < far(nodes[b])) && (b = i));
    leaps.set(a, b);
    dist[a][b] = 6;
    hop[a][b] = b;
  }
  for (let k = 0; k < N; k++)
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++)
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
          hop[i][j] = hop[i][k];
        }
  // Only places that can be walked to, and away from again.
  const base = nodes.findIndex((n) => Math.hypot(n.x - 18.6, n.z) < 2 && n.y < 0.1);
  const open = nodes.map((_, i) => dist[base][i] < 1e9 && dist[i][base] < 1e9),
    spots = nodes.map((_, i) => i).filter((i) => open[i]);
  const closest = (x, y, z) => {
    let best = 0,
      far = 1e9;
    nodes.forEach((n, i) => {
      if (!open[i]) return;
      const d = Math.hypot(n.x - x, n.z - z) + Math.abs(n.y - y) * 4;
      if (d < far) [far, best] = [d, i];
    });
    return best;
  };

  // ---- blasters ----------------------------------------------------------
  const guns = {
    blaster: { name: "Bubble Blaster", clip: 22, gap: 0.13, dmg: 13, speed: 38, wild: 0.016, load: 1.15 },
    soaker: { name: "Super Soaker", clip: 12, gap: 0.62, dmg: 13, speed: 32, wild: 0.085, shots: 8, load: 0, once: 12 },
    foam: { name: "Foam Machine", clip: 90, gap: 0.062, dmg: 9, speed: 40, wild: 0.034, load: 0, once: 90 },
    duck: { name: "Duck Launcher", clip: 5, gap: 0.8, dmg: 96, speed: 24, wild: 0.004, load: 0, once: 5, blast: 3.6 },
    straw: { name: "Long Straw", clip: 6, gap: 0.85, dmg: 100, speed: 95, wild: 0.0005, load: 0, once: 6 },
    balls: { name: "Bouncy Balls", clip: 18, gap: 0.22, dmg: 34, speed: 27, wild: 0.02, load: 0, once: 18, bounces: 3 },
    confetti: { name: "Confetti Cannon", clip: 10, gap: 0.64, dmg: 12, speed: 30, wild: 0.11, shots: 10, load: 0, once: 10, party: true, push: 6.5 },
    rainbow: { name: "Rainbow Beam", clip: 55, gap: 0.068, dmg: 11, speed: 56, wild: 0.008, load: 0, once: 55, rainbow: true },
  };
  const toys = Object.keys(guns).slice(1);
  const covers3 = ["#ff5ca8", "#7be05a", "#ffe14d"];
  const rainbowColors = ["#ff5c8a", "#ff8a3d", "#ffe14d", "#5fe08a", "#2fb4ff", "#a457f0"];
  function gun(parent, kind, tone) {
    const g = S.group(parent);
    const s = (...a) => S.shape(g, ...a);
    if (kind === "soaker") {
      S.slab(g, "#ffd23d", 0, 0, 0, 0.3, 0.32, 1, 0.09);
      s("tube", "#17b36b", 0, 0.22, 0.12, 0.24, 0.6, 0.24, Math.PI / 2);
      s("ring", "#ffffff", 0, 0.22, -0.18, 0.27, 0.27, 0.5);
      for (const x of [-0.08, 0.08]) s("tube", "#ff7a3d", x, 0.02, -0.68, 0.14, 0.5, 0.14, Math.PI / 2);
      S.slab(g, "#ff7a3d", 0, -0.18, -0.36, 0.2, 0.16, 0.36, 0.06);
    } else if (kind === "foam") {
      S.slab(g, "#8a5cff", 0, 0, 0.1, 0.4, 0.42, 0.8, 0.12);
      g.spin = S.group(g, 0, 0.02, -0.6);
      for (let i = 0; i < 6; i++) S.shape(g.spin, "tube", i % 2 ? "#fff" : "#ff8fb8", 0.13 * Math.cos(i * 1.047), 0.13 * Math.sin(i * 1.047), 0, 0.1, 0.72, 0.1, Math.PI / 2);
      s("ball", "#ff8fb8", 0, 0.36, 0.2, 0.44);
    } else if (kind === "duck") {
      s("tube", "#3a86d8", 0, 0, -0.1, 0.42, 1.2, 0.42, Math.PI / 2);
      s("ring", "#ffffff", 0, 0, -0.68, 0.58, 0.58, 0.8);
      s("ball", "#ffd92e", 0, 0.06, -0.66, 0.34);
      s("ball", "#ff9417", 0, 0.03, -0.86, 0.16, 0.07, 0.14);
      for (const x of [-1, 1]) s("ball", "#221527", x * 0.08, 0.13, -0.8, 0.05);
    } else if (kind === "straw") {
      S.slab(g, "#17b36b", 0, 0, 0.12, 0.22, 0.28, 0.7, 0.08);
      s("tube", "#ffffff", 0, 0.05, -0.66, 0.17, 1.3, 0.17, Math.PI / 2);
      for (let i = 0; i < 5; i++) s("tube", "#ff4f6d", 0, 0.05, -0.12 - i * 0.27, 0.18, 0.12, 0.18, Math.PI / 2);
      s("tube", "#2b2742", 0, 0.3, 0.06, 0.18, 0.5, 0.18, Math.PI / 2);
      s("ball", "#8ff2ff", 0, 0.3, -0.18, 0.17);
    } else if (kind === "balls") {
      S.slab(g, "#19b9d8", 0, 0, 0.06, 0.34, 0.32, 0.8, 0.12);
      s("tube", "#ffe14d", 0, 0.02, -0.5, 0.34, 0.44, 0.34, Math.PI / 2);
      for (let i = 0; i < 7; i++) s("ball", covers3[i % 3], ((i % 3) - 1) * 0.12, 0.28 + (i > 3 ? 0.13 : 0), 0.24 - (i % 4) * 0.13, 0.19);
    } else if (kind === "confetti") {
      s("cone", "#ff5ca8", 0, 0.04, -0.25, 0.56, 1.05, 0.56, -Math.PI / 2);
      s("ring", "#ffe14d", 0, 0.04, -0.76, 0.62, 0.62, 0.9);
      for (let i = 0; i < 5; i++) s("ball", rainbowColors[i], Math.cos(i * 1.25) * 0.18, 0.04 + Math.sin(i * 1.25) * 0.18, -0.78, 0.14);
    } else if (kind === "rainbow") {
      S.slab(g, "#ffffff", 0, 0, 0.06, 0.3, 0.32, 0.9, 0.11);
      for (let i = 0; i < 6; i++) s("tube", rainbowColors[i], 0, 0.04, -0.26 - i * 0.12, 0.24, 0.11, 0.24, Math.PI / 2);
      s("ball", S.mat("#ffe14d", { glow: 0.7 }), 0, 0.28, 0.04, 0.28);
    } else {
      S.slab(g, tone, 0, 0, 0, 0.26, 0.3, 0.86, 0.09);
      s("tube", "#ffffff", 0, 0.03, -0.56, 0.17, 0.42, 0.17, Math.PI / 2);
      s("ring", "#ffe14d", 0, 0.03, -0.78, 0.34, 0.34, 0.7);
      s("ball", S.mat("#bff3ff", { alpha: 0.6, rough: 0.08 }), 0, 0.27, 0.12, 0.3, 0.3, 0.36);
      s("ball", "#ffffff", 0.04, 0.25, 0.08, 0.1);
      s("ball", "#ffffff", -0.05, 0.32, 0.16, 0.07);
    }
    S.slab(g, "#2b2742", 0, -0.27, 0.26, 0.15, 0.34, 0.18, 0.05);
    const spin = g.spin;
    if (spin) g.remove(spin);
    S.fuse(g);
    if (spin) g.add(S.fuse(spin));
    return g;
  }
  const foamMat = S.keep(new THREE.MeshStandardMaterial({ roughness: 0.2, emissive: "#ffffff", emissiveIntensity: 0.28 }));
  const shotMesh = S.keep(new THREE.InstancedMesh(S.geo("ball"), foamMat, 260)),
    stain = S.keep(new THREE.InstancedMesh(S.geo("ball"), S.keep(new THREE.MeshStandardMaterial({ roughness: 0.5 })), 180));
  for (const m of [shotMesh, stain]) {
    m.frustumCulled = false;
    m.count = 0;
    m.setColorAt(0, new THREE.Color("#fff"));
    S.scene.add(m);
  }
  stain.receiveShadow = true;
  const dummy = new THREE.Object3D(),
    ink = new THREE.Color();
  let stains = 0;
  // Soap stays where it lands until newer soap needs the room.
  function smear(x, y, z, tone, size, nx, ny, nz) {
    const i = stains++ % 180;
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(nx ? 0.07 : size, ny ? 0.07 : size, nz ? 0.07 : size);
    dummy.updateMatrix();
    stain.setMatrixAt(i, dummy.matrix);
    stain.setColorAt(i, ink.set(tone).lerp(new THREE.Color("#fff"), 0.55));
    stain.count = Math.min(180, stains);
    stain.instanceMatrix.needsUpdate = stain.instanceColor.needsUpdate = true;
  }

  let started = false,
    over = 0,
    clock = 0;
  // ---- players -----------------------------------------------------------
  const humans = G.cast.filter((p) => !p.bot);
  const sides = [0, 0];
  if (crownMode) {
    G.cast.forEach((p, i) => {
      p.team = i;
      p.crew = teams[i];
    });
  } else {
    for (const p of [...humans, ...G.cast.filter((p) => p.bot)]) {
      p.team = vac || sides[0] <= sides[1] ? 0 : 1;
      sides[p.team]++;
      p.crew = teams[p.team];
    }
  }
  // Robot vacuums are kept apart from the cast, because they win no fish.
  const vacs = [];
  const foesOf = (team) => (!vac ? G.cast.filter((q) => q.team !== team) : team ? G.cast : vacs);
  const everyone = () => (vac ? [...G.cast, ...vacs] : G.cast);
  const homes = [[18.6, 4.2], [18.6, -3.8], [16.8, 6.4], [19.3, 7], [18.4, 0.6]];
  function born(p, first) {
    const mates = G.cast.filter((q) => q.team === p.team),
      turn = crownMode ? G.cast.indexOf(p) : mates.indexOf(p);
    const s = (vac || crownMode ? turn % 2 : p.team) ? 1 : -1;
    const foes = foesOf(p.team).filter((q) => !(q.out > 0));
    const rate = ([x, z]) => Math.min(30, ...foes.map((q) => Math.hypot(q.x - x * s, q.z - z * s))) + Math.random() * 3;
    const [x, z] = first ? homes[(vac || crownMode ? turn >> 1 : turn) % 5] : [...homes].sort((a, b) => rate(b) - rate(a))[0];
    Object.assign(p, {
      x: x * s, z: z * s, y: 0, vx: 0, vz: 0, vy: 0, yaw: Math.atan2(x * s - s * 9, z * s - Math.sign(z) * s * 5), pitch: 0, hp: 100, out: 0, safe: 2.1, kind: "blaster", ammo: guns.blaster.clip,
      cool: 0, load: 0, lock: null, ping: 0, calm: 0, eye: EYE, sawAt: clock, nudge: 0, turning: 0, foe: null, goal: -1, at: null, stuck: 0, air: false,
    });
    p.yarn = Math.max(p.yarn ?? 2, 1);
  }
  for (const p of G.cast) {
    p.x = p.z = 0;
    p.rig = S.critter(p, 1.04);
    const g = gun(p.rig.root, "blaster", p.crew.color);
    g.scale.setScalar(15);
    g.position.set(2.4, 14.4, -13);
    p.halo = S.shape(S.scene, "ring", S.mat(p.crew.color, { flat: true }), 0, 0.08, 0, 1.9, 1.9, 0.5, -Math.PI / 2);
    p.bubble = S.shape(S.scene, "ball", S.mat("#d6f6ff", { alpha: 0.34, rough: 0.08 }), 0, 0, 0, 3.5);
    p.bubble.visible = false;
    Object.assign(p, { streak: 0, best: 0, recoil: 0, bob: 0, hit: 0, hurt: 0, chain: 0, chainAt: -9, yarnAt: 0, note: "", noteAt: -9, pain: 0, painAt: 0, kills: 0 });
  }
  for (const p of G.cast) born(p, true);
  // Each person's window: a camera with paws and a blaster in front of it.
  const n = humans.length;
  const [cols, rows] = n < 2 ? [1, 1] : n < 3 ? [1, 2] : n < 5 ? [2, 2] : n < 7 ? [3, 2] : [4, 2];
  const views = humans.map((p, i) => {
    const camera = new THREE.PerspectiveCamera(60, 1, 0.06, 160);
    S.scene.add(camera);
    const hands = S.group(camera, 0.36, -0.4, -0.84);
    hands.scale.setScalar(0.62);
    const tone = Critter.palette(p.slot, p.look);
    p.guns = Object.fromEntries(Object.keys(guns).map((k) => [k, gun(hands, k, p.crew.color)]));
    const paws = S.group(hands);
    S.shape(paws, "ball", tone.fur, 0.16, -0.42, 0.55, 0.3, 0.3, 0.95, 0.35);
    S.shape(paws, "ball", tone.paw, 0.02, -0.24, 0.2, 0.27, 0.24, 0.3);
    S.shape(paws, "ball", tone.fur, -0.4, -0.44, 0.2, 0.28, 0.28, 1, 0.3, -0.62);
    S.shape(paws, "ball", tone.paw, -0.09, -0.21, -0.22, 0.26, 0.23, 0.3);
    for (const x of [-0.08, 0, 0.08]) S.shape(paws, "ball", "#ff9fb0", x - 0.09, -0.12, -0.31, 0.07, 0.05, 0.07);
    S.fuse(paws);
    hands.traverse((o) => (o.castShadow = false));
    hands.visible = false;
    return { p, camera, hands, rect: [(i % cols) / cols, Math.floor(i / cols) / rows, 1 / cols, 1 / rows] };
  });
  // An empty window becomes a match camera instead of a black square.
  const spare = [];
  for (let i = n; i < cols * rows; i++) {
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 160);
    S.scene.add(camera);
    spare.push({ camera, turn: i, rect: [(i % cols) / cols, Math.floor(i / cols) / rows, 1 / cols, 1 / rows] });
  }
  S.views = () => {
    if (!started || over) return null;
    for (const v of [...views, ...spare]) {
      const [, , w, h] = v.rect,
        aspect = (S.W * w) / (S.H * h);
      if (v.aspect !== aspect) {
        v.aspect = v.camera.aspect = aspect;
        v.camera.fov = clamp((Math.atan(Math.tan(0.86) / aspect) * 360) / Math.PI, 46, 76);
        v.camera.updateProjectionMatrix();
      }
    }
    return [...views, ...spare];
  };
  for (const v of views) {
    v.before = () => {
      v.p.rig.root.visible = v.p.out > 0;
      v.p.halo.visible = false;
      v.hands.visible = v.p.out <= 0;
    };
    v.after = () => {
      v.p.rig.root.visible = true;
      v.p.halo.visible = v.p.out <= 0;
      v.hands.visible = false;
    };
  }

  // ---- noise -------------------------------------------------------------
  const ears = (x, z, reach = 17) => humans.some((p) => Math.hypot(p.x - x, p.z - z) < reach);
  let quiet = 0;
  function pew(p) {
    if (clock < quiet || !ears(p.x, p.z, p.bot ? 15 : 99)) return;
    quiet = clock + 0.05;
    G.sfx.blast(p.kind);
  }
  const tell = (p, text, tone = "#ffe14d") => {
    if (p.bot) return;
    p.note = text;
    p.noteTone = tone;
    p.noteAt = clock;
  };
  const feed = [];

  // ---- shooting ----------------------------------------------------------
  const shots = [],
    yarns = [],
    ducks = [];
  const dirOf = (yaw, pitch) => [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
  function shoot(p) {
    const g = guns[p.kind];
    p.cool = g.gap;
    p.ammo--;
    p.recoil = Math.min(1, p.recoil + (g.shots || g.blast ? 1 : 0.32));
    p.ping = 1.3;
    p.safe = 0;
    pew(p);
    const wild = g.wild + (p.bot ? [0.075, 0.045, 0.024][G.level] : 0);
    const fwd = dirOf(p.yaw, p.pitch),
      right = [Math.cos(p.yaw), 0, -Math.sin(p.yaw)];
    const mx = p.x + fwd[0] * 0.95 + right[0] * 0.32,
      my = p.y + EYE - 0.32 + fwd[1] * 0.95,
      mz = p.z + fwd[2] * 0.95 + right[2] * 0.32;
    // Everything meets at the crosshair, however far the target is.
    const reach = p.lock ? Math.max(3, Math.hypot(p.lock.x - p.x, p.lock.z - p.z)) : 18;
    const tx = p.x + fwd[0] * reach - mx,
      ty = p.y + EYE + fwd[1] * reach - my,
      tz = p.z + fwd[2] * reach - mz;
    const d = Math.hypot(tx, ty, tz);
    for (let i = 0; i < (g.shots || 1); i++) {
      if (shots.length > 250) shots.shift();
      const w = () => (Math.random() + Math.random() - 1) * wild;
      const v = [tx / d + w(), ty / d + w() * 0.7, tz / d + w()];
      const shotTone = g.blast
        ? "#ffd92e"
        : g.rainbow
          ? rainbowColors[(p.ammo + Math.floor(clock * 12)) % rainbowColors.length]
          : g.party
            ? rainbowColors[(i + p.ammo) % rainbowColors.length]
            : g.bounces
              ? covers3[p.ammo % 3]
              : p.crew.color;
      shots.push({ p, g, x: mx, y: my, z: mz, vx: v[0] * g.speed, vy: v[1] * g.speed, vz: v[2] * g.speed, life: g.blast ? 2.4 : g.bounces ? 2.6 : 1.15, left: g.bounces || 0, size: g.blast ? 0.62 : g.bounces || p.kind === "straw" ? 0.42 : g.party ? 0.3 : 0.22 + Math.random() * 0.14, tone: shotTone });
    }
    S.burst(mx, my, mz, { n: 2, color: ["#fff", "#c9f5ff"], speed: 1.4, up: 1.2, size: 0.14, life: 0.35, gravity: 1 });
    if (p.ammo > 0) return;
    if (g.once) {
      p.kind = "blaster";
      p.ammo = guns.blaster.clip;
      p.load = 0.5;
    } else p.load = g.load;
  }
  function harm(q, amount, by) {
    if (q.out > 0 || q.safe > 0 || over || q.team === by.team || !started) return;
    if (by.bot && (!q.bot || by.vac)) amount *= [0.4, 0.62, 0.9][G.level];
    q.hp -= amount;
    q.calm = 0;
    q.hurt = 1;
    q.pain = Math.atan2(by.x - q.x, by.z - q.z);
    q.painAt = clock;
    by.hit = 1;
    if (!by.bot) G.sfx.tick();
    if (!q.bot && q.hp > 0 && clock > (q.buzzAt || 0)) {
      q.buzzAt = clock + 0.3;
      G.buzz(q, 40);
    }
    if (q.hp <= 0) bubbled(q, by);
  }
  const chains = ["", "", "Double bubble!", "Triple trouble!", "Absolute cinema!", "Purrfection!"];
  let opened = false;
  // Team Pops ends loudly: pops count double for the last 20 seconds, and a
  // draw goes to sudden death, where the next pop wins.
  let rush = false,
    sudden = false,
    golden = null;
  function ending() {
    if (mode !== "pops") return;
    if (golden) return G.done();
    if (!rush && G.left <= 20) {
      rush = true;
      for (const m of G.cast) tell(m, "🔥 BUBBLE RUSH! Pops count double", "#ffe14d");
      G.sfx.alert();
    }
    if (!sudden && G.left <= 0 && teams[0].pops === teams[1].pops) {
      sudden = true;
      G.extend(9);
      for (const m of G.cast) tell(m, "⚡ SUDDEN DEATH! Next pop wins", "#ff8d8d");
      G.sfx.alert();
    }
  }
  // Points, streaks and rewards for whoever popped something.
  function credit(by, q) {
    const poppedKing = crownMode && king === q;
    const worth = rush ? 2 : 1;
    G.score(by, q.boss ? 5 : poppedKing ? 3 : worth);
    by.crew.pops += worth;
    if (sudden) golden = by;
    by.streak++;
    by.kills++;
    by.chain = clock - by.chainAt < 4 ? by.chain + 1 : 1;
    by.chainAt = clock;
    if (by.chain > 2 && !by.bot) Hype.cook();
    const first = !opened && !vac,
      back = by.by === q;
    opened = true;
    if (back) by.by = null;
    tell(
      by,
      q.boss ? "👑 Boss popped! +5" : poppedKing ? "👑 King popped! +3" : by.chain > 1 ? chains[Math.min(5, by.chain)] : first ? "First pop!" : back ? "Payback!" : vac ? "Popped!" : "You bubbled " + q.name + "!",
      poppedKing ? "#ffe14d" : by.chain > 1 ? "#8ff2ff" : back ? "#ff9fd0" : "#ffe14d",
    );
    G.sfx.pop(Math.min(6, by.streak));
    G.buzz(by, 60);
    // Vacuums come in crowds, so they count for half.
    const run = vac ? by.streak / 2 : by.streak;
    if (run === 3) {
      by.crew.eyes = 9;
      for (const m of G.cast) if (m.team === by.team) tell(m, "👁️ Cat's eyes! You can see them all", "#9dff8a");
      G.sfx.power();
    } else if (run === 5 || (run > 5 && run % 4 === 0)) {
      for (const m of G.cast) tell(m, m.team === by.team ? "🦆 DUCK STRIKE!" : "🦆 Incoming ducks. Run!", m.team === by.team ? "#ffe14d" : "#ff8d8d");
      const foes = foesOf(by.team);
      for (let i = 0; i < 9; i++) {
        const f = foes[i % foes.length] || by;
        ducks.push({ by, x: clamp(f.x + (Math.random() - 0.5) * 7, -19, 19), z: clamp(f.z + (Math.random() - 0.5) * 7, -13, 13), y: 17 + i * 3.4, mesh: null });
      }
      G.sfx.alert();
    }
  }
  function bubbled(q, by) {
    if (q.vac) return scrap(q, by);
    dropSnack(q.x, q.y, q.z);
    if (crownMode && king === q) dropCrown(q.x, q.y, q.z);
    q.out = 2.9;
    q.hp = 0;
    q.by = by;
    q.lock = null;
    q.streak = 0;
    q.liftY = q.y;
    feed.unshift({ by, q, at: clock });
    feed.length = Math.min(feed.length, 4);
    S.burst(q.x, q.y + 1.4, q.z, { n: 26, color: ["#fff", by.crew.color, "#c9f5ff"], speed: 6, size: 0.3, up: 4, gravity: 5 });
    if (ears(q.x, q.z)) G.sfx.splat();
    G.buzz(q, 320);
    if (by.vac) lose();
    else credit(by, q);
  }

  // ---- robot vacuums -----------------------------------------------------
  const kinds = {
    plain: { hp: 44, speed: 4.3, size: 1, bite: 32, tone: "#3c4468", lid: "#58628f" },
    quick: { hp: 24, speed: 6.9, size: 0.74, bite: 22, tone: "#e8354a", lid: "#ff7a6b" },
    boss: { hp: 300 + G.cast.length * 60, speed: 3.5, size: 2.2, bite: 64, tone: "#7a3fd0", lid: "#a877f2" },
  };
  // One model of each, copied for every vacuum that rolls in.
  const models = vac && Object.fromEntries(Object.entries(kinds).map(([k, v]) => {
    const g = S.group(S.scene);
    S.shape(g, "disc", v.tone, 0, 0.42, 0, 2.3, 0.6, 2.3);
    S.shape(g, "disc", v.lid, 0, 0.75, 0, 1.7, 0.16, 1.7);
    S.shape(g, "dome", S.mat("#ff3046", { glow: 0.8 }), 0, 0.82, 0, 0.7, 0.6, 0.7);
    for (const s of [-1, 1]) {
      S.shape(g, "ball", "#ffffff", s * 0.42, 0.62, 1.02, 0.56, 0.5, 0.3);
      S.shape(g, "ball", "#221527", s * 0.38, 0.6, 1.16, 0.26);
      S.slab(g, "#221527", s * 0.44, 0.98, 1.06, 0.62, 0.13, 0.14, 0.04, 0, 0, s * 0.42);
    }
    if (k === "boss") for (let i = 0; i < 5; i++) S.shape(g, "cone", "#ffd23d", Math.cos(i * 1.257) * 0.42, 1.2, Math.sin(i * 1.257) * 0.42, 0.34, 0.6, 0.34);
    S.fuse(g);
    g.visible = false;
    return [k, g];
  }));
  let wave = 0,
    rest = 1.5,
    lives = 9,
    popped = 0,
    lost = false;
  const queue = [];
  function lose() {
    lives--;
    for (const m of humans) if (lives > 0 && lives < 4) tell(m, lives === 1 ? "Last life!" : lives + " lives left", "#ff8d8d");
    if (lives > 0 || lost) return;
    lost = true;
    G.done();
  }
  function scrap(v, by) {
    v.out = 1;
    popped++;
    vacs.splice(vacs.indexOf(v), 1);
    S.scene.remove(v.mesh);
    dropSnack(v.x, v.y, v.z);
    S.burst(v.x, v.y + 0.7, v.z, { n: v.boss ? 70 : 20, color: ["#fff", v.tone, "#ffe14d"], speed: v.boss ? 10 : 6, size: 0.3, up: 5, gravity: 8 });
    if (ears(v.x, v.z)) v.boss ? G.sfx.boom() : G.sfx.splat();
    if (v.boss) lives = Math.min(9, lives + 1);
    credit(by, v);
  }
  function rollIn(kind) {
    const k = kinds[kind];
    // They come in on the floor, away from everybody.
    const far = (i) => Math.min(...G.cast.map((p) => Math.hypot(p.x - nodes[i].x, p.z - nodes[i].z)), 14) + Math.random() * 6;
    const at = spots.filter((i) => nodes[i].y < 0.1).map((i) => [far(i), i]).sort((a, b) => b[0] - a[0])[0][1];
    const mesh = models[kind].clone();
    mesh.visible = true;
    S.scene.add(mesh);
    const { x, z } = nodes[at];
    // Every wave is a little tougher and a little quicker.
    const grit = 1 + wave * 0.09;
    vacs.push({ ...k, speed: k.speed * Math.min(1.45, 1 + wave * 0.025), vac: true, bot: true, boss: kind === "boss", team: 1, crew: teams[1], name: "a vacuum", mesh, x, z, y: 0, vx: 0, vz: 0, hp: k.hp * grit, max: k.hp * grit, out: 0, safe: 0, streak: 0, ping: 9, wide: 1.1 * k.size, tall: 1.5 * k.size, aim: 0.7 * k.size, at, goal: at, look: 0, cool: 1, back: 0, hurt: 0, born: clock, yaw: 0 });
    S.burst(x, 0.5, z, { n: 14, color: ["#cfcae0", "#fff"], speed: 4, size: 0.4, up: 2 });
  }
  function waves(dt) {
    if (!queue.length && !vacs.length && (rest -= dt) <= 0) {
      wave++;
      rest = 2.4;
      const n = Math.min(20, Math.round((4 + wave * 2) * (0.5 + G.cast.length * 0.12)));
      for (let i = 0; i < n; i++) queue.push(wave > 1 && i % 3 === 2 ? "quick" : "plain");
      if (wave % 3 === 0) queue.unshift("boss");
      queue.wait = 0;
      for (const m of humans) tell(m, wave % 3 ? "Wave " + wave : "Wave " + wave + ". Big one!", "#ffb45e");
      G.sfx.alert();
    }
    if (queue.length && (queue.wait -= dt) <= 0) {
      rollIn(queue.shift());
      queue.wait = 0.4;
    }
    for (const v of vacs) roll(v, dt);
  }
  function roll(v, dt) {
    v.cool -= dt;
    v.look -= dt;
    v.back = Math.max(0, v.back - dt);
    v.hurt = Math.max(0, v.hurt - dt * 4);
    if (v.look <= 0) {
      v.look = 0.35 + Math.random() * 0.2;
      const q = G.cast.filter((q) => q.out <= 0).map((q) => [Math.hypot(q.x - v.x, q.z - v.z) + Math.abs(q.y - v.y) * 2, q]).sort((a, b) => a[0] - b[0])[0];
      v.prey = q && q[1];
      if (v.prey) v.goal = closest(v.prey.x, v.prey.y, v.prey.z);
      v.near = q && q[0] < 7 && walks(v, v.prey);
    }
    const q = v.prey;
    let to = v.near && q && q.out <= 0 ? q : nodes[v.at];
    if (v.jump) {
      // Boing: the same cushions work for them.
      const j = v.jump;
      j.t += dt / 0.9;
      const f = Math.min(1, j.t);
      v.x = j.x + (j.to.x - j.x) * f;
      v.z = j.z + (j.to.z - j.z) * f;
      v.y = j.y + (j.to.y - j.y) * f + Math.sin(f * Math.PI) * 2.2;
      if (f === 1) v.jump = null;
      to = j.to;
    } else {
      const next = hop[v.at][v.goal],
        left = Math.hypot(to.x - v.x, to.z - v.z);
      // In a crowd it is enough to get near the corner and see round it.
      if (to !== q && (left < 0.4 || (left < 2 && next >= 0 && leaps.get(v.at) !== next && walks(v, nodes[next])))) {
        if (next >= 0 && next !== v.at) {
          if (leaps.get(v.at) === next) v.jump = { t: 0, x: v.x, y: v.y, z: v.z, to: nodes[next] };
          v.at = next;
        }
        to = nodes[v.at];
      }
      const d = Math.hypot(to.x - v.x, to.z - v.z) || 1,
        push = (v.back > 0 ? -0.7 : d < (to === q ? v.wide + 0.3 : 0.1) ? 0 : 1) * v.speed * [0.8, 1, 1.15][G.level];
      v.vx += (((to.x - v.x) / d) * push - v.vx) * Math.min(1, dt * 7);
      v.vz += (((to.z - v.z) / d) * push - v.vz) * Math.min(1, dt * 7);
      if (!bumped(v.x + v.vx * dt, v.z, v.y, 0.5)) v.x += v.vx * dt;
      else v.vx = 0;
      if (!bumped(v.x, v.z + v.vz * dt, v.y, 0.5)) v.z += v.vz * dt;
      else v.vz = 0;
      if (to === q) v.at = closest(v.x, v.y, v.z);
      for (const o of vacs) {
        const dx = v.x - o.x,
          dz = v.z - o.z,
          m = Math.hypot(dx, dz) || 0.01,
          gap = (v.wide + o.wide) * 0.9;
        if (o === v || m >= gap || Math.abs(o.y - v.y) > 1) continue;
        const nx = v.x + (dx / m) * (gap - m) * 0.2,
          nz = v.z + (dz / m) * (gap - m) * 0.2;
        if (!bumped(nx, nz, v.y, 0.5)) [v.x, v.z] = [nx, nz];
      }
      ease(v, dt, 0.5);
      v.still = push > 0 && Math.hypot(v.vx, v.vz) < 1.2 ? (v.still || 0) + dt : 0;
      if (v.still > 0.8) {
        const free = spots.filter((i) => Math.hypot(nodes[i].x - v.x, nodes[i].z - v.z) < 7 && walks(v, nodes[i]));
        if (free.length) v.at = free[Math.floor(Math.random() * free.length)];
        v.still = 0;
        v.near = false;
        v.look = 1;
      }
      const g = ground(v.x, v.z, v.y);
      v.y += (g - v.y) * Math.min(1, dt * 12);
    }
    if (q && q.out <= 0 && v.cool <= 0 && Math.abs(q.y - v.y) < 1.8 && Math.hypot(q.x - v.x, q.z - v.z) < v.wide + 0.85) {
      v.cool = 1;
      v.back = 0.4;
      const d = Math.hypot(q.x - v.x, q.z - v.z) || 1;
      q.vx += ((q.x - v.x) / d) * 8;
      q.vz += ((q.z - v.z) / d) * 8;
      harm(q, v.bite, v);
      if (ears(v.x, v.z, 10)) G.sfx.whirr();
    }
    const face = q && to === q ? q : to;
    v.yaw += wrap(Math.atan2(face.x - v.x, face.z - v.z) - v.yaw) * Math.min(1, dt * 8);
    const grow = Math.min(1, (clock - v.born) * 3) * v.size;
    v.mesh.position.set(v.x, v.y + Math.abs(Math.sin(clock * 9 + v.born)) * 0.05, v.z);
    v.mesh.rotation.y = v.yaw;
    v.mesh.scale.set(grow * (1 + v.hurt * 0.14), grow * (1 - v.hurt * 0.2), grow * (1 + v.hurt * 0.14));
  }

  // ---- floating fish snacks (heal +45 HP & +1 yarn) ----------------------
  const snacks = [];
  const snackModel = S.group(S.scene);
  S.shape(snackModel, "ball", "#ffd23d", 0, 0, 0, 0.95, 0.56, 0.42);
  S.shape(snackModel, "cone", "#ff9a3d", -0.58, 0, 0, 0.46, 0.5, 0.3, 0, 0, -Math.PI / 2);
  S.shape(snackModel, "ball", "#221527", 0.25, 0.08, 0.16, 0.12);
  S.shape(snackModel, "ball", "#221527", 0.25, 0.08, -0.16, 0.12);
  S.fuse(snackModel);
  snackModel.visible = false;
  function dropSnack(x, y, z) {
    if (snacks.length >= 10) S.scene.remove(snacks.shift().mesh);
    const mesh = snackModel.clone();
    mesh.visible = true;
    S.scene.add(mesh);
    const gy = ground(x, z, y + 1);
    snacks.push({ x, y: gy, z, mesh, life: 11 });
  }
  function eatSnacks(dt, t) {
    for (let i = snacks.length - 1; i >= 0; i--) {
      const s = snacks[i];
      s.life -= dt;
      if (s.life <= 0) {
        S.scene.remove(s.mesh);
        snacks.splice(i, 1);
        continue;
      }
      s.mesh.position.set(s.x, s.y + 0.72 + Math.sin(t * 4.5 + s.x) * 0.18, s.z);
      s.mesh.rotation.y += dt * 3;
      const p = G.cast.find((p) => p.out <= 0 && (p.hp < 98 || p.yarn < 2) && Math.abs(p.y - s.y) < 1.4 && Math.hypot(p.x - s.x, p.z - s.z) < 1.45);
      if (!p) continue;
      p.hp = Math.min(100, p.hp + 45);
      p.yarn = Math.min(2, p.yarn + 1);
      tell(p, "🐟 Snack! +45 HP", "#9dff8a");
      S.burst(s.x, s.y + 0.8, s.z, { n: 14, color: ["#ffd23d", "#9dff8a", "#fff"], speed: 4, size: 0.2, up: 3 });
      if (!p.bot) G.sfx.power();
      S.scene.remove(s.mesh);
      snacks.splice(i, 1);
    }
  }

  // ---- Bubble Crown mode (everyone chases the golden king!) --------------
  let king = null,
    crownDrop = null,
    crownTick = 0;
  const crownObj = crownMode && S.group(S.scene);
  if (crownObj) {
    const cg = S.group(crownObj);
    S.shape(cg, "tube", "#ffd23d", 0, 0.26, 0, 1.35, 0.52, 1.35);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257;
      S.shape(cg, "cone", "#ffe14d", Math.cos(a) * 0.56, 0.76, Math.sin(a) * 0.56, 0.42, 0.68, 0.42);
      S.shape(cg, "ball", i % 2 ? "#ff5c8a" : "#2fb4ff", Math.cos(a) * 0.68, 0.34, Math.sin(a) * 0.68, 0.18);
    }
    S.fuse(cg);
    crownObj.beam = S.shape(crownObj, "tube", S.keep(new THREE.MeshBasicMaterial({ color: "#ffe14d", transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })), 0, 5.5, 0, 1.8, 11, 1.8);
    crownObj.beam.castShadow = crownObj.beam.receiveShadow = false;
    // Start it on a spot people can walk to, not on top of the furniture.
    const [cx, cz] = plan.hills[0] || [0, 0],
      n = nodes[closest(cx, 0, cz)];
    crownDrop = { x: n.x, y: n.y, z: n.z };
  }
  function dropCrown(x, y, z) {
    king = null;
    crownTick = 0;
    crownDrop = { x: clamp(x, -HX + 1.5, HX - 1.5), y: ground(x, z, y + 1), z: clamp(z, -HZ + 1.5, HZ - 1.5) };
    S.burst(crownDrop.x, crownDrop.y + 1.2, crownDrop.z, { n: 24, color: ["#ffe14d", "#fff", "#ff9a3d"], speed: 6, size: 0.28, up: 4 });
  }
  function runCrown(dt, t) {
    if (!crownObj) return;
    if (king && king.out <= 0) {
      crownObj.position.set(king.x, king.y + 2.85 + Math.sin(t * 6) * 0.12, king.z);
      crownObj.rotation.y += dt * 2.6;
      crownObj.beam.visible = false;
      crownTick += dt;
      if (crownTick >= 1) {
        crownTick -= 1;
        G.score(king, 1);
      }
      return;
    }
    if (!crownDrop) dropCrown(0, 6, 0);
    crownObj.beam.visible = true;
    crownObj.position.set(crownDrop.x, crownDrop.y + 0.9 + Math.sin(t * 4) * 0.2, crownDrop.z);
    crownObj.rotation.y += dt * 2.4;
    const picker = G.cast.find((p) => p.out <= 0 && Math.abs(p.y - crownDrop.y) < 1.5 && Math.hypot(p.x - crownDrop.x, p.z - crownDrop.z) < 1.55);
    if (!picker) return;
    king = picker;
    crownDrop = null;
    crownTick = 0;
    for (const m of G.cast) tell(m, m === king ? "👑 YOU ARE THE KING!" : "👑 " + king.name + " grabbed the crown!", "#ffe14d");
    S.burst(king.x, king.y + 2.5, king.z, { n: 26, color: ["#ffe14d", "#fff", king.color], speed: 6, size: 0.26, up: 4 });
    G.sfx.power();
    G.buzz(king, 90);
  }

  // ---- the hill ----------------------------------------------------------
  const HILL = 3.5;
  let hillAt = 0,
    hillFor = 26,
    holder = null;
  const flag = hill && S.group(S.scene);
  if (flag) {
    flag.ring = S.shape(flag, "ring", S.mat("#ffffff", { flat: true }), 0, 0.1, 0, HILL * 2.3, HILL * 2.3, 1.2, -Math.PI / 2);
    flag.beam = S.shape(flag, "tube", S.keep(new THREE.MeshBasicMaterial({ color: "#9dff8a", transparent: true, opacity: 0.17, depthWrite: false, side: THREE.DoubleSide })), 0, 6, 0, HILL * 2, 12, HILL * 2);
    flag.ring.material = S.keep(new THREE.MeshBasicMaterial({ color: "#9dff8a" }));
    for (const m of [flag.ring, flag.beam]) m.castShadow = m.receiveShadow = false;
    plant();
  }
  function plant() {
    const [x, z] = plan.hills[hillAt];
    Object.assign(flag, { x, z, y: ground(x + 2.4, z, 5) });
    flag.position.set(x, flag.y, z);
    flag.inside = spots.filter((i) => Math.hypot(nodes[i].x - x, nodes[i].z - z) < HILL - 0.5);
  }
  const onHill = (p) => p.out <= 0 && Math.hypot(p.x - flag.x, p.z - flag.z) < HILL;
  function holdHill(dt) {
    if ((hillFor -= dt) <= 0) {
      hillFor = 24;
      hillAt = (hillAt + 1) % plan.hills.length;
      plant();
      for (const p of G.cast) {
        p.goal = -1;
        tell(p, "🌿 The catnip moved!", "#9dff8a");
      }
      G.sfx.alert();
    }
    const here = G.cast.filter(onHill),
      both = here.some((p) => p.team) && here.some((p) => !p.team);
    const was = holder;
    holder = here.length && !both ? here[0].crew : null;
    flag.busy = both;
    if (holder && holder !== was) for (const p of here) tell(p, "The hill is yours!", holder.color);
    if (holder) {
      holder.held += dt;
      for (const p of here) {
        p.hold = (p.hold || 0) + dt;
        if (p.hold < 2) continue;
        p.hold -= 2;
        G.score(p, 1);
      }
    }
    const tone = both ? "#ffffff" : holder ? holder.color : "#9dff8a";
    flag.ring.material.color.set(tone);
    flag.beam.material.color.set(tone);
    flag.beam.material.opacity = both ? 0.12 + Math.sin(clock * 14) * 0.06 : 0.17;
  }

  function blast(x, y, z, reach, amount, by, tones) {
    S.burst(x, y + 0.3, z, { n: 44, color: tones, speed: 9, size: 0.4, up: 6, gravity: 8, life: 0.9 });
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05,
        r = Math.random() * reach * 0.6;
      const gy = ground(x + Math.cos(a) * r, z + Math.sin(a) * r, y + 0.4);
      if (y - gy < 1.6) smear(x + Math.cos(a) * r, gy + 0.02, z + Math.sin(a) * r, tones[i % tones.length], 0.7 + Math.random() * 0.8, 0, 1, 0);
    }
    if (ears(x, z, 26)) G.sfx.boom();
    for (const v of views) {
      const d = Math.hypot(v.p.x - x, v.p.z - z);
      if (d < 11) v.shake = Math.max(v.shake || 0, 1 - d / 11);
    }
    for (const q of everyone()) {
      const d = Math.hypot(q.x - x, q.y + 1.2 - y, q.z - z);
      if (d > reach + 0.6 || !clear(x, y + 0.5, z, q.x, q.y + 1.5, q.z)) continue;
      q.vx += ((q.x - x) / (d || 1)) * 7;
      q.vz += ((q.z - z) / (d || 1)) * 7;
      harm(q, amount * (1 - 0.6 * Math.max(0, d - 1) / reach), by);
    }
  }
  function lob(p) {
    p.yarn--;
    p.ping = 1.3;
    p.safe = 0;
    const d = dirOf(p.yaw, Math.max(-0.1, p.pitch)),
      far = p.lock ? clamp(Math.hypot(p.lock.x - p.x, p.lock.z - p.z) / 13, 0.45, 1.25) : 1;
    const mesh = S.group(S.scene);
    S.shape(mesh, "ball", p.crew.color, 0, 0, 0, 0.8);
    for (let i = 0; i < 4; i++) S.shape(mesh, "ring", "#ffffff", 0, 0, 0, 0.9, 0.9, 0.5, i, i * 1.3);
    S.fuse(mesh);
    yarns.push({ p, mesh, x: p.x + d[0], y: p.y + 2, z: p.z + d[2], vx: d[0] * 15 * far + p.vx * 0.4, vy: 5.4 + d[1] * 8, vz: d[2] * 15 * far + p.vz * 0.4, fuse: 1.35 });
    G.sfx.throw();
  }
  function flyShots(dt) {
    for (let i = shots.length - 1; i >= 0; i--) {
      const b = shots[i];
      const targets = foesOf(b.p.team);
      b.life -= dt;
      if (b.g.blast || b.g.bounces) b.vy -= (b.g.blast ? 5 : 9) * dt;
      const steps = Math.ceil((Math.hypot(b.vx, b.vy, b.vz) * dt) / 0.45);
      let gone = b.life <= 0;
      for (let k = 0; k < steps && !gone; k++) {
        const ox = b.x,
          oy = b.y,
          oz = b.z,
          h = dt / steps;
        b.x += b.vx * h;
        b.y += b.vy * h;
        b.z += b.vz * h;
        const padHit = b.p.bot ? 0 : 0.16;
        const q = targets.find((q) => q.out <= 0 && b.y > q.y - 0.15 && b.y < q.y + (q.tall || 2.8) && Math.hypot(q.x - b.x, q.z - b.z) < (q.wide || 0.78) + padHit + b.size * 0.5);
        const s = !q && inside(b.x, b.y, b.z);
        const wall = Math.abs(b.x) > HX - 0.1 || Math.abs(b.z) > HZ - 0.1 || b.y < 0.02 || b.y > 13;
        if (!q && !s && !wall) continue;
        const nx = s ? ox < s.x0 || ox > s.x1 : Math.abs(b.x) > HX - 0.1,
          nz = !nx && (s ? oz < s.z0 || oz > s.z1 : Math.abs(b.z) > HZ - 0.1);
        if (!q && b.left-- > 0) {
          if (nx) b.vx *= -0.9;
          else if (nz) b.vz *= -0.9;
          else b.vy = s && oy < s.y0 ? -Math.abs(b.vy) : Math.max(4.5, Math.abs(b.vy) * 0.8);
          [b.x, b.y, b.z] = [ox, Math.max(0.05, oy), oz];
          continue;
        }
        gone = true;
        if (b.g.blast) blast(ox, Math.max(0.1, oy), oz, b.g.blast, b.g.dmg, b.p, ["#ffd92e", "#fff", "#ff9417"]);
        else if (q) {
          if (b.g.push) {
            const pd = Math.hypot(b.vx, b.vz) || 1;
            q.vx += (b.vx / pd) * b.g.push;
            q.vz += (b.vz / pd) * b.g.push;
          }
          if (q.safe > 0) S.burst(b.x, b.y, b.z, { n: 3, color: "#8ff2ff", speed: 2, size: 0.16 });
          else S.burst(b.x, b.y, b.z, { n: 5, color: ["#fff", b.tone], speed: 3, size: 0.2, up: 2 });
          harm(q, b.g.dmg, b.p);
        } else {
          S.burst(ox, oy, oz, { n: 3, color: ["#fff", b.tone], speed: 2, size: 0.15, up: 1.6, life: 0.5 });
          smear(nx && s ? (ox < s.x0 ? s.x0 : s.x1) : b.x, nx || nz ? oy : s ? (oy > s.y1 ? s.y1 : s.y0) : 0.04, nz && s ? (oz < s.z0 ? s.z0 : s.z1) : b.z, b.tone, 0.3 + Math.random() * 0.35, nx, !nx && !nz, nz);
        }
      }
      if (gone) shots.splice(i, 1);
    }
    shots.forEach((b, i) => {
      dummy.position.set(b.x, b.y, b.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(b.size * (1 + Math.sin(clock * 40 + i) * 0.12));
      dummy.updateMatrix();
      shotMesh.setMatrixAt(i, dummy.matrix);
      shotMesh.setColorAt(i, ink.set(b.tone).lerp(new THREE.Color("#fff"), 0.3));
    });
    shotMesh.count = shots.length;
    shotMesh.instanceMatrix.needsUpdate = true;
    if (shotMesh.instanceColor) shotMesh.instanceColor.needsUpdate = true;
  }
  function flyYarn(dt) {
    for (const y of [...yarns]) {
      y.fuse -= dt;
      y.vy -= (GRAVITY * 0.65) * dt;
      const nx = y.x + y.vx * dt,
        nz = y.z + y.vz * dt,
        ny = y.y + y.vy * dt;
      if (inside(nx, y.y, y.z) || Math.abs(nx) > HX - 0.5) y.vx *= -0.5;
      else y.x = nx;
      if (inside(y.x, y.y, nz) || Math.abs(nz) > HZ - 0.5) y.vz *= -0.5;
      else y.z = nz;
      if (ny < 0.4 || inside(y.x, ny - 0.35, y.z)) {
        if (y.vy < -3) G.sfx.land();
        y.vy = Math.abs(y.vy) * 0.42;
        y.vx *= 0.75;
        y.vz *= 0.75;
      } else y.y = ny;
      y.mesh.position.set(y.x, y.y, y.z);
      y.mesh.rotation.x += dt * 9;
      const close = foesOf(y.p.team).some((q) => q.out <= 0 && Math.hypot(q.x - y.x, q.y + 1.2 - y.y, q.z - y.z) < 1.3);
      if (y.fuse > 0 && !close) continue;
      S.scene.remove(y.mesh);
      yarns.splice(yarns.indexOf(y), 1);
      blast(y.x, y.y, y.z, 4.4, 108, y.p, [y.p.crew.color, "#fff", "#ffe14d"]);
    }
  }
  function duckMesh() {
    const g = S.group(S.scene);
    S.shape(g, "ball", "#ffd92e", 0, 0.9, 0.1, 2.2, 1.7, 2.6);
    S.shape(g, "ball", "#ffd92e", 0, 2.1, -0.7, 1.4);
    S.shape(g, "ball", "#ff9417", 0, 2, -1.5, 0.8, 0.28, 0.8);
    for (const x of [-1, 1]) S.shape(g, "ball", "#221527", x * 0.36, 2.35, -1.24, 0.22);
    return S.fuse(g);
  }
  function flyDucks(dt) {
    for (const d of [...ducks]) {
      d.y -= 13 * dt;
      if (!d.mesh && d.y < 22) {
        d.mesh = duckMesh();
        d.floor = ground(d.x, d.z, 9);
        d.mark = S.shape(S.scene, "ring", S.mat("#ff3d3d", { flat: true }), d.x, d.floor + 0.1, d.z, 4, 4, 0.6, -Math.PI / 2);
      }
      if (!d.mesh) continue;
      d.mesh.position.set(d.x, d.y, d.z);
      d.mesh.rotation.y += dt * 4;
      d.mark.scale.setScalar(3 + Math.sin(clock * 14) * 0.7);
      if (d.y > d.floor) continue;
      S.scene.remove(d.mesh, d.mark);
      ducks.splice(ducks.indexOf(d), 1);
      blast(d.x, d.floor + 0.2, d.z, 3.9, 120, d.by, ["#ffd92e", "#fff", "#ff9417"]);
      if (ears(d.x, d.z)) G.sfx.quack();
    }
  }
  // Presents hold bigger toys. They sit where people like to argue.
  const deal = Math.floor(Math.random() * toys.length);
  const gifts = plan.gifts.map(([x, z], i) => {
    const y = ground(x, z, 9);
    const mesh = S.fuse(Props.gift(S, S.scene, x, 0, z, 1.1, 0.95, 1.1, Props.wraps[i]));
    return { x, y, z, mesh, wait: 3 + i * 2.5, kind: toys[(i + deal) % toys.length] };
  });
  function openGifts(dt, t) {
    for (const g of gifts) {
      g.wait -= dt;
      g.mesh.visible = g.wait <= 0;
      if (!g.mesh.visible) continue;
      g.mesh.position.y = g.y + 0.95 + Math.sin(t * 2.4 + g.x) * 0.16;
      g.mesh.rotation.y += dt * 1.6;
      const p = G.cast.find((p) => p.out <= 0 && Math.abs(p.y - g.y) < 1.2 && Math.hypot(p.x - g.x, p.z - g.z) < 1.35);
      if (!p) continue;
      p.kind = g.kind;
      p.ammo = guns[g.kind].once;
      p.load = p.cool = 0.25;
      tell(p, guns[g.kind].name + "!", "#fff");
      S.burst(g.x, g.y + 1, g.z, { n: 18, color: Props.wraps, speed: 4, size: 0.22, flat: 0.4 });
      if (!p.bot) G.sfx.power();
      G.buzz(p, 90);
      g.wait = 13 + Math.random() * 5;
      g.kind = toys[Math.floor(Math.random() * toys.length)];
    }
  }

  // ---- one step ----------------------------------------------------------
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  // Where to point so the bubble meets a moving target.
  function lead(p, q) {
    const d = Math.hypot(q.x - p.x, q.z - p.z) || 0.1,
      time = d / guns[p.kind].speed;
    const dx = q.x + q.vx * time * 0.85 - p.x,
      dz = q.z + q.vz * time * 0.85 - p.z;
    return { d, yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(q.y + (q.aim ?? 1.35) - (p.y + EYE), d) };
  }
  function pickTarget(p, cone) {
    let best = null,
      low = cone;
    for (const q of foesOf(p.team)) {
      if (q.out > 0) continue;
      const a = lead(p, q);
      if (a.d > 27) continue;
      const off = Math.abs(wrap(a.yaw - p.yaw)) + a.d * 0.004 - (q === p.lock ? 0.2 : 0);
      if (off < low && sees(p, q)) {
        low = off;
        best = q;
      }
    }
    return best;
  }
  function steer(p, dt) {
    // People: the four arrows move, aiming is separate. Holding FIRE near
    // someone pulls the aim onto them, but never against a moving thumb.
    const x = p.pad.x,
      y = p.pad.y,
      held = p.pad.a,
      busy = clock < p.lookedAt + 0.25;
    // Looking glides to where the thumb asked, which hides a choppy link.
    const glide = 1 - Math.exp(-dt * 26);
    p.yaw += (p.turning || 0) * glide;
    p.turning = (p.turning || 0) * (1 - glide);
    p.soft = pickTarget(p, held ? 0.6 : 0.4);
    p.lock = held ? p.soft : null;
    const q = p.soft;
    if (p.lock) {
      const e = wrap(lead(p, p.lock).yaw - p.yaw),
        rate = (3.0 + Math.abs(e) * 5.6) * dt * (busy ? 0.25 : 1);
      p.yaw += clamp(e, -rate, rate);
    } else if (!busy) {
      // Walking into something turns you towards the open side of it.
      if (y < -0.3 && (p.speed || 0) < 3.4) {
        const room = (turn) => {
          const a = p.yaw + turn;
          for (let r = 1; r < 7; r += 0.5) if (bumped(p.x - Math.sin(a) * r, p.z - Math.cos(a) * r, p.y)) return r;
          return 7;
        };
        const l = room(0.7) + room(1.4),
          r = room(-0.7) + room(-1.4);
        if (room(0) < 2.2) p.nudge ||= l > r ? 1 : -1;
        else p.nudge = 0;
        p.yaw += (p.nudge || 0) * 2.7 * dt;
      } else p.nudge = 0;
    }
    if (q) p.sawAt = clock;
    if (q || y) p.tilt = (p.tilt || 0) * Math.exp(-dt * (q ? 6 : 0.7));
    const want = q ? lead(p, q).pitch : p.tilt || 0;
    p.pitch += (want - p.pitch) * (1 - Math.exp(-dt * (p.lock ? 13 : 4)));
    const f = [-Math.sin(p.yaw), -Math.cos(p.yaw)],
      r = [Math.cos(p.yaw), -Math.sin(p.yaw)];
    const go = -y * (y > 0 ? 0.75 : 1);
    return { mx: f[0] * go + r[0] * x, mz: f[1] * go + r[1] * x, fire: held, yarn: p.tap("b") };
  }
  // Falling off the route means finding a new one.
  const go = (p, node, from) => {
    p.at = node;
    p.low = Math.min(from, nodes[node].y);
  };
  function think(p, dt) {
    p.think -= dt;
    p.nerve = (p.nerve || 0) - dt;
    if (p.think <= 0) {
      p.think = 0.28 + Math.random() * 0.2;
      const seen = foesOf(p.team)
        .filter((q) => q.out <= 0 && sees(p, q))
        .map((q) => ({ q, d: Math.hypot(q.x - p.x, q.z - p.z) + Math.abs(wrap(lead(p, q).yaw - p.yaw)) * 5 + (q === p.foe ? -4 : 0) }))
        .sort((a, b) => a.d - b.d)[0];
      const foe = seen && seen.d < 30 ? seen.q : null;
      // Everybody needs a moment to notice someone.
      if (foe && foe !== p.foe) p.nerve = [0.9, 0.55, 0.3][G.level] * (0.7 + Math.random() * 0.6);
      p.foe = foe;
      if (Math.random() < 0.25) p.side = Math.random() < 0.5 ? -1 : 1;
      if (p.goal < 0 || p.goalFor < clock) {
        const open = gifts.filter((g) => g.wait <= 0 && p.kind === "blaster");
        const foes = foesOf(p.team).filter((q) => q.out <= 0);
        const crownTarget = crownMode && (crownDrop ? crownDrop : king && king !== p && king.out <= 0 ? king : null);
        const to = crownTarget && Math.random() < 0.8 ? crownTarget : open.length && Math.random() < 0.45 ? open[Math.floor(Math.random() * open.length)] : foes.length && Math.random() < 0.75 ? foes[Math.floor(Math.random() * foes.length)] : null;
        const climb = hill && flag.inside.length && Math.random() < 0.7;
        p.goal = climb ? flag.inside[Math.floor(Math.random() * flag.inside.length)] : to ? closest(to.x, to.y, to.z) : spots[Math.floor(Math.random() * spots.length)];
        p.goalFor = clock + 5 + Math.random() * 4;
      }
    }
    if (p.at == null || p.y < p.low - 1) go(p, closest(p.x, p.y, p.z), p.y);
    let to = nodes[p.at];
    // Standing right above the next spot is not the same as being there.
    if (!p.air && p.y - to.y > 2 && Math.hypot(to.x - p.x, to.z - p.z) < 0.3) {
      go(p, closest(p.x, p.y, p.z), p.y);
      to = nodes[p.at];
    }
    if (Math.hypot(to.x - p.x, to.z - p.z) < 0.75 && Math.abs(to.y - p.y) < 1.4) {
      if (p.at === p.goal) p.goal = -1;
      else if (hop[p.at][p.goal] >= 0) go(p, hop[p.at][p.goal], nodes[p.at].y);
      else p.goal = -1;
      to = nodes[p.at];
    }
    let mx = to.x - p.x,
      mz = to.z - p.z;
    const d = Math.hypot(mx, mz) || 1;
    mx /= d;
    mz /= d;
    p.stuck = Math.hypot(p.vx, p.vz) < 1 ? p.stuck + dt : Math.max(0, p.stuck - dt * 2);
    if (p.stuck > 0.7) {
      p.stuck = -0.4;
      // Head for any spot that can be reached in a straight line from here.
      const open = spots.filter((i) => Math.hypot(nodes[i].x - p.x, nodes[i].z - p.z) < 9 && walks(p, nodes[i]));
      go(p, open.length ? open[Math.floor(Math.random() * open.length)] : closest(p.x, p.y, p.z), 0);
      p.goal = -1;
    }
    let fire = false,
      yarn = false;
    p.lock = p.foe;
    if (p.foe && p.foe.out <= 0) {
      const a = lead(p, p.foe),
        e = wrap(a.yaw - p.yaw),
        rate = [2.6, 3.8, 5.5][G.level] * dt;
      p.yaw += clamp(e, -rate, rate);
      p.pitch += (a.pitch - p.pitch) * Math.min(1, dt * 9);
      const burst = (clock * 0.9 + p.slot * 0.37) % 1 < [0.5, 0.66, 0.85][G.level];
      fire = p.nerve < 0 && Math.abs(e) < 0.13 && burst;
      yarn = p.nerve < -0.6 && a.d > 5 && a.d < 14 && p.yarn > 0 && Math.random() < dt * [0.12, 0.2, 0.35][G.level];
      if (a.d < 9 && p.stuck <= 0) {
        // Circle instead of walking straight into the other blaster.
        const sx = (-(p.foe.z - p.z) / a.d) * (p.side || 1),
          sz = ((p.foe.x - p.x) / a.d) * (p.side || 1);
        const nx = p.x + sx * 0.8,
          nz = p.z + sz * 0.8;
        if (!bumped(nx, nz, p.y) && p.y - ground(nx, nz, p.y) < 0.8) {
          mx = mx * 0.35 + sx * 0.8;
          mz = mz * 0.35 + sz * 0.8;
        } else p.side = -(p.side || 1);
      }
    } else {
      const e = wrap(Math.atan2(-mx, -mz) - p.yaw);
      p.yaw += clamp(e, -5 * dt, 5 * dt);
      p.pitch += (0 - p.pitch) * Math.min(1, dt * 5);
    }
    return { mx, mz, fire, yarn };
  }
  function live(p, dt, t) {
    p.cool -= dt;
    p.safe -= dt;
    p.calm += dt;
    p.ping -= dt;
    p.hurt = Math.max(0, p.hurt - dt * 3);
    p.hit = Math.max(0, p.hit - dt * 7);
    p.recoil = Math.max(0, p.recoil - dt * 6);
    if (p.out > 0) {
      p.out -= dt;
      p.tap("a");
      p.tap("b");
      if (p.out <= 1.1 && p.bubble.visible) {
        p.bubble.visible = false;
        S.burst(p.x, p.liftY + 4.4, p.z, { n: 22, color: ["#fff", "#c9f5ff", p.crew.color], speed: 5, size: 0.26, up: 2, gravity: 5 });
        if (ears(p.x, p.z)) G.sfx.pop(3);
      }
      if (p.out <= 0) born(p);
      return;
    }
    if (p.calm > 3.4) p.hp = Math.min(100, p.hp + dt * 42);
    if (p.yarn < 2 && (p.yarnAt += dt) > 9) {
      p.yarn++;
      p.yarnAt = 0;
    }
    if (p.load > 0 && (p.load -= dt) <= 0 && p.ammo <= 0) p.ammo = guns[p.kind].clip;
    const m = p.bot || p.away ? think(p, dt) : steer(p, dt);
    const len = Math.hypot(m.mx, m.mz);
    if (len > 1) {
      m.mx /= len;
      m.mz /= len;
    }
    const top = (p.bot ? [5, 5.8, 6.6][G.level] : 7.2) * (m.fire ? 0.76 : 1) * (crownMode && king === p ? 1.12 : 1),
      grip = p.air ? 3.4 : plan.grip ? plan.grip(p) : 12;
    p.vx += (m.mx * top - p.vx) * Math.min(1, dt * grip);
    p.vz += (m.mz * top - p.vz) * Math.min(1, dt * grip);
    if (!bumped(p.x + p.vx * dt, p.z, p.y)) p.x += p.vx * dt;
    else p.vx = 0;
    if (!bumped(p.x, p.z + p.vz * dt, p.y)) p.z += p.vz * dt;
    else p.vz = 0;
    for (const q of G.cast) {
      if (q === p || q.out > 0 || Math.abs(q.y - p.y) > 2) continue;
      const dx = p.x - q.x,
        dz = p.z - q.z,
        d = Math.hypot(dx, dz) || 0.01;
      if (d >= 1.2) continue;
      const nx = p.x + (dx / d) * (1.2 - d) * 0.5,
        nz = p.z + (dz / d) * (1.2 - d) * 0.5;
      if (!bumped(nx, nz, p.y)) [p.x, p.z] = [nx, nz];
    }
    ease(p, dt, 0.55);
    const was = p.y;
    p.vy -= GRAVITY * dt;
    p.y += p.vy * dt;
    const g = ground(p.x, p.z, was);
    if (p.vy <= 0 && (p.y <= g || (!p.air && p.y - g < STEP))) {
      p.y = g;
      p.vy = 0;
      p.air = false;
    } else p.air = true;
    // Steps are smoothed so the picture never jolts.
    p.eye += p.y - was > 0.2 || was - p.y > 0.2 ? was - p.y : 0;
    p.eye += (EYE - p.eye) * (1 - Math.exp(-dt * 11));
    for (const c of pads)
      if (!p.air && p.y < 0.5 && Math.hypot(p.x - c.x, p.z - c.z) < c.r) {
        p.vy = c.v;
        p.air = true;
        c.squash = 1;
        if (ears(p.x, p.z, 12)) G.sfx.jump();
      }
    if (m.fire && p.cool <= 0 && p.load <= 0 && p.ammo > 0) shoot(p);
    else if (!m.fire) p.tap("a");
    if (m.yarn && p.yarn > 0) lob(p);
    p.speed = Math.hypot(p.vx, p.vz);
    p.bob += dt * (p.air ? 0 : p.speed) * 1.55;
  }
  function pose(p, dt, t) {
    const r = p.rig;
    if (p.out > 0) {
      const f = Math.min(1, (2.9 - p.out) / 1.8),
        y = p.liftY + 0.4 + f * 2.8;
      p.bubble.visible = p.out > 1.1;
      p.bubble.position.set(p.x, y + 1.3, p.z);
      p.bubble.scale.set(3.6 + Math.sin(t * 6) * 0.12, 3.6 + Math.cos(t * 6) * 0.12, 3.6);
      r.root.visible = p.bubble.visible;
      r.root.position.set(p.x, y, p.z);
      r.root.rotation.set(0, r.root.rotation.y + dt * 2.2, Math.sin(t * 2) * 0.3);
      r.animate(t, dt, { pose: "stun" });
      p.halo.visible = false;
      return;
    }
    p.bubble.visible = false;
    r.root.visible = true;
    r.root.rotation.z = 0;
    r.root.position.set(p.x, p.y, p.z);
    r.root.rotation.y = p.yaw;
    r.animate(t, dt, { speed: p.speed || 0, pose: p.air ? "air" : "hold", happy: true });
    p.halo.visible = true;
    p.halo.position.set(p.x, ground(p.x, p.z, p.y) + 0.09, p.z);
    p.halo.scale.setScalar(p.safe > 0 ? 2.4 + Math.sin(t * 12) * 0.3 : 1.9);
  }
  function windows(dt, t) {
    for (const v of views) {
      const p = v.p,
        c = v.camera;
      v.shake = (v.shake || 0) * Math.exp(-dt * 6);
      const jolt = Stage.calm() ? 0 : v.shake * 0.35 + p.hurt * 0.045;
      if (p.out > 0) {
        // Watch your own bubble float away.
        const a = p.yaw + t * 0.35,
          y = p.bubble.visible ? p.bubble.position.y : p.liftY + 4;
        let r = 6.4;
        while (r > 1.8 && !clear(p.x, y + 1, p.z, p.x + Math.sin(a) * r, y + 1.4, p.z + Math.cos(a) * r)) r -= 0.5;
        c.position.set(clamp(p.x + Math.sin(a) * r, -HX + 0.6, HX - 0.6), y + 1.4, clamp(p.z + Math.cos(a) * r, -HZ + 0.6, HZ - 0.6));
        c.lookAt(p.x, y, p.z);
        continue;
      }
      const sway = Math.min(1, (p.speed || 0) / 7) * (Stage.calm() ? 0.2 : 1);
      c.position.set(p.x + (Math.random() - 0.5) * jolt, p.y + p.eye + Math.abs(Math.sin(p.bob)) * 0.09 * sway + (Math.random() - 0.5) * jolt, p.z + (Math.random() - 0.5) * jolt);
      c.rotation.set(0, 0, 0);
      c.rotation.order = "YXZ";
      c.rotation.y = p.yaw;
      c.rotation.x = p.pitch + p.recoil * 0.012;
      c.rotation.z = -Math.cos(p.bob) * 0.005 * sway;
      const tight = v.aspect < 1.2 ? 0.24 : 0.36,
        dip = p.load > 0 ? Math.sin(Math.min(1, p.load / 0.5) * 1.57) * 0.34 : 0;
      v.hands.position.set(tight + Math.cos(p.bob) * 0.022 * sway, -0.36 - dip + Math.abs(Math.sin(p.bob)) * 0.02 * sway, -0.84 + p.recoil * 0.1);
      v.hands.rotation.set(p.recoil * 0.09 + dip * 1.3, 0.05, dip * 0.8);
      for (const k in p.guns) p.guns[k].visible = k === p.kind;
      if (p.kind === "foam") p.guns.foam.children.at(-1).rotation.z += dt * (p.recoil > 0 ? 30 : 2);
    }
    for (const v of spare) {
      const busy = G.cast.filter((p) => p.out <= 0).sort((a, b) => b.streak - a.streak || a.slot - b.slot)[v.turn % 2] || G.cast[0];
      const a = t * 0.16 + v.turn;
      v.at ??= new THREE.Vector3();
      v.at.lerp(new THREE.Vector3(busy.x, busy.y + 1, busy.z), 1 - Math.exp(-dt * 2));
      v.camera.position.set(clamp(v.at.x + Math.sin(a) * 9, -19.6, 19.6), 9.4, clamp(v.at.z + Math.cos(a) * 9, -11.6, 11.6));
      v.camera.lookAt(v.at);
    }
    for (const c of pads) {
      c.squash *= Math.exp(-dt * 7);
      c.mesh.scale.set(1 + c.squash * 0.15, 1 - c.squash * 0.5 + Math.sin(t * 3 + c.x) * 0.04, 1 + c.squash * 0.15);
    }
    if (!started) {
      const a = t * 0.13;
      S.cam(Math.sin(a) * 17, 8.6 + Math.sin(t * 0.3) * 1.6, Math.cos(a) * 11.6, 0, 2, 0);
    }
  }

  // ---- what each window shows --------------------------------------------
  const unit = (p) => (hill || crownMode ? p.score + " pts" : p.score + (p.score === 1 ? " pop" : " pops"));
  const v3 = new THREE.Vector3();
  const edges = { at: -9 };
  function notch(side, W) {
    if (clock - edges.at > 1) {
      const page = getComputedStyle(document.documentElement);
      for (const e of ["left", "bottom"]) edges[e] = ((parseFloat(page.getPropertyValue("--safe-" + e)) || 0) * W) / innerWidth;
      edges.at = clock;
    }
    return edges[side];
  }
  function hud(pen, v, W, H) {
    const held = directPlay;
    const p = v.p,
      [fx, fy, fw, fh] = v.rect,
      x = fx * W,
      y = fy * H,
      w = fw * W,
      h = fh * H,
      k = clamp(Math.min(h / 620, w / 700), 0.62, 1.35),
      cx = x + w / 2,
      cy = y + h / 2,
      // Rounded corners and notches eat the edges of a phone.
      left = x + 22 * k + (held ? notch("left", W) : 0),
      foot = held ? notch("bottom", W) * 0.6 : 0,
      // The clock hangs over whichever window starts in the middle.
      top = y + (!fy && fx === 0.5 ? 84 : 0);
    pen.save();
    pen.beginPath();
    pen.rect(x, y, w, h);
    pen.clip();
    const at = (X, Y, Z) => {
      v3.set(X, Y, Z).project(v.camera);
      return { x: x + ((v3.x + 1) / 2) * w, y: y + ((1 - v3.y) / 2) * h, behind: v3.z > 1 };
    };
    if (crownMode && p.out <= 0) {
      if (king === p) {
        Stage.text("👑 YOU ARE THE KING!", cx, y + h * 0.19, 28 * k, "#ffe14d");
      } else {
        const tgt = king && king.out <= 0 ? king : crownDrop;
        if (tgt) {
          const s = at(tgt.x, tgt.y + 3.6, tgt.z),
            d = Math.round(Math.hypot(tgt.x - p.x, tgt.z - p.z)),
            side = wrap(Math.atan2(p.x - tgt.x, p.z - tgt.z) - p.yaw),
            off = s.behind || s.x < x + (s.y < top + 230 * k ? 170 : 40) * k || s.x > x + w - 40 * k;
          const sx = off ? (side > 0 ? x + 44 * k : x + w - 44 * k) : s.x,
            sy = off ? cy - 40 * k : clamp(s.y, y + 90 * k, y + h - 150 * k);
          Stage.text(off ? (side > 0 ? "◀👑" : "👑▶") : "👑", sx, sy, 36 * k, "#ffe14d");
          Stage.text(d + "m", sx, sy + 32 * k, 20 * k, "#fff");
        }
      }
    }
    if (hill && p.out <= 0) {
      // Always shows the way to the catnip.
      const s = at(flag.x, flag.y + 4.2, flag.z),
        d = Math.round(Math.hypot(flag.x - p.x, flag.z - p.z)),
        side = wrap(Math.atan2(p.x - flag.x, p.z - flag.z) - p.yaw),
        // The radar and the score own the top left corner.
        off = s.behind || s.x < x + (s.y < top + 230 * k ? 170 : 40) * k || s.x > x + w - 40 * k;
      if (!onHill(p)) {
        const sx = off ? (side > 0 ? x + 44 * k : x + w - 44 * k) : s.x,
          sy = off ? cy - 40 * k : clamp(s.y, y + 90 * k, y + h - 150 * k);
        Stage.text(off ? (side > 0 ? "◀" : "▶") : "🌿", sx, sy, 38 * k, "#9dff8a");
        Stage.text(d + "m", sx, sy + 32 * k, 20 * k, "#fff");
      } else Stage.text(flag.busy ? "Fight for it!" : "Holding the hill", cx, y + h * 0.2, 28 * k, flag.busy ? "#fff" : p.crew.color);
    }
    for (const q of everyone()) {
      if (q === p || q.out > 0) continue;
      const mate = q.team === p.team,
        d = Math.hypot(q.x - p.x, q.z - p.z),
        shown = mate || (d < 24 && p.out <= 0 && sees(p, q));
      // Lost? After a few quiet seconds the other team shows through walls.
      if (!shown && !(teams[p.team].eyes > 0 || (p.out <= 0 && clock - p.sawAt > 5) || (q.vac && vacs.length < 4 && !queue.length))) continue;
      const s = at(q.x, q.y + (q.vac ? q.tall + 0.5 : 3.15), q.z);
      if (s.behind) continue;
      const size = clamp(30 - d * 0.62, 15, 26) * k;
      if (!shown) {
        pen.globalAlpha = 0.85;
        Stage.text("◆", s.x, s.y + 20, 26 * k, "#9dff8a");
        pen.globalAlpha = 1;
        continue;
      }
      if (!q.vac) Stage.text(q.name, s.x, s.y, size, q.crew.color);
      else if (q.boss) Stage.text("Boss", s.x, s.y, size, q.crew.color);
      if (!mate && q.hp < (q.max || 100)) {
        Stage.panel(s.x - 30 * k, s.y + size * 0.62, 60 * k, 8 * k, "#14204acc", 4 * k);
        Stage.panel(s.x - 28 * k, s.y + size * 0.62 + 2 * k, 56 * k * Math.max(0.04, q.hp / (q.max || 100)), 4 * k, "#ffffff", 2 * k);
      }
    }
    // Soap creeps in from the edges as health drops.
    const wet = p.out > 0 ? 0 : clamp(1.05 - p.hp / 100, 0, 1);
    if (wet > 0.08)
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2 + 0.3,
          r = (0.14 + ((i * 37) % 10) / 70) * Math.min(w, h) * Math.min(0.8, wet) * 1.35;
        const ex = cx + Math.cos(a) * w * 0.6,
          ey = cy + Math.sin(a) * h * 0.6;
        pen.fillStyle = i % 3 ? "#ffffffb0" : p.hurt > 0.2 ? "#ff8fb0b0" : "#d9f6ffb0";
        pen.beginPath();
        pen.arc(ex, ey, r, 0, 7);
        pen.fill();
        pen.fillStyle = "#ffffffd0";
        pen.beginPath();
        pen.arc(ex - r * 0.35, ey - r * 0.35, r * 0.16, 0, 7);
        pen.fill();
      }
    if (p.out > 0) {
      Stage.text("Bubbled!", cx, y + h * 0.26, 66 * k, "#8ff2ff");
      if (p.by) Stage.text("by " + p.by.name, cx, y + h * 0.26 + 54 * k, 32 * k, p.by.crew.color);
      Stage.text("Back in " + Math.max(1, Math.ceil(p.out)), cx, y + h * 0.84, 34 * k);
    } else {
      // Crosshair
      const gap = (9 + p.recoil * 12) * k,
        tone = p.lock ? "#ff5a5a" : p.soft ? "#ffd23d" : "#ffffff";
      pen.lineCap = "round";
      for (const [width, color] of [[7 * k, "#14204aaa"], [3.4 * k, tone]]) {
        pen.lineWidth = width;
        pen.strokeStyle = color;
        pen.beginPath();
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          pen.moveTo(cx + a * gap, cy + b * gap);
          pen.lineTo(cx + a * (gap + 11 * k), cy + b * (gap + 11 * k));
        }
        pen.stroke();
      }
      if (p.hit > 0) {
        pen.globalAlpha = p.hit;
        pen.lineWidth = 5 * k;
        pen.strokeStyle = "#fff";
        pen.beginPath();
        for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
          pen.moveTo(cx + a * 13 * k, cy + b * 13 * k);
          pen.lineTo(cx + a * 25 * k, cy + b * 25 * k);
        }
        pen.stroke();
        pen.globalAlpha = 1;
      }
      const ago = clock - p.painAt;
      if (p.painAt && ago < 1) {
        // Points back towards whoever is shooting.
        const a = wrap(p.pain - p.yaw - Math.PI);
        pen.globalAlpha = 1 - ago;
        pen.lineWidth = 13 * k;
        pen.strokeStyle = "#ff4d5e";
        pen.beginPath();
        pen.arc(cx, cy, 96 * k, -Math.PI / 2 - a - 0.34, -Math.PI / 2 - a + 0.34);
        pen.stroke();
        pen.globalAlpha = 1;
      }
      // Blaster, health and yarn
      const g = guns[p.kind],
        // Thumbs cover the corners when a phone is held sideways.
        bx = held ? cx + 60 * k : x + w - 22 * k,
        by = y + h - 30 * k - foot;
      Stage.text(p.load > 0 && p.ammo <= 0 ? "Refilling" : String(p.ammo), bx, by - 22 * k, (p.load > 0 && p.ammo <= 0 ? 34 : 60) * k, p.ammo < 6 ? "#ff9d7a" : "#fff", "right");
      Stage.text(g.name, bx, by + 14 * k, 21 * k, "#dff4ff", "right");
      const hx = left,
        hw = 190 * k;
      Stage.panel(hx, by - 2 * k, hw, 22 * k, "#14204ac0", 11 * k);
      Stage.panel(hx + 3 * k, by + 1 * k, Math.max(16 * k, (hw - 6 * k) * (p.hp / 100)), 16 * k, p.hp > 45 ? "#5fe08a" : "#ff6b6b", 8 * k);
      for (let i = 0; i < 2; i++) {
        pen.globalAlpha = i < p.yarn ? 1 : 0.28;
        Stage.text("🧶", hx + hw + (26 + i * 34) * k, by + 9 * k, 28 * k);
      }
      pen.globalAlpha = 1;
      if (p.streak > 1) Stage.text("🔥 " + p.streak, hx, by - 24 * k, 28 * k, "#ffd23d", "left");
      radar(pen, p, left + 58 * k, top + 154 * k, 58 * k);
    }
    const said = clock - p.noteAt;
    if (said < 1.7) {
      pen.globalAlpha = Math.min(1, (1.7 - said) * 3);
      Stage.wrap(p.note, cx, y + h * (p.out > 0 ? 0.56 : 0.33), (40 + Math.max(0, 0.14 - said) * 150) * k, w * 0.9, p.noteTone, 2);
      pen.globalAlpha = 1;
    }
    Stage.text(p.name, left, top + 36 * k, 27 * k, p.crew.color, "left");
    Stage.text(unit(p), left, top + 66 * k, 22 * k, "#fff", "left");
    if (!spare.length && v === views[0] && feed.length) {
      feed.slice(0, 3).forEach((f, i) => {
        if (clock - f.at < 5.5) Stage.text(f.by.name + " 🫧 " + f.q.name, x + w - 22 * k, top + 36 * k + i * 28 * k, 20 * k, f.by.crew.color, "right");
      });
    }
    pen.restore();
  }
  function radar(pen, p, x, y, r) {
    pen.fillStyle = "#14204a99";
    pen.beginPath();
    pen.arc(x, y, r, 0, 7);
    pen.fill();
    pen.lineWidth = r * 0.06;
    pen.strokeStyle = "#ffffffcc";
    pen.stroke();
    pen.lineWidth = 1.5;
    pen.strokeStyle = "#ffffff33";
    pen.beginPath();
    pen.arc(x, y, r * 0.5, 0, 7);
    pen.stroke();
    const c = Math.cos(p.yaw),
      s = Math.sin(p.yaw);
    const place = (q) => {
      const dx = q.x - p.x,
        dz = q.z - p.z,
        rx = (dx * c - dz * s) / 20,
        ry = (dx * s + dz * c) / 20,
        k = Math.min(1, 0.88 / (Math.hypot(rx, ry) || 1));
      return [rx * k, ry * k];
    };
    const mark = (q, tone, size) => {
      const [rx, ry] = place(q);
      pen.fillStyle = tone;
      pen.beginPath();
      pen.arc(x + rx * r, y + ry * r, r * size, 0, 7);
      pen.fill();
    };
    if (hill) mark(flag, "#9dff8a", 0.22);
    if (crownMode && (king || crownDrop)) mark(king || crownDrop, "#ffe14d", 0.22);
    for (const q of everyone()) {
      if (q === p || q.out > 0 || (q.team !== p.team && q.ping <= 0 && teams[p.team].eyes <= 0)) continue;
      mark(q, q.crew.color, q.boss ? 0.16 : 0.1);
    }
    pen.fillStyle = "#fff";
    pen.beginPath();
    pen.moveTo(x, y - r * 0.17);
    pen.lineTo(x + r * 0.11, y + r * 0.12);
    pen.lineTo(x - r * 0.11, y + r * 0.12);
    pen.fill();
  }
  const phone = (p) =>
    G.view(p, {
      l: "fps",
      a: "FIRE",
      b: "YARN",
      live: p.out > 0 ? "Bubbled! Back in " + Math.ceil(p.out) : "❤️ " + Math.ceil(p.hp / 10) * 10 + "  🧶 " + p.yarn + "  · " + unit(p),
      glow: p.kind !== "blaster",
      mood: p.out > 0 ? "#8ff2ff" : p.hp < 45 ? "#ff6b6b" : p.crew.color,
    });
  // The winners take the coffee table. The others float past in bubbles.
  function finale(dt, t) {
    over += dt;
    flyShots(dt);
    const w = winner(),
      [high, deep] = plan.stand;
    let up = 0,
      out = 0;
    for (const p of G.cast) {
      const won = !w || p.crew === w,
        r = p.rig;
      p.halo.visible = false;
      r.root.visible = true;
      r.root.rotation.set(0, Math.PI, 0);
      if (won) {
        const i = up++,
          n = w ? G.cast.filter((q) => q.crew === w).length : G.cast.length;
        p.bubble.visible = false;
        r.root.position.set((i - (n - 1) / 2) * (n > 4 ? 1.15 : 1.9), high, n > 4 ? deep - 0.4 + (i % 2) * 0.8 : deep);
        r.animate(t, dt, { pose: "cheer", happy: true });
      } else {
        const i = out++,
          x = (i % 2 ? 1 : -1) * (6.6 + Math.floor(i / 2) * 2.4),
          y = 2.4 + Math.sin(t * 1.4 + i * 2) * 0.7 + Math.min(2, over * 0.6);
        p.bubble.visible = true;
        p.bubble.position.set(x, y + 1.3, 3);
        p.bubble.scale.setScalar(3.6);
        r.root.position.set(x, y, 3);
        r.root.rotation.z = Math.sin(t * 1.7 + i) * 0.35;
        r.animate(t, dt, { pose: "stun" });
      }
    }
    if (Math.random() < dt * 7) S.burst((Math.random() - 0.5) * 9, 7.5, 1 + Math.random() * 2, { n: 12, color: w ? [w.color, "#fff", "#ffe14d"] : Props.wraps, speed: 4, up: 2, size: 0.22, life: 1.8, gravity: 5, flat: 0.4 });
    if (lost) {
      // Somebody has to stand on top.
      const v = models.boss;
      v.visible = true;
      v.position.set(0, high + Math.abs(Math.sin(t * 5)) * 0.5, deep + 0.2);
      v.scale.setScalar(1.5);
    }
    S.cam(Math.sin(over * 0.3) * 1.5, high + 1.7, deep + 10, 0, high + 1.2, deep - 0.6);
  }
  const winner = () => {
    if (vac) return teams[lost ? 1 : 0];
    if (crownMode) {
      const sorted = [...teams].sort((a, b) => tally(b) - tally(a));
      return sorted.length > 1 && tally(sorted[0]) === tally(sorted[1]) ? null : sorted[0];
    }
    return tally(teams[0]) === tally(teams[1]) ? null : tally(teams[0]) > tally(teams[1]) ? teams[0] : teams[1];
  };
  return {
    seconds: vac ? 150 : 110,
    overTime: 5.4,
    chips: false,
    unit: (p) => (crownMode ? unit(p) : unit(p) + " · " + p.crew.name),
    gaze(p, x, y) {
      if (!p || p.out > 0) return;
      // A flick turns further than a slow slide of the same length.
      const fast = 1 + Math.min(0.7, Math.abs(x) * 6);
      p.turning = (p.turning || 0) - clamp(x, -0.4, 0.4) * 3 * fast;
      p.lookedAt = clock;
      p.tilt = clamp((p.tilt || 0) - clamp(y, -0.3, 0.3) * 1.6, -0.6, 0.7);
      if (!p.soft) p.pitch = p.tilt;
    },
    keys: ["W A S D to move, mouse or ← → to aim", "Click or Space to fire. Auto-lock helps you hit", "Right click or Shift throws a yarn bomb"],
    banner: () => {
      if (!started) return "";
      if (vac) return "· Wave " + (wave || 1) + "  ❤️ " + Math.max(0, lives);
      if (crownMode) return king ? "· 👑 " + king.name + " (" + king.score + ")" : "· 👑 Grab the crown!";
      return "· " + tally(teams[0]) + " - " + tally(teams[1]) + (sudden ? "  ⚡ Next pop wins" : rush ? "  🔥 x2" : "");
    },
    idle(dt, t) {
      clock += dt;
      if (!over) for (const p of G.cast) pose(p, dt, t);
      if (over) finale(dt, t);
      else windows(dt, t);
    },
    pads() {
      started = true;
      for (const p of humans) {
        phone(p);
        tell(p, vac ? "Nine lives. Stay together!" : crownMode ? "👑 Grab the golden crown!" : "You're on " + p.crew.name, crownMode ? "#ffe14d" : p.crew.color);
        p.noteAt = clock + 1;
      }
    },
    go() {
      G.sfx.whistle();
    },
    end() {
      over = 0.01;
      const w = winner();
      // The winning side shares a small bonus, so teamwork beats camping.
      if (w && !crownMode) for (const p of G.cast) if (p.crew === w) p.score += 2;
      for (const v of vacs) v.mesh.visible = false;
      if (flag) flag.visible = false;
      if (crownObj) crownObj.visible = false;
      for (const s of snacks) S.scene.remove(s.mesh);
      snacks.length = 0;
      for (const d of ducks) if (d.mesh) S.scene.remove(d.mesh, d.mark);
      ducks.length = 0;
      G.sfx.win();
    },
    play(dt, t) {
      clock += dt;
      for (const m of teams) m.eyes = Math.max(0, m.eyes - dt);
      for (const p of G.cast) live(p, dt, t);
      if (vac) waves(dt);
      if (hill) holdHill(dt);
      if (crownMode) runCrown(dt, t);
      eatSnacks(dt, t);
      openGifts(dt, t);
      flyShots(dt);
      flyYarn(dt);
      flyDucks(dt);
      for (const p of G.cast) pose(p, dt, t);
      windows(dt, t);
      for (const p of humans) phone(p);
      ending();
    },
    draw(pen, W, H) {
      if (!started) return;
      if (over) {
        const w = winner();
        if (over < 1.6) return;
        Stage.text(vac && !lost ? "You survived!" : w ? w.name + " win" + (crownMode ? "s!" : "!") : "It's a draw!", W / 2, H * 0.8, Math.min(118, W * 0.085), w ? w.color : "#ffe14d");
        Stage.text(
          vac
            ? "Wave " + wave + "  ·  " + popped + " vacuums popped"
            : crownMode
              ? (w ? "👑 " + w.player.score + " pts" : "Tied for the crown!")
              : tally(teams[0]) + "  -  " + tally(teams[1]),
          W / 2,
          H * 0.91,
          vac || crownMode ? 46 : 62,
        );
        return;
      }
      for (const v of views) hud(pen, v, W, H);
      pen.fillStyle = "#14204a";
      for (let i = 1; i < cols; i++) pen.fillRect((W * i) / cols - 4, 0, 8, H);
      for (let i = 1; i < rows; i++) pen.fillRect(0, (H * i) / rows - 4, W, 8);
      for (const v of spare) {
        const [fx, fy, fw] = v.rect;
        Stage.text("🎥 Bubble cam", (fx + fw / 2) * W, fy * H + 40, 28);
        feed.forEach((f, i) => {
          if (v === spare[0] && clock - f.at < 9) Stage.text(f.by.name + "  »  " + f.q.name, (fx + fw / 2) * W, fy * H + 84 + i * 34, 24, f.by.crew.color);
        });
      }
    },
    debug: { nodes, dist, teams, solids, views, gifts, ducks, bubbled, clear, walks, spots, pads, vacs, flag, mode, map: G.pick?.map, state: () => ({ wave, lives, popped, holder: holder?.name, lost }) },
  };
});
