// The party stage: one 3D scene, one drawing layer above it and one loop.
// Games describe what happens. Everything here is shared look and sound.
const Stage = (() => {
  const H = 900;
  let renderer,
    canvas,
    over,
    pen,
    set = null,
    raf = 0,
    clock = 0,
    tick = null,
    W = 1600,
    quality = 1,
    slow = 0,
    big = 1;
  const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  function mount() {
    canvas = $("stage");
    over = $("overlay");
    pen = over.getContext("2d");
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    try {
      // Clear any poisoned quality setting saved by the old 30fps hub throttle.
      localStorage.removeItem("bubble-quality");
      const last = Number(localStorage.getItem("bubble-quality-v2"));
      if (last >= 0.75 && last < 1) quality = Math.min(1, last + 0.1);
    } catch {}
    addEventListener("resize", resize);
    resize();
  }
  function resize() {
    if (!renderer) return;
    const w = innerWidth,
      h = innerHeight;
    // Keep Retina and 4K displays tack-sharp while bounding extreme GPU load.
    const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(6.0e6 / (w * h)));
    renderer.setPixelRatio(ratio * quality);
    renderer.setSize(w, h, false);
    // Names, scores and HUD overlays always render at full crispness.
    over.width = Math.round(w * ratio);
    over.height = Math.round(h * ratio);
    W = (H * w) / h;
    big = Math.max(1, Math.min(1.8, 520 / h));
    if (set) {
      set.W = W;
      set.camera.aspect = w / h;
      // Games are staged for a widescreen TV. Squarer screens see more height
      // instead of losing players off the sides.
      const squeeze = set.fitted ? 1 : Math.max(1, 1.7 / (w / h));
      set.camera.fov = (Math.atan(Math.tan((set.fov * Math.PI) / 360) * squeeze) * 360) / Math.PI;
      set.camera.updateProjectionMatrix();
      set.onresize?.();
    }
  }
  // ---- scene -------------------------------------------------------------
  function open(o = {}) {
    if (!renderer) mount();
    close();
    const kit = Clay.kit();
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(o.fov || 40, innerWidth / innerHeight, 0.1, 400);
    scene.background = new THREE.Color(o.sky || "#8fd3ff");
    if (o.fog) scene.fog = new THREE.Fog(o.sky, o.fog[0], o.fog[1]);
    const hemi = new THREE.HemisphereLight(o.top || "#ffffff", o.ground || "#cbb6ff", o.fill ?? 1.7);
    const sun = new THREE.DirectionalLight(o.sunColor || "#fff1d6", o.sun ?? 2.4);
    const reach = o.reach || 16;
    sun.position.set(...(o.sunAt || [-8, 18, 10]));
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 70 });
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 3.5;
    // Soft cool-warm rim light separates characters cleanly from backgrounds.
    const rim = new THREE.DirectionalLight("#c8e8ff", o.rim ?? 0.48);
    rim.position.set(10, 11, -14);
    scene.add(hemi, sun, sun.target, rim);
    set = {
      ...kit,
      scene,
      camera,
      hemi,
      sun,
      W,
      H,
      time: 0,
      fov: o.fov || 40,
      fitted: o.fitted === true,
      eye: new THREE.Vector3(0, 10, 14),
      look: new THREE.Vector3(),
      shakes: 0,
      labels: [],
      ticks: [],
    };
    Object.assign(set, {
      critter(p, scale = 1) {
        const rig = Critter.build(kit, scene, p);
        rig.root.scale.multiplyScalar(scale);
        return rig;
      },
      each: (fn) => set.ticks.push(fn),
      shake: (n) => (set.shakes = Math.min(1.2, Math.max(set.shakes, calm() ? n * 0.2 : n))),
      cam(px, py, pz, lx, ly, lz) {
        set.eye.set(px, py, pz);
        set.look.set(lx, ly, lz);
        camera.position.copy(set.eye);
        camera.lookAt(set.look);
      },
      glide(px, py, pz, lx, ly, lz, f) {
        const k = 1 - Math.exp(-f);
        set.eye.lerp(new THREE.Vector3(px, py, pz), k);
        set.look.lerp(new THREE.Vector3(lx, ly, lz), k);
      },
      project(x, y, z) {
        const v = new THREE.Vector3(x, y, z).project(camera);
        return { x: ((v.x + 1) * set.W) / 2, y: ((1 - v.y) * H) / 2, behind: v.z > 1 };
      },
      float(text, x, y, z, color = "#fff", size = 40) {
        set.labels.push({ text, x, y, z, color, size, life: 1 });
      },
      burst,
      snowfall,
      sky,
      ...crumbs(kit, scene),
    });
    resize();
    return set;
  }
  function close() {
    if (!set) return;
    tick = null;
    set.scene.traverse((o) => o.isInstancedMesh && o.dispose());
    set.dispose();
    set.sun.shadow.map?.dispose();
    set = null;
    pen?.clearRect(0, 0, over.width, over.height);
  }
  // Pooled confetti, splashes, snow puffs and sparks.
  function crumbs(kit, scene) {
    const MAX = 420,
      pool = [],
      dummy = new THREE.Object3D(),
      color = new THREE.Color();
    const mesh = new THREE.InstancedMesh(
      kit.geo("ball"),
      kit.keep(new THREE.MeshStandardMaterial({ roughness: 0.6, emissive: "#ffffff", emissiveIntensity: 0.12 })),
      MAX,
    );
    mesh.frustumCulled = false;
    mesh.count = 0;
    mesh.setColorAt(0, color.set("#fff"));
    scene.add(mesh);
    return {
      crumbs: { mesh, pool, MAX },
      moveCrumbs(dt) {
        let n = 0;
        for (let i = pool.length - 1; i >= 0; i--) {
          const q = pool[i];
          q.life -= dt / q.span;
          if (q.life <= 0) {
            pool.splice(i, 1);
            continue;
          }
          q.vy -= q.gravity * dt;
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          q.z += q.vz * dt;
          if (q.y < q.floor && q.vy < 0) {
            q.y = q.floor;
            q.vy *= -0.35;
            q.vx *= 0.6;
            q.vz *= 0.6;
          }
          dummy.position.set(q.x, q.y, q.z);
          dummy.rotation.set(q.spin * q.life * 7, q.spin * q.life * 5, 0);
          const s = q.size * Math.min(1, q.life * 2.6);
          dummy.scale.set(s * q.flat, s, s);
          dummy.updateMatrix();
          mesh.setMatrixAt(n, dummy.matrix);
          mesh.setColorAt(n, color.set(q.color));
          n++;
        }
        mesh.count = n;
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      },
    };
  }
  function burst(x, y, z, { n = 14, color = "#fff", speed = 4, size = 0.18, life = 0.8, gravity = 9, up = 3, floor = -99, flat = 1 } = {}) {
    if (!set) return;
    const list = Array.isArray(color) ? color : [color];
    for (let i = 0; i < n; i++) {
      if (set.crumbs.pool.length >= set.crumbs.MAX) set.crumbs.pool.shift();
      const a = Math.random() * Math.PI * 2,
        v = speed * (0.3 + Math.random() * 0.7),
        e = Math.random();
      set.crumbs.pool.push({
        x,
        y,
        z,
        vx: Math.cos(a) * v * (1 - e * 0.5),
        vz: Math.sin(a) * v * (1 - e * 0.5),
        vy: up * (0.3 + e),
        life: 1,
        span: life * (0.6 + Math.random() * 0.7),
        size: size * (0.5 + Math.random() * 0.8),
        color: list[i % list.length],
        gravity,
        floor,
        flat,
        spin: Math.random() * 2 - 1,
      });
    }
  }
  function snowfall({ n = 500, box = [40, 18, 30], at = [0, 8, 0], size = 0.13, speed = 1.5, color = "#ffffff" } = {}) {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) pos[i * 3 + j] = (Math.random() - 0.5) * box[j];
    const g = set.keep(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const dot = set.sketch(64, 64, (c) => {
      const r = c.createRadialGradient(32, 32, 0, 32, 32, 30);
      r.addColorStop(0, "#fff");
      r.addColorStop(0.5, "#ffffffd0");
      r.addColorStop(1, "#ffffff00");
      c.fillStyle = r;
      c.fillRect(0, 0, 64, 64);
    });
    const map = set.keep(new THREE.CanvasTexture(dot));
    const points = new THREE.Points(
      g,
      set.keep(new THREE.PointsMaterial({ map, size, color, transparent: true, depthWrite: false })),
    );
    points.position.set(...at);
    points.frustumCulled = false;
    set.scene.add(points);
    set.each((dt, t) => {
      for (let i = 0; i < n; i++) {
        pos[i * 3 + 1] -= dt * speed * (0.6 + (i % 7) * 0.12);
        pos[i * 3] += dt * Math.sin(t + i) * 0.35;
        if (pos[i * 3 + 1] < -box[1] / 2) pos[i * 3 + 1] += box[1];
      }
      g.attributes.position.needsUpdate = true;
    });
    return points;
  }
  // A painted dome behind the set. Stars and moon are optional.
  function sky(top, bottom, { stars = 0, moon = null } = {}) {
    const c = set.sketch(1024, 512, (g, w, h) => {
      const grad = g.createLinearGradient(0, 0, 0, h * 0.62);
      grad.addColorStop(0, top);
      grad.addColorStop(1, bottom);
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < stars; i++) {
        g.fillStyle = "rgba(255,255,240," + (0.35 + Math.random() * 0.65) + ")";
        g.beginPath();
        g.arc(Math.random() * w, Math.random() * h * 0.5, 0.6 + Math.random() * 1.3, 0, 7);
        g.fill();
      }
      if (moon) {
        const [x, y, r] = moon;
        const halo = g.createRadialGradient(x, y, r * 0.8, x, y, r * 4);
        halo.addColorStop(0, "#fff6c455");
        halo.addColorStop(1, "#fff6c400");
        g.fillStyle = halo;
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#fff6cf";
        g.beginPath();
        g.arc(x, y, r, 0, 7);
        g.fill();
      }
    });
    const m = set.picture(c, { alpha: false });
    m.side = THREE.BackSide;
    m.fog = false;
    m.depthWrite = false;
    const dome = new THREE.Mesh(set.geo("ball"), m);
    dome.scale.set(-300, 300, 300);
    set.scene.add(dome);
    return dome;
  }
  // ---- loop --------------------------------------------------------------
  function run(fn) {
    tick = fn;
    cancelAnimationFrame(raf);
    clock = performance.now();
    raf = requestAnimationFrame(loop);
  }
  function halt() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  function advance(dt) {
    set.time += dt;
    for (const fn of set.ticks) fn(dt, set.time);
    tick?.(dt, set.time);
    if (!set) return;
    set.moveCrumbs(dt);
  }
  function paint(dt) {
    const c = set.camera;
    c.position.copy(set.eye);
    c.lookAt(set.look);
    const f = set.follow;
    if (f) {
      // On a phone the camera leans in on the one player holding it.
      (f.spot ??= f.at.clone()).lerp(f.at, 1 - Math.exp(-dt * 4));
      const aim = set.look.clone().lerp(f.spot, f.lean ?? 0.6);
      c.position.sub(set.look).multiplyScalar(f.zoom).add(aim);
      c.lookAt(aim);
    }
    if (set.shakes > 0.004) {
      c.position.x += (Math.random() - 0.5) * set.shakes * 0.7;
      c.position.y += (Math.random() - 0.5) * set.shakes * 0.7;
      set.shakes *= Math.exp(-dt * 7);
    }
    c.updateMatrixWorld();
    const list = set.views?.();
    if (list) split(list);
    else renderer.render(set.scene, c);
    pen.setTransform(over.height / H, 0, 0, over.height / H, 0, 0);
    pen.clearRect(0, 0, W, H);
    set.draw?.(pen, W, H);
    for (let i = set.labels.length - 1; i >= 0; i--) {
      const l = set.labels[i];
      l.life -= dt * 1.05;
      if (l.life <= 0) {
        set.labels.splice(i, 1);
        continue;
      }
      const at = l.z == null ? l : set.project(l.x, l.y, l.z);
      if (at.behind) continue;
      const rise = Math.max(0, 1 - l.life);
      pen.globalAlpha = Math.min(1, l.life * 3);
      text(l.text, at.x, at.y - rise * 62, l.size * (1 + (big - 1) * 0.6) * (1 + Math.max(0, 0.22 - rise) * 2.4), l.color);
      pen.globalAlpha = 1;
    }
  }
  // Several cameras on one screen. Shadows are drawn once and shared.
  function split(list) {
    const { x: w, y: h } = renderer.getSize(new THREE.Vector2()),
      shade = renderer.shadowMap;
    renderer.setScissorTest(true);
    renderer.setViewport(0, 0, 1, 1);
    renderer.setScissor(0, 0, 1, 1);
    renderer.render(set.scene, list[0].camera);
    shade.autoUpdate = false;
    for (const v of list) {
      const [x, y, dx, dy] = v.rect,
        box = [x * w, (1 - y - dy) * h, dx * w, dy * h];
      renderer.setViewport(...box);
      renderer.setScissor(...box);
      v.before?.();
      renderer.render(set.scene, v.camera);
      v.after?.();
    }
    shade.autoUpdate = true;
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, w, h);
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (!set) return;
    // After a slow scene change this frame can be older than the clock.
    const real = Math.max(0, now - clock) / 1000;
    clock = now;
    const dt = Math.min(0.05, real);
    advance(dt);
    if (!set) return;
    paint(dt);
    if (document.hidden || real > 0.25) return;
    slow = slow * 0.97 + real * 0.03;
    if (slow > 0.0285 && quality > 0.75 && set.time > 3) {
      quality = Math.max(0.75, +(quality - 0.1).toFixed(2));
      slow = 0.017;
      resize();
      try {
        localStorage.setItem("bubble-quality-v2", quality.toFixed(2));
      } catch {}
    } else if (slow < 0.018 && quality < 1 && set.time > 6) {
      quality = Math.min(1, +(quality + 0.08).toFixed(2));
      slow = 0.0185;
      resize();
      try {
        localStorage.setItem("bubble-quality-v2", quality.toFixed(2));
      } catch {}
    }
  }
  // Outlined lettering used for names, scores and calls.
  function text(t, x, y, size, color = "#fff", align = "center", ink = "#14204a") {
    pen.font = size + "px Title";
    pen.textAlign = align;
    pen.textBaseline = "middle";
    pen.lineJoin = "round";
    pen.lineWidth = size * 0.24;
    pen.strokeStyle = ink;
    pen.strokeText(t, x, y + size * 0.05);
    pen.fillStyle = color;
    pen.fillText(t, x, y);
  }
  // Long lines fold to fit a box and shrink a little if they must.
  function wrap(t, x, y, size, width, color = "#fff", most = 3) {
    let lines;
    for (;;) {
      pen.font = size + "px Title";
      lines = [""];
      for (const word of String(t).split(" ")) {
        const next = (lines.at(-1) + " " + word).trim();
        if (pen.measureText(next).width > width && lines.at(-1)) lines.push(word);
        else lines[lines.length - 1] = next;
      }
      if (size < 18 || (lines.length <= most && lines.every((l) => pen.measureText(l).width <= width))) break;
      size *= 0.92;
    }
    lines.forEach((l, i) => text(l, x, y + (i - (lines.length - 1) / 2) * size * 1.16, size, color));
  }
  function panel(x, y, w, h, fill, r = 28, edge = "", line = 5) {
    pen.beginPath();
    pen.roundRect(x, y, w, h, r);
    pen.fillStyle = fill;
    pen.fill();
    if (!edge) return;
    pen.lineWidth = line;
    pen.strokeStyle = edge;
    pen.stroke();
  }
  // On your own phone or laptop one player is you. In front of a TV with
  // friends everybody keeps their own name.
  const mine = (p) => typeof directPlay !== "undefined" && directPlay && p.id === "keys";
  // A big gold YOU with an arrow under it, so nobody has to hunt for themselves.
  function you(x, y, note = "") {
    const s = 32 * big,
      label = "YOU" + (note ? " " + note : "");
    pen.font = s + "px Title";
    const w = pen.measureText(label).width + s;
    y -= s * 0.35;
    pen.beginPath();
    pen.roundRect(x - w / 2, y - s * 0.7, w, s * 1.4, s * 0.7);
    pen.moveTo(x - s * 0.42, y + s * 0.66);
    pen.lineTo(x, y + s * 1.2);
    pen.lineTo(x + s * 0.42, y + s * 0.66);
    pen.closePath();
    pen.lineJoin = "round";
    pen.lineWidth = s * 0.24;
    pen.strokeStyle = "#14204a";
    pen.stroke();
    pen.fillStyle = "#ffdf17";
    pen.fill();
    pen.fillStyle = "#14204a";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText(label, x, y + s * 0.05);
  }
  function tag(p, x, y, z, note = "") {
    const at = set.project(x, y, z);
    if (at.behind) return;
    if (mine(p)) return you(at.x, at.y, note);
    const label = p.name + (note ? " " + note : "");
    // Names grow on small screens so they stay readable.
    pen.font = 21 * big + "px Title";
    const w = pen.measureText(label).width + 24 * big;
    pen.fillStyle = "#101d45d9";
    pen.beginPath();
    pen.roundRect(at.x - w / 2, at.y - 17 * big, w, 32 * big, 16 * big);
    pen.fill();
    pen.strokeStyle = p.color;
    pen.lineWidth = 3;
    pen.stroke();
    pen.fillStyle = "#fff";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText(label, at.x, at.y + 1);
  }
  // ---- sound -------------------------------------------------------------
  const Sound = (() => {
    let noise, bus, tune, tuneGain, tuneName = "", wanted = "", ducked = 1;
    const tapes = new Map();
    const ready = () => typeof audio !== "undefined" && audio && audio.state === "running";
    function out() {
      if (!bus) {
        bus = audio.createDynamicsCompressor();
        bus.threshold.value = -14;
        bus.connect(audio.destination);
      }
      return bus;
    }
    function beep(f, end, len, type = "sine", vol = 0.08, wait = 0) {
      if (!ready() || muted) return;
      const t = audio.currentTime + wait,
        o = audio.createOscillator(),
        g = audio.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(20, end), t + len);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(out());
      o.start(t);
      o.stop(t + len + 0.02);
    }
    function hiss(len, from, to, vol = 0.1, q = 1, wait = 0) {
      if (!ready() || muted) return;
      if (!noise) {
        noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
        const d = noise.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      const t = audio.currentTime + wait,
        s = audio.createBufferSource(),
        f = audio.createBiquadFilter(),
        g = audio.createGain();
      s.buffer = noise;
      s.loop = true;
      f.type = "bandpass";
      f.Q.value = q;
      f.frequency.setValueAtTime(from, t);
      f.frequency.exponentialRampToValueAtTime(to, t + len);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      s.connect(f).connect(g).connect(out());
      s.start(t, Math.random() * 0.5);
      s.stop(t + len);
    }
    const chime = (notes, gap = 0.09, vol = 0.07, type = "triangle") =>
      notes.forEach((f, i) => beep(f, f * 1.003, 0.34, type, vol, i * gap));
    const fx = {
      pop: (n = 0) => (beep(420 + n * 60, 940 + n * 90, 0.09, "sine", 0.11), hiss(0.04, 3200, 5000, 0.05)),
      throw: () => hiss(0.17, 700, 2300, 0.13, 1.4),
      splat: () => (hiss(0.16, 1500, 320, 0.24, 0.8), beep(190, 70, 0.13, "sine", 0.14)),
      jump: () => beep(270, 660, 0.17, "triangle", 0.1),
      land: () => beep(150, 70, 0.08, "sine", 0.1),
      coin: () => chime([988, 1319], 0.07, 0.065, "square"),
      ding: () => chime([880, 1175, 1568], 0.06),
      bonk: () => (beep(230, 80, 0.16, "square", 0.07), hiss(0.06, 900, 400, 0.12)),
      dash: () => hiss(0.26, 420, 3100, 0.16, 0.9),
      splash: () => (hiss(0.5, 2600, 420, 0.24, 0.5), beep(320, 90, 0.26, "sine", 0.1)),
      boom: () => (hiss(0.5, 420, 60, 0.42, 0.6), beep(120, 32, 0.44, "sine", 0.24)),
      wrong: () => (beep(230, 150, 0.2, "sawtooth", 0.05), beep(170, 110, 0.28, "sawtooth", 0.05, 0.12)),
      tick: () => beep(1250, 1100, 0.045, "square", 0.035),
      count: () => beep(523, 523, 0.2, "triangle", 0.13),
      go: () => chime([784, 1047, 1319], 0.03, 0.1),
      whistle: () => (beep(2100, 2350, 0.12, "square", 0.05), beep(2100, 2500, 0.4, "square", 0.05, 0.16)),
      win: () => chime([523, 659, 784, 1047, 784, 1047, 1319], 0.12, 0.09),
      sad: () => chime([523, 466, 415, 349], 0.2, 0.06),
      place: () => (beep(520, 390, 0.08, "triangle", 0.12), hiss(0.03, 1800, 900, 0.1)),
      snore: () => (hiss(0.9, 180, 420, 0.13, 3), beep(70, 90, 0.8, "sawtooth", 0.02)),
      alert: () => (beep(660, 990, 0.12, "square", 0.08), beep(990, 1320, 0.2, "square", 0.08, 0.1)),
      zap: () => beep(1400, 220, 0.12, "sawtooth", 0.045),
      power: () => chime([523, 784, 1047, 1568], 0.05, 0.08),
      freeze: () => chime([2093, 1760, 1397, 1175], 0.04, 0.05, "sine"),
      blast: (kind) =>
        kind === "duck"
          ? (hiss(0.2, 500, 140, 0.24, 0.7), beep(240, 90, 0.18, "square", 0.05))
          : kind === "straw"
            ? (beep(1700, 260, 0.16, "sine", 0.12), hiss(0.12, 5200, 900, 0.16))
            : kind === "balls"
              ? beep(260 + Math.random() * 120, 720, 0.11, "sine", 0.1)
          : kind === "soaker"
            ? hiss(0.2, 2600, 500, 0.22, 0.6)
            : (beep(980 + Math.random() * 160, 360, 0.07, "triangle", 0.05), hiss(0.035, 4200, 2400, 0.05)),
      quack: () => (beep(620, 380, 0.11, "sawtooth", 0.06), beep(560, 320, 0.15, "sawtooth", 0.06, 0.13)),
      whirr: () => beep(120, 210, 0.5, "sawtooth", 0.035),
    };
    function level() {
      if (!tuneGain) return;
      const paused = typeof phase !== "undefined" && phase === "paused";
      tuneGain.gain.setTargetAtTime(muted || paused ? 0 : 0.27 * ducked, audio.currentTime, 0.08);
    }
    // A short spoken line. One that loads too late to make sense stays quiet.
    const voices = new Map();
    function say(name, vol = 0.9, rate = 1) {
      if (!ready() || muted) return false;
      const asked = audio.currentTime;
      if (!voices.has(name))
        voices.set(
          name,
          fetch("/say-" + name + ".mp3")
            .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(Error("No voice"))))
            .then((d) => audio.decodeAudioData(d)),
        );
      voices.get(name).then(
        (buffer) => {
          if (muted || audio.currentTime - asked > 0.8) return;
          const s = audio.createBufferSource(),
            g = audio.createGain();
          s.buffer = buffer;
          s.playbackRate.value = rate;
          g.gain.value = vol;
          s.connect(g).connect(out());
          s.start();
        },
        () => voices.delete(name),
      );
      return true;
    }
    // Only a few decoded songs stay in memory for a long night.
    function music(name, rate = 1) {
      wanted = name;
      if (typeof audio === "undefined" || !audio) return;
      if (tuneName === name && tune) {
        tune.playbackRate.setTargetAtTime(rate, audio.currentTime, 0.2);
        return level();
      }
      if (tune) {
        tuneGain.gain.setTargetAtTime(0, audio.currentTime, 0.12);
        tune.stop(audio.currentTime + 0.6);
      }
      tune = tuneGain = null;
      tuneName = name;
      if (!name) return;
      if (!tapes.has(name)) {
        if (tapes.size >= 3) tapes.delete(tapes.keys().next().value);
        tapes.set(
          name,
          fetch("/" + name + ".mp3")
            .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(Error("No music"))))
            .then((d) => audio.decodeAudioData(d)),
        );
      }
      tapes.get(name).then(
        (buffer) => {
          if (tuneName !== name || tune) return;
          tune = audio.createBufferSource();
          tune.buffer = buffer;
          tune.loop = true;
          tune.playbackRate.value = rate;
          tuneGain = audio.createGain();
          tuneGain.gain.value = 0;
          tune.connect(tuneGain).connect(audio.destination);
          tune.start();
          level();
        },
        () => tapes.delete(name),
      );
    }
    return {
      ...fx,
      say,
      music,
      level,
      duck: (n) => ((ducked = n), level()),
      wake: () => wanted && music(wanted),
      stop: () => music(""),
      playing: () => tuneName,
    };
  })();
  return {
    H,
    mount,
    open,
    close,
    run,
    halt,
    resize,
    text,
    wrap,
    panel,
    tag,
    you,
    mine,
    burst,
    sfx: Sound,
    calm,
    get W() {
      return W;
    },
    get pen() {
      return pen;
    },
    get set() {
      return set;
    },
    get mounted() {
      return !!renderer;
    },
    // Tests and the trailer camera step the same clock by hand.
    step(dt) {
      advance(dt);
      if (set) paint(dt);
    },
  };
})();
