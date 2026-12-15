// Cosmetic parts share the wheelbase, collision envelope, lights and driver.
// The wardrobe and the race use exactly the same kart builder.
function kitArt(body, p, accent) {
  const kit = Racer.kit(p.kit),
    ink = "#19213d",
    white = "#fff8dc",
    gold = "#ffbe16";
  const part = (kind, ...args) => shape(body, kind, ...args);
  const cube = (...a) => part("cube", ...a),
    orb = (...a) => part("ball", ...a),
    tube = (...a) => part("tube", ...a),
    cone = (...a) => part("cone", ...a);
  const sides = [-1, 1],
    half = Math.PI / 2;
  if (!kit) {
    cube(accent, 0, 15, 11, 25, 2, 5);
    cube(white, 0, 15, 11.2, 5, 2.2, 5);
    return;
  }
  for (const s of sides)
    for (const z of [-10, 10]) {
      tube(
        [white, "#ffd490", "#91f6ef", ink, "#29eaff", gold][kit],
        s * 14.4,
        5,
        z,
        4.7,
        0.7,
        4.7,
        0,
        0,
        half,
      );
      tube(accent, s * 14.85, 5, z, 2.5, 0.3, 2.5, 0, 0, half);
    }
  if (kit === 1) {
    cube("#c48247", 0, 8.6, 0, 22, 8.3, 31);
    cube("#ecad61", 0, 12, 0, 22.5, 2.2, 31.5);
    cube("#ffda92", 0, 9, 0, 4.2, 8.7, 31.9);
    for (const s of sides) {
      cube("#e89e55", s * 12.8, 14, 0, 6, 1, 30, 0, 0, s * 0.42);
      cube("#ffcd88", s * 15.3, 15.2, 0, 0.75, 0.9, 30);
      cube(accent, s * 11.25, 9, 0, 0.65, 3, 23);
      cube("#a45f32", s * 8.4, 10, 15.8, 2.7, 1.6, 1);
    }
    cube(
      sign("FRAGILE", "#d6343e", "#fff6d7", 256, 80),
      4,
      10,
      -16.4,
      10,
      3.6,
      0.35,
      0,
      Math.PI,
      0.1,
    );
    cube("#ffd28d", 0, 14.3, 13.6, 20, 1, 6, -0.5);
  } else if (kit === 2) {
    const silver = "#b6d8ef",
      ocean = "#0871b2";
    tube(ocean, 0, 8.7, 0, 25, 8.6, 33);
    for (const y of [5.5, 12.5]) tube(silver, 0, y, 0, 26, 1.65, 34);
    tube("#65d8e0", 0, 9, 0, 25.2, 4.8, 33.4);
    for (const s of sides) {
      orb(accent, s * 12, 9.2, 0, 1.4, 3.8, 7);
      cone(accent, s * 12, 9.2, 4.4, 4, 4, 4, -half);
      orb(ink, s * 12.65, 9.6, -1.4, 0.65, 1, 1);
    }
    cube(sign("TUNA", "#1365a4", white), 0, 9, -16.9, 13, 4, 0.5, 0, Math.PI);
    tube(silver, 0, 14.6, 11.5, 22, 1.2, 10, -0.3);
    part("wheel", silver, 0, 16.6, 14, 0.78, 0.53, 0.8, 1.2);
    cube(ocean, 0, 15.7, 11.7, 3, 1, 5, -0.48);
  } else if (kit === 3) {
    const salmon = "#ff6845",
      rice = "#fff5ce",
      nori = "#103f45";
    orb(rice, 0, 8, 0, 27, 13, 37);
    for (const s of sides)
      for (let i = 0; i < 6; i++) orb(rice, s * 11, 10, i * 4 - 10, 4, 4, 4.6);
    for (const z of [-12, 12]) {
      orb(salmon, 0, 13, z, 28, 5.7, 13.5);
      for (let i = -2; i <= 2; i++)
        cube(
          "#ffb883",
          i * 4.7,
          15.45 - i * i * 0.21,
          z,
          1.3,
          0.48,
          10.5,
          0,
          0.42,
          -i * 0.056,
        );
    }
    cube(nori, 0, 9, 0, 27.5, 10, 7.7);
    for (const s of sides) {
      orb("#9fdd49", s * 9, 16, 11, 4.9, 3.6, 5);
      orb("#e0fc62", s * 10, 17, 10, 2, 2.8, 2);
      cube(nori, s * 7, 15.9, 12, 3, 0.83, 11, 0, -0.16);
    }
  } else if (kit === 4) {
    const ice = "#41eeff",
      space = "#5334b1";
    orb(white, 0, 8, 0, 24, 12, 38);
    cone(space, 0, 8, -14, 13, 14, 12, -half);
    for (const s of sides) {
      cube(space, s * 10.5, 10, 6, 13, 2, 13, 0, -s * 0.55);
      tube("#273067", s * 12, 12, 6, 7, 23, 7, half);
      cone(accent, s * 12, 12, -8, 7, 7, 7, -half);
      tube(ice, s * 12, 12, 14, 7.5, 2.5, 7.5, half);
      tube(ink, s * 12, 12, 17, 8, 2.4, 8, half);
      tube(ice, s * 12, 12, 18.3, 5.8, 0.6, 5.8, half);
      cube(ice, s * 14.1, 16.7, 11, 1, 7.5, 8, 0.62, 0, -s * 0.32);
      cube(space, s * 14, 16, 11, 1.3, 6.8, 8, 0.6, 0, -s * 0.32);
    }
    cube("#373a83", 0, 11, 12, 17, 4, 10);
    cube(ice, 0, 12.8, 16.1, 15, 1.1, 2);
  } else {
    const wine = "#9d143d",
      purple = "#56229c";
    orb(purple, 0, 8, 0, 27, 14, 35);
    cube(gold, 0, 8, 0, 23, 3, 34);
    for (const s of sides) {
      orb(wine, s * 10, 11, 0, 6, 6, 26);
      for (const z of [-10, 0, 10]) orb(gold, s * 11.5, 12, z, 3.8, 3.8, 4);
      for (const z of [-9, 10]) orb(gold, s * 11, 8, z, 9, 7.5, 13);
      cube(gold, s * 9, 13.8, 12, 2, 6, 3, 0, 0, -s * 0.44);
    }
    cube(gold, 0, 15.2, 12, 26, 2.4, 6);
    cube(wine, 0, 15.4, 12, 26.4, 1.4, 6.1);
    for (let i = -2; i <= 2; i++) {
      cone(gold, i * 5, 17, 12, 5, 5.5, 4, 0, 0, -i * 0.15);
      orb(i % 2 ? "#51feff" : "#ff4879", i * 5.35, 19.3, 12, 2.2, 2.2, 2.2);
    }
    orb(gold, 0, 10, -16, 10, 9, 5);
    cube(accent, 0, 10, -18.3, 4.7, 4.7, 1, 0, 0, 0.78);
  }
}

