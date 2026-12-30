// The cast of Vacuum Panic, shared by the living room on the TV and the AR game
// on a phone. S is any Clay modelling kit.
const Vacs = (S) => {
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
  const points = { robot: 2, bunny: 1, mouse: 4, ufo: 3, gold: 6 };
  function king(parent) {
    const g = S.group(parent);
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
    return { g, eyes, hose, nozzle };
  }
  return { makers, points, king };
};
// The King's hose never stops swinging.
Vacs.wave = (k, t) => {
  const tip = [3.6 + Math.sin(t * 1.7) * 2.4, 1.2 + Math.abs(Math.sin(t * 2.3)) * 3.2, 4.2];
  k.hose.forEach((h, i) => {
    const f = i / 11;
    h.position.set(2.4 + (tip[0] - 2.4) * f + Math.sin(f * 3.1 + t * 3) * 0.5, 4.4 + (tip[1] - 4.4) * f + Math.sin(f * 3.14) * 2.6, 0.4 + (tip[2] - 0.4) * f);
  });
  k.nozzle.position.set(...tip);
  k.nozzle.rotation.set(0.5, 0, Math.sin(t * 2) * 0.4);
};
