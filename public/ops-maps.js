// The four battlefields of Bubble Ops. Each one is a giant version of a small
// place, and looks the same from both ends so neither team gets the good side.
const OpsMaps = (() => {
  function cereal({ S, art }) {
    return (art.cereal ??= S.picture(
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
  function milk({ S, art }) {
    return (art.milk ??= S.picture(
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
  function letter({ S }, l, tone) {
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
  const living = {
    stage: { sky: "#3b2c5e", sunColor: "#ffe2b8", top: "#fff3e2", ground: "#c99f86" },
    dusk: ["#1c1540", "#4b3a78"],
    build(E) {
      const { S, HX, HZ, xmas, set, soft, pads, covers, block, lay, book, both, lying, walls } = E;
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
      walls(paper, "#fff4e2");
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
          const art = S.shape(S.scene, "plane", cereal(E), s * 14.8 + f * 0.52, 2.2, 0, 5.5, 4.3, 1, 0, (f * Math.PI) / 2);
          art.receiveShadow = true;
        }
        book(s * 8.6, s * 5.3, 4.2, 1.3, 0, 1.35, s > 0 ? 1 : 5);
        book(s * 13.2, s * 8.6, 1.5, 3.8, 0, 1.35, s > 0 ? 4 : 0);
        book(s * 10.6, s * -4.4, 1.3, 3.2, 0, 1.35, s > 0 ? 6 : 2);
        // Lettered bricks, a milk carton, yarn and a tin of fish.
        for (const [x, z, y, l, n] of [[9.4, -8.9, 0, "C", 0], [11.6, -8.9, 0, "A", 3], [9.4, -8.9, 2.2, "T", 2]]) {
          block(s * x, s * z, 2.2, 2.2, y, y + 2.2);
          const brick = S.shape(S.scene, S.rounded(2.2, 2.2, 2.2, 0.14), letter(E, l, covers[n]), s * x, y + 1.1, s * z);
          brick.castShadow = brick.receiveShadow = true;
        }
        block(s * 10.4, s * 9.3, 1.8, 1.8, 0, 3.7);
        S.slab(set, "#ffffff", s * 10.4, 1.5, s * 9.3, 1.8, 3, 1.8, 0.06);
        S.shape(set, "cone", "#e6f1ff", s * 10.4, 3.4, s * 9.3, 2.5, 0.9, 2.5, 0, Math.PI / 4);
        S.slab(set, "#e6f1ff", s * 10.4, 3.8, s * 9.3, 1.8, 0.5, 0.16, 0.04);
        for (const ry of [0, Math.PI / 2, Math.PI, -Math.PI / 2])
          S.shape(S.scene, "plane", milk(E), s * 10.4 + Math.sin(ry) * 0.92, 1.5, s * 9.3 + Math.cos(ry) * 0.92, 1.7, 2.8, 1, 0, ry);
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
      return {
        stand: [3.3, 1.6],
        gifts: [[0, 13.4], [0, -13.4], [2.6, 1.2], [-18.4, 12], [18.4, -12]],
        hills: [[0, 2], [0, 9.6], [17.6, -11.8], [0, -9.6], [-17.6, 11.8]],
        paths: [1, -1].flatMap((s) => [
          ...[
            [18.6, 0], [17.4, 5], [17.4, -5], [17, -7.4, 0.8], [18.4, -12], [16.2, -12.8], [11, -12.8, 0.8], [12.6, 0, 0.8], [12.6, 4.6], [12.6, -5.6],
            [7.6, -5.2], [10.8, 0, 0.8], [3.4, 0], [6.7, 3.2, 0.8], [6.7, -3.2, 0.8], [1.6, -5, 0.8], [2.6, -9.6, 0.8], [8.6, -10.9], [7, -9.2], [13.6, -10.6], [10.2, 11.6],
            [14.7, 11.7], [16.6, 8], [7.7, 7.7], [2.6, 9.2, 0.8], [8.1, 10.5], [4.6, 9.4], [2, 3.6, 0.8], [2.4, 0, 0.8],
          ].map(([x, z, y]) => [s * x, s * z, y]),
          [0, s * 1.7], [0, s * 9.2, 0.8], [0, s * 13.4], [s * 4, 13.4], [s * 4, -13.4],
        ]),
      };
    },
  };
  const print = ({ S }, w, h, draw) => S.picture(S.sketch(w, h, draw), { alpha: false, lit: true });
  // A long shelf against each end wall, with steps up the middle.
  function ledge({ lay, both }, g, tones, w = 12) {
    both((s) => {
      lay(g, tones[0], 0, s * 13.4, w, 3.2, 0, 2.2, 0.16);
      for (let i = 0; i < 3; i++) lay(g, tones[1 + (i % 2)], 0, s * (11.4 - i * 0.8), 3.4, 0.8, 0, 1.65 - i * 0.55, 0.1);
    });
  }
  // A corner lookout with steps along the wall and something to duck behind.
  function perch({ lay, both }, g, tones) {
    both((s) => {
      for (let i = 0; i < 4; i++) lay(g, tones[i % tones.length], s * 18, s * -12, 4.9 - i * 0.12, 4.7 - i * 0.12, i * 0.55, (i + 1) * 0.55, 0.16);
      for (let i = 0; i < 3; i++) lay(g, tones[(i + 1) % tones.length], s * (15.1 - i * 0.8), s * -12.3, 0.8, 2.8, 0, 1.65 - i * 0.55, 0.12);
      lay(g, tones[0], s * 18.4, s * -9.95, 3.6, 0.4, 2.2, 3.2, 0.1);
    });
  }
  function pad({ S, pads }, x, z, v, tone, dot) {
    const mesh = S.group(S.scene, x, 0, z);
    S.shape(mesh, "ball", tone, 0, 0.22, 0, 2.7, 0.8, 2.7);
    S.shape(mesh, "disc", dot, 0, 0.6, 0, 1.3, 0.06, 1.3);
    S.fuse(mesh);
    pads.push({ x, z, r: 1.15, v, mesh, squash: 0 });
  }
  // The box that hides each team's corner from the first shot.
  function screen(E, tone, front, z = 0) {
    const { S, set, block, both } = E;
    both((s) => {
      block(s * 14.8, z, 1, 5.6, 0, 4.4);
      S.slab(set, tone, s * 14.8, 2.2, z, 1, 4.4, 5.6, 0.05);
      for (const f of [-1, 1]) S.shape(S.scene, "plane", front, s * 14.8 + f * 0.52, 2.2, z, 5.5, 4.3, 1, 0, (f * Math.PI) / 2).receiveShadow = true;
    });
  }

  const kitchen = {
    stage: { sky: "#1d2350", sunColor: "#ffd9a0", top: "#e6ebff", ground: "#8c7fb4", sun: 1.9 },
    dusk: ["#0c1236", "#33407e"],
    build(E) {
      const { S, HX, HZ, xmas, set, soft, block, lay, both, lying, walls } = E;
      lying(
        print(E, 1024, 740, (g, w, h) => {
          for (let i = 0; i < 14; i++)
            for (let j = 0; j < 10; j++) {
              g.fillStyle = (i + j) % 2 ? "#f4ead6" : "#5fa8a0";
              g.fillRect((i * w) / 14, (j * h) / 10, w / 14, h / 10);
              g.strokeStyle = "#2b3f5c33";
              g.lineWidth = 3;
              g.strokeRect((i * w) / 14, (j * h) / 10, w / 14, h / 10);
            }
        }), 0, 0, 0, HX * 2, HZ * 2);
      walls(
        print(E, 512, 512, (g, w, h) => {
          g.fillStyle = "#33447e";
          g.fillRect(0, 0, w, h);
          for (let i = 0; i < 8; i++)
            for (let j = 0; j < 8; j++) {
              g.fillStyle = (i * 3 + j * 5) % 7 ? "#3d5194" : "#4a61ab";
              g.beginPath();
              g.roundRect(i * 64 + 3, j * 64 + 3, 58, 58, 8);
              g.fill();
              if ((i * 3 + j * 5) % 7) continue;
              g.fillStyle = "#8fb0ea";
              g.font = "30px Title";
              g.textAlign = "center";
              g.fillText("♥", i * 64 + 32, j * 64 + 43);
            }
        }), "#f7e8cf");
      // Waffle mountain. It can be climbed from every side.
      const waffle = print(E, 512, 384, (g, w, h) => {
        g.fillStyle = "#e8a13f";
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 10; i++)
          for (let j = 0; j < 8; j++) {
            g.fillStyle = "#c97a24";
            g.fillRect(i * 51 + 9, j * 48 + 9, 34, 31);
            g.fillStyle = "#d98d31";
            g.fillRect(i * 51 + 15, j * 48 + 16, 28, 24);
          }
      });
      for (let i = 0; i < 4; i++) {
        const w = 12.5 - i * 1.5,
          d = 9.5 - i * 1.5;
        lay(set, i % 2 ? "#d98d31" : "#e8a13f", 0, 0, w, d, i * 0.55, (i + 1) * 0.55, 0.12);
        lying(waffle, 0, (i + 1) * 0.55 + 0.012, 0, w - 0.2, d - 0.2);
      }
      const syrup = S.mat("#8a3d12", { alpha: 0.86, rough: 0.08 });
      S.shape(S.scene, "disc", syrup, 0, 2.23, 0, 5.4, 0.05, 3.8);
      both((s) => {
        S.shape(S.scene, "disc", syrup, s * 2.4, 2.23, s * 1.4, 1.6, 0.05, 1.5);
        S.slab(S.scene, syrup, s * 2.4, 1.9, s * 2.52, 0.8, 0.7, 0.1, 0.05);
        S.slab(S.scene, syrup, s * 1.2, 1.95, s * -2.52, 0.6, 0.6, 0.1, 0.05);
      });
      lay(set, "#ffe680", 0, 0, 1.7, 1.7, 2.2, 3.5, 0.2);
      // North: the fridge. South: the oven. Both open their drawers as steps.
      ledge(E, set, ["#eef2fb", "#c6d2ea", "#dfe7f6"]);
      const fridge = S.group(S.scene, 0, 0, -14.75);
      S.slab(fridge, "#cfe3f4", 0, 7.2, 0, 11.6, 10, 0.5, 0.16);
      S.slab(fridge, "#8fa7c4", 0, 7.2, 0.27, 0.12, 9.6, 0.06, 0.02);
      for (const s of [-1, 1]) S.slab(fridge, "#ffffff", s * 0.8, 7, 0.42, 0.24, 4.4, 0.24, 0.1);
      "MEOW".split("").forEach((l, i) => {
        const m = S.shape(fridge, S.rounded(1.3, 1.3, 0.2, 0.08), letter(E, l, E.covers[i]), -4.8 + i * 1.05 + (i > 1 ? 5.2 : 0), 8.6 + (i % 2) * 0.7, 0.36);
        m.rotation.z = (i % 2 ? 1 : -1) * 0.12;
      });
      const oven = S.group(S.scene, 0, 0, 14.75);
      S.slab(oven, "#e9eef8", 0, 6.4, 0, 11.6, 8.4, 0.5, 0.16);
      S.slab(oven, S.mat("#ff9b3d", { glow: 0.75 }), 0, 5.6, -0.26, 8, 3.8, 0.1, 0.05);
      S.slab(oven, "#3b4468", 0, 7.9, -0.4, 9, 0.3, 0.3, 0.1);
      for (let i = 0; i < 5; i++) S.shape(oven, "disc", E.covers[i], -4 + i * 2, 9.3, -0.36, 0.95, 0.3, 0.95, Math.PI / 2);
      for (let i = 0; i < 3; i++) S.shape(oven, "ball", "#d9742c", -2.2 + i * 2.2, 5, -0.36, 1.6, 1.3, 0.3);
      // Bread in the corners.
      perch(E, soft, ["#c98445", "#f3d29b", "#e8bd7c"]);
      screen(E, "#ffb01f", cereal(E));
      both((s) => {
        // The toaster. A jelly in front of it bounces you onto the roof.
        block(s * 8.7, s * 9.7, 4.8, 2.6, 0, 2.9);
        S.slab(set, s > 0 ? "#ff6a5e" : "#54b8ff", s * 8.7, 1.5, s * 9.7, 4.8, 2.8, 2.6, 0.5);
        S.slab(set, "#dfe6f2", s * 8.7, 2.86, s * 9.7, 4, 0.1, 1.9, 0.04);
        for (const o of [-0.45, 0.45]) S.slab(set, "#4a3b52", s * 8.7, 2.9, s * 9.7 + o, 3.2, 0.06, 0.36, 0.02);
        S.slab(set, "#2b2742", s * 11.2, 1.7, s * 9.7, 0.3, 0.4, 0.9, 0.1);
        pad(E, s * 8.7, s * 6.7, 15, s > 0 ? "#ff4f8f" : "#7be05a", "#ffffff");
        // Soup, milk, salt, plates and a tin of fish.
        for (const [x, z, t] of [[9.4, -7.4, "#e8354a"], [11.6, -8.2, "#17b36b"]]) {
          block(s * x, s * z, 1.9, 1.9, 0, 2.7);
          S.shape(set, "tube", t, s * x, 1.35, s * z, 2.1, 2.5, 2.1);
          S.shape(set, "tube", "#fff6e2", s * x, 1.35, s * z, 2.14, 1, 2.14);
          for (const y of [0.1, 2.62]) S.shape(set, "tube", "#c3ccdc", s * x, y, s * z, 2.2, 0.18, 2.2);
        }
        block(s * 13.7, s * 6.6, 1.8, 1.8, 0, 3.7);
        S.slab(set, "#ffffff", s * 13.7, 1.5, s * 6.6, 1.8, 3, 1.8, 0.06);
        S.shape(set, "cone", "#e6f1ff", s * 13.7, 3.4, s * 6.6, 2.5, 0.9, 2.5, 0, Math.PI / 4);
        for (const ry of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) S.shape(S.scene, "plane", milk(E), s * 13.7 + Math.sin(ry) * 0.92, 1.5, s * 6.6 + Math.cos(ry) * 0.92, 1.7, 2.8, 1, 0, ry);
        block(s * 4.4, s * -7.8, 1.5, 1.5, 0, 3);
        S.shape(set, "cup", s > 0 ? "#ffffff" : "#5b5670", s * 4.4, 1.1, s * -7.8, 1.8, 2.2, 1.8, Math.PI);
        S.shape(set, "dome", "#c3ccdc", s * 4.4, 2.2, s * -7.8, 1.5, 1.5, 1.5);
        block(s * 12.4, s * -4.4, 2.4, 2.4, 0, 1.1);
        for (let i = 0; i < 4; i++) S.shape(set, "disc", ["#ffffff", "#ffb8cf"][i % 2], s * 12.4, 0.14 + i * 0.28, s * -4.4, 3 - i * 0.06, 0.2, 3 - i * 0.06);
        lay(set, "#aeb9cc", s * 9.8, s * 2.4, 1.5, 2.6, 0, 1.2, 0.3);
        S.slab(set, "#ffb01f", s * 9.8, 0.6, s * 2.4, 1.54, 0.6, 2.64, 0.28);
        // A pot of soup keeps the last corner warm.
        block(s * 17.8, s * 11.8, 3.6, 3.6, 0, 6);
        S.shape(set, "tube", "#e8354a", s * 17.8, 1.7, s * 11.8, 4, 3.4, 4);
        S.shape(set, "tube", "#ffffff", s * 17.8, 3.4, s * 11.8, 4.3, 0.3, 4.3);
        S.shape(set, "dome", "#c42338", s * 17.8, 3.5, s * 11.8, 3.9, 1.7, 3.9);
        S.shape(set, "ball", "#ffe14d", s * 17.8, 4.5, s * 11.8, 0.8);
      });
      for (const x of [-12.5, 12.5]) {
        const w = Props.windowPane(S, S.scene, x, 8, -HZ + 0.1, true);
        w?.scale.setScalar(1.7);
      }
      if (xmas) for (const s of [-1, 1]) Props.lights(S, S.scene, [-20.6, 11.6, s * 14.4], [20.6, 11.6, s * 14.4], 40, 1.2);
      return {
        stand: [2.2, 1.7],
        gifts: [[0, 13.4], [0, -13.4], [2.8, 0], [-18, 12.4], [18, -12.4]],
        hills: [[0, 0], [8.7, 9.7], [-8.7, -9.7], [0, 13.2], [0, -13.2]],
      };
    },
  };

  const bath = {
    stage: { sky: "#9fdcf5", sunColor: "#fff3d6", top: "#ffffff", ground: "#a9d4e8", sun: 2, fill: 1.6 },
    dusk: ["#6fc6ee", "#d8f4ff"],
    build(E) {
      const { S, HX, HZ, xmas, set, soft, block, lay, both, lying, walls } = E;
      lying(
        print(E, 1024, 740, (g, w, h) => {
          for (let i = 0; i < 21; i++)
            for (let j = 0; j < 15; j++) {
              g.fillStyle = (i + j) % 2 ? "#ffffff" : (i * 5 + j * 3) % 11 ? "#dff1f8" : "#ffc4d8";
              g.fillRect((i * w) / 21, (j * h) / 15, w / 21, h / 15);
              g.strokeStyle = "#9cc6da88";
              g.lineWidth = 3;
              g.strokeRect((i * w) / 21, (j * h) / 15, w / 21, h / 15);
            }
        }), 0, 0, 0, HX * 2, HZ * 2);
      const puddle = S.shape(S.scene, "plane", S.mat("#3db7ee", { alpha: 0.5, rough: 0.04 }), 0, 0.05, 0, 25, 17.6, 1, -Math.PI / 2);
      puddle.castShadow = false;
      const foam = S.group(S.scene);
      for (let i = 0; i < 46; i++) {
        const a = i * 0.1366;
        S.shape(foam, "ball", "#ffffff", Math.cos(a) * 12.5 * (0.97 + (i % 3) * 0.02), 0.02, clamp(Math.sin(a) * 12, -8.8, 8.8), 1.1 + (i % 4) * 0.3, 0.34, 1 + (i % 3) * 0.3);
      }
      S.fuse(foam);
      walls(
        print(E, 512, 512, (g, w, h) => {
          g.fillStyle = "#bfe6f4";
          g.fillRect(0, 0, w, h);
          for (let i = 0; i < 8; i++)
            for (let j = 0; j < 8; j++) {
              g.fillStyle = j === 5 ? "#ff9fc0" : j === 6 ? "#ffffff" : (i + j) % 2 ? "#d3f0fa" : "#c8ebf7";
              g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60);
              if (j === 5) {
                g.fillStyle = "#fff";
                g.font = "34px Title";
                g.textAlign = "center";
                g.fillText(i % 2 ? "○" : "♥", i * 64 + 32, j * 64 + 44);
              }
            }
        }), "#ffffff");
      // One bar of soap, one enormous duck.
      lay(soft, "#ff9fc4", 0, 0, 9.4, 7.8, 0, 2.2, 0.6);
      block(0, 0, 3, 3.4, 2.2, 5.6);
      const duck = S.group(S.scene, 0, 2.2, 0);
      S.shape(duck, "ball", "#ffd92e", 0, 1.25, 0.1, 3.5, 2.6, 4.1);
      S.shape(duck, "ball", "#ffd92e", 0, 3.2, -0.9, 2.2);
      S.shape(duck, "ball", "#ff9417", 0, 3.05, -2.1, 1.3, 0.45, 1.2);
      for (const x of [-1, 1]) {
        S.shape(duck, "ball", "#221527", x * 0.58, 3.6, -1.8, 0.34);
        S.shape(duck, "ball", "#ffffff", x * 0.54, 3.7, -1.94, 0.12);
        S.shape(duck, "ball", "#ffcb14", x * 1.65, 1.5, 0.4, 0.7, 1.3, 2.2);
      }
      S.shape(duck, "ball", "#ffcb14", 0, 2, 2, 1, 1, 1.1);
      S.fuse(duck);
      const sponge = ["#ffe14d", "#7be0c3", "#ffb46b"];
      both((s) => {
        for (let i = 0; i < 3; i++) lay(soft, sponge[i], s * (5.1 + i * 0.8), 0, 0.8, 3.4, 0, 1.65 - i * 0.55, 0.12);
        // The bath edge, sponge steps at both ends, and a back brush for a bridge.
        lay(set, "#ffffff", 0, s * 13.4, 18, 3.2, 0, 2.75, 0.5);
        S.slab(set, "#e3eef6", 0, 2.76, s * 12, 18.2, 0.24, 0.5, 0.12);
        both((e) => {
          for (let i = 0; i < 4; i++) lay(soft, sponge[(i + 1) % 3], e * (9.4 + i * 0.8), s * 13, 0.8, 2.4, 0, 2.2 - i * 0.55, 0.12);
        });
        lay(set, "#c98a4e", s * 2.7, s * 7.8, 2.3, 8.6, 2.42, 2.75, 0.14);
        S.slab(set, "#a56a34", s * 2.7, 2.77, s * 7.8, 1.7, 0.03, 8, 0.01);
        for (let i = 0; i < 12; i++) S.slab(set, "#fff4d8", s * (2.1 + (i % 2) * 1.2), 2.24, s * (4.4 + Math.floor(i / 2) * 1.2), 0.5, 0.36, 0.6, 0.05);
        // Taps
        for (const o of [-1, 1]) {
          S.shape(set, "tube", "#c3d0de", o * 5 + s, 5.2, s * 14.6, 0.5, 1.6, 0.5, Math.PI / 2);
          S.shape(set, "ball", o > 0 ? "#ff5a5a" : "#4a9dff", o * 5 + s, 5.2, s * 13.8, 1.2, 1.2, 0.6);
        }
        S.shape(set, "tube", "#c3d0de", s, 6, s * 14.2, 0.8, 1.8, 0.8, Math.PI / 2);
        S.shape(set, "tube", "#c3d0de", s, 5.6, s * 13.4, 0.8, 1, 0.8);
        // Bath bombs send you up to the edge of the tub.
        pad(E, s * 7, s * -9.4, 15, s > 0 ? "#a457f0" : "#19b9d8", "#ffe14d");
        // Bottles, rolls and soap to hide behind.
        for (const [x, z, h, t, cap] of [[9.6, 5, 3.4, "#ff7a3d", "#ffffff"], [11.4, 5.8, 2.6, "#17b36b", "#ffe14d"]]) {
          block(s * x, s * z, 1.7, 1.7, 0, h);
          S.slab(set, t, s * x, (h - 0.7) / 2, s * z, 1.7, h - 0.7, 1.7, 0.36);
          S.slab(set, "#ffffff", s * x, (h - 0.7) / 2, s * z, 1.76, h * 0.34, 1.2, 0.1);
          S.shape(set, "tube", cap, s * x, h - 0.4, s * z, 0.9, 0.8, 0.9);
        }
        for (const [x, z, y] of [[11.4, -5.4, 0], [13.6, -6.2, 0], [12.4, -5.8, 2]]) {
          block(s * x, s * z, 1.9, 1.9, y, y + 2);
          S.shape(set, "tube", "#ffffff", s * x, y + 1, s * z, 2.2, 1.96, 2.2);
          S.shape(set, "tube", "#c9a16b", s * x, y + 1, s * z, 0.8, 2.02, 0.8);
        }
        lay(soft, "#8fe3c4", s * 9.4, s * -1.6, 2.6, 1.5, 0, 1.15, 0.36);
        lay(soft, "#b7a5ff", s * -5.4, s * 8, 1.5, 2.6, 0, 1.15, 0.36);
        // A mug of toothbrushes
        block(s * 17.8, s * 11.8, 3.2, 3.2, 0, 8);
        S.shape(set, "tube", "#ffcf5a", s * 17.8, 1.8, s * 11.8, 3.7, 3.6, 3.7);
        S.shape(set, "ring", "#ffcf5a", s * 15.8, 1.9, s * 11.8, 2, 2, 1.4);
        for (const o of [-1, 1]) {
          S.shape(set, "tube", o > 0 ? "#ff5ca8" : "#2fb4ff", s * 17.8 + o * 0.7, 5, s * 11.8, 0.36, 6.4, 0.36, 0, 0, -o * 0.14);
          S.slab(set, "#ffffff", s * 17.8 + o * 1.15, 7.6, s * 11.8, 0.7, 1.4, 0.5, 0.1);
        }
      });
      perch(E, soft, ["#ff8fb8", "#ffffff", "#7fd6ff"]);
      screen(E, "#ffffff", print(E, 704, 550, (g, w, h) => {
        for (let i = 0; i < 9; i++) {
          g.fillStyle = i % 2 ? "#ffffff" : "#2f9fe0";
          g.fillRect(0, (i * h) / 9, w, h / 9 + 1);
        }
        g.fillStyle = "#ffffff";
        g.strokeStyle = "#ff5c8a";
        g.lineWidth = 26;
        g.lineJoin = "round";
        g.textAlign = "center";
        g.font = "124px Title";
        for (const [t, y] of [["CATS HATE", 230], ["BATHS", 372]]) {
          g.strokeText(t, w / 2, y);
          g.fillText(t, w / 2, y);
        }
      }));
      // Bubbles drift up through the room.
      const drift = [];
      for (let i = 0; i < 16; i++) {
        const b = S.shape(S.scene, "ball", S.mat("#e6fbff", { alpha: 0.4, rough: 0.05 }), ((i * 7.7) % 36) - 18, i, ((i * 5.3) % 24) - 12, 0.5 + (i % 4) * 0.22);
        b.castShadow = false;
        drift.push(b);
      }
      S.each((dt, t) =>
        drift.forEach((b, i) => {
          b.position.y = (b.position.y + dt * (0.5 + (i % 3) * 0.2)) % 12;
          b.position.x += Math.sin(t + i) * dt * 0.3;
        }),
      );
      if (xmas) for (const s of [-1, 1]) Props.lights(S, S.scene, [-20.6, 11.6, s * 14.4], [20.6, 11.6, s * 14.4], 40, 1.2);
      return {
        stand: [2.2, 2.9],
        gifts: [[0, 13.4], [0, -13.4], [3.4, 0], [-18, 12.4], [18, -12.4]],
        hills: [[0, 0], [0, 13], [0, -13], [17.6, -11.6], [-17.6, 11.6]],
        // The wet part of the floor is slippery.
        grip: (p) => (p.y < 0.1 && Math.abs(p.x) < 12.5 && Math.abs(p.z) < 8.8 ? 3.1 : 12),
      };
    },
  };

  const moon = {
    stage: { sky: "#141038", sunColor: "#e9e2ff", top: "#d8dcff", ground: "#6f62a8", sun: 2.2 },
    dusk: ["#090720", "#2c2264"],
    gravity: 9,
    build(E) {
      const { S, HX, HZ, xmas, set, soft, block, lay, both, lying, walls } = E;
      lying(
        print(E, 1024, 740, (g, w, h) => {
          g.fillStyle = "#a9a6cf";
          g.fillRect(0, 0, w, h);
          for (let i = 0; i < 70; i++) {
            const x = (i * 211) % w,
              y = (i * 137) % h,
              r = 9 + ((i * 31) % 34);
            g.fillStyle = "#9591c2";
            g.beginPath();
            g.ellipse(x, y, r * 1.2, r, 0, 0, 7);
            g.fill();
            g.fillStyle = "#847fb4";
            g.beginPath();
            g.ellipse(x + r * 0.1, y + r * 0.14, r * 0.9, r * 0.7, 0, 0, 7);
            g.fill();
          }
        }), 0, 0, 0, HX * 2, HZ * 2);
      walls(
        print(E, 1024, 512, (g, w, h) => {
          const sky = g.createLinearGradient(0, 0, 0, h);
          sky.addColorStop(0, "#130f3a");
          sky.addColorStop(1, "#43318a");
          g.fillStyle = sky;
          g.fillRect(0, 0, w, h);
          for (let i = 0; i < 90; i++) {
            g.fillStyle = ["#ffffff", "#ffe89a", "#bfe4ff"][i % 3];
            g.font = 10 + ((i * 13) % 22) + "px Title";
            g.fillText("★", (i * 173) % w, (i * 97) % h);
          }
          for (const [x, y, r, a, b] of [[210, 170, 62, "#ff9e5a", "#ffc07f"], [760, 230, 44, "#5ad1c8", "#93ece4"]]) {
            g.fillStyle = a;
            g.beginPath();
            g.arc(x, y, r, 0, 7);
            g.fill();
            g.strokeStyle = b;
            g.lineWidth = 13;
            g.beginPath();
            g.ellipse(x, y, r * 1.7, r * 0.42, -0.3, 0, 7);
            g.stroke();
          }
        }), "#5b48a8");
      const card = (w, h, t, sub) =>
        print(E, w, h, (g) => {
          g.fillStyle = "#d9a566";
          g.fillRect(0, 0, w, h);
          g.fillStyle = "#c08a4c";
          g.fillRect(0, h * 0.86, w, h * 0.05);
          g.strokeStyle = "#a8733b";
          g.lineWidth = 12;
          g.strokeRect(6, 6, w - 12, h - 12);
          g.fillStyle = "#5b3514";
          g.textAlign = "center";
          g.font = Math.round(h * 0.24) + "px Title";
          g.fillText(t, w / 2, h * 0.48);
          g.font = Math.round(h * 0.11) + "px Title";
          g.fillText(sub, w / 2, h * 0.7);
        });
      // The rocket stands on a launch pad in the middle.
      lay(set, "#8c86bd", 0, 0, 11, 8.6, 0, 0.55, 0.2);
      lay(set, "#b6b1dc", 0, 0, 9, 6.6, 0.55, 1.1, 0.2);
      block(0, 0, 2.6, 2.6, 1.1, 10);
      const rocket = S.group(S.scene, 0, 1.1, 0);
      S.shape(rocket, "tube", "#d9a566", 0, 3.6, 0, 2.7, 5.4, 2.7);
      S.shape(rocket, "cone", "#ff5a4e", 0, 7.5, 0, 2.9, 2.6, 2.9);
      for (const y of [1.6, 5.6]) S.shape(rocket, "tube", "#ffffff", 0, y, 0, 2.78, 0.36, 2.78);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        S.slab(rocket, "#ff5a4e", Math.cos(a) * 1.6, 1.1, Math.sin(a) * 1.6, 1.5, 2.2, 0.26, 0.1, 0, -a);
      }
      for (const s of [-1, 1]) {
        S.shape(rocket, "ring", "#ffffff", 0, 4.1, s * 1.32, 1.7, 1.7, 1.6);
        S.shape(rocket, "disc", "#7fd6ff", 0, 4.1, s * 1.3, 1.4, 0.16, 1.4, Math.PI / 2);
      }
      S.fuse(rocket);
      // Each one of these floats, and is made of cheese.
      const cheese = (x, z, size, top) => {
        block(x, z, size * 0.86, size * 0.86, top - 0.6, top);
        const g = S.group(S.scene, x, top - 0.35, z);
        S.shape(g, "tube", "#ffd23d", 0, 0, 0, size, 0.7, size);
        for (let i = 0; i < 6; i++) S.shape(g, "disc", "#e8ac1c", Math.cos(i * 1.9) * size * 0.3, 0.34, Math.sin(i * 1.9) * size * 0.3, 0.5 + (i % 3) * 0.26, 0.05, 0.5 + (i % 3) * 0.26);
        for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) S.shape(g, "tube", "#ffffff", a * size * 0.3, 6.4, b * size * 0.3, 0.05, 12.2, 0.05);
        S.fuse(g);
      };
      both((s) => {
        cheese(s * 7.8, s * -7.4, 5.2, 4.4);
        pad(E, s * 7.8, s * -3.2, 10.4, s > 0 ? "#ff4f8f" : "#19b9d8", "#ffe14d");
        cheese(s * 12.4, s * 8.6, 4.4, 3.6);
        pad(E, s * 12.4, s * 5, 9.6, s > 0 ? "#a457f0" : "#17b36b", "#ffe14d");
        // Moon rocks
        for (const [x, z, w, h] of [[9.8, 1.4, 2, 1.3], [4.2, 7.2, 2.2, 1.3], [11.8, -11.6, 1.9, 2.4], [7.4, 11, 1.8, 2.2]]) {
          block(s * x, s * z, w, w, 0, h);
          S.shape(set, "ball", "#7d77ad", s * x, h * 0.42, s * z, w * 1.24, h * 1.2, w * 1.2, 0, x);
          S.shape(set, "ball", "#938dc4", s * x + 0.3, h * 0.72, s * z - 0.2, w * 0.8, h * 0.66, w * 0.8, 0, z);
        }
        // Somebody came in peace.
        block(s * 17.8, s * 11.8, 3, 3, 0, 5);
        const tone = s > 0 ? "#7be05a" : "#ff8fd0";
        S.shape(soft, "ball", tone, s * 17.8, 1.4, s * 11.8, 3.2, 3, 3);
        S.shape(soft, "ball", tone, s * 17.8, 3.6, s * 11.8, 3, 2.4, 2.6);
        for (const o of [-1, 1]) {
          S.shape(soft, "ball", "#221527", s * 17.8 + o * 0.62, 3.7, s * 11.8 - s * 1.12, 0.8, 1.1, 0.4);
          S.shape(soft, "ball", "#ffffff", s * 17.8 + o * 0.5, 4, s * 11.8 - s * 1.3, 0.26);
          S.shape(soft, "tube", tone, s * 17.8 + o * 0.7, 5, s * 11.8, 0.14, 1.2, 0.14, 0, 0, -o * 0.3);
          S.shape(soft, "ball", "#ffe14d", s * 17.8 + o * 0.9, 5.6, s * 11.8, 0.5);
        }
        // A flag, naturally
        S.shape(set, "tube", "#ffffff", s * 4.8, 2.9, s * -2.6, 0.12, 3.6, 0.12);
        S.slab(set, s > 0 ? "#2fb4ff" : "#ff5c8a", s * 4.8 + 0.9, 4, s * -2.6, 1.7, 1.1, 0.08, 0.03);
      });
      ledge(E, set, ["#d9a566", "#e2b67c", "#c99351"]);
      for (const s of [-1, 1]) S.shape(S.scene, "plane", card(1024, 256, "TOP SECRET CAT LAB", "do not shake"), 0, 7, s * 14.8, 11, 2.8, 1, 0, s > 0 ? Math.PI : 0);
      perch(E, set, ["#d9a566", "#c99351", "#e2b67c"]);
      screen(E, "#d9a566", card(704, 550, "MOON BASE", "no dogs allowed"));
      if (xmas) for (const s of [-1, 1]) Props.lights(S, S.scene, [-20.6, 11.8, s * 14.4], [20.6, 11.8, s * 14.4], 40, 0.9);
      return {
        stand: [1.1, 2.2],
        gifts: [[0, 13.4], [0, -13.4], [7.8, -7.4], [-7.8, 7.4], [3.6, 0]],
        hills: [[0, 0], [7.8, -7.4], [-7.8, 7.4], [0, 13], [0, -13]],
      };
    },
  };

  const arcade = {
    stage: { sky: "#1b1442", sunColor: "#ffe4f2", top: "#f0d9ff", ground: "#6f4ea8", sun: 2.05, fill: 1.7 },
    dusk: ["#120c33", "#3a1f73"],
    build(E) {
      const { S, HX, HZ, xmas, set, soft, block, lay, both, lying, walls } = E;
      // Glowing neon arcade carpet with glowing air-hockey speed strip down the middle
      lying(
        print(E, 1024, 740, (g, w, h) => {
          g.fillStyle = "#22184c";
          g.fillRect(0, 0, w, h);
          for (let i = 0; i < 20; i++)
            for (let j = 0; j < 14; j++) {
              g.fillStyle = (i + j) % 2 ? "#2b1f5e" : "#241952";
              g.fillRect((i * w) / 20, (j * h) / 14, w / 20, h / 14);
              if ((i * 3 + j * 5) % 9 === 0) {
                g.fillStyle = ["#ff5ca8", "#20ebed", "#ffe14d"][(i + j) % 3];
                g.font = "22px Title";
                g.textAlign = "center";
                g.fillText((i + j) % 2 ? "★" : "●", ((i + 0.5) * w) / 20, ((j + 0.65) * h) / 14);
              }
            }
          // Glowing air-hockey speed lanes along the center
          g.fillStyle = "#16ddcc38";
          g.fillRect(w * 0.2, h * 0.34, w * 0.6, h * 0.32);
          g.strokeStyle = "#20ebed";
          g.lineWidth = 8;
          g.strokeRect(w * 0.2, h * 0.34, w * 0.6, h * 0.32);
          g.strokeStyle = "#ff5ca8";
          g.beginPath();
          g.arc(w * 0.5, h * 0.5, 72, 0, 7);
          g.stroke();
        }), 0, 0, 0, HX * 2, HZ * 2);
      walls(
        print(E, 512, 512, (g, w, h) => {
          const sky = g.createLinearGradient(0, 0, 0, h);
          sky.addColorStop(0, "#1c1244");
          sky.addColorStop(1, "#372078");
          g.fillStyle = sky;
          g.fillRect(0, 0, w, h);
          for (let i = 0; i < 8; i++) {
            g.strokeStyle = i % 2 ? "#ff5ca855" : "#20ebed55";
            g.lineWidth = 8;
            g.beginPath();
            g.moveTo(0, i * 64 + 32);
            g.lineTo(w, i * 64 + 32);
            g.stroke();
          }
          g.fillStyle = "#ffe14d";
          g.font = "44px Title";
          g.textAlign = "center";
          g.fillText("★ ARCADE ★", w / 2, 168);
        }), "#ff5ca8");
      // Giant PAW GRAB Claw Machine centerpiece! Steps of giant gold tokens lead up both sides.
      lay(set, "#ff3b7d", 0, 0, 9.2, 5.4, 0, 2.75, 0.2);
      S.slab(set, "#20ebed", 0, 2.76, 0, 9.4, 0.16, 5.6, 0.08);
      for (const s of [-1, 1]) {
        S.shape(S.scene, "plane", S.board("PAW GRAB", "#23144a", "#ffe14d", 512, 128), 0, 1.5, s * 2.73, 7.6, 1.9, 1, 0, s > 0 ? 0 : Math.PI);
        // Giant stacked gold arcade tokens as stairs onto the claw machine
        for (let i = 0; i < 5; i++) {
          const tx = s * (5.1 + i * 0.8), ty = 2.75 - i * 0.55;
          block(tx, 0, 0.8, 2.6, 0, ty);
          S.shape(set, "tube", i % 2 ? "#ffd23d" : "#ffb01f", tx, ty / 2, 0, 2.2, ty, 2.2);
        }
      }
      // Glowing glass trophy pillar & plushie cat on top of the centerpiece
      block(0, 0, 1.8, 1.8, 2.75, 5.6);
      S.shape(S.scene, "soft", S.mat("#aef4ff", { alpha: 0.34, rough: 0.05 }), 0, 4.15, 0, 1.9, 2.8, 1.9);
      S.shape(set, "ball", "#ffd23d", 0, 3.85, 0, 1.3);
      S.shape(set, "cone", "#ff5ca8", 0, 5.8, 0, 2.3, 0.9, 2.3);
      // North & South: glowing arcade prize counters with bouncy neon steps
      ledge(E, set, ["#382475", "#ff5ca8", "#20ebed"]);
      for (const s of [-1, 1])
        S.shape(S.scene, "plane", S.board(s > 0 ? "1 COIN" : "HIGH SCORE", "#160e38", s > 0 ? "#ffe14d" : "#20ebed", 768, 160), 0, 6.4, s * 14.8, 11.4, 2.5, 1, 0, s > 0 ? Math.PI : 0);
      // Corner lookouts made of oversized colorful arcade blocks
      perch(E, set, ["#ff5ca8", "#20ebed", "#ffe14d", "#8a5cff"]);
      // Spawn screens: retro arcade cabinet marquees
      screen(E, "#2f2263", print(E, 704, 550, (g, w, h) => {
        const bg = g.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, "#1d104a");
        bg.addColorStop(1, "#4b1f8c");
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
        g.strokeStyle = "#20ebed";
        g.lineWidth = 18;
        g.strokeRect(18, 18, w - 36, h - 36);
        g.textAlign = "center";
        g.fillStyle = "#ffe14d";
        g.font = "96px Title";
        g.fillText("BUBBLE", w / 2, 195);
        g.fillStyle = "#ff5ca8";
        g.fillText("ARCADE", w / 2, 310);
        g.fillStyle = "#ffffff";
        g.font = "44px Title";
        g.fillText("INSERT 1 FISH", w / 2, 435);
      }));
      both((s) => {
        // High-bounce neon pinball bumper pads!
        pad(E, s * 16.6, s * -7.6, 15.5, "#ff3b7d", "#ffe14d");
        pad(E, s * 8.4, s * 7.8, 15.5, "#20ebed", "#ffffff");
        // Giant retro arcade cabinets for cover
        for (const [x, z, col] of [[9.8, -8.2, "#8a5cff"], [12.4, 7.6, "#ff7a3d"]]) {
          block(s * x, s * z, 2.4, 2.4, 0, 3.8);
          S.slab(set, col, s * x, 1.9, s * z, 2.4, 3.8, 2.4, 0.16);
          S.slab(set, S.mat("#20ebed", { glow: 0.55 }), s * x, 2.5, s * z + (s > 0 ? -1.24 : 1.24), 1.8, 1.2, 0.1, 0.04);
          S.slab(set, "#ffe14d", s * x, 3.6, s * z, 2.45, 0.36, 2.45, 0.08);
        }
        // Giant air-hockey pucks & low bumpers for mid-field cover
        lay(set, "#ff5ca8", s * 8.8, s * 2.2, 2.6, 1.4, 0, 1.25, 0.35);
        lay(set, "#20ebed", s * 5.2, s * -7.4, 2.4, 2.4, 0, 1.4, 0.4);
        // Giant gumball / capsule machine in the far corner
        block(s * 17.8, s * 11.8, 3.4, 3.4, 0, 6.4);
        S.shape(set, "tube", "#ff3b7d", s * 17.8, 1.5, s * 11.8, 3.2, 3, 3.2);
        S.shape(S.scene, "ball", S.mat("#d8f6ff", { alpha: 0.42, rough: 0.05 }), s * 17.8, 4.4, s * 11.8, 3.4);
        for (let i = 0; i < 6; i++)
          S.shape(set, "ball", E.covers[i], s * 17.8 + Math.cos(i * 1.1) * 0.7, 3.8 + (i % 2) * 0.8, s * 11.8 + Math.sin(i * 1.1) * 0.7, 0.9);
      });
      if (xmas) for (const s of [-1, 1]) Props.lights(S, S.scene, [-20.6, 11.6, s * 14.4], [20.6, 11.6, s * 14.4], 40, 1.2);
      return {
        stand: [2.75, 1.8],
        gifts: [[0, 13.4], [0, -13.4], [2.8, 0], [-18, 12.4], [18, -12.4]],
        hills: [[0, 0], [0, 13], [0, -13], [17.6, -11.6], [-17.6, 11.6]],
        // Smooth glide across the glowing air-hockey center strips
        grip: (p) => (p.y < 0.1 && Math.abs(p.x) < 12.5 && Math.abs(p.z) < 4.8 ? 3.8 : 12),
      };
    },
  };

  const backyard = {
    stage: { sky: "#6dc8ff", sunColor: "#fff4cf", top: "#ffffff", ground: "#8ed478", sun: 2.3, fill: 1.8 },
    dusk: ["#4cb2fa", "#cbeeff"],
    build(E) {
      const { S, HX, HZ, xmas, set, soft, block, lay, both, lying, walls } = E;
      // Lush striped sunny lawn with a golden sandbox right in the center
      lying(
        print(E, 1024, 740, (g, w, h) => {
          for (let i = 0; i < 16; i++) {
            g.fillStyle = i % 2 ? "#59c452" : "#67cf5e";
            g.fillRect((i * w) / 16, 0, w / 16 + 1, h);
          }
          // Sunny clover & daisy speckles
          for (let i = 0; i < 90; i++) {
            g.fillStyle = i % 3 ? "#ffffffaa" : "#ffe866cc";
            g.beginPath();
            g.arc((i * 173) % w, (i * 131) % h, 5, 0, 7);
            g.fill();
          }
          // Giant sandbox border in the center
          g.fillStyle = "#b56c35";
          g.beginPath();
          g.roundRect(w * 0.25, h * 0.22, w * 0.5, h * 0.56, 26);
          g.fill();
          g.fillStyle = "#f7d584";
          g.beginPath();
          g.roundRect(w * 0.27, h * 0.25, w * 0.46, h * 0.5, 18);
          g.fill();
        }), 0, 0, 0, HX * 2, HZ * 2);
      // Sunny blue sky + crisp white picket fence walls!
      walls(
        print(E, 512, 512, (g, w, h) => {
          const sky = g.createLinearGradient(0, 0, 0, h);
          sky.addColorStop(0, "#4eaef8");
          sky.addColorStop(0.55, "#b8e9ff");
          sky.addColorStop(0.55, "#5dc256");
          sky.addColorStop(1, "#4aa844");
          g.fillStyle = sky;
          g.fillRect(0, 0, w, h);
          // Fluffy clouds
          g.fillStyle = "#ffffffdd";
          for (const [cx, cy, r] of [[110, 110, 42], [150, 102, 52], [195, 114, 38], [360, 140, 36], [400, 130, 46]]) {
            g.beginPath();
            g.arc(cx, cy, r, 0, 7);
            g.fill();
          }
          // White picket fence planks across lower half
          g.fillStyle = "#fffaf0";
          for (let i = 0; i < 8; i++) {
            const x = i * 64 + 6;
            g.fillRect(x, 275, 50, 237);
            g.beginPath();
            g.moveTo(x, 275);
            g.lineTo(x + 25, 240);
            g.lineTo(x + 50, 275);
            g.fill();
          }
          g.fillStyle = "#efe2cc";
          g.fillRect(0, 340, w, 24);
          g.fillRect(0, 445, w, 24);
        }), "#fffaf0");
      // Giant Sandcastle Fortress centerpiece (climbable from both sides!)
      lay(soft, "#f0c265", 0, 0, 9.6, 6.2, 0, 2.2, 0.24);
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        S.shape(soft, "tube", "#e5b250", a * 4.2, 1.6, b * 2.5, 1.9, 3.2, 1.9);
        S.shape(set, "cone", a * b > 0 ? "#ff5a5a" : "#2fb4ff", a * 4.2, 3.7, b * 2.5, 2.2, 1.3, 2.2);
      }
      // Sand bucket spire right in the middle
      block(0, 0, 2, 2, 2.2, 4.4);
      S.shape(set, "cup", "#ff5ca8", 0, 3.1, 0, 2.1, 1.8, 2.1, Math.PI);
      S.shape(set, "tube", "#ffffff", 0, 4.8, 0, 0.14, 2, 0.14);
      S.slab(set, "#ffe14d", 0.7, 5.4, 0, 1.3, 0.8, 0.08, 0.03);
      both((s) => {
        // Sandcastle ramps up from east & west
        for (let i = 0; i < 4; i++) lay(soft, i % 2 ? "#f0c265" : "#e5b250", s * (5.2 + i * 0.8), 0, 0.8, 2.8, 0, 2.2 - i * 0.55, 0.14);
      });
      // North & South: giant wooden picnic tables with steps
      ledge(E, set, ["#c98144", "#df9a5b", "#b56c35"]);
      // Giant picnic watermelon slices & banners on north/south
      for (const s of [-1, 1]) {
        S.shape(set, "disc", "#249b57", s * 4.2, 2.45, s * 13.4, 2.6, 0.45, 2.6);
        S.shape(set, "disc", "#ff556e", s * 4.2, 2.5, s * 13.4, 2.1, 0.46, 2.1);
      }
      // Corner garden sheds / wooden decks
      perch(E, set, ["#d99352", "#c98144", "#ffe14d"]);
      // Spawn screens: giant CAT JUICE juice boxes!
      screen(E, "#ff8a3d", print(E, 704, 550, (g, w, h) => {
        const bg = g.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, "#ffcf3d");
        bg.addColorStop(1, "#ff6b3d");
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#ffffff";
        g.strokeStyle = "#17b36b";
        g.lineWidth = 22;
        g.lineJoin = "round";
        g.textAlign = "center";
        g.font = "116px Title";
        g.strokeText("CAT JUICE", w / 2, 225);
        g.fillText("CAT JUICE", w / 2, 225);
        g.font = "54px Title";
        g.strokeStyle = "#c4183b";
        g.lineWidth = 14;
        g.strokeText("100% ZOOMIES", w / 2, 365);
        g.fillText("100% ZOOMIES", w / 2, 365);
      }));
      both((s) => {
        // SUPER-BOUNCY Backyard Trampolines!
        pad(E, s * 16.5, s * -7.4, 17, "#272b47", "#38b8ff");
        pad(E, s * 8.5, s * 8.4, 17, "#272b47", "#ff5ca8");
        // Giant red & blue party cups for cover
        for (const [x, z, col] of [[10.2, -7.8, "#e8354a"], [12.8, 7.6, "#1f8fff"]]) {
          block(s * x, s * z, 2.2, 2.2, 0, 3.2);
          S.shape(set, "cup", col, s * x, 1.6, s * z, 2.5, 3.2, 2.5);
          S.shape(set, "ring", "#ffffff", s * x, 3.15, s * z, 2.5, 2.5, 0.4, Math.PI / 2);
        }
        // Colorful pool noodles & garden watering cans
        lay(soft, s > 0 ? "#ff5ca8" : "#38c6ff", s * 8.8, s * 2.6, 3.2, 1.3, 0, 1.25, 0.55);
        lay(soft, "#ffe14d", s * 4.8, s * -8.4, 1.4, 3, 0, 1.25, 0.55);
        // Oversized terracotta flower pots in corners
        block(s * 17.8, s * 11.8, 3.4, 3.4, 0, 6.2);
        S.shape(set, "cup", "#e06d3b", s * 17.8, 1.5, s * 11.8, 3.6, 3, 3.6);
        for (let i = 0; i < 6; i++) {
          const a = i * 1.047;
          S.shape(soft, "ball", i % 2 ? "#ff6ca8" : "#ffe14d", s * 17.8 + Math.cos(a) * 1.1, 4.4, s * 11.8 + Math.sin(a) * 1.1, 1.4);
        }
        S.shape(soft, "ball", "#ff9a3d", s * 17.8, 4.4, s * 11.8, 1.5);
      });
      if (xmas) for (const s of [-1, 1]) Props.lights(S, S.scene, [-20.6, 11.6, s * 14.4], [20.6, 11.6, s * 14.4], 40, 1.2);
      return {
        stand: [2.2, 2.1],
        gifts: [[0, 13.4], [0, -13.4], [2.8, 0], [-18, 12.4], [18, -12.4]],
        hills: [[0, 0], [0, 13], [0, -13], [17.6, -11.6], [-17.6, 11.6]],
      };
    },
  };

  return { living, kitchen, bath, moon, arcade, backyard };
})();
