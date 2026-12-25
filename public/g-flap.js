// Flappy Bubble. One button. Everyone flies the same course at once, so the
// gaps are fair. A crash costs time and your streak, never the whole round.
Party.add("flap", (G) => {
  const S = Stage.open({ sky: "#8fdcff", fog: [44, 90], fov: 32, reach: 19, sunAt: [-9, 18, 14], sun: 2.3, fill: 1.85, ground: "#bfe8a8" });
  S.sky("#2f9df0", "#d9f6ff");
  S.cam(0, 6, 27, 0, 6, 0);
  // The daily run deals the same course to everyone and gives one life.
  const roll = G.daily ? Daily.dice(G.daily) : Math.random;
  let over = 0,
    waiting = !!G.daily,
    hint = false;
  const marks = G.daily ? Daily.marks(G.daily) : [];
  const n = G.cast.length,
    TOP = 11.6,
    SPACE = 9.5,
    WIDE = 1.15;
  const sun = S.shape(S.scene, "disc", S.mat("#fff3b0", { flat: true }), 15, 13.5, -50, 11, 0.1, 11, Math.PI / 2);
  sun.material.fog = false;
  // Clouds and hills drift past at two speeds.
  const drift = [];
  for (let i = 0; i < 9; i++) {
    const g = S.group(S.scene, -40 + i * 10, 7 + ((i * 5) % 4) * 2.2, -17 - (i % 3) * 3);
    for (const [x, y, r] of [[-1.9, 0, 2.2], [0, 0.6, 3.1], [2, 0.1, 2.4], [0.4, -0.5, 3]]) S.shape(g, "ball", "#ffffff", x, y, 0, r * 1.25, r, r);
    S.fuse(g, true);
    drift.push([g, 0.16, 90]);
  }
  for (let i = 0; i < 10; i++) {
    const g = S.group(S.scene, -45 + i * 9, -1.5, -10 - (i % 2) * 2);
    S.shape(g, "ball", i % 2 ? "#7fd067" : "#95dc74", 0, 0, 0, 14, 7 + (i % 3) * 2, 6);
    S.fuse(g, true);
    drift.push([g, 0.4, 90]);
  }
  const grass = S.group(S.scene);
  S.slab(grass, "#66c251", 0, -1.6, 0, 80, 3, 9, 0.3);
  S.slab(grass, "#57ad45", 0, -0.35, 4.4, 80, 0.5, 0.5, 0.2);
  S.fuse(grass, true);
  for (let i = 0; i < 16; i++) {
    const g = S.group(S.scene, -40 + i * 5, -0.1, 2.6 + (i % 3) * 0.6);
    for (let j = 0; j < 3; j++) S.shape(g, "cone", "#4aa53b", (j - 1) * 0.24, 0.3, 0, 0.24, 0.8, 0.24, 0, 0, (1 - j) * 0.3);
    if (i % 2) S.shape(g, "ball", ["#ff7ab8", "#fff36b", "#ffffff"][i % 3], 0.5, 0.5, 0, 0.42);
    S.fuse(g);
    drift.push([g, 1, 80]);
  }
  // A gate is two scratching posts, one of them upside down. Six are reused.
  const tones = ["#ff5ca8", "#8a5cff", "#19b9d8", "#ff8a1f", "#17b36b", "#f0432e"];
  function post(parent, tone, way) {
    const g = S.group(parent);
    S.shape(g, "tube", "#e9c084", 0, -way * 6.6, 0, 1.7, 12, 1.7);
    for (let i = 0; i < 13; i++) S.shape(g, "tube", "#c9965a", 0, -way * (1.1 + i * 0.9), 0, 1.82, 0.16, 1.82);
    S.slab(g, tone, 0, -way * 0.35, 0, WIDE * 2, 0.7, 2.3, 0.26);
    S.slab(g, "#fff6e4", 0, -way * 0.82, 0, WIDE * 1.8, 0.26, 2, 0.12);
    if (way < 0) {
      S.shape(g, "tube", "#ffffff", 0.75, 0.1, 1.1, 0.05, 0.8, 0.05);
      S.shape(g, "ball", tone, 0.75, -0.35, 1.1, 0.5);
    }
    return S.fuse(g);
  }
  let speed = 6,
    pos = 0,
    made = 0,
    mid = 5.6;
  const gates = tones.map((tone) => {
    const g = S.group(S.scene);
    return { g, low: post(g, tone, 1), high: post(g, tone, -1), x: 0, mid: 0, gap: 0, sway: 0, seen: new Set() };
  });
  function place(q) {
    // The first gates are wide. Later ones are tighter, and some slide.
    q.x = 17 + made * SPACE;
    q.gap = Math.max(4.1, 5.6 - made * 0.05);
    mid = clamp(mid + (roll() - 0.5) * 8, 1 + q.gap / 2, TOP - 0.6 - q.gap / 2);
    if (!made) mid = 5.6;
    q.mid = q.at = mid;
    q.sway = made > 16 && roll() < 0.5 ? 1.1 : 0;
    q.seen.clear();
    q.mark = marks.find((m) => m.at === made);
    made++;
  }
  gates.forEach(place);
  function layout(dt) {
    for (const q of gates) {
      q.at = clamp(q.mid + Math.sin(pos * 0.2 + q.x) * q.sway, 0.6 + q.gap / 2, TOP - q.gap / 2);
      q.g.position.x = q.x - pos;
      q.low.position.y = q.at - q.gap / 2;
      q.high.position.y = q.at + q.gap / 2;
    }
    for (const [g, k, span] of drift) {
      g.position.x -= dt * speed * k;
      if (g.position.x < -span / 2) g.position.x += span;
    }
  }
  for (const [i, p] of G.cast.entries()) {
    Object.assign(p, { x: n === 1 ? -4.5 : -8 + (i / (n - 1)) * 7, y: 6, vy: 0, z: (i % 2 ? 0.5 : -0.5) + i * 0.04, out: 0, safe: 0, wing: 0, run: 0, tilt: 0 });
    p.body = S.group(S.scene, p.x, p.y, p.z);
    p.rig = S.critter(p, 0.8);
    p.rig.root.position.set(0, -1.05, 0);
    p.body.add(p.rig.root);
    p.wings = [-1, 1].map((s) => {
      const w = S.group(p.body, s * 0.36, 0.2, 0.42);
      S.shape(w, "ball", "#ffffff", s * 0.55, 0, 0, 1.2, 0.26, 0.7);
      S.shape(w, "ball", p.color, s * 0.95, 0, 0.16, 0.9, 0.2, 0.52);
      S.shape(w, "ball", "#ffffff", s * 1.25, 0, 0.3, 0.6, 0.16, 0.36);
      return S.fuse(w);
    });
    p.bubble = S.shape(S.scene, "ball", S.mat("#c9f4ff", { alpha: 0.36, rough: 0.1 }), 0, 0, 0, 3.1);
    p.bubble.visible = false;
  }
  function pose(p, dt, t, live) {
    if (!live) p.y = 6 + Math.sin(t * 2.6 + p.x) * 0.35;
    p.wing = Math.max(0, p.wing - dt * 4.2);
    const beat = live && !p.out ? 0.6 - p.wing * 1.6 : Math.sin(t * 9 + p.x) * 0.6;
    p.wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * beat));
    p.body.position.set(p.x, p.y, p.z);
    p.body.rotation.order = "YXZ";
    p.body.rotation.y = -Math.PI / 2 - 0.55;
    const lean = p.out ? Math.sin(t * 5) * 0.4 : clamp(-0.4 + p.vy * 0.045, -1.05, 0.05);
    p.tilt += (lean - p.tilt) * Math.min(1, dt * 12);
    p.body.rotation.x = p.tilt;
    p.body.visible = !(p.safe > 0 && Math.sin(t * 34) > 0.3);
    p.rig.animate(t, dt, { pose: p.out ? "stun" : "air", happy: !p.out });
    p.bubble.visible = p.out > 0;
    p.bubble.position.copy(p.body.position);
  }
  function crash(p) {
    p.out = G.daily ? Infinity : 1.7;
    p.vy = 0;
    p.run = 0;
    S.burst(p.x, p.y, p.z, { n: 16, color: ["#ffffff", p.color], speed: 5, size: 0.26, gravity: 5 });
    if (p.bot) return;
    G.sfx.bonk();
    G.buzz(p, 260);
    S.shake(0.2);
    S.float("Bonk!", p.x, p.y + 1.8, p.z, "#ff8d8d", 44);
  }
  // Touching a post, or about to.
  const inPost = (q, p, by = 0) => Math.abs(q.x - pos - p.x) < WIDE + 0.45 + by && (p.y - 0.7 < q.at - q.gap / 2 || p.y + 0.7 > q.at + q.gap / 2);
  const live = (p) =>
    G.view(p, { l: "button", a: "FLAP", live: "🪶 " + p.score + (p.run >= 5 && !G.daily ? " · double!" : ""), glow: p.run >= 5 && !G.daily, mood: p.out ? "#8fdcff" : undefined });
  layout(0);
  return {
    seconds: G.daily ? 900 : 60,
    clock: !G.daily,
    chips: !G.daily || n > 1,
    banner: G.daily ? () => "🪶 " + Math.max(...G.cast.map((p) => p.score)) : undefined,
    unit: (p) => p.score + (p.score === 1 ? " point" : " points"),
    keys: ["Tap Space to flap", "Every gap scores. Five in a row and they count double", "Crash and a bubble carries you for a bit"],
    idle(dt, t) {
      layout(dt * 0.4);
      for (const p of G.cast) pose(p, dt, t, false);
    },
    pads: () => G.cast.forEach(live),
    play(dt, t) {
      // With one life, nothing falls until the first tap.
      if (waiting) {
        this.idle(dt, t);
        hint = !G.cast.some((p) => p.tap("a"));
        if (hint) return;
        waiting = false;
        for (const p of G.cast) Object.assign(p, { vy: 8.8, wing: 1 });
        G.sfx.throw();
      }
      speed = Math.min(9, speed + dt * 0.055);
      pos += speed * dt;
      layout(dt);
      for (const q of gates) if (q.x - pos < -19) place(q);
      for (const p of G.cast) {
        p.safe -= dt;
        if (p.out > 0) {
          p.out -= dt;
          p.y += (6 + Math.sin(t * 3) * 0.4 - p.y) * Math.min(1, dt * 2.5);
          p.tap("a");
          if (p.out <= 0) {
            // Pop out only in open air, already on the way up.
            if (gates.some((q) => Math.abs(q.x - pos - p.x) < WIDE + 1.6)) p.out = 0.05;
            else {
              p.out = 0;
              p.vy = 7;
              p.safe = 1;
              if (!p.bot) G.sfx.pop(4);
              S.burst(p.x, p.y, p.z, { n: 12, color: "#c9f4ff", speed: 4, size: 0.2, gravity: 3 });
            }
          }
        } else {
          if (p.tap("a")) {
            p.vy = 8.8;
            p.wing = 1;
            if (!p.bot) G.sfx.throw();
          }
          p.vy = Math.max(-14, p.vy - 27 * dt);
          p.y += p.vy * dt;
          if (p.y > TOP) {
            p.y = TOP;
            p.vy = Math.min(0, p.vy);
          }
          if (p.y < 0.75) {
            p.y = 0.75;
            crash(p);
          }
        }
        for (const q of gates) {
          const hit = inPost(q, p);
          if (hit && !p.out) {
            if (p.safe > 0) q.seen.add(p.id);
            else {
              q.seen.add(p.id);
              crash(p);
            }
          }
          if (q.x - pos + WIDE < p.x && !q.seen.has(p.id)) {
            q.seen.add(p.id);
            if (p.out) continue;
            p.run++;
            const worth = p.run > 5 && !G.daily ? 2 : 1;
            if (q.mark && p.id === "keys") {
              S.float(q.mark.cheer, p.x + 2, p.y + 3, p.z, q.mark.color, 60);
              S.burst(p.x + 1, p.y, p.z, { n: 30, color: [q.mark.color, "#ffffff"], speed: 6, size: 0.28, gravity: 4 });
              G.sfx.win();
            }
            G.score(p, worth, p.bot ? null : { x: p.x, y: p.y + 1.7, z: p.z });
            if (p.bot) continue;
            (G.daily ? p.run % 5 === 0 : p.run > 5) ? G.sfx.ding() : G.sfx.coin();
            if (p.run === 5 && !G.daily) S.float("Double points!", p.x, p.y + 3, p.z, "#8ff2ff", 48);
          }
        }
        pose(p, dt, t, true);
        live(p);
      }
      if (G.daily && G.cast.every((p) => p.out) && (over += dt) > 0.9) G.done();
    },
    bot(p) {
      if (p.out) return;
      const q = gates.filter((q) => q.x - pos + WIDE + 0.5 > p.x).sort((a, b) => a.x - b.x)[0];
      if (!q) return;
      if (p.plan !== q.x) {
        // Aim a little off, and now and then badly off.
        p.plan = q.x;
        const slip = Math.random() < [0.3, 0.17, 0.07][G.level] ? 3.4 : 1;
        p.off = (Math.random() - 0.5) * [1.9, 1.4, 0.8][G.level] * slip;
      }
      const near = q.x - pos - p.x < 6.5;
      const aim = (near ? q.at : (q.at + p.y) / 2) - 0.75 + p.off;
      if (p.y < aim && p.vy < 1.5) p.hit("a");
    },
    draw() {
      for (const q of gates) if (q.mark && !waiting) Stage.tag(q.mark, q.g.position.x, q.at - q.gap / 2 - 1.7, 1.4);
      if (hint) Stage.text("Tap to start", Stage.W / 2, 700, 84, "#ffdf17");
      // Names stay on people. Eight tags would hide the gaps.
      for (const p of G.cast) if (!p.bot) Stage.tag(p, p.x, p.y + 1.75, p.z);
    },
    debug: { gates },
  };
});
