// Bubble's little racing badge. The same artwork appears on the gantry, the
// family food meter, the remote and the podium.
function bubbleBadge(happy = false) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const g = canvas.getContext("2d");
  const ink = "#351f31",
    cream = "#fff3d0";
  const fill = (c, path, border = 0) => {
    g.fillStyle = c;
    g.fill(path);
    if (border) {
      g.strokeStyle = ink;
      g.lineWidth = border;
      g.stroke(path);
    }
  };
  const oval = (x, y, w, h, c, border = 0, angle = 0) => {
    const path = new Path2D();
    path.ellipse(x, y, w, h, angle, 0, 2 * Math.PI);
    fill(c, path, border);
  };
  const paint = (c, path, border) => fill(c, new Path2D(path), border);
  g.lineJoin = g.lineCap = "round";
  oval(128, 133, 115, 115, "#fff", 7);
  oval(128, 133, 107, 107, happy ? "#ffe036" : "#48ceff");
  oval(128, 210, 65, 25, "#ff394c", 6);
  oval(128, 228, 16, 16, "#ffca22", 5);
  const mirror = (draw) => {
    for (const side of [-1, 1]) {
      g.save();
      g.translate(128, 0);
      g.scale(side, 1);
      draw();
      g.restore();
    }
  };
  mirror(() => {
    paint("#ec9748", "M32 61 Q94 2 102 14 Q113 45 87 123Z", 7);
    paint("#f27964", "M54 65 Q87 29 94 31 L81 92Z");
  });
  const fur = g.createLinearGradient(0, 65, 0, 216);
  fur.addColorStop(0, "#e88836");
  fur.addColorStop(0.56, "#ffb35a");
  fur.addColorStop(1, "#ffe3a6");
  paint(
    fur,
    "M128 43 Q211 42 223 112 L242 135 228 136 246 162 223 161 228 179 Q205 207 128 218 Q51 207 28 179 L33 161 10 162 28 136 14 135 33 112 Q45 42 128 43Z",
    7,
  );
  mirror(() => {
    paint(
      "#ba5c2b",
      "M8 49 L19 86 31 51Z M89 107 L65 117 95 120Z M99 134 L74 143 107 147Z",
    );
    oval(43, 123, 26, 29, "#995223", 5);
    if (happy) {
      oval(43, 123, 28, 32, "#ffb75c");
      const eye = new Path2D("M21 129 Q42 91 65 129");
      g.strokeStyle = ink;
      g.lineWidth = 10;
      g.stroke(eye);
    } else {
      oval(41, 121, 21, 26, "#221724");
      oval(33, 110, 8, 8, "white");
      oval(49, 132, 4, 4, "#ffd689");
    }
    oval(71, 152, 13, 7, "#ff8568");
    oval(19, 168, 25, 21, cream);
    for (let j = 0; j < 2; j++) {
      g.strokeStyle = cream;
      g.lineWidth = 4;
      g.stroke(new Path2D("M42 " + (161 + j * 9) + " L114 " + (151 + j * 31)));
    }
  });
  paint(
    "#63263a",
    "M108 168 Q128 176 148 168 Q147 201 128 201 Q109 201 108 168Z",
    4,
  );
  oval(128, 190, 12, 8, "#ff7487");
  mirror(() => {
    g.strokeStyle = ink;
    g.lineWidth = 5;
    g.stroke(new Path2D("M0 159 Q6 184 28 166"));
  });
  paint(
    "#fa746b",
    "M116 152 Q128 146 140 152 Q142 157 128 164 Q114 157 116 152",
    4,
  );
  mirror(() => {
    oval(34, 62, 36, 22, "#182743", 4, 0.12);
    oval(34, 62, 28, 15, "#17bee7", 0, 0.12);
    oval(27, 57, 16, 5, "#bfffff", 0, -0.23);
  });
  return canvas;
}
const bubbleFaces = [bubbleBadge(), bubbleBadge(true)];
function bubbleIcon(happy = false) {
  const icon = document.createElement("img");
  icon.alt = "Bubble";
  icon.className = "bubbleIcon";
  icon.src = bubbleFaces[+happy].toDataURL();
  return icon;
}

