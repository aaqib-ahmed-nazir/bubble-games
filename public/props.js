// Furniture, scenery and seasonal bits for the party sets. A player is about
// 2.4 units tall, so one unit is roughly a cat's head.
const Props = (() => {
  const wraps = ["#e8354a", "#17b36b", "#1f8fff", "#ffb01f", "#a457f0", "#ff6fae", "#19b9d8"];
  const bulbs = ["#ff4b5c", "#ffd23d", "#46e08a", "#4cc3ff", "#ff8ad4"];
  function season(choice = "auto") {
    if (choice !== "auto") return choice;
    const now = new Date(),
      m = now.getMonth(),
      d = now.getDate();
    if (m === 11) return "xmas";
    if ((m === 9 && d > 14) || (m === 10 && d < 2)) return "spooky";
    if (m === 0 && d < 4) return "party";
    return "cosy";
  }
  function gift(S, parent, x, y, z, w, h, d, color, ribbon = "#fff6d8", ry = 0) {
    const g = S.group(parent, x, y + h / 2, z);
    g.rotation.y = ry;
    const r = Math.min(0.12, h * 0.2);
    S.slab(g, color, 0, 0, 0, w, h, d, r);
    S.slab(g, color, 0, h * 0.36, 0, w * 1.05, h * 0.28, d * 1.05, r);
    S.shape(g, "cube", ribbon, 0, 0.005, 0, w * 1.065, h * 1.02, d * 0.16);
    S.shape(g, "cube", ribbon, 0, 0.005, 0, w * 0.16, h * 1.02, d * 1.065);
    const b = Math.min(w, d) * 0.34;
    for (const s of [-1, 1]) S.shape(g, "ball", ribbon, s * b * 0.62, h / 2 + b * 0.32, 0, b * 1.25, b * 0.72, b * 0.6, 0, 0, s * 0.42);
    S.shape(g, "ball", ribbon, 0, h / 2 + b * 0.22, 0, b * 0.55);
    return g;
  }
  function tree(S, parent, x, z, size = 1, lights = true) {
    const g = S.group(parent, x, 0, z);
    g.scale.setScalar(size);
    const body = S.group(g);
    S.shape(body, "tube", "#7a4a2b", 0, 0.5, 0, 0.7, 1.2, 0.7);
    S.shape(body, "cup", "#c8283e", 0, 0.36, 0, 1.5, 0.8, 1.5);
    for (let i = 0; i < 5; i++) {
      const w = 4.5 - i * 0.78,
        y = 1.7 + i * 1.02;
      S.shape(body, "cone", i % 2 ? "#1f8f4e" : "#187a44", 0, y, 0, w, 1.9, w, 0, i * 0.4);
      for (let j = 0; j < 9 - i; j++) {
        const t = (j / (9 - i)) * Math.PI * 2 + i,
          r = w * 0.43;
        S.shape(body, "ball", "#249b57", Math.cos(t) * r, y - 0.78, Math.sin(t) * r, 0.62, 0.36, 0.62);
      }
    }
    S.fuse(body);
    const glow = [];
    if (lights)
      for (let i = 0; i < 46; i++) {
        const f = i / 46,
          t = f * Math.PI * 11,
          r = 2.05 * (1 - f) + 0.16;
        const m = S.keep(
          new THREE.MeshStandardMaterial({ color: bulbs[i % 5], emissive: bulbs[i % 5], emissiveIntensity: 1 }),
        );
        const b = S.shape(g, "ball", m, Math.cos(t) * r, 1.05 + f * 4.9, Math.sin(t) * r, i % 4 ? 0.2 : 0.42);
        b.castShadow = false;
        glow.push(m);
      }
    const star = S.shape(g, "star", S.mat("#ffe14d", { glow: 0.9 }), 0, 7, 0, 1.3);
    S.each((dt, t) => {
      star.rotation.y = t * 0.9;
      glow.forEach((m, i) => (m.emissiveIntensity = 0.35 + 0.95 * Math.max(0, Math.sin(t * 2.6 + (i % 5) * 1.257))));
    });
    return g;
  }
  function pine(S, parent, x, z, s = 1, snow = true) {
    const g = S.group(parent, x, 0, z);
    g.scale.setScalar(s);
    S.shape(g, "tube", "#7a4a2b", 0, 0.5, 0, 0.5, 1.1, 0.5);
    for (let i = 0; i < 3; i++) {
      S.shape(g, "cone", "#23855a", 0, 1.6 + i * 0.95, 0, 2.7 - i * 0.62, 1.7, 2.7 - i * 0.62);
      if (snow) S.shape(g, "cone", "#f4fbff", 0, 1.88 + i * 0.95, 0, 2.2 - i * 0.56, 1.24, 2.2 - i * 0.56);
    }
    return g;
  }
  function fireplace(S, parent, x, z) {
    const g = S.group(parent, x, 0, z),
      brick = S.group(g);
    for (const s of [-1, 1]) S.slab(brick, "#d98a6a", s * 2.05, 1.7, 0, 1.1, 3.4, 1.5, 0.12);
    S.slab(brick, "#d98a6a", 0, 3.1, 0, 5.2, 1, 1.5, 0.12);
    S.slab(brick, "#d98a6a", 0, 6.2, -0.2, 3.7, 5.6, 1.1, 0.12);
    for (let r = 0; r < 6; r++)
      for (const s of [-1, 1])
        S.slab(brick, r % 2 ? "#c97658" : "#e79e7e", s * 2.05 + (r % 2 ? 0.16 : -0.16), 0.36 + r * 0.55, 0.72, 0.62, 0.36, 0.14, 0.05);
    S.slab(brick, "#fff3df", 0, 3.8, 0.16, 6, 0.42, 2.1, 0.12);
    S.slab(brick, "#51344a", 0, 1.35, -0.35, 3.1, 2.7, 0.6, 0.05);
    S.slab(brick, "#8a5a45", 0, 0.12, 0.9, 5.4, 0.24, 1.6, 0.08);
    for (const [dx, r] of [[-0.45, 0.2], [0.45, -0.2], [0, 0]])
      S.shape(brick, "tube", "#7a4a2b", dx, 0.42 + (r ? 0 : 0.28), 0.25, 0.36, 1.7, 0.36, 0, r, Math.PI / 2);
    S.fuse(brick);
    const flames = Array.from({ length: 7 }, (_, i) =>
      S.shape(g, "cone", S.mat(i % 3 ? (i % 3 === 1 ? "#ff8a1f" : "#ffce3d") : "#ff5a2c", { flat: true }), (i - 3) * 0.28, 1, 0.26 + (i % 2) * 0.16, 0.6, 1.3, 0.5),
    );
    const light = new THREE.PointLight("#ff9a4a", 34, 15, 1.7);
    light.position.set(0, 1.7, 2);
    g.add(light);
    S.each((dt, t) => {
      flames.forEach((f, i) => {
        const h = 0.75 + 0.42 * Math.sin(t * 9 + i * 2.1) + 0.2 * Math.sin(t * 17 + i);
        f.scale.y = Math.max(0.3, h) * (1.5 - Math.abs(i - 3) * 0.24);
        f.position.y = 0.55 + f.scale.y / 2;
      });
      light.intensity = 30 + Math.sin(t * 11) * 4 + Math.sin(t * 23) * 3;
    });
    return g;
  }
  function stocking(S, parent, x, y, z, color) {
    const g = S.group(parent, x, y, z);
    S.slab(g, color, 0, -0.4, 0, 0.5, 0.95, 0.26, 0.12);
    S.slab(g, color, 0.18, -0.9, 0, 0.82, 0.42, 0.26, 0.12);
    S.slab(g, "#ffffff", 0, 0.06, 0, 0.62, 0.26, 0.34, 0.1);
    return g;
  }
  function sofa(S, parent, x, z, ry = 0, color = "#3f7fe0") {
    const g = S.group(parent, x, 0, z);
    g.rotation.y = ry;
    const deep = new THREE.Color(color).multiplyScalar(0.8).getStyle();
    S.slab(g, color, 0, 0.62, 0, 6.2, 0.9, 2.5, 0.3);
    S.slab(g, color, 0, 1.7, -0.95, 6.2, 2.3, 0.8, 0.36);
    for (const s of [-1, 1]) {
      S.slab(g, deep, s * 3, 1.15, 0.05, 0.85, 1.75, 2.6, 0.36);
      S.slab(g, color, s * 1.35, 1.2, 0.2, 2.6, 0.55, 2, 0.24);
      for (const d of [-0.9, 0.9]) S.shape(g, "tube", "#7a4a2b", s * 2.7, 0.1, d, 0.24, 0.3, 0.24);
    }
    S.slab(g, "#ffd23d", -1.9, 1.95, -0.25, 1.15, 1.15, 0.4, 0.2, -0.2, 0, 0.2);
    S.slab(g, "#ff6fae", 1.9, 1.95, -0.25, 1.15, 1.15, 0.4, 0.2, -0.2, 0, -0.2);
    return S.fuse(g, true);
  }
  function catTree(S, parent, x, z) {
    const g = S.group(parent, x, 0, z);
    const rope = "#e2b071",
      plush = "#ff7fb6";
    S.slab(g, plush, 0, 0.16, 0, 3, 0.32, 2.6, 0.14);
    for (const [dx, dz, h] of [[-0.8, -0.4, 2.6], [0.8, 0.3, 4.4], [-0.6, -0.5, 6]]) {
      S.shape(g, "tube", rope, dx, h / 2, dz, 0.46, h, 0.46);
      for (let y = 0.5; y < h; y += 0.32) S.shape(g, "tube", "#c48f51", dx, y, dz, 0.5, 0.07, 0.5);
    }
    S.slab(g, plush, -0.8, 2.6, -0.3, 2, 0.26, 1.7, 0.12);
    S.slab(g, plush, 0.8, 4.4, 0.2, 2, 0.26, 1.7, 0.12);
    S.slab(g, "#fff3df", 0.75, 1.3, 0.3, 1.7, 1.7, 1.6, 0.3);
    S.shape(g, "ball", "#51344a", 0.75, 1.3, 1.05, 1, 1, 0.3);
    S.shape(g, "cup", plush, -0.6, 6.1, -0.5, 2, 0.6, 2);
    S.shape(g, "ball", "#fff3df", -0.6, 6.3, -0.5, 1.7, 0.4, 1.7);
    return S.fuse(g, true);
  }
  function lamp(S, parent, x, z, y = 0) {
    const g = S.group(parent, x, y, z);
    S.shape(g, "tube", "#51344a", 0, 0.08, 0, 1.1, 0.16, 1.1);
    S.shape(g, "tube", "#51344a", 0, 2, 0, 0.14, 4, 0.14);
    S.shape(g, "cup", S.mat("#ffe2a0", { glow: 0.5 }), 0, 4.2, 0, 1.6, 1.2, 1.6, Math.PI);
    return g;
  }
  function shelf(S, parent, x, y, z, w = 4, ry = 0) {
    const g = S.group(parent, x, y, z);
    g.rotation.y = ry;
    S.slab(g, "#b97a4b", 0, 0, 0, w, 0.24, 0.9, 0.08);
    const tones = ["#e8354a", "#ffd23d", "#17b36b", "#1f8fff", "#a457f0", "#ff8a3d", "#fff3df"];
    let at = -w / 2 + 0.4;
    for (let i = 0; at < w / 2 - 0.9; i++) {
      const t = 0.2 + ((i * 7) % 5) * 0.05,
        h = 0.95 + ((i * 3) % 4) * 0.12;
      S.slab(g, tones[i % 7], at, 0.12 + h / 2, 0, t, h, 0.66, 0.04);
      at += t + 0.04;
    }
    return S.fuse(g);
  }
  function windowPane(S, parent, x, y, z, night = true) {
    const g = S.group(parent, x, y, z);
    const view = S.sketch(256, 256, (c) => {
      const grad = c.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, night ? "#16245e" : "#64c1ff");
      grad.addColorStop(1, night ? "#4a62b4" : "#d8f4ff");
      c.fillStyle = grad;
      c.fillRect(0, 0, 256, 256);
      if (night) {
        c.fillStyle = "#fff8d0";
        for (let i = 0; i < 40; i++) c.fillRect((i * 67) % 256, (i * 41) % 150, 2, 2);
        c.beginPath();
        c.arc(190, 60, 24, 0, 7);
        c.fill();
      }
      c.fillStyle = night ? "#dbe8ff" : "#8bd96a";
      c.beginPath();
      c.moveTo(0, 210);
      c.quadraticCurveTo(80, 160, 150, 205);
      c.quadraticCurveTo(210, 180, 256, 200);
      c.lineTo(256, 256);
      c.lineTo(0, 256);
      c.fill();
    });
    S.shape(g, "plane", S.picture(view, { alpha: false }), 0, 0, 0.02, 3.4, 3.4, 1);
    const frame = S.group(g);
    for (const s of [-1, 1]) {
      S.slab(frame, "#ffffff", s * 1.75, 0, 0.06, 0.28, 3.8, 0.3, 0.08);
      S.slab(frame, "#ffffff", 0, s * 1.75, 0.06, 3.8, 0.28, 0.3, 0.08);
      S.slab(frame, "#e8354a", s * 2.2, 0.1, 0.24, 0.95, 4.4, 0.3, 0.14);
    }
    S.slab(frame, "#ffffff", 0, 0, 0.06, 0.13, 3.5, 0.16, 0.04);
    S.slab(frame, "#ffffff", 0, 0, 0.06, 3.5, 0.13, 0.16, 0.04);
    S.shape(frame, "tube", "#b97a4b", 0, 2.35, 0.24, 0.16, 5.8, 0.16, 0, 0, Math.PI / 2);
    S.fuse(frame);
    return g;
  }
  // A string of bulbs that droops between two points.
  function lights(S, parent, a, b, n = 14, sag = 0.7, tones = bulbs) {
    const g = S.group(parent),
      glow = [];
    for (let i = 0; i <= n; i++) {
      const f = i / n,
        x = a[0] + (b[0] - a[0]) * f,
        z = a[2] + (b[2] - a[2]) * f,
        y = a[1] + (b[1] - a[1]) * f - Math.sin(f * Math.PI) * sag;
      const c = tones[i % tones.length];
      const m = S.keep(new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1 }));
      S.shape(g, "ball", m, x, y, z, 0.24, 0.32, 0.24).castShadow = false;
      glow.push(m);
    }
    S.each((dt, t) => glow.forEach((m, i) => (m.emissiveIntensity = 0.4 + 0.9 * (Math.sin(t * 3 + i * 1.7) > 0 ? 1 : 0.1))));
    return g;
  }
  function bunting(S, parent, a, b, n = 12, sag = 0.8, tones = wraps) {
    const g = S.group(parent);
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      S.shape(g, "cone", tones[i % tones.length], a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - Math.sin(f * Math.PI) * sag, a[2] + (b[2] - a[2]) * f, 0.7, 0.8, 0.12, Math.PI);
    }
    return S.fuse(g);
  }
  function balloon(S, parent, x, y, z, color) {
    const g = S.group(parent, x, y, z);
    S.shape(g, "ball", S.mat(color, { rough: 0.25 }), 0, 0, 0, 1, 1.2, 1);
    S.shape(g, "cone", color, 0, -0.66, 0, 0.2, 0.2, 0.2);
    S.shape(g, "tube", "#ffffff", 0, -1.7, 0, 0.03, 2, 0.03);
    const seed = x * 3 + z;
    S.each((dt, t) => {
      g.position.y = y + Math.sin(t * 1.1 + seed) * 0.16;
      g.rotation.z = Math.sin(t * 0.8 + seed) * 0.07;
    });
    return g;
  }
  function pumpkin(S, parent, x, z, s = 1) {
    const g = S.group(parent, x, 0.62 * s, z);
    g.scale.setScalar(s);
    for (let i = 0; i < 7; i++) {
      const t = (i / 7) * Math.PI * 2;
      S.shape(g, "ball", i % 2 ? "#ff8a1f" : "#f5780f", Math.cos(t) * 0.36, 0, Math.sin(t) * 0.36, 1, 1.25, 1);
    }
    S.shape(g, "tube", "#4b8f35", 0, 0.72, 0, 0.2, 0.4, 0.2, 0, 0, 0.2);
    const lit = S.mat("#ffe14d", { flat: true });
    for (const e of [-1, 1]) S.shape(g, "cone", lit, e * 0.3, 0.16, 0.86, 0.3, 0.3, 0.1);
    S.shape(g, "ball", lit, 0, -0.24, 0.84, 0.72, 0.2, 0.12);
    return g;
  }
  function snowman(S, parent, x, z, s = 1, hat = "#27233d", scarf = "#e8354a") {
    const g = S.group(parent, x, 0, z);
    g.scale.setScalar(s);
    S.shape(g, "ball", "#f7fcff", 0, 0.75, 0, 1.8, 1.6, 1.8);
    S.shape(g, "ball", "#f7fcff", 0, 1.85, 0, 1.3, 1.25, 1.3);
    S.shape(g, "tube", scarf, 0, 1.4, 0, 1.12, 0.24, 1.12);
    S.shape(g, "cone", "#ff8a1f", 0, 1.86, 0.84, 0.18, 0.6, 0.18, Math.PI / 2);
    for (const e of [-1, 1]) {
      S.shape(g, "ball", "#221527", e * 0.24, 2.06, 0.56, 0.17);
      S.shape(g, "tube", "#7a4a2b", e * 1.1, 1.25, 0, 0.09, 1.1, 0.09, 0, 0, -e * 1.1);
    }
    for (let i = 0; i < 2; i++) S.shape(g, "ball", "#221527", 0, 0.7 + i * 0.36, 0.9 - i * 0.07, 0.15);
    S.shape(g, "tube", hat, 0, 2.42, 0, 1.2, 0.1, 1.2);
    S.shape(g, "tube", hat, 0, 2.8, 0, 0.78, 0.8, 0.78);
    return g;
  }
  function cane(S, parent, x, z, s = 1, lean = 0) {
    const g = S.group(parent, x, 0, z);
    g.scale.setScalar(s);
    g.rotation.z = lean;
    for (let i = 0; i < 9; i++) S.shape(g, "tube", i % 2 ? "#ffffff" : "#e8354a", 0, 0.16 + i * 0.32, 0, 0.34, 0.33, 0.34);
    for (let i = 0; i < 7; i++) {
      const t = Math.PI - (i / 6) * Math.PI * 1.05;
      S.shape(g, "tube", i % 2 ? "#e8354a" : "#ffffff", 0.55 + Math.cos(t) * 0.55, 2.95 + Math.sin(t) * 0.55, 0, 0.34, 0.36, 0.34, 0, 0, t);
    }
    return g;
  }
  // The big man himself. He reads from right across the living room.
  function santa(S, parent) {
    const g = S.group(parent),
      red = "#e3273d",
      skin = "#ffc9a3",
      white = "#fdfdff";
    const body = S.group(g);
    S.shape(body, "ball", red, 0, 2, 0, 3.7, 3.7, 3.2);
    S.shape(body, "tube", "#27233d", 0, 1.85, 0, 3.72, 0.46, 3.22);
    S.slab(body, "#ffc21c", 0, 1.85, 1.62, 0.8, 0.62, 0.2, 0.08);
    S.shape(body, "tube", white, 0, 0.7, 0, 2.9, 0.5, 2.7);
    for (const s of [-1, 1]) {
      S.shape(body, "ball", red, s * 0.95, 0.75, 1.3, 1.3, 1.2, 2.2);
      S.shape(body, "ball", "#27233d", s * 0.95, 0.62, 2.5, 1.1, 1.2, 1.3);
      S.shape(body, "tube", white, s * 0.95, 0.68, 1.95, 1.24, 0.4, 1.24, Math.PI / 2);
    }
    S.fuse(body);
    const head = S.group(g, 0, 4, 0.15),
      mask = S.group(head);
    S.shape(mask, "ball", skin, 0, 0, 0, 2, 1.9, 1.8);
    S.shape(mask, "ball", white, 0, -0.62, 0.34, 2.05, 1.6, 1.5);
    S.shape(mask, "ball", white, 0, -1.2, 0.5, 1.3, 1.1, 1);
    for (const s of [-1, 1]) {
      S.shape(mask, "ball", white, s * 0.36, -0.28, 0.98, 0.86, 0.42, 0.46, 0, 0, -s * 0.3);
      S.shape(mask, "ball", white, s * 0.42, 0.52, 0.8, 0.56, 0.2, 0.26, 0, 0, s * 0.18);
      S.shape(mask, "ball", "#ff9b8f", s * 0.62, -0.02, 0.72, 0.42, 0.34, 0.3);
    }
    S.shape(mask, "ball", "#ff8f86", 0, -0.02, 1, 0.42, 0.36, 0.4);
    S.shape(mask, "tube", white, 0, 0.72, 0, 2, 0.5, 1.9);
    S.shape(mask, "cone", red, 0, 1.5, -0.1, 1.75, 1.5, 1.65, -0.12);
    S.shape(mask, "cone", red, 0.5, 2, -0.3, 0.95, 1.3, 0.95, 0, 0, -1);
    S.shape(mask, "ball", white, 1.1, 1.9, -0.3, 0.6);
    S.fuse(mask);
    const eyes = [-1, 1].map((s) => {
      const e = S.group(head, s * 0.4, 0.22, 0.84);
      S.shape(e, "ball", "#221527", 0, 0, 0, 0.3, 0.4, 0.2);
      S.shape(e, "ball", S.mat("#fff", { flat: true }), -0.06, 0.1, 0.09, 0.1);
      return e;
    });
    const arms = [-1, 1].map((s) => {
      const a = S.group(g, s * 1.65, 2.8, 0.3);
      S.shape(a, "ball", red, 0, -0.7, 0.3, 1, 2, 1.1, -0.4);
      S.shape(a, "tube", white, 0, -1.4, 0.7, 0.86, 0.34, 0.86, -0.6);
      S.shape(a, "ball", "#27233d", 0, -1.65, 0.9, 0.8);
      return S.fuse(a);
    });
    return { root: g, head, eyes, arms };
  }
  function armchair(S, parent, x, z, color = "#17916b") {
    const g = S.group(parent, x, 0, z);
    S.slab(g, color, 0, 0.7, 0, 4.6, 1, 3.4, 0.3);
    S.slab(g, color, 0, 2.9, -1.5, 4.6, 4.6, 0.9, 0.44);
    for (const s of [-1, 1]) S.slab(g, color, s * 2.3, 1.6, 0, 0.9, 1.7, 3.4, 0.42);
    return S.fuse(g, true);
  }
  function cottage(S, parent, x, z, ry = 0, tone = "#c98149", s = 1) {
    const g = S.group(parent, x, 0, z);
    g.rotation.y = ry;
    g.scale.setScalar(s);
    S.slab(g, tone, 0, 1.6, 0, 5, 3.2, 4, 0.2);
    for (const d of [-1, 1]) {
      S.slab(g, "#fbfdff", d * 1.6, 4.05, 0, 4, 0.5, 5, 0.22, 0, 0, -d * 0.72);
      S.slab(g, S.mat("#ffe07a", { glow: 0.55 }), d * 1.5, 1.9, 2, 1, 1, 0.12, 0.05);
      S.slab(g, "#ffffff", d * 1.5, 1.9, 2.03, 0.1, 1, 0.14, 0.03);
    }
    S.slab(g, "#8c3b2e", 0, 1.1, 2, 1.1, 2.1, 0.16, 0.07);
    S.shape(g, "ball", "#ffc21c", 0.34, 1.1, 2.12, 0.15);
    S.slab(g, "#b5563f", 1.3, 4.8, -0.6, 0.9, 1.9, 0.9, 0.08);
    S.slab(g, "#fbfdff", 1.3, 5.8, -0.6, 1.1, 0.3, 1.1, 0.12);
    return g;
  }
  return {
    wraps, bulbs, season, gift, tree, pine, fireplace, stocking, sofa, catTree, lamp, shelf,
    windowPane, lights, bunting, balloon, pumpkin, snowman, cane, santa, armchair, cottage,
  };
})();
