// Present Stackers. A swinging present, one button and a lot of nerve. The
// reveal at the end pulls back to show every tower at full height.
Party.add("stack", (G) => {
  const S = Stage.open({ sky: "#26346f", fov: 30, reach: 20, sunAt: [-8, 16, 14], sun: 2, fill: 1.65, top: "#e6ecff", ground: "#9fb3ff" });
  S.sky("#0f1846", "#7187de", { stars: 230, moon: [180, 100, 24] });
  const n = G.cast.length,
    gap = Math.min(4.3, 27 / n),
    BH = 0.92,
    FULL = Math.min(2.7, gap * 0.62),
    KEEP = 4;
  const set = S.group(S.scene);
  S.shape(set, "disc", "#eef5ff", 0, -0.5, -4, 120, 1, 90).castShadow = false;
  for (let i = 0; i < 22; i++) Props.pine(S, set, -26 + i * 2.5, -11 - (i % 3) * 2.6, 1.1 + (i % 4) * 0.25);
  Props.cottage(S, set, -13, -9, 0.3, "#d7655a", 1.2);
  Props.cottage(S, set, 13, -9, -0.3, "#c98149", 1.2);
  S.fuse(set);
  Props.tree(S, S.scene, 0, -10, 1.4);
  S.snowfall({ n: 360, box: [44, 24, 20], at: [0, 10, 0], size: 0.18 });
  const zoom = clamp((n * gap) / 15, 1, 1.75);
  const near = [0, 5.4 * zoom, 21 * zoom],
    aim = [0, 4.05 * zoom, 0];
  S.cam(...near, ...aim);
  const debris = [];
  function block(parent, w, tone, x, y) {
    const g = S.group(parent, x, y, 0);
    S.slab(g, Props.wraps[tone], 0, 0, 0, w, BH * 0.97, 1.9, 0.1);
    S.shape(g, "cube", "#fff6d8", 0, 0, 0, Math.min(0.34, w * 0.3), BH * 0.99, 1.93);
    S.shape(g, "cube", "#fff6d8", 0, 0, 0, w * 1.008, BH * 0.99, 0.3);
    return S.fuse(g);
  }
  for (const [i, p] of G.cast.entries()) {
    p.col = (i - (n - 1) / 2) * gap;
    p.tower = S.group(S.scene, p.col, 0, 0);
    const base = S.group(p.tower);
    S.slab(base, p.color, 0, 0.22, 0, FULL + 0.55, 0.44, 2.5, 0.14);
    S.slab(base, "#ffffff", 0, 0.45, 0, FULL + 0.25, 0.1, 2.2, 0.05);
    S.fuse(base);
    p.rig = S.critter(p, 0.8);
    Object.assign(p, { blocks: [], w: FULL, x: 0, phase: i * 1.7, combo: 0, drop: null, sink: 0, wait: 0, tone: i % 7, joy: 0 });
    p.next = null;
    p.crane = S.group(S.scene, p.col, 0, 0);
    S.slab(p.crane, "#ffd23d", 0, 0.25, 0, FULL * 0.7, 0.22, 0.4, 0.08);
    S.shape(p.crane, "tube", "#fff", 0, 6, 0, 0.06, 11.5, 0.06);
  }
  const topOf = (p) => 0.5 + p.blocks.length * BH;
  function serve(p) {
    p.tone = (p.tone + 1) % 7;
    p.next = block(S.scene, p.w, p.tone, p.col, 0);
    p.phase = Math.random() < 0.5 ? -Math.PI / 2 : Math.PI / 2;
  }
  function land(p) {
    const last = p.blocks.at(-1) || { x: 0, w: FULL + 0.3 };
    const off = p.x - last.x,
      over = Math.min(p.x + p.w / 2, last.x + last.w / 2) - Math.max(p.x - p.w / 2, last.x - last.w / 2);
    const y = topOf(p) + BH / 2 - p.sink;
    S.scene.remove(p.next);
    if (over < 0.16) {
      // Clean miss. The whole present goes, and it takes two friends along.
      debris.push({ g: block(S.scene, p.w, p.tone, p.col + p.x, y), vx: Math.sign(off) * 2.4, vy: 1, spin: -Math.sign(off) * 3 });
      for (let i = 0; i < 2 && p.blocks.length > 1; i++) {
        const b = p.blocks.pop();
        p.tower.remove(b.g);
        debris.push({ g: block(S.scene, b.w, b.tone, p.col + b.x, y - (i + 1) * BH), vx: Math.sign(off) * (1.4 + i), vy: 2, spin: -Math.sign(off) * 2 });
      }
      p.w = Math.max(p.blocks.at(-1)?.w || 0, FULL * 0.6);
      if (p.blocks.length) p.blocks.at(-1).w = p.w;
      p.combo = 0;
      G.score(p, p.blocks.length - p.score, { x: p.col, y: y + 1.4, z: 1 });
      G.sfx.boom();
      G.sfx.sad();
      G.buzz(p, 320);
      p.wait = 0.75;
      p.joy = -0.9;
    } else {
      const perfect = Math.abs(off) < 0.075 + FULL * 0.03;
      let x = last.x,
        w = p.w;
      if (perfect) {
        p.combo++;
        w = Math.min(FULL, Math.max(p.w, Math.min(last.w, FULL)) + (p.combo > 1 ? 0.2 : 0.06));
        x = clamp(last.x, -FULL * 0.5, FULL * 0.5);
        G.sfx.pop(Math.min(7, p.combo + 1));
        G.sfx.place();
        S.float({ 1: "Perfect!", 6: "SIX...", 7: "SEVEN!" }[p.combo] || "Perfect x" + p.combo, p.col, y + 1.5, 1, "#fff36b", 34);
        S.burst(p.col + x, y, 1, { n: 16, color: ["#fff36b", "#fff", p.color], speed: 4.6, size: 0.2, up: 2.4 });
        p.joy = 0.6;
        if (p.combo === 4 && !p.bot) Hype.cook();
      } else {
        p.combo = 0;
        w = over;
        const l = Math.max(p.x - p.w / 2, last.x - last.w / 2);
        x = l + w / 2;
        const cut = p.w - w,
          cx = off > 0 ? x + w / 2 + cut / 2 : x - w / 2 - cut / 2;
        if (cut > 0.05) debris.push({ g: block(S.scene, cut, p.tone, p.col + cx, y), vx: Math.sign(off) * 1.7, vy: 0.6, spin: -Math.sign(off) * 4 });
        G.sfx.place();
      }
      const b = { x, w, tone: p.tone, g: block(p.tower, w, p.tone, x, topOf(p) + BH / 2) };
      p.blocks.push(b);
      p.w = w;
      G.score(p, 1);
      p.wait = 0.16;
      G.buzz(p, 25);
    }
    p.next = null;
  }
  function crumble(dt) {
    for (const d of [...debris]) {
      d.vy -= 17 * dt;
      d.g.position.x += d.vx * dt;
      d.g.position.y += d.vy * dt;
      d.g.position.z += dt * 2;
      d.g.rotation.z += d.spin * dt;
      if (d.g.position.y < -3) {
        S.scene.remove(d.g);
        debris.splice(debris.indexOf(d), 1);
      }
    }
  }
  function pose(p, dt, t) {
    const want = Math.max(0, p.blocks.length - KEEP) * BH;
    p.sink += (want - p.sink) * Math.min(1, dt * 6);
    p.tower.position.y = -p.sink;
    p.joy -= Math.sign(p.joy) * dt;
    // The builder stands beside the tower and looks up at it.
    p.rig.root.position.set(p.col + gap * 0.36, 0, 2.3);
    p.rig.root.rotation.y = Math.PI + 0.45;
    p.rig.animate(t, dt, { pose: p.joy > 0.05 ? "cheer" : p.joy < -0.05 ? "stun" : "idle", happy: true });
  }
  const live = (p) => G.view(p, { l: "button", a: "DROP", live: "🎁 " + p.score + (p.combo > 1 ? "  Perfect x" + p.combo : "") });
  let ended = 0;
  return {
    seconds: 60,
    zoom: 0.58,
    lean: 0.75,
    overTime: 4.4,
    unit: (p) => p.score + (p.score === 1 ? " present" : " presents"),
    keys: ["Space drops the present", "Anything hanging off gets chopped", "Perfect drops grow your present back"],
    idle(dt, t) {
      crumble(dt);
      for (const p of G.cast) {
        if (!ended) pose(p, dt, t);
        if (!G.left || G.left > 0) continue;
        // The reveal. Towers rise out of the snow and the camera backs off.
        if (p.next) {
          S.scene.remove(p.next);
          p.next = null;
        }
        p.crane.visible = false;
        p.sink += (0 - p.sink) * Math.min(1, dt * 2.4);
        p.tower.position.y = -p.sink;
        p.rig.root.position.set(p.col, topOf(p) - p.sink, 0);
        p.rig.root.rotation.y = Math.PI;
        p.rig.animate(t, dt, { pose: "cheer", happy: true });
      }
      if (G.left <= 0) {
        ended += dt;
        const high = Math.max(6, ...G.cast.map((p) => topOf(p))) + 4;
        const dist = Math.max(near[2], high * 2.05);
        S.glide(0, high * 0.52, dist, 0, high * 0.47, 0, dt * 2.6);
      }
    },
    pads: () => G.cast.forEach(live),
    play(dt, t) {
      crumble(dt);
      for (const p of G.cast) {
        p.wait -= dt;
        if (!p.next && p.wait <= 0 && !p.falling) serve(p);
        const y = topOf(p) + BH / 2 - p.sink;
        if (p.next) {
          if (p.fall != null) {
            p.fall += dt * 34;
            p.high -= p.fall * dt;
            if (p.high <= 0) {
              p.fall = null;
              land(p);
            }
          } else {
            const pace = 1.75 + Math.min(2.1, p.blocks.length * 0.055);
            p.phase += dt * pace;
            p.x = Math.sin(p.phase) * (gap * 0.52);
            p.high = 1.5;
            if (p.tap("a")) p.fall = 2;
          }
          if (p.next) p.next.position.set(p.col + p.x, y + p.high, 0);
          p.crane.position.set(p.col + p.x, y + 1.5 + BH / 2, 0);
          p.crane.visible = p.fall == null;
        } else {
          p.tap("a");
          p.crane.visible = false;
        }
        pose(p, dt, t);
        live(p);
      }
    },
    bot(p) {
      if (!p.next || p.fall != null) return;
      p.steady ??= 0.75 + Math.random() * 0.8;
      p.skill ??= (Math.random() - 0.5) * [1.5, 1, 0.45][G.level] * p.steady;
      const last = p.blocks.at(-1)?.x || 0;
      const v = Math.cos(p.phase);
      // Aim for the middle, with a steady hand that depends on skill.
      p.rest = (p.rest ?? 0.4) - 1 / 60;
      if (p.rest < 0 && Math.abs(p.x - last - p.skill * 0.6) < 0.11 && Math.abs(v) > 0.2) {
        p.hit("a");
        p.skill = null;
        p.rest = 0.25 + Math.random() * [1.5, 0.9, 0.35][G.level];
      }
    },
    draw(pen) {
      for (const p of G.cast) {
        if (!ended && Stage.mine(p)) Stage.tag(p, p.rig.root.position.x, p.rig.root.position.y + 2.5, p.rig.root.position.z);
        const y = ended ? topOf(p) - p.sink + 3 : -0.1;
        const at = S.project(p.col, y, ended ? 0 : 2.6);
        if (ended) Stage.text(String(p.score), at.x, at.y, 46, "#ffdf17");
        else if (p.blocks.length > KEEP) {
          const top = S.project(p.col - FULL * 0.5 - 0.35, topOf(p) - p.sink, 1);
          Stage.text(String(p.score), top.x, top.y, 34, "#ffdf17", "right");
        }
      }
    },
  };
});
