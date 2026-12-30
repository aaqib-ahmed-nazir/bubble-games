// Vacuum Panic AR. Bubble and friends run about on your own floor while the
// vacuums chase them. You steer with a thumb stick. The phone's camera is the
// backdrop and turning the phone looks around. It needs no AR support, so it
// works on iPhones. The picture never leaves the phone.
// Stage's sound kit reads these three.
let audio,
  muted = false,
  phase = "ready";
(() => {
  const $ = (id) => document.getElementById(id);
  const ROUND = 60,
    // One unit is a cat's head, as on the TV. The playground is a circle.
    R = 8,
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
    { makers, king } = Vacs(S);
  scene.add(new THREE.HemisphereLight("#ffffff", "#cbb6ff", 1.8));
  const sun = new THREE.DirectionalLight("#fff1d6", 2.4);
  sun.position.set(-7, 18, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 45 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3.5;
  scene.add(sun);
  const set = S.group(scene);
  // Only the shadows are drawn on the floor, so the floor is really yours.
  const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.34 }));
  floor.receiveShadow = true;
  set.add(floor);
  const xmas = Props.season() === "xmas",
    // Round things to run around: x, z, radius.
    blocks = [
      [-3.6, -1.2, 1.15],
      [3.8, 1.4, 1.15],
      [0.8, -4.2, 1.05],
    ],
    // Cushions that throw whoever lands on them high into the air.
    springs = [
      [-4.4, 3.4],
      [4.6, -2.6],
    ].map(([x, z], i) => {
      const g = S.group(set, x, 0, z),
        tone = i ? "#46e08a" : "#a457f0";
      S.shape(g, "ball", tone, 0, 0.3, 0, 2.5, 0.75, 2.5);
      S.shape(g, "ring", "#ffffff", 0, 0.44, 0, 1.9, 1.9, 1.2, Math.PI / 2);
      S.shape(g, "ball", "#ffd23d", 0, 0.66, 0, 0.5, 0.2, 0.5);
      return { g: S.fuse(g), x, z, squash: 0 };
    });
  {
    const edge = S.group(set);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      S.shape(edge, "ball", ["#ff5ca8", "#ffffff", "#ffd23d", "#ffffff"][i % 4], Math.sin(a) * (R + 0.7), 0.24, Math.cos(a) * (R + 0.7), 1.25, 0.6, 0.72, 0, a);
    }
    S.fuse(edge);
    const [a, b, c] = blocks;
    Props.gift(S, set, a[0], 0, a[1], 1.7, 1.5, 1.7, "#e8354a", undefined, 0.4);
    Props.gift(S, set, b[0], 0, b[1], 1.7, 1.3, 1.7, "#1f8fff", undefined, -0.3);
    Props.gift(S, set, c[0], 0, c[1], 1.5, 1.7, 1.5, "#17b36b", undefined, 0.9);
    // Taller things stand at the back, where they hide nobody.
    Props.sofa(S, set, 0, -R - 2.6, 0, "#ff7a59");
    Props.catTree(S, set, -6.6, -R - 0.4);
    if (xmas) Props.tree(S, set, 6.6, -R - 0.4);
    else Props.lamp(S, set, 6.2, -R - 0.6);
    Props.lights(S, set, [-6, 6.2, -R - 0.8], [6.4, 6.2, -R - 0.8], 12, 1.6);
  }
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
    if (!at || Math.hypot(at.x, at.z) > R + 0.3) return;
    const old = things.findIndex((o) => Math.hypot(o.block[0] - at.x, o.block[1] - at.z) < 1.3);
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
    const block = [at.x, at.z, 0.95];
    blocks.push(block);
    things.push({ g, block });
    for (const f of [...food])
      if (Math.hypot(f.x - at.x, f.z - at.z) < 1.7) {
        set.remove(f.g);
        food.splice(food.indexOf(f), 1);
      }
    burst(at.x, 0.6, at.z, ["#ffe14d", "#ffffff"], 14);
    sfx.place();
    navigator.vibrate?.(30);
  }
  function forget(i) {
    const [o] = things.splice(i, 1);
    set.remove(o.g);
    blocks.splice(blocks.indexOf(o.block), 1);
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
  // The playground is always the centre of the world. Placing it chooses where
  // the phone is instead, far enough back for the whole circle to fit.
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
    aimed = true;
  function stand() {
    const tall = Math.tan((camera.fov * Math.PI) / 360),
      back = Math.max((R + 1.4) / (tall * camera.aspect), ((R + 2.4) * Math.sin(down) + 1) / tall);
    camera.position.set(0, Math.sin(down) * back, Math.cos(down) * back);
  }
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
      // No motion sensors: a fixed view from above.
      camera.quaternion.setFromEuler(euler.set(-down, 0, 0, "YXZ"));
      return;
    }
    if (phase === "place") {
      // It slides over the floor, straight ahead of the phone.
      gaze.set(0, 0, -1).applyQuaternion(tilt);
      const dip = Math.asin(clamp(-gaze.y, -1, 1));
      aimed = dip > 0.38 && dip < 1.3;
      if (aimed) {
        down = dip;
        turn.setFromAxisAngle(UP, Math.atan2(gaze.x, -gaze.z));
        stand();
      }
      camera.quaternion.copy(goal.copy(tilt).premultiply(turn));
    } else camera.quaternion.slerp(goal.copy(tilt).premultiply(turn), 1 - Math.exp(-dt * 30));
  }

  // ---- the game ----------------------------------------------------------
  const asked = new URLSearchParams(location.search),
    names = ["Bubble", "Quackers", "Toast", "Bao", "Pickles", "Bun Solo", "Waffles", "Beans"],
    mine = Racer.slot(+asked.get("slot")) ? +asked.get("slot") : 0,
    cats = [],
    vacs = [],
    food = [],
    spot = new THREE.Vector3(),
    stick = { x: 0, y: 0, jump: 0 };
  let me,
    left = ROUND,
    count = 0,
    time = 0,
    nextFish = 0,
    stars = 0,
    over = 0;
  for (const slot of [mine, ...[0, 6, 2, 1].filter((s) => s !== mine).slice(0, 3)]) {
    const own = !cats.length,
      hats = own ? (asked.get("look") || "").split(".").map(Number) : [xmas ? 1 : 0, 0, 0, 0],
      p = { slot, me: own, name: own ? "You" : names[slot], look: Racer.look(hats) || [0, 0, 0, 0], color: Critter.tint[slot] };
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
  function drop(x, z, gold, from, star) {
    const g = casts[star ? "star" : gold ? "prize" : "fish"].clone();
    set.add(g);
    food.push({ g, x, z, gold, star, t: 0, from });
  }
  function scatter(star) {
    for (let i = 0; i < 20; i++) {
      const a = rand(0, 7),
        d = Math.sqrt(Math.random()) * (R - 0.8),
        x = Math.sin(a) * d,
        z = Math.cos(a) * d;
      if (blocks.every(([bx, bz, r]) => Math.hypot(x - bx, z - bz) > r + 0.7)) return drop(x, z, Math.random() < 0.14, null, star);
    }
  }
  function join(kind) {
    const v = kind === "king" ? king(set) : { g: S.group(set).add(casts[kind].clone()) };
    const a = rand(-1, 1);
    Object.assign(v, { kind, x: Math.sin(a) * (R + 1), z: -Math.cos(a) * (R + 1), yaw: 0, do: "hunt", t: 0, age: 0, wait: 2, full: 0 });
    v.size = kind === "king" ? 0.52 : 1;
    v.r = kind === "king" ? 1.7 : 1.1;
    v.pace = { robot: 2.7, gold: 3.7, king: 3 }[kind];
    vacs.push(v);
    sfx.whirr();
    if (kind === "king") {
      sfx.alert();
      float("THE VACUUM KING!");
    }
  }
  // Keeps anything round inside the ring and out of the presents.
  function fence(o, r, rim = R) {
    let hit = false;
    const d = Math.hypot(o.x, o.z);
    if (d > rim) {
      o.x *= rim / d;
      o.z *= rim / d;
      hit = true;
    }
    for (const [x, z, b] of blocks) {
      const dx = o.x - x,
        dz = o.z - z,
        q = Math.hypot(dx, dz) || 0.01;
      if (q > b + r) continue;
      o.x = x + (dx / q) * (b + r);
      o.z = z + (dz / q) * (b + r);
      hit = true;
    }
    return hit;
  }
  const free = (p) => !p.inside && p.safe <= 0;
  // The star makes a cat enormous for a while. Then the vacuums run away.
  const big = (p) => p.giant > 0;
  // Friends go for the nearest fish and run when a vacuum gets close.
  function think(p, dt) {
    let x = 0,
      z = 0;
    const near = food.filter((f) => f.t > 0.3).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[p.slot % 2 && food.length > 3 ? 1 : 0];
    if (near) [x, z] = [near.x - p.x, near.z - p.z];
    const len = Math.hypot(x, z) || 1;
    x /= len;
    z /= len;
    for (const v of vacs) {
      const dx = p.x - v.x,
        dz = p.z - v.z,
        d = Math.hypot(dx, dz) || 1;
      if (v.do === "dizzy" || big(p) || d > 3.6 + v.r) continue;
      const fear = (3.6 + v.r - d) * 0.9;
      // Sideways as well as back, so nobody gets stuck in front of one.
      x += ((dx - dz * 0.7) / d) * fear;
      z += ((dz + dx * 0.7) / d) * fear;
      if (v.do === "charge" && d < v.r + 1.9 && Math.random() < dt * 2) p.leap = true;
    }
    const n = Math.max(1, Math.hypot(x, z));
    // Slower than you, so a child can win.
    return [(x / n) * 0.57, (z / n) * 0.57];
  }
  function run(p, dt) {
    p.safe -= dt;
    p.giant -= dt;
    p.size += ((big(p) ? 1.9 : 1) - p.size) * Math.min(1, dt * 8);
    p.rig.root.visible = p.safe <= 0 || Math.sin(time * 26) > -0.4;
    if (p.inside) {
      const v = p.inside;
      p.gone += dt;
      // In she goes. A moment later, out she pops.
      const k = Math.min(1, p.gone / 0.35);
      p.x += (v.x - p.x) * k;
      p.z += (v.z - p.z) * k;
      p.y = 0.4 + Math.sin(k * Math.PI) * 1.2;
      p.rig.root.scale.setScalar(Math.max(0.001, (1 - k) / 15));
      p.rig.root.rotation.y += dt * 20;
      if (p.gone > 1.7) {
        p.inside = null;
        v.full--;
        p.safe = 2.2;
        p.vy = 13;
        const a = Math.atan2(-p.x, -p.z) + rand(-0.6, 0.6);
        p.vx = Math.sin(a) * 8;
        p.vz = Math.cos(a) * 8;
        p.y = 1;
        p.air = true;
        p.rig.root.scale.setScalar(1 / 15);
        burst(p.x, 1.4, p.z, ["#cfcae0", "#ffffff"], 18);
        sfx.jump();
        if (p.me) sfx.pop(3);
      }
    } else {
      const [mx, mz] = p.me ? [stick.x, stick.y] : think(p, dt),
        grip = Math.min(1, dt * (p.air ? 3 : 13));
      p.vx += (mx * 6.6 - p.vx) * grip;
      p.vz += (mz * 6.6 - p.vz) * grip;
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
      for (const c of springs)
        if (p.y < 0.5 && p.vy <= 0 && Math.hypot(p.x - c.x, p.z - c.z) < 1.2) {
          p.vy = 17;
          p.air = true;
          c.squash = 1;
          if (p.me) {
            sfx.jump();
            navigator.vibrate?.(20);
          }
        }
      if (p.air) {
        p.vy -= dt * 28;
        p.y += p.vy * dt;
        if (p.y <= 0) {
          p.y = p.vy = 0;
          p.air = false;
        }
      }
      for (const q of cats) {
        const dx = p.x - q.x,
          dz = p.z - q.z,
          d = Math.hypot(dx, dz) || 0.01;
        if (q === p || q.inside || d > 1.3) continue;
        p.x += (dx / d) * (1.3 - d) * 0.5;
        p.z += (dz / d) * (1.3 - d) * 0.5;
      }
      fence(p, 0.6);
      for (const f of [...food]) {
        if (f.t < 0.3 || Math.hypot(f.x - p.x, f.z - p.z) > 1.25 * p.size || p.y > 2.2) continue;
        food.splice(food.indexOf(f), 1);
        set.remove(f.g);
        if (f.star) {
          p.giant = 6;
          burst(f.x, 1.4, f.z, ["#ffe14d", "#ffffff", p.color], 36);
          sfx.power();
          if (p.me) navigator.vibrate?.(120);
          float(p.me ? "GIANT CAT!" : p.name + " is huge!", p.me ? null : p);
          continue;
        }
        p.score += f.gold ? 3 : 1;
        burst(f.x, 1, f.z, [f.gold ? "#ffc21c" : "#4cc3ff", "#ffffff"], f.gold ? 16 : 7);
        if (!p.me) continue;
        float(f.gold ? "+3" : "+1", p);
        f.gold ? sfx.ding() : sfx.coin();
        navigator.vibrate?.(15);
      }
    }
    const speed = Math.hypot(p.vx, p.vz);
    p.rig.root.position.set(p.x, p.y, p.z);
    if (!p.inside) p.rig.root.scale.setScalar(p.size / 15);
    if (speed > 0.6 && !p.inside) p.rig.turn(p.vx, p.vz, Math.min(1, dt * 14));
    p.rig.animate(time, dt, { speed: p.inside ? 0 : speed, pose: p.air || p.inside ? "air" : "idle", happy: p.score > 0 });
  }
  function suck(v, p) {
    p.inside = v;
    p.gone = 0;
    v.full++;
    v.do = "hunt";
    v.t = 0;
    v.wait = 2;
    const lost = Math.min(3, p.score);
    p.score -= lost;
    for (let i = 0; i < lost; i++) {
      const at = { x: p.x + rand(-3, 3), z: p.z + rand(-3, 3) };
      fence(at, 0.7, R - 0.5);
      drop(at.x, at.z, false, { x: p.x, z: p.z });
    }
    burst(p.x, 1, p.z, ["#cfcae0", p.color, "#ffffff"], 20);
    sfx.splat();
    if (!p.me) return float("Slurp!", p);
    navigator.vibrate?.(250);
    sfx.sad();
    float(any(["HOOVERED!", "SLURP!", "COOKED!"]));
  }
  function stomp(v, p) {
    if (!big(p)) p.vy = 12;
    if (p.me) p.score += 2;
    v.do = "dizzy";
    v.t = 0;
    v.wait = 3;
    burst(v.x, 1.4, v.z, ["#ffd23d", "#ffffff", "#ff3046"], 24);
    sfx.bonk();
    if (!p.me) return;
    float("BONK! +2", p);
    sfx.ding();
    navigator.vibrate?.(60);
  }
  function drive(v, dt) {
    v.t += dt;
    v.age += dt;
    const prey = cats.filter((p) => free(p) && !big(p)).sort((a, b) => Math.hypot(a.x - v.x, a.z - v.z) - Math.hypot(b.x - v.x, b.z - v.z))[0];
    let speed = 0;
    if (v.do === "dizzy") {
      v.yaw += dt * 11 * Math.max(0, 1 - v.t / v.wait);
      if (v.t > v.wait) Object.assign(v, { do: "hunt", t: 0, wait: 1.5 });
    } else if (v.do === "charge") {
      speed = 10.5;
      if (v.t > 0.85) Object.assign(v, { do: "hunt", t: 0, wait: rand(1.4, 2.8) });
    } else if (prey) {
      const want = Math.atan2(prey.x - v.x, prey.z - v.z),
        d = Math.atan2(Math.sin(want - v.yaw), Math.cos(want - v.yaw)),
        far = Math.hypot(prey.x - v.x, prey.z - v.z);
      v.yaw += clamp(d, -dt * 3, dt * 3);
      if (v.do === "rev") {
        if (v.t > 0.65) {
          Object.assign(v, { do: "charge", t: 0 });
          sfx.dash();
        }
      } else {
        speed = v.pace;
        if (v.t > v.wait && Math.abs(d) < 0.4 && far < 7) {
          Object.assign(v, { do: "rev", t: 0 });
          sfx.whirr();
        }
      }
    }
    v.x += Math.sin(v.yaw) * speed * dt;
    v.z += Math.cos(v.yaw) * speed * dt;
    if (fence(v, v.r * 0.8, v.age < 1 ? R + 1 : R - v.r * 0.6) && v.do === "charge") {
      Object.assign(v, { do: "hunt", t: 0, wait: 2 });
      sfx.bonk();
      burst(v.x, 0.6, v.z, ["#cfcae0"], 6);
    }
    for (const w of vacs) {
      const dx = v.x - w.x,
        dz = v.z - w.z,
        q = Math.hypot(dx, dz) || 0.01;
      if (w === v || q > v.r + w.r) continue;
      v.x += (dx / q) * (v.r + w.r - q) * 0.5;
      v.z += (dz / q) * (v.r + w.r - q) * 0.5;
    }
    const shiver = v.do === "rev" ? Math.sin(v.t * 60) * 0.12 : 0,
      gulp = v.full ? 1 + Math.sin(time * 18) * 0.07 : 1,
      grow = v.size * Math.min(1, v.age * 2 + 0.01);
    v.g.position.set(v.x + shiver, v.do === "dizzy" ? Math.abs(Math.sin(v.t * 9)) * 0.15 : 0, v.z);
    v.g.rotation.set(v.do === "charge" ? 0.1 : v.do === "rev" ? -0.16 : 0, v.yaw, v.do === "dizzy" ? Math.sin(v.t * 9) * 0.16 : 0);
    v.g.scale.set(grow * gulp, grow * (v.do === "dizzy" ? 0.7 : gulp), grow * gulp);
    if (v.hose) Vacs.wave(v, v.age);
    if (v.do === "dizzy" || v.age < 0.8) return;
    for (const p of cats) {
      if (!free(p) || Math.hypot(p.x - v.x, p.z - v.z) > v.r + 0.45 * p.size) continue;
      if (big(p)) return stomp(v, p);
      if (v.kind !== "king" && p.air && p.y > 0.5 && p.vy < 2) return stomp(v, p);
      if (p.y < (v.kind === "king" ? 2.4 : 0.7)) return suck(v, p);
    }
  }
  function graze(dt) {
    nextFish -= dt;
    if (nextFish < 0 && food.length < 7 && phase === "play") {
      scatter();
      nextFish = rand(0.35, 0.8);
    }
    for (const f of food) {
      f.t += dt;
      const k = Math.min(1, f.t * 3),
        from = f.from || f;
      f.g.position.set(from.x + (f.x - from.x) * k, 0.85 + Math.sin(k * Math.PI) * (f.from ? 2.4 : 0.6) + Math.sin(time * 3 + f.x) * 0.12, from.z + (f.z - from.z) * k);
      f.g.rotation.y = time * (f.star ? 3 : 1.8) + f.x;
      f.g.scale.setScalar(k * (f.gold ? 1.25 : 1));
    }
  }
  function bounce(dt) {
    for (const c of springs) {
      c.squash = Math.max(0, c.squash - dt * 3);
      c.g.scale.y = 1 - Math.sin(c.squash * 9) * c.squash * 0.6;
    }
  }
  // ---- each frame --------------------------------------------------------
  let clock = 0,
    raf = 0;
  function play(dt) {
    left -= dt;
    stick.jump -= dt;
    const gone = ROUND - left,
      due = ["robot", "robot", "gold", "king"],
      at = [0.5, 14, 28, 42];
    if (stars < 2 && gone > [10, 33][stars]) {
      stars++;
      scatter(true);
      sfx.ding();
    }
    if (vacs.length < 4 && gone > at[vacs.length]) join(due[vacs.length]);
    for (const p of cats) run(p, dt);
    for (const v of vacs) drive(v, dt);
    if (left < 10 && Math.ceil(left) < Math.ceil(left + dt)) sfx.tick();
    if (left > 0) return;
    phase = "over";
    over = 3.4;
    sfx.whistle();
    sfx.win();
    float("TIME!");
    cats.sort((a, b) => b.score - a.score);
    for (const v of vacs.splice(0)) {
      burst(v.x, 1, v.z, ["#d32f5c", "#ffd23d", "#ffffff"], 20);
      set.remove(v.g);
    }
    cats.forEach((p, i) => {
      p.inside = null;
      p.rig.root.visible = true;
      p.rig.root.scale.setScalar(1 / 15);
      p.size = 1;
      [p.x, p.y, p.z] = [[0, -2.4, 2.4, 0][i], 0, [2.4, 0.6, 0.6, -1.6][i]];
      p.dance = i ? "wave" : any(Critter.moves);
      p.rig.root.position.set(p.x, 0, p.z);
      p.rig.root.rotation.y = Math.PI;
    });
    burst(0, 3, 2.4, ["#ff5ca8", "#ffd23d", "#4cc3ff", "#46e08a"], 60);
  }
  function paint() {
    $("points").textContent = "🐟 " + me.score;
    $("clock").textContent = Math.max(0, Math.ceil(left));
    $("clock").classList.toggle("late", left < 10);
    const best = Math.max(...cats.map((p) => p.score));
    for (const p of cats) {
      p.tag.textContent = (best && p.score === best ? "👑 " : "") + p.name + (p.me ? "" : " " + p.score);
      p.tag.hidden = !!p.inside || phase === "place" || !pin(p.tag, p.x, p.y + p.rig.height + 0.75, p.z);
    }
    // Looked away? Point back to the playground.
    spot.set(0, 0, 0).project(camera);
    const lost = phase !== "place" && (spot.z > 1 || Math.abs(spot.x) > 1.1 || Math.abs(spot.y) > 1.1);
    $("seek").hidden = !lost;
    if (lost) {
      spot.set(0, 0, 0).sub(camera.position).applyQuaternion(goal.copy(camera.quaternion).invert());
      $("seek").style.transform = `rotate(${Math.atan2(spot.x, spot.y)}rad)`;
    }
    set.visible = phase !== "place" || aimed;
    $("put").disabled = !aimed;
    $("hint").textContent =
      phase === "room"
        ? things.length
          ? "Tap it again to take it out"
          : "Anything real in the ring? Tap where it touches the floor and cats will run behind it"
        : aimed
          ? "Slide the ring to a clear bit of floor"
          : "Point your phone down at the floor";
    $("put").textContent = phase === "room" ? "Start" : "Place it here";
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - clock) / 1000);
    clock = now;
    time += dt;
    look(dt);
    camera.updateMatrixWorld();
    if (phase === "play") play(dt);
    else {
      for (const p of cats) p.rig.animate(time, dt, { pose: phase === "over" ? p.dance : p.me ? "wave" : "idle", happy: true });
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
    graze(dt);
    drift(dt);
    bounce(dt);
    for (const f of ticks) f(dt, time);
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
    for (const v of vacs.splice(0)) set.remove(v.g);
    for (const f of food.splice(0)) set.remove(f.g);
    while (things.length) forget(0);
    cats.sort((a, b) => b.me - a.me);
    cats.forEach((p, i) => {
      Object.assign(p, { x: [0, -2.6, 2.6, 0][i], z: [4, 2.2, 2.6, 0][i], y: 0, vx: 0, vy: 0, vz: 0, score: 0, safe: 0, giant: 0, size: 1, inside: null, air: false, leap: false });
      p.rig.root.visible = true;
      p.rig.root.scale.setScalar(1 / 15);
      p.rig.root.position.set(p.x, 0, p.z);
      p.rig.root.rotation.y = Math.PI;
    });
    left = ROUND;
    nextFish = stars = 0;
    for (let i = 0; i < 6; i++) scatter();
    sfx.music("course7");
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
  const keys = new Set();
  const press = (e) => {
    if (!/^(Arrow|Key[WASD]$|Space)/.test(e.code) || !$("card").hidden) return;
    e.preventDefault();
    if (e.type === "keyup") keys.delete(e.code);
    else if (!e.repeat) {
      keys.add(e.code);
      if (e.code === "Space") phase === "place" || phase === "room" ? put() : (stick.jump = 0.14);
    }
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
    const place = cats.indexOf(me),
      score = me.score;
    let best = 0;
    try {
      best = +localStorage.getItem("bubble-ar-fish") || 0;
      if (score > best) localStorage.setItem("bubble-ar-fish", score);
    } catch {}
    const text = `I caught ${score} fish in Vacuum Panic AR, with cats and vacuums running round my floor. Beat me:`,
      url = location.origin + "/ar";
    card(`<h1>${place ? "So close!" : "You win!"}</h1><ol></ol><p>${score > best ? "New best!" : "Your best: " + best}</p>`, [
      ["Play again", start],
      [
        "Challenge a friend",
        async (e) => {
          const b = e.currentTarget;
          if (navigator.share) return navigator.share({ title: "Vacuum Panic AR", text, url }).catch(() => {});
          await navigator.clipboard.writeText(text + " " + url).then(() => (b.textContent = "Link copied"), () => {});
        },
      ],
      ["All games", home],
    ]);
    for (const p of cats) {
      const li = document.createElement("li"),
        name = document.createElement("span");
      name.textContent = p.name;
      if (p.me) li.className = "me";
      li.append(Critter.photo(p.slot, p.look), name, "🐟 " + p.score);
      $("card").querySelector("ol").append(li);
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    dark();
    if (phase === "paused" || phase === "ready") return;
    const was = phase;
    stick.x = stick.y = 0;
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
    card("<h1>Vacuum Panic AR</h1><p>The camera needs a secure page. Your phone will warn you about this computer's certificate. Choose to visit anyway.</p>", [
      ["Continue", () => location.assign(`https://${location.hostname}:${Number(location.port || 80) + 1}/ar`)],
      ["All games", home],
    ]);
  else
    card(
      "<h1>Vacuum Panic AR</h1><p>Bubble and friends are on <b>your floor</b>, and so are the vacuums! <b>Steer</b> with your thumb, grab fish, and <b>jump</b> on the vacuums.</p>",
      [["Start", start], ["All games", home]],
    );
  if (isSecureContext) $("card").firstElementChild.insertAdjacentHTML("beforeend", "<small>Needs your camera and motion. The picture never leaves your phone.</small>");
})();
