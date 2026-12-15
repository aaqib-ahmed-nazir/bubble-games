// Route-specific toys live on the same banked surface as the karts.
// Their movement comes from the physics clock so a paused TV freezes the field.
function routeToy(o, g) {
  let body = (o.feature = group(g));
  const cherry = "#ff3c52",
    cream = "#fff3d1",
    navy = "#1d2145",
    mint = "#29efca";
  if (o.type === "train") {
    shape(body, "cube", "#fc5060", 0, 9, 0, 44, 13, 19);
    shape(body, "cube", "#039fc9", -7, 21, 0, 18, 15, 18);
    shape(body, "cube", cream, -7, 22, 0, 12, 8, 18.4);
    shape(body, "cube", cherry, -7, 29, 0, 24, 4, 23);
    shape(body, "tube", navy, 11, 19, 0, 6, 14, 6);
    shape(body, "tube", navy, 11, 26, 0, 10, 4, 10);
    for (const x of [-14, 0, 14]) {
      shape(body, "tube", navy, x, 5, 0, 11, 21, 11, Math.PI / 2);
      shape(body, "tube", "#ffdc45", x, 5, 0, 6, 22, 6, Math.PI / 2);
    }
    shape(body, "plane", paints.badge, 10, 11, 10, 12, 12, 1);
  } else if (o.type === "ball" && course === 0) {
    shape(body, "ball", "#ef4336", 0, 9, 0, 28, 16, 17);
    for (const s of [-1, 1]) {
      shape(body, "ball", cream, s * 6, 17, 4, 8, 9, 7);
      shape(body, "ball", navy, s * 6, 17, 7, 4, 5, 2);
      shape(body, "ball", "#ff733c", s * 18, 13, 2, 12, 11, 9);
      for (let k = -1; k <= 1; k++)
        shape(body, "tube", cherry, s * 13, 5, k * 6, 3, 12, 3, 0, 0, s * 0.84);
    }
    shape(body, "ball", cream, 0, 9, 8, 9, 3, 2);
  } else if (o.type === "ball" && course === 1) {
    shape(body, "ball", "#dbf3ff", 0, 13, 0, 29, 29, 29);
    for (let j = 0; j < 7; j++)
      shape(
        body,
        "ball",
        "#94d6fa",
        11 * Math.cos(j),
        13 + 11 * Math.sin(j),
        8,
        6,
        6,
        5,
      );
  } else if (o.type === "ball" && course === 4) {
    for (let j = 0; j < 6; j++) {
      shape(
        body,
        "wheel",
        "#c97030",
        0,
        13,
        0,
        2.1,
        2.1,
        0.65,
        0,
        (j * Math.PI) / 6,
        0,
      );
    }
    for (let j = 0; j < 6; j++)
      shape(
        body,
        "tube",
        "#874122",
        0,
        13,
        0,
        1.5,
        29,
        1.5,
        0.22 * j,
        j,
        0.91 * j,
      );
  } else if (o.type === "ball") {
    shape(body, "ball", paints.yarn, 0, 12, 0, 25, 25, 25);
  } else if (o.type === "star") {
    body.position.y = 16;
    for (let j = 0; j < 5; j++) {
      const spike = group(body);
      spike.rotation.z = (j * TAU) / 5;
      shape(spike, "cone", glow("#ffdf38"), 0, 9, 0, 12, 14, 9);
    }
    shape(body, "ball", glow("#ffbc12"), 0, 0, 0, 18, 18, 16);
    shape(body, "ball", glow("#fff8b6"), -3, 3, 7, 5, 5, 3);
  } else if (o.type === "lantern") {
    shape(body, "ball", glow("#ff9327"), 0, 13, 0, 22, 22, 22);
    for (let j = 0; j <= 4; j++)
      shape(
        body,
        "tube",
        j === 0 || j === 4 ? navy : glow("#ffe376"),
        0,
        3 + j * 5,
        0,
        j === 0 || j === 4 ? 13 : 21,
        j === 0 || j === 4 ? 4 : 1,
        21,
      );
    shape(body, "plane", paints.badge, 0, 13, 11.4, 13, 13, 1);
    shape(body, "tube", cherry, 0, -2, 0, 3, 6, 3);
    shape(body, "wheel", glow("#ffce39"), 0, 13, 0, 2.65, 2.65, 0.65);
  } else if (o.type === "jelly") {
    shape(body, "tube", "#813557", 0, 1.7, 0, 48, 3, 48);
    shape(body, "dish", "#ff3790", 0, 5, 0, 45, 6, 45);
    shape(body, "tube", "#ff93d0", 0, 8, 0, 38, 1.5, 38);
    for (const s of [-1, 1]) {
      shape(
        body,
        "cube",
        glow("#fff9c8"),
        s * 6,
        9,
        1,
        17,
        1,
        5,
        0,
        -s * 0.55,
        0,
      );
    }
    shape(body, "wheel", glow("#ffdbee"), 0, 5, 0, 3.95, 3.95, 1, Math.PI / 2);
  } else if (o.type === "fuel") {
    body.position.y = 34;
    shape(body, "tube", "#ed476b", 0, 0, 0, 14, 25, 14);
    for (const s of [-1, 1]) {
      shape(body, "tube", cream, 0, s * 9, 0, 14.2, 3, 14.2);
      shape(body, "tube", navy, 0, s * 13, 0, 11, 3, 11);
    }
    shape(body, "plane", paints.badge, 0, 0, 7.1, 11, 11, 1);
    shape(body, "wheel", glow("#38ffc8"), 0, 0, 0, 3.7, 3.7, 1.7);
  } else if (o.type === "bubble") {
    const glass = (paints.jet ??= keep(
      new T.MeshPhongMaterial({
        color: "#54cdff",
        transparent: true,
        opacity: 0.44,
        shininess: 60,
        depthWrite: false,
      }),
    ));
    shape(body, "ball", glass, 0, 12, 0, 33, 33, 33);
    shape(body, "wheel", glow("#9dfff9"), 0, 12, 0, 2.8, 2.8, 0.75);
    shape(body, "ball", "#ffffff", -8, 20, 11, 7, 4, 3, 0, 0, 0.62);
    for (const s of [-1, 1])
      shape(
        body,
        "cube",
        glow("#fff287"),
        s * 4,
        11,
        12,
        11,
        3.6,
        3,
        0,
        0,
        -s * 0.47,
      );
    for (let j = 0; j < 6; j++)
      shape(
        body,
        "ball",
        glass,
        12 * Math.sin(j * 2),
        27 + j * 4,
        10 * Math.cos(j),
        8,
        8,
        8,
      );
  }
  batch(body);
}
function updateRouteToy(o) {
  const body = o.feature;
  if (o.type === "train" || o.type === "ball" || o.type === "star")
    place(o.mesh, o.d, o.lane);
  if (o.type === "ball") {
    if (course === 0) {
      body.rotation.z = Math.sin(elapsed * 11) * 0.14;
      body.position.y = 2 * Math.abs(Math.cos(elapsed * 7));
    } else {
      body.rotation.z = -o.lane / 13;
      // Rotate the whole bundle around its own centre.
      body.position.y =
        13 * (1 - Math.cos(body.rotation.z)) +
        Math.abs(Math.sin(elapsed * 4 + o.d)) * 6;
      body.position.x = 13 * Math.sin(body.rotation.z);
    }
  } else if (o.type === "train")
    body.rotation.y = Math.cos(elapsed * 1.59 + o.index * 2) > 0 ? 0.19 : -0.19;
  else if (o.type === "jelly")
    body.scale.y = 1 + 0.19 * Math.sin(elapsed * 7 + o.d);
  else {
    body.rotation.y = 0.5 * Math.sin(elapsed * 3 + o.d);
    body.position.y =
      (o.type === "fuel" ? 36 : o.type === "star" ? 17 : 6) +
      3 * Math.sin(elapsed * 3.4 + o.d);
  }
}

