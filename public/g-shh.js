// Shh! Santa's Asleep. One button. Tiptoe to the cookies and back, and
// freeze whenever he stirs.
Party.add("shh", (G) => {
  const HOME = -9.4,
    PLATE = 5.4;
  const S = Stage.open({ sky: "#241a45", fov: 31, reach: 16, sunAt: [-6, 14, 12], sun: 1.35, sunColor: "#c9d2ff", fill: 1.3, top: "#ffe6cf", ground: "#8a5a8c" });
  S.cam(-0.6, 8.8, 25, -0.6, 2.3, 0);
  Den.dressRoom(S, "none");
  // dressRoom gives us the lounge. Add Santa's corner on the right.
  const set = S.group(S.scene);
  Props.tree(S, S.scene, 12.2, -5, 1.05);
  Props.lights(S, S.scene, [-13, 9.4, -7.1], [0.6, 9.4, -7.1], 20, 1.1);
  Props.lights(S, S.scene, [0.6, 9.4, -7.1], [14, 9.4, -7.1], 20, 1.1);
  Critter.tint.slice(0, 4).forEach((c, i) => Props.stocking(S, set, -1.3 + i * 1.27, 3.5, -5.1, c));
  Props.armchair(S, set, 9.4, -0.5).rotation.y = -0.72;
  const santa = Props.santa(S, S.scene);
  santa.root.position.set(9.3, 0.75, -0.2);
  santa.root.rotation.y = -0.72;
  // Cookie table and the cats' basket.
  S.shape(set, "disc", "#b97a4b", PLATE + 1.4, 1.15, 0.6, 1.5, 0.2, 6.4);
  for (const z of [-1.8, 3]) S.shape(set, "tube", "#94582f", PLATE + 1.4, 0.55, z, 0.24, 1.1, 0.24);
  for (let i = 0; i < 5; i++) {
    const z = -1.7 + i * 1.15;
    S.shape(set, "disc", "#ffffff", PLATE + 1.35, 1.29, z, 1.05, 0.08, 1.05);
    for (let j = 0; j < 3; j++) S.shape(set, "disc", "#d59248", PLATE + 1.25 + j * 0.14, 1.4 + j * 0.12, z + (j - 1) * 0.14, 0.62, 0.13, 0.62);
  }
  S.shape(set, "tube", "#ffffff", PLATE + 1.6, 1.8, 3.5, 0.5, 1, 0.5);
  S.fuse(set);
  const rugs = S.group(S.scene);
  S.slab(rugs, "#3f9ae8", HOME - 0.6, 0.06, 0.8, 3.4, 0.12, 9.4, 0.06);
  S.slab(rugs, "#8fd0ff", HOME - 0.6, 0.1, 0.8, 2.8, 0.12, 8.8, 0.06);
  S.fuse(rugs, true);
  const n = G.cast.length;
  for (const [i, p] of G.cast.entries()) {
    p.z = n === 1 ? 1 : -2 + (i / (n - 1)) * 5.6;
    p.x = HOME;
    p.v = 0;
    p.dir = 1;
    p.cookie = 0;
    p.caught = 0;
    p.still = 0;
    p.rig = S.critter(p, 0.98);
    p.snack = S.group(p.rig.root, 0, 14, -9.5);
    S.shape(p.snack, "disc", "#d59248", 0, 0, 0, 10, 2.4, 10, Math.PI / 2);
    for (const [x, y] of [[-2, 1.4], [2, 1.8], [0.3, -2.2], [-2.6, -1.7], [2.6, -1]]) S.shape(p.snack, "ball", "#5b3420", x, y, -1.3, 1.5);
    p.snack.visible = false;
  }
  const cone = S.shape(S.scene, "cone", S.mat("#fff3a8", { flat: true, alpha: 0.16 }), 0, 0, 0, 9, 19, 9);
  cone.rotation.set(0, 0, -Math.PI / 2 + 0.16);
  cone.position.set(-0.3, 3.7, 1.4);
  cone.visible = false;
  let state = "sleep",
    clock = 3.2,
    zed = 0,
    gold = 0,
    looked = 0;
  function go(next, time) {
    state = next;
    clock = time;
  }
  function wake(dt, t) {
    clock -= dt;
    if (state === "sleep") {
      zed -= dt;
      if (zed < 0) {
        zed = 1.7;
        S.float("Z", 9.4, 6.4, 0, "#cfe0ff", 58);
        S.float("z", 10.2, 6.8, 0, "#cfe0ff", 38);
        G.sfx.snore();
      }
      if (clock < 0) {
        go("stir", 0.62 + Math.random() * 0.4);
        Stage.sfx.duck(0.16);
        S.float("Hm?", 8.6, 7, 0, "#fff36b", 62);
        G.sfx.alert();
        for (const p of G.cast) G.buzz(p, 70);
      }
    } else if (state === "stir") {
      if (clock < 0) {
        // Sometimes he's only dreaming.
        if (looked > 1 && Math.random() < 0.24) {
          go("sleep", 0.9 + Math.random() * 1.4);
          Stage.sfx.duck(1);
          S.float("...snrrk", 8.6, 7, 0, "#cfe0ff", 46);
        } else {
          looked++;
          go("look", 1.2 + Math.random() * 1.5);
          G.sfx.whistle();
          S.shake(0.24);
        }
      }
    } else if (clock < 0) {
      const rush = G.left < 25 ? 0.55 : 1;
      go("sleep", (1.5 + Math.random() * 3.1) * rush);
      Stage.sfx.duck(1);
    }
    const awake = state === "look" ? 1 : 0;
    const head = santa.head.rotation;
    const k = Math.min(1, dt * 14);
    head.x += ((awake ? 0.06 : state === "stir" ? 0.2 : 0.46 + Math.sin(t * 1.9) * 0.05) - head.x) * k;
    head.y += ((awake ? -0.5 + Math.sin(t * 2.4) * 0.3 : 0) - head.y) * k;
    head.z += ((awake ? 0 : 0.16) - head.z) * k;
    santa.eyes.forEach((e) => (e.scale.y += ((awake ? 1.5 : state === "stir" ? 0.4 : 0.1) - e.scale.y) * k));
    santa.root.scale.set(1, 1 + Math.sin(t * 1.9) * 0.012, 1);
    santa.arms.forEach((a, i) => (a.rotation.x += ((awake && i === 0 ? -1.4 : 0) - a.rotation.x) * k));
    cone.visible = awake > 0;
  }
  const live = (p) =>
    G.view(p, {
      l: "button",
      a: state === "look" ? "FREEZE!" : state === "stir" ? "LET GO!" : p.dir > 0 ? "HOLD TO SNEAK" : "HOLD TO RUN HOME",
      live: "🍪 " + p.score,
      mood: state === "look" ? "#ff3046" : state === "stir" ? "#ffb01f" : "#12a75f",
    });
  function pose(p, dt, t) {
    p.rig.root.position.set(p.x, p.caught > 0 ? Math.abs(Math.sin(p.caught * 9)) * 1.4 : 0, p.z);
    p.rig.turn(p.caught > 0 ? 1 : p.dir, 0.24, Math.min(1, dt * 12));
    p.rig.animate(t, dt, { speed: p.v, pose: p.caught > 0 ? "stun" : p.dir < 0 ? (p.v > 0.2 ? "hold" : "idle") : "sneak", happy: p.dir < 0 });
    p.snack.visible = p.dir < 0 && p.caught <= 0;
  }
  return {
    seconds: 75,
    zoom: 0.8,
    lean: 0.5,
    unit: (p) => p.score + (p.score === 1 ? " cookie" : " cookies"),
    keys: ["Hold Space to tiptoe", "Let go before Santa opens his eyes", "Every cookie you carry home scores"],
    idle(dt, t) {
      for (const p of G.cast) pose(p, dt, t);
    },
    pads: () => G.cast.forEach(live),
    play(dt, t) {
      wake(dt, t);
      gold -= dt;
      for (const p of G.cast) {
        if (p.caught > 0) {
          // A guilty slide all the way back to the basket.
          p.caught -= dt;
          p.v = 0;
          p.x += (HOME - p.x) * Math.min(1, dt * 5.5);
          if (p.caught <= 0) p.x = HOME;
        } else {
          const want = p.pad.a ? (p.dir > 0 ? 4.7 : 5.9) : 0;
          p.v += (want - p.v) * Math.min(1, dt * (want ? 7 : 17));
          p.x += p.v * p.dir * dt;
          if (state === "look" && clock < 9 && p.v > 0.95 && p.x > HOME + 0.7) {
            p.caught = 1.15;
            p.dir = 1;
            G.sfx.wrong();
            meow(false);
            S.burst(p.x, 1.4, p.z, { n: 18, color: ["#fff36b", "#fff"], speed: 5, size: 0.22, floor: 0.1 });
            S.float(Hype.shout("caught"), p.x, 3.4, p.z, "#ff8d8d", 44);
            G.buzz(p, 380);
          } else if (p.dir > 0 && p.x >= PLATE) {
            p.dir = -1;
            p.v = 0;
            G.sfx.coin();
            S.burst(PLATE + 0.6, 1.7, p.z, { n: 12, color: ["#d59248", "#5b3420", "#ffe0a8"], speed: 3, size: 0.18, floor: 0.1 });
            G.buzz(p, 60);
          } else if (p.dir < 0 && p.x <= HOME) {
            p.x = HOME;
            p.dir = 1;
            G.score(p, 1, { x: HOME + 0.4, y: 3.2, z: p.z });
            G.sfx.ding();
            S.burst(HOME, 1.6, p.z, { n: 16, color: Props.wraps, speed: 4, size: 0.2, floor: 0.1, flat: 0.4 });
          }
          p.x = clamp(p.x, HOME, PLATE);
        }
        pose(p, dt, t);
        live(p);
      }
    },
    bot(p, dt) {
      if (state === "sleep") {
        p.nerve = null;
        p.wait = (p.wait ?? 0) - dt;
        p.pad.a = p.wait <= 0;
        if (Math.random() < dt * [0.5, 0.3, 0.12][G.level]) p.wait = 0.3 + Math.random() * 0.6;
      } else {
        // Reaction time, with the odd greedy step.
        p.nerve ??= [0.5, 0.36, 0.24][G.level] + Math.random() * [0.55, 0.42, 0.34][G.level];
        p.nerve -= dt;
        if (p.nerve < 0) p.pad.a = false;
        p.wait = Math.random() * 0.4;
      }
    },
    draw(pen, W, H) {
      for (const p of G.cast) Stage.tag(p, p.x, 3.05, p.z);
      if (state === "look") {
        pen.lineWidth = 26;
        pen.strokeStyle = "#ff304699";
        pen.strokeRect(0, 0, W, H);
        Stage.text("FREEZE!", W / 2, 190, 88, "#ff6474");
      }
    },
  };
});
