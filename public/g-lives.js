// Nine Lives. Four playground dares in a row. Everybody starts with nine
// lives, every slip costs some, and nobody is ever sent out: a cat with none
// left plays on as a ghost and can win one back.
Party.add("lives", (G) => {
  const S = Stage.open({ sky: "#ffd9ec", fov: 34, reach: 19, sunAt: [-10, 24, 13], fill: 1.7, sun: 2.3, top: "#ffffff", ground: "#ffc9e4" });
  S.sky("#63b7ff", "#ffe3f1");
  const cast = G.cast,
    n = cast.length,
    lv = G.level;
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const mix = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
  const pastel = ["#ff8fc4", "#7fd6ff", "#ffd66b", "#8fe3b4", "#b79bff"];
  const glow = (color, power = 0) => S.keep(new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: power, roughness: 0.6 }));
  const paw = (g, color, x, y, z, s = 1) => {
    S.shape(g, "disc", color, x, y, z + 0.3 * s, 1.3 * s, 0.05, s).castShadow = false;
    for (const [a, b] of [[-0.62, -0.2], [-0.22, -0.52], [0.22, -0.52], [0.62, -0.2]]) S.shape(g, "disc", color, x + a * s, y, z + b * s, 0.36 * s, 0.05, 0.44 * s).castShadow = false;
  };
  // ---- the hall they all share --------------------------------------------
  const hall = S.group(S.scene);
  for (const s of [-1, 1])
    for (let i = 0; i < 7; i++) {
      const c = pastel[(i + (s > 0 ? 2 : 0)) % 5],
        x = s * (17 + (i % 3) * 3.4),
        h = 5 + ((i * 7) % 9);
      S.slab(hall, c, x, h / 2 - 3, 12 - i * 6.4, 5, h, 5.4, 0.3);
      for (let k = 0; k < 4; k++) S.slab(hall, "#ffffff", x - s * 2.7, k * 1.1 - 0.4, 14 - i * 6.4 - k * 1.2, 1.4, 0.5, 1.2, 0.12);
      S.shape(hall, "dome", "#ffffff", x, h - 3.05, 12 - i * 6.4, 3.4, 2.4, 3.4);
    }
  for (let i = 0; i < 6; i++) S.slab(hall, pastel[(i * 2) % 5], -15 + i * 6, 2.4 + (i % 3) * 1.6, -30, 5.6, 11 + (i % 3) * 3.2, 4, 0.4);
  S.fuse(hall, true);

  // ---- the cats -------------------------------------------------------------
  cast.forEach((p, i) => {
    p.rig = S.critter(p, 0.92);
    p.rig.root.rotation.order = "YXZ";
    p.halo = S.shape(p.rig.root, "ring", glow("#ffe98a", 0.9), 0, 41, 0, 17, 17, 17, Math.PI / 2);
    p.halo.castShadow = false;
    p.halo.visible = false;
    Object.assign(p, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, face: [0, -1], lives: 9, style: 0, stun: 0, cool: 0, rush: 0, pose: "", skill: Math.random(), seat: i });
  });
  const people = cast.filter((p) => !p.bot);
  const spot = (p, up = 3) => ({ x: p.x, y: p.y + up, z: p.z });
  function lose(p, k = 1) {
    const cut = Math.min(k, p.lives);
    G.buzz(p, 240);
    if (!cut) return;
    p.lives -= cut;
    G.score(p, -cut, spot(p));
    if (!p.lives) {
      S.float("Ghost cat!", p.x, p.y + 4.2, p.z, "#e9e2ff", 46);
      p.halo.visible = true;
    }
  }
  function gain(p, k = 1) {
    p.lives += k;
    p.halo.visible = false;
    G.score(p, k, spot(p), "#8dffb0");
    G.buzz(p, 60);
    S.burst(p.x, p.y + 2, p.z, { n: 26, color: Props.wraps, speed: 5, up: 5, size: 0.24, life: 1.4, flat: 0.35 });
  }
  function put(p, x, y, z) {
    Object.assign(p, { x, y, z, vx: 0, vy: 0, vz: 0, stun: 0, rush: 0, cool: 0, pose: "", still: false });
    p.taps.a = 0;
    p.tap("a");
  }
  function walk(p, dt, speed) {
    p.stun -= dt;
    p.cool -= dt;
    p.rush -= dt;
    const free = p.stun <= 0;
    let x = free ? p.pad.x : 0,
      z = free ? p.pad.y : 0;
    const m = Math.hypot(x, z);
    if (m > 1) {
      x /= m;
      z /= m;
    }
    if (m > 0.15) p.face = [x / Math.min(1, m), z / Math.min(1, m)];
    if (p.tap("a") && free && p.cool <= 0) {
      p.rush = 0.26;
      p.cool = 1.3;
      if (!p.bot) G.sfx.dash();
    }
    const fast = p.rush > 0;
    const k = 1 - Math.exp(-dt * (p.stun > 0 ? 2.2 : fast ? 22 : m > 0.1 ? 10 : 13));
    p.vx += ((fast ? p.face[0] * 11.5 : x * speed) - p.vx) * k;
    p.vz += ((fast ? p.face[1] * 11.5 : z * speed) - p.vz) * k;
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    if (p.y > 0 || p.vy > 0) {
      p.vy -= 26 * dt;
      p.y = Math.max(0, p.y + p.vy * dt);
      if (!p.y) p.vy = 0;
    }
  }
  function apart(list, r = 1.15) {
    for (let i = 0; i < list.length; i++)
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i],
          b = list[j],
          dx = b.x - a.x,
          dz = b.z - a.z,
          q = Math.hypot(dx, dz) || 0.01;
        if (q > r) continue;
        const push = (r - q) / q / 2;
        if (!a.still) (a.x -= dx * push), (a.z -= dz * push);
        if (!b.still) (b.x += dx * push), (b.z += dz * push);
        for (const [p, o, s] of [[a, b, 1], [b, a, -1]])
          if (p.rush > 0 && o.stun <= 0 && !o.still) {
            Object.assign(o, { stun: 0.45, vx: ((dx * s) / q) * 8, vz: ((dz * s) / q) * 8, vy: 4, y: 0.05 });
            G.sfx.bonk();
            G.buzz(o, 90);
          }
      }
  }
  const lines = (list, f) => list.forEach((p, i) => f(p, i, list.length));

  // ---- one: statues ---------------------------------------------------------
  function statues() {
    const g = S.group(S.scene);
    S.slab(g, "#ffe2a8", 0, -0.5, 0, 25, 1, 33, 0.3);
    for (let i = 0; i < 7; i++) S.slab(g, i % 2 ? "#ffd78c" : "#ffecc4", 0, 0.012, 9 - i * 3, 24, 0.03, 1.5, 0.01).castShadow = false;
    S.slab(g, "#ff5c8d", 0, 0.03, -9.6, 24, 0.06, 0.4, 0.02);
    S.slab(g, "#ffffff", 0, 0.03, 9, 24, 0.06, 0.3, 0.02);
    S.shape(g, "disc", "#8fe3b4", 0, 0.2, -15.6, 10, 0.5, 6);
    for (const s of [-1, 1]) {
      Props.pine(S, g, s * 9.6, -14.5, 1.5, G.season === "xmas");
      S.shape(g, "tube", "#ffffff", s * 6.4, 2.3, -13.6, 0.4, 4.6, 0.4);
    }
    S.fuse(g);
    const lamps = [glow("#2fd06f"), glow("#ff3d55")];
    [-1, 1].forEach((s, i) => {
      S.shape(g, "ball", "#27336b", s * 6.4, 5.4, -13.6, 3, 3, 1.2);
      S.shape(g, "disc", lamps[i], s * 6.4, 5.25, -12.98, 1.3, 0.14, 1, Math.PI / 2);
      for (const [a, b] of [[-0.7, 0.35], [-0.25, 0.75], [0.25, 0.75], [0.7, 0.35]]) S.shape(g, "disc", lamps[i], s * 6.4 + a, 5.35 + b, -12.98, 0.42, 0.14, 0.5, Math.PI / 2);
    });
    const doll = S.critter({ slot: 0, look: [G.season === "xmas" ? 1 : 0, 0, 1, 0], color: "#ff5c8d" }, 3);
    doll.root.position.set(0, 0.4, -15.6);
    doll.turn(0, -1, 1);
    const LEFT = 42;
    let state = "green",
      wait = 2.2,
      left = LEFT,
      red = 0,
      home = 0,
      note = 0;
    return {
      g,
      doll,
      title: "Red Paw, Green Paw",
      line: "Run on green. Freeze when Bubble looks!",
      tip: "Get to the pink line",
      icon: "🚦",
      zoom: 0.84,
      lean: 0.32,
      cam: () => [0, 13.4, 28.5, 0, 1.9, -3.4],
      hide(on) {
        doll.root.visible = on;
      },
      start() {
        lines(cast, (p, i) => {
          put(p, (i - (n - 1) / 2) * Math.min(2.7, 20 / n), 0, 10.2 + (i % 2) * 1.1);
          p.face = [0, -1];
          p.over = 0;
          p.slow = Math.random();
        });
      },
      view: (p) => (p.over ? { l: "show", icon: "🎉", title: "You made it!", note: "Cheer the others on" } : { l: "stick", a: "DASH", live: state === "red" ? "FREEZE!" : state === "turn" ? "Careful..." : "RUN!", mood: state === "red" ? "#ff3d55" : state === "turn" ? "#ffb01f" : "#2fd06f" }),
      idle(dt, t) {
        doll.animate(t, dt, { happy: true });
        doll.turn(0, Math.sin(t * 0.7) > 0.2 ? 1 : -1, Math.min(1, dt * 7));
      },
      play(dt, t) {
        left -= dt;
        wait -= dt;
        if (state === "green") {
          // The tune ticks faster just before she turns.
          note -= dt;
          if (note < 0) {
            note = clamp(wait * 0.22, 0.12, 0.34);
            G.sfx.pop(Math.round(6 - clamp(wait, 0, 3) * 2));
          }
          if (wait < 0) {
            state = "turn";
            wait = [0.62, 0.5, 0.4][lv];
            G.sfx.alert();
            people.forEach((p) => G.buzz(p, 60));
          }
        } else if (state === "turn") {
          if (wait < 0) {
            state = "red";
            red = 0;
            wait = 1.3 + Math.random() * 1.1;
            for (const p of cast) p.seen = false;
          }
        } else {
          red += dt;
          if (wait < 0) {
            state = "green";
            wait = 1.1 + Math.random() * 1.9;
            note = 0;
            G.sfx.go();
          }
        }
        doll.turn(0, state === "green" ? -1 : 1, Math.min(1, dt * (state === "turn" ? 9 : 16)));
        doll.animate(t, dt, {});
        lamps[0].emissiveIntensity = state === "green" ? 1.5 : 0;
        lamps[1].emissiveIntensity = state === "red" ? 1.7 : state === "turn" ? 0.5 + 0.5 * Math.sin(t * 40) : 0;
        for (const p of cast) {
          if (p.over) {
            p.over += dt;
            p.x += (p.spotX - p.x) * Math.min(1, dt * 3);
            p.z += (-12.2 - p.z) * Math.min(1, dt * 3);
            p.y = Math.max(0, p.y - dt * 6);
            p.pose = "cheer";
            p.face = [0, 1];
            continue;
          }
          walk(p, dt, 3.5);
          p.x = clamp(p.x, -11.6, 11.6);
          p.z = Math.min(p.z, 13.6);
          p.pose = p.stun > 0 ? "stun" : "";
          if (state === "red" && red > 0.3 && !p.seen && p.stun <= 0 && Math.hypot(p.vx, p.vz) > 0.85) {
            p.seen = true;
            lose(p);
            Object.assign(p, { stun: 1.1, vz: 13, vx: (Math.random() - 0.5) * 4, vy: 9, y: 0.05, rush: 0 });
            G.sfx.bonk();
            S.shake(0.2);
            S.burst(p.x, 1.4, p.z, { n: 16, color: ["#fff", "#ff3d55"], speed: 4, up: 4, size: 0.24 });
          }
          if (p.z < -9.8) {
            p.over = 0.01;
            home++;
            p.spotX = (home % 2 ? 1 : -1) * (3.2 + Math.floor((home - 1) / 2) * 1.9);
            p.style += n - home;
            p.rush = 0;
            G.sfx.ding();
            if (home === 1) {
              gain(p);
              G.sfx.win();
            }
          }
        }
        if (state !== "red") apart(cast.filter((p) => !p.over));
        if (people.every((p) => p.over)) left = Math.min(left, 5);
        if (left > 0 && home < n) return false;
        for (const p of cast) if (!p.over) lose(p, 2);
        return true;
      },
      bot(p) {
        if (p.over) return;
        const dare = [0.2, 0.12, 0.06][lv];
        if (state === "green") {
          p.slow -= 1 / 60;
          p.brave = Math.random();
          p.pad.x = Math.sin(p.seat * 9 + left * 0.8) * 0.25;
          p.pad.y = p.slow > 0 ? 0 : -(0.82 + p.skill * 0.18);
        } else if (state === "turn") {
          if (wait < 0.12 + p.skill * 0.25 && p.brave > dare) p.pad.x = p.pad.y = 0;
        } else {
          if (red > 0.75 || p.brave > dare) p.pad.x = p.pad.y = 0;
          p.slow = 0.1 + Math.random() * 0.5;
        }
      },
      clock: () => left,
      draw(pen, W) {
        const on = state === "red" ? ["FREEZE!", "#ff5266"] : state === "turn" ? ["Careful...", "#ffc23d"] : ["RUN!", "#57e08d"];
        Stage.text(on[0], W / 2, 372, state === "red" ? 104 : 72, on[1]);
        if (state !== "red") return;
        pen.lineWidth = 26;
        pen.strokeStyle = "#ff3d55b0";
        pen.strokeRect(0, 0, W, Stage.H);
      },
    };
  }

  // ---- two: the biscuit bridge ----------------------------------------------
  function bridge() {
    const g = S.group(S.scene),
      base = S.group(g),
      ROWS = 5,
      GAP = 3.9,
      at = (r) => 5 - r * GAP;
    S.slab(base, "#ff8fc4", 0, -0.7, 11.2, 15, 1.4, 7.4, 0.4);
    S.slab(base, "#8fe3b4", 0, -0.7, at(ROWS) - 1.6, 15, 1.4, 7, 0.4);
    paw(base, "#ffffff", 0, 0.03, 11, 2.6);
    paw(base, "#ffffff", 0, 0.03, at(ROWS) - 1.6, 2.6);
    S.shape(base, "disc", "#fff8ec", 0, -5.2, -4, 90, 0.4, 90).castShadow = false;
    for (let i = 0; i < 26; i++) S.shape(base, "ball", "#ffffff", ((i * 37) % 60) - 30, -5, ((i * 23) % 50) - 32, 2 + (i % 4), 0.7, 2 + (i % 3)).castShadow = false;
    S.fuse(base);
    const rows = Array.from({ length: ROWS }, (_, r) =>
      [-1, 0, 1].map((c) => {
        const k = S.group(g, c * 4.3, 0, at(r));
        S.shape(k, "disc", "#d99a55", 0, -0.35, 0, 3.7, 0.7, 3.4);
        S.shape(k, "disc", "#e8b476", 0, 0.01, 0, 3.4, 0.04, 3.1);
        for (let i = 0; i < 6; i++) S.shape(k, "ball", "#6b3d24", Math.cos(i * 2.4 + r + c) * (0.5 + (i % 3) * 0.4), 0.02, Math.sin(i * 2.4 + r + c) * (0.5 + (i % 3) * 0.36), 0.42, 0.2, 0.42);
        S.fuse(k);
        const mark = S.group(k, 0, 0.09, 0);
        const m = glow("#38e07b", 0.8);
        S.shape(mark, "disc", m, 0, -0.03, 0, 3.75, 0.06, 3.45).castShadow = false;
        paw(mark, "#ffffff", 0, 0.03, 0, 1.4);
        mark.visible = false;
        return { k, mark, x: c * 4.3, z: at(r), y: 0, vy: 0, gone: false };
      }),
    );
    let trip = 0,
      row = 0,
      path = [],
      phase = "show",
      time = 0,
      lit = -1,
      token = 0;
    const spread = (i, m) => (m < 2 ? [0, 0] : m < 5 ? [Math.cos((i / m) * 6.283 + 0.7) * 0.85, Math.sin((i / m) * 6.283 + 0.7) * 0.7] : [((i % 3) - 1) * 1, (Math.floor(i / 3) - (m > 6 ? 1 : 0.5)) * 0.9]);
    function lay() {
      path = Array.from({ length: ROWS }, () => Math.floor(Math.random() * 3));
      for (const r of rows) for (const c of r) Object.assign(c, { y: 0, vy: 0, gone: false });
      row = 0;
      lit = -1;
      phase = "show";
      time = 0.7;
      cast.forEach((p, i) => {
        put(p, (i - (n - 1) / 2) * Math.min(1.8, 13 / n), 0, 8.5 + (i % 2) * 1.4);
        p.face = [0, -1];
        p.clean = true;
      });
    }
    function ask() {
      phase = "pick";
      time = [4.2, 3.4, 2.7][lv];
      token = G.newToken();
      for (const p of cast) {
        p.go = -1;
        p.wait = 0.4 + Math.random() * 1.3;
      }
    }
    function leap(p, x, z, len = 0.55) {
      p.jump = { t: 0, len, x: p.x, z: p.z, tx: x, tz: z };
      p.face = [clamp(x - p.x, -1, 1), -1];
    }
    function fly(p, dt) {
      const j = p.jump;
      if (!j) return;
      j.t += dt;
      const f = clamp(j.t / j.len, 0, 1);
      p.x = j.x + (j.tx - j.x) * f;
      p.z = j.z + (j.tz - j.z) * f;
      p.y = Math.sin(f * Math.PI) * 2.1;
      p.pose = "air";
      if (f < 1) return;
      p.jump = null;
      p.pose = "";
    }
    return {
      g,
      title: "Biscuit Bridge",
      line: "Watch the safe path. Then remember it!",
      tip: "One biscuit in each row will hold you",
      icon: "🍪",
      zoom: 0.8,
      cam() {
        const z = phase === "show" ? -0.4 : clamp(at(row) + 1, -10, 4);
        return [0, phase === "show" ? 18.5 : 11.5, z + (phase === "show" ? 24 : 15.5), 0, -0.4, z - 2.4];
      },
      start: lay,
      view(p) {
        if (phase === "pick" && p.go < 0) return { l: "choice", t: token, o: ["◀ Left", "Middle", "Right ▶"], live: "Row " + (row + 1) + " of " + ROWS };
        return { l: "show", icon: phase === "show" ? "👀" : "🤞", title: phase === "show" ? "Watch the path!" : p.go >= 0 && phase === "pick" ? ["Left", "Middle", "Right"][p.go] : "Hold on...", note: "Look up at the TV" };
      },
      pick(p, i) {
        if (phase !== "pick" || p.go >= 0 || i < 0 || i > 2) return;
        p.go = i;
        G.sfx.tick();
      },
      click(p, x, y) {
        if (phase !== "pick") return;
        const near = rows[row].map((c) => S.project(c.x, 0, c.z)).map((s) => Math.hypot(s.x - x, s.y - y));
        this.pick(p, near.indexOf(Math.min(...near)));
      },
      play(dt, t) {
        time -= dt;
        for (const p of cast) {
          fly(p, dt);
          if (!p.sink) continue;
          p.vy -= 24 * dt;
          p.y += p.vy * dt;
          if (p.y < -5 && !p.wet) {
            p.wet = true;
            G.sfx.splash();
            S.burst(p.x, -4.8, p.z, { n: 26, color: ["#ffffff", "#fff3dc"], speed: 5, up: 9, size: 0.38, gravity: 14 });
            p.back = 0.45;
          }
          if (p.wet && (p.back -= dt) < 0) {
            // Back up on the biscuit that held.
            const c = rows[row][path[row]];
            Object.assign(p, { sink: false, wet: false, x: c.x + (Math.random() - 0.5) * 1.6, z: c.z + (Math.random() - 0.5) * 1.2, y: 0, pose: "" });
            S.burst(p.x, 1, p.z, { n: 8, color: "#fff", speed: 3 });
          }
        }
        for (const r of rows)
          for (const c of r) {
            if (c.gone) {
              c.vy -= 20 * dt;
              c.y = Math.max(-30, c.y + c.vy * dt);
            }
            c.k.position.y = c.y;
            c.k.rotation.z = c.gone ? c.y * 0.05 : 0;
            c.k.visible = c.y > -9;
          }
        if (phase === "show") {
          const step = trip ? 0.36 : 0.52;
          if (time < 0) {
            lit++;
            if (lit < ROWS) G.sfx.pop(lit * 2);
            time = lit < ROWS ? step : lit === ROWS ? 0.75 : 0;
            if (lit > ROWS) ask();
          }
          // The whole path stays lit for a moment at the end.
          rows.forEach((r, i) => r.forEach((c, j) => (c.mark.visible = lit <= ROWS && i <= lit && lit >= 0 && phase === "show" && path[i] === j && (lit === ROWS || i >= lit - 1))));
        } else if (phase === "pick") {
          if (time < 0 || (cast.every((p) => p.go >= 0) && time < 3)) {
            for (const p of cast) if (p.go < 0) p.go = Math.floor(Math.random() * 3);
            const groups = [0, 1, 2].map((i) => cast.filter((p) => p.go === i));
            groups.forEach((list, i) => lines(list, (p, k, m) => {
              const [a, b] = spread(k, m),
                c = rows[row][i];
              leap(p, c.x + a, c.z + b);
            }));
            G.sfx.jump();
            phase = "land";
            time = 1.05;
          }
        } else if (phase === "land") {
          if (time < 0) {
            const safe = path[row];
            rows[row].forEach((c, i) => {
              if (i === safe) return;
              c.gone = true;
              c.vy = 1;
              S.burst(c.x, 0, c.z, { n: 14, color: ["#d99a55", "#6b3d24"], speed: 3, up: 3, size: 0.3 });
            });
            rows[row][safe].mark.visible = true;
            let any = false;
            for (const p of cast)
              if (p.go !== safe) {
                any = true;
                p.clean = false;
                p.sink = true;
                p.wet = false;
                p.vy = 2;
                p.pose = "stun";
                lose(p);
              } else p.style += 1;
            if (any) {
              G.sfx.splat();
              S.shake(0.25);
            } else G.sfx.power();
            phase = "fall";
            time = any ? 1.75 : 0.7;
          }
        } else if (phase === "fall") {
          if (time < 0) {
            rows[row][path[row]].mark.visible = false;
            row++;
            if (row < ROWS) ask();
            else {
              row = ROWS;
              phase = "home";
              time = 1.7;
              lines(cast, (p, i) => leap(p, (i - (n - 1) / 2) * Math.min(1.7, 13 / n), at(ROWS) - 0.4 - (i % 2) * 1.2, 0.7));
              G.sfx.jump();
            }
          }
        } else if (phase === "home") {
          if (time < 0.9 && row === ROWS) {
            row++;
            for (const p of cast) {
              p.face = [0, 1];
              p.pose = p.clean ? "cheer" : "";
              if (p.clean) gain(p);
            }
            if (cast.some((p) => p.clean)) G.sfx.win();
          }
          if (time < 0) {
            trip++;
            if (trip > 1) return true;
            lay();
          }
        }
        return false;
      },
      bot(p, dt) {
        if (phase !== "pick" || p.go >= 0 || (p.wait -= dt) > 0) return;
        const recall = [0.5, 0.66, 0.82][lv] + p.skill * 0.12 - row * 0.03;
        this.pick(p, Math.random() < recall ? path[row] : Math.floor(Math.random() * 3));
      },
      clock: () => (phase === "pick" ? time : null),
      draw(pen, W) {
        if (phase === "show") Stage.text(trip ? "New path! Quicker this time" : "Watch the safe path", W / 2, 152, 62, "#8dffb0");
        else if (phase === "pick") {
          Stage.text("Which one holds?", W / 2, 152, 60, "#ffffff");
          rows[row].forEach((c, i) => {
            const s = S.project(c.x, 0.9, c.z);
            Stage.text(String(i + 1), s.x, s.y, 54, "#ffe14d");
          });
        }
      },
    };
  }

  // ---- three: tug of war ------------------------------------------------------
  function tug() {
    const g = S.group(S.scene),
      base = S.group(g);
    for (const s of [-1, 1]) {
      S.slab(base, s < 0 ? "#ff8fc4" : "#7fd6ff", s * 9.4, -1.4, 0, 14, 2.8, 8, 0.5);
      paw(base, "#ffffff", s * 9, 0.03, 0, 2.6);
      S.slab(base, "#ffffff", s * 2.62, -1.4, 0, 0.5, 2.84, 8.04, 0.2);
    }
    S.shape(base, "disc", "#ffcf3f", 0, -4.4, 0, 70, 0.4, 70).castShadow = false;
    for (let i = 0; i < 18; i++) S.shape(base, "ball", "#ffe07a", ((i * 29) % 40) - 20, -4.2, ((i * 17) % 24) - 14, 2 + (i % 3), 0.6, 2 + (i % 4)).castShadow = false;
    S.fuse(base);
    const rope = S.group(g, 0, 1.42, 0);
    for (let i = -34; i < 34; i++) S.shape(rope, "tube", i % 2 ? "#f3d9ae" : "#d9b27a", i * 0.42 + 0.21, 0, 0, 0.34, 0.46, 0.34, 0, 0, Math.PI / 2 + 0.3);
    S.fuse(rope);
    const bow = S.group(rope);
    for (const s of [-1, 1]) S.shape(bow, "ball", "#ff3d55", s * 0.42, 0.1, 0, 0.95, 0.6, 0.5, 0, 0, s * 0.4);
    S.slab(bow, "#ff3d55", 0, -0.7, 0, 0.5, 1.3, 0.12, 0.05);
    const teams = [[], []];
    const names = ["Team Tuna", "Team Cream"];
    const helper = n < 2 ? S.critter({ slot: 0, look: [0, 0, 1, 0], color: "#ff5c8d" }, 1.25) : null;
    if (helper) helper.root.visible = false;
    let off = 0,
      speed = 0,
      left = 20,
      heave = 0,
      next = 2.6,
      won = -1,
      after = 0;
    return {
      g,
      title: "Tug of War",
      line: "Tap PULL as fast as you can!",
      tip: "HEAVE! counts double. Losers land in the custard",
      icon: "🪢",
      zoom: 1.02,
      lean: 0,
      cam: () => [off * 0.3, 7.4, 25, off * 0.3, 0.1, 0],
      hide(on) {
        if (helper) helper.root.visible = on;
      },
      start() {
        teams[0].length = teams[1].length = 0;
        // People are split evenly first, then the computers even it up.
        for (const p of [...mix(people), ...mix(cast.filter((p) => p.bot))]) teams[teams[0].length > teams[1].length ? 1 : 0].push(p);
        teams.forEach((team, k) => lines(team, (p, i) => {
          p.team = k;
          p.home = (k ? 1 : -1) * (5.6 + i * 1.75);
          put(p, p.home, 0, i % 2 ? 0.5 : -0.5);
          p.pull = 0;
          p.face = [k ? -1 : 1, 0.12];
        }));
        helper?.root.position.set(6, 0, 0);
        helper?.turn(-1, 0.1, 1);
      },
      view: (p) => (won < 0 ? { l: "button", a: heave > 0 ? "HEAVE!" : "PULL!", glow: heave > 0, live: names[p.team], mood: p.team ? "#38a9ff" : "#ff5ca8" } : { l: "show", icon: won === p.team ? "💪" : "🍮", title: won === p.team ? "Heroes!" : "Custard!", note: won === p.team ? "Your side held on" : "That cost two lives" }),
      play(dt, t) {
        if (won < 0) {
          left -= dt;
          next -= dt;
          heave -= dt;
          if (next < 0) {
            heave = 1.3;
            next = 3.4 + Math.random() * 1.6;
            G.sfx.whistle();
            people.forEach((p) => G.buzz(p, 60));
          }
          for (const p of cast) {
            while (p.tap("a")) {
              p.pull += heave > 0 ? 2 : 1;
              p.kick = 1;
            }
            p.pull = Math.min(9, p.pull * Math.exp(-dt * 1.9));
            p.kick = Math.max(0, (p.kick || 0) - dt * 6);
          }
          const force = teams.map((l) => (l.length ? l.reduce((s, p) => s + p.pull, 0) / l.length : 2.4 + Math.sin(t) * 0.5));
          speed += ((force[1] - force[0]) * 0.75 - speed) * Math.min(1, dt * 4);
          off += speed * dt;
          if (Math.abs(off) > 3.1 || left < 0) {
            won = off > 0 ? 1 : 0;
            G.sfx.win();
            S.shake(0.4);
            for (const p of teams[1 - won]) {
              lose(p, 2);
              Object.assign(p, { sink: true, vx: (won ? 1 : -1) * (Math.abs(p.x) * 0.95 + (p.seat % 3) * 0.3 - 0.6), vy: 8.5 });
            }
            for (const p of teams[won]) p.style += 5;
          }
        } else after += dt;
        rope.position.x = off;
        rope.position.y = won < 0 ? 1.42 + Math.sin(t * 30) * 0.02 : Math.max(0.2, 1.42 - after * 3);
        for (const p of cast) {
          if (won >= 0 && p.team !== won) {
            if (p.sink) {
              p.vy -= 20 * dt;
              p.y += p.vy * dt;
              p.x += p.vx * dt;
              p.pose = "stun";
              if (p.y < -4.4) {
                p.sink = false;
                p.y = -5.6;
                G.sfx.splash();
                S.burst(p.x, -4, p.z, { n: 30, color: ["#ffcf3f", "#ffe9a3"], speed: 5, up: 10, size: 0.42, gravity: 14 });
              }
            }
          } else {
            p.x = p.home + off;
            p.y = 0;
            p.pose = won < 0 ? "tug" : "cheer";
            if (won >= 0) p.face = [0, 1];
          }
        }
        if (helper) {
          helper.root.position.x = 6 + off;
          helper.animate(t, dt, { pose: won === 0 ? "stun" : "hold" });
        }
        return after > 2.4;
      },
      bot(p, dt) {
        p.beat = (p.beat || 0) - dt;
        if (p.beat > 0) return;
        p.beat = 1 / ([3.8, 5, 6.2][lv] + p.skill * 1.6) + Math.random() * 0.05;
        p.hit("a");
      },
      clock: () => (won < 0 ? left : null),
      draw(pen, W) {
        const bw = Math.min(720, W * 0.5),
          x = W / 2 - bw / 2;
        Stage.panel(x - 8, 118, bw + 16, 36, "#14204ae0", 18);
        const f = clamp(0.5 - off / 6.2, 0.02, 0.98);
        Stage.panel(x, 124, bw * f, 24, "#ff5ca8", 12);
        Stage.panel(x + bw * f, 124, bw * (1 - f), 24, "#38a9ff", 12);
        Stage.text(names[0], x - 8, 186, 38, "#ff9ccb", "left");
        Stage.text(names[1], x + bw + 8, 186, 38, "#8fd8ff", "right");
        if (heave > 0 && won < 0) Stage.text("HEAVE!", W / 2, 250, 110 + Math.sin(heave * 26) * 8, "#ffdf17");
        if (won >= 0) Stage.text(names[won] + " holds on!", W / 2, 250, 78, "#ffdf17");
      },
    };
  }

  // ---- four: musical cushions ---------------------------------------------------
  function cushions() {
    const g = S.group(S.scene),
      base = S.group(g);
    S.shape(base, "disc", "#b79bff", 0, -0.5, 0, 22, 1, 19);
    S.shape(base, "disc", "#cdb8ff", 0, 0.01, 0, 20.4, 0.03, 17.4);
    S.shape(base, "disc", "#b79bff", 0, 0.02, 0, 12.4, 0.04, 10.4);
    S.shape(base, "disc", "#d9c9ff", 0, 0.03, 0, 11.4, 0.05, 9.4);
    for (let i = 0; i < 20; i++) S.shape(base, "ball", pastel[i % 5], Math.cos(i * 0.314) * 10.8, 0.2, Math.sin(i * 0.314) * 9.3, 0.8);
    S.slab(base, "#8a4f35", 0, 0.65, 0, 2.6, 1.3, 2.6, 0.3);
    S.fuse(base);
    const disc = S.group(g, 0, 1.4, 0);
    S.shape(disc, "disc", "#27214a", 0, 0, 0, 2.4, 0.12, 2.4);
    S.shape(disc, "disc", "#ff5ca8", 0.1, 0.07, 0, 0.9, 0.06, 0.9);
    const horn = S.group(g, -0.7, 1.4, -0.7);
    S.shape(horn, "cone", "#ffc83d", 0, 1.9, 0.5, 2.3, 2.1, 2.3, Math.PI * 1.25, 0, 0);
    S.shape(horn, "disc", "#7a4a12", 0, 2.66, 1.26, 1.9, 0.06, 1.9, Math.PI * 0.25);
    S.shape(horn, "tube", "#ffc83d", 0, 0.6, 0, 0.24, 1.6, 0.24);
    const seats = Array.from({ length: 8 }, (_, i) => {
      const k = S.group(g, 0, -20, 0);
      S.slab(k, pastel[i % 5], 0, 0.3, 0, 1.9, 0.6, 1.9, 0.28);
      S.shape(k, "ball", "#ffffff", 0, 0.58, 0, 0.36, 0.2, 0.36);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) S.shape(k, "ball", "#ffd23d", a * 0.92, 0.3, b * 0.92, 0.34);
      S.fuse(k);
      return { k, x: 0, z: 0, y: 40, on: false, who: null };
    });
    const ROUNDS = 4;
    let round = 0,
      phase = "dance",
      time = 0,
      open = 0;
    function dance() {
      phase = "dance";
      time = 2.6 + Math.random() * 2.8;
      Stage.sfx.duck(1);
      for (const c of seats) c.on = false;
      for (const p of cast) {
        if (p.still) Object.assign(p, { vy: 6, y: 0.05 });
        p.still = false;
        p.pose = "";
        p.react = 0.22 + Math.random() * [0.75, 0.5, 0.3][lv];
        p.way = Math.random() < 0.8 ? 1 : -1;
      }
    }
    function stop() {
      phase = "grab";
      time = 5;
      Stage.sfx.duck(0);
      G.sfx.alert();
      people.forEach((p) => G.buzz(p, 120));
      open = Math.max(1, n - (n > 4 && round > 1 ? 2 : 1));
      const spots = [];
      for (let tries = 0; spots.length < open && tries < 400; tries++) {
        const a = Math.random() * 6.283,
          r = 3.4 + Math.random() * 4.6,
          q = { x: Math.cos(a) * r * 1.1, z: Math.sin(a) * r * 0.92 };
        if (spots.every((o) => Math.hypot(o.x - q.x, o.z - q.z) > (tries < 300 ? 2.9 : 2.1))) spots.push(q);
      }
      open = spots.length;
      spots.forEach((q, i) => Object.assign(seats[i], q, { y: 9 + i * 0.7, on: true, who: null }));
    }
    return {
      g,
      title: "Musical Cushions",
      line: "Keep dancing. When the music stops, grab a cushion!",
      tip: "There are never enough. The last one counts double",
      icon: "🎵",
      zoom: 0.86,
      lean: 0.3,
      cam: () => [0, 14.5, 20.5, 0, 0.2, 0.6],
      start() {
        lines(cast, (p, i) => {
          const a = (i / n) * 6.283;
          put(p, Math.cos(a) * 5.6, 0, Math.sin(a) * 4.8);
        });
        dance();
      },
      stop: () => Stage.sfx.duck(1),
      view: (p) => (p.still ? { l: "show", icon: "🛋️", title: "Comfy!", note: "You got one" } : { l: "stick", a: "DIVE", live: phase === "dance" ? "Dance!" : phase === "grab" ? "GRAB A CUSHION!" : "Phew", mood: phase === "grab" ? "#ff3d55" : "#b79bff", glow: phase === "grab" }),
      play(dt, t) {
        time -= dt;
        if (phase === "dance") disc.rotation.y -= dt * 4;
        for (const c of seats) {
          c.y = c.on ? Math.max(0, c.y - dt * 26) : Math.min(40, c.y + dt * 30);
          c.k.position.set(c.x, c.y, c.z);
          c.k.visible = c.y < 30;
        }
        for (const p of cast) {
          if (!p.still) {
            walk(p, dt, 6.2);
            p.pose = p.stun > 0 ? "stun" : p.y > 0.1 ? "air" : "";
            const r = Math.hypot(p.x / 1.12, p.z / 0.96);
            if (r > 9) {
              p.x *= 9 / r;
              p.z *= 9 / r;
            }
            const q = Math.hypot(p.x, p.z) || 0.01;
            if (q < 2.3) {
              p.x *= 2.3 / q;
              p.z *= 2.3 / q;
            }
          }
        }
        apart(cast);
        if (phase === "dance" && time < 0) stop();
        else if (phase === "grab") {
          for (const c of seats) {
            if (!c.on || c.who || c.y > 1.2) continue;
            const p = cast.filter((p) => !p.still && p.stun <= 0 && Math.hypot(p.x - c.x, p.z - c.z) < 1.25).sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0];
            if (!p) continue;
            c.who = p;
            Object.assign(p, { still: true, x: c.x, z: c.z, y: 0.55, vx: 0, vz: 0, vy: 0, rush: 0, pose: "sit", face: [0, 1] });
            p.style += 1;
            G.sfx.pop(open);
            G.buzz(p, 60);
            S.burst(c.x, 0.8, c.z, { n: 10, color: "#ffffff", speed: 3, up: 2, size: 0.24 });
          }
          if (seats.every((c) => !c.on || c.who) || time < 0) {
            phase = "judge";
            time = 1.9;
            const last = round === ROUNDS - 1;
            for (const p of cast)
              if (!p.still) {
                lose(p, last ? 2 : 1);
                p.stun = 1.6;
              }
            G.sfx.sad();
          }
        } else if (phase === "judge" && time < 0) {
          if (++round >= ROUNDS) return true;
          dance();
        }
        return false;
      },
      bot(p, dt) {
        if (p.still) return;
        if (phase !== "grab") {
          const a = Math.atan2(p.z, p.x) + p.way * 0.7,
            r = 5 + p.skill * 2;
          const x = Math.cos(a) * r * 1.1 - p.x,
            z = Math.sin(a) * r * 0.92 - p.z,
            q = Math.hypot(x, z) || 1;
          p.pad.x = (x / q) * 0.75;
          p.pad.y = (z / q) * 0.75;
          return;
        }
        if ((p.react -= dt) > 0) return;
        const c = seats.filter((c) => c.on && !c.who).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
        if (!c) return void (p.pad.x = p.pad.y = 0);
        const x = c.x - p.x,
          z = c.z - p.z,
          q = Math.hypot(x, z) || 1;
        p.pad.x = x / q;
        p.pad.y = z / q;
        if (q > 2.4 && q < 4 && Math.random() < 0.04 * (lv + 1)) p.hit("a");
      },
      clock: () => (phase === "grab" ? time : null),
      draw(pen, W) {
        const end = round === ROUNDS - 1 ? " · Double!" : "";
        if (phase === "dance") Stage.text("Dance!" + end, W / 2, 152, 64, "#d9c9ff");
        else if (phase === "grab") Stage.text("GRAB A CUSHION!", W / 2, 152, 84, "#ffdf17");
      },
    };
  }

  // ---- the running order ----------------------------------------------------
  const rounds = [statues, bridge, tug, cushions].map((make) => make());
  rounds.forEach((r, i) => {
    r.g.visible = !i;
    if (i) r.hide?.(false);
  });
  let at = 0,
    card = 0,
    started = false,
    over = false,
    cut = true;
  const now = () => rounds[at];
  function open(i) {
    now().stop?.();
    now().g.visible = false;
    now().hide?.(false);
    at = i;
    now().g.visible = true;
    now().hide?.(true);
    for (const p of cast) p.sink = p.wet = false;
    now().start();
    card = 3;
    cut = true;
    G.sfx.power();
  }
  rounds[0].start();
  function film(dt) {
    const c = now().cam();
    if (cut) S.cam(...c);
    else S.glide(...c, dt * 3.2);
    cut = false;
    if (S.follow) Object.assign(S.follow, { zoom: now().zoom, lean: now().lean ?? 0.42 });
  }
  function pose(dt, t) {
    for (const p of cast) {
      const v = Math.hypot(p.vx, p.vz);
      p.rig.root.position.set(p.x, p.y, p.z);
      p.rig.turn(p.face[0], p.face[1], Math.min(1, dt * 14));
      const tug = p.pose === "tug";
      p.rig.root.rotation.x += ((tug ? 0.2 + (p.kick || 0) * 0.22 : 0) - p.rig.root.rotation.x) * Math.min(1, dt * 14);
      p.rig.animate(t, dt, { speed: p.pose || v < 0.35 ? 0 : Math.min(9, v * 1.3), pose: tug ? "hold" : p.pose || "idle", happy: p.pose === "cheer" || p.pose === "sit" });
      p.halo.rotation.z = t * 1.5;
    }
  }
  const show = (p) => G.view(p, card > 0 ? { l: "show", icon: now().icon, title: now().title, note: now().line } : now().view(p));
  return {
    seconds: 600,
    clock: false,
    zoom: 0.8,
    lean: 0.42,
    chip: (p) => (p.lives ? p.lives : "👻"),
    unit: (p) => (p.lives ? p.lives + (p.lives === 1 ? " life" : " lives") + " left" : "Ghost cat"),
    keys: ["Arrow keys to run. Space dashes and pulls", "On the bridge press 1, 2 or 3", "Everyone starts with nine lives"],
    banner() {
      const c = started && !over && card <= 0 ? now().clock() : null;
      return c == null ? "Round " + (at + 1) + " of " + rounds.length : String(Math.max(0, Math.ceil(c)));
    },
    pads: () => cast.forEach(show),
    idle(dt, t) {
      if (!started) rounds[0].idle(dt, t);
      film(dt);
      pose(dt, t);
    },
    go() {
      started = true;
      card = 2.4;
      for (const p of cast) G.score(p, 9);
    },
    pick(p, i) {
      if (card <= 0) now().pick?.(p, i);
    },
    click(p, x, y) {
      if (card <= 0) now().click?.(p, x, y);
    },
    bot(p, dt) {
      if (card <= 0) now().bot(p, dt);
      else p.pad.x = p.pad.y = 0;
    },
    play(dt, t) {
      if (card > 0) {
        card -= dt;
        for (const p of cast) p.tap("a");
        if (at === 0) rounds[0].idle(dt * 0.0001, t);
      } else if (now().play(dt, t)) {
        if (at === rounds.length - 1) {
          over = true;
          return G.done();
        }
        open(at + 1);
      }
      film(dt);
      pose(dt, t);
      cast.forEach(show);
    },
    end() {
      now().stop?.();
      // Level on lives? The tidier cat wins.
      for (const p of cast) p.score = p.lives + Math.min(0.9, p.style / 100);
    },
    draw(pen, W) {
      if (!started) return;
      for (const p of cast) if (p.y > -3) Stage.tag(p, p.x, p.y + 3.05, p.z);
      if (over) return;
      if (card > 0) {
        const k = Math.min(1, (3 - card) * 5),
          w = Math.min(1000, W - 60);
        pen.globalAlpha = Math.min(1, card * 4, k);
        Stage.panel(W / 2 - w / 2, 300, w, 270, "#14204af0", 40, "#ffffff", 6);
        Stage.text(now().icon + "  " + now().title, W / 2, 372, 74, "#ffdf17");
        Stage.wrap(now().line, W / 2, 458, 42, w - 80, "#ffffff", 1);
        Stage.wrap(now().tip, W / 2, 520, 32, w - 80, "#bcd6ff", 1);
        pen.globalAlpha = 1;
        return;
      }
      now().draw(pen, W);
    },
    debug: { rounds, skip: (i) => ((started = true), open(i), (card = 0)), report: () => JSON.stringify(cast.map((p) => [p.name, p.lives, p.style])) },
  };
});