// A crown travels from the track to the current owner. Each driver gets
// their own warning and cooldown so even a big split screen stays readable.
function makeCrown(parent) {
  const g = group(parent);
  const gold = "#ffbc0f";
  shape(g, "tube", gold, 0, 1, 0, 18, 5, 18);
  shape(g, "tube", "#fff182", 0, -0.8, 0, 19, 1.55, 19);
  for (let i = 0; i < 7; i++) {
    const a = (TAU * i) / 7,
      x = 7 * Math.cos(a),
      z = 7 * Math.sin(a);
    shape(g, "cone", gold, x, 5, z, 7.15, 10.6, 7.15);
    shape(g, "ball", "#ffef4a", x, 10.3, z, 2.82, 2.82, 2.82);
    shape(
      g,
      "ball",
      i % 2 ? "#33eaff" : "#ff2452",
      x * 1.29,
      1.6,
      z * 1.29,
      3.1,
      3.1,
      3.1,
    );
  }
  batch(g);
  return g;
}
function buildParty() {
  if (crown) {
    const gold = keep(new T.MeshBasicMaterial({ color: "#ffdc11" }));
    crown.gates = [-1, 1].map((side) => {
      const g = group(scene),
        hat = makeCrown(g),
        line = group(g);
      hat.scale.setScalar(1.68);
      for (let i = -5; i <= 5; i++)
        shape(line, "cube", gold, i * 16, 0.92, 0, 13, 0.5, 6);
      batch(line);
      return { side, g, hat, line };
    });
  }
  if (!pawPlay()) return;
  for (const p of drivers) {
    const g = (p.glove = group(p.mesh));
    const cream = "#fff5d3",
      pink = "#ff699c";
    shape(g, "ball", cream, 0, 0, 0, 19, 17, 10);
    shape(g, "ball", pink, 0, -0.5, 4.6, 10, 8, 2.4);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 5.5,
        y = i === 0 || i === 3 ? 5.7 : 9;
      shape(g, "ball", cream, x, y, 0, 6.4, 8, 7);
      shape(g, "ball", pink, x, y, 3.27, 3.9, 5, 2.2);
    }
    shape(g, "tube", colors[p.slot], 0, -6.6, 0, 13, 4, 9);
    batch(g);
    if (crown) p.crownHat = makeCrown(p.mesh);
    const dizzy = (p.stars = group(p.mesh));
    for (let i = 0; i < 4; i++) {
      const a = (TAU * i) / 4;
      for (const rz of [0, 0.8])
        shape(
          dizzy,
          "cube",
          "#ffdf29",
          Math.cos(a) * 14,
          0,
          Math.sin(a) * 14,
          4.6,
          4.6,
          3,
          0,
          0,
          rz,
        );
    }
    batch(dizzy);
  }
}
function moveParty(p) {
  if (!p.glove) return;
  const g = p.glove;
  if (p.crownHat) {
    p.crownHat.visible = p === crown.owner && !p.done;
    if (p.crownHat.visible) {
      p.crownHat.position.y = (p.giant ? 50 : 39) + Math.sin(elapsed * 5) * 1.5;
      p.crownHat.rotation.y = elapsed * 1.5;
      p.crownHat.rotation.z = Math.sin(elapsed * 3) * 0.14;
    }
  }
  p.bubble.material.color.set(p.guard ? "#ffe724" : "#87faff");
  p.stars.visible = p.bopped > 0;
  if (p.bopped) {
    p.stars.rotation.y = elapsed * 11;
    p.stars.position.y = 36 + (1 - p.bopped / 0.43) * 8;
    p.body.rotation.z += Math.sin(19 * p.bopped) * p.bopped * p.bumpDir * 0.52;
  }
  const action = p.swing > 0 || p.pawFlash > 0;
  g.visible = !!action;
  if (!action) return;
  const swiping = p.swing > 0,
    dir = p.pawDir || 1;
  const t = swiping ? 1 - p.swing / 0.64 : 1 - p.pawFlash / 0.48;
  const size = swiping ? Math.min(1, 0.25 + t * 3) : Math.min(1, (1 - t) * 2);
  const reach = swiping ? Math.pow(t, 4) : Math.pow(1 - t, 4);
  const gap = p.targetPaw ? clamp(raceArc(p, p.targetPaw), -38, 60) : 0;
  g.position.set(
    dir * (18 + reach * 16),
    20 + Math.sin(t * 3.14) * 5,
    3 - reach * gap,
  );
  g.scale.setScalar(size * (0.79 + reach * 0.34));
  g.rotation.z = dir * (0.57 - reach * 1.6);
}
function crownMarker(c) {
  if (!crown) return;
  if (!crown.owner && forkSize(crown.d) > 0.015) {
    for (const lane of [-44, 44]) drawCrown(c, { d: crown.d, lane });
  } else drawCrown(c, crown.owner);
}
function drawCrown(c, leader) {
  const [x, y] = mapPoint(
    leader ? leader.d : crown.d,
    leader ? leader.lane : 0,
  );
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.arc(0, 0, 19, 0, TAU);
  c.lineWidth = 5;
  c.strokeStyle = "#ffdd09";
  c.stroke();
  c.translate(0, y < 32 ? 36 : -19);
  c.fillStyle = "#ffe133";
  c.strokeStyle = "#592f24";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(-10, 0);
  c.lineTo(-14, -15);
  c.lineTo(-5, -10);
  c.lineTo(0, -19);
  c.lineTo(6, -10);
  c.lineTo(14, -15);
  c.lineTo(10, 0);
  c.closePath();
  c.stroke();
  c.fill();
  c.restore();
}
function crownDisplay() {
  // A split road gets a pickup gate on each branch. Both represent
  // the same crown and the first kart across either gold line wins it.
  const fork = forkSize(crown.d) > 0.015;
  for (const { side, g, hat, line } of crown.gates) {
    g.visible = !crown.owner && (side === 1 || fork);
    if (!g.visible) continue;
    place(g, crown.d, fork ? side * 44 : 0);
    line.scale.x = fork ? 0.5 : 1;
    hat.position.y = 23 + Math.sin(elapsed * 4) * 3;
    hat.rotation.y = elapsed * 2;
  }
  const owner = crown.owner;
  const warning =
    owner && crownLeft() < 1.5 && dashSeconds - elapsed > crownLeft();
  const title = warning
    ? "👑 Crown jumps!"
    : owner
      ? "👑 " + owner.name
      : "👑 Take the crown!";
  $("bowl").classList.toggle("jumping", !!warning);
  const time = warning
    ? crownLeft().toFixed(1) + "s"
    : owner
      ? owner.royalTime.toFixed(1) + "s"
      : remainingTime();
  if ($("bowlLabel").textContent !== title) $("bowlLabel").textContent = title;
  if ($("portion").textContent !== time) $("portion").textContent = time;
  $("fullness").style.width =
    (owner ? crownLeft() / CROWN_LIMIT : 1) * 100 + "%";
}
function partyHud(p, el) {
  const pill = (p.pawLabel = document.createElement("div"));
  pill.className = "pawState";
  const splat = (p.stains = document.createElement("span"));
  splat.className = "pawStains";
  for (let k = 0; k < 4; k++) {
    const print = document.createElement("span");
    print.className = "print";
    splat.append(print);
  }
  splat.hidden = true;
  el.append(pill, splat);
  const banner = document.createElement("span");
  banner.className = "rivalBanner";
  banner.hidden = true;
  p.rivalBanner = banner;
  p.pin = new T.Vector3();
  el.append(banner);
}
function paintPartyHud(p) {
  const label = p.pawLabel;
  const action = pawReadout(p);
  const rival = action === "BOP" ? pawTarget(p) : null;
  let text =
    action && !directPlay ? (p.id === "keys" ? "E  " : "🐾 ") + action : "";
  if (text && rival) {
    const direction =
      Math.abs(rival.lane - p.lane) < 12
        ? raceArc(p, rival) < 0
          ? "↓"
          : "↑"
        : rival.lane > p.lane
          ? "→"
          : "←";
    text += " " + direction + (views.length < 4 ? " " + rival.name : "");
  }
  showRival(p, rival);
  if (label.textContent !== text) {
    label.textContent = text;
    label.dataset.action = action || "";
  }
  const hud = p.hud;
  hud.classList.toggle("atRisk", !!p.attacker && !p.guard);
  hud.classList.toggle("inTow", p.draft > 0.14 && !p.done);
  if (p.draft > 0.14) hud.style.setProperty("--tow", p.draft / 0.86);
  p.stains.hidden = !p.paintTime;
  if (p.paintTime) {
    p.stains.style.setProperty("--paint", colors[p.paintBy]);
    p.stains.style.opacity = Math.min(0.83, p.paintTime * 1.5);
    p.stains.style.transform = "translateY(" + (2 - p.paintTime) * 4 + "%)";
  }
}

