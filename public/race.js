// Each local racer owns a fixed viewport. All cameras share one world and simulation.
let renderer, scene, views, decor, resources, geometries, paints, camera;
const T = THREE;
function keep(resource) {
  resources.push(resource);
  return resource;
}
function group(parent) {
  const g = new T.Group();
  parent.add(g);
  return g;
}
function shape(parent, kind, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
  const geo = geometries[kind];
  const material =
    typeof color === "string"
      ? (paints[color] ??= keep(
          new T.MeshStandardMaterial({ color, roughness: 0.65 }),
        ))
      : color;
  const mesh = new T.Mesh(geo, material);
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  mesh.rotation.set(rx, ry, rz);
  parent.add(mesh);
  return mesh;
}
function texture(canvas) {
  const tex = keep(new T.CanvasTexture(canvas));
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}
function sign(text, bg, fg, width = 512, height = 128) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const g = c.getContext("2d");
  g.fillStyle = bg;
  g.fillRect(0, 0, width, height);
  g.strokeStyle = "#ffffff";
  g.lineWidth = height * 0.06;
  g.strokeRect(0, 0, width, height);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = height * 0.74 + "px Title";
  g.fillStyle = fg;
  g.fillText(text, width / 2, height * 0.54, width * 0.92);
  return keep(new T.MeshBasicMaterial({ map: texture(c) }));
}
function place(obj, d, lane, y = 0) {
  const p = surface(d, lane);
  const near = surface(d - 5, lane),
    far = surface(d + 5, lane);
  const slope = Math.atan2(
    far.h - near.h,
    Math.hypot(far.x - near.x, far.y - near.y),
  );
  obj.position.set(p.x, p.h + y, p.y);
  const facing =
    branchAt(d) && lane ? Math.atan2(far.y - near.y, far.x - near.x) : p.a;
  obj.rotation.set(slope, -Math.PI / 2 - facing, p.bank, "YXZ");
}
function batch(parent) {
  // Batch static components by geometry and material for all split-screen passes.
  parent.updateWorldMatrix(true, true);
  const sets = new Map();
  parent.traverse((m) => {
    if (!m.isMesh) return;
    const key = m.geometry.uuid + m.material.uuid;
    if (!sets.has(key)) sets.set(key, []);
    sets.get(key).push(m);
  });
  const inverse = parent.matrixWorld.clone().invert();
  parent.clear();
  for (const list of sets.values()) {
    const m = keep(
      new T.InstancedMesh(list[0].geometry, list[0].material, list.length),
    );
    list.forEach((v, i) =>
      m.setMatrixAt(
        i,
        new T.Matrix4().multiplyMatrices(inverse, v.matrixWorld),
      ),
    );
    parent.add(m);
  }
}
function surroundings(sun, skyLight) {
  decor = group(scene);
  const [, sea, sand, grass] = tracks[course];
  buildRoad();
  if (!spaceTrack() && course < REEF && course !== 0)
    shape(
      scene,
      "plane",
      keep(new T.MeshBasicMaterial({ map: texture(paint(course, false)) })),
      W / 2,
      0,
      H / 2,
      W * ROAD_SCALE * routeScale,
      H * ROAD_SCALE * routeScale,
      1,
      -Math.PI / 2,
    );
  if (!spaceTrack() && course !== DEN)
    shape(
      scene,
      "plane",
      keep(
        new T.MeshBasicMaterial({ color: course === REEF ? "#237b95" : sea }),
      ),
      720,
      -0.4,
      405,
      5000,
      5000,
      1,
      -Math.PI / 2,
    );
  let seed = 20,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  environment = createEnvironment(rand, sun, skyLight);
  if (course < REEF) horizon(rand);
  const arrowL = sign("❮ ❮ ❮", "#142856", "#ffdf23"),
    arrowR = sign("❯ ❯ ❯", "#142856", "#ffdf23");
  for (let i = 0; i < lengthOfLap; i += 60) {
    for (let side of [-1, 1]) {
      if (
        nearPost(i, side) ||
        (course === 1 && inZone(i)) ||
        (course === 3 && i % 180 !== 0) ||
        (course === 5 && inZone(i) && i % 120 !== 0)
      )
        continue;
      const verge = course === REEF ? 142 : 114;
      let point = surface(i, side * verge);
      if (
        road.some(
          (p, j) =>
            j % 12 === 0 && Math.hypot(p.x - point.x, p.y - point.y) < 106,
        )
      )
        continue;
      const plant = group(decor);
      place(plant, i, side * (verge + rand() * 9), -5);
      plant.scale.setScalar(0.72 + rand() * 0.64);
      if (course >= REEF) {
        courseDetail(plant, rand, i, side);
        continue;
      }
      if (course >= 3) {
        courseProp(plant, rand);
        continue;
      }
      shape(plant, "ball", tracks[course][3], 0, 0, 0, 34, 11, 24);
      if (course === 0) {
        if (rand() < 0.6) {
          shape(plant, "tube", "#aa5734", 0, 25, 0, 5, 51, 5, 0, 0, 0.07);
          for (let j = 0; j < 7; j++) {
            const branch = group(plant);
            branch.rotation.y = (j * TAU) / 7;
            shape(
              branch,
              "ball",
              j % 2 ? "#3dbb30" : "#8bd92e",
              10,
              50,
              0,
              37,
              5,
              10,
              0,
              0,
              -0.3,
            );
            shape(branch, "ball", "#9e5126", 4, 46, 0, 5, 6, 5);
          }
        } else {
          shape(plant, "tube", "#fff6dd", 0, 14, 0, 2, 28, 2);
          shape(
            plant,
            "cone",
            (i / 60) % 2 ? "#ff5252" : "#ffc326",
            0,
            28,
            0,
            39,
            13,
            39,
          );
          shape(plant, "tube", "#fff6df", 0, 23, 0, 34, 2, 34);
        }
      } else if (course === 1) {
        for (let j = 0; j < 3; j++) {
          shape(
            plant,
            "cone",
            "#157f7d",
            0,
            17 + j * 13,
            0,
            40 - 8 * j,
            33,
            40 - 8 * j,
          );
          shape(
            plant,
            "cone",
            "#f5ffff",
            0,
            21 + j * 13,
            0,
            36 - 8 * j,
            28,
            36 - 8 * j,
          );
        }
      } else {
        shape(plant, "tube", "#fff5e5", 0, 22, 0, 3, 44, 3);
        shape(
          plant,
          "ball",
          (i / 60) % 2 ? "#ff5279" : "#a75eee",
          0,
          46,
          0,
          33,
          33,
          33,
        );
        shape(plant, "tube", "#fff7c2", 0, 46, 0, 34, 5, 34, 0.3, 0, 0.32);
      }
    }
    const angle = at(i + 27).a - at(i - 25).a;
    if (
      Math.abs(Math.sin(angle)) > 0.16 &&
      !nearPost(i, Math.sin(angle) > 0 ? -1 : 1)
    ) {
      const post = group(decor);
      place(post, i, Math.sin(angle) > 0 ? -102 : 102);
      shape(post, "cube", "#243357", 0, 7, 0, 2, 14, 2);
      shape(
        post,
        "cube",
        Math.sin(angle) > 0 ? arrowR : arrowL,
        0,
        15,
        0,
        24,
        8,
        1,
      );
    }
  }
  const gate = group(decor);
  place(gate, 0, 0);
  for (let s of [-1, 1]) {
    shape(gate, "tube", "#1547ab", s * 101, 38, 0, 6, 76, 6);
    for (let j = 0; j < 9; j++)
      shape(
        gate,
        "tube",
        j % 2 ? "#ffffff" : "#ff4635",
        s * 101,
        4 + j * 8,
        0,
        6.3,
        5,
        6.3,
      );
  }
  shape(
    gate,
    "cube",
    sign("BUBBLE KART", "#102451", "#ffde19"),
    0,
    76,
    0,
    164,
    22,
    5,
  );
  for (const side of [-1, 1])
    shape(gate, "plane", paints.badge, side * 92, 77, 3, 30, 30, 1);
  batch(decor);
}
function kart(p) {
  const kart = group(scene),
    body = group(kart),
    color = colors[p.slot];
  const black = "#191d33",
    white = "#fff9da";
  shape(body, "cube", black, 0, 4, 0, 20, 4, 27);
  shape(body, "wheel", black, 0, 13, -8, 1, 1, 1, -0.45);
  shape(body, "cube", black, 0, 13, -8, 11, 1.4, 1);
  shape(body, "cube", "#ffc41b", 0, 12.5, -8, 3, 3, 2);
  shape(body, "cube", "#232745", 0, 4, -16, 22, 2, 3);
  shape(body, "cube", white, 0, 8, -14, 4, 4, 4, 0, 0, 0.78);
  shape(body, "ball", color, 0, 7, -1, 24, 11, 34);
  shape(body, "cube", color, 0, 8, 9, 20, 7, 9);
  shape(body, "cube", white, 0, 8, 13.6, 7, 5, 0.6);
  for (let s of [-1, 1]) {
    for (let z of [-10, 10]) {
      shape(body, "tube", black, 11 * s, 5, z, 11, 6, 11, 0, 0, Math.PI / 2);
      shape(
        body,
        "tube",
        "#ffbe16",
        14.1 * s,
        5,
        z,
        6,
        0.5,
        6,
        0,
        0,
        Math.PI / 2,
      );
    }
    shape(body, "tube", "#9db0c4", s * 6, 5, 14, 4, 6, 4, Math.PI / 2);
    shape(body, "tube", black, s * 6, 5, 17.1, 3, 0.2, 3, Math.PI / 2);
    shape(body, "cube", black, s * 7, 12, 10, 1.5, 6, 1.5);
    shape(body, "ball", "#fff7cb", s * 8, 9, -12, 5, 4, 5);
  }
  kitArt(body, p, color);
  // Driver with a scarf, racing goggles, ears and a striped tail.
  let fur = [
    "#de924e",
    "#ffdf26",
    "#f69429",
    "#fafafa",
    "#61d443",
    "#fff3e8",
    "#a5aec9",
    "#a86036",
  ][p.slot];
  shape(body, "ball", fur, 0, 13, 0, 14, 17, 13);
  shape(body, "tube", color, 0, 17, 0, 16, 3, 16);
  shape(body, "ball", fur, 0, 23, 0, 19, 17, 17);
  shape(
    body,
    "tube",
    black,
    0,
    p.slot ? 24 : 28,
    0,
    p.slot ? 19.5 : 17,
    2.1,
    p.slot ? 17.5 : 15,
  );
  for (let s of [-1, 1]) {
    if (p.slot !== 1)
      shape(
        body,
        [0, 2].includes(p.slot) ? "cone" : "ball",
        [3, 6].includes(p.slot) ? black : fur,
        s * (p.slot === 0 ? 7.4 : 6),
        p.slot === 0 ? 31 : p.slot === 5 ? 35 : 30,
        0,
        p.slot === 5 ? 6 : 8,
        p.slot === 0 ? 12 : p.slot === 5 ? 17 : 6,
        p.slot === 5 ? 4.6 : 6,
        0,
        0,
        -s * 0.23,
      );
    if (p.slot === 5)
      shape(body, "ball", "#ff8fb8", s * 6, 35, -1.7, 3.2, 12, 2.4, 0, 0, -s * 0.23);
    if (!p.slot) {
      shape(body, "ball", fur, s * 7, 21, 0, 9, 10, 14);
      for (let j = 0; j < 7; j++)
        shape(
          body,
          "ball",
          j % 2 ? "#eeae6e" : fur,
          s * (8.5 + Math.sin(j) * 1.3),
          18 + j * 1.25,
          Math.sin(j * 3) * 2,
          5,
          4,
          9,
        );
      shape(
        body,
        "cone",
        "#ed9e85",
        s * 7.8,
        31,
        -1.5,
        5,
        8,
        4,
        0,
        0,
        -s * 0.23,
      );
      for (let j = 0; j < 3; j++)
        shape(
          body,
          "cube",
          "#fff1d8",
          s * 7,
          20 + j * 0.8,
          -9,
          8,
          0.12,
          0.12,
          0,
          0,
          s * (j - 1) * 0.17,
        );
      shape(body, "ball", "#ffe0ab", s * 3, 21, -8, 7, 5, 4);
      shape(body, "ball", "#914318", s * 4, 25, -7, 5, 5, 4);
      shape(body, "ball", "#181221", s * 4, 25, -8, 4, 4, 3);
      shape(body, "ball", "#ffffff", s * 4 - 1, 26, -9.2, 1, 1, 1);
      shape(body, "ball", black, s * 4, 30, -4, 8.3, 5.4, 5.3);
      shape(body, "ball", "#35d5f3", s * 4, 30, -4.6, 7, 4, 5);
      for (let j = 0; j < 3; j++)
        shape(
          body,
          "ball",
          "#b26936",
          s * (3 + j * 2),
          27 - j * 2,
          5.3,
          2,
          5,
          3,
          0,
          0,
          -s * 0.55,
        );
    } else shape(body, "ball", "#54e0ff", s * 4, 24, -7, 8, 6, 5);
    shape(body, "ball", fur, s * 7, 14, -5, 5, 5, 10, 0.5);
  }
  if (p.slot === 1) shape(body, "ball", "#ff9000", 0, 20, -9, 12, 3, 8);
  if (p.slot === 1)
    shape(body, "cone", "#ff9e00", 0, 31, 0, 4, 6, 4, 0, 0, -0.4);
  if (p.slot === 0) {
    shape(body, "ball", "#ec7b85", 0, 22, -10, 2, 1.5, 1.5);
    shape(body, "ball", "#641e1a", 0, 19, -9, 5, 3, 2);
    shape(body, "ball", "#ff8080", 0, 18.5, -9.8, 3, 1.6, 1);
    shape(
      body,
      "cube",
      sign("BUBBLE", "#142856", "#ffe822"),
      0,
      9.2,
      p.kit ? 18 : 16,
      13,
      4,
      0.5,
    );
  }
  batch(body);
  // Clothes from the dressing room come along for the ride.
  const look = Racer.look(p.look);
  if (look.some(Boolean)) {
    const k = keep(Clay.kit()),
      outfit = group(body);
    Critter.dress(k, outfit, p.slot, look, color);
    k.fuse(outfit);
  }
  if (!p.slot) {
    const tail = (p.tail = group(body));
    tail.position.set(-3, 14, 3);
    shape(tail, "ball", fur, 0, 0, 4, 6, 6, 14);
    shape(tail, "ball", "#a95527", 0, 0, 7.5, 5.6, 5.6, 3);
    shape(tail, "ball", "#ffdfa0", 0, 0.5, 10.3, 5.2, 5.3, 6);
    // A loose end of the scarf flutters as Bubble changes direction.
    const scarf = (p.scarf = group(body));
    scarf.position.set(6, 17.4, 4);
    shape(scarf, "cube", "#ee263b", 0, 0, 6, 4, 0.85, 12);
    shape(scarf, "cube", "#fff1cb", 0, 0.02, 10, 4.1, 0.94, 1.5);
  }
  if (course === REEF) {
    const coords = Array(15 * 3).fill(0);
    const geo = keep(new T.BufferGeometry());
    geo.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
    paints.wake ??= keep(
      new T.PointsMaterial({
        map: glowTexture(true),
        size: 2.8,
        color: "#7efaff",
        opacity: 0.78,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    p.wake = new T.Points(geo, paints.wake);
    p.wake.frustumCulled = false;
    kart.add(p.wake);
  }
  p.body = body;
  p.mesh = kart;
  p.flames = [-6, 6].map((s) =>
    p.kit === 4
      ? shape(kart, "cone", "#38f4ff", s * 2, 12, 22, 5, 14, 5, Math.PI / 2)
      : shape(kart, "cone", "#ffac00", s, 5, 20, 4, 12, 4, Math.PI / 2),
  );
  p.sparks = Array.from({ length: 10 }, (_, i) =>
    shape(
      kart,
      "cube",
      keep(new T.MeshBasicMaterial({ color: i % 2 ? 0x48edff : 0xffea33 })),
      0,
      0,
      0,
      0.8,
      0.8,
      4,
    ),
  );
  p.bubble = shape(
    kart,
    "ball",
    keep(
      new T.MeshBasicMaterial({
        color: "#87faff",
        transparent: true,
        opacity: 0.32,
      }),
    ),
    0,
    14,
    0,
    44,
    45,
    46,
  );
}
function buildRace() {
  if (!renderer)
    renderer = new T.WebGLRenderer({
      canvas: $("world"),
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  resources?.forEach((x) => x.dispose());
  resources = [];
  paints = {};
  geometries = {
    dish: keep(new T.CylinderGeometry(0.42, 0.5, 1, 24)),
    wheel: keep(new T.TorusGeometry(5.5, 0.8, 8, 24)),
    ball: keep(new T.SphereGeometry(0.5, 12, 9)),
    cube: keep(new T.BoxGeometry()),
    tube: keep(new T.CylinderGeometry(0.5, 0.5, 1, 16)),
    cone: keep(new T.ConeGeometry(0.5, 1, 10)),
    plane: keep(new T.PlaneGeometry()),
  };
  scene = new T.Scene();
  camera = new T.PerspectiveCamera(60, 1, 9, 2500);
  scene.background = new T.Color(worlds[course][0]);
  scene.fog = new T.FogExp2(
    worlds[course][1],
    spaceTrack() ? 0.0006 : course === DEN ? 0.00073 : 0.0011,
  );
  const fill = new T.HemisphereLight(0xfffaff, 0xffead9, 1.92);
  if (course === 5) {
    fill.color.set("#baafff");
    fill.groundColor.set("#ffc9b2");
  }
  scene.add(fill);
  const sun = new T.DirectionalLight(0xfff9e2, 2.35);
  if (course === 5) {
    sun.color.set("#ffbd9c");
    sun.intensity = 1.82;
  }
  sun.position.set(320, 580, 250);
  const rim = new T.DirectionalLight(0xcbe8ff, 0.55);
  rim.position.set(-280, 320, -260);
  scene.add(sun, rim);
  bubblePaints();
  surroundings(sun, fill);
  const shadow = keep(
    new T.MeshBasicMaterial({
      color: 0x081632,
      transparent: true,
      opacity: 0.4,
    }),
  );
  for (let p of drivers) {
    kart(p);
    p.shadow = shape(p.mesh, "ball", shadow, 1, 0.65, 1, 34, 0.4, 38);
  }
  buildPace();
  buildParty();
  $("bowl").classList.toggle("royal", !!crown);
  $("bowl").classList.remove("full", "jumping");
  paints.box = sign("?", "#7742ef", "#ffffff", 128, 128);

  for (let o of objects) {
    const g = (o.mesh = group(scene));
    place(g, o.d, o.lane);
    if (o.type === "box") shape(g, "cube", paints.box, 0, 0, 0, 15, 15, 15);
    else if (o.type === "ring") makeHoop(o, g);
    else if (
      ["train", "ball", "fuel", "lantern", "jelly", "bubble", "star"].includes(
        o.type,
      )
    )
      routeToy(o, g);
    else trackToy(o, g);
  }
  $("bowlPortrait").replaceChildren(bubbleIcon(), bubbleIcon(true));
  $("game").classList.toggle("multi", players.size > 1);
  $("raceLabel").textContent =
    mode === "cup"
      ? "🏆 Bubble Cup • " + (cup.rounds.length + 1) + "/3"
      : gameModes[mode].name;
  $("raceLabel").hidden = players.size === 1;
  buildMap();
  views = drivers.filter((p) => !p.bot);
  $("hud").replaceChildren();
  views.forEach((p) => {
    const el = document.createElement("div");
    el.className = "driverHUD";
    el.innerHTML =
      '<div class="pilot"></div><div class="lap"></div><div class="power"></div><div class="speed"></div><div class="callout"></div>';
    el.style.setProperty("--color", colors[p.slot]);
    $("hud").append(el);
    p.hud = el;
    const map = document.createElement("canvas");
    map.width = 360;
    map.height = 200;
    map.className = "map";
    map.setAttribute("aria-label", "Live course map");
    el.append(map);
    partyHud(p, el);
    p.map = map.getContext("2d");
    updateMap(p);
  });
}
// A camera just past the line, looking back at the two karts as the first crosses.
function finishPhoto(pair) {
  const size = 1080,
    line = laps * lengthOfLap,
    shown = drivers.map((p) => p.mesh.visible);
  for (const p of drivers) {
    p.mesh.visible = pair.includes(p) || !p.done;
    place(p.mesh, p.d, p.lane, p.lift || 0);
  }
  const lane = (pair[0].lane + pair[1].lane) / 2,
    apart = Math.abs(pair[0].lane - pair[1].lane),
    eye = surface(line + 78 + apart * 0.55, lane + (lane > 0 ? -26 : 26)),
    at = surface(line - 10, lane);
  renderer.setScissorTest(false);
  renderer.setSize(size, size, false);
  renderer.setViewport(0, 0, size, size);
  camera.up.set(0, 1, 0);
  camera.position.set(eye.x, eye.h + 34, eye.y);
  camera.aspect = 1;
  camera.fov = 48;
  camera.lookAt(at.x, at.h + 13, at.y);
  camera.updateProjectionMatrix();
  for (const o of objects) if (o.mesh) o.mesh.visible = false;
  environment.view();
  renderer.render(scene, camera);
  const shot = document.createElement("canvas");
  shot.width = shot.height = size;
  shot.getContext("2d").drawImage(renderer.domElement, 0, 0);
  drivers.forEach((p, i) => (p.mesh.visible = shown[i]));
  tone(1900, 0.05, 900, "square");
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
    $("world").animate([{ filter: "brightness(2.4)" }, { filter: "none" }], { duration: 320 });
  return shot;
}
function draw() {
  movePace();
  environment.frame(elapsed);
  const canvas = $("world"),
    w = canvas.clientWidth,
    h = canvas.clientHeight;
  const factor = Math.min(devicePixelRatio || 1, 2, 2560 / w, 1440 / h);
  const width = Math.round(w * factor),
    height = Math.round(h * factor);
  if (canvas.width !== width || canvas.height !== height)
    renderer.setSize(width, height, false);
  const cols = Math.ceil(views.length / 2) + (views.length === 2 ? 1 : 0),
    rows = Math.ceil(views.length / cols);
  for (let p of drivers) {
    place(p.mesh, p.d, p.lane, p.lift || 0);
    p.shadow.visible = !p.lift;
    const turbo = p.boost || familyBoost(p);
    p.body.rotation.y = p.spin * 8 - p.side * (p.charge ? 0.0055 : 0.003);
    p.body.rotation.z = p.side * 0.0011;
    p.body.rotation.x = p.airtime
      ? clamp(p.rise * 0.0025, -0.23, 0.23)
      : p.lift > 0
        ? 0.18
        : 0;
    p.body.position.y =
      Math.sin(elapsed * 19) * p.v * 0.001 +
      Math.sin((p.hop / 0.3) * Math.PI) * 4;
    p.body.scale.setScalar(p.giant ? 1.28 : 1);
    if (p.tail) {
      p.tail.rotation.y =
        -0.39 + Math.sin(elapsed * 5.1) * 0.16 + p.side * 0.002;
      p.tail.rotation.x =
        -0.43 - 0.12 * Math.sin(elapsed * 7) - 0.18 * (p.airtime ? 1 : 0);
      p.scarf.rotation.set(
        -0.26 + 0.19 * Math.sin(elapsed * 17),
        0.34 + 0.16 * Math.sin(7 * elapsed) - p.side * 0.003,
        0.32,
      );
    }
    if (p.wake) {
      p.wake.visible = p.v > 8 && p.mesh.position.y < SEA_LEVEL - 12;
      if (p.wake.visible) {
        const v = p.wake.geometry.attributes.position;
        for (let j = 0; j < v.count; j++) {
          const age = (elapsed * 1.81 + j * 0.169) % 1;
          v.setXYZ(
            j,
            (j % 2 ? 1 : -1) * (7 + 6 * age + Math.cos(j * 5 + elapsed * 7)),
            6 + age * age * (10 + j * 0.97),
            14 + age * 31,
          );
        }
        v.needsUpdate = true;
      }
    }
    p.bubble.visible = p.shield > 0 || p.guard > 0;
    moveParty(p);
    p.sparks.forEach((spark, i) => {
      spark.visible = p.charge > 0 || turbo || (i < 4 && p.draft > 0.14);
      if (!spark.visible) return;
      const t = (elapsed * 3 + i * 0.137) % 1,
        s = i % 2 ? 1 : -1;
      spark.position.set(
        s * (10 + Math.sin(i * 5) * t * 6),
        2 + t * ((i % 4) + 1),
        13 + t * 24,
      );
      spark.rotation.x = -t * 0.4;
      spark.rotation.y = s * 0.2;
      spark.scale.z = turbo || p.charge >= SUPER ? 8 : 3;
    });
    for (let f of p.flames) {
      f.visible = turbo || p.charge > 0.5;
      f.scale.y = (p.super || p.charge >= SUPER ? 17 : 9) + Math.sin(elapsed * 45) * 4;
    }
  }
  for (let o of objects) {
    if (!o.mesh) {
      const g = (o.mesh = group(scene));
      place(g, o.d, o.lane);
      if (o.type === "yarn") shape(g, "ball", paints.yarn, 0, 8, 0, 17, 17, 17);
      else {
        shape(g, "cube", "#ba6c31", 0, 6, 0, 18, 12, 15);
        shape(g, "cube", "#734229", 0, 12, 0, 16, 1, 14);
        for (const side of [-1, 1])
          shape(
            g,
            "cube",
            "#eaa552",
            side * 11,
            14,
            0,
            7,
            1,
            15,
            0,
            0,
            side * 0.55,
          );
        shape(g, "plane", paints.badge, 0, 6, 7.6, 10, 10, 1);
      }
    }
    if (o.dish) {
      o.dish.position.y = 7 + Math.sin(elapsed * 5 + o.d) * 1.2;
      o.dish.rotation.y = 0.35 * Math.sin(elapsed * 3 + o.d);
    }
    if (o.bonus) {
      o.bonus.position.y = 32 + Math.sin(elapsed * 4 + o.d) * 2;
      o.bonus.rotation.y = 0.34 * Math.sin(elapsed * 3 + o.d);
    }
    if (o.toy) {
      const age = elapsed - (o.hit ?? -10);
      o.toy.rotation.z =
        0.22 * Math.sin(elapsed * 3 + o.d) +
        Math.exp(-3 * age) * Math.sin(13 * age) * 1.3;
    }
    if (o.plant) {
      o.plant.position.y = 15 + Math.sin(elapsed * 4 + o.d) * 1.6;
      o.plant.rotation.z = 0.18 * Math.sin(elapsed * 4 + o.d);
    }
    if (o.feature) updateRouteToy(o);
    if (o.type === "yarn") place(o.mesh, o.d, o.lane);
    if (o.type === "box") {
      o.mesh.position.y =
        surface(o.d, o.lane).h + 12 + Math.sin(elapsed * 3 + o.d) * 1.5;
      o.mesh.rotation.y = elapsed * 2 + o.d;
      o.mesh.rotation.z = 0.18;
    }
  }
  if (crown) crownDisplay();
  else {
    const full = elapsed >= 0 && bowl.until > elapsed;
    $("bowl").classList.toggle("full", full);
    const servings = full ? bowl.goal : bowl.total % bowl.goal;
    const label = full ? "Zoomies!" : "Feed Bubble";
    const portion = servings + "/" + bowl.goal;
    if ($("bowlLabel").textContent !== label)
      $("bowlLabel").textContent = label;
    if ($("portion").textContent !== portion) {
      $("portion").textContent = portion;
      $("fullness").style.width = (100 * servings) / bowl.goal + "%";
    }
  }
  renderer.setScissorTest(true);
  views.forEach((p, i) => {
    const row = Math.floor(i / cols),
      count = Math.min(cols, views.length - row * cols);
    const vw = width / count,
      vh = height / rows,
      x = (i % cols) * vw,
      y = height - (row + 1) * vh;
    renderer.setViewport(x, y, vw, vh);
    renderer.setScissor(x, y, vw, vh);
    const pos = p.mesh.position;
    const a = surface(p.d - 9, p.lane),
      b = surface(p.d + 33, p.lane);
    const intro = clamp((-elapsed - 1.1) / 1.05, 0, 1);
    const orbit = intro * intro * (3 - 2 * intro);
    const ang =
      Math.atan2(b.y - a.y, b.x - a.x) + p.side * 0.00085 + Math.PI * orbit;
    const dx = Math.cos(ang),
      dz = Math.sin(ang);
    // Keep the kart clear of both thumbs when a solo player rotates their phone.
    const portrait = directPlay ? clamp((0.9 - vw / vh) * 54, 0, 26) : 0;
    const back =
      91 + portrait + (p.boost ? 5 : 0) + (p.giant ? 14 : 0) - orbit * 14;
    const here = surface(p.d, p.lane),
      ahead = surface(p.d + 40, p.lane),
      behind = surface(p.d - 40, p.lane);
    const grade = clamp((ahead.h - behind.h) / 80, -0.32, 0.32) * (1 - orbit);
    const lean = here.bank * 0.65 * (1 - orbit);
    camera.up.set(dz * Math.sin(lean), Math.cos(lean), -dx * Math.sin(lean));
    // The pre-race orbit faces up the approaching hill. Keep the lens above
    // the tarmac on steep starts even in portrait or at the edge of the grid.
    const rise = orbit
      ? Math.max(0, surface(p.d + back, p.lane).h - here.h - 9) * orbit
      : 0;
    const eye = here.h + (p.lift || 0) * 0.68 + 51 - orbit * 24 + rise;
    camera.position.set(
      pos.x - dx * back + camera.up.x * 45,
      eye - back * grade,
      pos.z - dz * back + camera.up.z * 45,
    );
    // A crash rattles the picture for a moment.
    if (p.spin > 0.5 && !matchMedia("(prefers-reduced-motion:reduce)").matches)
      camera.position.y += Math.sin(elapsed * 90) * (p.spin - 0.5) * 9;
    camera.aspect = vw / vh;
    camera.fov = 57 + Math.max(0, 1.35 - camera.aspect) * 16 + p.v * 0.018 + (p.super ? 5 : 0);
    camera.lookAt(
      pos.x + dx * 67 * (1 - orbit),
      here.h + 13 + orbit * 5 + grade * 67 + (p.lift || 0) * 0.58,
      pos.z + dz * 67 * (1 - orbit),
    );
    camera.updateProjectionMatrix();
    environment.view();
    for (let other of drivers) {
      const along =
        (other.mesh.position.x - pos.x) * dx +
        (other.mesh.position.z - pos.z) * dz;
      other.mesh.visible =
        other === p || (!other.done && along > -18 && !intro);
    }
    for (let o of objects) {
      const distance =
        ((((o.d - p.d) % lengthOfLap) + lengthOfLap * 1.5) % lengthOfLap) -
        lengthOfLap * 0.5;
      o.mesh.visible =
        !intro &&
        !(o.taken?.[p.slot] > elapsed) &&
        !(
          !["scratch", "catnip", "train", "ball", "jelly"].includes(o.type) &&
          o.collected?.[p.slot] === Math.floor((p.d + distance) / lengthOfLap)
        ) &&
        !(o.cool > elapsed) &&
        distance > -8 &&
        distance < 530 &&
        p.d + distance >= 0;
    }
    showPace(p);
    renderer.render(scene, camera);
    if (directPlay) TouchPlay.showItem(p);
    const hud = p.hud;
    hud.classList.toggle("boosting", !!(p.boost || familyBoost(p)) && !p.done);
    hud.classList.toggle("chilled", p.slow > 0);
    hud.classList.toggle(
      "lastSeconds",
      isTimed() && elapsed >= dashSeconds - 10,
    );
    hud.style.cssText =
      "--color:" +
      colors[p.slot] +
      ";width:" +
      100 / count +
      "%;height:" +
      100 / rows +
      "%;top:" +
      (100 * row) / rows +
      "%;left:" +
      (100 * (i % cols)) / count +
      "%;font-size:" +
      clamp(Math.min(vw / factor / 38, vh / factor / 21), 11, 30) +
      "px";
    if (elapsed - lastStatus > 0.1 || lastStatus === -1) updateMap(p);
    paintPartyHud(p);
    const event = effects.findLast((e) => e.driver === p);
    const fields = [
      faces[p.slot] +
        " " +
        p.name +
        (mode === "chase" && drivers.length === 1 ? "" : "  •  #" + p.rank),
      mode === "chase"
        ? "🐾 " + paceText(p)
        : isTimed()
          ? "⏱ " + progressText(p)
          : (mode === "cup" && views.length === 1
              ? "🏆 " + (cup.rounds.length + 1) + "/3   "
              : "") +
            "🏁 " +
            clamp(1 + Math.floor(p.d / lengthOfLap), 1, laps) +
            " / " +
            laps +
            "   🐟 " +
            p.treats,
      (elapsed < 0 && !players.get(p.id)?.auto
        ? p.launch
          ? "⚡ Ready!"
          : "Gas on 1 for turbo"
        : itemName(p)) ||
        (p.magnet
          ? "🌿 " + Math.ceil(p.magnet)
          : p.giant
            ? "🦁 " + Math.ceil(p.giant)
            : p.shield
              ? "🫧 " + Math.ceil(p.shield)
              : ""),
      (p.done ? 0 : Math.round(p.v * 0.7)) + " km/h",
      p.done
        ? mode === "chase" && Math.round(p.done * 1000) < bubbleTarget()
          ? "BEAT BUBBLE!"
          : isTimed()
            ? "TIME!"
            : photo?.includes(p)
              ? "PHOTO FINISH!"
              : "FINISH!"
        : elapsed < -3
          ? p.slot === 0
            ? "Bubble"
            : p.name
          : elapsed < 0
            ? Math.min(3, Math.ceil(-elapsed))
            : elapsed < 0.7
              ? p.launch
                ? "PURR-FECT!"
                : "GO!"
              : p.attacker && !p.guard
                ? pawReadout(p) === "DODGE"
                  ? "DODGE!"
                  : p.id === "keys" && !directPlay
                    ? "E TO BLOCK!"
                    : "TAP BLOCK!"
                : p.guard && p.attacker
                  ? "GUARDED!"
                  : (p.bopped || p.pawFlash) && event
                    ? event.text
                    : familyBoost(p)
                      ? views.length === 1
                        ? "ZOOMIES!"
                        : "TEAM ZOOM!"
                      : event?.text ||
                        (!p.v
                          ? "Hold GAS"
                          : p.charge > 0.5
                            ? p.charge >= SUPER
                              ? "SUPER! LET GO!"
                              : "Hold for super…"
                            : ""),
    ];
    fields.forEach((t, k) => {
      if (hud.children[k].textContent !== String(t))
        hud.children[k].textContent = t;
    });
  });
}
// Keep one cached route and overlay the live field in each local viewport.
let mapBase;
function mapPoint(distance, lane = 0) {
  const p = lane ? surface(distance, lane) : at(distance);
  return [
    180 + ((p.x - 720) * 0.15) / routeScale,
    100 + ((p.y - 405) * 0.15) / routeScale,
  ];
}
function buildMap() {
  mapBase = document.createElement("canvas");
  mapBase.width = 360;
  mapBase.height = 200;
  const c = mapBase.getContext("2d");
  c.beginPath();
  for (let d = 0; d < lengthOfLap; d += 8) c.lineTo(...mapPoint(d));
  c.closePath();
  c.lineJoin = "round";
  c.strokeStyle = "#061333";
  c.lineWidth = 24;
  c.stroke();
  c.strokeStyle = "#f7fbff";
  c.lineWidth = 15;
  c.stroke();
  c.strokeStyle = spaceTrack() ? "#ab70fc" : "#90a7d9";
  c.lineWidth = 8;
  c.stroke();
  if (course === REEF) {
    c.beginPath();
    for (let d = 0; d < lengthOfLap; d += 7)
      if (submerged(d) > 0.3) c.lineTo(...mapPoint(d));
    c.strokeStyle = "#0cdbe7";
    c.lineWidth = 13;
    c.stroke();
  }
  // A slim second line connects the diverging roads, in the same colours as the signs.
  for (const fork of activeRoute.forks) {
    for (const side of [-1, 1]) {
      c.beginPath();
      for (let d = fork[0] * lengthOfLap; d <= fork[1] * lengthOfLap; d += 5)
        c.lineTo(...mapPoint(d, side * 43 * forkSize(d, fork)));
      c.lineWidth = 13;
      c.strokeStyle = "#071736";
      c.stroke();
      c.lineWidth = 8;
      c.strokeStyle = side === fork[2] ? "#ffcc32" : "#26e7ec";
      c.stroke();
    }
  }
  c.fillStyle = "#fff";
  for (let j = 1; j <= 7; j++) {
    const d = (lengthOfLap * j) / 8;
    c.save();
    c.translate(...mapPoint(d));
    c.rotate(at(d).a);
    c.beginPath();
    c.moveTo(6, 0);
    c.lineTo(-4, -5);
    c.lineTo(-4, 5);
    c.fill();
    c.restore();
  }
  for (const o of objects)
    if (o.type === "ramp") {
      const [x, y] = mapPoint(o.d, o.lane);
      c.fillStyle = "#ff9822";
      c.beginPath();
      c.arc(x, y, 9.8, 0, TAU);
      c.strokeStyle = "#69323e";
      c.lineWidth = 3;
      c.stroke();
      c.fill();
      c.save();
      c.translate(x, y);
      c.rotate(at(o.d).a);
      c.strokeStyle = "#fff";
      c.lineWidth = 3.6;
      c.beginPath();
      c.moveTo(-3, -4.5);
      c.lineTo(3, 0);
      c.lineTo(-3, 4.5);
      c.stroke();
      c.restore();
    } else if (o.type === "ring" && o.ring === 1) {
      c.beginPath();
      c.arc(...mapPoint(o.d), 8.5, 0, TAU);
      c.fillStyle = "#182b57";
      c.fill();
      c.lineWidth = 4.5;
      c.strokeStyle = "#ffd23a";
      c.stroke();
    }
  const [x, y] = mapPoint(0);
  c.fillStyle = "#142444";
  c.fillRect(x - 3, y - 24, 5, 36);
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 4; col++) {
      c.fillStyle = (row + col) % 2 ? "#16254a" : "#ffffff";
      c.fillRect(x + col * 6, y - 24 + row * 6, 6, 6);
    }
}
function updateMap(p) {
  const c = p.map;
  c.clearRect(0, 0, 360, 200);
  c.drawImage(mapBase, 0, 0);
  // A bright trail points back from your marker. Gold rings and orange
  // arrows remain legible even when the whole family is in the same corner.
  if (p.d > 0 && !p.done) {
    c.beginPath();
    const start = Math.max(0, p.d - 367);
    for (let d = start; d < p.d; d += 7)
      c.lineTo(...mapPoint(d, p.lane * forkSize(d)));
    c.lineTo(...mapPoint(p.d, p.lane));
    c.lineWidth = 5.5;
    c.lineCap = "round";
    c.strokeStyle = colors[p.slot];
    c.stroke();
  }
  function marker(q) {
    const [x, y] = mapPoint(q.done && !isTimed() ? 0 : q.d, q.lane);
    c.beginPath();
    c.arc(x, y, p === q ? 14 : 9, 0, TAU);
    c.fillStyle = colors[q.slot];
    c.fill();
    c.strokeStyle = p === q ? "#fff" : "#101e47";
    c.lineWidth = p === q ? 5 : 3;
    c.stroke();
    if (q === p) {
      c.save();
      c.translate(x, y);
      c.rotate(at(q.d).a);
      c.fillStyle = "#fff";
      c.beginPath();
      c.moveTo(10, 0);
      c.lineTo(-7, -8);
      c.lineTo(-3, 0);
      c.lineTo(-7, 8);
      c.fill();
      c.restore();
    }
  }
  drivers.forEach((q) => {
    if (q !== p) marker(q);
  });
  paceMarker(c);
  marker(p);
  crownMarker(c);
}
