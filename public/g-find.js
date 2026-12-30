// Where's Bubble? A crowd, a wanted poster and a magnifying glass each.
// The first to spot the cat scores most, then the search starts again.
Party.add("find", (G) => {
  const S = Stage.open({ sky: "#ffb35c", fov: 24, reach: 24, sunAt: [-10, 24, 20], sun: 1.9, fill: 2.1, top: "#fff4dd", ground: "#ffb3a0" });
  S.sky("#4b2a8c", "#ff9d6b", { stars: 60 });
  S.cam(0, 7.4, 44, 0, 6.5, 0);
  const ROW = 5,
    set = S.group(S.scene);
  // Party steps, so every row can see over the one in front.
  for (let r = 0; r < ROW; r++) S.slab(set, ["#ff7fc0", "#ffb84d", "#5bcfa0", "#58b7ff", "#a07bff"][r], 0, r * 2.35 - 2.55, -r * 2.5, 48, 4.2, 2.6, 0.2);
  S.slab(set, "#5b3aa8", 0, 8, -14, 60, 24, 0.6, 0.2);
  S.fuse(set, true);
  for (let i = 0; i < 16; i++) Props.balloon(S, S.scene, -20 + i * 2.7, 14.6 + (i % 3) * 0.9, -13, Props.wraps[i % Props.wraps.length]);
  Props.bunting(S, S.scene, [-19, 17.4, -9], [0, 17.4, -9], 20, 1.8);
  Props.bunting(S, S.scene, [0, 17.4, -9], [19, 17.4, -9], 20, 1.8);
  const paper = new Map();
  function print(slot, look, yaw) {
    const id = slot + "|" + look.join() + "|" + yaw;
    if (!paper.has(id)) paper.set(id, S.picture(Critter.photo(slot, look, { size: 256, body: true, yaw })));
    return paper.get(id);
  }
  const any = (n) => Math.floor(Math.random() * n);
  const xmas = G.season === "xmas";
  const hats = xmas ? [0, 1, 1, 2, 3, 4, 4, 8] : [0, 2, 3, 5, 6, 7, 9, 10, 11];
  const outfit = () => [hats[any(hats.length)], [0, 0, 1, 2, 3, 5][any(6)], any(6), 0];
  const extras = Array.from({ length: 30 }, (_, i) => [1 + (i % 7), outfit(), i % 2 ? 0.4 : -0.4]);
  const crowd = [];
  const modes = [
    ["Still", "Find Bubble!"],
    ["Sway", "Everybody dance!"],
    ["Dark", "Who turned off the lights?"],
    ["Peek", "Peekaboo!"],
    ["March", "On the move!"],
  ];
  let round = 0,
    kind = 0,
    poster = 0,
    clock = 0,
    found = [],
    target = null,
    wait = 0,
    order = [];
  function scene() {
    for (const c of crowd) S.scene.remove(c.mesh);
    crowd.length = 0;
    if (!order.length) order = round ? [1, 2, 3, 4, 0].sort(() => Math.random() - 0.5) : [0, 1, 2, 3, 4];
    kind = order.shift();
    round++;
    found = [];
    poster = 2.1;
    clock = 0;
    wait = 0;
    const look = outfit();
    // Near misses: the cat in the wrong clothes, and friends in the right ones.
    const fakes = [];
    for (let i = 0; i < 3 + G.level; i++) {
      const l = [...look],
        k = i % 3;
      do l[k] = k === 0 ? hats[any(hats.length)] : any(6);
      while (l[k] === look[k]);
      fakes.push([0, l, i % 2 ? 0.4 : -0.4]);
    }
    for (let i = 0; i < 4; i++) fakes.push([[3, 1, 6, 2][i], look, i % 2 ? 0.4 : -0.4]);
    const seats = [];
    const gap = [3.5, 3, 2.65][G.level];
    for (let r = 0; r < ROW; r++) {
      const wide = 32 + r * 1.6,
        k = Math.floor(wide / gap);
      for (let i = 0; i < k; i++) seats.push([-wide / 2 + (i + 0.5) * (wide / k) + (Math.random() - 0.5) * 0.5, r]);
    }
    seats.sort(() => Math.random() - 0.5);
    const safe = seats.findIndex(([x]) => Math.abs(x) < 14.5);
    const [cx, cr] = seats.splice(safe, 1)[0];
    const add = (who, x, r, star) => {
      const mesh = S.shape(S.scene, "plane", print(...who), 0, 0, 0, 4.1, 4.1, 1);
      mesh.renderOrder = ROW - r;
      const c = { mesh, x, r, star, beat: Math.random() * 6, up: 0, who };
      crowd.push(c);
      return c;
    };
    target = add([0, look, Math.random() < 0.5 ? 0.4 : -0.4], cx, cr, true);
    seats.forEach(([x, r], i) => add(fakes[i] || extras[any(extras.length)], x, r));
    for (const p of G.cast) {
      p.ice = 0;
      p.goal = null;
      p.spot = [9, 5.5, 3][G.level] + Math.random() * [11, 9, 6][G.level] + (kind === 2 ? 3 : 0);
    }
  }
  function crowdMove(dt, t) {
    for (const c of crowd) {
      let x = c.x,
        y = c.r * 2.35 + 1.5;
      if (kind === 1) {
        x += Math.sin(t * 1.5 + c.r) * 0.9;
        y += Math.abs(Math.sin(t * 5 + c.beat)) * 0.45;
      } else if (kind === 4) {
        const w = 38;
        x = ((((c.x + (c.r % 2 ? 1 : -1) * clock * 1.7 + w / 2) % w) + w) % w) - w / 2;
        y += Math.abs(Math.sin(t * 7 + c.beat)) * 0.18;
      } else if (kind === 3) {
        // Hide behind the step, then pop up again.
        const s = Math.sin(t * 0.85 + c.beat * 1.7);
        y -= clamp(0.45 - s, 0, 1) * 2.3;
      } else y += Math.sin(t * 2.4 + c.beat) * 0.06;
      if (c.star && found.length) {
        c.up = Math.min(1, c.up + dt * 3);
        y += Math.abs(Math.sin(t * 9)) * 0.8 * c.up;
      }
      const big = 1 + c.up * 0.35;
      c.mesh.scale.set(4.1 * big, 4.1 * big, 1);
      c.mesh.position.set(x, y + c.up * 0.5, -c.r * 2.5 + 0.2 + c.up * 9);
      c.mesh.rotation.z = kind === 1 ? Math.sin(t * 5 + c.beat) * 0.09 : 0;
    }
  }
  const spot = (c) => S.project(c.mesh.position.x, c.mesh.position.y + 0.1, c.mesh.position.z);
  // A frozen magnifier stays exactly where it was.
  const cursor = (p) => (p.ice > 0 && p.stuck) || { x: ((p.pad.x + 1) / 2) * Stage.W, y: 70 + ((p.pad.y + 1) / 2) * 740 };
  const under = (at) => {
    let best = null,
      d = 66;
    for (const c of crowd) {
      const q = spot(c),
        e = Math.hypot(q.x - at.x, (q.y - at.y) * 0.8) - (c.star ? 14 : 0);
      if (e < d) {
        d = e;
        best = c;
      }
    }
    return best;
  };
  function guess(p) {
    const at = cursor(p),
      hit = under(at);
    if (!hit) return;
    if (hit.star) {
      const prize = [5, 3, 2, 1][found.length] || 1;
      found.push(p.id);
      G.score(p, prize);
      S.labels.push({ text: p.name + " +" + prize, x: at.x, y: at.y - 80, color: "#ffe14d", size: 52, life: 1.2 });
      G.buzz(p, 90);
      if (found.length === 1) {
        wait = 2.8;
        G.sfx.ding();
        meow(true);
        const m = target.mesh.position;
        S.burst(m.x, m.y + 1, m.z + 3, { n: 40, color: Props.wraps, speed: 6, size: 0.35, life: 1.4, flat: 0.4 });
      } else G.sfx.coin();
    } else {
      p.stuck = at;
      p.ice = 2;
      S.labels.push({ text: hit.who[0] ? "Not me!" : "Wrong outfit!", x: at.x, y: at.y - 70, color: "#bfeaff", size: 40, life: 1 });
      G.sfx.freeze();
      G.buzz(p, 260);
    }
  }
  const live = (p) =>
    G.view(p, {
      l: "aim",
      a: p.ice > 0 ? "FROZEN" : found.includes(p.id) ? "GOT IT!" : "FOUND!",
      live: "🔎 " + p.score,
      mood: p.ice > 0 ? "#8fdcff" : found.includes(p.id) ? "#17b36b" : undefined,
    });
  scene();
  const shade = document.createElement("canvas");
  shade.width = 800;
  shade.height = 450;
  const sg = shade.getContext("2d");
  return {
    seconds: 95,
    unit: (p) => p.score + (p.score === 1 ? " point" : " points"),
    careful: true,
    keys: ["Move with the mouse or arrow keys", "Click or press Space on Bubble", "A wrong guess freezes you for two seconds"],
    span: [70 / 900, 740 / 900],
    idle: (dt, t) => crowdMove(dt, t),
    pads: () => G.cast.forEach(live),
    play(dt, t) {
      if (poster > 0) {
        poster -= dt;
        for (const p of G.cast) p.tap("a");
        crowdMove(dt, t);
        return G.cast.forEach(live);
      }
      clock += dt;
      crowdMove(dt, t);
      for (const p of G.cast) {
        p.ice -= dt;
        if (p.tap("a") && p.ice <= 0 && !found.includes(p.id)) guess(p);
        live(p);
      }
      if (found.length) {
        wait -= dt;
        if (wait <= 0 || found.length === G.cast.length) {
          if (wait < 1.8 && G.left > 3) scene();
        }
      } else if (clock > 24) {
        S.labels.push({ text: "Bubble got away!", x: Stage.W / 2, y: 430, color: "#fff", size: 80, life: 1.6 });
        G.sfx.sad();
        scene();
      }
    },
    bot(p, dt) {
      if (poster > 0 || p.ice > 0 || found.includes(p.id)) return;
      p.spot -= dt * (found.length ? 2.2 : 1);
      if (p.spot < 0) p.goal = target;
      else if (!p.goal || p.goal === target || (p.look2 -= dt) < 0) {
        p.goal = crowd[any(crowd.length)];
        p.look2 = 0.8 + Math.random() * 1.2;
      }
      const at = spot(p.goal),
        c = cursor(p),
        k = Math.min(1, dt * 3.2);
      p.pad.x = clamp(p.pad.x + ((at.x - c.x) / Stage.W) * 2 * k, -1, 1);
      p.pad.y = clamp(p.pad.y + ((at.y - c.y) / 740) * 2 * k, -1, 1);
      const near = Math.hypot(at.x - c.x, at.y - c.y) < 22;
      if (near && p.goal === target) p.hit("a");
      else if (near && Math.random() < dt * [0.12, 0.07, 0.03][G.level]) p.hit("a");
    },
    draw(pen, W, H) {
      const glass = 62;
      if (kind === 2 && !found.length && poster <= 0) {
        // Only the magnifiers let light through.
        const k = 800 / W,
          j = 450 / H;
        sg.globalCompositeOperation = "source-over";
        sg.clearRect(0, 0, 800, 450);
        sg.fillStyle = "#060922f4";
        sg.fillRect(0, 0, 800, 450);
        sg.globalCompositeOperation = "destination-out";
        for (const p of G.cast) {
          const c = cursor(p),
            r = p.bot ? 80 : 132;
          const g = sg.createRadialGradient(c.x * k, c.y * j, 0, c.x * k, c.y * j, r * k);
          g.addColorStop(0.62, "#000");
          g.addColorStop(1, "#0000");
          sg.fillStyle = g;
          sg.fillRect(0, 0, 800, 450);
        }
        pen.drawImage(shade, 0, 0, W, H);
      }
      const view = $("stage");
      for (const p of G.cast) {
        const c = cursor(p);
        pen.save();
        pen.beginPath();
        pen.arc(c.x, c.y, glass, 0, 7);
        pen.clip();
        // A real magnifier: the 3D picture again, a little larger.
        if (poster <= 0) {
          const z = 1.5,
            s = view.height / H,
            r = glass / z;
          pen.drawImage(view, (c.x - r) * s, (c.y - r) * s, r * 2 * s, r * 2 * s, c.x - glass, c.y - glass, glass * 2, glass * 2);
        }
        if (p.ice > 0) {
          pen.fillStyle = "#a9e6ffb8";
          pen.fillRect(c.x - glass, c.y - glass, glass * 2, glass * 2);
        }
        pen.restore();
        pen.lineCap = "round";
        for (const [w, tone] of [[24, "#14204a"], [13, p.color]]) {
          pen.strokeStyle = tone;
          pen.lineWidth = w;
          pen.beginPath();
          pen.moveTo(c.x + glass * 0.76, c.y + glass * 0.76);
          pen.lineTo(c.x + glass * 1.35, c.y + glass * 1.35);
          pen.stroke();
          pen.lineWidth = w * 0.62;
          pen.beginPath();
          pen.arc(c.x, c.y, glass, 0, 7);
          pen.stroke();
        }
        if (Stage.mine(p)) Stage.you(c.x, c.y - glass - 40);
        else Stage.text(p.name, c.x, c.y + glass + 20, 22, "#fff");
      }
      // The poster lands in the middle, then moves to the corner.
      const f = clamp((0.45 - poster) / 0.45, 0, 1),
        e = f * f * (3 - 2 * f);
      if (poster > 0) {
        pen.fillStyle = "rgba(10,14,46," + 0.72 * (1 - e) + ")";
        pen.fillRect(0, 0, W, H);
      }
      const w = 400 + (178 - 400) * e,
        h = w * 1.26,
        x = W / 2 - w / 2 + (24 - W / 2 + w / 2) * e,
        y = 170 + (24 - 170) * e;
      Stage.panel(x, y, w, h, "#ffe9bd", w * 0.06, "#8a4f22", w * 0.03);
      Stage.text("WANTED", x + w / 2, y + w * 0.14, w * 0.17, "#ff5a4d");
      pen.drawImage(Critter.photo(0, target.who[1], { size: 256, body: true, yaw: 0.4 }), x + w * 0.02, y + w * 0.22, w * 0.96, w * 0.96);
      if (poster > 0) Stage.text(modes[kind][1], W / 2, 120, 64, "#ffdf17");
    },
  };
});
