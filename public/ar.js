// Bubble Games AR. Toy worlds on your own floor, all round you, with Bubble and
// friends running about in them. You steer with a thumb stick and turn with
// your phone to follow. The camera is the backdrop. It needs no AR support, so
// it works on iPhones. The picture never leaves the phone.
//
// This file is the camera, the cast, the controls and the cards. Each game is
// a function in its own file that is given E, below, and gives back its rules:
// reset, play(dt), animate(dt), points, tag, result and a few words.
// Stage's sound kit reads these three.
let audio,
  muted = false,
  phase = "ready";
(() => {
  const $ = (id) => document.getElementById(id);
  const asked = new URLSearchParams(location.search),
    make = { vac: VacAR, ops: OpsAR, kart: KartAR }[asked.get("game")];
  const open = (game) => {
    asked.delete("game");
    if (game) asked.set("game", game);
    location.assign("/ar?" + asked);
  };
  if (!make) {
    // No game picked yet.
    $("card").firstElementChild.innerHTML = '<h1>Bubble Games AR</h1><p>Toy worlds on your own floor. Pick one!</p><button class="gold" data-game="kart">🏎️ Bubble Kart</button><button class="gold" data-game="ops">🫧 Bubble Ops</button><button class="gold" data-game="vac">🤖 Vacuum Panic</button><button data-game="">All games</button>';
    for (const b of $("card").querySelectorAll("button")) b.onclick = () => (b.dataset.game ? open(b.dataset.game) : location.assign("/"));
    return;
  }
  const H = 17, // how far away the middle of the set is
    // What a phone's main camera sees along its longer side, in degrees.
    WIDE = 64;
  const video = $("room"),
    view = $("toys"),
    sfx = Stage.sfx,
    rand = (a, b) => a + Math.random() * (b - a),
    any = (list) => list[Math.floor(Math.random() * list.length)],
    clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  // ---- the set -----------------------------------------------------------
  const renderer = new THREE.WebGLRenderer({ canvas: view, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(WIDE, 1, 0.5, 160),
    ticks = [],
    S = Object.assign(Clay.kit(), { each: (f) => ticks.push(f) }),
    { makers } = Vacs(S);
  scene.add(new THREE.HemisphereLight("#ffffff", "#cbb6ff", 1.8));
  const sun = new THREE.DirectionalLight("#fff1d6", 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 55 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3.5;
  scene.add(sun, sun.target);
  const set = S.group(scene);
  // Only the shadows are drawn on the floor, so the floor is really yours.
  const floor = new THREE.Mesh(new THREE.CircleGeometry(32, 48).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.34 }));
  floor.receiveShadow = true;
  set.add(floor);
  const xmas = Props.season() === "xmas";
  const casts = {};
  for (const kind of ["robot", "gold"]) {
    const g = S.group(null);
    makers.robot(g, kind === "gold");
    casts[kind] = S.fuse(g);
  }
  for (const [kind, color] of [["fish", "#4cc3ff"], ["prize", "#ffc21c"]]) {
    const g = S.group(null),
      skin = kind === "prize" ? S.mat(color, { metal: 0.4, rough: 0.3 }) : color;
    S.shape(g, "ball", skin, 0, 0, 0, 1.15, 0.72, 0.42);
    S.shape(g, "cone", skin, -0.68, 0, 0, 0.66, 0.6, 0.24, 0, 0, -Math.PI / 2);
    for (const s of [-1, 1]) S.shape(g, "ball", "#221527", 0.32, 0.09, s * 0.18, 0.15);
    casts[kind] = S.fuse(g);
  }
  casts.star = S.group(null);
  S.shape(casts.star, "star", S.mat("#ffe14d", { glow: 0.7 }), 0, 0, 0, 1.9);
  // Real things on the floor that have been tapped. A solid shape nobody can
  // see hides whoever walks behind, so the camera picture shows through.
  const things = [],
    ghost = new THREE.MeshBasicMaterial({ colorWrite: false }),
    halo = new THREE.MeshBasicMaterial({ color: "#ffe14d", transparent: true, opacity: 0.75, depthWrite: false }),
    ray = new THREE.Raycaster(),
    ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  function mark(e) {
    ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), camera);
    const at = ray.ray.intersectPlane(ground, new THREE.Vector3());
    if (!at || !G.fits(at.x, at.z)) return;
    const old = things.findIndex((o) => Math.hypot(o.block.x - at.x, o.block.z - at.z) < 1.3);
    if (old >= 0) return forget(old);
    if (things.length >= 4) return;
    const g = S.group(set, at.x, 0, at.z),
      hide = new THREE.Mesh(S.geo("tube"), ghost),
      ring = new THREE.Mesh(S.geo("ring"), halo);
    hide.scale.set(1.7, 1.7, 1.7);
    hide.position.y = 0.85;
    hide.renderOrder = -1;
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.06;
    ring.scale.set(2.5, 2.5, 0.6);
    g.add(hide, ring);
    const block = { room: G.home, x: at.x, z: at.z, r: 0.95, yaw: 0, h: 9 };
    G.solids.push(block);
    things.push({ g, block });
    G.clear?.(at.x, at.z);
    burst(at.x, 0.6, at.z, ["#ffe14d", "#ffffff"], 14);
    sfx.place();
    navigator.vibrate?.(30);
  }
  function forget(i) {
    const [o] = things.splice(i, 1);
    set.remove(o.g);
    G.solids.splice(G.solids.indexOf(o.block), 1);
  }

  const BITS = 140,
    fluff = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 8, 6), new THREE.MeshBasicMaterial(), BITS),
    bits = Array.from({ length: BITS }, () => ({ life: 0, at: new THREE.Vector3(), v: new THREE.Vector3() })),
    dummy = new THREE.Object3D(),
    tint = new THREE.Color();
  fluff.frustumCulled = false;
  set.add(fluff);
  let bit = 0;
  function burst(x, y, z, colors, n = 14) {
    for (let i = 0; i < n; i++) {
      const b = bits[bit];
      b.life = rand(0.4, 0.8);
      b.at.set(x, y, z);
      b.v.set(rand(-5, 5), rand(1, 8), rand(-5, 5));
      fluff.setColorAt(bit, tint.set(colors[i % colors.length]));
      bit = (bit + 1) % BITS;
    }
    fluff.instanceColor.needsUpdate = true;
  }
  function drift(dt) {
    bits.forEach((b, i) => {
      b.life = Math.max(0, b.life - dt);
      b.v.y -= dt * 20;
      b.at.addScaledVector(b.v, dt);
      dummy.position.copy(b.at);
      dummy.scale.setScalar(Math.min(1, b.life * 3));
      dummy.updateMatrix();
      fluff.setMatrixAt(i, dummy.matrix);
    });
    fluff.instanceMatrix.needsUpdate = true;
  }

  // ---- looking around ----------------------------------------------------
  // The player stands in the middle of the house. Placing it chooses which way
  // the living room is, and how far below the phone the floor seems to be.
  const tilt = new THREE.Quaternion(),
    turn = new THREE.Quaternion(),
    screenTurn = new THREE.Quaternion(),
    goal = new THREE.Quaternion(),
    // A phone reports how it lies on a table. A camera looks out of its back.
    outward = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2),
    UP = new THREE.Vector3(0, 1, 0),
    Z = new THREE.Vector3(0, 0, 1),
    euler = new THREE.Euler(),
    gaze = new THREE.Vector3();
  let sensing = false,
    down = 0.72,
    aimed = true,
    steep = false;
  const stand = () => camera.position.set(0, H * Math.tan(down), 0);
  let follow = 0;
  function resize() {
    const w = innerWidth,
      h = innerHeight,
      half = Math.tan((WIDE * Math.PI) / 360);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w > h ? (Math.atan(half / camera.aspect) * 360) / Math.PI : WIDE;
    camera.updateProjectionMatrix();
    stand();
  }
  addEventListener("resize", resize);
  resize();
  function sense(e) {
    if (e.alpha == null || e.beta == null || e.gamma == null) return;
    const rad = Math.PI / 180,
      angle = screen.orientation?.angle ?? window.orientation ?? 0;
    euler.set(e.beta * rad, e.alpha * rad, -e.gamma * rad, "YXZ");
    tilt.setFromEuler(euler).multiply(outward).multiply(screenTurn.setFromAxisAngle(Z, -angle * rad));
    sensing = true;
  }
  function look(dt) {
    if (!sensing) {
      // No motion sensors: the view turns by itself to follow your cat.
      const d = -Math.atan2(me.x, -me.z) - follow;
      follow += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 3);
      camera.quaternion.setFromEuler(euler.set(-down, follow, 0, "YXZ"));
      return;
    }
    if (phase === "place") {
      // It slides over the floor, straight ahead of the phone.
      gaze.set(0, 0, -1).applyQuaternion(tilt);
      const dip = Math.asin(clamp(-gaze.y, -1, 1));
      aimed = dip > 0.35 && dip < 1.05;
      steep = dip >= 1.05;
      if (aimed) {
        down = dip;
        turn.setFromAxisAngle(UP, Math.atan2(gaze.x, -gaze.z));
        stand();
      }
      camera.quaternion.copy(goal.copy(tilt).premultiply(turn));
    } else camera.quaternion.slerp(goal.copy(tilt).premultiply(turn), 1 - Math.exp(-dt * 30));
  }

  // ---- the game ----------------------------------------------------------
  const names = ["Bubble", "Quackers", "Toast", "Bao", "Pickles", "Bun Solo", "Waffles", "Beans"],
    mine = Racer.slot(+asked.get("slot")) ? +asked.get("slot") : 0,
    cats = [],
    spot = new THREE.Vector3(),
    stick = { x: 0, y: 0, jump: 0, act: 0, held: false };
  let me,
    count = 0,
    over = 0;
  const E = { S, H, set, sfx, rand, any, clamp, camera, casts, things, cats, stick, burst, float, steer, toward, walk, fence, podium, end, xmas, names, level: 1, time: 0, left: 0 };
  const G = make(E),
    [LEVEL, BEST] = G.saves;
  $("hud").dataset.game = asked.get("game");
  $("jump").textContent = "JUMP";
  document.title = G.title + " | Bubble Games";
  try {
    E.level = clamp(+localStorage.getItem(LEVEL) || 1, 1, 20);
  } catch {}
  for (const slot of [mine, ...[0, 6, 2, 1, 4, 3].filter((s) => s !== mine).slice(0, (G.players || 4) - 1)]) {
    const own = !cats.length,
      hats = own ? (asked.get("look") || "").split(".").map(Number) : [xmas ? 1 : 0, 0, 0, 0],
      p = { slot, me: own, name: own ? "YOU" : names[slot], look: Racer.look(hats) || [0, 0, 0, 0], color: G.tone?.(cats.length) || Critter.tint[slot] };
    p.rig = Critter.build(S, set, p);
    p.tag = document.createElement("div");
    p.tag.className = "tag" + (own ? " me" : "");
    p.tag.textContent = p.name;
    p.tag.style.setProperty("--tone", p.color);
    $("hud").prepend(p.tag);
    cats.push(p);
  }
  me = cats[0];

  function pin(el, x, y, z) {
    spot.set(x, y, z).project(camera);
    el.style.transform = `translate(${((spot.x + 1) / 2) * innerWidth}px,${((1 - spot.y) / 2) * innerHeight}px) translate(-50%,-50%)`;
    return spot.z < 1;
  }
  function float(text, at) {
    const el = document.createElement("div"),
      word = document.createElement("span");
    el.className = "float" + (at ? "" : " big");
    word.textContent = text;
    word.onanimationend = () => el.remove();
    el.append(word);
    $("hud").append(el);
    if (at) pin(el, at.x, at.y + 3, at.z);
  }
  // Which way to turn from where the phone points now.
  function toward(text, a) {
    camera.getWorldDirection(gaze);
    const left = Math.sin(a - Math.atan2(gaze.x, -gaze.z)) < 0;
    float((left ? "👈 " : "") + text + (left ? "" : " 👉"));
  }
  // Keeps anything round inside the house and out of the furniture.
  function fence(house, o, r) {
    const a = house.shove(o, r, o.y),
      b = house.keep(o, r);
    return a || b;
  }
  // Up on the stick is always away from you, whichever way you are facing.
  function steer() {
    camera.getWorldDirection(gaze);
    const n = Math.hypot(gaze.x, gaze.z) || 1,
      x = gaze.x / n,
      z = gaze.z / n;
    return [-z * stick.x - x * stick.y, x * stick.x - z * stick.y];
  }
  // A cat on foot in one of the toy rooms: running, jumping and landing.
  function walk(house, p, mx, mz, dt) {
    const feel = house.feel(p.x, p.z),
      top = 7 * (p.quick || 1) * feel.slow,
      grip = Math.min(1, dt * (p.air ? 3 : feel.grip));
    p.vx += (mx * top - p.vx) * grip;
    p.vz += (mz * top - p.vz) * grip;
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    // A tap just before landing still counts.
    if (p.me && stick.jump > 0) p.leap = true;
    if (p.leap && !p.air) {
      p.vy = 11.5;
      p.air = true;
      stick.jump = p.me ? 0 : stick.jump;
      if (p.me) sfx.jump();
    }
    p.leap = false;
    for (const c of house.springs)
      if (c.room.open && p.y < 0.5 && p.vy <= 0 && Math.hypot(p.x - c.x, p.z - c.z) < 1.2) {
        p.vy = 17 * Math.sqrt(feel.pull);
        p.air = true;
        c.squash = 1;
        if (p.me) {
          sfx.jump();
          navigator.vibrate?.(20);
        }
      }
    const land = house.ground(p.x, p.z, p.y);
    if (p.y > land + 0.02) p.air = true;
    if (p.air) {
      // On the moon you drift. Everywhere else you drop.
      p.vy -= dt * 28 * feel.pull;
      p.y += p.vy * dt;
    }
    if (p.y <= land && p.vy <= 0) {
      p.y = land;
      p.vy = 0;
      p.air = false;
    }
    for (const q of cats) {
      const dx = p.x - q.x,
        dz = p.z - q.z,
        d = Math.hypot(dx, dz) || 0.01;
      if (q === p || q.inside || q.out > 0 || d > 1.3) continue;
      p.x += (dx / d) * (1.3 - d) * 0.5;
      p.z += (dz / d) * (1.3 - d) * 0.5;
    }
    fence(house, p, 0.6);
  }
  // ---- each frame --------------------------------------------------------
  let clock = 0,
    raf = 0;
  // Time is up. The game has already put the cats in order.
  function end(text) {
    phase = "over";
    over = 3.4;
    sfx.whistle();
    sfx.win();
    float(text);
  }
  // The winners line up wherever you are looking.
  function podium(house) {
    camera.getWorldDirection(gaze);
    const face = Math.atan2(gaze.x, -gaze.z),
      fx = Math.sin(face),
      fz = -Math.cos(face);
    cats.forEach((p, i) => {
      p.rig.root.visible = true;
      p.rig.root.scale.setScalar(1 / 15);
      const [a, d] = [[0, -3], [-2.4, -1.4], [2.4, -1.4], [0, 0.8], [-3.6, 1.6], [3.6, 1.6]][i];
      Object.assign(p, { x: fx * (H + d) - fz * a, z: fz * (H + d) + fx * a, dance: i ? "wave" : any(Critter.moves) });
      p.y = house.ground(p.x, p.z, 9) % 9;
      p.rig.root.position.set(p.x, p.y, p.z);
      p.rig.root.rotation.set(0, 0, 0);
      p.rig.face(-p.x, -p.z);
    });
    burst(cats[0].x, 3, cats[0].z, ["#ff5ca8", "#ffd23d", "#4cc3ff", "#46e08a"], 60);
  }
  function paint() {
    $("points").textContent = G.points();
    $("level").textContent = "Level " + E.level;
    $("clock").textContent = G.clock ? G.clock() : Math.max(0, Math.ceil(E.left));
    $("clock").classList.toggle("late", !G.clock && E.left < 10);
    if (G.act) $("act").textContent = G.act();
    const best = Math.max(...cats.map((p) => p.score));
    for (const p of cats) p.tag.hidden = !G.tag(p, best) || phase === "place" || !pin(p.tag, p.x, p.y + p.rig.height + (p.seat || 0) + 0.75, p.z);
    // Lost sight of your cat? Point to it.
    spot.set(me.x, me.y + 1, me.z).project(camera);
    const lost = phase === "play" && (spot.z > 1 || Math.abs(spot.x) > 0.96 || Math.abs(spot.y) > 0.96);
    $("seek").hidden = !lost;
    if (lost) {
      spot.set(me.x, me.y + 1, me.z).sub(camera.position).applyQuaternion(goal.copy(camera.quaternion).invert());
      $("seek").style.transform = `rotate(${Math.atan2(spot.x, spot.y)}rad)`;
    }
    // The light travels with your gaze, so shadows stay sharp everywhere.
    camera.getWorldDirection(gaze);
    const n = Math.hypot(gaze.x, gaze.z) || 1;
    sun.target.position.set((gaze.x / n) * H, 0, (gaze.z / n) * H);
    sun.position.copy(sun.target.position).add(spot.set(-8, 21, 7));
    set.visible = phase !== "place" || aimed;
    $("put").disabled = !aimed;
    $("hint").textContent =
      phase === "room"
        ? things.length
          ? "Tap it again to take it out"
          : G.real || "Anything real in the ring? Tap where it touches the floor and cats will run behind it"
        : aimed
          ? G.place
          : steep
            ? "Point a little further away"
            : "Point your phone down at the floor";
    $("put").textContent = phase === "room" ? "Start" : "Place it here";
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - clock) / 1000);
    clock = now;
    E.time += dt;
    look(dt);
    camera.updateMatrixWorld();
    if (phase === "play") {
      E.left -= dt;
      stick.jump -= dt;
      stick.act -= dt;
      if (E.left < 10 && !G.clock && Math.ceil(E.left) < Math.ceil(E.left + dt)) sfx.tick();
      G.play(dt);
    } else {
      G.idle?.(dt);
      for (const p of cats) p.rig.animate(E.time, dt, { pose: phase === "over" ? p.dance : G.pose || (p.me ? "wave" : "idle"), happy: true });
      if (phase === "count") {
        const was = Math.ceil(count);
        count -= dt;
        if (count <= 0) {
          phase = "play";
          float("GO!");
          sfx.go();
        } else if (Math.ceil(count) < was) tell();
      }
      if (phase === "over" && (over -= dt) <= 0) return finish();
    }
    G.animate(dt);
    drift(dt);
    for (const f of ticks) f(dt, E.time);
    paint();
    renderer.render(scene, camera);
  }
  function tell() {
    float(Math.ceil(count));
    sfx.count();
  }
  function go(to) {
    cancelAnimationFrame(raf);
    clock = performance.now();
    phase = to;
    $("hud").dataset.phase = to;
    $("card").hidden = to !== "paused";
    $("hud").hidden = to === "paused";
    sfx.level();
    if (to !== "paused") raf = requestAnimationFrame(frame);
  }
  // Everyone back to their places, then choose a bit of floor.
  function begin() {
    while (things.length) forget(0);
    cats.sort((a, b) => b.me - a.me);
    for (const p of cats) {
      Object.assign(p, { x: 0, y: 0, z: -H, vx: 0, vy: 0, vz: 0, score: 0, air: false, leap: false });
      p.rig.root.visible = true;
      p.rig.root.scale.setScalar(1 / 15);
      p.rig.root.rotation.set(0, Math.PI, 0);
    }
    follow = 0;
    G.reset();
    for (const p of cats) p.rig.root.position.set(p.x, p.y, p.z);
    sfx.music(G.song);
    go("place");
  }
  function put() {
    if (!aimed) return;
    sfx.place();
    navigator.vibrate?.(40);
    // The ring stays where it is now. Next, anything real inside it.
    if (phase === "place") return go("room");
    for (const o of things) o.g.children[1].visible = false;
    count = 3;
    go("count");
    tell();
  }
  $("put").onclick = put;
  view.onpointerdown = (e) => phase === "room" && mark(e);

  // ---- thumbs and keys ---------------------------------------------------
  const zone = $("zone"),
    nub = $("nub");
  let thumb = null,
    ox = 0,
    oy = 0;
  // The stick appears wherever the thumb lands, like the game's controllers.
  zone.onpointerdown = (e) => {
    if (thumb !== null) return;
    thumb = e.pointerId;
    zone.setPointerCapture(thumb);
    ox = e.clientX;
    oy = e.clientY;
    $("ring").style.left = ox + "px";
    $("ring").style.top = oy + "px";
  };
  zone.onpointermove = (e) => {
    if (e.pointerId !== thumb) return;
    const r = $("ring").offsetWidth * 0.38;
    let x = (e.clientX - ox) / r,
      y = (e.clientY - oy) / r;
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
      ox = e.clientX - x * r;
      oy = e.clientY - y * r;
    }
    nub.style.transform = `translate(${x * r}px,${y * r}px)`;
    [stick.x, stick.y] = len < 0.16 ? [0, 0] : [x, y];
  };
  zone.onpointerup = zone.onpointercancel = zone.onlostpointercapture = (e) => {
    if (e.pointerId !== thumb) return;
    thumb = null;
    stick.x = stick.y = 0;
    nub.style.transform = $("ring").style.left = $("ring").style.top = "";
  };
  $("jump").onpointerdown = (e) => {
    e.preventDefault();
    stick.jump = 0.14;
  };
  $("act").onpointerdown = (e) => {
    e.preventDefault();
    stick.act = 0.14;
    stick.held = true;
  };
  $("act").onpointerup = $("act").onpointercancel = $("act").onlostpointercapture = () => (stick.held = false);
  const keys = new Set();
  const press = (e) => {
    if (!/^(Arrow|Key[WASD]$|Space|Shift)/.test(e.code) || !$("card").hidden) return;
    e.preventDefault();
    if (e.type === "keyup") keys.delete(e.code);
    else if (!e.repeat) {
      keys.add(e.code);
      if (e.code === "Space") phase === "place" || phase === "room" ? put() : G.act ? (stick.act = 0.14) : (stick.jump = 0.14);
      if (e.key === "Shift") stick.jump = 0.14;
    }
    if (G.act) stick.held = keys.has("Space");
    const on = (a, b) => +(keys.has(a) || keys.has(b));
    const x = on("ArrowRight", "KeyD") - on("ArrowLeft", "KeyA"),
      y = on("ArrowDown", "KeyS") - on("ArrowUp", "KeyW"),
      d = Math.hypot(x, y) || 1;
    [stick.x, stick.y] = [x / d, y / d];
  };
  addEventListener("keydown", press);
  addEventListener("keyup", press);

  // ---- camera, sensors and cards -----------------------------------------
  let stream, awake;
  function dark() {
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    awake?.release().catch(() => {});
    awake = null;
  }
  // Resolves with a reason when the room cannot be shown.
  async function light() {
    navigator.wakeLock?.request("screen").then((w) => (stream ? (awake = w) : w.release()), () => {});
    if (stream) return "";
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      video.srcObject = stream;
      await video.play();
      return "";
    } catch (e) {
      dark();
      return e.name === "NotAllowedError" ? "The camera is blocked. Allow it in your browser settings to see your room." : "The camera didn't start. Another app may be using it.";
    }
  }
  function card(html, acts) {
    const box = $("card").firstElementChild;
    box.innerHTML = html;
    acts.forEach(([label, act], i) => {
      const b = document.createElement("button");
      b.textContent = label;
      if (!i) b.className = "gold";
      b.onclick = act;
      box.append(b);
    });
    go("paused");
  }
  const home = () => location.assign("/");
  const more = () => open();
  async function start(e) {
    e.currentTarget.disabled = true;
    audio ??= new AudioContext();
    audio.resume();
    // iPhones only ask about motion straight after a tap, so it goes first.
    try {
      await Promise.all([window.DeviceOrientationEvent?.requestPermission?.()]);
    } catch {}
    addEventListener("deviceorientation", sense);
    const [note] = await Promise.all([light(), new Promise((r) => setTimeout(r, 400))]);
    if (note) return card(`<h1>No camera</h1><p>${note}</p>`, [["Try again", start], ["Play without it", begin], ["All games", home]]);
    begin();
  }
  function finish() {
    dark();
    sfx.music("");
    const was = E.level,
      { won, title, next, score, text, row, show = String, key = BEST } = G.result(was),
      url = location.origin + "/ar?game=" + asked.get("game");
    let best = null;
    try {
      best = localStorage.getItem(key);
      if (best === null || score > +best) localStorage.setItem(key, score);
    } catch {}
    if (won) {
      E.level = Math.min(20, was + 1);
      try {
        localStorage.setItem(LEVEL, E.level);
      } catch {}
    }
    card(`<h1>${title}</h1><p>${won ? "Level " + E.level + " unlocked. " + next : "Win to reach level " + (was + 1)}</p><ol></ol><p>${best === null || score > +best ? "New best!" : "Your best: " + show(+best)}</p>`, [
      [won ? "Play level " + E.level : "Try again", start],
      [
        "Challenge a friend",
        async (e) => {
          const b = e.currentTarget;
          if (navigator.share) return navigator.share({ title: G.title, text, url }).catch(() => {});
          await navigator.clipboard.writeText(text + " " + url).then(() => (b.textContent = "Link copied"), () => {});
        },
      ],
      ["More AR games", more],
      ["All games", home],
    ]);
    for (const p of cats) {
      const li = document.createElement("li"),
        name = document.createElement("span");
      name.textContent = p.name;
      if (p.me) li.className = "me";
      if (p.side !== undefined) li.style.borderLeft = "8px solid " + p.color;
      li.append(Critter.photo(p.slot, p.look), name, row(p));
      $("card").querySelector("ol").append(li);
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    dark();
    if (phase === "paused" || phase === "ready") return;
    const was = phase;
    stick.x = stick.y = 0;
    stick.held = false;
    keys.clear();
    card("<h1>Paused</h1>", [
      [
        "Carry on",
        async (e) => {
          e.currentTarget.disabled = true;
          audio.resume();
          await light();
          go(was);
        },
      ],
      ["All games", home],
    ]);
  });
  addEventListener("pagehide", dark);

  if (!isSecureContext && location.protocol === "http:")
    // The home server has a second, secure address for cameras and motion.
    card(`<h1>${G.title}</h1><p>The camera needs a secure page. Your phone will warn you about this computer's certificate. Choose to visit anyway.</p>`, [
      ["Continue", () => location.assign(`https://${location.hostname}:${Number(location.port || 80) + 1}/ar${location.search}`)],
      ["All games", home],
    ]);
  else {
    card(`<h1>${G.title}</h1><p>${G.intro}</p>`, [["Start", start], ["More AR games", more], ["All games", home]]);
    $("card").firstElementChild.insertAdjacentHTML("beforeend", "<small>Needs your camera and motion. The picture never leaves your phone.</small>");
  }
})();
