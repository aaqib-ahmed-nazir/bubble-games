// Run the production simulation with seeded opponents, no WebGL or audio.
const fs = require("node:fs");
const assert = require("node:assert/strict");
const source = fs.readFileSync("public/game.js", "utf8");
const trackCount = new Function(source + "\nreturn tracks.length")();
const loadRace = new Function(
  "course",
  "players",
  "Math",
  "level",
  "raceMode",
  source +
    `
 const laps=3,cpu=3,tone=()=>{},buildRace=()=>{},cancelAnimationFrame=()=>{},requestAnimationFrame=()=>{}
 difficulty=level;mode=raceMode;resetRace()
 return {step, objects, lengthOfLap, player:drivers[0],drivers}
`,
);

function simulate(course, mode, seed, slot) {
  const math = Object.create(Math);
  math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const input = { id: "test", slot, online: true, turn: 0, gas: true };
  const players = new Map([[input.id, input]]);
  const {
    step,
    objects,
    lengthOfLap,
    player: p,
    drivers,
  } = loadRace(course, players, math, level, raceMode);
  const targets = objects
    .filter((o) =>
      ["ramp", "catnip", "scratch", "ring", "food"].includes(o.type),
    )
    .sort(
      (a, b) =>
        a.d - b.d ||
        (raceMode === "dash"
          ? Number(b.type === "ramp") - Number(a.type === "ramp")
          : 0),
    );
  let wall = 0,
    hops = 0,
    uses = 0,
    changes = 0,
    previous = p.rank;
  for (let i = 0; i < 90 * 150 && !p.done; i++) {
    if (mode > 0 && p.item && !p.roll && !p.spin) {
      input.use = true;
      uses++;
    }
    if (mode > 1) {
      const d = p.d % lengthOfLap;
      const next = targets.find((o) => o.d > d + 10 && o.d < d + 245);
      const goal = next ? next.lane : 0;
      input.turn = Math.max(
        -1,
        Math.min(1, (goal - p.lane - p.side * 0.19) / 32),
      );
    }
    if (p.airtime === 1 / 90) hops++;
    if (Math.abs(p.lane) >= 77) wall += 1 / 90;
    step(1 / 90);
    if (p.rank !== previous) {
      changes++;
      previous = p.rank;
    }
  }
  assert.ok(
    p.done > 0 && Number.isFinite(p.done),
    "Unfinished race on course " + course,
  );
  return {
    time: p.done,
    rank: p.rank,
    win: Number(p.rank === 1),
    wall,
    hops,
    uses,
    treats: p.treats,
    topCPUfood: Math.max(...drivers.filter((q) => q.bot).map((q) => q.treats)),
    boosts: p.boosts,
    spins: p.spins,
    changes,
  };
}
const trials = Number(process.argv[2] || 3);
const level = Number(process.argv[3] ?? 1),
  raceMode = process.argv[4] ?? "race";
assert.ok([0, 1, 2].includes(level) && ["race", "dash"].includes(raceMode));
console.log(["Cozy", "Fast", "Turbo"][level], raceMode);
assert.ok(Number.isSafeInteger(trials) && trials > 0);
for (let mode = 0; mode < 3; mode++) {
  const results = [];
  for (let t = 0; t < trackCount; t++)
    for (let j = 0; j < trials; j++)
      results.push(simulate(t, mode, 121 + t * 131 + j * 73, j % 4));
  console.log(
    ["gas only", "gas + items", "steer + items"][mode],
    results.length,
    Object.fromEntries(
      Object.keys(results[0]).map((k) => [
        k,
        +(results.reduce((s, r) => s + r[k], 0) / results.length).toFixed(2),
      ]),
    ),
  );
}
