// Vacuum Panic AR. Vacuums hunt you around your own room. Jump or step aside
// when one charges. The phone's camera is the backdrop. The game knows which way
// you face and when you move, not where you stand, so it needs no AR support
// and works on iPhones. The picture never leaves the phone.
// Stage's sound kit reads these three.
let audio,
  muted = false,
  phase = "ready";
(() => {
  const $ = (id) => document.getElementById(id);
  // Metres. The player stays at the origin with the phone at chest height.
  const FLOOR = -1.35,
    SIZE = 0.42,
    WIDE = 64,
    // How sharply a phone moves, in m/s2, when whoever holds it hops or steps.
    HOP = 4.5;
  const video = $("room"),
    view = $("toys"),
    sfx = Stage.sfx,
    rand = (a, b) => a + Math.random() * (b - a);

  const renderer = new THREE.WebGLRenderer({ canvas: view, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(WIDE, 1, 0.05, 40),
    S = Clay.kit(),
    { makers, king } = Vacs(S);
  scene.add(new THREE.HemisphereLight("#fff2ff", "#c79be8", 1.9));
  const sun = new THREE.DirectionalLight("#fff1d6", 2.2);
  sun.position.set(-3, 8, 4);
  scene.add(sun);
  function resize() {
    const w = innerWidth,
      h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // About what a phone's main camera sees along its longer side.
    const half = Math.tan((WIDE * Math.PI) / 360);
    camera.fov = w > h ? (Math.atan(half / camera.aspect) * 360) / Math.PI : WIDE;
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize);
  resize();

  // ---- models ------------------------------------------------------------
  // Each is built once. The vacuums in the room are copies sharing its geometry.
  const casts = {};
  for (const kind of ["robot", "gold"]) {
    const g = S.group(null);
    makers.robot(g, kind === "gold");
    casts[kind] = S.fuse(g);
  }
  // A soft patch underneath makes a toy look like it is on your floor.
  const shade = new THREE.Mesh(
    new THREE.CircleGeometry(1.35, 28).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.28, depthWrite: false }),
  );
  shade.position.y = 0.02;

  const BITS = 120,
    fluff = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial(), BITS),
    bits = Array.from({ length: BITS }, () => ({ life: 0, at: new THREE.Vector3(), v: new THREE.Vector3() })),
    dummy = new THREE.Object3D(),
    tint = new THREE.Color();
  fluff.frustumCulled = false;
  scene.add(fluff);
  let bit = 0;
  function burst(at, colors, n = 16) {
    for (let i = 0; i < n; i++) {
      const b = bits[bit];
      b.life = rand(0.4, 0.8);
      b.at.copy(at);
      b.v.set(rand(-2, 2), rand(0, 3), rand(-2, 2));
      fluff.setColorAt(bit, tint.set(colors[i % colors.length]));
      bit = (bit + 1) % BITS;
    }
    fluff.instanceColor.needsUpdate = true;
  }
  function drift(dt) {
    bits.forEach((b, i) => {
      b.life = Math.max(0, b.life - dt);
      b.v.y -= dt * 7;
      b.at.addScaledVector(b.v, dt);
      dummy.position.copy(b.at);
      dummy.scale.setScalar(Math.min(1, b.life * 3));
      dummy.updateMatrix();
      fluff.setMatrixAt(i, dummy.matrix);
    });
    fluff.instanceMatrix.needsUpdate = true;
  }

  // ---- looking around ----------------------------------------------------
  const tilt = new THREE.Quaternion(),
    screenTurn = new THREE.Quaternion(),
    goal = new THREE.Quaternion(),
    // A phone reports how it lies on a table. A camera looks out of its back.
    outward = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2),
    Z = new THREE.Vector3(0, 0, 1),
    euler = new THREE.Euler();
  let sensing = false,
    hopping = false,
    hopAt = -9,
    yaw = 0,
    pitch = 0;
  function sense(e) {
    if (e.alpha == null || e.beta == null || e.gamma == null) return;
    const rad = Math.PI / 180,
      angle = screen.orientation?.angle ?? window.orientation ?? 0;
    euler.set(e.beta * rad, e.alpha * rad, -e.gamma * rad, "YXZ");
    tilt.setFromEuler(euler).multiply(outward).multiply(screenTurn.setFromAxisAngle(Z, -angle * rad));
    if (sensing) return;
    sensing = true;
    camera.quaternion.copy(aim());
  }
  // A quick step, a hop or a duck all jolt the phone.
  function jolt(e) {
    const a = e.acceleration,
      g = e.accelerationIncludingGravity;
    const push = a?.x != null ? Math.hypot(a.x, a.y, a.z) : g?.x != null ? Math.abs(Math.hypot(g.x, g.y, g.z) - 9.81) : null;
    if (push == null) return;
    hopping = true;
    if (push > HOP) hopAt = performance.now();
  }
  const aim = () => (sensing ? goal.copy(tilt) : goal.setFromEuler(euler.set(pitch, yaw, 0, "YXZ")));

  // ---- the game ----------------------------------------------------------
  // A vacuum prowls round you, stops to rev, then charges. Dodge it and it
  // shoots past to the other side of the room. Miss and it costs a life.
  const pack = [],
    ahead = new THREE.Vector3(),
    spot = new THREE.Vector3();
  let count = 0,
    score = 0,
    lives = 3,
    calm = 0,
    danger = false,
    warned = false;
  const middle = (e) => spot.copy(e.g.position).setY(FLOOR + e.r * 0.6);

  function float(text, small) {
    const el = document.createElement("div");
    el.className = "float" + (small ? " small" : "");
    el.textContent = text;
    el.onanimationend = () => el.remove();
    $("hud").append(el);
  }
  function join(kind) {
    const e = kind === "king" ? king(scene) : { g: new THREE.Group().add(casts[kind].clone()) },
      under = shade.clone();
    if (kind === "king") under.scale.setScalar(2.6);
    e.g.add(under);
    scene.add(e.g);
    Object.assign(e, { kind, t: 0, age: 0, do: "prowl", d: 4.4, r: (kind === "king" ? 2.9 : 1.2) * SIZE, dir: Math.random() < 0.5 ? 1 : -1 });
    e.pace = { robot: 1, gold: 1.25, king: 0.85 }[kind];
    // Newcomers roll in where you are looking.
    e.a = Math.atan2(ahead.x, -ahead.z) - e.dir * 0.4;
    e.wait = pack.length ? 2.5 : 3;
    pack.push(e);
    sfx.whirr();
    if (kind === "king") {
      sfx.alert();
      float("THE VACUUM KING!");
    } else if (pack.length > 1) float("ANOTHER ONE!");
  }
  const turnTo = (e, what, wait = 0) => Object.assign(e, { do: what, t: 0, wait });
  const rest = () => Math.random() * 1.3 + Math.max(0.6, 1.5 - score * 0.04);
  function dodge(e) {
    const fives = Math.floor(score / 5);
    score += e.kind === "robot" ? 1 : 2;
    // Curve round the player and stop on the far side.
    const side = Math.random() < 0.5 ? 1 : -1,
      far = e.a + Math.PI + side * 0.3;
    e.path = new THREE.QuadraticBezierCurve3(
      e.g.position.clone(),
      new THREE.Vector3(Math.cos(e.a) * side * (e.r + 1.2), FLOOR, Math.sin(e.a) * side * (e.r + 1.2)),
      new THREE.Vector3(Math.sin(far) * 4.4, FLOOR, -Math.cos(far) * 4.4),
    );
    e.a = far;
    turnTo(e, "pass");
    hopAt = -9;
    const cheers = ["DODGED!", "TOO SLOW!", "NINJA CAT!", "MISSED ME!", "SO CLOSE!"];
    float(cheers[Math.floor(Math.random() * cheers.length)]);
    sfx.dash();
    // A spoken cheer every five.
    if (Math.floor(score / 5) > fives) sfx.say(["huss", "aura", "cook", "w", "cinema"][fives % 5]);
    sfx.pop(Math.min(6, score % 7));
    navigator.vibrate?.(30);
    if (score >= 4 && pack.length < 2) join("robot");
    else if (score >= 9 && pack.length < 3) join("gold");
    else if (score >= 16 && pack.length < 4) join("king");
  }
  function grab(e) {
    // The first one is practice.
    const free = !warned && score === 0;
    warned = true;
    if (!free) lives--;
    calm = 1.6;
    burst(new THREE.Vector3(0, -0.2, 0).addScaledVector(ahead, 1), ["#cfcae0", "#b9b3cf", "#ffffff"], 50);
    $("hit").replaceWith($("hit").cloneNode());
    $("hit").hidden = false;
    navigator.vibrate?.(300);
    sfx.boom();
    sfx.sad();
    float(free ? "THAT ONE'S FREE!" : "GOT YOU!");
    turnTo(e, "back");
  }
  function hunt(dt) {
    calm -= dt;
    danger = false;
    let busy = pack.some((e) => e.do === "rev" || e.do === "charge");
    for (const e of pack) {
      e.t += dt;
      e.age += dt;
      const near = e.r + 0.35;
      let face = -e.a;
      if (e.do === "prowl") {
        e.a += (e.dir * (0.45 + score * 0.012) * e.pace * dt * 4.4) / e.d;
        e.d += (4.4 - e.d) * Math.min(1, dt * 2);
        face += e.dir * 1.2;
        // Only ever one at a time, and never straight after being caught.
        if (e.t > e.wait && !busy && calm <= 0) {
          busy = true;
          turnTo(e, "rev", Math.max(0.55, 1.1 - score * 0.03));
          sfx.alert();
        }
      } else if (e.do === "rev") {
        face += Math.sin(e.t * 45) * 0.09;
        if (e.t > e.wait) turnTo(e, "charge");
      } else if (e.do === "charge") {
        const speed = Math.min(4.4, 2.5 + score * 0.08) * e.pace;
        e.d -= speed * dt;
        const notice = Math.max(0.62, 1.1 - score * 0.025);
        if ((e.d - near) / speed < notice) {
          danger = true;
          if (performance.now() - hopAt < 160) dodge(e);
          else if (e.d <= near) grab(e);
        }
      } else if (e.do === "back") {
        e.d = near + (4.4 - near) * Math.min(1, e.t / 1.2);
        face += e.t * 9;
        if (e.t > 1.2) turnTo(e, "prowl", rest());
      }
      if (e.do === "pass") {
        const k = Math.min(1, e.t / 0.9),
          way = e.path.getTangent(k);
        e.path.getPoint(k, e.g.position);
        face = Math.atan2(way.x, way.z);
        if (k === 1) {
          e.d = 4.4;
          turnTo(e, "prowl", rest());
        }
      } else e.g.position.set(Math.sin(e.a) * e.d, FLOOR, -Math.cos(e.a) * e.d);
      // Turn the short way round.
      const swing = Math.atan2(Math.sin(face - e.g.rotation.y), Math.cos(face - e.g.rotation.y));
      e.g.rotation.y += swing * Math.min(1, dt * 14);
      e.g.scale.setScalar(SIZE * Math.min(1, 0.01 + e.age * 2.5));
      if (e.hose) Vacs.wave(e, e.age);
    }
  }
  // The one to worry about: whoever is attacking, otherwise the closest.
  const worst = () => pack.find((e) => e.do === "rev" || e.do === "charge") || pack.reduce((a, b) => (!a || b.d < a.d ? b : a), null);

  // A motor you can hear coming, from the side it is on.
  let motor;
  function hum(e) {
    if (!motor) {
      const osc = audio.createOscillator(),
        soft = audio.createBiquadFilter(),
        gain = audio.createGain(),
        pan = audio.createStereoPanner?.() ?? audio.createGain();
      osc.type = "sawtooth";
      soft.frequency.value = 700;
      gain.gain.value = 0;
      osc.connect(soft).connect(gain).connect(pan).connect(audio.destination);
      osc.start();
      motor = { osc, gain, pan };
    }
    const now = audio.currentTime,
      loud = e?.do === "charge" ? 1 : e?.do === "rev" ? 0.7 : 0.25;
    motor.gain.gain.setTargetAtTime(e ? 0.13 * loud : 0, now, 0.05);
    if (!e) return;
    motor.osc.frequency.setTargetAtTime(70 + loud * 130, now, 0.08);
    const p = middle(e).applyQuaternion(goal.copy(camera.quaternion).invert());
    motor.pan.pan?.setTargetAtTime(Math.max(-0.9, Math.min(0.9, p.x / 2.5)), now, 0.05);
  }
  function paint() {
    $("points").textContent = "💨 " + score;
    $("lives").textContent = "❤️".repeat(lives) + "🤍".repeat(3 - lives);
    $("dodge").hidden = !danger;
    const e = worst();
    let hide = !e;
    if (e) {
      const p = middle(e).project(camera);
      hide = p.z < 1 && Math.abs(p.x) < 0.95 && Math.abs(p.y) < 0.95;
      const q = middle(e).applyQuaternion(goal.copy(camera.quaternion).invert());
      $("seek").style.transform = `rotate(${Math.atan2(q.x, q.y)}rad)`;
      $("seek").classList.toggle("hot", e.do === "rev" || e.do === "charge");
    }
    $("seek").hidden = hide || danger;
    hum(count > 0 ? null : e);
  }

  let clock = 0,
    raf = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - clock) / 1000);
    clock = now;
    camera.quaternion.slerp(aim(), 1 - Math.exp(-dt * 30));
    camera.updateMatrixWorld();
    camera.getWorldDirection(ahead);
    if (count > 0) {
      const was = Math.ceil(count);
      count -= dt;
      if (count <= 0) {
        float("GO!");
        sfx.go();
        join("robot");
      } else if (Math.ceil(count) < was) say321();
    } else hunt(dt);
    drift(dt);
    paint();
    renderer.render(scene, camera);
    if (lives <= 0) finish();
  }
  function say321() {
    float(Math.ceil(count));
    sfx.count();
  }
  function run(on) {
    cancelAnimationFrame(raf);
    clock = performance.now();
    phase = on ? "play" : "paused";
    sfx.level();
    if (!on) hum(null);
    if (on) raf = requestAnimationFrame(frame);
  }
  function begin() {
    for (const e of pack.splice(0)) scene.remove(e.g);
    score = calm = yaw = pitch = 0;
    lives = 3;
    warned = false;
    count = 3;
    $("card").hidden = true;
    $("hud").hidden = false;
    $("hit").hidden = $("dodge").hidden = $("seek").hidden = true;
    // Phones and computers without motion sensors still get to play.
    $("how").textContent = hopping ? "Jump or step aside" : "Tap the screen";
    sfx.music("course7");
    say321();
    if (!sensing) float("Drag to look around", true);
    run(true);
  }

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
    $("hud").hidden = true;
    $("card").hidden = false;
  }
  const home = () => location.assign("/");
  async function start(e) {
    e.currentTarget.disabled = true;
    audio ??= new AudioContext();
    audio.resume();
    // iPhones only ask about motion straight after a tap, so it goes first.
    try {
      await Promise.all([window.DeviceOrientationEvent, window.DeviceMotionEvent].map((k) => k?.requestPermission?.()));
    } catch {}
    addEventListener("deviceorientation", sense);
    addEventListener("devicemotion", jolt);
    const [note] = await Promise.all([light(), new Promise((r) => setTimeout(r, 400))]);
    if (note) return card(`<h1>No camera</h1><p>${note}</p>`, [["Try again", start], ["Play without it", begin], ["All games", home]]);
    begin();
  }
  function finish() {
    run(false);
    dark();
    sfx.music("");
    sfx.whistle();
    let best = 0;
    try {
      best = +localStorage.getItem("bubble-vac-ar") || 0;
      if (score > best) localStorage.setItem("bubble-vac-ar", score);
    } catch {}
    const text = `I scored ${score} in Vacuum Panic AR. A vacuum chased me round my own room. Beat me:`,
      url = location.origin + "/ar";
    card(`<h1>Hoovered up!</h1><strong>${score}</strong><p>${score > best ? "New best!" : "Best: " + best}</p>`, [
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
  }
  async function resume(e) {
    e.currentTarget.disabled = true;
    audio.resume();
    await light();
    $("card").hidden = true;
    $("hud").hidden = false;
    run(true);
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    dark();
    if (phase !== "play") return;
    run(false);
    card("<h1>Paused</h1>", [["Carry on", resume], ["All games", home]]);
  });
  addEventListener("pagehide", dark);

  // Without motion sensors, dragging looks around and a tap is a dodge.
  let held = false;
  view.onpointerdown = (e) => {
    view.setPointerCapture(e.pointerId);
    held = true;
    if (!hopping) hopAt = performance.now();
  };
  view.onpointermove = (e) => {
    if (sensing || !held) return;
    const k = 2.2 / Math.max(innerWidth, innerHeight);
    yaw += e.movementX * k;
    pitch = Math.max(-1.2, Math.min(1.2, pitch + e.movementY * k));
  };
  view.onlostpointercapture = view.onpointercancel = () => (held = false);

  if (!isSecureContext && location.protocol === "http:")
    // The home server has a second, secure address for cameras and motion.
    card("<h1>Vacuum Panic AR</h1><p>The camera needs a secure page. Your phone will warn you about this computer's certificate. Choose to visit anyway.</p>", [
      ["Continue", () => location.assign(`https://${location.hostname}:${Number(location.port || 80) + 1}/ar`)],
      ["All games", home],
    ]);
  else
    card(
      "<h1>Vacuum Panic AR</h1><p>A vacuum is loose in your room and it wants <b>you</b>. Turn to keep an eye on it. When it charges, <b>jump or step aside!</b></p>",
      [["Start", start], ["All games", home]],
    );
  if (isSecureContext) $("card").firstElementChild.insertAdjacentHTML("beforeend", "<small>Needs your camera and motion. The picture never leaves your phone. Clear some space first and hold on tight.</small>");
})();
