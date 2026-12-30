// Use the three real karts from this race, including the player's colour and
// Bubble's scarf. The next grid rebuilds them and disposes the stage together.
let stopPodium = () => {};
function ceremony(order) {
  stopPodium();
  if (!renderer || !order.length) return;
  const game = $("game"),
    panel = $("modal");
  const top = order.slice(0, 3);
  const stage = new T.Scene();
  const eye = new T.OrthographicCamera(-70, 70, 52, -52, 1, 500);
  const light = new T.DirectionalLight(0xfff6dc, 2.15);
  light.position.set(-55, 100, 68);
  stage.add(light, new T.HemisphereLight(0xfffaff, 0xdadfff, 1.97));
  const rim = new T.DirectionalLight(0xffc86a, 2);
  rim.position.set(8, 61, -92);
  stage.add(rim);
  const gold = keep(
    new T.MeshStandardMaterial({
      color: "#ffbd13",
      metalness: 0.28,
      roughness: 0.3,
    }),
  );
  const shade = keep(
    new T.MeshBasicMaterial({
      color: "#081642",
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    }),
  );
  const ranks = ["#ffca1c", "#d2e8ff", "#ff944f"];
  const layout =
    top.length === 3 ? [0, -40, 40] : top.length === 2 ? [21, -21] : [0];
  const stages = top.map((p, i) => {
    const stand = group(stage),
      height = [24, 15, 11][i],
      tint = ranks[i],
      y = height + 1;
    stand.position.set(layout[i], 0, i ? 0 : 5);
    shape(stand, "tube", shade, 0, 0.04, 0, 44, 0.1, 45);
    shape(stand, "tube", "#0a1d49", 0, height * 0.5, 0, 39, height, 39);
    shape(
      stand,
      "tube",
      i ? tint : gold,
      0,
      height * 0.5 + 0.1,
      0,
      39.5,
      height - 2.2,
      39.5,
    );
    shape(stand, "tube", "#152956", 0, height - 0.4, 0, 40.1, 1.5, 40.1);
    shape(stand, "tube", "#fffbe8", 0, height + 0.5, 0, 39, 1, 39);
    shape(stand, "tube", tint, 0, height + 1, 0, 36, 0.4, 36);
    shape(stand, "ball", shade, 0, y + 0.32, 0, 33, 0.22, 33);
    const plaque = sign(String(i + 1), "#102451", tint, 128, 128);
    const size = i === 0 ? 13 : 10;
    shape(
      stand,
      "plane",
      plaque,
      0,
      Math.max(6, height * 0.49),
      20.3,
      size,
      size,
      1,
    );
    const body = p.body;
    stand.add(body);
    body.scale.setScalar(1);
    body.position.set(0, y + 0.72, 0);
    body.rotation.set(
      0,
      Math.PI + (i === 1 ? 0.41 : i === 2 ? -0.41 : 0.29),
      0,
    );
    if (p.scarf) p.scarf.rotation.set(-0.35, 0.4, 0.15);
    return { stand, body, p, base: y + 0.72 };
  });
  const crown = group(stages[0].stand);
  shape(crown, "tube", gold, 0, 0, 0, 14, 3, 14);
  shape(crown, "tube", "#f16518", 0, -1.35, 0, 14.2, 0.65, 14.2);
  for (let i = 0; i < 7; i++) {
    const point = group(crown);
    point.rotation.y = (i * 2 * Math.PI) / 7;
    shape(point, "cone", gold, 0, 3.35, 5.7, 6, 6.4, 3, 0.23);
    shape(point, "ball", gold, 0, 6.4, 6.35, 1.7, 1.7, 1.7);
    shape(
      point,
      "ball",
      i % 2 ? "#42f7ff" : "#ff3042",
      0,
      0.05,
      6.8,
      1.75,
      1.75,
      1.75,
    );
  }
  const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const headline = document.createElement("div");
  headline.id = "finishBadge";
  headline.innerHTML = "<span>BUBBLE</span> <b>KART</b>";
  headline.setAttribute("aria-hidden", "true");
  game.prepend(headline);
  game.classList.add("ceremony");
  renderer.setScissorTest(false);
  const began = performance.now();
  let raf = 0,
    last = -Infinity,
    aspect = 1,
    available = 0;
  function size() {
    const rect = panel.getBoundingClientRect();
    const stack = matchMedia("(max-aspect-ratio: 1/1)").matches;
    const w = stack ? innerWidth : rect.left;
    const h = stack ? rect.top : innerHeight;
    const logo = h > 310 && !stack ? Math.min(h * 0.19, w * 0.24) : 0;
    available = Math.max(1, h - logo);
    const viewW = Math.max(1, w);
    aspect = viewW / available;
    const height = Math.max(
      88,
      (top.length === 3 ? 130 : top.length === 2 ? 94 : 69) / aspect,
    );
    const half = height / 2;
    Object.assign(eye, {
      left: -half * aspect,
      right: half * aspect,
      top: half,
      bottom: -half,
    });
    eye.updateProjectionMatrix();
    eye.position.set(0, 80, 226);
    eye.lookAt(0, 35, 0);
    game.style.setProperty("--stage-w", viewW + "px");
    game.style.setProperty("--stage-h", available + "px");
    game.style.setProperty("--stage-y", logo + "px");
    headline.hidden = !logo;
    headline.style.top =
      logo * 0.64 + Math.max(0, available - (88 * viewW) / 130) * 0.22 + "px";
    headline.style.fontSize = Math.min(viewW / 8.6, logo * 0.67) + "px";
    const factor = Math.min(devicePixelRatio || 1, 2, 2400 / viewW, 1440 / available);
    const rw = Math.max(1, Math.round(viewW * factor)),
      rh = Math.max(1, Math.round(available * factor));
    renderer.setSize(rw, rh, false);
    renderer.setViewport(0, 0, rw, rh);
    last = -Infinity;
  }
  function update(now) {
    if (phase !== "results") return;
    if (!reduced) raf = requestAnimationFrame(update);
    if (now - last < 32 || document.hidden) return;
    last = now;
    const t = reduced ? 1 : (now - began) * 0.001;
    for (const [i, { body, base, stand, p }] of stages.entries()) {
      const f = clamp((t - 0.06 * (top.length - i - 1)) / 0.54, 0, 1);
      const lift = 1 - (1 - f) ** 3;
      stand.position.y = -45 * (1 - lift);
      const bounce = reduced
        ? 0
        : Math.max(0, Math.sin(t * 3.2 + i * 0.81)) ** 3;
      body.position.y = base + bounce * (i === 0 ? 2.5 : 1.4);
      body.rotation.z = Math.sin(t * 3 + i) * 0.027;
      body.rotation.y =
        Math.PI +
        (i === 1 ? 0.41 : i === 2 ? -0.41 : 0.28) +
        Math.sin(t * 2 + i) * 0.09;
      if (p.tail) p.tail.rotation.set(-0.42, 0.5 * Math.sin(5 * t), 0);
    }
    crown.position.set(0, 64 + Math.sin(t * 3.2) * 1.5, 1);
    crown.rotation.set(0.02, t * 0.86, -0.13);
    crown.scale.setScalar(0.36 + 0.64 * (1 - (1 - clamp(t / 0.62, 0, 1)) ** 3));
    renderer.render(stage, eye);
  }
  function refresh() {
    size();
    if (reduced) update(performance.now());
  }
  const observer = new ResizeObserver(refresh);
  observer.observe(panel);
  window.addEventListener("resize", refresh);
  size();
  update(began);
  stopPodium = () => {
    cancelAnimationFrame(raf);
    observer.disconnect();
    window.removeEventListener("resize", refresh);
    headline.remove();
    game.classList.remove("ceremony");
    game.querySelectorAll(".confetti").forEach((el) => el.remove());
    stopPodium = () => {};
  };
}
