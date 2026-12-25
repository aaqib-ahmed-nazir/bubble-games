// The eight house guests. One rig serves the hub, every party game, the
// podium and the dressing room. Units match the kart drivers, facing -z.
const Critter = (() => {
  const INK = "#2a1c33",
    CREAM = "#fff0d2";
  const base = [
    { fur: "#f0994a", belly: "#ffe3b0", mark: "#b9612c", paw: "#ffe9c6" },
    { fur: "#ffd92e", belly: "#fff3a6", mark: "#ff9417", paw: "#ff9417" },
    { fur: "#f98f2b", belly: "#fff4dd", mark: "#3a2430", paw: "#fff4dd" },
    { fur: "#fbfaf4", belly: "#ffffff", mark: "#2c2f40", paw: "#2c2f40" },
    { fur: "#5fcf47", belly: "#d9f7a4", mark: "#3a9b34", paw: "#5fcf47" },
    { fur: "#fff3e8", belly: "#ffffff", mark: "#ff8fb8", paw: "#ffd3e0" },
    { fur: "#a3adc6", belly: "#e6ebf5", mark: "#59617c", paw: "#8a94b0" },
    { fur: "#a4623a", belly: "#f3cfa0", mark: "#6e3c22", paw: "#f3cfa0" },
  ];
  const coats = [
    null,
    { fur: "#3d3560", belly: "#8d7fc4", mark: "#231c40", paw: "#ffe27a" },
    { fur: "#f3f8ff", belly: "#ffffff", mark: "#a9c6ec", paw: "#cfe3fb" },
    { fur: "#ffaad9", belly: "#ffe6f5", mark: "#7fd6ff", paw: "#9be0ff" },
    { fur: "#8fe9cd", belly: "#e9fff6", mark: "#3fb596", paw: "#ffffff" },
    { fur: "#3fa9f5", belly: "#c5f1ff", mark: "#1660b8", paw: "#ffe27a" },
    { fur: "#ff5a3c", belly: "#ffd76a", mark: "#8c1d2f", paw: "#ffb02e" },
    { fur: "#5b3bd1", belly: "#8ff2ff", mark: "#ff7be0", paw: "#ff7be0", glow: 0.35 },
    { fur: "#ffc21c", belly: "#ffe896", mark: "#d48300", paw: "#fff0b0", metal: 0.55, rough: 0.28 },
    { fur: "#6ff0d6", belly: "#ffd0f3", mark: "#9a5cff", paw: "#fff07a", glow: 0.3 },
  ];
  const palette = (slot, look) => coats[look?.[3]] || base[slot] || base[0];
  const tint = ["#ff473f", "#1386ff", "#ffb000", "#ac59ed", "#0ac782", "#ff5ca8", "#05ccd9", "#9f6b54"];

  function hat(k, g, id, accent, slot) {
    // Origin is the top of the skull.
    const s = (...a) => k.shape(g, ...a);
    const gold = k.mat("#ffc21c", { metal: 0.5, rough: 0.3 });
    if (id === 1) {
      s("tube", "#ffffff", 0, 0.6, 0, 17.5, 4, 17.5);
      s("cone", "#e8263b", 0, 7, 0.4, 15.5, 11, 15.5, 0.14);
      s("cone", "#e8263b", 2.6, 11, 4, 9, 10, 9, 1.1, 0, -0.5);
      s("ball", "#ffffff", 5, 11.4, 8.6, 5.4);
    } else if (id === 2) {
      s("cone", accent, 0, 7, 0, 11.5, 15, 11.5);
      s("tube", "#fff36b", 0, 4, 0, 9.1, 1.6, 9.1);
      s("tube", "#ffffff", 0, 7.6, 0, 6.3, 1.5, 6.3);
      s("ball", "#fff36b", 0, 15, 0, 4.4);
    } else if (id === 3) {
      s("dome", accent, 0, 0, 0, 19, 17, 18.5);
      s("tube", "#ffffff", 0, 1, 0, 20, 3.8, 19.5);
      s("ball", "#ffffff", 0, 9.4, 0, 6);
    } else if (id === 4) {
      for (const x of [-1, 1]) {
        s("tube", "#8a5430", x * 5, 5, 0, 1.7, 11, 1.7, 0, 0, -x * 0.38);
        s("tube", "#8a5430", x * 9, 9, 0, 1.4, 6.4, 1.4, 0, 0, -x * 1.1);
        s("tube", "#8a5430", x * 6, 11.5, 0, 1.4, 6, 1.4, 0, 0, x * 0.15);
        s("ball", "#8a5430", x * 11.8, 10.3, 0, 1.6);
        s("ball", "#8a5430", x * 5.5, 14.5, 0, 1.6);
      }
      s("tube", "#d6304a", 0, 0.2, 0, 17, 1.8, 16.5);
    } else if (id === 5) {
      s("tube", "#27233d", 0, 0, 0, 19, 1.4, 19);
      s("tube", "#27233d", 0, 6.4, 0, 12, 12, 12);
      s("tube", accent, 0, 2.4, 0, 12.5, 3, 12.5);
    } else if (id === 6) {
      for (let i = 0; i < 9; i++) {
        const t = (i / 9) * Math.PI * 2,
          x = 8.2 * Math.cos(t),
          z = 8.2 * Math.sin(t);
        s("ball", ["#ff6fae", "#fff", "#ffd13d"][i % 3], x, 0.4 + (i % 2) * 0.6, z, 4.4, 3.4, 4.4);
        s("ball", ["#ffd13d", "#ff9e3d", "#fff"][i % 3], x * 1.12, 1.4, z * 1.12, 1.9);
        s("ball", "#4bb543", 8 * Math.cos(t + 0.35), -0.4, 8 * Math.sin(t + 0.35), 3, 1.6, 3);
      }
    } else if (id === 7) {
      s("ring", "#27233d", 0, -4.5, 0, 25, 27, 16);
      for (const x of [-1, 1]) {
        s("tube", accent, x * 10.4, -7, 0, 9, 3.6, 9, 0, 0, Math.PI / 2);
        s("tube", "#27233d", x * 9, -7, 0, 9.8, 2.4, 9.8, 0, 0, Math.PI / 2);
      }
    } else if (id === 8) {
      s("tube", "#ffffff", 0, 2, 0, 13.5, 6, 13.5);
      for (let i = 0; i < 6; i++)
        s("ball", "#ffffff", 4.5 * Math.cos(i * 1.047), 7, 4.5 * Math.sin(i * 1.047), 8.4);
      s("ball", "#ffffff", 0, 9, 0, 9);
    } else if (id === 9) {
      s("dome", "#2b2742", 0, 0, 0, 17, 15, 17);
      s("ball", "#2b2742", 0, 3, -5.5, 25, 10, 3.6, -0.22);
      s("ball", "#2b2742", 0, 2.4, 5, 25, 8, 3.4, 0.2);
      s("ball", "#fff", 0, 4.6, -7.6, 4, 3.6, 1.4, -0.22);
      s("ball", "#2b2742", -0.9, 4.8, -8.4, 1, 1, 0.8);
      s("ball", "#2b2742", 0.9, 4.8, -8.4, 1, 1, 0.8);
      s("ball", gold, 0, 7.6, -6.2, 15, 1.2, 1.4, -0.22);
    } else if (id === 10) {
      s("tube", "#4a35b8", 0, 0, 0, 23, 1.3, 23);
      s("cone", "#5b43d6", 0, 9, 0, 14.5, 19, 14.5, 0.06);
      s("cone", "#5b43d6", 0, 18, 1.8, 5, 6, 5, 0.7);
      s("tube", "#ffd13d", 0, 1.8, 0, 14, 2.6, 14);
      s("star", k.mat("#ffe14d", { glow: 0.5 }), 0, 9.4, -4.4, 5.4, 5.4, 3, 0.3);
      s("star", k.mat("#ffe14d", { glow: 0.5 }), 4.6, 5.4, -3.6, 3, 3, 2, 0.3, -0.8);
    } else if (id === 11) {
      s("dome", k.mat("#aab7cc", { metal: 0.5, rough: 0.35 }), 0, -0.4, 0, 19, 18, 19);
      s("tube", gold, 0, 0.4, 0, 19.6, 2.4, 19.6);
      s("ring", gold, 0, -0.6, 0, 22, 20.6, 22, 0, Math.PI / 2);
      for (const x of [-1, 1]) {
        s("cone", CREAM, x * 11.6, 4.8, 0, 5, 11, 5, 0, 0, -x * 0.62);
        s("tube", gold, x * 9, 1.6, 0, 6, 2, 6, 0, 0, Math.PI / 2 - x * 0.4);
      }
    } else if (id === 12) {
      s("ring", k.mat("#ffe96b", { glow: 0.9 }), 0, 8.5, 0, 17, 17, 13, Math.PI / 2 - 0.12);
    } else if (id === 13) {
      s("tube", gold, 0, 1.8, 0, 14.4, 4.6, 14.4);
      s("tube", "#c4183b", 0, 1, 0, 14.6, 1.6, 14.6);
      for (let i = 0; i < 7; i++) {
        const t = (i * Math.PI * 2) / 7;
        s("cone", gold, 6.5 * Math.sin(t), 6, 6.5 * Math.cos(t), 4.6, 6.4, 3.4, 0, t);
        s("ball", i % 2 ? "#4df1ff" : "#ff4b6d", 6.6 * Math.sin(t), 9.2, 6.6 * Math.cos(t), 2);
      }
    } else if (id === 14) {
      s("tube", "#ff5ca8", 0, 0.2, 0, 17, 2, 16.5);
      for (const x of [-1, 1]) {
        s("tube", "#ffffff", x * 5, 5, 0, 1.2, 10, 1.2, 0, 0, -x * 0.3);
        s("heart", k.mat(x < 0 ? "#ff3d77" : "#ff8fc4", { glow: 0.35 }), x * 7, 12.6, 0, 9, 9, 5, 0, Math.PI, -x * 0.2);
      }
    }
  }
  // Origin is the middle of the face, just in front of the eyes.
  function glasses(k, g, id, slot, look) {
    const s = (...a) => k.shape(g, ...a);
    const pair = (fn) => [-1, 1].forEach(fn);
    if (id === 1 || (id === 0 && slot === 0 && !look[0])) {
      // Goggles rest above the eyes so the face stays readable on the TV.
      pair((x) => {
        s("ball", "#3a2a3c", x * 4.4, 7.2, 1.2, 9, 6.6, 5, -0.5);
        s("ball", k.mat("#35d5f3", { rough: 0.15 }), x * 4.4, 7.5, 0.6, 7.4, 5, 4.6, -0.5);
        s("ball", "#e9fdff", x * 4.4 - 1.4, 8.6, -1, 2, 1.2, 1);
      });
    } else if (id === 2) {
      pair((x) => s("ball", k.mat("#191426", { rough: 0.12 }), x * 4.3, 0.4, -0.6, 8.6, 6.4, 3.2));
      s("cube", "#191426", 0, 2, -0.8, 7, 1.1, 1);
      pair((x) => s("cube", "#191426", x * 9, 1.6, 4, 0.9, 1, 9));
    } else if (id === 3) {
      pair((x) => s("ring", "#27233d", x * 4.4, 0.2, -0.9, 9.8, 9.8, 7));
      s("cube", "#27233d", 0, 1, -1.2, 2.2, 0.9, 0.8);
    } else if (id === 4) {
      s("ball", k.mat("#ff3046", { glow: 0.5 }), 0, -4.4, -2.8, 5.4);
    } else if (id === 5) {
      pair((x) => s("heart", "#ff3d77", x * 4.6, 0, -0.9, 9.4, 9.4, 4, 0, Math.PI));
      s("cube", "#ff3d77", 0, 0.6, -0.9, 3, 1, 0.9);
    } else if (id === 6) {
      s("ball", "#27233d", 4.3, 0.2, -0.6, 7, 6.6, 3);
      s("tube", "#27233d", 0.6, 5, 1.4, 1, 14, 1, 0, 0, 1.12);
    } else if (id === 7) {
      pair((x) => {
        s("ball", "#4a2c1d", x * 2.8, -6.2, -2.6, 6.4, 2.8, 2.4, 0, 0, -x * 0.28);
        s("ball", "#4a2c1d", x * 6, -5.2, -2, 3.2, 1.7, 1.8, 0, 0, x * 0.7);
      });
    } else if (id === 8) {
      pair((x) => s("star", "#ffd13d", x * 4.8, 0.2, -0.9, 11, 11, 4, 0, Math.PI));
      s("cube", "#ffd13d", 0, 0.6, -0.9, 3, 1, 0.9);
    } else if (id === 9) {
      s("ring", k.mat("#ffc21c", { metal: 0.5, rough: 0.3 }), 4.4, 0.2, -1, 9.6, 9.6, 8);
      s("tube", "#ffc21c", 7.8, -6, 0.6, 0.6, 9, 0.6, 0, 0, 0.18);
    }
  }
  // Origin is the neck.
  function wear(k, g, id, accent) {
    const s = (...a) => k.shape(g, ...a);
    const gold = k.mat("#ffc21c", { metal: 0.5, rough: 0.3 });
    if (id === 0) {
      s("ball", accent, 0, 0, 0, 16.5, 5, 15.5);
      s("soft", accent, 5.2, -4.2, -6, 4, 8, 2, -0.3, 0, 0.16);
      s("soft", CREAM, 5.8, -7, -7, 4.1, 1.4, 2.1, -0.3, 0, 0.16);
    } else if (id === 1) {
      s("ball", "#fff", 0, -0.2, 0, 15.5, 2.6, 14.5);
      for (const x of [-1, 1]) s("cone", accent, x * 3.2, -1.6, -7.8, 5.4, 6, 3, 0, 0, x * 1.571);
      s("ball", accent, 0, -1.6, -8.2, 2.8);
    } else if (id === 2) {
      s("ball", "#d62f45", 0, 0, 0, 16, 3.4, 15);
      s("ball", gold, 0, -2.8, -8, 5);
      s("ball", INK, 0, -4, -9.6, 1.4, 1.8, 1);
    } else if (id === 3) {
      s("ball", "#c8283e", 0, -8, 0, 17, 16, 16);
      s("tube", "#ffffff", 0, -0.4, 0, 14.4, 2.8, 13.4);
      for (let i = 0; i < 12; i++) {
        const t = (i / 12) * Math.PI * 2;
        s("ball", i % 2 ? "#ffffff" : "#4bd08b", 8.2 * Math.cos(t), -7.2, 7.8 * Math.sin(t), 2.1);
      }
    } else if (id === 4) {
      for (let i = 0; i < 14; i++) {
        const t = (i / 14) * Math.PI * 2;
        s("ball", i % 2 ? "#ffa9da" : "#ff7fc6", 8.6 * Math.cos(t), -11, 8.2 * Math.sin(t), 7, 2.6, 7);
      }
      s("ball", "#ff5ca8", 0, -9.4, 0, 14.6, 3, 13.6);
    } else if (id === 5) {
      k.slab(g, accent, 0, -6, 9.4, 12, 13, 6.4, 2.4);
      k.slab(g, "#ffffff", 0, -8.6, 12.8, 8, 5, 1.6, 0.7);
      for (const x of [-1, 1]) s("soft", "#27233d", x * 5, -3.6, -5.6, 1.8, 10, 2, 0.24);
    } else if (id === 6) {
      s("ball", accent, 0, 0, 0, 16, 3.4, 15);
      k.slab(g, accent, 0, -8, 9.6, 17, 18, 1.4, 0.6, 0.34);
      s("star", "#ffe14d", 0, -7, 10.9, 9, 9, 3, 0.34);
      s("ball", gold, 0, -0.6, -7.8, 3.4);
    } else if (id === 7) {
      for (const x of [-1, 1])
        for (let i = 0; i < 4; i++)
          s("ball", "#ffffff", x * (6.5 + i * 3), -3 - i * 1.2, 8 + i * 0.4, 5.6, 13 - i * 1.7, 2.4, 0.1, 0, -x * (0.55 + i * 0.2));
    } else if (id === 8) {
      for (const x of [-1, 1]) {
        s("tube", "#e9eef7", x * 3.7, -6, 9.4, 6, 11, 6);
        s("ball", "#ff473f", x * 3.7, -0.6, 9.4, 6, 6.6, 6);
        s("tube", "#27233d", x * 3.7, -12.2, 9.4, 4.4, 2.6, 4.4);
        s("cone", k.mat("#ff9c1f", { glow: 0.9 }), x * 3.7, -15.6, 9.4, 3.6, 5.6, 3.6, Math.PI);
        s("soft", "#27233d", x * 5, -3.6, -5.6, 1.8, 10, 2, 0.24);
      }
    } else if (id === 9) {
      for (const x of [-1, 1]) {
        s("ball", "#ff6fc9", x * 11, 0, 9, 13, 17, 2, 0, 0, -x * 0.7);
        s("ball", "#59d8ff", x * 9, -11, 9, 10, 12, 2, 0, 0, x * 0.6);
        s("ball", "#fff07a", x * 12, 1.5, 9.6, 5, 7, 2, 0, 0, -x * 0.7);
        s("ball", "#fff07a", x * 9.6, -11.6, 9.6, 4, 5, 2, 0, 0, x * 0.6);
      }
      s("ball", INK, 0, -5, 9.4, 2.4, 15, 2.4);
    }
  }
  function head(k, g, slot, c, m) {
    const s = (...a) => k.shape(g, ...a);
    const pair = (fn) => [-1, 1].forEach(fn);
    s("ball", m(c.fur), 0, 0, 0, 20.5, 17.5, 18);
    if (slot !== 1 && slot !== 4) {
      pair((x) => s("ball", m(c.fur), x * 6.2, -2.6, -1.4, 10, 10, 13));
    }
    if (slot === 0 || slot === 2) {
      pair((x) => {
        s("cone", m(c.fur), x * 6.6, 9, 0.5, 8.4, 10.5, 5.4, 0, 0, -x * 0.3);
        s("cone", "#f79a8c", x * 6.6, 8.6, -1.2, 5, 7.4, 3, 0, 0, -x * 0.3);
        s("ball", m(c.belly), x * 2.7, -4.6, -8, 6.6, 5.2, 4.4);
        for (const [dy, dz] of [[2.2, -2.5], [-0.8, -1.5]])
          s("cone", m(c.mark), x * 9.4, dy, dz, 2, 5, 2.4, 0, 0, x * 1.45);
      });
      s("ball", m(c.mark), 0, 7.6, -3.6, 1.8, 3, 6, 0.5);
      pair((x) => s("ball", m(c.mark), x * 3, 7.4, -3.4, 1.5, 2.6, 5, 0.5));
      s("ball", "#ef6b78", 0, -3, -10.2, 2.5, 1.7, 1.6);
      pair((x) =>
        [0.12, -0.14].forEach((r, i) => s("cube", "#fff8e8", x * 8.8, -4 - i * 1.5, -7, 7, 0.3, 0.3, 0, x * 0.3, x * r)),
      );
    } else if (slot === 1) {
      s("ball", m(c.mark), 0, -2.9, -9.4, 9.4, 3.2, 8);
      s("ball", m(c.mark), 0, -5, -8.6, 7, 2.2, 6);
      s("cone", m(c.mark), 0, 10.4, 0, 3, 6, 3, 0.5);
      s("cone", m(c.mark), 1.8, 9.8, 0.6, 2.6, 5, 2.6, 0.4, 0, -0.7);
    } else if (slot === 3) {
      pair((x) => {
        s("ball", m(c.mark), x * 8, 7.4, 0.5, 7.4, 7.4, 4.6);
        s("ball", m(c.mark), x * 4.6, 0.4, -7, 7.6, 8.4, 4, 0, 0, x * 0.5);
      });
      s("ball", m(c.belly), 0, -4.6, -8, 8.4, 5.4, 4.4);
      s("ball", INK, 0, -3.4, -10.2, 3.2, 2.1, 1.8);
    } else if (slot === 4) {
      pair((x) => s("ball", m(c.fur), x * 5.4, 7.4, -2.4, 8.4));
      s("ball", m(c.belly), 0, -5, -4.4, 15, 6.6, 9.6);
      pair((x) => s("ball", m(c.mark), x * 1.3, -1.2, -9.2, 0.9, 0.7, 0.8));
    } else if (slot === 5) {
      pair((x) => {
        s("ball", m(c.fur), x * 6.4, 12.4, 1.2, 6.4, 15.5, 4.6, 0.14, 0, -x * 0.24);
        s("ball", m(c.mark), x * 6.4, 12.4, -0.6, 3.6, 11.5, 2.6, 0.14, 0, -x * 0.24);
        s("ball", m(c.belly), x * 2.5, -4.4, -8, 6, 4.8, 4.2);
      });
      s("ball", m(c.mark), 0, -2.9, -10, 2.8, 1.9, 1.7);
      s("soft", "#ffffff", 0, -6.2, -9.7, 2.6, 2.2, 0.9);
    } else if (slot === 6) {
      pair((x) => {
        s("ball", m(c.fur), x * 10.4, 5, 1, 11, 11, 6.4);
        s("ball", m(c.belly), x * 10.4, 4.7, -1.2, 7, 7.4, 4.4);
      });
      s("ball", m(c.mark), 0, -2, -9.4, 4.6, 6.6, 3.6);
      s("ball", m(c.belly), 0, -6, -6.6, 9, 4, 5);
    } else {
      pair((x) => {
        s("ball", m(c.belly), x * 10.6, 0.6, 1, 6.6, 7.6, 3.6);
        s("ball", m(c.belly), x * 3.8, 1, -6, 8.4, 8.6, 5.6);
      });
      s("ball", m(c.belly), 0, -4.4, -6.4, 13.6, 7.4, 7);
      pair((x) => s("ball", m(c.mark), x * 0.9, -2.9, -10, 0.8, 0.8, 0.6));
      s("cone", m(c.fur), 0, 10, 0, 5, 5, 5, 0.35);
    }
    pair((x) => s("ball", "#ff9b8f", x * 7.6, -3.4, -5.6, 3.6, 2.3, 2.2, 0, x * 0.5));
  }
  function eyes(k, g, slot) {
    const high = slot === 4;
    const list = [];
    for (const x of [-1, 1]) {
      const e = k.group(g, x * (high ? 5.4 : 4.4), high ? 8 : 0.9, high ? -5.9 : -8.1);
      if (high) k.shape(e, "ball", "#ffffff", 0, 0, 0.6, 5.8, 6.2, 2.4);
      k.shape(e, "ball", k.mat("#221527", { rough: 0.18 }), 0, 0, -0.2, high ? 4 : 4.5, high ? 4.8 : 5.7, 2.6);
      k.shape(e, "ball", k.mat("#ffffff", { flat: true }), -0.9, 1.3, -1.4, 1.5, 1.7, 0.6);
      k.shape(e, "ball", k.mat("#ffffff", { flat: true }), 0.8, -1.2, -1.4, 0.8, 0.8, 0.5);
      list.push(e);
    }
    return list;
  }
  // Victory dances, two beats a second. Each returns how far off the floor the
  // body is, how far it moves sideways and back, and how low it squats.
  const dances = {
    // Six... seven. Six... seven.
    sixseven(b, set, r) {
      const w = Math.sin(b * Math.PI);
      set(r.arms[0], -1.4 + w * 0.65, 0, -0.35);
      set(r.arms[1], -1.4 - w * 0.65, 0, 0.35);
      set(r.legs[0], 0);
      set(r.legs[1], 0);
      set(r.hips, 0, 0, w * 0.09);
      set(r.skull, 0, 0, w * 0.22);
      return [Math.abs(w) * 0.9, 0];
    },
    floss(b, set, r) {
      const w = Math.sin(b * Math.PI * 1.5),
        front = Math.floor(b * 0.75) % 2 ? -0.75 : 0.65;
      set(r.arms[0], front, 0, w * 1.15);
      set(r.arms[1], front, 0, w * 1.15);
      set(r.legs[0], 0, 0, -w * 0.16);
      set(r.legs[1], 0, 0, -w * 0.16);
      set(r.hips, 0, 0, -w * 0.2);
      set(r.skull, 0, 0, w * 0.2);
      return [0, -w * 1.9];
    },
    // Locked in. The whole body goes down and up like a gym set.
    pump(b, set, r) {
      const up = Math.abs(Math.sin(b * Math.PI * 0.5));
      set(r.arms[0], -1.1 - up * 1.7, 0, -0.5);
      set(r.arms[1], -1.1 - up * 1.7, 0, 0.5);
      set(r.legs[0], 0, 0, -0.2);
      set(r.legs[1], 0, 0, 0.2);
      set(r.hips, 0);
      set(r.skull, 0.2 - up * 0.4);
      return [Math.max(0, up - 0.8) * 9, 0, 0, 0.24 * (1 - up)];
    },
    // Farming aura. Slow hands, chin up, no effort at all.
    aura(b, set, r) {
      const a = b * Math.PI * 0.5;
      set(r.arms[0], -1.35 + Math.sin(a) * 0.7, 0, -0.45 + Math.cos(a) * 0.7);
      set(r.arms[1], -1.35 - Math.sin(a) * 0.7, 0, 0.45 + Math.cos(a) * 0.7);
      set(r.legs[0], 0);
      set(r.legs[1], 0);
      set(r.hips, 0, Math.sin(a * 0.5) * 0.55, Math.cos(a) * 0.1);
      set(r.skull, -0.2, -Math.sin(a * 0.5) * 0.4);
      return [Math.abs(Math.sin(a)) * 0.7, Math.cos(a) * 1.3];
    },
    flip(b, set, r) {
      const p = (b % 4) / 1.7,
        air = p < 1;
      set(r.arms[0], air ? -1.2 : -0.2, 0, air ? -0.5 : -2.5);
      set(r.arms[1], air ? -1.2 : -0.2, 0, air ? 0.5 : 2.5);
      set(r.legs[0], air ? -1.1 : 0);
      set(r.legs[1], air ? -1.1 : 0);
      set(r.skull, air ? 0.2 : -0.16);
      set(r.hips, 0);
      if (!air) return [Math.max(0, Math.sin((b % 4) * Math.PI * 2)) * 1.6, 0];
      // Turns about the tummy, not the feet.
      const a = (r.hips.rotation.x = p * p * (3 - 2 * p) * Math.PI * 2);
      return [56 * p * (1 - p) + 12 * (1 - Math.cos(a)), 0, -12 * Math.sin(a)];
    },
    twirl(b, set, r) {
      set(r.arms[0], 0, 0, -1.75);
      set(r.arms[1], 0, 0, 1.75);
      set(r.legs[0], -0.5);
      set(r.legs[1], 0.2);
      set(r.skull, -0.1);
      r.hips.rotation.y = (b % 2) * Math.PI;
      return [Math.abs(Math.sin(b * Math.PI)) * 2, 0];
    },
  };
  const moves = Object.keys(dances);
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  function build(k, parent, { slot = 0, look = [0, 0, 0, 0], color } = {}) {
    const c = palette(slot, look),
      accent = color || tint[slot];
    const m = (tone) => (c.glow || c.metal ? k.mat(tone, { glow: c.glow, metal: c.metal, rough: c.rough }) : tone);
    const root = k.group(parent),
      hips = k.group(root, 0, 6.2, 0);
    const torso = k.group(hips);
    k.shape(torso, "ball", m(c.fur), 0, 4.4, 0, 14.6, 16, 13.4);
    k.shape(torso, "ball", m(c.belly), 0, 3.6, -2.6, 11, 12.6, 9.6);
    const cloth = k.group(torso, 0, 10.6, 0);
    wear(k, cloth, look[2], accent);
    k.fuse(torso);
    const skull = k.group(hips, 0, 18.6, 0);
    const mask = k.group(skull);
    head(k, mask, slot, c, m);
    hat(k, k.group(mask, 0, slot === 4 ? 9.4 : 7.2, 0.4), look[0], accent, slot);
    glasses(k, k.group(mask, 0, slot === 4 ? 8 : 1, slot === 4 ? -7.6 : -8.6), look[1], slot, look);
    k.fuse(mask);
    const lids = eyes(k, skull, slot);
    const jaw = k.group(skull, 0, slot === 1 ? -6 : -6.4, slot === 3 || slot === 5 ? -8 : -8.6);
    k.shape(jaw, "ball", "#7a2338", 0, 0, 0, 4, 3, 1.8);
    k.shape(jaw, "ball", "#ff8290", 0, -0.7, -0.5, 2.6, 1.4, 1.3);
    k.fuse(jaw);
    const limb = (x, y, z, arm) => {
      const g = k.group(hips, x, y, z);
      const tone = slot === 3 ? m(c.mark) : m(c.fur);
      if (arm) {
        k.shape(g, "ball", tone, 0, -2.8, 0, 4.8, 8.4, 4.8);
        k.shape(g, "ball", m(c.paw), 0, -6.2, -0.3, 5.2, 4.8, 5.4);
      } else {
        k.shape(g, "ball", tone, 0, -2, 0, 6, 6.4, 6);
        k.shape(g, "ball", m(c.paw), 0, -4.4, -1.4, 6.2, 3.8, 8.2);
      }
      return k.fuse(g);
    };
    const arms = [limb(-7.4, 8.4, -0.4, true), limb(7.4, 8.4, -0.4, true)];
    const legs = [limb(-3.8, 0, 0), limb(3.8, 0, 0)];
    const tail = k.group(hips, 0, 1.4, 6);
    if ([0, 2, 7].includes(slot)) {
      for (let i = 0; i < 7; i++) {
        const f = i / 6;
        k.shape(
          tail,
          "ball",
          m(i === 6 ? c.belly : slot === 0 ? (i % 3 === 1 ? c.mark : c.fur) : i % 2 && slot === 2 ? c.mark : c.fur),
          0,
          f * f * 11,
          2 + Math.sin(f * 1.9) * 6,
          (slot === 0 ? 5.4 : 3.6) - f * 0.6,
          (slot === 0 ? 5.4 : 3.6) - f * 0.6,
          (slot === 0 ? 5.6 : 4) - f * 0.6,
        );
      }
    } else if (slot !== 4) k.shape(tail, "ball", m(slot === 3 ? c.mark : slot === 5 ? c.belly : c.fur), 0, 1, 1, slot === 1 ? 6 : slot === 5 ? 7 : 5, slot === 5 ? 7 : 5, slot === 1 ? 8 : slot === 5 ? 7 : 5);
    k.fuse(tail);
    root.scale.setScalar(1 / 15);
    const rig = {
      root,
      hips,
      torso,
      skull,
      arms,
      legs,
      tail,
      lids,
      jaw,
      slot,
      accent,
      pose: "idle",
      stride: Math.random() * 6,
      nextBlink: 1 + Math.random() * 3,
      // The bounce: how stretched the body is, and how fast that is changing.
      bounce: 0,
      kick: 0,
      oldY: null,
      oldV: 0,
      height: 2.45 + (look[0] ? 0.45 : slot === 5 ? 0.35 : 0),
      face(dx, dz) {
        root.rotation.y = Math.atan2(-dx, -dz);
      },
      turn(dx, dz, f = 0.2) {
        const want = Math.atan2(-dx, -dz),
          d = want - root.rotation.y;
        root.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * f;
      },
      // One pose function keeps all games in the same body language.
      animate(t, dt, { speed = 0, pose = "idle", happy = false, beat = 0 } = {}) {
        rig.stride += dt * (5 + speed * 1.5) * (speed > 0.05 ? 1 : 0.42);
        const s = Math.sin(rig.stride),
          run = Math.min(1, speed / 4);
        const ease = 1 - Math.exp(-dt * 16);
        const set = (o, x, y = 0, z = 0) => {
          o.rotation.x += (x - o.rotation.x) * ease;
          o.rotation.y += (y - o.rotation.y) * ease;
          o.rotation.z += (z - o.rotation.z) * ease;
        };
        hips.rotation.x = wrap(hips.rotation.x);
        hips.rotation.y = wrap(hips.rotation.y);
        let lean = 0,
          back = 0,
          squat = 0;
        let lift = run ? Math.abs(s) * 1.7 * run : Math.sin(t * 2.4 + slot) * 0.22,
          squash = 1 + Math.sin(t * 2.4 + slot) * 0.014;
        if (dances[pose]) [lift, lean, back = 0, squat = 0] = dances[pose](t * 2.1 + beat, set, rig);
        else if (pose === "flop") {
          // Fainted. One leg still has something to say.
          lift = 5;
          lean = 12;
          set(arms[0], -0.9, 0, -0.5);
          set(arms[1], -0.4, 0, 1.9);
          set(legs[0], 0.15);
          set(legs[1], 0.15 + Math.max(0, Math.sin(t * 9)) * (Math.sin(t * 1.1 + slot) > 0.3 ? 0.9 : 0));
          set(hips, 0, 0, 1.45);
          set(skull, 0, 0, 0.12);
        } else if (pose === "cheer") {
          lift = Math.max(0, Math.sin(t * 7 + slot)) * 5;
          set(arms[0], -0.2, 0, -2.6 + s * 0.3);
          set(arms[1], -0.2, 0, 2.6 - s * 0.3);
          set(legs[0], 0);
          set(legs[1], 0);
          set(skull, -0.16, 0, Math.sin(t * 7) * 0.12);
          set(hips, 0);
        } else if (pose === "wave") {
          set(arms[0], 0, 0, -0.2);
          set(arms[1], -0.3, 0, 2.5 + Math.sin(t * 11) * 0.45);
          set(skull, 0, 0, 0.12);
          set(legs[0], 0);
          set(legs[1], 0);
          set(hips, 0);
        } else if (pose === "air") {
          set(arms[0], -0.7, 0, -1.7);
          set(arms[1], -0.7, 0, 1.7);
          set(legs[0], 0.7);
          set(legs[1], -0.6);
          set(hips, -0.08);
          set(skull, -0.12);
        } else if (pose === "throw") {
          set(arms[1], -2.7, 0, 0.3);
          set(arms[0], 0.5, 0, -0.5);
          set(hips, -0.14, 0.35);
          set(skull, 0.05, -0.2);
        } else if (pose === "hold") {
          set(arms[0], -1.5, 0.35);
          set(arms[1], -1.5, -0.35);
          set(legs[0], s * run);
          set(legs[1], -s * run);
          set(skull, 0);
          set(hips, -0.06 * run);
        } else if (pose === "sneak") {
          set(arms[0], -1.25, 0, -0.35 + s * 0.12);
          set(arms[1], -1.25, 0, 0.35 + s * 0.12);
          set(legs[0], s * 0.9 * run);
          set(legs[1], -s * 0.9 * run);
          set(hips, -0.34);
          set(skull, 0.22);
          lift = -0.8 + Math.abs(s) * 1.4 * run;
        } else if (pose === "train") {
          // Dribbling: one paw pumps with the bounce, eyes locked in.
          const up = Math.abs(Math.sin(beat * Math.PI));
          lift = up * 0.9 - 0.7;
          set(arms[0], -0.75 - up * 0.75, 0, -0.34);
          set(arms[1], -0.5, 0, 0.5);
          set(legs[0], 0.28);
          set(legs[1], -0.28);
          set(hips, -0.16, 0.1);
          set(skull, 0.02 + up * 0.08, 0, -0.05);
        } else if (pose === "stun") {
          set(arms[0], 0.3, 0, -0.9);
          set(arms[1], 0.3, 0, 0.9);
          set(skull, 0.1, 0, Math.sin(t * 9) * 0.34);
          set(hips, 0.12, 0, Math.sin(t * 7) * 0.1);
          set(legs[0], 0);
          set(legs[1], 0);
        } else if (pose === "sit") {
          lift = -3.4;
          set(legs[0], -1.45, 0.24);
          set(legs[1], -1.45, -0.24);
          set(arms[0], -0.7, 0, -0.1);
          set(arms[1], -0.7, 0, 0.1);
          set(skull, 0, Math.sin(t * 0.7 + slot) * 0.3);
          set(hips, 0);
        } else {
          set(arms[0], -s * 0.95 * run, 0, -0.24);
          set(arms[1], s * 0.95 * run, 0, 0.24);
          set(legs[0], s * 1.05 * run);
          set(legs[1], -s * 1.05 * run);
          set(hips, -0.17 * run, 0, 0);
          set(skull, 0.1 * run, run ? 0 : Math.sin(t * 0.8 + slot * 2) * 0.16);
        }
        // Stretch on the way up, squash on landing, wobble back to normal.
        const y = root.position.y,
          v = rig.oldY === null || dt <= 0 ? 0 : (y - rig.oldY) / dt;
        rig.oldY = y;
        if (Math.abs(v) < 40) {
          if (rig.oldV < -3 && v > rig.oldV * 0.3) rig.kick -= Math.min(6, -rig.oldV * 0.42);
          else if (v - rig.oldV > 4) rig.kick += 2.4;
          rig.oldV = v;
        }
        if (pose !== rig.pose) rig.kick += pose === "stun" || pose === "flop" ? -4 : pose === "idle" || pose === "hold" ? 0 : 2.2;
        rig.pose = pose;
        const step = Math.min(dt, 0.034);
        rig.kick += (Math.min(0.16, Math.abs(rig.oldV) * 0.012) - rig.bounce) * 260 * step;
        rig.kick *= Math.exp(-step * 11);
        rig.bounce = Math.max(-0.34, Math.min(0.3, rig.bounce + rig.kick * step));
        const tall = 1 + rig.bounce - squat,
          wide = 1 / Math.sqrt(tall);
        hips.scale.set(wide, tall, wide);
        hips.position.set(lean, 6.2 * tall + lift, back);
        torso.scale.set(1 / squash, squash, 1 / squash);
        tail.rotation.set(-0.1 - run * 0.4, Math.sin(t * (3 + run * 6) + slot) * 0.42, 0);
        rig.nextBlink -= dt;
        if (rig.nextBlink < -0.13) rig.nextBlink = 1.4 + Math.random() * 3.4;
        // A knock on the head: one eye goes big, the other goes small.
        const daft = pose === "stun" || pose === "flop";
        const shut = pose === "train" && rig.nextBlink > 0 ? 0.55 : rig.nextBlink < 0 ? 0.1 : pose === "aura" ? 0.5 : happy || pose === "cheer" ? 0.75 : 1;
        for (const [i, e] of lids.entries()) {
          const big = daft ? 1 + (i ? 1 : -1) * 0.42 * (Math.sin(t * 5 + slot) > 0 ? 1 : -1) : pose === "air" ? 1.12 : 1;
          e.scale.x += (big - e.scale.x) * Math.min(1, dt * 20);
          e.scale.y += ((daft ? big : shut * big) - e.scale.y) * Math.min(1, dt * 34);
        }
        const open = pose === "cheer" || pose === "air" || daft || (dances[pose] && pose !== "aura") ? 1.35 : happy ? 1 : 0.42;
        jaw.scale.y += (open - jaw.scale.y) * ease;
      },
    };
    return rig;
  }
  // Still pictures for score chips, crowds and name tags.
  let booth;
  const album = new Map();
  function photo(slot, look = [0, 0, 0, 0], { size = 160, body = false, yaw = 0.35, pose = "idle", happy = true, color } = {}) {
    const id = [slot, look.join("."), size, body, yaw, pose, happy, color].join("|");
    if (album.has(id)) return album.get(id);
    if (!booth) {
      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
      const scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight(0xffffff, 0xd8c6ff, 2.1));
      const sun = new THREE.DirectionalLight(0xfff3dc, 2.4);
      sun.position.set(-3, 5, 7);
      scene.add(sun);
      booth = { renderer, scene, eye: new THREE.PerspectiveCamera(26, 1, 0.1, 50) };
    }
    const { renderer, scene, eye } = booth,
      k = Clay.kit();
    const rig = build(k, scene, { slot, look, color });
    rig.root.rotation.y = Math.PI + yaw;
    for (let i = 0; i < 20; i++) rig.animate(0.35, 0.05, { pose, happy });
    if (pose !== "flop") for (const e of rig.lids) e.scale.set(1, 1, 1);
    rig.root.updateMatrixWorld(true);
    if (body) {
      eye.position.set(0, 1.7, 7.7);
      eye.lookAt(0, 1.38, 0);
    } else {
      eye.position.set(0, 2.05, 5.3);
      eye.lookAt(0, 1.88, 0);
    }
    renderer.setSize(size, size, false);
    renderer.render(scene, eye);
    const c = document.createElement("canvas");
    c.width = c.height = size;
    c.getContext("2d").drawImage(renderer.domElement, 0, 0);
    scene.remove(rig.root);
    k.dispose();
    if (album.size > 260) album.delete(album.keys().next().value);
    album.set(id, c);
    return c;
  }
  // Kart drivers borrow the same clothes. The kart keeps its own body.
  function dress(k, body, slot, look, accent) {
    if (look[0]) hat(k, k.group(body, 0, slot === 4 ? 32 : 30.4, 0), look[0], accent, slot);
    if (look[1]) glasses(k, k.group(body, 0, 24, -9), look[1], slot, look);
    if (look[2]) wear(k, k.group(body, 0, 17, 0), look[2], accent);
  }
  return { build, photo, dress, palette, tint, moves };
})();
