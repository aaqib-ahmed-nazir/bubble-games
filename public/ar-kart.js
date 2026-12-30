// Bubble Kart AR: a toy race track across your floor, with bends, bridges and
// silly items. Push the stick the way you want to drive. The kart does the
// rest. See ar.js for what a game gives back.
const KartAR = (E) => {
  const { S, set, sfx, rand, any, clamp, casts, burst, float, stick, cats, things } = E,
    HALF = 3, // half the width of the road
    STEP = 0.6, // a track is cut into pieces about this long
    solids = [],
    wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)),
    TOYS = { zoom: "🚀", yarn: "🧶", soap: "🧼", star: "⭐" };

  // ---- the tracks --------------------------------------------------------
  // Points are [degrees round from straight ahead, distance, height]. They go
  // out round you and come back, so nobody ends up dizzy.
  const paint = (g, x, z, s, tones) => tones.forEach((c, i) => S.shape(g, "disc", c, x, 0.02 + i * 0.012, z, s * (1 - i * 0.22), 0.02));
  const donut = (g, x, z, s) => {
    S.shape(g, "ring", "#e8a657", x, 0.5 * s, z, 3 * s, 3 * s, 6 * s, Math.PI / 2);
    S.shape(g, "ring", "#ff7ab8", x, 0.72 * s, z, 3 * s, 3 * s, 5 * s, Math.PI / 2);
    for (let i = 0; i < 9; i++) S.shape(g, "ball", Props.bulbs[i % 5], x + Math.cos(i * 0.7) * 1.26 * s, 1.1 * s, z + Math.sin(i * 0.7) * 1.26 * s, 0.2 * s);
  };
  const mug = (g, x, z, c) => {
    S.shape(g, "tube", c, x, 1, z, 2, 2, 2);
    S.shape(g, "tube", "#5a2f1a", x, 1.98, z, 1.7, 0.1, 1.7);
    S.shape(g, "ring", c, x + 1.15, 1, z, 1.3, 1.3, 1.5);
  };
  const flower = (g, x, z, c) => {
    S.shape(g, "tube", "#2f9a48", x, 1, z, 0.2, 2, 0.2);
    for (let k = 0; k < 6; k++) S.shape(g, "ball", c, x + Math.cos(k * 1.047) * 0.6, 2.1 + Math.sin(k * 1.047) * 0.6, z, 0.74, 0.74, 0.4);
    S.shape(g, "ball", "#fff36b", x, 2.1, z + 0.14, 0.7);
  };
  const shroom = (g, x, z, c) => {
    S.shape(g, "tube", "#fff3df", x, 0.7, z, 1, 1.4, 1);
    S.shape(g, "dome", c, x, 1.1, z, 3, 2, 3);
    for (let k = 0; k < 5; k++) S.shape(g, "ball", "#ffffff", x + Math.cos(k * 1.257) * 0.95, 1.7, z + Math.sin(k * 1.257) * 0.95, 0.5, 0.4, 0.5);
  };
  const duck = (g, x, z, s) => {
    S.shape(g, "ball", "#ffd23d", x, 0.8 * s, z, 2.7 * s, 1.6 * s, 2.3 * s);
    S.shape(g, "ball", "#ffd23d", x - 0.7 * s, 2 * s, z, 1.5 * s);
    S.shape(g, "ball", "#ff8a1f", x - 1.5 * s, 1.9 * s, z, 0.8 * s, 0.3 * s, 0.7 * s);
    for (const q of [-1, 1]) S.shape(g, "ball", "#221527", x - 1.2 * s, 2.2 * s, z + q * 0.4 * s, 0.24 * s);
  };
  const rocket = (g, x, z) => {
    S.shape(g, "tube", "#d9a468", x, 3, z, 2.4, 4.4, 2.4);
    S.shape(g, "cone", "#ff473f", x, 6.4, z, 2.8, 2.4, 2.8);
    S.shape(g, "ball", "#4cc3ff", x, 3.8, z + 1.1, 1.2, 1.2, 0.6);
    for (const s of [-1, 1]) S.slab(g, "#ff473f", x + s * 1.4, 1, z, 0.4, 2, 1.2, 0.12, 0, 0, -s * 0.25);
  };
  const block = (g, x, z, c, top) => {
    S.slab(g, c, x, 0.9, z, 1.8, 1.8, 1.8, 0.24, 0, x);
    if (top) S.slab(g, top, x, 2.5, z, 1.4, 1.4, 1.4, 0.2, 0, x + 0.5);
  };
  const TRACKS = [
    {
      name: "LIVING ROOM RUN",
      laps: 5,
      road: "#5b628c",
      kerb: ["#ff5ca8", "#ffffff"],
      song: "course0",
      line: [[0, 22], [28, 23], [54, 21.5], [72, 17], [64, 11], [42, 10.5], [20, 12], [0, 12.5], [-20, 12], [-42, 10.5], [-64, 11], [-72, 17], [-54, 21.5], [-28, 23]],
      pads: [0.16, 0.62],
      ramps: [0.36],
      decor: [
        (g, x, z) => Props.gift(S, g, x, 0, z, 2, 1.7, 2, "#e8354a", undefined, x),
        (g, x, z) => block(g, x, z, "#ffd23d", "#4cc3ff"),
        (g, x, z) => (E.xmas ? Props.pine(S, g, x, z, 1.1) : Props.lamp(S, g, x, z)),
        (g, x, z) => block(g, x, z, "#46e08a"),
        (g, x, z) => Props.gift(S, g, x, 0, z, 1.6, 2.2, 1.6, "#1f8fff", undefined, x),
        (g, x, z) => paint(g, x, z, 3, ["#ff8fc4", "#fff3df", "#ffb1d8"]),
      ],
    },
    {
      name: "PANCAKE PASS",
      laps: 5,
      road: "#8a5a3c",
      kerb: ["#ff8a3d", "#fff3df"],
      song: "course6",
      // A figure of eight, with a bridge where it crosses.
      line: [[44, 23, 0], [68, 21, 0], [82, 16, 0], [70, 10.5, 0], [50, 10, 0.6], [30, 12, 2.8], [12, 15, 4.4], [-4, 18.4, 4.4], [-20, 21.5, 2.8], [-40, 23, 0.8], [-62, 21.5, 0], [-80, 16.5, 0], [-70, 10.5, 0], [-48, 9.8, 0], [-22, 12, 0], [0, 17, 0], [20, 21.5, 0]],
      pads: [0.1, 0.36, 0.78],
      ramps: [0.68],
      decor: [(g, x, z) => donut(g, x, z, 1), (g, x, z) => mug(g, x, z, "#1f8fff"), (g, x, z) => { for (let i = 0; i < 4; i++) S.shape(g, "ball", i % 2 ? "#e8a657" : "#f2bd72", x + Math.sin(i * 2) * 0.1, 0.22 + i * 0.4, z, 2.8, 0.62, 2.8); S.slab(g, "#fff07a", x, 1.8, z, 0.7, 0.24, 0.7, 0.08); }, (g, x, z) => mug(g, x, z, "#ff5c7a"), (g, x, z) => paint(g, x, z, 3, ["#ffffff", "#ffffff", "#ffb629"])],
    },
    {
      name: "GARDEN GRAND PRIX",
      laps: 4,
      road: "#a9744a",
      kerb: ["#62c653", "#ffe14d"],
      song: "course1",
      line: [[0, 21, 0], [18, 23, 1.6], [36, 22, 2.6], [54, 20, 1], [72, 22.5, 0], [92, 21, 0], [102, 15.5, 0], [90, 10.5, 0], [68, 11, 0], [50, 14, 1.4], [30, 12.5, 2.2], [10, 10, 1], [-12, 11, 0], [-32, 14, 0], [-54, 12, 0], [-78, 10.5, 0], [-98, 11.5, 0], [-104, 17, 0], [-90, 21.5, 0], [-66, 21, 1.6], [-44, 23, 1.8], [-20, 21, 0]],
      pads: [0.2, 0.47, 0.76],
      ramps: [0.3, 0.62],
      decor: [(g, x, z) => flower(g, x, z, "#ff6fae"), (g, x, z) => shroom(g, x, z, "#e8354a"), (g, x, z) => Props.pine(S, g, x, z, 1.1, E.xmas), (g, x, z) => flower(g, x, z, "#a457f0"), (g, x, z) => { S.shape(g, "tube", "#8a5430", x, 0.6, z, 2.2, 1.2, 2.2); S.shape(g, "tube", "#e7bd85", x, 1.21, z, 1.9, 0.06, 1.9); }],
    },
    {
      name: "MOON LOOP",
      laps: 4,
      road: "#6f69a8",
      kerb: ["#c9c4e8", "#8f7bff"],
      song: "course3",
      // Not much gravity, so the jumps go on and on.
      pull: 0.45,
      line: [[0, 22, 0], [22, 20, 1.2], [44, 22.5, 2.4], [66, 20, 1.2], [88, 22.5, 0], [112, 21, 0], [122, 15.5, 0], [108, 10.5, 0], [84, 11.5, 0], [60, 13.5, 1.6], [36, 11, 0.6], [12, 13, 0], [-12, 10.5, 0], [-38, 12.5, 1.6], [-62, 10.5, 0.4], [-88, 13, 0], [-110, 10.5, 0], [-122, 15.5, 0], [-110, 21.5, 0], [-84, 21, 0], [-58, 23, 1.6], [-30, 20.5, 0.6]],
      pads: [0.14, 0.5],
      ramps: [0.26, 0.4, 0.74, 0.9],
      decor: [(g, x, z) => { S.shape(g, "tube", "#7d78a6", x, 0.8, z, 2.4, 1.6, 2.4); S.shape(g, "tube", "#c9c4e8", x, 1.62, z, 2.2, 0.08, 2.2); }, (g, x, z) => rocket(g, x, z), (g, x, z) => S.shape(g, "star", S.mat("#ffe14d", { glow: 0.8 }), x, 2.6, z, 1.8), (g, x, z) => paint(g, x, z, 3.4, ["#8b86b5", "#a9a4cc", "#7d78a6"]), (g, x, z) => { S.shape(g, "tube", "#ffffff", x, 1.8, z, 0.14, 3.6, 0.14); S.slab(g, "#ff5ca8", x + 0.9, 3, z, 1.7, 1.1, 0.12, 0.05); }],
    },
    {
      name: "BATHTUB BAY",
      laps: 4,
      road: "#3fa9dc",
      kerb: ["#ffffff", "#ff8fc4"],
      song: "course2",
      // Wet, so it slides. It goes almost all the way round you.
      grip: 3.4,
      line: [[46, 23, 0], [72, 20.5, 0], [98, 23, 0], [124, 22, 0], [140, 16.5, 0], [126, 11, 0], [100, 12, 0], [74, 10.5, 0], [50, 10.5, 0.6], [30, 12, 2.8], [12, 15, 4.4], [-4, 18.4, 4.4], [-20, 21.5, 2.8], [-42, 23, 0.8], [-68, 20.5, 0], [-94, 22.5, 0], [-122, 22, 0], [-140, 16.5, 0], [-126, 11, 0], [-98, 12.5, 0], [-72, 10.5, 0], [-46, 10.5, 0], [-22, 12, 0], [0, 17, 0], [20, 21.5, 0]],
      pads: [0.12, 0.42, 0.8],
      ramps: [0.24, 0.66],
      decor: [(g, x, z) => duck(g, x, z, 1), (g, x, z) => { for (let i = 0; i < 8; i++) S.shape(g, "ball", i % 3 ? "#ffffff" : "#e2f6ff", x + Math.sin(i * 2.4) * 0.9, 0.4 + (i % 3) * 0.4, z + Math.cos(i * 1.7) * 0.8, 1.1); }, (g, x, z) => { S.shape(g, "tube", "#a457f0", x, 1.5, z, 1.5, 3, 1.5); S.shape(g, "tube", "#ffffff", x, 3.3, z, 0.8, 0.6, 0.8); }, (g, x, z) => { S.slab(g, "#ff8fc4", x, 0.6, z, 2.6, 1.2, 1.7, 0.4, 0, x); S.slab(g, "#ffd3e8", x, 1.16, z, 1.7, 0.12, 0.9, 0.05, 0, x); }, (g, x, z) => duck(g, x, z, 0.6)],
    },
  ];
  const chevron = S.sketch(128, 128, (c) => {
      c.fillStyle = "#ff8a1f";
      c.roundRect(4, 4, 120, 120, 18);
      c.fill();
      c.strokeStyle = "#fff36b";
      c.lineWidth = 17;
      c.lineJoin = "round";
      for (const y of [44, 82, 120]) {
        c.beginPath();
        c.moveTo(24, y);
        c.lineTo(64, y - 32);
        c.lineTo(104, y);
        c.stroke();
      }
    }),
    pad = S.picture(chevron, { lit: true }),
    query = S.picture(
      S.sketch(128, 128, (c) => {
        const g = c.createLinearGradient(0, 0, 128, 128);
        ["#ff5ca8", "#ffd23d", "#46e08a", "#4cc3ff"].forEach((t, i) => g.addColorStop(i / 3, t));
        c.fillStyle = g;
        c.fillRect(0, 0, 128, 128);
        c.fillStyle = "#fff";
        c.strokeStyle = "#14204a";
        c.lineWidth = 12;
        c.lineJoin = "round";
        c.font = "100px Title";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.strokeText("?", 64, 70);
        c.fillText("?", 64, 70);
      }),
      { lit: true, alpha: false },
    );

  // Turns a list of points into a road, everything on it and the scenery.
  function lay(def) {
    // The starting line is always straight ahead of you.
    const line = def.line.map(([a, r, y = 0]) => [((a - def.line[0][0]) * Math.PI) / 180, r, y]),
      round = (list) => Object.assign(new THREE.CatmullRomCurve3(list, true), { arcLengthDivisions: 1200 }),
      soft = round(line.map(([a, r, y]) => new THREE.Vector3(Math.sin(a) * r, y, -Math.cos(a) * r))).getSpacedPoints(300).slice(0, 300);
    // Irons out any bend too tight for the road.
    for (let k = 0; k < 50; k++) soft.map((p, i) => soft[(i + 299) % 300].clone().add(soft[(i + 1) % 300]).multiplyScalar(0.25).addScaledVector(p, 0.5)).forEach((p, i) => soft[i].copy(p));
    const curve = round(soft),
      n = Math.round(curve.getLength() / STEP),
      pts = curve.getSpacedPoints(n).slice(0, n),
      g = S.group(set),
      road = pts.map((p, i) => {
        const a = pts[(i + n - 1) % n],
          b = pts[(i + 1) % n],
          d = Math.hypot(b.x - a.x, b.z - a.z);
        // u is the way along. The right-hand side is (-uz, ux).
        return { x: p.x, y: Math.max(0, p.y) + 0.07, z: p.z, ux: (b.x - a.x) / d, uz: (b.z - a.z) / d };
      }),
      pos = [],
      col = [],
      idx = [],
      ink = new THREE.Color();
    // Each strip runs all the way round: kerb, road, kerb, and the sides.
    const strip = (from, to, dip, tone) => {
      const base = pos.length / 3;
      for (let i = 0; i <= n; i++) {
        const q = road[i % n];
        for (const [lat, y] of [[from, 0], [to, dip]]) pos.push(q.x - q.uz * lat, Math.max(0.01, q.y + y), q.z + q.ux * lat);
        ink.set(tone(i % n));
        for (let k = 0; k < 2; k++) col.push(ink.r, ink.g, ink.b);
        if (i < n) idx.push(base + i * 2, base + i * 2 + 1, base + i * 2 + 2, base + i * 2 + 1, base + i * 2 + 3, base + i * 2 + 2);
      }
    };
    const kerb = (i) => def.kerb[Math.floor(i / 3) % 2];
    strip(-HALF, HALF, 0, () => def.road);
    strip(-HALF - 0.55, -HALF, 0, kerb);
    strip(HALF, HALF + 0.55, 0, kerb);
    strip(-HALF - 0.55, -HALF - 0.55, -0.5, () => "#2c2348");
    strip(HALF + 0.55, HALF + 0.55, -0.5, () => "#2c2348");
    const geo = S.keep(new THREE.BufferGeometry());
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const top = new THREE.Mesh(geo, S.keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: def.grip ? 0.25 : 0.8, side: THREE.DoubleSide })));
    top.castShadow = top.receiveShadow = true;
    g.add(top);
    const yaw = (q) => Math.atan2(q.ux, q.uz),
      tilt = (i) => Math.atan2(road[(i + 2) % n].y - road[(i + n - 2) % n].y, STEP * 4),
      // Something flat or upright, standing on the road.
      put = (i, lat = 0, y = 0) => {
        const q = road[i % n],
          o = S.group(g, q.x - q.uz * lat, q.y + y, q.z + q.ux * lat);
        o.rotation.set(-tilt(i), yaw(q), 0, "YXZ");
        return o;
      };
    const bits = S.group(g);
    // White dashes, legs under the bridges, and the chequered line.
    for (let i = 0; i < n; i += 7) {
      const o = put(i, 0, 0.02);
      S.slab(o, "#ffffff", 0, 0, 0, 0.16, 0.03, 1.5, 0.01);
      bits.attach(o);
      if (road[i].y > 1)
        for (const s of [-1, 1]) {
          const q = road[i],
            x = q.x - q.uz * s * (HALF + 0.1),
            z = q.z + q.ux * s * (HALF + 0.1);
          // Never a leg in the middle of the road underneath.
          if (road.some((r, k) => Math.min(Math.abs(k - i), n - Math.abs(k - i)) > 14 && Math.hypot(r.x - x, r.z - z) < HALF + 0.8)) continue;
          S.shape(bits, "tube", "#fff3df", x, q.y / 2 - 0.1, z, 0.4, q.y - 0.2, 0.4);
        }
    }
    const flag = put(0, 0, 0.03);
    for (let i = 0; i < 24; i++) S.shape(flag, "cube", (i + Math.floor(i / 8)) % 2 ? "#ffffff" : "#1b2140", -HALF + 0.375 + (i % 8) * 0.75, 0, (Math.floor(i / 8) - 1) * 0.6, 0.75, 0.03, 0.6);
    bits.attach(flag);
    // The sign stands behind the line and faces you.
    const sign = S.group(g, road[0].x, 0, road[0].z - HALF - 2.4);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) S.shape(sign, "tube", i % 2 ? "#ffffff" : "#ff4635", s * 4.4, 0.4 + i * 0.8, 0, 0.5, 0.8, 0.5);
    Props.bunting(S, sign, [-4.4, 4.9, 0.1], [4.4, 4.9, 0.1], 10, 0.5);
    S.fuse(sign);
    S.shape(sign, "cube", S.board("BUBBLE KART", "#102451", "#ffde19"), 0, 3.1, 0, 8.6, 2, 0.3);
    // Scenery goes wherever there is a gap, in the same places every time.
    let made = 0;
    const spots = [[road[0].x - 3, sign.position.z], [road[0].x + 3, sign.position.z]],
      ends = line.map((p) => p[0]),
      low = Math.min(...ends) - 0.25,
      wide = Math.max(...ends) + 0.25 - low;
    for (let i = 0; i < 400 && made < 22; i++) {
      const a = low + ((i * 0.618) % 1) * wide,
        r = 13 + ((i * 0.387) % 1) * 17,
        x = Math.sin(a) * r,
        z = -Math.cos(a) * r;
      if (road.some((q) => Math.hypot(q.x - x, q.z - z) < HALF + 2.4) || spots.some(([a, b]) => Math.hypot(a - x, b - z) < 5)) continue;
      spots.push([x, z]);
      const o = S.group(bits);
      def.decor[made++ % def.decor.length](o, x, z);
    }
    S.fuse(bits);
    const at = (f) => Math.round(f * n) % n;
    const pads = def.pads.map((f) => {
      const o = put(at(f), 0, 0.05);
      for (const z of [-0.9, 0.9]) S.shape(o, "plane", pad, 0, 0, z, 2.4, 1.7, 1, -Math.PI / 2, 0, Math.PI);
      return at(f);
    });
    const ramps = def.ramps.map((f) => {
      const o = put(at(f));
      S.slab(o, "#ffd23d", 0, 0.32, 0.1, HALF * 2 - 0.4, 0.24, 2.6, 0.08, -0.3);
      for (const x of [-1.8, 0, 1.8]) S.slab(o, "#ff5ca8", x, 0.36, 0.1, 0.7, 0.24, 2.62, 0.08, -0.3);
      S.slab(o, "#d69a63", 0, 0.3, 1.1, HALF * 2 - 0.6, 0.6, 0.3, 0.08);
      S.fuse(o);
      return at(f);
    });
    // Item boxes in rows of three, and fish to pick up along the way.
    const goods = [];
    for (const f of [0.07, 0.3, 0.55, 0.84])
      for (const lat of [-1.9, 0, 1.9]) {
        const o = put(at(f), lat, 1);
        S.shape(o, "cube", query, 0, 0, 0, 1.2);
        goods.push({ g: o, i: at(f), lat, wait: 0 });
      }
    for (let k = 0; k < 7; k++) {
      const f = 0.12 + k * 0.125;
      for (let j = 0; j < 3; j++) {
        const i = (at(f) + j * 4) % n,
          lat = Math.sin(k * 2.2) * 2 + (j - 1) * 0.5,
          o = put(i, lat, 0.9);
        o.add(casts.fish.clone());
        goods.push({ g: o, i, lat, wait: 0, fish: true });
      }
    }
    const vacs = (E.level > 5 ? [0.45, 0.93] : [0.45]).map((f, k) => {
      const v = { i: at(f), g: S.group(g).add(casts[k ? "gold" : "robot"].clone()), t: k * 2, lat: 0 };
      return v;
    });
    return { def, g, road, n, pads, ramps, goods, vacs, laps: def.laps };
  }

  // ---- karts -------------------------------------------------------------
  function chassis(tone) {
    const g = S.group(null),
      black = "#191d33",
      s = 0.075,
      b = (kind, c, x, y, z, w, h, d, rx = 0, rz = 0) => S.shape(g, kind, c, x * s, y * s, z * s, w * s, h * s, d * s, rx, 0, rz);
    b("cube", black, 0, 4, 0, 20, 4, 27);
    b("ball", tone, 0, 7, -1, 24, 11, 36);
    b("cube", tone, 0, 8, 10, 20, 8, 9);
    b("cube", "#fff9da", 0, 8, 14.6, 7, 5, 0.6);
    b("cube", "#232745", 0, 4, -17, 22, 2, 3);
    b("ring", black, 0, 14, -9, 9, 9, 9, -0.6);
    b("cube", tone, 0, 17, 15, 24, 1.6, 6);
    for (const q of [-1, 1]) {
      for (const z of [-10, 10]) {
        b("tube", black, 11.5 * q, 5, z, 11, 6, 11, 0, Math.PI / 2);
        b("tube", "#ffbe16", 14.6 * q, 5, z, 6, 0.5, 6, 0, Math.PI / 2);
      }
      b("tube", "#9db0c4", q * 6, 5, 16, 4, 6, 4, Math.PI / 2);
      b("cube", black, q * 8, 13, 15, 1.5, 7, 1.5);
      b("ball", "#fff7cb", q * 8, 9, -14, 5, 4, 5);
    }
    return S.fuse(g);
  }
  const yarn = S.group(null);
  S.shape(yarn, "ball", "#ff5ca8", 0, 0, 0, 1.3);
  for (const [x, y] of [[0, 0], [1, 0.5], [0.5, 1.2]]) S.shape(yarn, "ring", "#ffb1d8", 0, 0, 0, 1.5, 1.5, 1, x, y);
  S.fuse(yarn);
  const soap = S.group(null);
  S.slab(soap, "#ffffff", 0, 0.06, 0, 2, 0.12, 1.7, 0.05);
  S.slab(soap, "#ff8fc4", 0, 0.42, 0, 1.3, 0.6, 0.9, 0.25, 0, 0.4);
  for (let i = 0; i < 5; i++) S.shape(soap, "ball", "#dff6ff", Math.cos(i * 1.26) * 0.8, 0.3, Math.sin(i * 1.26) * 0.7, 0.5);
  S.fuse(soap);

  let me,
    T = null,
    loose = [],
    place = 1,
    over = 0;
  const made = [],
    span = (d) => ((((d % T.n) + T.n * 1.5) % T.n) - T.n / 2);
  // Where a kart is: which piece of road, how far across, and how high.
  function find(p) {
    let best = p.i,
      least = 1e9;
    for (let k = -7; k <= 7; k++) {
      const i = (p.i + k + T.n) % T.n,
        q = T.road[i],
        d = (q.x - p.x) ** 2 + (q.z - p.z) ** 2;
      if (d < least) [best, least] = [i, d];
    }
    p.gone += span(best - p.i);
    p.i = best;
    const q = T.road[best],
      dx = p.x - q.x,
      dz = p.z - q.z,
      along = dx * q.ux + dz * q.uz,
      r = T.road[(best + (along > 0 ? 1 : T.n - 1)) % T.n];
    p.lat = -dx * q.uz + dz * q.ux;
    p.high = q.y + (r.y - q.y) * Math.min(1, Math.abs(along) / STEP);
    return q;
  }
  const spot = (i, lat) => {
    const q = T.road[(Math.round(i) + T.n * 9) % T.n];
    return { x: q.x - q.uz * lat, y: q.y, z: q.z + q.ux * lat };
  };
  const top = (p) => 9.2 * (p.me ? 1 : p.pace) * (1 + Math.min(10, p.fish) * 0.012) * (p.star > 0 ? 1.3 : 1);
  function spin(p, by) {
    if (p.star > 0 || p.spin > 0 || p.safe > 0) return false;
    p.spin = 1.1;
    p.safe = 2.4;
    p.boost = 0;
    p.fish = Math.max(0, p.fish - 3);
    burst(p.x, p.y + 1, p.z, ["#ffd23d", "#ffffff", p.color], 18);
    if (p.me) {
      sfx.bonk();
      sfx.sad();
      navigator.vibrate?.(200);
      float(any(["SPLAT!", "BONK!", "WHOOPS!"]));
    } else if (by?.me) {
      sfx.ding();
      float("GOT " + p.name.toUpperCase() + "!");
    }
    return true;
  }
  function zoom(p, t) {
    p.boost = Math.max(p.boost, t);
    if (!p.me) return;
    sfx.dash();
    navigator.vibrate?.(30);
  }
  function use(p) {
    const kind = p.item;
    p.item = "";
    if (kind === "zoom") return zoom(p, 1.7);
    if (kind === "star") {
      p.star = 5;
      if (p.me) {
        sfx.power();
        float("SUPER STAR!");
      }
      return;
    }
    const g = (kind === "yarn" ? yarn : soap).clone(),
      side = kind === "yarn" ? 3 : -4;
    set.add(g);
    loose.push({ kind, g, by: p, i: p.i + side, lat: p.lat, t: 0 });
    if (p.me) kind === "yarn" ? sfx.throw() : sfx.place();
  }
  function roll(dt) {
    for (const o of [...loose]) {
      o.t += dt;
      if (o.kind === "yarn") {
        o.i += (dt * 19) / STEP;
        // It leans towards whoever is next in front.
        const prey = cats.filter((p) => p !== o.by && Math.abs(span(p.i - o.i) - 8) < 16).sort((a, b) => Math.abs(span(a.i - o.i)) - Math.abs(span(b.i - o.i)))[0];
        if (prey) o.lat += clamp(prey.lat - o.lat, -dt * 5, dt * 5);
      }
      const at = spot(o.i, o.lat);
      o.g.position.set(at.x, at.y + (o.kind === "yarn" ? 0.65 : 0), at.z);
      if (o.kind === "yarn") o.g.rotation.x += dt * 14;
      o.g.scale.setScalar(Math.min(1, o.t * 6));
      let done = o.t > (o.kind === "yarn" ? 6 : 25);
      for (const p of cats)
        if (!done && (p !== o.by || (o.kind === "soap" && o.t > 1)) && Math.hypot(p.x - at.x, p.z - at.z) < 1.5 && Math.abs(p.y - at.y) < 1.4) {
          spin(p, o.by);
          done = true;
        }
      if (!done) continue;
      burst(at.x, at.y + 0.6, at.z, ["#ff5ca8", "#ffffff"], 8);
      set.remove(o.g);
      loose.splice(loose.indexOf(o), 1);
    }
  }
  // Rivals look a little way ahead, keep to a lane and dodge what they can.
  function think(p, dt) {
    const speed = Math.hypot(p.vx, p.vz),
      far = 4 + Math.round(speed * 0.55);
    if ((p.mind -= dt) < 0) {
      p.mind = rand(1, 2.6);
      p.lane = rand(-2, 2);
      const box = !p.item && T.goods.find((b) => !b.fish && b.wait <= 0 && span(b.i - p.i) > 5 && span(b.i - p.i) < 30 && Math.abs(b.lat - p.lat) < 2.5);
      if (box) p.lane = box.lat;
    }
    let lane = p.lane;
    for (const o of [...loose, ...T.vacs]) {
      const d = span(o.i - p.i);
      if (o.by !== p && d > 0 && d < 14 && Math.abs(o.lat - lane) < 1.7 && p.wise > 0.4) lane = o.lat > 0 ? o.lat - 2.2 : o.lat + 2.2;
    }
    for (const o of things) if (o.at && Math.abs(o.at.lat) < HALF + 1.4 && span(o.at.i - p.i) > -2 && span(o.at.i - p.i) < 16) lane = o.at.lat > 0 ? Math.min(lane, o.at.lat - 2.4) : Math.max(lane, o.at.lat + 2.4);
    const to = spot(p.i + far, clamp(lane, -2.4, 2.4)),
      d = Math.hypot(to.x - p.x, to.z - p.z) || 1;
    if (p.item && (p.hold -= dt) < 0) {
      const ahead = cats.some((q) => q !== p && span(q.i - p.i) > 3 && span(q.i - p.i) < 34),
        behind = cats.some((q) => q !== p && span(p.i - q.i) > 3 && span(p.i - q.i) < 20);
      if (p.item === "yarn" ? ahead : p.item === "soap" ? behind : true) use(p);
      else p.hold = 1;
    }
    return [(to.x - p.x) / d, (to.z - p.z) / d];
  }
  function drive(p, dt) {
    p.boost -= dt;
    p.star -= dt;
    p.safe -= dt;
    const [mx, mz] = p.me && !p.done ? E.steer() : think(p, dt),
      push = Math.min(1, Math.hypot(mx, mz)),
      q = T.road[p.i],
      along = Math.atan2(q.ux, q.uz),
      off = Math.abs(p.lat) > HALF + 0.1;
    if (p.spin > 0) {
      p.spin -= dt;
      p.v *= Math.exp(-dt * 3);
      p.whirl += dt * 13;
    } else {
      p.whirl = 0;
      let turned = 0;
      if (push > 0.1) {
        // Heads where the stick points, with a gentle pull along the road.
        let want = Math.atan2(mx, mz);
        const lean = wrap(along - want);
        if (Math.abs(lean) < 1.2) want += lean * (p.me ? 0.35 : 0);
        turned = wrap(want - p.yaw);
        p.yaw += clamp(turned, -dt * 4.2, dt * 4.2);
      }
      // Long bends make sparks. Straighten up and they become a boost.
      if (Math.abs(turned) > 0.16 && p.v > 6 && !p.air) p.drift += dt;
      else if (p.drift > 0.55) {
        zoom(p, 0.55);
        p.drift = 0;
      } else p.drift = Math.max(0, p.drift - dt * 2);
      if (p.drift > 0.55 && Math.random() < dt * 30) burst(p.x - Math.sin(p.yaw), p.y + 0.3, p.z - Math.cos(p.yaw), ["#4cc3ff", "#ffe14d"], 1);
      const most = top(p) * push * (off && p.star <= 0 ? 0.6 : 1) * (p.boost > 0 ? 1.5 : 1);
      p.v += (most - p.v) * Math.min(1, dt * (p.boost > 0 ? 6 : most > p.v ? 1.9 : 2.6));
    }
    const grip = Math.min(1, dt * (p.air ? 1.5 : T.def.grip || 8));
    p.vx += (Math.sin(p.yaw) * p.v - p.vx) * grip;
    p.vz += (Math.cos(p.yaw) * p.v - p.vz) * grip;
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    const before = p.i,
      r = find(p),
      edge = HALF + (p.high > 0.6 ? -0.2 : 0.6);
    // Soft walls. You never fall off or get lost.
    if (Math.abs(p.lat) > edge) {
      const over = p.lat - Math.sign(p.lat) * edge;
      p.x += r.uz * over;
      p.z -= r.ux * over;
      p.lat -= over;
      const out = -p.vx * r.uz + p.vz * r.ux;
      if (out * over > 0) {
        p.vx += r.uz * out;
        p.vz -= r.ux * out;
        p.v *= Math.exp(-dt * 1.2);
      }
    }
    for (const o of things) {
      const dx = p.x - o.block.x,
        dz = p.z - o.block.z,
        d = Math.hypot(dx, dz) || 0.01;
      if (d > 1.8) continue;
      p.x += (dx / d) * (1.8 - d);
      p.z += (dz / d) * (1.8 - d);
      if (p.v > 5) burst(p.x, p.y + 0.6, p.z, ["#ffffff"], 2);
      p.v *= Math.exp(-dt * 4);
    }
    const crossed = (i) => span(i - before) > 0 && span(p.i - i) >= 0 && span(i - before) < 9;
    if (!p.air) for (const i of T.pads) if (crossed(i) && Math.abs(p.lat) < 1.7) zoom(p, 1);
    for (const i of T.ramps)
      if (!p.air && crossed(i)) {
        p.vy = 8.5 * Math.sqrt(T.def.pull ? 0.6 : 1);
        p.air = true;
        if (p.me) {
          sfx.jump();
          navigator.vibrate?.(25);
        }
      }
    if (p.air) {
      p.vy -= dt * 24 * (T.def.pull || 1);
      p.y += p.vy * dt;
      if (p.y <= p.high) {
        p.air = false;
        if (p.me) sfx.land();
        burst(p.x, p.high + 0.2, p.z, ["#ffffff"], 5);
      }
    }
    if (!p.air) {
      p.y = p.high;
      p.vy = 0;
    }
    for (const b of T.goods) {
      if (b.wait > 0 || Math.hypot(b.g.position.x - p.x, b.g.position.z - p.z) > 1.35 || Math.abs(b.g.position.y - p.y) > 2) continue;
      if (b.fish) {
        if (!p.me && Math.random() < 0.5) continue;
        b.wait = 6;
        p.fish = Math.min(10, p.fish + 1);
        if (p.me) sfx.coin();
      } else {
        b.wait = 3;
        burst(b.g.position.x, b.g.position.y, b.g.position.z, ["#ff5ca8", "#ffd23d", "#4cc3ff"], 14);
        if (!p.item) {
          // The further back, the better the present.
          p.item = any(p.rank === 1 ? ["soap", "soap", "zoom", "yarn"] : p.rank === 4 ? ["star", "zoom", "yarn"] : ["zoom", "yarn", "yarn", "soap", "star"]);
          p.hold = rand(0.8, 3);
        }
        if (p.me) sfx.ding();
      }
    }
    if (p.me && !p.done && stick.act > 0 && p.item && p.spin <= 0) {
      stick.act = 0;
      use(p);
    }
    const lap = Math.floor(p.gone / T.n);
    if (lap > p.lap) {
      p.lap = lap;
      if (lap >= T.laps && !p.done) {
        p.done = E.time;
        p.took = E.time - E.began;
        p.score = 5 - p.rank;
        burst(p.x, p.y + 2, p.z, ["#ff5ca8", "#ffd23d", "#4cc3ff", "#46e08a"], 40);
      } else if (p.me && lap > 0 && !p.done) {
        float(lap === T.laps - 1 ? "FINAL LAP!" : "LAP " + (lap + 1));
        sfx.go();
        if (lap === T.laps - 1) sfx.music(T.def.song, 1.12);
      }
    }
  }
  function sit(p) {
    p.rig.root.position.set(0, p.seat, 0.1);
    p.rig.root.rotation.y = 0;
  }
  function show(p, dt) {
    const r = T.road[p.i],
      n = T.road[(p.i + 3) % T.n],
      slope = p.air ? clamp(-p.vy * 0.04, -0.4, 0.4) : -Math.atan2(n.y - r.y, STEP * 3) * Math.cos(p.yaw - Math.atan2(r.ux, r.uz)),
      wobble = p.star > 0 ? 1.15 + Math.sin(E.time * 16) * 0.05 : 1;
    p.kart.position.set(p.x, p.y, p.z);
    p.kart.rotation.set(-slope, p.yaw + Math.PI + p.whirl, 0, "YXZ");
    p.kart.rotation.z += (clamp(p.drift, 0, 0.6) * 0.25 - p.kart.rotation.z) * 0.2;
    p.kart.scale.setScalar(wobble);
    p.flame.visible = p.boost > 0;
    p.flame.scale.setScalar(0.8 + Math.sin(E.time * 50) * 0.25);
    p.glow.visible = p.star > 0;
    if (p.glow.visible) p.glow.rotation.y = E.time * 6;
    sit(p);
    p.rig.animate(E.time, dt, { pose: p.spin > 0 ? "stun" : p.done || p.star > 0 ? "cheer" : "sit", happy: p.boost > 0 });
  }
  function hoover(dt) {
    for (const v of T.vacs) {
      v.t += dt;
      const was = v.lat;
      v.lat = Math.sin(v.t * (0.7 + E.level * 0.04)) * 2.3;
      const at = spot(v.i, v.lat),
        q = T.road[v.i];
      v.g.position.set(at.x, at.y, at.z);
      v.g.rotation.y = Math.atan2(-q.uz * (v.lat - was), q.ux * (v.lat - was));
      for (const p of cats) if (Math.hypot(p.x - at.x, p.z - at.z) < 1.8 && Math.abs(p.y - at.y) < 1 && (p.star > 0 || spin(p))) burst(at.x, at.y + 1, at.z, ["#cfcae0", "#ffffff"], 8);
    }
  }
  function play(dt) {
    E.began ||= E.time;
    for (const p of cats) {
      // Whoever is far behind tries harder. Whoever is far ahead takes it easy.
      const d = p.gone - me.gone;
      p.pace = p.base * (1 + clamp(-d / T.n, -0.12, 0.16) * 0.9);
      drive(p, dt);
    }
    // Karts bounce off each other. A star sends the other one spinning.
    for (const p of cats)
      for (const q of cats) {
        const dx = p.x - q.x,
          dz = p.z - q.z,
          d = Math.hypot(dx, dz) || 0.01;
        if (p === q || d > 1.75 || Math.abs(p.y - q.y) > 1.5) continue;
        p.x += (dx / d) * (1.75 - d) * 0.5;
        p.z += (dz / d) * (1.75 - d) * 0.5;
        if (q.star > 0) spin(p, q);
      }
    roll(dt);
    hoover(dt);
    const order = [...cats].sort((a, b) => (a.done || 1e9) - (b.done || 1e9) || b.gone - a.gone);
    order.forEach((p, i) => (p.rank = i + 1));
    if (me.rank < place && E.time - E.began > 4 && !me.done) sfx.pop(2);
    place = me.rank;
    for (const p of cats) show(p, dt);
    // Driving the wrong way round is allowed, but somebody should say so.
    const r = T.road[me.i];
    me.lost = me.vx * r.ux + me.vz * r.uz < -2 ? me.lost + dt : 0;
    if (me.lost > 1.2) {
      me.lost = -1;
      float("WRONG WAY!");
      sfx.wrong();
    }
    const rest = cats.filter((p) => !p.me && !p.done).length;
    if (!me.done && rest) return;
    if (!me.done) me.took = null;
    cats.sort((a, b) => a.rank - b.rank);
    for (const p of cats) p.dance = p.rank === 1 ? "cheer" : "sit";
    E.end(["1st!", "2nd!", "3rd!", "4th!"][me.rank - 1]);
  }
  function reset() {
    me = cats[0];
    for (const o of loose.splice(0)) set.remove(o.g);
    if (T) T.g.visible = false;
    const k = (E.level - 1) % TRACKS.length;
    T = made[k] ??= lay(TRACKS[k]);
    T.g.visible = true;
    game.song = T.def.song;
    game.place = `${T.def.name}. ${T.laps} laps. Put the track on your floor`;
    for (const b of T.goods) b.wait = 0;
    E.began = 0;
    E.left = 999;
    place = 4;
    // You start at the back, on the outside, with everything to play for.
    [...cats].reverse().forEach((p, i) => {
      if (!p.kart) {
        p.kart = S.group(set);
        p.kart.add(chassis(p.color), p.rig.root);
        p.flame = S.group(p.kart, 0, 0.4, 1.7);
        for (const x of [-0.45, 0.45]) S.shape(p.flame, "cone", S.mat("#ffb01f", { glow: 0.9 }), x, 0, 0, 0.4, 1.1, 0.4, Math.PI / 2);
        p.glow = S.group(p.kart, 0, 1.2, 0);
        for (let j = 0; j < 5; j++) S.shape(p.glow, "star", S.mat("#ffe14d", { glow: 0.8 }), Math.cos(j * 1.257) * 1.7, Math.sin(j * 2) * 0.5, Math.sin(j * 1.257) * 1.7, 0.7);
        p.seat = 0.5;
      }
      const at = spot(-5 - i * 3, i % 2 ? 1.5 : -1.5),
        q = T.road[(T.n - 5 - i * 3) % T.n];
      const rival = cats.indexOf(p) - 1;
      Object.assign(p, at, { i: T.n - 5 - i * 3, gone: -5 - i * 3, lat: 0, high: 0, yaw: Math.atan2(q.ux, q.uz), v: 0, whirl: 0, drift: 0, spin: 0, boost: 0, star: 0, safe: 0, fish: 0, item: "", hold: 0, lap: -1, done: 0, took: 0, rank: i + 1, lane: 0, mind: 0, lost: 0, wise: rand(0, 1) + E.level * 0.08, pace: 1 });
      // Rivals start gentle and end up faster than you.
      p.base = Math.min(1.03, 0.77 + E.level * 0.02) - rival * 0.025;
      find(p);
      show(p, 0.016);
    });
  }
  const game = {
    title: "Bubble Kart AR",
    intro: "A toy race track is about to unroll <b>across your floor</b>. Push the stick <b>the way you want to drive</b>. Grab <b>?</b> boxes, tap the big button to use what you get, and finish <b>first</b>!",
    real: "Anything real on the track? Tap where it touches the floor and karts will drive round it",
    saves: ["bubble-ar-kart-level", "bubble-ar-kart-best"],
    pose: "sit",
    solids,
    home: null,
    fits: () => true,
    clear(x, z) {},
    reset,
    play,
    // Until the lights go green, and after the flag, karts sit where they are.
    idle(dt) {
      cats.forEach(sit);
      if (phase !== "over") return;
      for (const p of cats) {
        p.v *= Math.exp(-dt * 1.5);
        drive(p, dt * 0.6);
        p.kart.position.set(p.x, p.y, p.z);
        p.kart.rotation.y = p.yaw + Math.PI;
      }
    },
    animate(dt) {
      for (const b of T.goods) {
        b.wait -= dt;
        b.g.visible = b.wait <= 0;
        b.g.rotation.y += dt * 2;
      }
    },
    points: () => ["🥇 1st", "🥈 2nd", "🥉 3rd", "4th"][me.rank - 1],
    clock: () => `Lap ${clamp(me.lap + 1, 1, T.laps)}/${T.laps}`,
    act: () => TOYS[me.item] || "?",
    tag(p) {
      p.tag.textContent = p.rank + " " + p.name;
      return true;
    },
    result(level) {
      const won = cats[0] === me,
        time = (s) => (s ? s.toFixed(1) + "s" : "");
      return {
        won,
        title: won ? "You win!" : me.rank === 2 ? "So close!" : "Good race!",
        next: "Next track: " + TRACKS[level % TRACKS.length].name.toLowerCase().replace(/\b./g, (c) => c.toUpperCase()) + ".",
        // Quicker is better, and every track has its own best.
        score: me.took ? -me.took : -999,
        show: (n) => (n < -900 ? "none yet" : time(-n)),
        key: "bubble-ar-kart-best-" + ((level - 1) % TRACKS.length),
        text: me.took ? `I drove ${T.def.name.toLowerCase().replace(/\b./g, (c) => c.toUpperCase())} in ${time(me.took)} in Bubble Kart AR. There is a race track on my floor. Beat me:` : "There is a race track on my floor. Race me in Bubble Kart AR:",
        row: (p) => time(p.took),
      };
    },
  };
  return game;
};
