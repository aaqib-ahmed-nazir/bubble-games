// Exercise Crown Chase using real simulation inputs. Fast replay, no renderer.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const source = fs.readFileSync("public/game.js", "utf8");
const game = new Function(
  "settings",
  "Math",
  source +
    `
 const {course,players,cpu,level,flip}=settings;
 const laps=1,tone=()=>{},buildRace=()=>{},cancelAnimationFrame=()=>{},requestAnimationFrame=()=>{};
 mode="crown";dashSeconds=30;mirror=flip;difficulty=level;resetRace();
 return {step,drivers,crown,pawReadout,lengthOfLap,finished};
`,
);
function simulate(course, seed, people, cpu, level, flip) {
  const random = Object.create(Math);
  random.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const players = new Map();
  for (let i = 0; i < people; i++)
    players.set("cat" + i, {
      id: "cat" + i,
      name: "Cat " + i,
      slot: i,
      online: true,
      turn: 0,
      gas: true,
    });
  const { step, drivers, crown, pawReadout, lengthOfLap, finished } = game(
    { course, players, cpu, level, flip },
    random,
  );
  const racers = drivers.filter((d) => !d.bot);
  let wore,
    held = 0,
    longest = 0,
    passes = 0,
    changes = 0;
  for (let frame = 0; frame < 3100; frame++) {
    for (const [n, kart] of racers.entries()) {
      if ((frame + n * 7) % 23) continue;
      const button = pawReadout(kart),
        input = players.get(kart.id);
      input.paw = button === "BLOCK" || button === "BOP";
      input.use = !!kart.item && !kart.roll;
      if (cpu && crown.owner && crown.owner !== kart && !kart.route) {
        const gap = crown.owner.d - kart.d;
        if (Math.abs(gap) < Math.min(230, lengthOfLap / 2)) {
          const goal = crown.owner.lane - kart.lane - 0.21 * kart.side;
          input.turn = Math.max(-1, Math.min(1, goal / 36));
        } else input.turn = 0;
      } else input.turn = 0;
    }
    step(1 / 90);
    if (wore !== crown.owner) {
      if (wore && crown.owner) passes++;
      if (crown.owner) changes++;
      held = 0;
      wore = crown.owner;
    }
    if (crown.owner) held += 1 / 90;
    longest = Math.max(longest, held);
    if (finished.length === drivers.length) break;
  }
  assert.ok(longest <= 6.025);
  assert.equal(finished.length, people + cpu);
  assert.equal(changes, crown.transfers);
  const clock = drivers.reduce((sum, q) => sum + q.royalTime, 0);
  assert.ok(clock <= 30 && clock >= 12);
  assert.ok(
    drivers.every(
      (p) =>
        Number.isFinite(p.d + p.royalTime + p.side + p.lane + p.v + p.nudge) &&
        Math.abs(p.lane) <= 78,
    ),
  );
  return {
    claims: changes,
    steals: passes,
    wearers: drivers.filter((p) => p.captures).length,
    score: drivers[0].royalTime,
    coverage: clock,
    bops: drivers.reduce((a, p) => a + p.bops, 0),
    blocks: drivers.reduce((a, p) => a + p.blocks, 0),
    playerWin: +!drivers[0].bot,
  };
}
for (const [people, cpu, level] of [
  [2, 0, 1],
  [1, 3, 0],
  [1, 3, 1],
  [1, 3, 2],
  [8, 0, 1],
]) {
  const rows = [];
  for (let t = 0; t < 9; t++)
    for (const mirror of [false, true])
      rows.push(
        simulate(t, 827 + t * 73 + Number(mirror), people, cpu, level, mirror),
      );
  const means = Object.fromEntries(
    Object.keys(rows[0]).map((k) => [
      k,
      +(rows.reduce((s, r) => s + r[k], 0) / rows.length).toFixed(2),
    ]),
  );
  console.log(
    people +
      " players, " +
      cpu +
      " CPUs, speed " +
      level +
      " across " +
      rows.length +
      " layouts",
    JSON.stringify(means),
  );
}