// Landmarks and surfaces communicate what is special about each circuit.
function landmarks(world) {
  if (course === 0) makeHarbour(world);
  if (course === 1) makeGlacier(world);
  if (course === 2) makeSweetShop(world);
  if (course === 3) makeSkyline(world);
  if (course === 4) makeCanyon(world);
  if (course === 5) makeShrines(world);
  if (course === REEF) makeKelp(world);
  if (course === ORBIT) makeLaunchPads(world);
  if (course === DEN) makeCrossings(world);
}
function markings(base, highlight, pattern) {
  const m = paintedMaterial((g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = highlight;
    g.fillStyle = highlight;
    if (pattern === "stripes") {
      for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 256, 3);
      g.fillStyle = "#261c2d8a";
      for (const x of [6, 246])
        for (let i = 0; i < 8; i++) g.fillRect(x, 13 + 32 * i, 4, 5);
    } else if (pattern === "ice") {
      for (let i = -11; i < 23; i++)
        g.fillRect((i * 29) % 256, (i * 71) % 256, 1, 104);
      g.lineWidth = 1;
      for (let i = -3; i < 15; i++) {
        g.beginPath();
        g.moveTo(19 * i, 0);
        g.lineTo(i * 21 + 41, 117);
        g.lineTo(i * 20 + 27, 146);
        g.lineTo(i * 22 + 62, 256);
        g.stroke();
      }
    } else if (pattern === "arrow") {
      g.lineWidth = 12;
      g.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        const y = 58 + i * 79;
        g.beginPath();
        g.moveTo(28, y + 16);
        g.lineTo(128, y - 21);
        g.lineTo(228, y + 16);
        g.stroke();
      }
    } else {
      for (let y = -1; y < 7; y++) {
        g.beginPath();
        for (let x = 0; x < 260; x += 3)
          g.lineTo(x, 17 + 42 * y + 9 * Math.cos(x * 0.064 + y * 2));
        g.lineWidth = 5;
        g.stroke();
      }
    }
  });
  m.side = T.DoubleSide;
  m.map.wrapT = T.RepeatWrapping;
  return m;
}
// Follow the local road basis. The clips of each vaulted panel meet even
// through a climb. A half-width vault can overhang one fork independently.
function vault(a, z, lane, rx, ry, colors, rand) {
  const count = Math.ceil(((z - a) * lengthOfLap) / 36),
    n = 12;
  const pos = [],
    faces = [],
    rgb = [];
  for (let j = 0; j <= count; j++) {
    const d = (a + ((z - a) * j) / count) * lengthOfLap;
    const p = surface(d, lane);
    for (let i = 0; i <= n; i++) {
      const theta = (Math.PI * i) / n + p.bank;
      const r = 1 + rand() * 0.09;
      pos.push(
        p.x - Math.sin(p.a) * rx * r * Math.cos(theta),
        p.h + ry * r * Math.sin(theta) - 8,
        p.y + Math.cos(p.a) * rx * r * Math.cos(theta),
      );
      const color = new T.Color(
        colors[j % 6 === 0 ? 0 : Math.floor(rand() * (colors.length - 1)) + 1],
      );
      rgb.push(color.r, color.g, color.b);
      if (j < count && i < n) {
        const v = j * (n + 1) + i;
        faces.push(v, v + n + 1, v + 1, v + 1, v + n + 1, v + n + 2);
      }
    }
  }
  const geo = keep(new T.BufferGeometry());
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  scene.add(
    new T.Mesh(
      geo,
      keep(
        new T.MeshStandardMaterial({
          vertexColors: true,
          flatShading: true,
          side: T.DoubleSide,
        }),
      ),
    ),
  );
}
function makeHarbour({ rand, layer, animations }) {
  const [a, z] = activeRoute.forks[0];
  ribbon(
    5,
    92,
    0.59,
    0.59,
    markings("#a9643c", "#784331", "stripes"),
    a * lengthOfLap,
    z * lengthOfLap,
    6,
  );
  const pier = markings("#784634", "#ebc67c", "stripes");
  for (let j = 0; j < 4; j++) {
    const light = group(decor);
    place(light, (0.111 + 0.247 * j) * lengthOfLap, -166, -78);
    const h = 28 + rand() * 28;
    for (let i = 0; i < 5; i++)
      shape(
        light,
        "tube",
        i % 2 ? "#fe5844" : "#fff8ef",
        0,
        i * h,
        0,
        64 - i * 6,
        h + 1,
        64 - i * 6,
      );
    shape(light, "tube", pier, 0, h * 4.57, 0, 57, 10, 57);
    shape(light, "tube", glow("#fff596"), 0, h * 4.9, 0, 37, 27, 37);
    shape(light, "cone", "#c9453d", 0, h * 5.46, 0, 66, 22, 66);
    shape(light, "tube", "#271d3b", 0, h * 5.7, 0, 4, 25, 4);
  }
  for (let i = 0; i < 9; i++) {
    const d = ((i + 0.34) * lengthOfLap) / 9;
    const p = surface(d, -(218 + rand() * 90));
    const boat = group(layer);
    boat.position.set(p.x, 9, p.y);
    boat.rotation.y = p.a;
    shape(boat, "ball", "#dd354a", 0, 0, 0, 121, 24, 48);
    shape(boat, "tube", "#ffe6ce", 0, 51, 0, 4, 98, 4);
    shape(
      boat,
      "cone",
      i % 2 ? "#ffcc29" : "#fc5559",
      19,
      58,
      0,
      46,
      74,
      6,
      0,
      0,
      0.32,
    );
    shape(boat, "cone", "#fffaf6", -19, 46, 1, 33, 49, 6, 0, 0, -0.3);
    animations.push((t) => {
      boat.position.y = 10 + Math.sin(t * 1.7 + i) * 3;
      boat.rotation.z = Math.sin(t + i) * 0.06;
    });
  }
  for (let d = 0.075 * lengthOfLap; d < 0.24 * lengthOfLap; d += 50) {
    const p = group(decor);
    place(p, d, -113);
    shape(p, "tube", "#ebbe86", 0, 29, 0, 3, 62, 3);
    for (let i = 0; i < 4; i++)
      shape(
        p,
        "cone",
        ["#ff604f", "#ffd23b", "#41bbf5", "#f7fff3"][i],
        i * 10 - 16,
        48 + Math.abs(1.5 - i) * 3,
        0,
        10,
        15,
        2,
        Math.PI,
        0,
        0,
      );
  }
}
function makeGlacier(world) {
  const { rand, animations } = world;
  vault(
    0.329,
    0.558,
    0,
    118,
    149,
    ["#57dfff", "#3b55aa", "#6362c5", "#274c8e", "#64cbf1"],
    rand,
  );
  const ice = markings("#669ee0", "#8cdffa", "ice");
  for (const [a, z] of activeRoute.zones) {
    const start = a * lengthOfLap,
      end = z * lengthOfLap;
    for (const x of LANES)
      ribbon(
        x - 21,
        x + 21,
        0.51,
        0.51,
        ice,
        start,
        end,
        Math.round((end - start) / 116),
      );
    for (let d = start; d < end; d += 113) {
      const rock = group(decor);
      place(rock, d, 0);
      const inCave = d > 0.329 * lengthOfLap && d < 0.558 * lengthOfLap;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const h = 40 + rand() * 79;
          shape(
            rock,
            "cone",
            i === 0 ? "#6bcded" : i === 1 ? "#a5fff5" : "#4a75cb",
            side * (110 + rand() * 24),
            h * 0.45,
            i * 12,
            20,
            h,
            21,
            0.02,
            0.7,
            side * 0.24,
          );
        }
        if (inCave)
          for (let i = 0; i < 4; i++) {
            const h = 11 + rand() * 29;
            shape(
              rock,
              "cone",
              glow(i % 2 ? "#bcf7ff" : "#59c9ff"),
              side * (14 + i * 20),
              138 - 10 * i + rand() * 8,
              6,
              9,
              h,
              12,
              Math.PI,
            );
          }
      }
    }
  }
  for (const t of [0.311, 0.383, 0.493, 0.546])
    trackArch(
      t * lengthOfLap,
      "#2c549f",
      "#85fff6",
      t === 0.311 ? "ICE DRIFT" : "",
    );
  const snow = [];
  for (let i = 0; i < 3600; i++) {
    const p = at(rand() * lengthOfLap, rand() * 850 - 425);
    snow.push(p.x, rand() * 660, p.y);
  }
  const flakes = pointField(world, snow, "#fffaff", 4.8, glowTexture(), 0.91);
  animations.push((t) => {
    flakes.position.x = 12 * Math.sin(t * 0.68);
    flakes.position.y = -55 + Math.cos(t * 0.325) * 78;
  });
}
function makeSweetShop({ rand }) {
  geometries.donut = keep(new T.TorusGeometry(115, 18, 12, 56, Math.PI));
  for (const f of [0.146, 0.256, 0.49, 0.767, 0.91]) {
    const g = group(decor);
    place(g, f * lengthOfLap, 0);
    shape(g, "donut", "#db7f41", 0, 0, 0, 1, 1, 1);
    shape(g, "donut", f < 0.34 ? "#fa6195" : "#ba57dd", 0, 0, 6, 1, 1, 0.9);
    for (let j = 0; j < 66; j++) {
      const a = rand() * Math.PI,
        r = 108 + 15 * rand();
      shape(
        g,
        "cube",
        ["#ffde4a", "#fff4db", "#78fbf7", "#8cf375"][j % 4],
        Math.cos(a) * r,
        Math.sin(a) * r,
        22,
        7,
        2.7,
        2.8,
        0,
        0,
        rand() * Math.PI,
      );
    }
  }
  const jam = markings("#753155", "#ac4e6a", "syrup");
  for (const [a, b] of activeRoute.zones)
    for (const s of [-1, 1]) {
      let start = null;
      for (let d = a * lengthOfLap; d <= b * lengthOfLap + 5; d += 4) {
        if (d <= b * lengthOfLap && Math.sin(d * 0.009) * s > 0.36) start ??= d;
        else if (start !== null) {
          ribbon(s * 36, s * 85, 0.7, 0.7, jam, start, d, (d - start) / 87);
          start = null;
        }
      }
    }
  const tops = ["#fff6ea", "#f58fc7", "#b07ae5"];
  for (let i = 0; i < 14; i++) {
    const g = group(decor);
    place(g, (i * lengthOfLap) / 14, -189, -50);
    shape(g, "dish", "#e4638c", 0, 42, 0, 110, 85, 110, Math.PI);
    for (let j = 0; j < 3; j++)
      shape(
        g,
        "ball",
        tops[i % 3],
        0,
        81 + j * 20,
        0,
        132 - 26 * j,
        56,
        132 - 26 * j,
      );
    shape(g, "ball", "#ef3745", 3, 157, 0, 37, 37, 37);
    shape(g, "tube", "#753148", 10, 174, 0, 4, 28, 4, 0, 0, -0.4);
  }
}
function makeSkyline({ rand, animations, layer }) {
  // The city sits below the figure eight. Upper roads race over the lit towers.
  const colors = ["#1b1a57", "#24206d", "#292875", "#151440"];
  const windows = ["#50efff", "#ff64c2", "#ffc567"];
  const mats = colors.map((color, i) =>
    paintedMaterial((g) => {
      g.fillStyle = color;
      g.fillRect(0, 0, 256, 256);
      for (let j = 0; j < 25; j++)
        for (let k = 0; k < 8; k++) {
          g.fillStyle = rand() < 0.45 ? windows[(k + j) % 3] : "#353687";
          g.fillRect(2 + k * 32, 1 + j * 10, 22, 3);
        }
      g.fillStyle = windows[i % 3];
      g.fillRect(2, 0, 6, 256);
    }),
  );
  for (let i = 0; i < 105; i++) {
    const t = (i / 105) * TAU;
    const x = 720 + (1430 + rand() * 253) * Math.sin(t),
      z = 405 + (956 + rand() * 249) * Math.cos(t);
    const roof = rand() * 380 + 48,
      h = roof + 475;
    const r = 68 + rand() * 68;
    shape(decor, "cube", mats[i % 4], x, roof - h / 2, z, r, h, r);
    shape(decor, "cube", glow(windows[i % 3]), x, roof, z, r + 2, 6, r + 2);
    if (i % 3 === 0) {
      shape(decor, "tube", "#55488f", x, roof + 39, z, 4, 78, 4);
      shape(decor, "ball", glow("#ff4d76"), x, roof + 77, z, 11, 13, 11);
    }
  }
  const deck = markings("#201649", "#3e2869", "stripes");
  shape(scene, "plane", deck, 720, -318, 405, 3600, 3100, 1, -Math.PI / 2);
  for (const b of activeRoute.forks) {
    const [a, z, high] = b;
    for (let f = a + 0.032; f < z - 0.025; f += 0.016) {
      const gate = group(decor);
      place(gate, f * lengthOfLap, -high * 46);
      for (const side of [-1, 1]) {
        shape(gate, "cube", "#343070", side * 49, 49, 0, 4, 100, 6);
        shape(gate, "cube", glow("#29ecff"), side * 49, 49, 3, 3, 100, 2);
      }
      shape(gate, "cube", glow("#fc6ef8"), 0, 101, 0, 100, 5, 4);
    }
  }
  for (let i = 0; i < 12; i++) {
    const train = group(layer);
    shape(train, "cube", glow(windows[i % 3]), 0, 0, 0, 14, 6, 153);
    shape(train, "cube", "#191856", 0, 7, 0, 13, 14, 151);
    animations.push((t) => {
      const angle = t * 0.27 + i * 0.53;
      train.position.set(
        720 + 1200 * Math.sin(angle),
        -122 + i * 9,
        405 + 790 * Math.cos(angle),
      );
      train.rotation.y = angle - Math.PI / 2;
    });
  }
}
function makeCanyon(world) {
  const { rand, animations } = world;
  const [a, b, s] = activeRoute.forks[0];
  const clay = ["#873339", "#ae4530", "#e17039", "#ff9d55"];
  vault(a + 0.039, b - 0.039, -s * 48, 63, 91, clay, rand);
  for (const f of [0.134, 0.313, 0.638, 0.805, 0.895]) {
    const g = group(decor);
    place(g, f * lengthOfLap, 0);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        shape(
          g,
          "cube",
          clay[j],
          side * (158 - j * 4),
          j * 47 - 5,
          0,
          90 - j * 6,
          57,
          127 - j * 12,
          0,
          rand() * 0.13,
          rand() * 0.09,
        );
      }
    }
    shape(g, "cube", "#b64d32", 0, 147, 0, 254, 42, 78, 0.08, 0.02, -0.01);
    shape(g, "cube", "#e57c46", 0, 170, 0, 304, 19, 85, 0.04, 0, 0.013);
  }
  const wind = markings("#aa5032", "#ffcd65", "arrow");
  for (const [start, end] of activeRoute.zones) {
    const side = Math.sign(Math.sin((start + end) * 3 * Math.PI - 0.58));
    ribbon(
      side * 11,
      side * 79,
      0.69,
      0.69,
      wind,
      start * lengthOfLap,
      end * lengthOfLap,
      Math.round(((end - start) * lengthOfLap) / 120),
    );
    const sand = [];
    for (let i = 0; i < 248; i++) {
      const d = (start + rand() * (end - start)) * lengthOfLap;
      const point = surface(d, (60 + rand() * 66) * -side);
      sand.push(point.x, point.h + rand() * 49, point.y);
    }
    const dust = pointField(world, sand, "#ffb760", 8, glowTexture(), 0.63);
    animations.push((t) => {
      dust.position.y = 8 + Math.sin(t * 2.3) * 8;
      dust.position.z = 7 * Math.sin(t * 2.7);
    });
    for (let d = start * lengthOfLap; d < end * lengthOfLap; d += 130) {
      const pole = group(decor);
      place(pole, d, -side * 105);
      shape(pole, "tube", "#4e2b31", 0, 41, 0, 2, 83, 2);
      for (let j = 0; j < 6; j++)
        shape(
          pole,
          "tube",
          j % 2 ? "#ff493d" : "#fff6d4",
          side * j * 5,
          76 - j,
          0,
          13 - j,
          6,
          13 - j,
          0,
          0,
          Math.PI / 2 - side * 0.17,
        );
    }
  }
}
function makeShrines(world) {
  const { rand, animations } = world;
  for (const [a, z] of activeRoute.zones) {
    for (let d = a * lengthOfLap; d < z * lengthOfLap; d += 141) {
      const gate = group(decor);
      place(gate, d, 0);
      for (const side of [-1, 1]) {
        shape(
          gate,
          "tube",
          "#e83c26",
          side * 105,
          56,
          0,
          9,
          128,
          9,
          0,
          0,
          side * 0.044,
        );
        shape(gate, "tube", "#32182e", side * 107, 14, 0, 11, 31, 11);
        shape(
          gate,
          "cube",
          "#211939",
          side * 99,
          128,
          0,
          76,
          8,
          19,
          0,
          0,
          side * 0.13,
        );
        for (let j = 0; j < 3; j++) {
          const offset = 33 + j * 29;
          shape(gate, "tube", "#32182e", side * offset, 98, 0, 1.2, 23, 1.2);
          shape(
            gate,
            "ball",
            glow(j === 1 ? "#ff6440" : "#ffb82f"),
            side * offset,
            84,
            0,
            12,
            15,
            12,
          );
          shape(gate, "tube", glow("#ffe082"), side * offset, 85, 0, 12, 3, 12);
          shape(gate, "tube", "#3b1528", side * offset, 77, 0, 6, 3, 6);
        }
      }
      shape(gate, "cube", "#ec3b25", 0, 105, 0, 246, 7, 9);
      shape(gate, "cube", "#ec3b25", 0, 118, 0, 239, 8, 13);
      shape(gate, "cube", "#211838", 0, 124, 0, 181, 7, 20);
      shape(gate, "cube", "#301635", 0, 111, 0, 17, 21, 15);
      shape(gate, "plane", paints.badge, 0, 111, 8, 15, 15, 1);
    }
  }
  for (let i = 0; i < 8; i++) {
    const t = (i * TAU) / 8;
    const pagoda = group(decor);
    pagoda.position.set(720 + 1640 * Math.cos(t), 0, 405 + 1135 * Math.sin(t));
    for (let j = 0; j < 5; j++) {
      shape(
        pagoda,
        "cube",
        "#ac2a37",
        0,
        48 + j * 82,
        0,
        160 - j * 19,
        99,
        160 - j * 19,
      );
      shape(
        pagoda,
        "cube",
        glow("#ffae3e"),
        0,
        49 + j * 82,
        0,
        168 - j * 19,
        16,
        168 - j * 19,
      );
      shape(
        pagoda,
        "cone",
        "#322849",
        0,
        107 + j * 82,
        0,
        390 - 38 * j,
        80,
        390 - 38 * j,
      );
    }
    shape(pagoda, "tube", "#e88f52", 0, 472, 0, 7, 120, 7);
  }
  const embers = [];
  for (let i = 0; i < 1300; i++) {
    const p = surface(rand() * lengthOfLap, rand() * 650 - 325);
    embers.push(p.x, p.h + rand() * 160, p.y);
  }
  const fire = pointField(world, embers, "#ffc569", 6, glowTexture(), 0.94);
  animations.push((t) => {
    fire.position.y = 14 * Math.sin(0.72 * t);
    fire.position.x = 9 * Math.sin(0.94 * t);
  });
}
function makeKelp({ rand }) {
  for (let d = lengthOfLap * 0.21; d < lengthOfLap * 0.69; d += 120) {
    for (let i = -1; i <= 1; i += 2) {
      const kelp = group(decor);
      place(kelp, d, i * 143, -29);
      for (let j = -1; j <= 1; j++) {
        const h = 51 + rand() * 104;
        shape(
          kelp,
          "ball",
          j === 0 ? "#27e4c6" : "#05ae83",
          j * 12,
          h * 0.45,
          0,
          11,
          h,
          7,
          -0.1,
          0,
          -j * 0.17,
        );
      }
    }
  }
}
function makeLaunchPads() {
  const stripe = markings("#3b216a", "#49edff", "arrow");
  for (const [f, side] of activeRoute.jumps) {
    const lip = f * lengthOfLap - 67;
    ribbon(side * 6, side * 82, 0.68, 0.68, stripe, lip - 102, lip, 2);
  }
}
function makeCrossings() {
  for (const o of objects.filter((x) => x.type === "train")) {
    const g = group(decor);
    place(g, o.d, 0);
    for (const side of [-1, 1]) {
      shape(g, "cube", "#f3c564", 0, 1, side * 10, 180, 1, 3);
      shape(g, "tube", "#874b38", side * 102, 29, 0, 3, 63, 3);
      for (const angle of [-0.79, 0.79])
        shape(g, "cube", "#fff1ce", side * 102, 58, 0, 33, 6, 3, 0, 0, angle);
      for (const x of [-1, 1])
        shape(g, "ball", glow("#fd4041"), side * 102 + x * 6, 41, 0, 10, 10, 7);
    }
  }
}