// Pin a single rival above the kart, giving the TV player a chance to
// recognise a friend before a pass. Outer viewports stay free of labels.
function showRival(p, target) {
  const label = p.rivalBanner;
  let q = target;
  if (!q && crown?.owner !== p && crown?.owner?.mesh.visible) q = crown.owner;
  if (!q && mode !== "chase" && views.length > 1) {
    let gap = 340;
    for (const r of views) {
      if (r === p || r.done || !r.mesh.visible || separated(p, r)) continue;
      const d = raceArc(p, r);
      if (d > 45 && d < gap) {
        gap = d;
        q = r;
      }
    }
  }
  if (
    !q ||
    p.done ||
    q.done ||
    elapsed < 0.75 ||
    !q.mesh.visible ||
    views.length > 4 ||
    Math.abs(raceArc(p, q)) > 440 ||
    (q === crown?.owner && !target)
  ) {
    label.hidden = true;
    return;
  }
  const pin = p.pin.copy(q.mesh.position);
  pin.y += (q.giant ? 53 : 42) + (q === crown?.owner ? 13 : 0);
  pin.project(camera);
  const x = 50 * (1 + pin.x),
    y = 50 * (1 - pin.y);
  if (
    x < 12 ||
    x > 88 ||
    y < 23 ||
    y > 60 ||
    pin.z > 1 ||
    (y < 34 && (x < 30 || (x < 68 && p.hud.children[4].textContent))) ||
    (Math.abs(x - 50) < 13 && y > 39) ||
    (x > 69 && y > 52)
  ) {
    label.hidden = true;
    return;
  }
  label.hidden = false;
  label.style.left = x + "%";
  label.style.top = y + "%";
  if (label.textContent !== q.name) label.textContent = q.name;
  label.style.setProperty("--rival", target ? "#ffdb1a" : colors[q.slot]);
}
