// Bubble Ops. Two teams of toy-sized pets fight over a giant living room with
// soap blasters. Every person gets their own first-person window on the TV.
Party.add("ops", (G) => {
  const HX = 21,
    HZ = 15,
    STEP = 0.72,
    EYE = 1.95;
  const xmas = G.season === "xmas";
  const teams = [
    { name: "Toe Beans", color: "#ff5c8a", pops: 0, eyes: 0 },
    { name: "Whiskers", color: "#2fb4ff", pops: 0, eyes: 0 },
  ];
  const S = Stage.open({
    sky: "#3b2c5e",
    fov: 58,
    reach: 27,
    sunAt: [-13, 26, 15],
    sun: 2.1,
    sunColor: "#ffe2b8",
    fill: 1.75,
    top: "#fff3e2",
    ground: "#c99f86",
    fitted: true,
  });
  S.sky("#1c1540", "#4b3a78", { stars: 60 });

  // ---- the living room ---------------------------------------------------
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
  const floor = S.sketch(1024, 1024, (g) => {
    for (let r = 0; r < 16; r++)
      for (let c = -1; c < 4; c++) {
        g.fillStyle = ["#c98d58", "#c18450", "#d0965f", "#bb7e4b", "#c78a53"][(r * 3 + c * 7 + 9) % 5];
        g.fillRect(c * 300 + (r % 3) * 110, r * 64, 298, 62);
        g.strokeStyle = "#8a552e33";
        g.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          g.beginPath();
          g.moveTo(c * 300 + (r % 3) * 110 + 14, r * 64 + 14 + i * 17);
          g.bezierCurveTo(c * 300 + 120, r * 64 + 6 + i * 19, c * 300 + 220, r * 64 + 26 + i * 15, c * 300 + (r % 3) * 110 + 284, r * 64 + 15 + i * 17);
          g.stroke();
        }
      }
  });
  const boards = S.picture(floor, { alpha: false, lit: true });
  const lying = (m, x, y, z, w, d) => {
    const p = S.shape(S.scene, "plane", m, x, y, z, w, d, 1, -Math.PI / 2);
    p.castShadow = false;
    p.receiveShadow = true;
    return p;
  };
  lying(boards, 0, 0, 0, HX * 2, HZ * 2);
  const rug = S.sketch(1024, 768, (g, w, h) => {
    const ring = (x, tone) => {
      g.fillStyle = tone;
      g.beginPath();
      g.roundRect(x, x, w - x * 2, h - x * 2, 120);
      g.fill();
    };
    ["#7a3fd0", "#ffcf5a", "#8f55e6", "#ff8fb8", "#8f55e6"].forEach((t, i) => ring(8 + i * 34, t));
    g.fillStyle = "#a877f2";
    for (let i = 0; i < 12; i++) {
      const x = 250 + (i % 4) * 176,
        y = 220 + Math.floor(i / 4) * 164;
      g.beginPath();
      g.ellipse(x, y + 16, 27, 22, 0, 0, 7);
      for (const [a, b] of [[-32, -10], [-12, -28], [12, -28], [32, -10]]) {
        g.moveTo(x + a, y + b);
        g.arc(x + a, y + b, 11, 0, 7);
      }
      g.fill();
    }
  });
  lying(S.picture(rug, { lit: true }), 0, 0.03, 0, 25, 18);
  const paper = S.picture(
    S.sketch(512, 256, (g, w, h) => {
      g.fillStyle = "#3f6f9f";
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) {
        g.fillStyle = i % 2 ? "#4679ab" : "#3f6f9f";
        g.fillRect(i * 64, 0, 64, h);
        g.fillStyle = "#6f9dc8";
        g.font = "34px Title";
        g.textAlign = "center";
        g.fillText(i % 2 ? "★" : "♥", i * 64 + 32, i % 2 ? 90 : 200);
      }
    }),
    { alpha: false, lit: true },
  );
  for (const [x, z, w, ry] of [[0, -HZ, HX * 2, 0], [0, HZ, HX * 2, Math.PI], [-HX, 0, HZ * 2, Math.PI / 2], [HX, 0, HZ * 2, -Math.PI / 2]])
    for (let i = 0; i < 3; i++) {
      const part = w / 3,
        off = (i - 1) * part;
      S.shape(S.scene, "plane", paper, x + Math.cos(ry) * off, 6.5, z - Math.sin(ry) * off, part, 13, 1, 0, ry).castShadow = false;
    }
  both((s) => {
    S.slab(set, "#fff4e2", 0, 0.7, s * (HZ - 0.12), HX * 2, 1.4, 0.3, 0.05);
    S.slab(set, "#fff4e2", s * (HX - 0.12), 0.7, 0, 0.3, 1.4, HZ * 2, 0.05);
    S.slab(set, "#fff4e2", 0, 12.9, s * HZ, HX * 2, 0.6, 0.6, 0.1);
    S.slab(set, "#fff4e2", s * HX, 12.9, 0, 0.6, 0.6, HZ * 2, 0.1);
  });
  // The coffee table is the high ground. Books lead up from both ends.
  lay(set, "#9a5f38", 0, 0, 9.6, 5.2, 2.85, 3.3, 0.16);
  S.slab(set, "#b5764a", 0, 3.27, 0, 9.2, 0.12, 4.8, 0.05);
  both((a) => both((b) => lay(set, "#7f4a2a", a * 4.3, b * 2.1, 0.55, 0.55, 0, 2.85, 0.08)));
  both((s) => {
    for (let i = 0; i < 6; i++) book(s * (5.2 + i * 0.8), 0, 0.8, 2.2, 0, 3.3 - i * 0.55, i + (s > 0 ? 0 : 3));
  });
  block(0, 0, 1.5, 1.5, 3.3, 4.6);
  const mug = S.group(S.scene, 0, 3.3, 0);
  S.shape(mug, "cup", "#ff8a3d", 0, 0.66, 0, 1.7, 1.32, 1.7);
  S.shape(mug, "ring", "#ff8a3d", 0.98, 0.66, 0, 1, 1, 1.4);
  S.shape(mug, "tube", "#5b2f1c", 0, 1.29, 0, 1.5, 0.08, 1.5);
  for (const [x, z] of [[0.2, 0.2], [-0.3, 0.1], [0, -0.32]]) S.slab(mug, "#fff", x, 1.38, z, 0.36, 0.22, 0.32, 0.08);
  S.fuse(mug);
  // North: the sofa. South: the hearth. The same shape to fight over.
  const plush = xmas ? "#c43a50" : "#2f9c8f",
    deep = xmas ? "#9d2a3f" : "#23786e";
  lay(soft, plush, 0, -13.4, 12, 3.2, 0, 2.2, 0.4);
  S.slab(soft, plush, 0, 4, -14.5, 12.6, 4.6, 1, 0.45);
  for (const s of [-1, 1]) S.slab(soft, deep, s * 3, 2.1, -13.2, 5.8, 0.5, 2.9, 0.22);
  S.slab(set, "#c96f52", 0, 1.1, 13.4, 12, 2.2, 3.2, 0.12);
  block(0, 13.4, 12, 3.2, 0, 2.2);
  for (let i = 0; i < 16; i++) S.slab(set, i % 3 ? "#d98a6a" : "#b85f45", -5.6 + (i % 8) * 1.6, 0.62 + Math.floor(i / 8) * 0.85, 11.8, 1.36, 0.66, 0.14, 0.06);
  S.slab(set, "#8a5a45", 0, 2.2, 13.4, 12.3, 0.2, 3.3, 0.08);
  both((s) => {
    lay(soft, deep, s * 6.6, -13.4, 1.4, 3.4, 0, 3.4, 0.4);
    lay(set, "#a9553d", s * 6.6, 13.4, 1.4, 3.4, 0, 3.4, 0.12);
    for (let i = 0; i < 3; i++) {
      const top = 1.65 - i * 0.55,
        z = s * (11.4 - i * 0.8);
      if (s < 0) lay(soft, ["#ffd23d", "#ff8fb8", "#7fd6ff"][i], 0, z, 3.4, 0.8, 0, top, 0.2);
      else lay(set, ["#e7dccb", "#d8c8b2", "#e7dccb"][i], 0, z, 3.4, 0.8, 0, top, 0.1);
    }
  });
  const fire = Props.fireplace(S, S.scene, 0, 14.6);
  fire.scale.set(1.25, 1.12, 0.8);
  fire.rotation.y = Math.PI;
  fire.position.y = 2.2;
  // Cardboard forts in two corners. Jump on the cushion or take the stairs.
  const box = S.picture(
    S.sketch(512, 288, (g, w, h) => {
      g.fillStyle = "#d9a566";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#c08a4c";
      g.fillRect(0, h * 0.42, w, 34);
      g.strokeStyle = "#a8733b";
      g.lineWidth = 10;
      g.strokeRect(5, 5, w - 10, h - 10);
      g.fillStyle = "#7b4c22";
      g.textAlign = "center";
      g.font = "58px Title";
      g.fillText("THIS WAY UP", w / 2, 92);
      g.font = "44px Title";
      g.fillText("contains: cat", w / 2, 236);
    }),
    { alpha: false, lit: true },
  );
  const pads = [];
  both((s) => {
    lay(set, "#d9a566", s * 18.2, s * -12.2, 5.6, 5.6, 0, 2.75, 0.08);
    S.shape(S.scene, "plane", box, s * 18.2, 1.4, s * -9.38, 5.5, 2.6, 1, 0, s > 0 ? 0 : Math.PI);
    lay(set, "#c99351", s * 18.9, s * -9.6, 4.2, 0.4, 2.75, 3.75, 0.06);
    for (let i = 0; i < 4; i++) book(s * (15 - i * 0.8), s * -12.8, 0.8, 2.4, 0, 2.2 - i * 0.55, i + 2);
    const cushion = S.group(S.scene, s * 17, 0, s * -7.4);
    S.shape(cushion, "ball", "#ff5ca8", 0, 0.22, 0, 2.7, 0.8, 2.7);
    S.shape(cushion, "disc", "#ffe14d", 0, 0.6, 0, 1.3, 0.06, 1.3);
    S.fuse(cushion);
    pads.push({ x: s * 17, z: s * -7.4, r: 1.15, v: 15, mesh: cushion, squash: 0 });
    // Cereal hides each team's corner from the first shot.
    block(s * 14.8, 0, 1, 5.6, 0, 4.4);
    S.slab(set, "#ffb01f", s * 14.8, 2.2, 0, 1, 4.4, 5.6, 0.05);
    for (const f of [-1, 1]) {
      const art = S.shape(S.scene, "plane", cereal(), s * 14.8 + f * 0.52, 2.2, 0, 5.5, 4.3, 1, 0, (f * Math.PI) / 2);
      art.receiveShadow = true;
    }
    book(s * 8.6, s * 5.3, 4.2, 1.3, 0, 1.35, s > 0 ? 1 : 5);
    book(s * 13.2, s * 8.6, 1.5, 3.8, 0, 1.35, s > 0 ? 4 : 0);
    book(s * 10.6, s * -4.4, 1.3, 3.2, 0, 1.35, s > 0 ? 6 : 2);
    // Lettered bricks, a milk carton, yarn and a tin of fish.
    for (const [x, z, y, l, n] of [[9.4, -8.9, 0, "C", 0], [11.6, -8.9, 0, "A", 3], [9.4, -8.9, 2.2, "T", 2]]) {
      block(s * x, s * z, 2.2, 2.2, y, y + 2.2);
      const brick = S.shape(S.scene, S.rounded(2.2, 2.2, 2.2, 0.14), letter(l, covers[n]), s * x, y + 1.1, s * z);
      brick.castShadow = brick.receiveShadow = true;
    }
    block(s * 10.4, s * 9.3, 1.8, 1.8, 0, 3.7);
    S.slab(set, "#ffffff", s * 10.4, 1.5, s * 9.3, 1.8, 3, 1.8, 0.06);
    S.shape(set, "cone", "#e6f1ff", s * 10.4, 3.4, s * 9.3, 2.5, 0.9, 2.5, 0, Math.PI / 4);
    S.slab(set, "#e6f1ff", s * 10.4, 3.8, s * 9.3, 1.8, 0.5, 0.16, 0.04);
    for (const ry of [0, Math.PI / 2, Math.PI, -Math.PI / 2])
      S.shape(S.scene, "plane", milk(), s * 10.4 + Math.sin(ry) * 0.92, 1.5, s * 9.3 + Math.cos(ry) * 0.92, 1.7, 2.8, 1, 0, ry);
    block(s * 4.4, s * -7.4, 2.5, 2.5, 0, 2.7);
    const wool = s > 0 ? "#ff5c8a" : "#2fb4ff";
    S.shape(set, "ball", wool, s * 4.4, 1.4, s * -7.4, 2.9);
    for (let i = 0; i < 9; i++) S.shape(set, "ring", i % 2 ? "#ffffff" : wool, s * 4.4, 1.4, s * -7.4, 3.3, 3.3, 0.9, i * 0.7, i * 1.1);
    lay(set, "#aeb9cc", s * -5.6, s * -6.6, 2.4, 1.5, 0, 1.2, 0.3);
    S.slab(set, "#e8354a", s * -5.6, 0.6, s * -6.6, 2.44, 0.6, 1.54, 0.28);
    // Slippers by the wall, for scale.
    for (const o of [0, 1.7]) {
      S.shape(soft, "ball", "#b7a5ff", s * 1.9 + o + (s < 0 ? -1.7 : 0) + s * 14, 0.5, s * 14, 1.4, 1, 1.6);
    }
  });
  // Two quiet corners: the tree (or a plant) and the scratching post.
  both((s) => block(s * -17.8, s * -11.8, 3.4, 3.4, 0, 9));
  if (xmas) {
    Props.tree(S, S.scene, -17.8, -11.8, 1.45);
    const heap = S.group(S.scene);
    [[-15.2, -13.4, 1.5], [-19.6, -9, 1.7], [-15.4, -11.2, 1.1]].forEach(([x, z, w], i) => {
      Props.gift(S, heap, x, 0, z, w, w * 0.8, w, Props.wraps[i * 2]);
      block(x, z, w, w, 0, w * 0.8);
    });
    S.fuse(heap);
    for (const s of [-1, 1]) {
      Props.lights(S, S.scene, [-20.6, 11, s * 14.6], [0, 11, s * 14.6], 22, 1.6);
      Props.lights(S, S.scene, [0, 11, s * 14.6], [20.6, 11, s * 14.6], 22, 1.6);
    }
  } else {
    const plant = S.group(S.scene, -17.8, 0, -11.8);
    S.shape(plant, "cup", "#ff8a3d", 0, 1.3, 0, 3.4, 2.6, 3.4);
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4;
      S.shape(plant, "ball", i % 2 ? "#249b57" : "#38b86c", Math.cos(a) * 1.3, 4 + (i % 5) * 0.9, Math.sin(a) * 1.3, 0.9, 3.6, 0.5, Math.sin(a) * 0.6, a, -Math.cos(a) * 0.6);
    }
    S.fuse(plant);
  }
  const post = Props.catTree(S, S.scene, 17.8, 11.8);
  post.scale.setScalar(1.35);
  for (const [x, z, ry] of [[-10.5, -HZ + 0.1, 0], [10.5, -HZ + 0.1, 0]]) {
    const w = Props.windowPane(S, S.scene, x, 7.6, z, true);
    if (w) {
      w.scale.setScalar(1.9);
      w.rotation.y = ry;
    }
  }
  S.fuse(set);
  S.fuse(soft, true);
  function cereal() {
    return (cereal.m ??= S.picture(
      S.sketch(704, 550, (g, w, h) => {
        const sky = g.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#ffcf3d");
        sky.addColorStop(1, "#ff7a1f");
        g.fillStyle = sky;
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#ffffff40";
        for (let i = 0; i < 14; i++) {
          g.beginPath();
          g.moveTo(w * 0.7, h * 0.62);
          g.arc(w * 0.7, h * 0.62, 700, i * 0.449, i * 0.449 + 0.2);
          g.fill();
        }
        g.drawImage(Critter.photo(0, [13, 0, 0, 0], { size: 420, body: true, pose: "cheer", yaw: 0.3 }), w * 0.42, h * 0.2, 430, 430);
        g.fillStyle = "#fff";
        g.strokeStyle = "#c4183b";
        g.lineWidth = 22;
        g.lineJoin = "round";
        g.font = "104px Title";
        for (const [t, y] of [["KITTY", 130], ["CRUNCH", 236]]) {
          g.strokeText(t, 34, y);
          g.fillText(t, 34, y);
        }
        g.font = "34px Title";
        g.lineWidth = 10;
        g.strokeText("Now 9% less hair!", 36, h - 40);
        g.fillText("Now 9% less hair!", 36, h - 40);
      }),
      { alpha: false, lit: true },
    ));
  }
  function milk() {
    return (milk.m ??= S.picture(
      S.sketch(256, 420, (g, w, h) => {
        g.fillStyle = "#fff";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#2f8fe8";
        g.beginPath();
        g.moveTo(0, h * 0.6);
        g.bezierCurveTo(w * 0.3, h * 0.48, w * 0.6, h * 0.74, w, h * 0.56);
        g.lineTo(w, h);
        g.lineTo(0, h);
        g.fill();
        g.font = "84px Title";
        g.textAlign = "center";
        g.fillText("MILK", w / 2, 140);
        g.fillStyle = "#fff";
        g.font = "30px Title";
        g.fillText("mine. hands off", w / 2, h - 54);
      }),
      { alpha: false, lit: true },
    ));
  }
  function letter(l, tone) {
    return S.picture(
      S.sketch(256, 256, (g) => {
        g.fillStyle = tone;
        g.fillRect(0, 0, 256, 256);
        g.fillStyle = "#fff6e2";
        g.beginPath();
        g.roundRect(24, 24, 208, 208, 26);
        g.fill();
        g.fillStyle = tone;
        g.font = "180px Title";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(l, 128, 138);
      }),
      { alpha: false, lit: true },
    );
  }

  // ---- moving about ------------------------------------------------------
  const near = (s, x, z, r) => x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r;
  function ground(x, z, feet) {
    let y = 0;
    for (const s of solids) if (s.y1 > y && s.y1 <= feet + STEP && near(s, x, z, 0.25)) y = s.y1;
    return y;
  }
  const bumped = (x, z, feet, r = 0.55) =>
    Math.abs(x) > HX - 0.8 || Math.abs(z) > HZ - 0.8 || solids.some((s) => s.y1 > feet + STEP && s.y0 < feet + 2.3 && near(s, x, z, r));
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
  const sees = (p, q) => clear(p.x, p.y + EYE, p.z, q.x, q.y + 1.5, q.z);
  // Computer players follow a map of paths worked out from the furniture.
  const nodes = [];
  const spot = (x, z, y = 9) => nodes.push({ x, z, y: ground(x, z, y - STEP) });
  both((s) => {
    for (const [x, z, y] of [
      [18.6, 0], [17.4, 5], [17.4, -5], [17, -7.4, 0.8], [18.4, -12], [16.2, -12.8], [11, -12.8, 0.8], [12.6, 0, 0.8], [12.6, 4.6], [12.6, -5.6],
      [7.6, -5.2], [10.8, 0, 0.8], [3.4, 0], [6.7, 3.2, 0.8], [6.7, -3.2, 0.8], [1.6, -5, 0.8], [2.6, -9.6, 0.8], [8.6, -10.9], [7, -9.2], [13.6, -10.6], [10.2, 11.6],
      [14.7, 11.7], [16.6, 8], [7.7, 7.7], [2.6, 9.2, 0.8], [8.1, 10.5], [4.6, 9.4], [2, 3.6, 0.8], [2.4, 0, 0.8],
    ])
      spot(s * x, s * z, y);
    spot(0, s * 1.7);
    spot(0, s * 9.2, 0.8);
    spot(0, s * 13.4);
    spot(s * 4, 13.4);
    spot(s * 4, -13.4);
  });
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
    dist = nodes.map((a, i) => nodes.map((b, j) => (i === j ? 0 : Math.hypot(a.x - b.x, a.z - b.z) < 10.5 && walks(a, b) ? Math.hypot(a.x - b.x, a.z - b.z) : 1e9))),
    hop = nodes.map((_, i) => nodes.map((_, j) => (dist[i][j] < 1e9 ? j : -1)));
  for (const p of pads) {
    const a = nodes.findIndex((n) => Math.hypot(n.x - p.x, n.z - p.z) < 0.4),
      b = nodes.findIndex((n) => n.y > 2 && Math.hypot(n.x - p.x, n.z - p.z) < 5.5);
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
  const closest = (x, y, z) => {
    let best = 0,
      far = 1e9;
    nodes.forEach((n, i) => {
      const d = Math.hypot(n.x - x, n.z - z) + Math.abs(n.y - y) * 4;
      if (d < far) [far, best] = [d, i];
    });
    return best;
  };

  // ---- blasters ----------------------------------------------------------
  const guns = {
    blaster: { name: "Bubble Blaster", clip: 22, gap: 0.13, dmg: 13, speed: 38, wild: 0.016, load: 1.15 },
    soaker: { name: "Super Soaker", clip: 6, gap: 0.62, dmg: 13, speed: 32, wild: 0.085, shots: 8, load: 0, once: 12 },
    foam: { name: "Foam Machine", clip: 90, gap: 0.062, dmg: 9, speed: 40, wild: 0.034, load: 0, once: 90 },
    duck: { name: "Duck Launcher", clip: 5, gap: 0.8, dmg: 96, speed: 24, wild: 0.004, load: 0, once: 5, blast: 3.6 },
  };
  guns.soaker.clip = 12;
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
  for (const p of [...humans, ...G.cast.filter((p) => p.bot)]) {
    p.team = sides[0] <= sides[1] ? 0 : 1;
    sides[p.team]++;
    p.crew = teams[p.team];
  }
  const homes = [[18.6, 4.2], [18.6, -3.8], [16.8, 6.4], [19.3, 7], [18.4, 0.6]];
  function born(p, first) {
    const s = p.team ? 1 : -1;
    const foes = G.cast.filter((q) => q.team !== p.team && !(q.out > 0));
    const rate = ([x, z]) => Math.min(30, ...foes.map((q) => Math.hypot(q.x - x * s, q.z - z * s))) + Math.random() * 3;
    const mates = G.cast.filter((q) => q.team === p.team);
    const [x, z] = first ? homes[mates.indexOf(p) % 5] : [...homes].sort((a, b) => rate(b) - rate(a))[0];
    Object.assign(p, {
      x: x * s, z: z * s, y: 0, vx: 0, vz: 0, vy: 0, yaw: Math.atan2(x * s - s * 9, z * s - Math.sign(z) * s * 5), pitch: 0, hp: 100, out: 0, safe: 1.8, kind: "blaster", ammo: guns.blaster.clip,
      cool: 0, load: 0, lock: null, ping: 0, calm: 0, eye: EYE, sawAt: clock, nudge: 0, foe: null, goal: -1, at: null, stuck: 0, air: false,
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
      shots.push({ p, g, x: mx, y: my, z: mz, vx: v[0] * g.speed, vy: v[1] * g.speed, vz: v[2] * g.speed, life: g.blast ? 2.4 : 1.1, size: g.blast ? 0.62 : 0.2 + Math.random() * 0.14, tone: g.blast ? "#ffd92e" : p.crew.color });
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
    if (q.out > 0 || q.safe > 0 || over || q.team === by.team) return;
    if (by.bot && !q.bot) amount *= [0.4, 0.62, 0.9][G.level];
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
  function bubbled(q, by) {
    q.out = 2.9;
    q.hp = 0;
    q.by = by;
    q.lock = null;
    q.streak = 0;
    q.liftY = q.y;
    G.score(by, 1);
    by.crew.pops++;
    by.streak++;
    by.kills++;
    by.chain = clock - by.chainAt < 4 ? by.chain + 1 : 1;
    by.chainAt = clock;
    feed.unshift({ by, q, at: clock });
    feed.length = Math.min(feed.length, 4);
    if (by.chain > 2 && !by.bot) Hype.cook();
    tell(by, by.chain > 1 ? chains[Math.min(5, by.chain)] : "You bubbled " + q.name + "!", by.chain > 1 ? "#8ff2ff" : "#ffe14d");
    S.burst(q.x, q.y + 1.4, q.z, { n: 26, color: ["#fff", by.crew.color, "#c9f5ff"], speed: 6, size: 0.3, up: 4, gravity: 5 });
    if (ears(q.x, q.z)) G.sfx.splat();
    G.sfx.pop(Math.min(6, by.streak));
    G.buzz(q, 320);
    G.buzz(by, 60);
    if (by.streak === 3) {
      by.crew.eyes = 9;
      for (const m of G.cast) if (m.team === by.team) tell(m, "👁️ Cat's eyes! You can see them all", "#9dff8a");
      G.sfx.power();
    } else if (by.streak === 5 || (by.streak > 5 && by.streak % 4 === 0)) {
      for (const m of G.cast) tell(m, m.team === by.team ? "🦆 DUCK STRIKE!" : "🦆 Incoming ducks. Run!", m.team === by.team ? "#ffe14d" : "#ff8d8d");
      const foes = G.cast.filter((c) => c.team !== by.team);
      for (let i = 0; i < 9; i++) {
        const f = foes[i % foes.length];
        ducks.push({ by, x: clamp(f.x + (Math.random() - 0.5) * 7, -19, 19), z: clamp(f.z + (Math.random() - 0.5) * 7, -13, 13), y: 17 + i * 3.4, mesh: null });
      }
      G.sfx.alert();
    }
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
    for (const q of G.cast) {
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
      b.life -= dt;
      if (b.g.blast) b.vy -= 5 * dt;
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
        const q = G.cast.find((q) => q.team !== b.p.team && q.out <= 0 && b.y > q.y - 0.1 && b.y < q.y + 2.7 && Math.hypot(q.x - b.x, q.z - b.z) < 0.78 + b.size * 0.5);
        const s = !q && inside(b.x, b.y, b.z);
        const wall = Math.abs(b.x) > HX - 0.1 || Math.abs(b.z) > HZ - 0.1 || b.y < 0.02 || b.y > 13;
        if (!q && !s && !wall) continue;
        gone = true;
        if (b.g.blast) blast(ox, Math.max(0.1, oy), oz, b.g.blast, b.g.dmg, b.p, ["#ffd92e", "#fff", "#ff9417"]);
        else if (q) {
          if (q.safe > 0) S.burst(b.x, b.y, b.z, { n: 3, color: "#8ff2ff", speed: 2, size: 0.16 });
          else S.burst(b.x, b.y, b.z, { n: 5, color: ["#fff", b.tone], speed: 3, size: 0.2, up: 2 });
          harm(q, b.g.dmg, b.p);
        } else {
          S.burst(ox, oy, oz, { n: 3, color: ["#fff", b.tone], speed: 2, size: 0.15, up: 1.6, life: 0.5 });
          const nx = s ? ox < s.x0 || ox > s.x1 : Math.abs(b.x) > HX - 0.1,
            nz = !nx && (s ? oz < s.z0 || oz > s.z1 : Math.abs(b.z) > HZ - 0.1);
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
      y.vy -= 15 * dt;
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
      const close = G.cast.some((q) => q.team !== y.p.team && q.out <= 0 && Math.hypot(q.x - y.x, q.y + 1.2 - y.y, q.z - y.z) < 1.3);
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
  const gifts = [[0, 13.4], [0, -13.4], [2.6, 1.2], [-18.4, 12], [18.4, -12]].map(([x, z], i) => {
    const y = ground(x, z, 9);
    const mesh = S.fuse(Props.gift(S, S.scene, x, 0, z, 1.1, 0.95, 1.1, Props.wraps[i]));
    return { x, y, z, mesh, wait: 3 + i * 2.5, kind: ["soaker", "foam", "duck"][i % 3] };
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
      g.kind = ["soaker", "foam", "duck"][Math.floor(Math.random() * 3)];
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
    return { d, yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(q.y + 1.35 - (p.y + EYE), d) };
  }
  function pickTarget(p, cone) {
    let best = null,
      low = cone;
    for (const q of G.cast) {
      if (q.team === p.team || q.out > 0) continue;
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
    // People: up walks, sideways turns. Holding FIRE near someone locks on,
    // and then sideways circles around them.
    const x = p.pad.x,
      y = p.pad.y,
      held = p.pad.a;
    // With the picture in your hands the right thumb looks around instead.
    const free = directPlay && p.id === "keys";
    p.soft = pickTarget(p, held || p.lock ? (free ? 0.4 : 0.62) : 0.4);
    p.lock = held ? p.soft : null;
    const q = p.soft;
    let side = 0;
    if (p.lock) {
      const a = lead(p, p.lock),
        e = wrap(a.yaw - p.yaw),
        rate = (2.4 + Math.abs(e) * 5) * dt;
      p.yaw += clamp(e, -rate, rate);
      side = x;
    } else if (free) side = x;
    else {
      const slow = q && Math.abs(wrap(lead(p, q).yaw - p.yaw)) < 0.14 ? 0.55 : 1;
      p.yaw -= Math.sign(x) * Math.abs(x) ** 1.5 * 3.1 * slow * dt;
      side = x * 0.22;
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
    return { mx: f[0] * go + r[0] * side, mz: f[1] * go + r[1] * side, fire: held, yarn: p.tap("b") };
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
      const seen = G.cast
        .filter((q) => q.team !== p.team && q.out <= 0 && sees(p, q))
        .map((q) => ({ q, d: Math.hypot(q.x - p.x, q.z - p.z) + Math.abs(wrap(lead(p, q).yaw - p.yaw)) * 5 + (q === p.foe ? -4 : 0) }))
        .sort((a, b) => a.d - b.d)[0];
      const foe = seen && seen.d < 30 ? seen.q : null;
      // Everybody needs a moment to notice someone.
      if (foe && foe !== p.foe) p.nerve = [0.9, 0.55, 0.3][G.level] * (0.7 + Math.random() * 0.6);
      p.foe = foe;
      if (Math.random() < 0.25) p.side = Math.random() < 0.5 ? -1 : 1;
      if (p.goal < 0 || p.goalFor < clock) {
        const open = gifts.filter((g) => g.wait <= 0 && p.kind === "blaster");
        const foes = G.cast.filter((q) => q.team !== p.team && q.out <= 0);
        const to = open.length && Math.random() < 0.45 ? open[Math.floor(Math.random() * open.length)] : foes.length && Math.random() < 0.75 ? foes[Math.floor(Math.random() * foes.length)] : null;
        p.goal = to ? closest(to.x, to.y, to.z) : Math.floor(Math.random() * N);
        p.goalFor = clock + 5 + Math.random() * 4;
      }
    }
    if (p.at == null || p.y < p.low - 1) go(p, closest(p.x, p.y, p.z), p.y);
    let to = nodes[p.at];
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
      const open = nodes.map((n, i) => i).filter((i) => Math.hypot(nodes[i].x - p.x, nodes[i].z - p.z) < 9 && walks(p, nodes[i]));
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
    const top = (p.bot ? [5, 5.8, 6.6][G.level] : 7.2) * (m.fire ? 0.76 : 1),
      grip = p.air ? 3.4 : 12;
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
    const was = p.y;
    p.vy -= 23 * dt;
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
  const v3 = new THREE.Vector3();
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
    for (const q of G.cast) {
      if (q === p || q.out > 0) continue;
      const mate = q.team === p.team,
        d = Math.hypot(q.x - p.x, q.z - p.z),
        shown = mate || (d < 24 && p.out <= 0 && sees(p, q));
      // Lost? After a few quiet seconds the other team shows through walls.
      if (!shown && !(teams[p.team].eyes > 0 || (p.out <= 0 && clock - p.sawAt > 5))) continue;
      const s = at(q.x, q.y + 3.15, q.z);
      if (s.behind) continue;
      const size = clamp(30 - d * 0.62, 15, 26) * k;
      if (!shown) {
        pen.globalAlpha = 0.85;
        Stage.text("◆", s.x, s.y + 20, 26 * k, "#9dff8a");
        pen.globalAlpha = 1;
        continue;
      }
      Stage.text(q.name, s.x, s.y, size, q.crew.color);
      if (!mate && q.hp < 100) {
        Stage.panel(s.x - 30 * k, s.y + size * 0.62, 60 * k, 8 * k, "#14204acc", 4 * k);
        Stage.panel(s.x - 28 * k, s.y + size * 0.62 + 2 * k, 56 * k * Math.max(0.04, q.hp / 100), 4 * k, "#ffffff", 2 * k);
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
        by = y + h - 30 * k;
      Stage.text(p.load > 0 && p.ammo <= 0 ? "Refilling" : String(p.ammo), bx, by - 22 * k, (p.load > 0 && p.ammo <= 0 ? 34 : 60) * k, p.ammo < 6 ? "#ff9d7a" : "#fff", "right");
      Stage.text(g.name, bx, by + 14 * k, 21 * k, "#dff4ff", "right");
      const hx = x + 22 * k,
        hw = 190 * k;
      Stage.panel(hx, by - 2 * k, hw, 22 * k, "#14204ac0", 11 * k);
      Stage.panel(hx + 3 * k, by + 1 * k, Math.max(16 * k, (hw - 6 * k) * (p.hp / 100)), 16 * k, p.hp > 45 ? "#5fe08a" : "#ff6b6b", 8 * k);
      for (let i = 0; i < 2; i++) {
        pen.globalAlpha = i < p.yarn ? 1 : 0.28;
        Stage.text("🧶", hx + hw + (26 + i * 34) * k, by + 9 * k, 28 * k);
      }
      pen.globalAlpha = 1;
      if (p.streak > 1) Stage.text("🔥 " + p.streak, hx, by - 24 * k, 28 * k, "#ffd23d", "left");
      radar(pen, p, x + 80 * k, top + 154 * k, 58 * k);
    }
    const said = clock - p.noteAt;
    if (said < 1.7) {
      pen.globalAlpha = Math.min(1, (1.7 - said) * 3);
      Stage.wrap(p.note, cx, y + h * (p.out > 0 ? 0.56 : 0.33), (40 + Math.max(0, 0.14 - said) * 150) * k, w * 0.9, p.noteTone, 2);
      pen.globalAlpha = 1;
    }
    Stage.text(p.name, x + 22 * k, top + 36 * k, 27 * k, p.crew.color, "left");
    Stage.text(p.score + (p.score === 1 ? " pop" : " pops"), x + 22 * k, top + 66 * k, 22 * k, "#fff", "left");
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
    for (const q of G.cast) {
      if (q === p || q.out > 0 || (q.team !== p.team && q.ping <= 0 && teams[p.team].eyes <= 0)) continue;
      let dx = q.x - p.x,
        dz = q.z - p.z,
        rx = (dx * c - dz * s) / 20,
        ry = (dx * s + dz * c) / 20;
      const m = Math.hypot(rx, ry);
      if (m > 0.88) {
        rx *= 0.88 / m;
        ry *= 0.88 / m;
      }
      pen.fillStyle = q.crew.color;
      pen.beginPath();
      pen.arc(x + rx * r, y + ry * r, r * 0.1, 0, 7);
      pen.fill();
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
      l: "stick",
      a: "FIRE",
      b: "YARN",
      gaze: directPlay && p.id === "keys",
      live: p.out > 0 ? "Bubbled! Back in " + Math.ceil(p.out) : "❤️ " + Math.ceil(p.hp / 10) * 10 + "  🧶 " + p.yarn + "  · " + p.score + " pops",
      glow: p.kind !== "blaster",
      mood: p.out > 0 ? "#8ff2ff" : p.hp < 45 ? "#ff6b6b" : p.crew.color,
    });
  // The winners take the coffee table. The others float past in bubbles.
  function finale(dt, t) {
    over += dt;
    flyShots(dt);
    const w = winner();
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
        r.root.position.set((i - (n - 1) / 2) * (n > 4 ? 1.15 : 1.9), 3.3, n > 4 ? 1.2 + (i % 2) * 0.8 : 1.6);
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
    S.cam(Math.sin(over * 0.3) * 1.5, 5, 11.6, 0, 4.5, 1);
  }
  const winner = () => (teams[0].pops === teams[1].pops ? null : teams[0].pops > teams[1].pops ? teams[0] : teams[1]);
  return {
    seconds: 110,
    overTime: 5.4,
    chips: false,
    unit: (p) => p.score + (p.score === 1 ? " pop" : " pops") + " · " + p.crew.name,
    gaze(p, x, y) {
      if (!p || p.out > 0) return;
      p.yaw -= clamp(x, -0.3, 0.3) * 3.2;
      p.tilt = clamp((p.tilt || 0) - clamp(y, -0.3, 0.3) * 1.6, -0.6, 0.7);
      if (!p.soft) p.pitch = p.tilt;
    },
    keys: ["Arrow keys to walk and turn", "Hold Space to fire. You lock on by yourself", "Shift throws a yarn bomb"],
    banner: () => (started ? "· " + teams[0].pops + " – " + teams[1].pops : ""),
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
        tell(p, "You're on " + p.crew.name, p.crew.color);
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
      if (w) for (const p of G.cast) if (p.crew === w) p.score += 2;
      for (const d of ducks) if (d.mesh) S.scene.remove(d.mesh, d.mark);
      ducks.length = 0;
      G.sfx.win();
    },
    play(dt, t) {
      clock += dt;
      for (const m of teams) m.eyes = Math.max(0, m.eyes - dt);
      for (const p of G.cast) live(p, dt, t);
      openGifts(dt, t);
      flyShots(dt);
      flyYarn(dt);
      flyDucks(dt);
      for (const p of G.cast) pose(p, dt, t);
      windows(dt, t);
      for (const p of humans) phone(p);
    },
    draw(pen, W, H) {
      if (!started) return;
      if (over) {
        const w = winner();
        if (over < 1.6) return;
        Stage.text(w ? w.name + " win!" : "It's a draw!", W / 2, H * 0.8, Math.min(118, W * 0.085), w ? w.color : "#ffe14d");
        Stage.text(teams[0].pops + "  –  " + teams[1].pops, W / 2, H * 0.91, 62);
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
    debug: { nodes, dist, teams, solids, views, gifts, ducks, bubbled, clear, walks },
  };
});