function paintedMaterial(draw, standard = false) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const g = canvas.getContext("2d");
  draw(g);
  const Material = standard ? T.MeshStandardMaterial : T.MeshBasicMaterial;
  return keep(new Material({ map: texture(canvas) }));
}
function bubblePaints() {
  paints.badge = keep(
    new T.MeshBasicMaterial({ map: texture(bubbleFaces[0]), alphaTest: 0.3 }),
  );
  paints.prize = keep(
    new T.MeshStandardMaterial({
      color: "#ffb400",
      emissive: "#ff8000",
      emissiveIntensity: 0.42,
      roughness: 0.26,
    }),
  );
  paints.glint = basic("#fff8a2");
  paints.points = sign("+5", "#ab3977", "#ffffff", 128, 64);
  paints.bowl = paintedMaterial((g) => {
    g.fillStyle = "#ff3548";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#fff7cd";
    for (const x of [32, 96, 160, 224]) {
      g.beginPath();
      g.ellipse(x + 3, 124, 13, 74, 0, 0, 2 * Math.PI);
      g.fill();
      g.beginPath();
      g.moveTo(x - 6, 124);
      g.lineTo(x - 19, 52);
      g.lineTo(x - 19, 196);
      g.fill();
      g.fillStyle = "#bf2034";
      g.beginPath();
      g.ellipse(x + 9, 110, 2.4, 11, 0, 0, 2 * Math.PI);
      g.fill();
      g.fillStyle = "#fff7cd";
    }
  }, true);
  paints.sisal = paintedMaterial((g) => {
    g.fillStyle = "#ad612f";
    g.fillRect(0, 0, 256, 256);
    for (let y = -16; y < 272; y += 16) {
      for (const [dy, c] of [
        [0, "#e49a4b"],
        [3, "#ffdb90"],
        [7, "#efae66"],
      ]) {
        g.fillStyle = c;
        g.fillRect(0, y + dy, 256, 5);
      }
    }
  }, true);
  for (const kind of ["catnip", "scratch"]) {
    paints[kind] = paintedMaterial((g) => {
      const grad = g.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, kind === "catnip" ? "#02a459" : "#df1f77");
      grad.addColorStop(1, kind === "catnip" ? "#a8fd2d" : "#ff9951");
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = "#fffacb";
      g.lineWidth = 11;
      g.strokeRect(5, 5, 246, 246);
      g.fillStyle = "#fff";
      g.beginPath();
      g.moveTo(37, 75);
      g.lineTo(128, 25);
      g.lineTo(219, 75);
      g.lineWidth = 17;
      g.stroke();
      if (kind === "scratch") {
        for (const [x, y, w, h] of [
          [128, 182, 45, 33],
          [68, 145, 16, 21],
          [104, 116, 17, 23],
          [152, 116, 17, 23],
          [188, 145, 16, 21],
        ]) {
          g.beginPath();
          g.ellipse(x, y, w, h, (x - 128) / 160, 0, 2 * Math.PI);
          g.fill();
        }
      } else {
        for (const dir of [-1, 1]) {
          g.save();
          g.translate(128, 204);
          g.scale(dir, 1);
          g.fill(new Path2D("M0 0 Q-4 -65 80 -81 Q80 -7 0 0"));
          g.restore();
        }
        g.fill(new Path2D("M128 153 Q79 109 128 65 Q177 109 128 153"));
      }
    });
  }
  paints.yarn = paintedMaterial((g) => {
    g.fillStyle = "#b31c62";
    g.fillRect(0, 0, 256, 256);
    for (let y = -80; y < 330; y += 14) {
      g.beginPath();
      for (let x = 0; x <= 256; x += 4)
        g.lineTo(x, y + 33 * Math.sin((x * Math.PI) / 128));
      g.lineWidth = 12;
      g.strokeStyle = "#ff4786";
      g.stroke();
      g.lineWidth = 4;
      g.strokeStyle = "#ffadbe";
      g.stroke();
    }
    g.translate(128, 128);
    g.rotate(-0.73);
    for (let y = -60; y < 70; y += 14) {
      g.fillStyle = "#c02564";
      g.fillRect(-110, y, 220, 14);
      g.fillStyle = "#ff608a";
      g.fillRect(-110, y, 220, 12);
      g.fillStyle = "#ffb1b2";
      g.fillRect(-110, y, 220, 4);
    }
  }, true);
}
function foodBowl(g) {
  shape(g, "dish", paints.bowl, 0, 0, 0, 20, 6, 20);
  shape(g, "tube", "#fff7ce", 0, 3, 0, 18, 1.35, 18);
  shape(g, "ball", "#a1471e", 0, 3.5, 0, 16, 5, 16);
  for (let j = 0; j < 6; j++) {
    const a = (j * Math.PI) / 3;
    shape(
      g,
      "ball",
      j % 2 ? "#ffb42c" : "#e47827",
      5 * Math.cos(a),
      5,
      5 * Math.sin(a),
      4.5,
      3,
      4.5,
    );
  }
  // A fish cracker sticking out of the kibble.
  shape(g, "ball", "#ffdc52", 0.7, 8, 0, 10, 6, 3, 0, 0, 0.24);
  shape(g, "cone", "#ffb52e", -4.3, 6.7, 0, 6, 5, 3, 0, 0, -1.32);
  shape(g, "ball", "#491d34", 3, 9, 1.4, 1.25, 1.25, 0.65);
}
function trackToy(o, g) {
  if (o.type === "gold") {
    // A golden fish only a flying kart can catch.
    const bonus = (o.bonus = group(g));
    shape(bonus, "wheel", paints.glint, 0, 0, 0, 3.25, 3.25, 1);
    shape(bonus, "ball", paints.prize, 2, 0, 0, 22, 14, 12);
    shape(
      bonus,
      "cone",
      paints.prize,
      -10.5,
      0,
      0,
      14,
      10,
      9,
      0,
      0,
      -Math.PI / 2,
    );
    shape(bonus, "cone", paints.prize, 0, 7, 0, 7, 6, 4, 0, 0, 0.45);
    shape(bonus, "ball", "#25162e", 7, 2, 5, 3, 3, 2);
    shape(bonus, "ball", "#fff9c3", 6.4, 2.6, 6, 1, 1, 1);
    shape(bonus, "ball", paints.glint, -0.5, 3.5, 5, 6, 1.7, 2);
    shape(bonus, "plane", paints.points, 0, 19, 1, 20, 10, 1);
    return;
  }
  if (o.type === "food") {
    o.dish = group(g);
    foodBowl(o.dish);
    return;
  }
  if (!["catnip", "scratch"].includes(o.type)) return;
  shape(g, "plane", paints[o.type], 0, 1.2, 0, 38, 47, 1, -Math.PI / 2);
  if (o.type === "catnip") {
    const plant = (o.plant = group(g));
    for (let j = -1; j <= 1; j++) {
      shape(plant, "ball", "#096c30", j * 6, 1, 0, 9, 18, 5, 0, 0, -j * 0.83);
      shape(
        plant,
        "ball",
        j ? "#7ae41d" : "#b8ff2d",
        j * 6,
        1,
        0.45,
        8,
        17,
        5,
        0,
        0,
        -j * 0.83,
      );
      shape(
        plant,
        "tube",
        "#fff8ad",
        j * 6,
        1,
        3,
        0.55,
        11,
        0.55,
        0,
        0,
        -j * 0.83,
      );
    }
    shape(plant, "tube", "#1ca143", 0, -8, 0, 2, 9, 2);
    return;
  }
  const side = Math.sign(o.lane);
  const post = group(g);
  post.position.x = side * 35;
  shape(post, "tube", "#ff438e", 0, 4, 0, 34, 10, 34);
  shape(post, "tube", "#fff3bc", 0, 9, 0, 27, 3, 27);
  shape(post, "tube", paints.sisal, 0, 33, 0, 17, 48, 17);
  shape(post, "tube", "#ef2878", 0, 58, 0, 33, 7, 33);
  shape(post, "ball", "#ff90ae", 0, 61, 0, 31, 4, 31);
  shape(post, "plane", paints.badge, 0, 74, 0, 30, 30, 1);
  const toy = (o.toy = group(post));
  toy.position.set(-side * 14, 56, 0);
  shape(toy, "tube", "#ffe1a6", 0, -10, 0, 1, 20, 1);
  shape(toy, "ball", paints.yarn, 0, -23, 0, 10, 10, 10);
}
