// Beat Bubble is always a one-lap sprint. The translucent kart replays an
// actual lap, without using a driver slot, collisions, CPU AI or a camera.
function paceRun() {
  return bubbleRuns[course + (mirror ? tracks.length : 0)];
}
function bubbleTarget() {
  return paceRun()[0];
}
function prettyTime(ms) {
  return (ms / 1000).toFixed(3) + "s";
}
let pace = null;
function decodePace(run) {
  const raw = atob(run[1]),
    points = [];
  for (let i = 0; i < raw.length; i += 4) {
    points.push({
      d: (raw.charCodeAt(i) + raw.charCodeAt(i + 1) * 256) * 0.25 - 200,
      lane: raw.charCodeAt(i + 2) - 128,
      lift: raw.charCodeAt(i + 3),
      ms: i + 4 === raw.length ? run[0] : ((i / 4) * 1000) / 15,
    });
  }
  return points;
}
function between(samples, value, key) {
  let lo = 0,
    hi = samples.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (samples[m][key] < value) lo = m;
    else hi = m;
  }
  const a = samples[lo],
    b = samples[hi];
  return [a, b, clamp((value - a[key]) / (b[key] - a[key] || 1), 0, 1)];
}
function chaseTime(p) {
  const [a, b, u] = between(pace.samples, p.d, "d");
  return a.ms + (b.ms - a.ms) * u;
}
function paceText(p) {
  if (elapsed < 0) return "Beat " + prettyTime(bubbleTarget());
  if (p.done) return prettyTime(Math.round(p.done * 1000));
  const delta = (elapsed * 1000 - chaseTime(p)) / 1000;
  return Math.abs(delta) < 0.05
    ? "Level"
    : Math.abs(delta).toFixed(2) + "s " + (delta > 0 ? "behind" : "ahead");
}
function buildPace() {
  pace = null;
  if (mode !== "chase") return;
  const ghost = { slot: 0 };
  kart(ghost);
  const mesh = ghost.mesh;
  mesh.clear();
  mesh.add(ghost.body);
  // Write depth even on translucent surfaces so overlapping tufts don't obscure
  // pickups. One material per original colour is shared by all instances.
  const colours = new Map();
  ghost.body.traverse((child) => {
    if (!child.material) return;
    const original = child.material;
    if (!colours.has(original)) {
      const paint = keep(original.clone());
      paint.color.lerp(new T.Color("#5be3ff"), 0.48);
      paint.transparent = true;
      paint.opacity = 0.53;
      paint.depthWrite = true;
      colours.set(original, paint);
    }
    child.material = colours.get(original);
  });
  const flag = shape(
    mesh,
    "cube",
    sign("BUBBLE", "#134e9d", "#aeffff", 256, 72),
    0,
    44,
    0,
    33,
    9,
    1,
  );
  pace = {
    ghost,
    mesh,
    flag,
    samples: decodePace(paceRun()),
    d: -108,
    lane: -22,
    lift: 0,
  };
}
function movePace() {
  if (!pace) return;
  const [a, b, u] = between(pace.samples, elapsed * 1000, "ms");
  for (const k of ["d", "lane", "lift"]) pace[k] = a[k] + (b[k] - a[k]) * u;
  place(pace.mesh, pace.d, pace.lane, pace.lift);
  pace.flag.position.y = 44 + 1.1 * Math.sin(elapsed * 5);
}
function showPace(p) {
  if (!pace) return;
  const gap = pace.d - p.d;
  pace.mesh.visible =
    elapsed >= 0 &&
    elapsed * 1000 < paceRun()[0] &&
    gap < 600 &&
    (gap > 27 || (gap > -14 && Math.abs(pace.lane - p.lane) > 30));
}
function paceMarker(c) {
  if (!pace) return;
  const [x, y] = mapPoint(pace.d, pace.lane);
  c.save();
  c.translate(x, y);
  c.rotate(Math.PI / 4);
  c.fillStyle = "#50fffa";
  c.strokeStyle = "#102451";
  c.lineWidth = 3;
  c.fillRect(-10, -10, 20, 20);
  c.strokeRect(-10, -10, 20, 20);
  c.restore();
}
// Only the human racers have seats and points. The ghost can win the
// challenge and take the crown without ever showing up as another player.
function chasePodium(order) {
  if (!pace) return order;
  const list = order.slice();
  const spot = list.findIndex(
    (p) => Math.round(p.done * 1000) >= bubbleTarget(),
  );
  if (spot >= 0) {
    // Raise the ghost's opacity on the podium for a legible face.
    pace.ghost.body?.traverse((part) => {
      if (part.material) part.material.opacity = 0.92;
    });
    list.splice(spot, 0, pace.ghost);
  }
  return list;
}
