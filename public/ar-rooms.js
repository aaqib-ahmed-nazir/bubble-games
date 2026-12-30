// The house in Vacuum Panic AR: five toy rooms in a circle round the player,
// joined by plank bridges. Each room has its own floor, things to climb and
// one trick. Rooms stay folded away until the game opens them.
const Rooms = (S, set) => {
  const R = 8, // room radius
    H = 17, // how far each room's middle is from the player
    HALF = 2.2, // half a bridge
    N = 5;
  const solids = [],
    springs = [],
    patches = [],
    ticks = [];
  const angle = (i) => (i * Math.PI * 2) / N;
  const xmas = Props.season() === "xmas";
  const disc = (g, paint, r, y = 0.03, x = 0, z = 0) => S.shape(g, "disc", paint, x, y, z, r * 2, 0.03, r * 2);
  // A floor painted on a canvas, cut to a circle.
  const round = S.keep(new THREE.CircleGeometry(R + 0.4, 48).rotateX(-Math.PI / 2));
  const painted = (g, draw) => S.shape(g, round, S.picture(S.sketch(512, 512, draw), { lit: true, alpha: false }), 0, 0.04, 0);

  // Each builder works in its own space: +z is towards the player.
  const builders = [
    {
      name: "LIVING ROOM",
      edge: ["#ff5ca8", "#ffffff", "#ffd23d", "#ffffff"],
      build(g, r) {
        // No floor here, only a rug. This room is really in your house.
        disc(g, "#ff8fc4", 4, 0.02, 0, 0.6);
        disc(g, "#fff3df", 3.4, 0.035, 0, 0.6);
        disc(g, "#ffb1d8", 2.2, 0.05, 0, 0.6);
        Props.sofa(S, g, 0, -5.4, 0, "#ff7a59");
        // Reaches back to the wall, so nobody gets trapped behind it.
        r.solid(0, -6.3, { w: 6.8, d: 4.5 }, 1.5);
        Props.catTree(S, g, -7, -R + 0.4);
        if (xmas) Props.tree(S, g, 7, -R + 0.4);
        else Props.lamp(S, g, 6.8, -R + 0.6);
        Props.lights(S, g, [-6.4, 6.4, -R - 0.2], [6.8, 6.4, -R - 0.2], 12, 1.6);
        for (const [x, z, h, c, ry] of [[-4.3, -0.6, 1.4, "#e8354a", 0.4], [4.2, 1.8, 1.2, "#1f8fff", -0.3], [-1.6, 4.9, 1.1, "#17b36b", 0.9]]) {
          Props.gift(S, g, x, 0, z, 1.8, h, 1.8, c, undefined, ry);
          r.solid(x, z, { r: 1.1 }, h);
        }
        r.spring(-4.6, 3.2, "#a457f0");
        r.spring(5, -2, "#46e08a");
      },
    },
    {
      name: "KITCHEN",
      edge: ["#ff8a3d", "#fff3df"],
      build(g, r) {
        painted(g, (c) => {
          for (let i = 0; i < 64; i++) {
            c.fillStyle = (i + (i >> 3)) % 2 ? "#ffe9c9" : "#ff9f6b";
            c.fillRect((i % 8) * 64, (i >> 3) * 64, 64, 64);
          }
        });
        const back = S.group(g);
        // Cupboards, a cooker and a fridge along the wall.
        S.slab(back, "#38b6a5", -4.4, 1.6, -9.4, 5, 3.2, 2, 0.16);
        S.slab(back, "#fff3df", -4.4, 3.3, -9.3, 5.3, 0.3, 2.3, 0.1);
        for (const x of [-5.7, -3.1]) {
          S.slab(back, "#5fd0c0", x, 1.6, -8.4, 2.1, 2.5, 0.12, 0.06);
          S.shape(back, "ball", "#ffd23d", x + 0.7, 1.9, -8.28, 0.24);
        }
        S.slab(back, "#eef4ff", 0.2, 1.6, -9.4, 3.6, 3.2, 2, 0.16);
        S.slab(back, "#2c2348", 0.2, 1.4, -8.38, 2.6, 1.6, 0.12, 0.08);
        for (const x of [-0.8, 0.2, 1.2]) S.shape(back, "ball", "#ff5c7a", x, 2.7, -8.38, 0.34);
        S.shape(back, "tube", "#e8354a", 0.4, 3.9, -9.3, 1.8, 1.2, 1.8);
        S.slab(back, "#8fd8ff", 5, 3.2, -9, 3.6, 6.4, 2.4, 0.4);
        S.slab(back, "#6cc3f2", 5, 4.2, -7.78, 3.3, 0.1, 0.1, 0.04);
        for (const y of [3, 5]) S.slab(back, "#ffffff", 3.8, y, -7.7, 0.2, 1.2, 0.2, 0.08);
        S.fuse(back);
        // A toaster with toast to climb.
        const toast = S.group(g, -3.4, 0, -3.2);
        S.slab(toast, "#ff5c7a", 0, 0.95, 0, 3.4, 1.9, 2.1, 0.4);
        S.slab(toast, "#2c2348", 0, 1.88, 0, 2.6, 0.08, 1.1, 0.03);
        S.slab(toast, "#ffffff", 1.75, 1.1, 0, 0.3, 0.3, 0.7, 0.1);
        S.fuse(toast);
        r.solid(-3.4, -3.2, { w: 3.4, d: 2.1 }, 1.9);
        const slice = S.group(g, -3.4, 1.6, -3.2);
        S.slab(slice, "#c98847", 0, 0, 0, 1.7, 1.5, 0.4, 0.18);
        S.slab(slice, "#f3cf95", 0, 0, 0, 1.35, 1.15, 0.44, 0.1);
        S.fuse(slice);
        ticks.push((dt, t) => (slice.position.y = 1.5 + Math.max(0, Math.sin(t * 1.3)) ** 6 * 2.2));
        // Pancakes, two stacks high enough to matter.
        for (const [x, z, n] of [[4.4, -1.4, 4], [2, 4.6, 3]]) {
          const p = S.group(g, x, 0, z);
          for (let i = 0; i < n; i++) S.shape(p, "ball", i % 2 ? "#e8a657" : "#f2bd72", Math.sin(i * 2) * 0.1, 0.22 + i * 0.4, 0, 3, 0.62, 3);
          S.shape(p, "ball", "#8a4b1e", 0, n * 0.4 + 0.06, 0, 2, 0.26, 1.7);
          S.slab(p, "#fff07a", 0, n * 0.4 + 0.24, 0, 0.7, 0.24, 0.7, 0.08, 0, 0.5);
          S.fuse(p);
          r.solid(x, z, { r: 1.45 }, n * 0.4 + 0.1);
        }
        const mug = S.group(g, -5.4, 0, 2);
        S.shape(mug, "tube", "#1f8fff", 0, 0.85, 0, 1.8, 1.7, 1.8);
        S.shape(mug, "tube", "#5a2f1a", 0, 1.68, 0, 1.5, 0.1, 1.5);
        S.shape(mug, "ring", "#1f8fff", -1.05, 0.9, 0, 1.2, 1.2, 1.4);
        S.fuse(mug);
        r.solid(-5.4, 2, { r: 1 }, 1.75);
        // Spilt milk is very slippery.
        for (const [x, z, s] of [[0, 0, 2.1], [1.4, 0.9, 1.3], [-1.3, 1, 1.1]]) disc(g, S.mat("#ffffff", { rough: 0.15 }), s, 0.06, x, z);
        r.patch(0.1, 0.4, 2.4, { grip: 1.6 });
        // A fried egg makes a fine trampoline.
        disc(g, "#ffffff", 1.6, 0.08, -2.4, 5);
        r.spring(-2.4, 5, "#ffb629");
      },
    },
    {
      name: "GARDEN",
      edge: ["#b9793f", "#d69a63"],
      build(g, r) {
        painted(g, (c) => {
          c.fillStyle = "#62c653";
          c.fillRect(0, 0, 512, 512);
          for (let i = 0; i < 8; i += 2) {
            c.fillStyle = "#72d35f";
            c.fillRect(i * 64, 0, 64, 512);
          }
          for (let i = 0; i < 260; i++) {
            c.fillStyle = i % 3 ? "#4fb045" : "#8be276";
            c.fillRect((i * 197) % 512, (i * 131) % 512, 4, 10);
          }
        });
        const wall = S.group(g);
        for (let i = 0; i < 9; i++) {
          const a = (i - 4) * 0.17;
          S.slab(wall, "#ffffff", Math.sin(a) * 10, 1.1, -Math.cos(a) * 10, 1, 2.2, 0.24, 0.1, 0, -a);
          S.shape(wall, "cone", "#ffffff", Math.sin(a) * 10, 2.4, -Math.cos(a) * 10, 0.95, 0.6, 0.24, 0, -a);
        }
        for (const [x, z, c] of [[-6, -1.6, "#ff6fae"], [-5.4, 3.8, "#ffd23d"], [6.2, 2.4, "#ff6fae"], [1.6, -6.4, "#a457f0"], [0.6, 6.4, "#ff8a3d"]]) {
          S.shape(wall, "tube", "#2f9a48", x, 0.6, z, 0.14, 1.2, 0.14);
          for (let k = 0; k < 6; k++) S.shape(wall, "ball", c, x + Math.cos(k * 1.047) * 0.36, 1.3 + Math.sin(k * 1.047) * 0.36, z, 0.44, 0.44, 0.24);
          S.shape(wall, "ball", "#fff36b", x, 1.3, z + 0.1, 0.4);
        }
        S.fuse(wall);
        for (const [x, z, s] of [[-7, -7.4, 1.35], [6.6, -7.8, 1.5], [3.6, -9.4, 1.1]]) Props.pine(S, g, x, z, s, xmas);
        const logs = S.group(g);
        for (const [x, z, h] of [[-3.4, -3.6, 1.3], [3.6, -3, 0.9], [5, -0.6, 1.7]]) {
          S.shape(logs, "tube", "#8a5430", x, h / 2, z, 2.5, h, 2.5);
          S.shape(logs, "tube", "#e7bd85", x, h + 0.01, z, 2.2, 0.06, 2.2);
          S.shape(logs, "tube", "#c9935a", x, h + 0.03, z, 1.2, 0.06, 1.2);
          r.solid(x, z, { r: 1.25 }, h);
        }
        S.fuse(logs);
        // Paddling slows everybody, vacuums too.
        disc(g, "#e7d3a2", 3, 0.06, -1, 1.8);
        disc(g, S.mat("#3fb4f5", { rough: 0.12 }), 2.6, 0.08, -1, 1.8);
        const pad = S.group(g);
        for (const [x, z] of [[-2, 1.2], [0.2, 2.8]]) S.shape(pad, "disc", "#38a857", x, 0.13, z, 1, 0.08, 1);
        S.fuse(pad);
        r.patch(-1, 1.8, 2.5, { slow: 0.5 });
        r.spring(-4.8, 1.2, "#e8354a", true);
        r.spring(3.4, 4.2, "#e8354a", true);
      },
    },
    {
      name: "THE MOON",
      edge: ["#8f7bff", "#c9c4e8"],
      build(g, r) {
        painted(g, (c) => {
          c.fillStyle = "#a9a4cc";
          c.fillRect(0, 0, 512, 512);
          for (let i = 0; i < 26; i++) {
            const x = (i * 211) % 512,
              y = (i * 149) % 512,
              q = 10 + ((i * 7) % 5) * 7;
            c.fillStyle = "#8b86b5";
            c.beginPath();
            c.arc(x, y, q, 0, 7);
            c.fill();
            c.fillStyle = "#9791c1";
            c.beginPath();
            c.arc(x + 3, y + 3, q * 0.75, 0, 7);
            c.fill();
          }
        });
        // A cardboard rocket, parked.
        const ship = S.group(g, -4.6, 0, -8.6);
        S.shape(ship, "tube", "#d9a468", 0, 3.4, 0, 3, 5, 3);
        S.shape(ship, "cone", "#ff473f", 0, 7.2, 0, 3.4, 2.8, 3.4);
        S.shape(ship, "ball", "#ffffff", 0, 4.4, 1.3, 1.6, 1.6, 0.6);
        S.shape(ship, "ball", "#4cc3ff", 0, 4.4, 1.5, 1.2, 1.2, 0.5);
        for (const s of [-1, 0, 1]) S.slab(ship, "#ff473f", s * 1.7, 1.2, s ? 0 : 1.5, 0.4, 2.4, 1.4, 0.12, 0, 0, -s * 0.25);
        S.fuse(ship);
        const sky = S.group(g);
        for (let i = 0; i < 9; i++) {
          const a = (i - 4) * 0.2;
          S.shape(sky, "star", S.mat("#ffe14d", { glow: 0.8 }), Math.sin(a) * 10, 5 + ((i * 5) % 4), -Math.cos(a) * 10, 0.7);
        }
        const rock = S.group(g);
        for (const [x, z, w, h] of [[-3.6, -1.6, 2.6, 1.6], [3.4, -3.4, 3, 2.6], [4.6, 2.4, 2.2, 1.3], [-1.6, 4.4, 2.4, 1.5]]) {
          S.shape(rock, "tube", "#7d78a6", x, h / 2, z, w, h, w);
          S.shape(rock, "tube", "#c9c4e8", x, h + 0.01, z, w * 0.94, 0.08, w * 0.94);
          r.solid(x, z, { r: w / 2 }, h);
        }
        for (const [x, z, q] of [[0, 0.4, 3], [-5.4, 1.6, 2]]) S.shape(rock, "ring", "#8b86b5", x, 0.05, z, q, q, 2, Math.PI / 2);
        S.shape(rock, "tube", "#ffffff", 1.2, 1.6, -5.6, 0.12, 3.2, 0.12);
        S.slab(rock, "#ff5ca8", 2, 2.7, -5.6, 1.6, 1, 0.1, 0.04);
        S.fuse(rock);
        // Hardly any gravity up here.
        r.patch(0, 0, R + 0.4, { pull: 0.42 });
        r.spring(0, 0.4, "#5b3bd1");
      },
    },
    {
      name: "BATHROOM",
      edge: ["#ffffff", "#4cc3ff"],
      build(g, r) {
        painted(g, (c) => {
          for (let i = 0; i < 100; i++) {
            c.fillStyle = (i + Math.floor(i / 10)) % 2 ? "#c9efff" : "#ffffff";
            c.fillRect((i % 10) * 51.2, Math.floor(i / 10) * 51.2, 49, 49);
          }
        });
        const tub = S.group(g, 0, 0, -5.4);
        S.slab(tub, "#ffffff", 0, 0.85, 0, 7.4, 1.7, 3.2, 0.6);
        S.slab(tub, "#7fd8ff", 0, 1.68, 0, 6.4, 0.12, 2.3, 0.05);
        for (let i = 0; i < 12; i++) S.shape(tub, "ball", i % 3 ? "#ffffff" : "#e2f6ff", Math.sin(i * 2.4) * 2.8, 1.78, Math.cos(i * 1.7) * 0.8, 0.8 + (i % 3) * 0.24, 0.5, 0.8);
        for (const s of [-1, 1]) S.shape(tub, "ball", "#ffc21c", s * 2.8, 0.18, 1.3, 0.7);
        S.shape(tub, "tube", "#b9c6da", 0, 2.6, -1.5, 0.3, 2.4, 0.3);
        S.shape(tub, "tube", "#b9c6da", 0, 3.7, -1, 0.3, 1.2, 0.3, Math.PI / 2);
        S.fuse(tub);
        r.solid(0, -6.2, { w: 7.4, d: 4.8 }, 1.75);
        const duck = S.group(g, 4.2, 0, -0.6);
        S.shape(duck, "ball", "#ffd23d", 0, 0.8, 0, 2.7, 1.6, 2.3);
        S.shape(duck, "ball", "#ffd23d", -0.7, 2, 0, 1.5);
        S.shape(duck, "ball", "#ff8a1f", -1.5, 1.9, 0, 0.8, 0.3, 0.7);
        for (const s of [-1, 1]) S.shape(duck, "ball", "#221527", -1.2, 2.2, s * 0.4, 0.24);
        S.fuse(duck);
        r.solid(4.2, -0.6, { r: 1.25 }, 1.5);
        const soap = S.group(g);
        S.slab(soap, "#ff8fc4", -4, 0.6, -0.4, 2.8, 1.2, 1.8, 0.4, 0, 0.4);
        S.slab(soap, "#ffd3e8", -4, 1.16, -0.4, 1.8, 0.12, 0.9, 0.05, 0, 0.4);
        for (const [x, c] of [[-6.6, "#a457f0"], [6.4, "#ff6fae"]]) {
          S.shape(soap, "tube", c, x, 1.7, -7.6, 1.6, 3.4, 1.6);
          S.shape(soap, "tube", "#ffffff", x, 3.7, -7.6, 0.8, 0.6, 0.8);
        }
        S.fuse(soap);
        r.solid(-4, -0.4, { w: 2.8, d: 1.8, yaw: 0.4 }, 1.2);
        // Wet tiles. Everything slides.
        r.patch(0, 0, R + 0.4, { grip: 2.6 });
        r.spring(-1.4, 4.4, "#ffd23d");
        const foam = S.mat("#dff6ff", { alpha: 0.5, rough: 0.1 });
        for (let i = 0; i < 7; i++) {
          const b = S.shape(g, "ball", foam, 0, 0, 0, 0.5 + (i % 3) * 0.3);
          ticks.push((dt, t) => {
            const k = (t * 0.16 + i / 7) % 1;
            b.position.set(Math.sin(i * 2.3 + t * 0.5) * 5, 1.6 + k * 6, -4 + Math.cos(i * 1.9) * 3);
            b.visible = k < 0.94;
          });
        }
      },
    },
  ];

  const list = builders.map((b, i) => {
    const a = angle(i),
      g = S.group(set, Math.sin(a) * H, 0, -Math.cos(a) * H);
    g.rotation.y = -a;
    const at = (x, z) => [g.position.x + x * Math.cos(a) - z * Math.sin(a), g.position.z + x * Math.sin(a) + z * Math.cos(a)];
    const room = {
      i,
      a,
      g,
      name: b.name,
      x: g.position.x,
      z: g.position.z,
      open: false,
      grow: 0,
      at,
      solid(x, z, { r = 0, w, d, yaw = 0 }, h) {
        const [wx, wz] = at(x, z);
        solids.push({ room, x: wx, z: wz, r, w, d, yaw: yaw - a, h });
      },
      patch(x, z, r, feel) {
        const [wx, wz] = at(x, z);
        patches.push({ room, x: wx, z: wz, r, ...feel });
      },
      spring(x, z, tone, mushroom) {
        const [wx, wz] = at(x, z),
          s = S.group(g, x, 0, z);
        if (mushroom) {
          S.shape(s, "tube", "#fff3df", 0, 0.25, 0, 0.9, 0.5, 0.9);
          S.shape(s, "dome", tone, 0, 0.35, 0, 2.7, 1.1, 2.7);
          for (let k = 0; k < 5; k++) S.shape(s, "ball", "#ffffff", Math.cos(k * 1.257) * 0.8, 0.72, Math.sin(k * 1.257) * 0.8, 0.42, 0.2, 0.42);
        } else {
          S.shape(s, "ball", tone, 0, 0.3, 0, 2.5, 0.75, 2.5);
          S.shape(s, "ring", "#ffffff", 0, 0.44, 0, 1.9, 1.9, 1.2, Math.PI / 2);
          S.shape(s, "ball", "#ffd23d", 0, 0.66, 0, 0.5, 0.2, 0.5);
        }
        springs.push({ room, g: S.fuse(s), x: wx, z: wz, squash: 0 });
      },
    };
    b.build(g, room);
    // Stepping stones round the edge, with gaps for the two bridges.
    const edge = S.group(g);
    for (let k = 0; k < 40; k++) {
      const q = (k / 40) * Math.PI * 2,
        [x, z] = [Math.sin(q) * (R + 0.7), Math.cos(q) * (R + 0.7)],
        gap = [1, -1].some((s) => {
          const [wx, wz] = at(x, z),
            n = angle(i + s),
            dx = Math.sin(n) * H - g.position.x,
            dz = -Math.cos(n) * H - g.position.z,
            len = Math.hypot(dx, dz),
            px = wx - g.position.x,
            pz = wz - g.position.z;
          return px * dx + pz * dz > 0 && Math.abs(px * dz - pz * dx) / len < HALF + 0.5;
        });
      if (!gap) S.shape(edge, "ball", b.edge[k % b.edge.length], x, 0.24, z, 1.25, 0.6, 0.72, 0, q);
    }
    S.fuse(edge);
    g.visible = false;
    return room;
  });
  // A bridge joins each room to the next. It appears once both are open.
  const bridges = list.map((from, i) => {
    const to = list[(i + 1) % N],
      len = Math.hypot(to.x - from.x, to.z - from.z),
      ux = (to.x - from.x) / len,
      uz = (to.z - from.z) / len,
      g = S.group(set, (from.x + to.x) / 2, 0, (from.z + to.z) / 2);
    g.rotation.y = Math.atan2(ux, uz);
    for (let k = -2; k <= 2; k++) S.slab(g, k % 2 ? "#d69a63" : "#b97a4b", 0, 0.07, k * 0.98, HALF * 2 + 0.5, 0.14, 0.86, 0.05);
    for (const s of [-1, 1])
      for (const k of [-2, 0, 2]) {
        S.shape(g, "tube", "#fff3df", s * (HALF + 0.4), 0.6, k, 0.26, 1.2, 0.26);
        S.shape(g, "ball", "#ffd23d", s * (HALF + 0.4), 1.3, k, 0.46);
      }
    S.fuse(g);
    g.visible = false;
    return { from, to, g, ux, uz, len, x: g.position.x, z: g.position.z, grow: 0, open: false };
  });
  function open(i) {
    list[i].open = true;
    for (const b of bridges) b.open = b.from.open && b.to.open;
  }
  function shut() {
    for (const o of [...list, ...bridges]) {
      o.open = o.g.visible = false;
      o.grow = 0;
    }
  }
  function animate(dt, t) {
    for (const o of [...list, ...bridges]) {
      if (!o.open || o.grow >= 1) continue;
      o.grow = Math.min(1, o.grow + dt * 1.5);
      const k = 1 - o.grow;
      o.g.visible = true;
      // Overshoots a little, like a pop-up book.
      o.g.scale.setScalar(Math.max(0.001, 1 - k * k * (1 - 2.4 * o.grow)));
    }
    for (const s of springs) {
      s.squash = Math.max(0, s.squash - dt * 3);
      s.g.scale.y = 1 - Math.sin(s.squash * 9) * s.squash * 0.6;
    }
    for (const f of ticks) f(dt, t);
  }
  const nearest = (x, z) => list.reduce((a, b) => (b.open && (!a || Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z)) ? b : a), null);
  // The nearest place somebody of this size may stand. Returns true if moved.
  function keep(o, inset) {
    let best = null,
      least = 1e9;
    const offer = (x, z) => {
      const d = Math.hypot(x - o.x, z - o.z);
      if (d < least) [best, least] = [[x, z], d];
    };
    for (const r of list) {
      if (!r.open) continue;
      const dx = o.x - r.x,
        dz = o.z - r.z,
        d = Math.hypot(dx, dz),
        most = R + 0.2 - inset;
      if (d <= most) return false;
      offer(r.x + (dx / d) * most, r.z + (dz / d) * most);
    }
    for (const b of bridges) {
      if (!b.open) continue;
      const dx = o.x - b.x,
        dz = o.z - b.z,
        along = dx * b.ux + dz * b.uz,
        side = dx * b.uz - dz * b.ux,
        wide = Math.max(0.3, HALF + 0.3 - inset),
        long = b.len / 2 - R + 2.5,
        p = Math.max(-long, Math.min(long, along)),
        q = Math.max(-wide, Math.min(wide, side));
      if (p === along && q === side) return false;
      offer(b.x + b.ux * p + b.uz * q, b.z + b.uz * p - b.ux * q);
    }
    if (best) [o.x, o.z] = best;
    return true;
  }
  const local = (s, x, z) => {
    const c = Math.cos(s.yaw),
      n = Math.sin(s.yaw),
      dx = x - s.x,
      dz = z - s.z;
    return [dx * c - dz * n, dx * n + dz * c];
  };
  // How high the ground is for feet that are already at height y.
  function ground(x, z, y) {
    let top = 0;
    for (const s of solids) {
      if (!s.room.open || s.h <= top || y < s.h - 0.35) continue;
      const [a, b] = local(s, x, z);
      if (s.r ? Math.hypot(a, b) < s.r + 0.15 : Math.abs(a) < s.w / 2 + 0.15 && Math.abs(b) < s.d / 2 + 0.15) top = s.h;
    }
    return top;
  }
  // Push out of furniture that is too tall to be standing on.
  function shove(o, r, y = 0) {
    let hit = false;
    for (const s of solids) {
      if (!s.room.open || y >= s.h - 0.35) continue;
      let [a, b] = local(s, o.x, o.z);
      if (s.r) {
        const d = Math.hypot(a, b) || 0.01,
          most = s.r + r;
        if (d >= most) continue;
        a *= most / d;
        b *= most / d;
      } else {
        const w = s.w / 2 + r - Math.abs(a),
          d = s.d / 2 + r - Math.abs(b);
        if (w <= 0 || d <= 0) continue;
        if (w < d) a += w * Math.sign(a || 1);
        else b += d * Math.sign(b || 1);
      }
      const c = Math.cos(s.yaw),
        n = Math.sin(s.yaw);
      o.x = s.x + a * c + b * n;
      o.z = s.z - a * n + b * c;
      hit = true;
    }
    return hit;
  }
  const feel = (x, z) => {
    const f = { grip: 13, slow: 1, pull: 1 };
    for (const p of patches) if (p.room.open && Math.hypot(p.x - x, p.z - z) < p.r) for (const k of ["grip", "slow", "pull"]) if (p[k]) f[k] = p[k];
    return f;
  };
  // Where to head next to get from one spot to another, over the bridges.
  function way(x, z, to) {
    const a = nearest(x, z),
      b = nearest(to.x, to.z);
    if (!a || a === b) return to;
    const hops = (s) => {
      for (let n = 0, i = a.i; n < N; n++, i = (i + s + N) % N) {
        if (i === b.i) return n;
        if (!bridges[s > 0 ? i : (i + N - 1) % N].open) return 99;
      }
      return 99;
    };
    const s = hops(1) <= hops(-1) ? 1 : -1,
      b1 = bridges[s > 0 ? a.i : (a.i + N - 1) % N],
      next = s > 0 ? b1.to : b1.from;
    return Math.hypot(b1.x - x, b1.z - z) > 2 ? b1 : next;
  }
  return { R, H, list, solids, springs, open, shut, animate, nearest, keep, shove, ground, feel, way };
};
