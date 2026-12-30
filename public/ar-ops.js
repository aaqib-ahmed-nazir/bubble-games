// Bubble Ops AR: two teams of three with bubble blasters, in the toy house all
// round you. Hold FIRE and it aims for you. Furniture is cover, and so is
// anything real you tapped. See ar.js for what a game gives back.
const OpsAR = (E) => {
  const { S, set, sfx, rand, any, casts, burst, float, stick, cats, camera } = E,
    house = Rooms(S, set),
    ROUND = 100,
    FINAL = 25,
    TONES = ["#2f9dff", "#ff5a4f"],
    // Two rooms join in later. The rest are open from the start.
    LATER = [[30, 2], [55, 3]],
    guns = {
      blaster: { gap: 0.15, dmg: 13, speed: 21, wild: 0.03, size: 0.36 },
      soaker: { name: "SUPER SOAKER!", icon: "💦", gap: 0.45, dmg: 12, speed: 19, wild: 0.17, shots: 7, size: 0.34, tone: "#6fe3ff" },
      duck: { name: "DUCK LAUNCHER!", icon: "🦆", gap: 0.85, dmg: 100, speed: 15, wild: 0.01, size: 1, blast: 2.8 },
      rainbow: { name: "RAINBOW BEAM!", icon: "🌈", gap: 0.065, dmg: 12, speed: 27, wild: 0.02, size: 0.42, rainbow: true },
    },
    RAINBOW = ["#ff5c8a", "#ff8a3d", "#ffe14d", "#5fe08a", "#2fb4ff", "#a457f0"];
  let me,
    team = [0, 0],
    shots = [],
    gifts = [],
    nextGift = 0,
    later = 0,
    hue = 0;

  // ---- toys --------------------------------------------------------------
  function build(kind, tone) {
    const g = S.group(null);
    if (kind === "soaker") {
      S.slab(g, "#ffd23d", 0, 0, 0, 0.34, 0.36, 1.05, 0.09);
      S.shape(g, "tube", "#17b36b", 0, 0.26, 0.12, 0.3, 0.7, 0.3, Math.PI / 2);
      for (const x of [-0.09, 0.09]) S.shape(g, "tube", "#ff7a3d", x, 0.02, -0.7, 0.16, 0.5, 0.16, Math.PI / 2);
    } else if (kind === "duck") {
      S.shape(g, "tube", "#3a86d8", 0, 0, -0.1, 0.48, 1.25, 0.48, Math.PI / 2);
      S.shape(g, "ring", "#ffffff", 0, 0, -0.7, 0.64, 0.64, 0.8);
      S.shape(g, "ball", "#ffd92e", 0, 0.06, -0.72, 0.4);
      S.shape(g, "ball", "#ff9417", 0, 0.03, -0.95, 0.18, 0.08, 0.16);
    } else if (kind === "rainbow") {
      S.slab(g, "#ffffff", 0, 0, 0.06, 0.34, 0.36, 0.9, 0.11);
      RAINBOW.forEach((c, i) => S.shape(g, "tube", c, 0, 0.04, -0.26 - i * 0.13, 0.28, 0.12, 0.28, Math.PI / 2));
      S.shape(g, "ball", S.mat("#ffe14d", { glow: 0.7 }), 0, 0.3, 0.04, 0.3);
    } else {
      S.slab(g, tone, 0, 0, 0, 0.3, 0.34, 0.9, 0.09);
      S.shape(g, "tube", "#ffffff", 0, 0.03, -0.58, 0.2, 0.44, 0.2, Math.PI / 2);
      S.shape(g, "ring", "#ffe14d", 0, 0.03, -0.8, 0.4, 0.4, 0.7);
      S.shape(g, "ball", "#bff3ff", 0, 0.3, 0.12, 0.34, 0.34, 0.4);
    }
    return S.fuse(g);
  }
  const toys = { soaker: build("soaker"), duck: build("duck"), rainbow: build("rainbow") },
    rubber = S.group(null);
  S.shape(rubber, "ball", "#ffd92e", 0, 0, 0, 0.9, 0.62, 1.1);
  S.shape(rubber, "ball", "#ffd92e", 0, 0.42, -0.3, 0.62);
  S.shape(rubber, "ball", "#ff8a1f", 0, 0.38, -0.66, 0.34, 0.12, 0.3);
  for (const s of [-1, 1]) S.shape(rubber, "ball", "#221527", s * 0.18, 0.52, -0.54, 0.11);
  S.fuse(rubber);
  const boxes = ["#a457f0", "#17b36b", "#ff5ca8"].map((c) => S.fuse(S.group(null).add(Props.gift(S, null, 0, 0, 0, 1.5, 1.3, 1.5, c))));
  const MAX = 220,
    foam = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 10, 8), new THREE.MeshStandardMaterial({ roughness: 0.2, emissive: "#ffffff", emissiveIntensity: 0.25 }), MAX),
    dummy = new THREE.Object3D(),
    ink = new THREE.Color();
  foam.frustumCulled = false;
  foam.count = 0;
  foam.setColorAt(0, ink);
  set.add(foam);

  // ---- who can see whom --------------------------------------------------
  const alive = (p) => p.out <= 0,
    foes = (p) => cats.filter((q) => q.side !== p.side && alive(q)),
    gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
    chest = (p) => p.y + 1.1 * p.size,
    // The top of whatever stands at a spot, however tall.
    top = (x, z) => house.ground(x, z, 99);
  function sees(p, q) {
    const n = Math.ceil(gap(p, q) / 0.7);
    for (let i = 1; i < n; i++) {
      const k = i / n;
      if (top(p.x + (q.x - p.x) * k, p.z + (q.z - p.z) * k) > chest(p) + (chest(q) - chest(p)) * k) return false;
    }
    return true;
  }
  function target(p) {
    const near = (q) => gap(p, q) - (q === p.foe ? 2 : 0);
    return foes(p)
      .filter((q) => q.safe <= 0 && gap(p, q) < 13)
      .sort((a, b) => near(a) - near(b))
      .find((q) => sees(p, q));
  }

  // ---- bubbles in the air ------------------------------------------------
  function fire(p) {
    const gun = guns[p.kind],
      foe = p.foe;
    let a = p.aim;
    const far = foe ? gap(p, foe) : 8;
    if (foe) a = Math.atan2(foe.x + (foe.vx * far * 0.6) / gun.speed - p.x, foe.z + (foe.vz * far * 0.6) / gun.speed - p.z);
    p.aim = a;
    p.show = 0.5;
    p.cool = gun.gap;
    p.recoil = 1;
    const y = chest(p),
      wild = gun.wild + (p.me ? 0 : p.miss),
      rise = foe ? ((chest(foe) - y) / Math.max(2, far)) * gun.speed : 0;
    for (let i = 0; i < (gun.shots || 1) && shots.length < MAX; i++) {
      const b = a + rand(-wild, wild),
        speed = gun.speed * rand(0.92, 1.05),
        s = { by: p, gun, x: p.x + Math.sin(a) * 0.9, y, z: p.z + Math.cos(a) * 0.9, vx: Math.sin(b) * speed, vz: Math.cos(b) * speed, vy: rise + rand(-wild, wild) * 6, life: 0.95, tone: gun.rainbow ? RAINBOW[hue++ % 6] : gun.tone || (p.side ? "#ffb3ad" : "#bfe6ff") };
      if (gun.blast) {
        set.add((s.g = rubber.clone()));
        s.life = 1.2;
      }
      shots.push(s);
    }
    if (p.me) {
      sfx.blast(p.kind);
      if (gun.blast) sfx.quack();
    } else if (gap(p, me) < 9 && Math.random() < 0.4) sfx.blast(p.kind);
  }
  function fly(dt) {
    let n = 0;
    for (const s of [...shots]) {
      s.life -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      let hit = s.life <= 0 || s.y < 0.1 || top(s.x, s.z) > s.y;
      if (!hit)
        for (const q of cats)
          if (q.side !== s.by.side && alive(q) && Math.hypot(q.x - s.x, q.z - s.z) < 0.85 * q.size && Math.abs(s.y - chest(q)) < 1.4 * q.size) {
            hit = true;
            if (!s.gun.blast) hurt(q, s.gun.dmg, s.by);
            break;
          }
      if (hit) {
        if (s.gun.blast) boom(s);
        else if (s.life > 0) burst(s.x, s.y, s.z, [s.tone, "#ffffff"], 3);
        if (s.g) set.remove(s.g);
        shots.splice(shots.indexOf(s), 1);
        continue;
      }
      if (s.g) {
        s.g.position.set(s.x, s.y, s.z);
        s.g.rotation.set(E.time * 9, Math.atan2(-s.vx, -s.vz), 0);
        continue;
      }
      dummy.position.set(s.x, s.y, s.z);
      dummy.scale.setScalar(s.gun.size * (s.by.size > 1.2 ? 1.8 : 1));
      dummy.updateMatrix();
      foam.setMatrixAt(n, dummy.matrix);
      foam.setColorAt(n++, ink.set(s.tone));
    }
    foam.count = n;
    foam.instanceMatrix.needsUpdate = foam.instanceColor.needsUpdate = true;
  }
  function boom(s) {
    burst(s.x, 1, s.z, ["#ffd92e", "#ffffff", "#8fe3ff"], 34);
    sfx.boom();
    for (const q of cats) {
      const d = gap(q, s);
      if (q.side === s.by.side || !alive(q) || d > s.gun.blast || Math.abs(q.y - s.y) > 3) continue;
      hurt(q, s.gun.dmg * (d < 1.6 ? 1 : 0.6), s.by);
      q.vy = 9;
      q.air = true;
    }
  }
  function hurt(q, dmg, by) {
    if (q.safe > 0) return;
    q.hp -= (dmg * (by.giant > 0 ? 1.5 : 1) * (by.me || q.me ? 1 : 0.8)) / (q.giant > 0 ? 3 : 1);
    q.calm = 0;
    q.hit = 0.18;
    if (by.me) sfx.pop(Math.round((100 - q.hp) / 14));
    if (q.me) navigator.vibrate?.(20);
    if (q.hp > 0) return;
    // Popped! Off they float in a bubble of their own.
    q.out = 2.6;
    q.giant = 0;
    q.streak = 0;
    q.kind = "blaster";
    q.bubble.visible = true;
    const twice = E.left < FINAL;
    by.score++;
    by.streak++;
    team[by.side] += twice ? 2 : 1;
    burst(q.x, 1.4, q.z, [q.color, "#ffffff", "#bff3ff"], 30);
    if (by.me) {
      float(by.streak > 4 ? "UNSTOPPABLE!" : by.streak > 2 ? "ON FIRE!" : by.streak > 1 ? "DOUBLE POP!" : twice ? "POP! +2" : "POP!", by.streak > 1 ? null : q);
      sfx.ding();
      navigator.vibrate?.(60);
    } else if (q.me) {
      float("Popped by " + by.name + "!");
      sfx.sad();
      navigator.vibrate?.(200);
    } else sfx.splat();
  }
  // Back in, away from the other team. For you, somewhere you are looking.
  function back(p) {
    const ahead = camera.getWorldDirection(new THREE.Vector3());
    let best = -1e9;
    for (let i = 0; i < 24; i++) {
      const room = any(house.list.filter((r) => r.open)),
        [x, z] = room.at(rand(-5, 5), rand(-5, 5)),
        spot = { x, z };
      if (house.shove({ x, z }, 0.8) || E.things.some((o) => gap(o.block, spot) < 1.8)) continue;
      const score = Math.min(12, ...foes(p).map((q) => gap(q, spot))) + (p.me ? ((x * ahead.x + z * ahead.z) / 17) * 9 : 0);
      if (score > best) {
        best = score;
        Object.assign(p, { x, z });
      }
    }
    Object.assign(p, { y: 0, vx: 0, vy: 0, vz: 0, hp: 100, safe: 1.6, out: 0, air: false, foe: null });
    p.bubble.visible = false;
    burst(p.x, 1, p.z, [p.color, "#ffffff"], 14);
    if (p.me) sfx.power();
  }

  // ---- presents ----------------------------------------------------------
  function send() {
    const room = Math.random() < 0.5 ? house.nearest(me.x, me.z) : any(house.list.filter((r) => r.open)),
      [x, z] = room.at(rand(-5, 5), rand(-4, 5));
    if (house.shove({ x, z }, 1) || E.things.some((o) => gap(o.block, { x, z }) < 1.9)) return false;
    const star = Math.random() < 0.2,
      g = (star ? casts.star : any(boxes)).clone();
    set.add(g);
    gifts.push({ g, x, z, star, t: 0 });
    return true;
  }
  function open(p, f) {
    gifts.splice(gifts.indexOf(f), 1);
    set.remove(f.g);
    burst(f.x, 1, f.z, ["#ffe14d", "#ff5ca8", "#4cc3ff"], 24);
    p.toy = 9;
    if (f.star) p.giant = 8;
    else {
      p.kind = any(["soaker", "duck", "rainbow"]);
      p.cool = 0.2;
    }
    if (!p.me) return;
    sfx.power();
    navigator.vibrate?.(60);
    float(f.star ? "GIANT CAT!" : guns[p.kind].name);
  }

  // ---- friends and rivals ------------------------------------------------
  function think(p, dt) {
    const mine = p.side === me.side,
      // They miss a lot at first, and get sharper level by level.
      sharp = mine ? 5 : E.level * 1.3;
    p.miss = Math.max(0.03, 0.24 - sharp * 0.018);
    const far = (q) => gap(p, q) + (house.nearest(p.x, p.z) === house.nearest(q.x, q.z) ? 0 : 5) + (q.me ? Math.max(-3, 4 - E.level) : 0),
      foe = foes(p).sort((a, b) => far(a) - far(b))[0],
      present = p.kind === "blaster" && p.giant <= 0 && gifts.find((f) => gap(f, p) < 7);
    let x = 0,
      z = 0;
    const to = present || foe;
    if (to) {
      const via = house.way(p.x, p.z, to),
        d = gap(p, via) || 1;
      [x, z] = [(via.x - p.x) / d, (via.z - p.z) / d];
      if (!present && p.foe && via === foe && d < 8) {
        // Close enough: circle, and back off when hurt.
        const push = p.hp < 40 ? -0.9 : d > 5.5 ? 0.7 : d < 3.5 ? -0.7 : 0;
        [x, z] = [x * push - z * p.turn, z * push + x * p.turn];
        if (Math.random() < dt * 0.5) p.turn *= -1;
        if (Math.random() < dt * 0.35) p.leap = true;
      }
    }
    if (Math.hypot(p.x - p.px, p.z - p.pz) < dt * 1.2) p.stuck += dt;
    else p.stuck = Math.max(0, p.stuck - dt * 0.5);
    [p.px, p.pz] = [p.x, p.z];
    if (p.stuck > 0.35) {
      p.stuck = 0;
      p.detour = 0.7;
      p.leap = true;
      p.turn *= -1;
    }
    if ((p.detour -= dt) > 0) [x, z] = [x * 0.3 - z * p.turn, z * 0.3 + x * p.turn];
    // A look first, then short bursts with a breather between.
    p.seen = p.foe ? p.seen + dt : 0;
    const rest = Math.max(0.3, 1.5 - sharp * 0.12),
      k = p.seen - Math.max(0.15, 0.7 - sharp * 0.05);
    p.shoot = k > 0 && k % (0.7 + rest) < 0.7;
    const n = Math.max(1, Math.hypot(x, z)),
      pace = mine ? 0.85 : Math.min(1, 0.65 + E.level * 0.05);
    return [(x / n) * pace, (z / n) * pace];
  }
  function run(p, dt) {
    const root = p.rig.root;
    p.safe -= dt;
    p.hit -= dt;
    p.show -= dt;
    p.cool -= dt;
    p.giant -= dt;
    p.calm += dt;
    p.recoil = Math.max(0, p.recoil - dt * 9);
    if (p.kind !== "blaster" && (p.toy -= dt) < 0) p.kind = "blaster";
    p.size += ((p.giant > 0 ? 1.8 : 1) - p.size) * Math.min(1, dt * 8);
    for (const k in p.guns) p.guns[k].visible = k === p.kind && alive(p);
    p.halo.visible = alive(p);
    if (!alive(p)) {
      p.y += dt * 3.4;
      p.x += Math.sin(E.time * 3) * dt;
      p.bubble.position.set(p.x, p.y + 1.3, p.z);
      root.position.set(p.x, p.y, p.z);
      root.rotation.y += dt * 3;
      root.visible = true;
      p.rig.animate(E.time, dt, { pose: "stun" });
      if ((p.out -= dt) > 0) return;
      burst(p.x, p.y + 1.3, p.z, ["#d6f6ff", "#ffffff"], 16);
      sfx.pop(4);
      return back(p);
    }
    if (p.calm > 3) p.hp = Math.min(100, p.hp + dt * 40);
    p.foe = target(p);
    const [mx, mz] = p.me ? E.steer() : think(p, dt);
    p.quick = p.me ? 1.05 : 1;
    if (p.me) p.shoot = stick.held || stick.act > 0;
    E.walk(house, p, mx, mz, dt);
    const speed = Math.hypot(p.vx, p.vz);
    if (p.show <= 0 && speed > 0.6) p.aim = Math.atan2(p.vx, p.vz);
    if (p.shoot && p.cool <= 0) fire(p);
    for (const f of [...gifts]) if (f.t > 0.4 && gap(f, p) < 1.5 * p.size && p.y < 1.6) open(p, f);
    root.position.set(p.x, p.y, p.z);
    root.scale.setScalar((p.size / 15) * (p.hit > 0 ? 1.1 : 1));
    root.visible = p.safe <= 0 || Math.sin(E.time * 26) > -0.4;
    if (p.show > 0) p.rig.turn(Math.sin(p.aim), Math.cos(p.aim), Math.min(1, dt * 22));
    else if (speed > 0.6) p.rig.turn(p.vx, p.vz, Math.min(1, dt * 14));
    p.rig.animate(E.time, dt, { speed, pose: p.air ? "air" : "hold", happy: p.streak > 0 });
    p.guns[p.kind].position.z = -13 + p.recoil * 3;
    p.halo.position.set(p.x, house.ground(p.x, p.z, p.y) + 0.09, p.z);
    p.halo.scale.set(2 * p.size, 2 * p.size, 0.5);
  }
  function play(dt) {
    const gone = ROUND - E.left;
    if (later < 2 && gone > LATER[later][0]) {
      const room = house.list[LATER[later++][1]];
      house.open(room.i);
      sfx.power();
      E.toward(room.name, room.a);
    }
    if ((nextGift -= dt) < 0) nextGift = gifts.length > 3 || !send() ? 1 : E.left < FINAL ? 3 : 6;
    if (E.left < FINAL && E.left + dt >= FINAL) {
      float("DOUBLE POPS!");
      sfx.alert();
      sfx.music("course7", 1.12);
    }
    for (const p of cats) run(p, dt);
    fly(dt);
    if (E.left > 0) return;
    tidy();
    const best = team[0] >= team[1] ? 0 : 1;
    cats.sort((a, b) => (a.side === best ? 0 : 1) - (b.side === best ? 0 : 1) || b.score - a.score);
    for (const p of cats) {
      p.out = 0;
      p.bubble.visible = p.halo.visible = false;
      for (const k in p.guns) p.guns[k].visible = false;
    }
    E.end(team[0] === team[1] ? "DRAW!" : best ? "RED WINS!" : "BLUE WINS!");
    E.podium(house);
  }
  function tidy() {
    for (const s of shots.splice(0)) if (s.g) set.remove(s.g);
    for (const f of gifts.splice(0)) set.remove(f.g);
    foam.count = 0;
  }
  function reset() {
    me = cats[0];
    tidy();
    team = [0, 0];
    later = 0;
    nextGift = 3;
    house.shut();
    for (const i of [0, 1, 4]) house.open(i);
    // Blue starts in front of you. Red comes over a bridge, from either side.
    const away = house.list[any([1, 4])];
    let blue = 0,
      red = 0;
    cats.forEach((p, i) => {
      p.side ??= i < 3 ? 0 : 1;
      if (!p.guns) {
        p.guns = { blaster: build("blaster", p.color), soaker: toys.soaker.clone(), duck: toys.duck.clone(), rainbow: toys.rainbow.clone() };
        for (const k in p.guns) {
          p.rig.root.add(p.guns[k]);
          p.guns[k].scale.setScalar(15);
          p.guns[k].position.set(2.4, 14.4, -13);
        }
        p.halo = S.shape(set, "ring", S.mat(p.color, { flat: true }), 0, 0.08, 0, 2, 2, 0.5, -Math.PI / 2);
        p.bubble = S.shape(set, "ball", S.mat("#d6f6ff", { alpha: 0.4, rough: 0.08 }), 0, 0, 0, 3.6);
      }
      for (const k in p.guns) p.guns[k].visible = k === "blaster";
      p.bubble.visible = false;
      const n = p.side ? red++ : blue++,
        [x, z] = (p.side ? away : house.list[0]).at([0, -2.4, 2.4][n], [3, 1.4, 1.4][n]);
      Object.assign(p, { x, z, hp: 100, out: 0, safe: 0, giant: 0, size: 1, kind: "blaster", cool: 0, calm: 9, hit: 0, show: 0, recoil: 0, streak: 0, toy: 0, aim: 0, foe: null, seen: 0, shoot: false, miss: 0, turn: n % 2 ? 1 : -1, px: 0, pz: 0, stuck: 0, detour: 0 });
      p.halo.position.set(x, 0.09, z);
      p.halo.visible = true;
    });
    E.left = ROUND;
  }
  return {
    title: "Bubble Ops AR",
    intro: "Two teams in a toy house <b>all around you</b>. Your cat is on <b>blue</b>. Steer with your left thumb and hold <b>FIRE</b>. It aims for you. Hide behind things and open presents for silly toys!",
    place: "Stand in the middle. The battle will be all around you",
    real: "Anything real in the ring? Tap where it touches the floor and cats can hide behind it",
    song: "course4",
    saves: ["bubble-ar-ops-level", "bubble-ar-ops-best"],
    players: 6,
    tone: (i) => TONES[i < 3 ? 0 : 1],
    pose: "hold",
    solids: house.solids,
    home: house.list[0],
    fits: (x, z) => !house.keep({ x, z }, 0),
    reset,
    play,
    animate(dt) {
      house.animate(dt, E.time);
      for (const f of gifts) {
        f.t += dt;
        const k = Math.min(1, f.t * 3);
        // Presents drop in from above.
        f.g.position.set(f.x, (f.star ? 1.1 : 0.35) + (1 - k) * 7 + Math.sin(E.time * 3 + f.x) * 0.15, f.z);
        f.g.rotation.y = E.time * 1.6;
        f.g.scale.setScalar(k);
      }
    },
    points: () => `🔵 ${team[0]} : ${team[1]} 🔴`,
    act: () => (me && me.kind !== "blaster" ? guns[me.kind].icon : "FIRE"),
    tag(p) {
      const life = p.out > 0 ? 0 : Math.max(0, p.hp);
      p.tag.textContent = p.name;
      p.tag.style.setProperty("--life", life + "%");
      return !(p.out > 0);
    },
    result() {
      const won = team[0] > team[1];
      return {
        won,
        title: won ? "Blue wins!" : team[0] === team[1] ? "A draw!" : "Red wins!",
        next: "Red gets sharper!",
        score: me.score,
        show: (n) => n + " pops",
        text: `I popped ${me.score} cats in Bubble Ops AR. There is a bubble battle on my floor. Beat me:`,
        row: (p) => "🫧 " + p.score,
      };
    },
  };
};
