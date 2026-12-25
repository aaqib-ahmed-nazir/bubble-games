// Bubble's living room. Players wander about here between games.
const Den = (() => {
  let rigs, yarn, S, bubble, room;
  const LEFT = -6.4,
    RIGHT = 11,
    BACK = -3.4,
    FRONT = 3.4;
  const solids = [
    { x: 8.9, z: -4.2, r: 2.5 },
    { x: 0.6, z: -4.9, r: 2.8 },
  ];
  function dressRoom(set, kind) {
    const { scene } = set,
      g = set.group(scene);
    const walls = { xmas: "#a83c55", spooky: "#4a3b78", party: "#2f7fd0", cosy: "#2f9c95" }[kind];
    const base = set.group(g);
    // Floorboards and walls
    for (let i = 0; i < 17; i++) set.slab(base, i % 2 ? "#d99a5f" : "#e2a76c", 0, -0.12, -7 + i * 1.02, 44, 0.24, 1, 0.03);
    set.fuse(base, true);
    const paper = set.sketch(512, 512, (c) => {
      c.fillStyle = walls;
      c.fillRect(0, 0, 512, 512);
      c.fillStyle = "#ffffff12";
      for (let i = 0; i < 512; i += 128) c.fillRect(i, 0, 64, 512);
      c.fillStyle = "#ffffff26";
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 4; x++) {
          const px = x * 128 + 96,
            py = y * 128 + (x % 2 ? 96 : 32);
          c.beginPath();
          c.ellipse(px, py + 5, 9, 7, 0, 0, 7);
          for (const [dx, dy] of [[-10, -4], [-4, -10], [4, -10], [10, -4]]) {
            c.moveTo(px + dx + 4, py + dy);
            c.arc(px + dx, py + dy, 3.6, 0, 7);
          }
          c.fill();
        }
    });
    const wall = set.picture(paper, { alpha: false, lit: true });
    wall.map.wrapS = wall.map.wrapT = THREE.RepeatWrapping;
    wall.map.repeat.set(9, 3);
    const back = set.shape(g, "plane", wall, 0, 6, -7.5, 44, 15, 1);
    back.castShadow = false;
    const trim = set.group(g);
    set.slab(trim, "#fff3df", 0, 0.4, -7.3, 44, 1, 0.3, 0.1);
    set.fuse(trim);
    // Rug
    const rug = set.group(g, 2.4, 0, 0.9);
    set.shape(rug, "disc", "#ffffff", 0, 0.02, 0, 12.6, 0.05, 6.8);
    set.shape(rug, "disc", "#e8455c", 0, 0.035, 0, 12, 0.05, 6.4);
    set.shape(rug, "disc", "#ffd98a", 0, 0.05, 0, 9.6, 0.05, 5);
    set.shape(rug, "disc", "#e8455c", 0, 0.065, 0, 9, 0.05, 4.6);
    set.shape(rug, "ball", "#ffd98a", 0, 0.09, 0.5, 2.6, 0.04, 1.5);
    for (const [x, z] of [[-1.4, -0.4], [-0.5, -0.9], [0.5, -0.9], [1.4, -0.4]]) set.shape(rug, "ball", "#ffd98a", x, 0.09, z, 0.75, 0.04, 0.7);
    rug.traverse((m) => (m.castShadow = false));
    Props.fireplace(set, g, 0.6, -6.3);
    Props.windowPane(set, g, -6.6, 5.3, -7.35);
    Props.shelf(set, g, 6, 6.6, -6.9, 4.4);
    Props.shelf(set, g, 6, 4.4, -6.9, 4.4);
    Props.catTree(set, g, 14, -4.2);
    const couch = Props.sofa(set, g, -7.4, -4.6, 0.3, kind === "xmas" ? "#2f7f63" : "#3f7fe0");
    couch.scale.setScalar(1.05);
    const portrait = set.group(g, 0.6, 7, -5.55);
    set.slab(portrait, "#ffc21c", 0, 0, 0, 3, 3, 0.24, 0.12);
    set.shape(portrait, "plane", set.picture(set.sketch(256, 256, (c) => {
      c.fillStyle = "#48ceff";
      c.fillRect(0, 0, 256, 256);
      c.drawImage(Critter.photo(0, [13, 0, 6, 0], { size: 256, yaw: 0.25 }), 0, 4);
    }), { alpha: false }), 0, 0, 0.14, 2.6, 2.6, 1);
    if (kind === "xmas") {
      Props.tree(set, g, 9.2, -4.6, 1.12);
      [[7.2, -2.5, 1.3, 1, 1.2, 0, 0.3], [8.4, -1.9, 1, 0.8, 1, 3, -0.4], [10.9, -2.3, 1.5, 1.2, 1.3, 2, 0.2], [11.9, -3.4, 1, 1.5, 1, 4, 0.5], [7.4, -2.4, 0.7, 0.6, 0.7, 5, 1]].forEach(
        ([x, z, w, h, d, c, r], i) => Props.gift(set, g, x, i === 4 ? 1.05 : 0, z, w, h, d, Props.wraps[c], "#fff6d8", r),
      );
      Critter.tint.slice(0, 4).forEach((c, i) => Props.stocking(set, g, -1.3 + i * 1.27, 3.5, -5.1, c));
      Props.lights(set, g, [-13, 9.4, -7.1], [0.6, 9.4, -7.1], 20, 1.1);
      Props.lights(set, g, [0.6, 9.4, -7.1], [14, 9.4, -7.1], 20, 1.1);
    } else if (kind === "spooky") {
      Props.pumpkin(set, g, 7.3, -3, 1.4);
      Props.pumpkin(set, g, 9.4, -4.3, 2);
      Props.pumpkin(set, g, 11, -2.8, 1.1);
      Props.pumpkin(set, g, -1.2, -4.7, 0.8);
      Props.bunting(set, g, [-13, 9.4, -7], [14, 9.4, -7], 26, 1.4, ["#ff8a1f", "#27233d", "#8a5cff"]);
    } else if (kind === "party") {
      [[7.8, -4.4], [9, -4.9], [10.2, -4.3], [8.6, -3.6], [11, -5]].forEach(([x, z], i) => Props.balloon(set, g, x, 4.6 + (i % 3) * 0.9, z, Props.wraps[i]));
      Props.gift(set, g, 9.2, 0, -4, 2, 1.7, 1.8, Props.wraps[4]);
      Props.bunting(set, g, [-13, 9.4, -7], [14, 9.4, -7], 26, 1.4);
    } else {
      const plant = set.group(g, 9.2, 0, -4.8);
      set.shape(plant, "cup", "#ff8a5c", 0, 0.8, 0, 2, 1.6, 2);
      for (let i = 0; i < 9; i++) {
        const t = i * 0.7;
        set.shape(plant, "ball", i % 2 ? "#3aa85a" : "#57c96f", Math.cos(t) * 0.9, 2.7 + (i % 3) * 0.7, Math.sin(t) * 0.7, 0.8, 2.7, 0.36, 0, t, -Math.cos(t) * 0.5);
      }
      Props.lamp(set, g, 12, -5.4);
    }
    return g;
  }
  function open(kind) {
    S = Stage.open({
      sky: "#2c2350",
      fov: 30,
      reach: 15,
      sunAt: [-5, 15, 13],
      sun: 2.05,
      fill: 1.55,
      top: "#fff4e6",
      ground: "#d59a86",
    });
    room = dressRoom(S, kind);
    S.cam(2.6, 7.6, 27, 2.6, 1.55, 0);
    rigs = new Map();
    yarn = { x: 5, y: 0.6, z: 2.4, vx: 0, vz: 0, vy: 0, spin: new THREE.Quaternion() };
    yarn.mesh = S.group(S.scene, yarn.x, yarn.y, yarn.z);
    S.shape(yarn.mesh, "ball", "#ff4786", 0, 0, 0, 1.2);
    for (let i = 0; i < 5; i++) S.shape(yarn.mesh, "ring", i % 2 ? "#ff8db4" : "#e02b6d", 0, 0, 0, 1.33, 1.33, 0.9, i * 0.7, i * 1.1, 0);
    S.fuse(yarn.mesh);
    bubble = null;
    return S;
  }
  const seats = [[2.4, 2.4], [-0.6, 2.8], [5.2, 3], [-3, 2.2], [7.4, 1.4], [0.8, 0.4], [4, 0.2], [-1.6, 0.6]];
  function sync(list) {
    // Bubble keeps the room company whenever nobody has picked him.
    const cast = [...list];
    if (!list.some((p) => p.slot === 0)) cast.push(bubble ??= { id: "bubble", name: "Bubble", slot: 0, look: [Props.season() === "xmas" ? 1 : 0, 0, 0, 0], npc: true, pad: { x: 0, y: 0 }, color: Critter.tint[0] });
    for (const [id, c] of rigs)
      if (!cast.some((p) => p.id === id && p.slot === c.p.slot && p.look.join() === c.key)) {
        S.scene.remove(c.rig.root);
        rigs.delete(id);
        c.gone = true;
        if (cast.some((p) => p.id === id)) c.again = true;
        S.burst(c.x, 1.2, c.z, { n: 12, color: ["#fff", c.p.color] });
        const p = cast.find((p) => p.id === id);
        if (p) place(p, c.x, c.z);
      }
    for (const p of cast) {
      const c = rigs.get(p.id);
      if (c) c.p = p;
      else {
        const [x, z] = p.npc ? [3.6, -0.8] : seats[rigs.size % 8];
        place(p, x, z, true);
      }
    }
  }
  function place(p, x, z, drop) {
    const rig = S.critter(p, 1.12);
    rigs.set(p.id, { p, rig, x, z, y: drop ? 9 : 0, vy: 0, wait: 1, key: p.look.join(), hello: 2.2 });
  }
  // Nobody here yet? Every other cat is out partying, so Bubble trains.
  const BOUNCE = 0.86;
  let talk = "",
    told = false;
  function train(c, all, dt, t) {
    if (all.length > 1) {
      if (c.alone > 5) {
        c.came = 2.4;
        talk = "You came!";
        Stage.sfx.say("came");
      } else if (c.came > 0) c.came -= dt;
      else talk = "";
      c.alone = 0;
      return false;
    }
    const was = c.alone || 0,
      at = (c.alone = (was + dt) % 44) - 5;
    talk = at < 0 || at > 26 ? "" : at < 2.7 ? "In this town, every cat's out partying." : at < 4.6 ? "Except me." : "";
    if (at < 0 || at > 26) return false;
    const dx = 2.6 - c.x,
      dz = 2.6 - c.z,
      far = Math.hypot(dx, dz),
      go = Math.min(far, dt * 5);
    if (far > 0.05) {
      c.x += (dx / far) * go;
      c.z += (dz / far) * go;
      c.rig.turn(dx, dz, Math.min(1, dt * 11));
    } else c.rig.turn(0.16, 1, Math.min(1, dt * 6));
    c.y = c.vx = c.vz = 0;
    const beat = at / BOUNCE,
      up = Math.abs(Math.sin(beat * Math.PI));
    yarn.x += (c.x + 1.4 - yarn.x) * Math.min(1, dt * 6);
    yarn.z += (c.z + 0.75 - yarn.z) * Math.min(1, dt * 6);
    yarn.y = 0.6 + up * 1.35;
    yarn.vx = yarn.vy = yarn.vz = 0;
    c.rig.root.position.set(c.x, up * 0.12, c.z);
    c.rig.animate(t, dt, { speed: far > 0.05 ? 5 : 0, happy: false, pose: far > 0.05 ? "idle" : "train", beat });
    const old = was - 5;
    // He says it out loud once. After that the words are enough.
    if (!told && old < 0) Stage.sfx.say("town");
    if (!told && old < 2.7 && at >= 2.7) told = Stage.sfx.say("except");
    if (Math.floor(beat) !== Math.floor(old / BOUNCE)) {
      Stage.sfx.land();
      if (at > 5) {
        S.float("HUSS!", c.x - 0.9 + Math.sin(beat * 2.4) * 0.5, 3.9, c.z, "#fff", 46);
        Stage.sfx.say("huss", 0.4, 0.96 + Math.random() * 0.08);
      }
    }
    return true;
  }
  function speech() {
    const c = talk && [...rigs.values()].find((c) => c.p.npc),
      at = c && S.project(c.x, c.y + c.rig.height * 1.12 + 1.1, c.z);
    if (!at || at.behind) return;
    const pen = Stage.pen;
    pen.font = "34px Title";
    const w = pen.measureText(talk).width + 56;
    pen.fillStyle = "#fff";
    pen.beginPath();
    pen.moveTo(at.x - 16, at.y + 26);
    pen.lineTo(at.x + 16, at.y + 26);
    pen.lineTo(at.x, at.y + 54);
    pen.fill();
    Stage.panel(at.x - w / 2, at.y - 34, w, 66, "#fff", 30);
    pen.fillStyle = "#14204a";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText(talk, at.x, at.y + 1);
  }
  function update(dt, t) {
    const all = [...rigs.values()];
    for (const c of all) {
      const p = c.p,
        pad = p.pad || {};
      let ix = pad.x || 0,
        iz = pad.y || 0;
      if (p.npc && train(c, all, dt, t)) continue;
      if (p.npc) {
        // Bubble chases the yarn, then loses interest.
        c.wait -= dt;
        if (c.wait < 0) {
          c.wait = 2 + Math.random() * 5;
          c.goal = Math.random() < 0.6 ? yarn : { x: LEFT + 3 + Math.random() * 12, z: Math.random() * 4 };
        }
        if (c.goal) {
          const dx = c.goal.x - c.x,
            dz = c.goal.z - c.z,
            d = Math.hypot(dx, dz);
          if (d < 0.9) c.goal = null;
          else {
            ix = (dx / d) * 0.55;
            iz = (dz / d) * 0.55;
          }
        }
      }
      const speed = 6.4;
      c.vx = (c.vx || 0) + (ix * speed - (c.vx || 0)) * Math.min(1, dt * 10);
      c.vz = (c.vz || 0) + (iz * speed - (c.vz || 0)) * Math.min(1, dt * 10);
      c.x = clamp(c.x + c.vx * dt, LEFT, RIGHT);
      c.z = clamp(c.z + c.vz * dt, BACK, FRONT);
      for (const o of solids) {
        const dx = c.x - o.x,
          dz = c.z - o.z,
          d = Math.hypot(dx, dz) || 1;
        if (d < o.r) {
          c.x = o.x + (dx / d) * o.r;
          c.z = o.z + (dz / d) * o.r;
        }
      }
      for (const q of all) {
        if (q === c) continue;
        const dx = c.x - q.x,
          dz = c.z - q.z,
          d = Math.hypot(dx, dz) || 0.01;
        if (d < 1.35 && Math.abs(c.y - q.y) < 1.4) {
          const push = (1.35 - d) / 2;
          c.x += (dx / d) * push;
          c.z += (dz / d) * push;
        }
      }
      if (c.y <= 0 && p.tap?.("a")) {
        c.vy = 9.4;
        Stage.sfx.jump();
        if (Math.random() < 0.34) meow(true);
      }
      const was = c.y;
      c.vy -= 25 * dt;
      c.y = Math.max(0, c.y + c.vy * dt);
      if (c.y === 0) {
        if (was > 0 && c.vy < -7) {
          S.burst(c.x, 0.2, c.z, { n: 7, color: "#fff3df", speed: 2.4, up: 1.4, size: 0.16 });
          Stage.sfx.land();
        }
        c.vy = 0;
      }
      const v = Math.hypot(c.vx, c.vz);
      if (v > 0.5) c.rig.turn(c.vx, c.vz, Math.min(1, dt * 11));
      else c.rig.turn(0, 1, Math.min(1, dt * 3));
      c.hello -= dt;
      c.rig.root.position.set(c.x, c.y, c.z);
      // Stand about for long enough and the dancing starts.
      c.still = v < 0.5 && c.y < 0.05 ? (c.still || 0) + dt : 0;
      const dance = c.still % 9 > 5.5 && Critter.moves[(Math.floor(c.still / 9) + c.p.slot) % Critter.moves.length];
      c.rig.animate(t, dt, { speed: v, happy: true, pose: c.y > 0.05 ? "air" : c.hello > 0 && v < 0.5 ? "wave" : dance || "idle" });
      const dx = yarn.x - c.x,
        dz = yarn.z - c.z,
        d = Math.hypot(dx, dz) || 1;
      if (d < 1.25 && c.y < 1) {
        yarn.vx = (dx / d) * (3 + v * 1.25);
        yarn.vz = (dz / d) * (3 + v * 1.25);
        yarn.vy = 2 + v * 0.55;
        if (v > 2) Stage.sfx.pop();
      }
    }
    yarn.vy -= 16 * dt;
    yarn.x += yarn.vx * dt;
    yarn.z += yarn.vz * dt;
    yarn.y += yarn.vy * dt;
    if (yarn.y < 0.6) {
      yarn.y = 0.6;
      yarn.vy = yarn.vy < -2 ? -yarn.vy * 0.5 : 0;
    }
    if (yarn.x < LEFT - 1 || yarn.x > RIGHT + 1) yarn.vx *= -1;
    if (yarn.z < BACK || yarn.z > FRONT + 0.6) yarn.vz *= -1;
    yarn.x = clamp(yarn.x, LEFT - 1, RIGHT + 1);
    yarn.z = clamp(yarn.z, BACK, FRONT + 0.6);
    for (const o of solids) {
      const dx = yarn.x - o.x,
        dz = yarn.z - o.z,
        d = Math.hypot(dx, dz);
      if (d < o.r) {
        yarn.vx = (dx / d) * 4;
        yarn.vz = (dz / d) * 4;
      }
    }
    const drag = Math.exp(-dt * 0.9);
    yarn.vx *= drag;
    yarn.vz *= drag;
    const roll = new THREE.Quaternion().setFromEuler(new THREE.Euler((yarn.vz * dt) / 0.6, 0, (-yarn.vx * dt) / 0.6));
    yarn.spin.premultiply(roll);
    yarn.mesh.quaternion.copy(yarn.spin);
    yarn.mesh.position.set(yarn.x, yarn.y, yarn.z);
    const sway = Stage.calm() ? 0 : Math.sin(t * 0.22) * 0.5;
    // A phone lobby stands you in the middle, close up.
    if (directPlay) {
      S.eye.set(2.6 + sway, 4.6, 17);
      S.look.set(2.6, 1.9, 0);
    } else S.eye.set(2.6 + sway, 7.6, 27);
  }
  function draw() {
    speech();
    for (const c of rigs.values()) if (!c.p.npc) Stage.tag(c.p, c.x, c.y + c.rig.height * 1.12 + 0.55, c.z, c.p.online === false ? "…" : players.size > 1 && c.p.id === Party.leader() ? "🐺 GL" : "");
  }
  return { open, sync, update, draw, dressRoom };
})();
