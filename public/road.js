// Sky, fog, road, shoulder, accent and nearby terrain for each circuit.
const worlds = [
  ["#36afff", "#ccf5ff", "#485771", "#ff4637", "#ffe850", "#3ca666"],
  ["#78bcfb", "#edfaff", "#566599", "#2386e9", "#70faff", "#729ed8"],
  ["#ffadd3", "#fff1dc", "#95507a", "#ff4379", "#ffe877", "#e781ac"],
  ["#100943", "#7156bc", "#392d69", "#ff5bd6", "#28f6ff", "#471f8a"],
  ["#ff9954", "#ffe0a3", "#644350", "#ffc144", "#ff8133", "#c75739"],
  ["#803db4", "#ffa984", "#534a68", "#ff5865", "#ffe88c", "#225366"],
  ["#159cd6", "#bffff4", "#244764", "#fe5b6e", "#54f8ee", "#2e92a3"],
  ["#090934", "#442c89", "#252552", "#a65cfb", "#47fff6", "#3a2472"],
  ["#ffa57b", "#fff3d4", "#684761", "#ff4c55", "#ffea77", "#ff9766"],
];
function nearPost(d, side) {
  return objects.some(
    (o) =>
      o.type === "scratch" &&
      Math.sign(o.lane) === side &&
      Math.abs(o.d - d) < 39,
  );
}
function roadMat() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const g = c.getContext("2d"),
    [, , asphalt, curb, accent] = worlds[course];
  const gradient = g.createLinearGradient(0, 0, c.width, 0);
  gradient.addColorStop(0, "#212541");
  gradient.addColorStop(0.1, asphalt);
  gradient.addColorStop(0.9, asphalt);
  gradient.addColorStop(1, "#212541");
  g.fillStyle = gradient;
  g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 19000; i++) {
    g.fillStyle = i % 2 ? "#ffffff09" : "#0c0c250f";
    g.fillRect(Math.random() * 1024, Math.random() * 512, 1.8, 3);
  }
  for (let x of [0, 978]) {
    for (let j = 0; j < 4; j++) {
      g.fillStyle = j % 2 ? curb : "#fffaf3";
      g.fillRect(x, j * 128, 46, 128);
    }
  }
  surfaceArt(g);
  for (let x of [53, 964]) {
    g.fillStyle = accent;
    g.fillRect(x, 0, 7, 512);
  }
  for (let x of [282, 512, 742]) {
    g.fillStyle = "#ffffff8c";
    g.fillRect(x - 3, 30, 6, 124);
    g.fillRect(x - 3, 286, 6, 124);
  }
  if (course === 3) {
    for (let j = 0; j < 4; j++) {
      const x = 53 + j * 230;
      g.fillStyle = ["#16c0fc26", "#c765ff30", "#ff478d30", "#ffb02333"][j];
      g.fillRect(x, 0, 230, 512);
      g.fillStyle = "#ffffff18";
      g.fillRect(x, 0, 230, 5);
    }
  }
  const tex = texture(c);
  tex.wrapT = T.RepeatWrapping;
  const asphaltMat = keep(
    new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }),
  );
  if (course === REEF) {
    // Animated sunlight refracts on the submerged asphalt, beneath the lane paint.
    asphaltMat.onBeforeCompile = (shader) => {
      shader.uniforms.oceanTime = environment.time;
      shader.vertexShader =
        "varying vec3 roadPos;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nroadPos=position;",
        );
      shader.fragmentShader =
        "varying vec3 roadPos;uniform float oceanTime;\n" +
        shader.fragmentShader.replace(
          "#include <map_fragment>",
          `
        #include <map_fragment>
        float sub=1.-smoothstep(142.,220.,roadPos.y);
        vec2 st=roadPos.xz*.093;
        float a=sin(st.x+oceanTime*.72)*cos(st.y*.83-oceanTime);
        float b=cos(st.x*.82-st.y*.72+oceanTime*.7+sin(.66*st.y+oceanTime));
        float shimmer=pow(max(0.,1.-abs(a+b*.57)),7.);
        diffuseColor.rgb+=vec3(.022,.108,.117)*sub*(.18+shimmer*.62);
      `,
        );
    };
  }
  return asphaltMat;
}
// A strip follows the banked surface, including the inside and outside of bends.
function ribbon(
  left,
  right,
  low,
  high,
  mat,
  start = 0,
  end = lengthOfLap,
  repeats = 1,
  u0 = 0,
  u1 = 1,
) {
  const count = Math.ceil((end - start) / 5),
    pos = [],
    uv = [],
    indices = [];
  for (let i = 0; i <= count; i++) {
    const f = i / count,
      d = start + (end - start) * f;
    for (let j = 0; j < 2; j++) {
      const p = surface(d, j ? right : left, course, Math.sign(left + right));
      const lift = j ? high : low;
      pos.push(p.x, p.h + (typeof lift === "function" ? lift(f) : lift), p.y);
      uv.push(j ? u1 : u0, f * repeats);
    }
    const a = 2 * i;
    if (i < count) indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const geo = keep(new T.BufferGeometry());
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  const mesh = new T.Mesh(geo, mat);
  scene.add(mesh);
  return mesh;
}
function basic(color) {
  return keep(new T.MeshBasicMaterial({ color, side: T.DoubleSide }));
}
function buildRoad() {
  const [, , , curb, accent] = worlds[course];
  const asphalt = roadMat();
  const repeats = Math.round(lengthOfLap / 106);
  ribbon(-98, 0, 0, 0, asphalt, 0, lengthOfLap, repeats, 0, 0.5);
  ribbon(0, 98, 0, 0, asphalt, 0, lengthOfLap, repeats, 0.5, 1);
  splitRoads();
  const edge = basic("#273056"),
    stripe = basic(accent),
    trim = basic(curb);
  const start = document.createElement("canvas");
  start.width = 768;
  start.height = 128;
  const g = start.getContext("2d");
  for (let x = 0; x < 24; x++)
    for (let y = 0; y < 4; y++) {
      g.fillStyle = (x + y) % 2 ? "#ffffff" : "#0d152e";
      g.fillRect(x * 32, y * 32, 32, 32);
    }
  ribbon(
    -86,
    86,
    0.45,
    0.45,
    keep(new T.MeshBasicMaterial({ map: texture(start), side: T.DoubleSide })),
    -13,
    13,
  );
  for (let side of [-1, 1]) {
    const lane = 98 * side;
    ribbon(lane, lane, -14, 5, edge);
    ribbon(lane, side * 100, 5, 5, stripe);
    ribbon(97.8 * side, 97.8 * side, 1, 3, trim);
    ribbon(side * 98, side * 98, -17, -14, stripe);
    if (!spaceTrack() && course !== REEF)
      ribbon(lane, side * 130, -2, -6, basic(tracks[course][3]));
  }
  const ramp = document.createElement("canvas");
  ramp.width = 512;
  ramp.height = 512;
  const brush = ramp.getContext("2d");
  const gradient = brush.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, "#ff3a66");
  gradient.addColorStop(0.57, "#ff9018");
  gradient.addColorStop(1, "#ffd92c");
  brush.fillStyle = gradient;
  brush.fillRect(0, 0, 512, 512);
  brush.lineWidth = 22;
  brush.strokeStyle = "white";
  brush.strokeRect(2, 0, 508, 512);
  for (let j = 0; j < 3; j++) {
    brush.beginPath();
    brush.moveTo(55, 145 + j * 150);
    brush.lineTo(256, 48 + j * 150);
    brush.lineTo(457, 145 + j * 150);
    brush.lineWidth = 41;
    brush.stroke();
  }
  const rampMat = keep(
    new T.MeshBasicMaterial({ map: texture(ramp), side: T.DoubleSide }),
  );
  for (const o of objects)
    if (o.type === "ramp") {
      const lift = (f) => 0.38 + RAMP_HEIGHT * f;
      ribbon(
        o.lane - 39,
        o.lane + 39,
        lift,
        lift,
        rampMat,
        o.d - RAMP_LENGTH,
        o.d,
      );
      for (const side of [-39, 39])
        ribbon(
          o.lane + side,
          o.lane + side,
          0,
          lift,
          trim,
          o.d - RAMP_LENGTH,
          o.d,
        );
    }
  for (let d = 0; d < lengthOfLap; d += 47) {
    for (let side of [-1, 1]) {
      if (nearPost(d, side)) continue;
      const point = surface(d, side * 98);
      shape(decor, "cube", "#293455", point.x, point.h + 5, point.y, 3, 10, 3);
      shape(decor, "cube", stripe, point.x, point.h + 10, point.y, 3.5, 3, 3.5);
    }
  }
  if (!spaceTrack()) {
    for (let d = 0; d < lengthOfLap; d += 158) {
      if (branchAt(d)) continue;
      const p = surface(d);
      shape(
        decor,
        "tube",
        "#435576",
        p.x,
        (p.h - 32) / 2,
        p.y,
        25,
        p.h + 8,
        25,
      );
    }
  }
}
function courseProp(plant, rand) {
  if (course === 3) {
    const neon = rand() > 0.5 ? "#75ffff" : "#ff70d9";
    const star = group(plant);
    star.position.y = 24 + rand() * 33;
    const glow = (paints[neon] ??= basic(neon));
    for (let i = 0; i < 5; i++) {
      const arm = group(star);
      arm.rotation.z = (i * TAU) / 5;
      shape(arm, "cone", glow, 0, 9, 0, 12, 18, 9);
    }
    shape(star, "ball", "#ffd833", 0, 0, 0, 17, 17, 17);
  } else if (course === 4) {
    shape(plant, "tube", "#289863", 0, 21, 0, 11, 44, 11);
    shape(plant, "ball", "#25bb72", 0, 42, 0, 11, 11, 11);
    for (const side of [-1, 1]) {
      shape(plant, "cube", "#29945c", side * 7, 19 + side * 4, 0, 16, 7, 7);
      shape(plant, "tube", "#29a963", side * 14, 25 + side * 4, 0, 7, 18, 7);
      shape(plant, "ball", "#fc4665", side * 14, 35 + side * 4, 0, 8, 7, 8);
    }
  } else {
    shape(plant, "tube", "#764037", 0, 23, 0, 7, 48, 7);
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6;
      shape(
        plant,
        "ball",
        i % 2 ? "#ff8aaf" : "#ffbcce",
        Math.sin(a) * 15,
        47 + rand() * 14,
        Math.cos(a) * 15,
        34,
        36,
        34,
      );
    }
    shape(plant, "ball", "#ffd7e7", 0, 65, 0, 36, 26, 36);
    shape(plant, "cube", "#932b22", 0, 37, 0, 30, 3, 3);
    for (let s of [-1, 1]) {
      shape(plant, "ball", "#ff4a31", s * 13, 28, 0, 9, 14, 9);
      shape(plant, "tube", "#ffcd52", s * 13, 21, 0, 6, 3, 6);
    }
  }
}
function horizon(rand) {
  if (course === 3) {
    const points = [];
    for (let i = 0; i < 2500; i++) {
      const a = rand() * TAU,
        dist = 1000 + rand() * 800;
      points.push(
        720 + Math.cos(a) * dist,
        rand() * 2100 - 650,
        405 + Math.sin(a) * dist,
      );
    }
    const geo = keep(new T.BufferGeometry());
    geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    scene.add(
      new T.Points(
        geo,
        keep(new T.PointsMaterial({ size: 3.6, fog: false, color: "#f8efff" })),
      ),
    );
    return;
  }
  for (let i = 0; i < 36; i++) {
    const a = (i * TAU) / 36,
      x = 720 + Math.sin(a) * 1540,
      z = 405 + Math.cos(a) * 1130,
      h = 250 + rand() * 375;
    if (course === 4) {
      for (let j = 0; j < 3; j++)
        shape(
          decor,
          "tube",
          ["#ab4c39", "#e67b44", "#ffc06e"][j],
          x,
          h * (0.3 + j * 0.25),
          z,
          280 - j * 54,
          h * (j ? 0.27 : 0.65),
          280 - j * 54,
        );
    } else {
      shape(decor, "ball", worlds[course][5], x, -22, z, 390, h * 2, 340);
      if (course === 1 || course === 2)
        shape(decor, "ball", "#fffaff", x, h * 0.8 - 20, z, 250, h * 0.44, 222);
    }
    if (i % 3 === 0)
      for (let j = -1; j <= 1; j++)
        shape(
          decor,
          "ball",
          "#fffefa",
          x + j * 98,
          520 + 120 * Math.sin(a * 4),
          z,
          240,
          j ? 95 : 165,
          145,
        );
  }
}

function splitRoads() {
  const inside = basic("#161c42"),
    gold = glow("#ffd43c"),
    blue = glow("#21ecf2");
  for (const b of activeRoute.forks) {
    const [a, z, high] = b;
    const start = a * lengthOfLap,
      end = z * lengthOfLap;
    const signs = group(decor);
    place(signs, start - 82, 0, 0);
    for (const side of [-1, 1]) {
      const alt = side === high;
      const mat = alt ? gold : blue;
      const ground = alt ? "#92304b" : "#0d4762";
      const banner = sign(
        (side < 0 ? "❮ " : "") +
          b[alt ? 6 : 5].toUpperCase() +
          (side > 0 ? " ❯" : ""),
        ground,
        alt ? "#ffea63" : "#86fffb",
        512,
        112,
      );
      shape(signs, "cube", "#122044", side * 97, 36, 0, 5, 76, 6);
      shape(signs, "cube", mat, side * 97, 64, 0, 6, 18, 7);
      shape(signs, "cube", banner, side * 48, 74, 0, 95, 20, 4);
      // Colour-code both routes from the entry through to the merge.
      ribbon(0, side * 4, 1, 1, mat, start, end);
      ribbon(side * 0.1, side * 0.1, -13, 1, inside, start + 12, end - 12);
      ribbon(side * 93, side * 96, 1, 1, mat, start, end);
      for (let d = start + 66; d < end - 48; d += 49) {
        let light = group(decor);
        place(light, d, side * 1.1);
        shape(light, "cube", "#20334a", 0, 4, 0, 2.5, 9, 2.5);
        shape(light, "cube", mat, 0, 9, 0, 3.5, 4, 3.5);
      }
    }
  }
}
function surfaceArt(g) {
  // Painted into the repeating asphalt, so lane changes stay legible at speed.
  g.save();
  if (course === 0) {
    g.fillStyle = "#dec2824a";
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 64; i++) g.fillRect(75 + j * 847, 8 * i, 28, 4);
  }
  if (course === 1) {
    for (let i = 0; i < 13; i++) {
      g.strokeStyle = i % 2 ? "#c7fcff33" : "#274a8522";
      g.lineWidth = 3;
      g.beginPath();
      let x = (63 + i * 99) % 980;
      for (let y = 0; y <= 512; y += 64)
        g.lineTo(x + Math.sin(y * 0.04 + i) * 13, y);
      g.stroke();
    }
  }
  if (course === 2) {
    g.fillStyle = "#9f522f66";
    g.fillRect(46, 0, 932, 512);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 2; i++) {
        const x = 60 + j * 227,
          y = i * 256;
        g.fillStyle = "#f4b87921";
        g.beginPath();
        g.roundRect(x, y + 5, 220, 244, 23);
        g.fill();
        g.strokeStyle = "#5127463d";
        g.lineWidth = 8;
        g.stroke();
        g.strokeStyle = "#ffc68b30";
        g.lineWidth = 12;
        g.strokeRect(x + 31, y + 36, 158, 178);
      }
  }
  if (course === 4 || course === 0) {
    g.fillStyle = "#20143526";
    for (const x of [117, 205, 385, 466, 606, 692, 825, 897])
      g.fillRect(x, 0, 16, 512);
  }
  if (course === 5) {
    for (let y = 0; y < 512; y += 64) {
      g.fillStyle = "#a3706340";
      g.fillRect(52, y, 920, 59);
      g.fillStyle = "#21183380";
      g.fillRect(52, y, 920, 4);
      for (const x of [77, 947]) {
        g.beginPath();
        g.arc(x, y + 34, 5, 0, TAU);
        g.fill();
      }
    }
  }
  if (course === ORBIT || course === REEF) {
    g.fillStyle = "#09172d52";
    g.fillRect(52, 0, 920, 10);
    g.fillRect(52, 256, 920, 10);
    for (const x of [85, 926]) {
      g.fillStyle = "#0c163d";
      g.fillRect(x, 0, 14, 512);
      g.fillStyle = "#5af6ff";
      for (let y = 20; y < 512; y += 64) g.fillRect(x + 3, y, 8, 41);
    }
    g.fillStyle = "#ffffff12";
    for (let i = 0; i < 8; i++) g.fillRect(72 + i * 112, 0, 2, 512);
  }
  if (course === DEN) {
    for (let i = 0; i < 32; i++) {
      g.fillStyle = i % 2 ? "#391e4230" : "#ccb38d1f";
      g.fillRect(46, i * 16, 932, 7);
      g.fillStyle = "#e6cc9a20";
      g.fillRect(46 + 29 * i, 0, 6, 512);
    }
    g.strokeStyle = "#fff6a6";
    g.setLineDash([21, 12]);
    g.lineWidth = 6;
    for (const x of [72, 952]) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 512);
      g.stroke();
    }
  }
  g.restore();
}
