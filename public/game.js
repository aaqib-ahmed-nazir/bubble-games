const REEF = 6,
  ORBIT = 7,
  DEN = 8,
  SEA_LEVEL = 219;
const tracks = [
  [
    "Coconut Cove",
    "#13c8ed",
    "#ffe394",
    "#83d943",
    "🌴",
    "⛱️",
    "🌺",
    [
      [720, 660],
      [350, 675],
      [155, 570],
      [150, 300],
      [350, 173],
      [570, 280],
      [815, 163],
      [1190, 165],
      [1300, 340],
      [1090, 450],
      [1140, 650],
    ],
  ],
  [
    "Frosty Falls",
    "#72bcf9",
    "#b9eaff",
    "#edfcff",
    "🌲",
    "⛄",
    "❄️",
    [
      [720, 670],
      [320, 670],
      [135, 515],
      [315, 375],
      [252, 180],
      [524, 160],
      [720, 347],
      [940, 170],
      [1200, 160],
      [1300, 365],
      [1130, 650],
    ],
  ],
  [
    "Candy Canyon",
    "#f58ac0",
    "#ffcb9e",
    "#ffecab",
    "🍭",
    "🧁",
    "🍬",
    [
      [720, 670],
      [277, 663],
      [144, 475],
      [194, 204],
      [423, 179],
      [478, 396],
      [754, 350],
      [955, 149],
      [1255, 197],
      [1285, 570],
      [1080, 665],
      [935, 565],
    ],
  ],
  [
    "Starfall Skyway",
    "#151343",
    "#fc65d9",
    "#36278a",
    "🪐",
    "⭐",
    "💫",
    [
      [1050, 666],
      [770, 490],
      [425, 185],
      [180, 205],
      [120, 420],
      [245, 638],
      [465, 615],
      [730, 390],
      [1040, 145],
      [1270, 186],
      [1320, 438],
      [1230, 620],
    ],
  ],
  [
    "Sunset Mesa",
    "#f6a264",
    "#f8c880",
    "#f9b563",
    "🌵",
    "🏜️",
    "☀️",
    [
      [720, 650],
      [330, 665],
      [110, 460],
      [200, 205],
      [410, 157],
      [660, 235],
      [920, 110],
      [1230, 150],
      [1345, 370],
      [1150, 510],
      [920, 450],
    ],
  ],
  [
    "Lantern Grove",
    "#277778",
    "#f9dba0",
    "#71c556",
    "🌸",
    "🏮",
    "🍃",
    [
      [710, 670],
      [390, 550],
      [165, 670],
      [85, 430],
      [315, 170],
      [615, 110],
      [710, 315],
      [975, 370],
      [1170, 118],
      [1350, 300],
      [1275, 604],
      [1020, 650],
    ],
  ],
  [
    "Whisker Reef",
    "#0caec6",
    "#ffde80",
    "#3bceb6",
    "🪸",
    "🐠",
    "🐚",
    [
      [730, 645],
      [390, 680],
      [142, 553],
      [212, 340],
      [136, 163],
      [424, 130],
      [606, 301],
      [841, 309],
      [987, 140],
      [1245, 177],
      [1310, 433],
      [1160, 641],
      [925, 530],
    ],
  ],
  [
    "Orbital Express",
    "#101038",
    "#61fbff",
    "#5c3fba",
    "🛰️",
    "🌙",
    "☄️",
    [
      [780, 680],
      [410, 665],
      [161, 548],
      [135, 260],
      [298, 127],
      [566, 170],
      [742, 412],
      [950, 173],
      [1180, 115],
      [1327, 305],
      [1220, 515],
      [988, 487],
    ],
  ],
  [
    "Bubble’s Den",
    "#ffae75",
    "#fff3b0",
    "#f18384",
    "🧸",
    "🧶",
    "🐾",
    [
      [696, 677],
      [285, 668],
      [120, 484],
      [213, 350],
      [216, 149],
      [464, 127],
      [709, 264],
      [947, 117],
      [1224, 149],
      [1227, 350],
      [1320, 484],
      [1158, 678],
    ],
  ],
];
// Each entry is a hand-placed route sheet. Distances are fractions of a lap,
// signed positions select a side, and drives through a fork share one finish clock.
// [entry, exit, high side, lateral gap per side, climb, low sign, high sign]
const routes = [
  {
    tip: "Take the fish pier or race the crabs on the beach.",
    scale: 1,
    forks: [[0.345, 0.51, 1, 57, 38, "Beach", "Fish pier"]],
    boxes: [0.029, 0.205, 0.313, 0.53, 0.696, 0.882],
    jumps: [
      [0.103, -1],
      [0.431, 1],
      [0.761, -1],
    ],
    trails: [
      [0.135, -54, 15],
      [0.265, 64, 35],
      [0.553, -61, 6],
      [0.65, 25, -43],
      [0.798, 31, 62],
      [0.933, -44, -20],
    ],
    chains: [
      [0.221, 1],
      [0.588, -1],
      [0.835, 1],
    ],
    posts: [0.164, -0.576, 0.914],
    herbs: [0.099, -0.431, 0.762, -0.682],
    hazards: [0.19, 0.633, 0.81],
    feature: "crab",
    zones: [[0.515, 0.694]],
  },
  {
    tip: "Slide through the ice cave. Drift to charge turbo twice as fast.",
    scale: 1.12,
    forks: [
      [0.112, 0.267, -1, 52, 53, "Glacier", "Ice falls"],
      [0.66, 0.798, 1, 50, 36, "Lake", "Ice ridge"],
    ],
    boxes: [0.025, 0.096, 0.303, 0.463, 0.637, 0.805, 0.929],
    jumps: [
      [0.188, -1],
      [0.402, 1],
      [0.732, 1],
    ],
    trails: [
      [0.054, 55, 20],
      [0.28, -51, 2],
      [0.348, 28, 63],
      [0.48, 67, -5],
      [0.59, 16, -63],
      [0.854, 12, -44],
    ],
    chains: [
      [0.317, -1],
      [0.528, 1],
      [0.896, -1],
    ],
    posts: [0.07, 0.381, -0.615, 0.872],
    herbs: [0.177, -0.4, -0.733, 0.962],
    hazards: [0.438, 0.512, 0.571, 0.833],
    feature: "snow",
    zones: [
      [0.286, 0.629],
      [0.835, 0.947],
    ],
  },
  {
    tip: "Bounce off the pink jelly pads to skip the syrup.",
    scale: 0.98,
    forks: [[0.541, 0.742, -1, 66, 55, "Syrup", "Cake walk"]],
    boxes: [0.031, 0.173, 0.368, 0.521, 0.754, 0.933],
    jumps: [
      [0.132, 1],
      [0.32, -1],
      [0.641, -1],
    ],
    trails: [
      [0.051, 66, -13],
      [0.21, -38, 63],
      [0.272, 42, 6],
      [0.417, -42, 47],
      [0.78, 65, -33],
      [0.906, -30, 50],
    ],
    chains: [
      [0.09, 1],
      [0.465, -1],
      [0.853, 1],
    ],
    posts: [-0.253, 0.443, -0.798],
    herbs: [-0.132, 0.316, 0.633, -0.965],
    hazards: [],
    feature: "jelly",
    zones: [
      [0.16, 0.25],
      [0.364, 0.452],
      [0.817, 0.926],
    ],
    specials: [
      [0.184, 45],
      [0.211, -44],
      [0.385, -40],
      [0.427, 43],
      [0.832, 42],
      [0.861, -42],
    ],
  },
  {
    tip: "Chase shooting stars across a banked figure eight.",
    scale: 1.035,
    forks: [
      [0.209, 0.382, 1, 65, 54, "Tunnel", "High line"],
      [0.684, 0.856, -1, 54, 43, "Tunnel", "Rooftop"],
    ],
    boxes: [0.032, 0.179, 0.409, 0.554, 0.661, 0.87],
    jumps: [
      [0.3, 1],
      [0.506, -1],
      [0.764, -1],
    ],
    trails: [
      [0.068, -63, 0],
      [0.149, 63, 8],
      [0.445, -46, -3],
      [0.525, 14, 61],
      [0.62, 62, -14],
      [0.947, 16, -63],
    ],
    chains: [
      [0.102, 1],
      [0.579, -1],
      [0.895, 1],
    ],
    posts: [-0.046, 0.431, -0.645, 0.915],
    herbs: [-0.297, 0.503, 0.769, -0.93],
    hazards: [],
    feature: "star",
    zones: [
      [0.053, 0.174],
      [0.419, 0.557],
      [0.861, 0.962],
    ],
    specials: [
      [0.069, 0],
      [0.143, 0],
      [0.452, 0],
      [0.535, 0],
      [0.887, 0],
      [0.946, 0],
    ],
  },
  {
    tip: "Catch the canyon tailwind and stay out of the dust.",
    scale: 1.18,
    forks: [[0.394, 0.595, -1, 73, 72, "Mines", "Sky bridge"]],
    boxes: [0.026, 0.137, 0.29, 0.372, 0.62, 0.722, 0.899],
    jumps: [
      [0.222, 1],
      [0.492, -1],
      [0.814, 1],
    ],
    trails: [
      [0.076, 40, -42],
      [0.197, -63, 24],
      [0.25, 47, -23],
      [0.348, 62, -39],
      [0.646, -50, 18],
      [0.778, -39, 42],
      [0.917, 60, 20],
    ],
    chains: [
      [0.158, -1],
      [0.678, 1],
      [0.85, -1],
    ],
    posts: [-0.108, 0.36, -0.662, 0.954],
    herbs: [-0.219, 0.498, -0.811],
    hazards: [0.115, 0.271, 0.754, 0.94],
    feature: "dust",
    zones: [
      [0.041, 0.13],
      [0.729, 0.799],
      [0.913, 0.974],
    ],
  },
  {
    tip: "Weave between the shrine gates. Light three lanterns for a boost.",
    scale: 1.095,
    forks: [[0.265, 0.423, 1, 44, 44, "Bamboo", "Shrine"]],
    boxes: [0.029, 0.131, 0.237, 0.458, 0.589, 0.698, 0.865],
    jumps: [
      [0.088, -1],
      [0.343, 1],
      [0.668, -1],
    ],
    trails: [
      [0.05, 54, 22],
      [0.188, -47, 21],
      [0.445, -48, -8],
      [0.546, 63, -20],
      [0.716, -61, 0],
      [0.927, -43, 51],
    ],
    chains: [
      [0.152, 1],
      [0.508, -1],
      [0.887, 1],
    ],
    posts: [-0.207, 0.486, -0.627, 0.852],
    herbs: [0.086, -0.347, 0.664, -0.941],
    hazards: [],
    feature: "lantern",
    zones: [
      [0.111, 0.219],
      [0.457, 0.601],
      [0.732, 0.85],
    ],
    specials: [
      [0.121, -46],
      [0.164, 0],
      [0.21, 46],
      [0.476, 47],
      [0.533, 0],
      [0.586, -46],
      [0.746, -55],
      [0.784, 42],
      [0.828, -22],
    ],
  },
  {
    tip: "Dive into a shoal and ride the bubbles back up.",
    scale: 1.025,
    forks: [[0.382, 0.578, -1, 61, 65, "Trench", "Coral reef"]],
    boxes: [0.024, 0.154, 0.247, 0.354, 0.604, 0.773, 0.906],
    jumps: [
      [0.081, 1],
      [0.48, -1],
      [0.729, 1],
    ],
    trails: [
      [0.097, 60, 16],
      [0.177, -54, 36],
      [0.306, 54, -30],
      [0.64, 12, -66],
      [0.69, 60, 1],
      [0.891, -50, 25],
      [0.956, 61, 20],
    ],
    chains: [
      [0.205, -1],
      [0.652, 1],
      [0.83, 1],
    ],
    posts: [-0.057, 0.278, -0.675, 0.94],
    herbs: [-0.08, 0.48, -0.729],
    hazards: [],
    feature: "bubble",
    zones: [
      [0.175, 0.346],
      [0.592, 0.77],
    ],
    specials: [
      [0.189, 38],
      [0.246, -51],
      [0.32, 44],
      [0.614, -40],
      [0.677, 35],
      [0.765, -35],
    ],
  },
  {
    tip: "Aim for the launch lanes. Catch a fuel cell in midair.",
    scale: 1.12,
    forks: [
      [0.108, 0.28, 1, 74, 49, "Warp", "Moon lift"],
      [0.603, 0.788, -1, 68, 62, "Warp", "Moon lift"],
    ],
    boxes: [0.027, 0.087, 0.302, 0.401, 0.553, 0.811, 0.94],
    jumps: [
      [0.199, 1],
      [0.442, -1],
      [0.702, -1],
    ],
    trails: [
      [0.046, -60, -34],
      [0.315, 44, 4],
      [0.479, 51, -9],
      [0.583, -55, 44],
      [0.831, -30, 57],
      [0.927, -41, 45],
    ],
    chains: [
      [0.345, 1],
      [0.509, -1],
      [0.88, 1],
    ],
    posts: [0.068, -0.38, 0.562, -0.969],
    herbs: [-0.198, 0.44, 0.695],
    hazards: [],
    feature: "fuel",
    zones: [
      [0.19, 0.25],
      [0.432, 0.496],
      [0.693, 0.754],
    ],
  },
  {
    tip: "Dodge the toy train and pounce over Bubble’s yarn.",
    scale: 0.905,
    forks: [[0.323, 0.518, 1, 51, 58, "Toy box", "Cat tree"]],
    boxes: [0.034, 0.19, 0.299, 0.56, 0.719, 0.923],
    jumps: [
      [0.106, -1],
      [0.425, 1],
      [0.834, -1],
    ],
    trails: [
      [0.057, 22, 63],
      [0.159, 60, -4],
      [0.253, 0, -66],
      [0.535, -61, -18],
      [0.694, 50, 0],
      [0.799, -48, -28],
      [0.946, -60, 19],
    ],
    chains: [
      [0.213, -1],
      [0.598, 1],
      [0.868, 1],
    ],
    posts: [-0.078, 0.272, -0.58, 0.748, -0.968],
    herbs: [0.107, -0.424, 0.834],
    hazards: [0.14, 0.31, 0.561, 0.665, 0.786, 0.916],
    feature: "train",
    zones: [
      [0.276, 0.328],
      [0.638, 0.694],
      [0.744, 0.794],
    ],
    specials: [
      [0.286, 0],
      [0.64, 0],
      [0.768, 0],
    ],
  },
];
const sceneryNotes = routes.map((r) => r.tip);
let activeRoute = routes[0],
  routeScale = 1,
  mirror = false;
function fraction(d) {
  return (((d / lengthOfLap) % 1) + 1) % 1;
}
function branchAt(d) {
  const f = fraction(d);
  for (const branch of activeRoute.forks)
    if (f > branch[0] && f < branch[1]) return branch;
  return null;
}
function forkSize(d, branch = branchAt(d)) {
  if (!branch) return 0;
  const u = clamp((fraction(d) - branch[0]) / (branch[1] - branch[0]), 0, 1);
  return Math.sin(Math.PI * u) ** 2;
}
function inZone(d) {
  const t = fraction(d);
  return activeRoute.zones.some(([start, end]) => t >= start && t < end);
}
function chooseBranch(p, turn = 0) {
  const b = branchAt(p.d);
  const size = forkSize(p.d, b);
  if (!b || size < 0.014) {
    p.route = 0;
    return;
  }
  if (!p.route) {
    p.route = Math.sign(p.lane) || Math.sign(turn) || -b[2];
    const stat = p.route === b[2] ? "scenic" : "quick";
    p[stat] = (p[stat] || 0) + 1;
    if (!p.bot) burst(p, b[p.route === b[2] ? 6 : 5].toUpperCase() + "!");
  }
  const limit = 14 * Math.min(1, size * 14);
  if (p.lane * p.route < limit) {
    p.lane = limit * p.route;
    if (p.side * p.route < 0) {
      p.side *= -0.1;
      p.heading *= 0.08;
    }
  }
}
function submerged(d) {
  return clamp((SEA_LEVEL - profile(d, REEF).height) / 60, 0, 1);
}
function spaceTrack(id = course) {
  return id === 3 || id === ORBIT;
}
const ROAD_SCALE = 1.65,
  LANES = [-66, -22, 22, 66],
  EDGE = 78;
function dailyTrack(now = Date.now()) {
  return (Math.floor(now / 86400000) * 5 + 6) % tracks.length;
}
const gameModes = {
  race: {
    name: "Quick Race",
    icon: "🏁",
    tip: "First over the finish line wins.",
  },
  cup: {
    name: "Bubble Cup",
    icon: "🏆",
    tip: "Score points on three tracks. Highest total wins.",
  },
  chase: {
    name: "Beat Bubble",
    icon: "🐾",
    tip: "Beat the blue ghost in one lap. Same item order for everyone, every run.",
  },
  crown: {
    name: "Crown Chase",
    icon: "👑",
    tip: "Bop the wearer or race to the next crown every 6 seconds. Most crown time wins!",
  },
  dash: {
    name: "Dinner Dash",
    icon: "🐟",
    tip: "Collect the most food before time runs out. Jump for golden fish worth five!",
  },
};
// More experienced opponents pick a line earlier, spend less time holding
// an item and can take a better racing line through a corner.
const cpuLevels = [
  {
    name: "Cozy",
    pace: 0.884,
    look: 140,
    reaction: 0.23,
    accuracy: 0.62,
    useRate: 0.47,
  },
  {
    name: "Fast",
    pace: 0.986,
    look: 212,
    reaction: 0.135,
    accuracy: 0.83,
    useRate: 0.87,
  },
  {
    name: "Turbo",
    pace: 1.052,
    look: 276,
    reaction: 0.075,
    accuracy: 0.96,
    useRate: 1.38,
  },
];
let mode = "race",
  difficulty = 1,
  dashSeconds = 60,
  cup = null;
const cupPoints = [12, 9, 7, 5, 4, 3, 2, 1];
function newCup(first) {
  return {
    tracks: [0, 1, 2].map((i) => (first + i) % tracks.length),
    rounds: [],
    totals: new Map(),
  };
}
function cupStandings() {
  return [...cup.totals.values()].sort(
    (a, b) =>
      b.points - a.points ||
      b.wins - a.wins ||
      b.finishes - a.finishes ||
      a.time - b.time ||
      a.place - b.place,
  );
}
function scoreRound() {
  // The driver slot stays the same through reconnects and across all three races.
  if (cup.tracks[cup.rounds.length] !== course) return;
  const points = new Map();
  for (const p of drivers) {
    const earned = p.done ? cupPoints[p.rank - 1] : 0;
    const entry = cup.totals.get(p.slot) ?? {
      slot: p.slot,
      points: 0,
      wins: 0,
      finishes: 0,
      time: 0,
    };
    entry.place = p.rank;
    entry.points += earned;
    if (p.done) {
      entry.finishes++;
      if (p.rank === 1) entry.wins++;
      entry.time += p.done;
    }
    cup.totals.set(p.slot, entry);
    points.set(p.slot, earned);
  }
  cup.rounds.push(points);
}
// One-shot actions are requests. Only this simulation decides their target,
// range, time and result. A bump never changes room membership or controls.
let mischief = true;
let crown = null;
// The two karts that fought for the win, and a picture of it.
let photo = null;
const SUPER = 1.5;
const isTimed = (which = mode) => which === "dash" || which === "crown";
function pawPlay() {
  return (
    mode === "crown" || (mischief && mode !== "chase" && drivers.length >= 2)
  );
}
function raceArc(a, b) {
  const d = b.d - a.d;
  return d - Math.round(d / lengthOfLap) * lengthOfLap;
}
function separated(a, b) {
  return !!(a.route && b.route && a.route !== b.route);
}
function closeForPaw(a, b, finishing = false) {
  if (
    !b ||
    a === b ||
    b.done ||
    b.spin ||
    a.done ||
    b.recovery > 0 ||
    b.protectedFor > 0 ||
    separated(a, b)
  )
    return false;
  const gap = Math.abs(raceArc(a, b)),
    side = Math.abs(a.lane - b.lane);
  return (
    gap <= (finishing ? 103 : 80) &&
    side <= (finishing ? 68 : 55) &&
    Math.abs((a.lift || 0) - (b.lift || 0)) <= 16
  );
}
function pawTarget(p) {
  if (
    !pawPlay() ||
    p.done ||
    p.spin ||
    p.waitPaw > 0 ||
    p.swing > 0 ||
    p.v < 24 ||
    elapsed < 1.55
  )
    return null;
  let best = null,
    score = Infinity;
  for (const q of drivers) {
    if (
      !closeForPaw(p, q) ||
      q.guard > 0 ||
      q.shield > 0 ||
      q.giant > 0 ||
      q.attacker
    )
      continue;
    const d = raceArc(p, q);
    const cost =
      Math.abs(d) +
      Math.abs(q.lane - p.lane) * 0.55 +
      (d < 0 ? 17 : 0) -
      (q === crown?.owner ? 250 : 0);
    if (cost < score) {
      score = cost;
      best = q;
    }
  }
  return best;
}
function pawReadout(p) {
  if (!pawPlay() || p.done) return null;
  if (p.guard > 0) return "GUARD";
  if (p.attacker)
    return p.waitPaw > 0 || p.v < 24 || p.spin ? "DODGE" : "BLOCK";
  if (p.swing > 0) return "SWIPE";
  if (p.waitPaw > 0) return (Math.ceil(p.waitPaw * 10) / 10).toFixed(1);
  if (p.spin || p.v < 24 || elapsed < 1.55) return "PAW";
  return pawTarget(p) ? "BOP" : "GUARD";
}
function callPaw(p) {
  if (
    !pawPlay() ||
    p.done ||
    p.spin ||
    p.waitPaw > 0 ||
    p.swing > 0 ||
    p.v < 24 ||
    elapsed < 1.55
  )
    return;
  const target = p.attacker ? null : pawTarget(p);
  if (!target) {
    p.guard = 1.05;
    p.waitPaw = 3.4;
    p.pawFlash = 0.46;
    if (!p.bot) tone(780, 0.15, 1210);
    return;
  }
  p.swing = 0.64;
  p.targetPaw = target;
  p.pawDir = Math.sign(target.lane - p.lane) || 1;
  target.attacker = p;
  target.willBlock =
    target.bot && Math.random() < [0.09, 0.32, 0.55][difficulty];
  p.waitPaw = mode === "crown" ? 3.65 : 4.9;
  if (!target.bot || !p.bot) tone(440, 0.18, 720, "triangle");
}
function setCrown(p) {
  crown.owner = p;
  crown.idle = 0;
  crown.lastChange = elapsed;
  crown.transfers++;
  p.captures++;
  p.protectedFor = Math.max(1.65, p.protectedFor || 0);
  if (!p.bot) tone(740, 0.32, 1480, "triangle");
  burst(p, "CROWN MINE!");
}
function resolvePaw(p) {
  const q = p.targetPaw;
  p.targetPaw = null;
  if (!q) return;
  if (q.attacker === p) q.attacker = null;
  p.pawFlash = 0.43;
  if (p.done || q.done || p.spin || !closeForPaw(p, q, true)) {
    if (!p.done) burst(p, "MISSED!");
    return;
  }
  if (q.guard > 0 || q.shield > 0 || q.giant > 0) {
    q.blocks++;
    q.pawFlash = 0.48;
    q.boost = Math.max(q.boost, 0.74);
    q.protectedFor = 1.1;
    burst(q, "PAW BLOCK!");
    burst(p, "BLOCKED!");
    if (!p.bot || !q.bot) tone(520, 0.21, 1175);
    return;
  }
  p.bops++;
  q.protectedFor = 2.15;
  q.nudge = p.pawDir * 146;
  q.bumpDir = p.pawDir;
  q.hop = 0.3;
  q.v *= 0.69;
  q.bopped = 0.43;
  p.boost = Math.max(0.54, p.boost);
  const snacks = Math.min(q.treats, mode === "dash" ? 2 : 1);
  p.treats += snacks;
  q.treats -= snacks;
  p.stolen += snacks;
  q.lost += snacks;
  burst(q, crown?.owner === q ? "CROWN STOLEN!" : "BOPPED!");
  burst(p, snacks ? "BOP! +" + snacks : "BOP!");
  if (crown?.owner === q) setCrown(p);
  if (!p.bot || !q.bot) {
    tone(320, 0.14, 74, "triangle");
    if (typeof meow === "function") meow(true);
  }
}
function tickPaws(dt) {
  if (
    drivers.length < 2 ||
    mode === "chase" ||
    drivers[0].waitPaw === undefined
  )
    return;
  const enabled = pawPlay();
  // All decisions precede all contacts. Blocking on the final tick works
  // for either side, independently of rank or which phone joined first.
  for (const p of drivers) {
    if (p.done) continue;
    for (const k of [
      "bopped",
      "waitPaw",
      "pawFlash",
      "guard",
      "protectedFor",
      "draftLock",
    ])
      p[k] = Math.max(0, (p[k] || 0) - dt);
    if (enabled) {
      if (!p.bot) {
        const pad = players.get(p.id);
        if (pad?.paw) {
          pad.paw = false;
          if (pad.online) callPaw(p);
        }
      } else if (!p.waitPaw && !p.swing && !p.spin && elapsed > 1.9) {
        if (p.attacker) {
          if (p.willBlock && p.attacker.swing < 0.26) callPaw(p);
        } else if (elapsed >= (p.pawCheck || 0)) {
          p.pawCheck = elapsed + 0.18 + Math.random() * 0.12;
          const target = pawTarget(p);
          const rate =
            mode === "crown" && target === crown?.owner
              ? [0.34, 0.69, 0.94]
              : [0.034, 0.109, 0.22];
          if (target && Math.random() < rate[difficulty]) callPaw(p);
        }
      }
    }
    // A sustained tow behind another kart gives a passing opportunity.
    if (p.v > 120 && !p.charge && !p.spin && !p.draftLock && !p.airtime) {
      const inWake = drivers.some((q) => {
        if (
          q === p ||
          q.done ||
          q.v < 105 ||
          separated(q, p) ||
          Math.abs(q.lane - p.lane) > 23
        )
          return false;
        const d = raceArc(p, q);
        return d > 39 && d < 183;
      });
      p.draft = clamp((p.draft || 0) + (inWake ? 1 : -2.25) * dt, 0, 0.86);
      if (p.draft >= 0.86) {
        p.boost = Math.max(1.03, p.boost);
        p.draftLock = 3.1;
        p.draft = 0;
        p.passes = (p.passes || 0) + 1;
        burst(p, "SLIPSTREAM!");
        if (!p.bot) tone(290, 0.28, 960, "triangle");
      }
    } else p.draft = 0;
  }
  for (const p of drivers) {
    if (!(p.swing > 0)) continue;
    p.swing = Math.max(0, p.swing - dt);
    if (!p.swing) resolvePaw(p);
  }
}
const CROWN_LIMIT = 6;
function crownLeft() {
  return crown?.owner
    ? Math.max(0, CROWN_LIMIT - (elapsed - crown.lastChange))
    : 0;
}
function tickCrown(dt, front) {
  if (!crown) return;
  const owner = crown.owner;
  if (!owner) {
    let first;
    for (const p of drivers)
      if (p.d >= crown.d && (!first || p.d > first.d)) first = p;
    if (first) setCrown(first);
    return;
  }
  // Even perfect blocks cannot stall a match. Every six seconds the crown
  // jumps ahead, giving everyone a new chance to get it by racing well.
  crown.idle = owner.v < 39 ? crown.idle + dt : 0;
  if (crown.idle > 1.55 || front - owner.d > 465 || !crownLeft()) {
    burst(owner, "CROWN AWAY!");
    tone(960, 0.21, 510, "triangle");
    crown.owner = null;
    crown.d = front + 185;
    return;
  }
  if (owner.v >= 39)
    owner.royalTime += Math.min(dt, elapsed - crown.lastChange);
}
function crownSpeed(p, front) {
  if (!crown?.owner) return 1;
  if (p === crown.owner) return 0.895;
  const behind = crown.owner.d - p.d;
  if (behind > 0) return 1 + Math.min(0.27, behind * 0.00087);
  return front === p.d ? 0.926 : 0.995;
}

function remainingTime() {
  const seconds = Math.max(0, Math.ceil(dashSeconds - Math.max(0, elapsed)));
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}
function progressText(p) {
  if (mode === "crown")
    return remainingTime() + " · 👑 " + p.royalTime.toFixed(1) + "s";
  if (mode === "chase") return paceText(p);
  if (mode === "dash") return remainingTime() + " · 🐟 " + p.treats;
  const lap = clamp(1 + Math.floor(p.d / lengthOfLap), 1, laps);
  return (
    (mode === "cup" ? "🏆 " + (cup.rounds.length + 1) + "/3 · " : "") +
    "Lap " +
    lap +
    "/" +
    laps
  );
}
const characters = [
  "Bubble",
  "Quackers",
  "Toast",
  "Bao",
  "Pickles",
  "Bun Solo",
  "Waffles",
  "Beans",
];
const colors = [
  "#ff473f",
  "#1386ff",
  "#ffb000",
  "#ac59ed",
  "#0ac782",
  "#ff5ca8",
  "#05ccd9",
  "#9f6b54",
];
const faces = ["🐱", "🐥", "🐯", "🐼", "🐸", "🐰", "🐨", "🐵"];
const items = [
  "",
  "💨 Zoomies",
  "😼 Mega Meow",
  "📦 Box Trap",
  "🫧 Bubble Shield",
  "⚡ Triple Zoom",
  "🌿 Catnip",
  "🦁 Big Floof",
  "🧶 Yarn Toss",
  "💤 Catnap",
  "🐾 Nine Lives",
  "🐠 Fish Heist",
  "🎨 Paint Paws",
];
const itemTips = [
  "",
  "Speed burst",
  "Spin nearby rivals",
  "Drop a box behind you",
  "Block spins for 5s",
  "Three speed bursts",
  "Attract food for 8s",
  "Grow and bump rivals",
  "Chase the next kart",
  "Slow the pack ahead",
  "Protected turbo",
  "Swipe up to 3 treats",
  "Paint rivals’ screens",
];
function itemName(p) {
  if (p.roll > 0)
    return (
      items[1 + (Math.floor(p.roll * 15) % (items.length - 1))].split(" ")[0] +
      " ?"
    );
  return p.item === 5 ? "⚡ Zoom ×" + p.charges : items[p.item];
}
function pickup(p) {
  if (mode === "chase") {
    // Predictable, non-attacking items. Everyone gets the same opportunities.
    const sequence = [1, 6, 5, 4, 1, 7, 5, 10];
    p.item = sequence[p.boxes++ % sequence.length];
    p.charges = p.item === 5 ? 3 : 1;
    p.roll = 0.82;
    return;
  }
  const leader = [1, 2, 3, 3, 4, 4, 6, 8, 12],
    middle = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12],
    behind = [1, 5, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12];
  const pool =
    !pawPlay() || !drivers.some((q) => q !== p && !q.done)
      ? [1, 1, 4, 5, 6, 7, 10]
      : p.rank === 1
        ? leader
        : p.rank > drivers.length * 0.65
          ? behind
          : middle;
  p.item = pool[Math.floor(Math.random() * pool.length)];
  p.charges = p.item === 5 ? 3 : 1;
  p.roll = 0.82;
}
const W = 1440,
  H = 810,
  TAU = Math.PI * 2,
  clamp = (v, l, h) => Math.max(l, Math.min(h, v));
let bowl;
let ctx,
  road,
  lengthOfLap,
  drivers,
  objects,
  effects,
  elapsed,
  finished,
  animation,
  clock,
  lastStatus,
  nextNote;
function circle(x, y, r, c) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}
function box(x, y, w, h, r, c) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}
function label(t, x, y, size, c = "white") {
  ctx.fillStyle = c;
  ctx.font = size + "px Title";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(t, x, y);
}
// Smooth the circuit before measuring distance so the inside curb never doubles
// back on itself. The thumbnail uses the same centre line scaled to fit.
function makeRoad(nodes) {
  const index = tracks.findIndex((t) => t.at(-1) === nodes);
  activeRoute = routes[index] ?? routes[0];
  routeScale = activeRoute.scale;
  if ([1, 4, 6].includes(index))
    nodes = [nodes[0], ...nodes.slice(1).reverse()];
  nodes = nodes.map(([x, z]) => [
    720 + (x - 720) * ROAD_SCALE * routeScale * (mirror ? -1 : 1),
    405 + (z - 405) * ROAD_SCALE * routeScale,
  ]);

  const pts = [],
    n = nodes.length;
  let dist = 0;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 160; j++) {
      let t = j / 160;
      let [x, y] = [0, 1].map((k) => {
        let [a, b, c, d] = [-1, 0, 1, 2].map((v) => nodes[(i + v + n) % n][k]);
        return (
          b +
          0.5 *
            t *
            (c -
              a +
              t * (2 * a - 5 * b + 4 * c - d + t * (3 * b - a - 3 * c + d)))
        );
      });
      if (pts.length) dist += Math.hypot(x - pts.at(-1).x, y - pts.at(-1).y);
      pts.push({ x, y, dist });
    }
  const segments = pts.length;
  function measure() {
    dist = 0;
    for (let i = 0; i < segments; i++) {
      pts[i].dist = dist;
      const next = pts[(i + 1) % segments];
      dist += Math.hypot(next.x - pts[i].x, next.y - pts[i].y);
    }
  }
  measure();
  // Resample by distance so short corners get the same filtering as straights.
  const raw = [...pts, { ...pts[0], dist }];
  for (let i = 0, j = 1; i < segments; i++) {
    const d = (dist * i) / segments;
    while (raw[j].dist < d) j++;
    const a = raw[j - 1],
      b = raw[j],
      t = (d - a.dist) / (b.dist - a.dist);
    pts[i] = { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
  }
  // Periodic moving averages give the ribbon continuous, rounded bends.
  const radius = Math.round((segments * 155) / dist);
  for (let pass = 0; pass < 3; pass++) {
    const old = pts.slice();
    let x = 0,
      y = 0;
    for (let j = -radius; j <= radius; j++) {
      const p = old[(j + segments) % segments];
      x += p.x;
      y += p.y;
    }
    for (let i = 0; i < segments; i++) {
      pts[i] = { x: x / (radius * 2 + 1), y: y / (radius * 2 + 1) };
      const enter = old[(i + radius + 1) % segments],
        leave = old[(i - radius + segments) % segments];
      x += enter.x - leave.x;
      y += enter.y - leave.y;
    }
  }
  measure();
  lengthOfLap = Math.round(dist);
  pts.push({ ...pts[0], dist });
  let j = 1;
  road = Array.from({ length: lengthOfLap }, (_, i) => {
    const d = (i * dist) / lengthOfLap;
    while (pts[j].dist < d) j++;
    const a = pts[j - 1],
      b = pts[j],
      t = (d - a.dist) / (b.dist - a.dist);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  });
  road.forEach((p, i) => {
    const a = road[(i + lengthOfLap - 7) % lengthOfLap],
      b = road[(i + 7) % lengthOfLap];
    p.a = Math.atan2(b.y - a.y, b.x - a.x);
  });
}
function at(d, lane = 0) {
  const index = ((d % lengthOfLap) + lengthOfLap) % lengthOfLap,
    i = Math.floor(index),
    t = index - i;
  const a = road[i],
    b = road[(i + 1) % lengthOfLap];
  const p = {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    a: a.a + Math.atan2(Math.sin(b.a - a.a), Math.cos(b.a - a.a)) * t,
  };
  return {
    x: p.x - Math.sin(p.a) * lane,
    y: p.y + Math.cos(p.a) * lane,
    a: p.a,
  };
}
function paint(track, mini = false, outline = false) {
  const [, sea, sand, grass, tree, prop, flower, nodes] = tracks[track];
  const raceRoad = road,
    raceRoute = activeRoute,
    raceScale = routeScale,
    raceLength = lengthOfLap;
  if (mini) makeRoad(nodes);
  const canvas = document.createElement("canvas");
  canvas.width = W * (mini ? 1 : 3);
  canvas.height = H * (mini ? 1 : 3);
  ctx = canvas.getContext("2d");
  ctx.scale(mini ? 1 : 3, mini ? 1 : 3);
  ctx.translate(720, 405);
  ctx.scale(1 / (ROAD_SCALE * routeScale), 1 / (ROAD_SCALE * routeScale));
  ctx.translate(-720, -405);
  let seed = 42,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  box(-W, -H, W * 3, H * 3, 0, sea);
  for (let i = 0; i < 500; i++)
    box(
      rand() * W * 2 - 720,
      rand() * H * 2 - 405,
      rand() * 30 + 3,
      3,
      2,
      "#ffffff65",
    );
  const path = new Path2D();
  road.forEach(({ x, y }, i) => {
    if (i % 4 === 0) path.lineTo(x, y);
  });
  path.closePath();
  ctx.lineJoin = "round";
  function stroke(w, c, dash = []) {
    ctx.lineWidth = w;
    ctx.strokeStyle = c;
    ctx.setLineDash(dash);
    ctx.stroke(path);
  }
  stroke(340, "#ffffff7a");
  stroke(320, "#ffffffbf");
  stroke(305, sand);
  stroke(290, "#38744855");
  stroke(280, grass);
  ctx.fillStyle = grass;
  ctx.fill(path);
  if (!mini)
    for (let i = 0; i < 650; i++) {
      let x = rand() * W,
        y = rand() * H;
      if (!ctx.isPointInPath(path, x, y)) continue;
      circle(x, y, rand() * 10 + 3, "#ffffff26");
    }
  if (!mini) return canvas;
  if (outline) {
    ctx.clearRect(-W, -H, W * 3, H * 3);
    stroke(144, "#071737");
    stroke(76, "#ffffff");
    road = raceRoad;
    lengthOfLap = raceLength;
    activeRoute = raceRoute;
    routeScale = raceScale;
    return canvas;
  }
  stroke(155, "#17254d66");
  stroke(146, "#28375b");
  stroke(140, "#fff7e4");
  stroke(140, "#f44b51", [23, 23]);
  stroke(121, "#354056");
  stroke(113, "#59647a");
  stroke(1.7, "#ecf4ff80", [15, 18]);
  ctx.setLineDash([]);
  ctx.save();
  let p = at(0);
  ctx.translate(p.x, p.y);
  ctx.rotate(p.a);
  for (let i = -1; i < 2; i++)
    for (let j = -6; j < 6; j++)
      box(i * 10 - 5, j * 10, 10, 10, 0, (i + j) % 2 ? "white" : "#102451");
  ctx.restore();
  road = raceRoad;
  activeRoute = raceRoute;
  routeScale = raceScale;
  lengthOfLap = raceLength;
  return canvas;
}
// The road mesh, collision surface and chase camera share this continuous profile.
const RAMP_LENGTH = 65,
  RAMP_HEIGHT = 13;
function profile(d, track) {
  const t = (d / lengthOfLap) * TAU;
  const bend = at(d + 115).a - at(d - 115).a;
  const bank =
    -(spaceTrack(track) ? 0.54 : 0.32) *
    Math.tanh(Math.atan2(Math.sin(bend), Math.cos(bend)) * 1.12);
  let height =
    track === 3
      ? 195 + 128 * Math.cos(t - 0.58) + 22 * Math.sin(3 * t)
      : 99 + 38 * Math.sin(2 * t + track) + 18 * Math.sin(4 * t - track);
  if (track === 0)
    height = 69 + 22 * Math.sin(2 * t) + 14 * Math.cos(4 * t + 0.4);
  if (track === 1)
    height =
      188 +
      113 * Math.cos(t - 0.21) +
      41 * Math.sin(2 * t + 0.6) +
      18 * Math.cos(5 * t);
  if (track === 2) height = 125 + 44 * Math.sin(4 * t) + 21 * Math.cos(6 * t);
  if (track === 4)
    height = 190 + 77 * Math.sin(2 * t - 0.56) + 54 * Math.cos(3 * t + 0.65);
  if (track === 5)
    height = 111 + 39 * Math.cos(3 * t - 0.42) + 18 * Math.sin(5 * t);
  if (track === REEF) {
    const f = (((d / lengthOfLap) % 1) + 1) % 1;
    const slope = (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x, 0, 1));
    const trench = slope((f - 0.075) / 0.186) - slope((f - 0.66) / 0.208);
    height =
      276 - 193 * trench + 13 * Math.sin(4 * t + 0.7) + 6 * Math.sin(6 * t);
  } else if (track === ORBIT) {
    height =
      212 +
      96 * Math.sin(t + 0.3) -
      42 * Math.sin(3 * t) +
      15 * Math.sin(5 * t);
  } else if (track === DEN)
    height = 85 + 22 * Math.cos(3 * t) + 19 * Math.sin(5 * t);
  return { bank, height };
}
function surface(d, lane = 0, track = course, sideHint = 0) {
  const { bank, height } = profile(d, track);
  const side = Math.sign(lane || sideHint);
  const fork = side && branchAt(d);
  const t = forkSize(d, fork);
  const offset = fork ? side * t * fork[3] : 0;
  const climb = fork ? t * (side === fork[2] ? fork[4] : -7) : 0;
  const p = at(d, lane * Math.cos(bank) + offset);
  return { ...p, bank, h: height + climb + lane * Math.sin(bank) };
}
function courseObjects() {
  const result = [],
    r = activeRoute;
  const add = (type, f, lane, extra) =>
    result.push({ type, d: f * lengthOfLap, lane, ...extra });
  for (const f of r.boxes) for (const lane of LANES) add("box", f, lane);
  for (const [f, side] of r.jumps) {
    add("ramp", f, side * 44);
    if (mode === "dash") add("gold", f + 56 / lengthOfLap, side * 44);
    if (course === ORBIT) add("fuel", f + 85 / lengthOfLap, side * 44);
  }
  for (const f of r.herbs) add("catnip", Math.abs(f), Math.sign(f) * 46);
  for (const f of r.posts) add("scratch", Math.abs(f), Math.sign(f) * 68);
  for (const [f, start, end] of r.trails) {
    for (let j = 0; j < 5; j++)
      add(
        "food",
        f + ((j - 2) * 31) / lengthOfLap,
        start + (end - start) * (0.5 - 0.5 * Math.cos((Math.PI * j) / 4)),
      );
  }
  for (const [a, b, side] of r.forks) {
    const d = r.jumps.find(([f]) => f > a && f < b)[0];
    for (let i = 0; i < 5; i++)
      add("food", d - (86 + 32 * i) / lengthOfLap, side * 44);
  }
  for (const f of r.hazards) add("ball", f, 0);
  r.chains.forEach(([f, sign], section) => {
    for (let ring = 0; ring < 3; ring++)
      add("ring", f + (ring * 80) / lengthOfLap, sign * (ring - 1) * 34, {
        section,
        ring,
      });
  });
  for (const [i, [f, lane]] of (r.specials || []).entries())
    add(r.feature, f, lane, { index: i });
  return result;
}
function movingLane(o, time) {
  if (o.type === "star") return Math.sin(time * 0.78 + o.index * 1.89) * 63;
  if (o.type === "train") return Math.sin(time * 1.59 + o.index * 2) * 67;
  return (
    63 *
    Math.sin(time * (course === DEN ? 1.8 : course === 1 ? 0.94 : 1.12) + o.d)
  );
}
function trackPickup(o, p, lap) {
  const ai = p.bot;
  if (o.type === "train" || o.type === "ball") {
    // A player can bump a toy only once per pass, even when stopped on top of it.
    (o.collected ??= {})[p.slot] = lap;
    if (!p.shield && !p.giant && !p.spin) {
      p.side = p.lane >= o.lane ? 87 : -87;
      p.v *= o.type === "train" ? 0.54 : 0.7;
      p.hop = 0.3;
      burst(
        p,
        ["SNIP!", "BRRR!", "", "", "DUST UP!", "", "", "", "BOING!"][course] ||
          "BOING!",
      );
      if (!ai) tone(180, 0.26, 640, "triangle");
    }
    return;
  }
  (o.collected ??= {})[p.slot] = lap;
  p.specials++;
  if (o.type === "jelly") {
    p.lift = 3;
    p.airtime = 1 / 90;
    p.altitude = surface(p.d, p.lane).h + 3;
    p.gravity = 355;
    p.rise =
      102 +
      ((surface(p.d + 5, p.lane).h - surface(p.d - 5, p.lane).h) * p.v) / 10;
    p.jumps++;
    burst(p, "JELLY HOP!");
  } else if (o.type === "lantern") {
    p.lanterns++;
    feedBubble(p);
    if (p.lanterns % 3) {
      burst(p, "LANTERNS " + (p.lanterns % 3) + "/3");
      if (!ai) tone(p.lanterns % 3 === 1 ? 659 : 831, 0.35, 990, "triangle");
      return;
    }
    p.boost = Math.max(p.boost, 2.4);
    p.boosts++;
    burst(p, "LANTERNS LIT!");
  } else {
    if (o.type === "fuel") {
      p.shield = Math.max(p.shield, 2.6);
      feedBubble(p, 2);
    }
    if (o.type === "bubble") {
      p.magnet = Math.max(p.magnet, 1.65);
      p.hop = 0.3;
    }
    if (o.type === "star") {
      feedBubble(p, 2);
      p.shield = Math.max(1.8, p.shield);
    }
    p.boosts++;
    p.boost = Math.max(
      p.boost,
      o.type === "fuel" ? 2 : o.type === "star" ? 1.14 : 0.99,
    );
    burst(
      p,
      { fuel: "IGNITION!", star: "STAR RUSH!", bubble: "JET STREAM!" }[o.type],
    );
  }
  if (!ai) tone(590, 0.32, 1280, "triangle");
}
function jump(p, dt, travel) {
  p.lift ??= 0;
  p.rise ??= 0;
  if (p.airtime > 0) {
    p.airtime += dt;
    // Integrate in world space so landing time follows the slope under the kart.
    const gravity = p.gravity ?? 360;
    p.altitude += p.rise * dt - 0.5 * gravity * dt * dt;
    p.rise -= gravity * dt;
    p.lift = p.altitude - surface(p.d, p.lane).h;
    if (p.lift <= 0) {
      p.lift = p.airtime = p.rise = 0;
      p.boost = Math.max(p.boost, 0.95);
      p.boosts++;
      burst(p, "LANDING BOOST!");
      if (!p.bot) tone(325, 0.27, 910);
    }
    return;
  }
  p.lift = 0;
  for (const ramp of objects) {
    if (ramp.type !== "ramp" || Math.abs(p.lane - ramp.lane) > 39) continue;
    const along = (p.d % lengthOfLap) - ramp.d;
    if (along < -RAMP_LENGTH || along > 0) continue;
    p.lift = RAMP_HEIGHT * (1 + along / RAMP_LENGTH);
    if (along + travel >= 0 && p.v > 20) {
      p.airtime = dt;
      p.altitude = surface(p.d, p.lane).h + RAMP_HEIGHT;
      p.gravity =
        course === ORBIT
          ? 233
          : course === REEF && submerged(p.d) > 0.5
            ? 250
            : 360;
      p.rise =
        (course === DEN ? 127 : 94) +
        ((surface(p.d + 6, p.lane).h - surface(p.d - 6, p.lane).h) * p.v) / 12;
      p.jumps = (p.jumps || 0) + 1;
      burst(
        p,
        course === ORBIT
          ? "MOON JUMP!"
          : course === DEN
            ? "POUNCE!"
            : course === REEF && p.gravity < 360
              ? "BUBBLE UP!"
              : "AIR TIME!",
      );
      if (!p.bot) tone(510, 0.25, 1120);
    }
  }
}

function makeGrid() {
  drivers = Array.from(players.values()).map((p) => ({ ...p }));
  for (
    let i = 0;
    mode !== "chase" && i < 8 && drivers.length < cpu + players.size;
    i++
  )
    if (!drivers.some((p) => p.slot === i))
      drivers.push({
        slot: i,
        name: drivers.some(
          (p) => p.name?.toLowerCase() === characters[i].toLowerCase(),
        )
          ? characters[i] + " AI"
          : characters[i],
        bot: true,
      });
  return drivers;
}
function resetRace() {
  makeRoad(tracks[course].at(-1));
  makeGrid();
  crown =
    mode === "crown"
      ? { owner: null, d: 175, idle: 0, transfers: 0, lastChange: 0 }
      : null;
  bowl = { total: 0, goal: 8 * players.size, until: 0 };
  drivers.forEach((p, i) =>
    Object.assign(p, {
      kit: p.bot
        ? (p.slot * 5 + course * 3 + (mirror ? 1 : 0)) % 6
        : p.kit || 0,
      d: -108 - 55 * Math.floor((drivers.length - 1 - i) / 4),
      charge: 0,
      super: 0,
      leadAt: 0,
      route: 0,
      scenic: 0,
      quick: 0,
      lanterns: 0,
      specials: 0,
      heading: 0,
      v: 0,
      lane: [-22, 22, -66, 66][i % 4],
      side: 0,
      item: 0,
      boxes: 0,
      bops: 0,
      blocks: 0,
      stolen: 0,
      lost: 0,
      passes: 0,
      royalTime: 0,
      captures: 0,
      attacker: null,
      targetPaw: null,
      waitPaw: 0,
      swing: 0,
      pawDir: 0,
      nudge: 0,
      bopped: 0,
      pawFlash: 0,
      protectedFor: 0,
      draft: 0,
      draftLock: 0,
      guard: 0,
      roll: 0,
      charges: 0,
      giant: 0,
      magnet: 0,
      slow: 0,
      paintTime: 0,
      paintBy: 0,
      hop: 0,
      boost: 0,
      spin: 0,
      shield: 0,
      treats: 0,
      scratches: 0,
      jumps: 0,
      drifts: 0,
      goldFish: 0,
      ringSets: 0,
      ringCombo: 0,
      spins: 0,
      meows: 0,
      boosts: 0,
      skill:
        cpuLevels[difficulty].pace *
          (mode === "dash" && difficulty === 0 ? 0.92 : 1) +
        (Math.random() - 0.5) * 0.06,
      decideAt: 0,
      aim: 0,
      rank: i + 1,
    }),
  );
  objects = [];
  effects = [];
  finished = [];
  photo = null;
  elapsed = -4.25;
  cancelAnimationFrame(animation);
  clock = performance.now();
  lastStatus = -1;
  nextNote = -3;
  objects = courseObjects();
  buildRace();
  clock = performance.now();
  animation = requestAnimationFrame(frame);
}
function burst(p, text) {
  effects.push({ driver: p, text, life: 1 });
}
// Food is shared across the family, but each kart can collect its own trail.
function feedBubble(p, amount = 1) {
  p.treats += amount;
  if (p.bot) return;
  bowl.total += amount;
  const note = [660, 784, 880, 988, 1175][(p.treats - 1) % 5];
  tone(note, 0.115, note * 1.25);
  if (bowl.total % bowl.goal >= amount) return;
  bowl.until = elapsed + 1.65;
  for (const q of drivers) {
    if (q.bot || q.done) continue;
    q.shield = Math.max(2.5, q.shield);
    q.boosts++;
  }
  if (typeof meow === "function") meow(true);
}
function familyBoost(p) {
  return elapsed >= 0 && !p.bot && !p.done && bowl?.until > elapsed;
}
function spin(p) {
  if (
    p.shield > 0 ||
    p.guard > 0 ||
    p.protectedFor > 0 ||
    p.giant > 0 ||
    p.spin > 0 ||
    p.recovery > 0
  )
    return;
  p.spins++;
  p.spin = 0.85;
  p.recovery = 1.85;
  p.v *= 0.36;
  burst(p, "💫 OOPS!");
  if (!p.bot) tone(260, 0.4, 55, "sawtooth");
}
function prankable(p, q) {
  return (
    p !== q &&
    !q.done &&
    !q.guard &&
    !q.giant &&
    !q.shield &&
    !q.protectedFor &&
    !q.recovery &&
    !separated(p, q)
  );
}
function use(p) {
  if (!p.item || p.roll > 0 || p.spin > 0) return;
  let n = p.item;
  p.item = 0;
  if (n === 1) {
    p.boost = Math.max(p.boost, 2.3);
    p.boosts++;
  }
  if (n === 2) {
    p.meows++;
    drivers.forEach((q) => {
      if (prankable(p, q) && Math.abs(raceArc(p, q)) < 310) spin(q);
    });
    if (typeof meow === "function") meow(false);
  }
  if (n === 3)
    objects.push({
      type: "carton",
      d: p.d - 45,
      lane: p.lane,
      expires: elapsed + 16,
    });
  if (n === 4) p.shield = 5;
  if (n === 5) {
    p.boost = Math.min(4, p.boost + 1.35);
    p.boosts++;
    if (--p.charges > 0) p.item = 5;
  }
  if (n === 6) p.magnet = 8;
  if (n === 7) p.giant = 5;
  if (n === 8) {
    const target = drivers.find((q) => q.rank === p.rank - 1 && !q.done);
    if (target)
      objects.push({
        type: "yarn",
        owner: p,
        target,
        d: p.d + 21,
        lane: p.lane,
        expires: elapsed + 5,
      });
    else {
      p.boost = Math.max(p.boost, 1.5);
      p.boosts++;
    }
  }
  if (n === 9)
    for (const q of drivers) {
      if (q.rank < p.rank && prankable(p, q)) {
        q.slow = 2.4;
        burst(q, "💤 Zzz…");
      }
    }
  if (n === 10) {
    p.boost = Math.max(p.boost, 3.8);
    p.shield = Math.max(p.shield, 4);
    p.boosts++;
  }
  if (n === 11 || n === 12) {
    const rivals = drivers
      .filter((q) => prankable(p, q) && q.rank < p.rank)
      .sort((a, b) => b.rank - a.rank);
    const victim = rivals.find((q) => q.treats > 0);
    if (n === 11 && victim) {
      const amount = Math.min(3, victim.treats);
      p.treats += amount;
      p.stolen += amount;
      victim.treats -= amount;
      victim.lost += amount;
      burst(victim, "FISH HEIST! −" + amount);
      burst(p, "+ " + amount + " TREATS!");
    } else if (n === 12 && rivals.length) {
      for (const q of rivals) {
        q.paintTime = 1.95;
        q.paintBy = p.slot;
        burst(q, "PAINT PAWS!");
      }
      burst(p, "SPLAT!");
    } else {
      p.boost = Math.max(p.boost, 1.65);
      p.boosts++;
      burst(p, "ZOOMIES!");
    }
    if (!p.bot) tone(740, 0.24, 290, "triangle");
    return;
  }
  burst(
    p,
    [
      "",
      "ZOOMIES!",
      "MEEEOOW!",
      "BOX TRAP!",
      "BUBBLE!",
      "ZAP!",
      "CATNIP!",
      "BIG FLOOF!",
      "YARN TOSS!",
      "CATNAP!",
      "NINE LIVES!",
    ][n],
  );
  if (!p.bot) tone(480, 0.2, 900);
}
function checkLaunch() {
  for (const p of drivers) {
    if (p.bot) continue;
    const input = players.get(p.id);
    const pressed = !!(
      input?.online &&
      input.gas &&
      !input.brake &&
      !input.auto
    );
    if (!pressed) p.launch = false;
    else if (!p.heldGas) p.launch = elapsed >= -1 && elapsed < 0;
    p.heldGas = pressed;
    if (elapsed >= 0 && p.launch) {
      p.boost = 1.25;
      p.boosts++;
      tone(410, 0.4, 1150);
      burst(p, "Purr-fect start!");
    }
  }
}
function cpuSteer(p, dt) {
  const level = cpuLevels[difficulty];
  if (elapsed >= (p.decideAt ?? 0)) {
    p.decideAt = elapsed + level.reaction;
    // The racers have different favourite lanes and don't all follow the same
    // line. Look ahead to the next bend, then choose a reachable pickup.
    const bend = at(p.d + 154).a - at(p.d + 20).a;
    const corner = Math.sin(bend) * [12, 33, 48][difficulty];
    let goal = corner + Math.sin(p.d * 0.006 + p.slot * 1.72) * 26;
    let best = -Infinity,
      danger = null;
    const visible = level.look + Math.max(0, p.v - 190) * 0.32;
    for (const o of objects) {
      let ahead = (((o.d - p.d) % lengthOfLap) + lengthOfLap) % lengthOfLap;
      if (
        ahead > visible ||
        o.cool > elapsed ||
        o.collected?.[p.slot] === Math.floor((p.d + ahead) / lengthOfLap)
      )
        continue;
      if (p.route && Math.sign(o.lane) !== p.route && branchAt(o.d)) continue;
      if (o.type === "ball" || o.type === "carton" || o.type === "train") {
        if (ahead < 110 && !p.shield && !p.giant) {
          const predicted =
            o.type !== "carton"
              ? movingLane(o, elapsed + ahead / Math.max(p.v, 100))
              : o.lane;
          if (Math.abs(predicted - p.lane) < 35) danger = predicted;
        }
        continue;
      }
      // Every lane gets a box. A driver can stay on their racing line for it.
      if (
        ![
          "food",
          "catnip",
          "ramp",
          "scratch",
          "ring",
          "jelly",
          "star",
          "lantern",
          "bubble",
          "fuel",
        ].includes(o.type)
      )
        continue;
      if (mode === "dash" && difficulty === 0 && o.type !== "food") {
        // A relaxed CPU follows its own lane instead of chasing every ramp
        // or magnet. The opportunity is the same for the whole approach.
        const sector = Math.floor(((p.d + ahead) * 18) / lengthOfLap);
        if ((sector * 5 + p.slot * 3 + course) % 7 > 1) continue;
      }
      if (o.type === "food" && p.magnet > ahead / Math.max(p.v, 100)) continue;
      // In Dinner Dash, each CPU chooses a line for the whole food trail.
      // Newer racers miss more lines, and sometimes commit to the other side.
      if (mode === "dash" && o.type === "food") {
        const trail = Math.floor(((p.d + ahead) * 6) / lengthOfLap);
        const focus = (trail * 7 + p.slot * 13 + course * 3) % 17;
        if (focus >= [3, 9, 14][difficulty]) continue;
      }
      const gap = Math.abs(o.lane - p.lane);
      const reach = o.type === "ramp" ? 39 : 19;
      if (gap > ahead * 0.62 + reach) continue;
      const dash = mode === "dash";
      const value =
        o.type === "ring"
          ? difficulty === 0
            ? 21
            : 82
          : o.type === "food"
            ? dash
              ? 105
              : 52
            : o.type === "catnip"
              ? dash
                ? 132
                : 102
              : o.type === "ramp"
                ? dash
                  ? 157
                  : 99
                : 91;
      const score =
        value - ahead * 0.36 - gap * 0.4 + 9 * Math.sin(p.slot * 10 + o.lane);
      if (score > best) {
        best = score;
        goal = o.lane;
      }
    }
    if (danger !== null && difficulty > 0) {
      // A short sidestep when the path of a bouncing yarn ball crosses ours.
      if (Math.abs(goal - danger) < 25) goal = danger + (danger > 0 ? -39 : 39);
    }
    const wobble =
      (1 - level.accuracy) * Math.sin(p.d * 0.014 + p.slot * 13) * 89;
    // Commit to one of the two roads before the divider. In Dinner Dash
    // experienced drivers prefer the food line, unless it is out of reach.
    const approach = branchAt(p.d + Math.min(visible, 166));
    if (approach && !p.route) {
      const high =
        (mode === "dash" && difficulty > 0) ||
        (p.slot + course + Math.floor(p.d / lengthOfLap)) % 3 === 0;
      goal = (high ? 1 : -1) * approach[2] * 46;
    }
    if (p.route && Math.sign(goal) !== p.route) goal = p.route * 44;
    if (crown?.owner && !p.route && Math.abs(raceArc(p, crown.owner)) < 240) {
      if (p !== crown.owner) goal = crown.owner.lane;
      else if (p.attacker) goal = p.lane < 0 ? 55 : -55;
    }
    p.aim = clamp(
      goal + wobble + (p.paintTime ? 18 * Math.sin(elapsed * 9 + p.slot) : 0),
      -70,
      70,
    );
  }
  // Account for lateral momentum instead of oscillating around the target.
  if (p.item && !p.roll && !p.spin) {
    const saveBoost = (p.item === 1 || p.item === 5) && p.boost > 0.5;
    const waitForPack =
      p.item === 2 &&
      !drivers.some((q) => q !== p && !q.done && Math.abs(q.d - p.d) < 310);
    if (
      !saveBoost &&
      Math.random() < dt * level.useRate * (waitForPack ? 0.3 : 1)
    )
      use(p);
  }
  return clamp((p.aim - p.lane - 0.18 * p.side) / 34, -1, 1);
}
function finishDriver(p, time) {
  p.done = time;
  p.item = p.roll = p.spin = p.charge = p.boost = p.slow = p.v = p.side = 0;
  finished.push(p);
}
function step(dt) {
  const countingDown = elapsed < 0;
  if (isTimed()) {
    if (elapsed >= dashSeconds) return;
    dt = Math.min(dt, dashSeconds - elapsed);
  }
  elapsed += dt;
  if (countingDown) checkLaunch();
  if (nextNote <= 0 && elapsed >= nextNote) {
    tone(nextNote ? 450 : 920, 0.2);
    nextNote++;
  }
  if (elapsed < 0) return;
  if (
    isTimed() &&
    Math.ceil(dashSeconds - elapsed) < Math.ceil(dashSeconds - elapsed + dt) &&
    dashSeconds - elapsed <= 5
  )
    tone(elapsed >= dashSeconds ? 960 : 630, 0.18);
  for (const o of objects)
    if (o.type === "yarn") {
      o.d += 355 * dt;
      o.lane += (o.target.lane - o.lane) * dt * 7;
      if (o.d >= o.target.d || o.target.done) {
        if (!o.target.done) spin(o.target);
        o.expires = -1;
      }
    }
  for (const o of objects)
    if (o.type === "ball" || o.type === "train" || o.type === "star")
      o.lane = movingLane(o, elapsed);
  const front = Math.max(...drivers.map((p) => p.d));
  tickPaws(dt);
  tickCrown(dt, front);
  for (let p of drivers) {
    if (p.done) continue;
    const input = players.get(p.id),
      ai = !!p.bot;
    if (!ai && !input?.online) {
      p.v = p.side = 0;
      continue;
    }
    let turn = input?.turn || 0;
    if (ai) turn = cpuSteer(p, dt);
    else if (input.use) {
      use(p);
      input.use = false;
    }
    const rolling = p.roll > 0;
    for (let k of [
      "boost",
      "super",
      "spin",
      "recovery",
      "shield",
      "giant",
      "magnet",
      "slow",
      "paintTime",
      "roll",
      "hop",
    ])
      p[k] = Math.max(0, (p[k] || 0) - dt);
    if (rolling && !p.roll) {
      burst(p, itemName(p));
      if (!ai) tone(820, 0.2, 1300);
    } else if (
      rolling &&
      !ai &&
      Math.floor(p.roll * 15) !== Math.floor((p.roll + dt) * 15)
    )
      tone(440 + p.roll * 470, 0.045);
    let bend = at(p.d + 12).a - at(p.d - 12).a;
    let curvature = Math.atan2(Math.sin(bend), Math.cos(bend)) / 24;
    const gas = ai || input.gas || input.auto,
      brake = !ai && input.brake;
    const zone = inZone(p.d);
    const ice = course === 1 && zone;
    const current = course === REEF && zone;
    const wind = course === 4 && zone;
    const syrup =
      course === 2 && zone && p.lane * Math.sin(p.d * 0.009) > 20 && !p.airtime;
    const drift = !ai && input.drift && p.v > 65 && !p.spin;
    if (drift && turn) {
      if (!p.charge) p.hop = 0.3;
      const before = p.charge;
      p.charge = Math.min(SUPER, p.charge + dt * (ice ? 2 : 1));
      if (before < SUPER && p.charge === SUPER) tone(880, 0.16, 1320);
    }
    if (!drift) {
      if (p.charge >= 0.5 && !p.spin && !brake) {
        // A longer slide pays out a stronger turbo.
        const big = p.charge >= SUPER;
        p.boost = Math.max(big ? 2.1 : 1.15, p.boost);
        if (big) p.super = 2.1;
        p.boosts++;
        p.drifts++;
        burst(p, big ? "SUPER TURBO!" : "DRIFT TURBO!");
        tone(380, big ? 0.5 : 0.3, big ? 1560 : 1040);
      }
      p.charge = 0;
    }
    // Track-relative steering with progressive assistance toward the outer curb.
    const assist = ai ? 1 : clamp(0.55 + Math.abs(p.lane) / 170, 0.55, 0.98);
    // Nudge back into the outer lane when steering is released at the curb.
    const recovery =
      !ai && Math.abs(turn) < 0.05
        ? Math.sign(p.lane) * Math.max(0, Math.abs(p.lane) - 54) * 0.006
        : 0;
    const targetHeading = p.spin
      ? 0
      : turn * (drift ? 0.91 : 0.66) - curvature * 38 * (1 - assist) - recovery;
    p.heading += (targetHeading - p.heading) * dt * (drift ? 4.4 : 7);
    const grip = ice
      ? 3.7
      : drift
        ? 4.5
        : current
          ? 6.2
          : course === 1
            ? 8
            : 11;
    p.side += (p.v * Math.sin(p.heading) - p.side) * Math.min(1, dt * grip);
    // Rolling currents lean the kart sideways at speed. A shield blocks the push.
    const push = wind
      ? Math.sin(6 * Math.PI * fraction(p.d) - 0.58) * 0.185
      : current
        ? Math.sin(0.006 * p.d) * 0.112
        : 0;
    p.lane += dt * (p.side + (p.shield ? 0 : p.v * push));
    if (p.nudge) {
      p.lane += dt * p.nudge;
      p.nudge *= Math.exp(-5.3 * dt);
      if (Math.abs(p.nudge) < 1) p.nudge = 0;
    }
    chooseBranch(p, turn);
    if (Math.abs(p.lane) > EDGE) {
      p.lane = Math.sign(p.lane) * EDGE;
      p.heading *= -0.28;
      p.side *= -0.25;
      p.v *= 1 - dt * (turn ? 2.1 : 0.5);
    }
    const fork = branchAt(p.d);
    const quick = fork && p.route === -fork[2];
    const fastLane = wind && Math.sign(p.lane) === Math.sign(push);
    const speed =
      (quick ? 1 + 0.19 * forkSize(p.d, fork) : 1) *
      (syrup && !p.shield
        ? 0.82
        : fastLane
          ? 1.23
          : ice
            ? 1.09
            : course === 3 && zone
              ? 1.115
              : 1) *
      (188 + Math.min(12, p.treats * 2) + Math.min(22, (front - p.d) * 0.045)) *
      crownSpeed(p, front) *
      (ai ? p.skill : 1) *
      (p.super ? 1.68 : p.boost || familyBoost(p) ? 1.55 : 1) *
      (p.spin ? 0.36 : 1) *
      (drift ? 0.93 : 1) *
      (p.slow ? 0.54 : 1) *
      (p.giant ? 1.13 : 1);
    p.v +=
      ((brake ? 0 : gas || p.boost ? speed : 0) - p.v) *
      dt *
      (brake ? 6 : gas || p.boost ? 2.05 : 1.3);
    if (p.v < 0.5 && !gas) p.v = 0;
    const travel =
      (p.v * Math.cos(p.heading) * dt) /
      clamp(1 - curvature * p.lane, 0.79, 1.21);
    jump(p, dt, travel);
    const lapBefore = Math.floor(p.d / lengthOfLap);
    p.d += travel;
    chooseBranch(p, turn);
    const lapNow = Math.floor(p.d / lengthOfLap);
    if (
      !isTimed() &&
      !ai &&
      lapNow > lapBefore &&
      lapNow > 0 &&
      lapNow < laps
    ) {
      burst(p, lapNow === laps - 1 ? "FINAL LAP!" : "LAP " + (lapNow + 1));
      tone(660, 0.25, 990);
    }
    for (let o of objects) {
      if (
        o.type === "ramp" ||
        (p.lift > 20 && !["food", "gold", "fuel", "ring"].includes(o.type)) ||
        (p.route && Math.sign(o.lane) !== p.route && branchAt(o.d)) ||
        ((o.type === "gold" || o.type === "fuel") && !p.airtime) ||
        o.type === "yarn" ||
        o.expires === -1 ||
        p.d < 0 ||
        o.cool > elapsed ||
        o.collected?.[p.slot] === lapNow ||
        o.taken?.[p.slot] > elapsed ||
        Math.abs(o.lane - p.lane) >
          (o.type === "gold" || o.type === "fuel"
            ? 40
            : o.type === "train"
              ? 32
              : ["ring", "star", "lantern", "bubble", "jelly"].includes(o.type)
                ? 27
                : p.magnet && o.type === "food"
                  ? 165
                  : p.giant
                    ? 27
                    : o.type === "box"
                      ? 23
                      : 19) ||
        Math.abs(
          ((((p.d - o.d) % lengthOfLap) + lengthOfLap * 1.5) % lengthOfLap) -
            lengthOfLap * 0.5,
        ) > 19
      )
        continue;
      if (o.type === "ring") {
        (o.collected ??= {})[p.slot] = lapNow;
        const series = lapNow * 3 + o.section;
        p.ringCombo =
          o.ring === 0
            ? 1
            : p.lastRings === series && p.ringCombo === o.ring
              ? o.ring + 1
              : 0;
        p.lastRings = series;
        if (p.ringCombo === 3) {
          p.ringSets++;
          p.boosts++;
          p.boost = Math.max(p.boost, 1.6);
          feedBubble(p, 3);
          burst(p, "TRIPLE RING! +3");
        }
        if (!ai)
          tone(
            [587, 740, 988][o.ring],
            0.24,
            p.ringCombo === 3 ? 1480 : undefined,
            "triangle",
          );
        continue;
      }
      if (
        [
          "ball",
          "train",
          "jelly",
          "bubble",
          "star",
          "fuel",
          "lantern",
        ].includes(o.type)
      ) {
        trackPickup(o, p, lapNow);
        continue;
      }
      if (["food", "catnip", "scratch", "gold"].includes(o.type)) {
        // A stopped kart cannot farm the same dish or retrigger a post.
        (o.collected ??= {})[p.slot] = lapNow;
        if (o.type === "gold") {
          p.goldFish++;
          feedBubble(p, 5);
          burst(p, "GOLD FISH +5!");
          if (!ai) tone(490, 0.38, 1470);
        } else if (o.type === "food") feedBubble(p);
        else if (o.type === "catnip") {
          p.magnet = Math.max(2.6, p.magnet);
          p.boost = Math.max(0.95, p.boost);
          p.boosts++;
          burst(p, "🌿 CATNIP!");
          if (!ai) tone(310, 0.28, 930);
        } else {
          p.scratches++;
          p.boosts++;
          p.boost = Math.max(p.boost, 1.35);
          p.hop = 0.3;
          o.hit = elapsed;
          burst(p, "🐾 SCRATCH!");
          if (!ai) tone(180, 0.2, 660, "triangle");
        }
        continue;
      }
      if (o.type === "box") {
        if (p.item) continue;
        pickup(p);
        (o.taken ??= {})[p.slot] = elapsed + 2;
      }
      if (o.type === "carton") {
        spin(p);
        o.expires = -1;
      }
      if (o.type !== "box") o.cool = elapsed + 1.7;
      if (!ai) tone(740, 0.12, 1200);
    }
    if (!isTimed() && p.d >= laps * lengthOfLap) {
      // Resolve close finishes by where each kart crossed within this physics step.
      finishDriver(
        p,
        elapsed - dt * clamp((p.d - laps * lengthOfLap) / travel, 0, 1),
      );
      if (!ai) tone(720, 0.32, 1350);
    }
  }
  objects = objects.filter((o) => {
    if (!o.expires || o.expires > elapsed) return true;
    o.mesh?.removeFromParent();
    return false;
  });
  for (let i = 0; i < drivers.length; i++)
    for (let q of drivers.slice(i + 1)) {
      let p = drivers[i],
        dx = p.d - q.d,
        dy = p.lane - q.lane;
      if (
        mode === "chase" ||
        p.done ||
        q.done ||
        (p.route && q.route && p.route !== q.route) ||
        Math.abs(p.lift - q.lift) > 16 ||
        Math.abs(dx) > 37 ||
        Math.abs(dy) > 29
      )
        continue;
      if (pawPlay() && p.giant && !q.giant) spin(q);
      if (pawPlay() && q.giant && !p.giant) spin(p);
      let force = (dy >= 0 ? 1 : -1) * dt * 70;
      p.lane += force;
      q.lane -= force;
      if (dx * (p.v - q.v) < 0) {
        let v = (q.v - p.v) * 0.45;
        p.v += v;
        q.v -= v;
      }
    }
  for (const p of drivers) {
    p.lane = clamp(p.lane, -EDGE, EDGE);
    if (!p.done) chooseBranch(p);
  }
  const places = new Map(drivers.map((p) => [p, p.rank]));
  drivers
    .sort((a, b) =>
      mode === "crown"
        ? b.royalTime - a.royalTime || b.captures - a.captures || b.d - a.d
        : mode === "dash"
          ? b.treats - a.treats || b.d - a.d
          : a.done || b.done
            ? (a.done || Infinity) - (b.done || Infinity)
            : b.d - a.d,
    )
    .forEach((p, i) => (p.rank = i + 1));
  const first = drivers[0];
  if (
    !isTimed() &&
    !first.bot &&
    !first.done &&
    places.get(first) > 1 &&
    first.d > (laps - 1) * lengthOfLap &&
    elapsed > first.leadAt
  ) {
    first.leadAt = elapsed + 4;
    burst(first, "YOU TOOK THE LEAD!");
    tone(520, 0.3, 1180);
  }
  if (isTimed() && elapsed >= dashSeconds) {
    for (const p of drivers) finishDriver(p, dashSeconds);
  }
  effects.forEach((e) => (e.life -= dt));
  effects = effects.filter((e) => e.life > 0);
}
// When two karts fight for the win, the last few metres run in slow motion.
// It slows the whole race, so nobody gains and the times stay honest.
function closeFinish() {
  if (isTimed() || mode === "chase" || drivers.length < 2) return null;
  const [a, b] = drivers,
    line = laps * lengthOfLap;
  if (b.done || (a.bot && b.bot) || b.spin) return null;
  if (a.done) return photo && elapsed - a.done < 0.3 ? photo : null;
  return line - a.d < 105 && a.d - b.d < 60 ? [a, b] : null;
}
function frame(now) {
  if (phase !== "race") return;
  let dt = Math.max(0, Math.min(0.12, (now - clock) / 1000));
  clock = now;
  const duel = closeFinish();
  if (duel) dt *= 0.3;
  while (dt > 0) {
    let t = Math.min(dt, 1 / 90);
    step(t);
    dt -= t;
    if (duel && !photo && finished.length) {
      photo = [finished[0], duel.find((p) => p !== finished[0])];
      photo.shot = finishPhoto(photo);
    }
  }
  draw();
  if (elapsed - lastStatus > 0.1 || lastStatus === -1) {
    lastStatus = elapsed;
    updateMix();
    drivers.forEach((p) => {
      let status = p.done
        ? "Finished!"
        : elapsed < 0
          ? players.get(p.id)?.auto
            ? "Auto-gas ON"
            : elapsed < -1
              ? "Hold gas on 1"
              : p.launch
                ? "Boost ready!"
                : "1 • GAS!"
          : progressText(p);
      if (!p.bot)
        send({
          type: "status",
          id: p.id,
          rank: p.rank,
          paw: pawReadout(p),
          crowned: crown?.owner === p,
          status,
          item: itemName(p),
          rolling: p.roll > 0,
          ready: !!p.item && !p.roll && !p.spin,
          tip: p.attacker
            ? p.waitPaw
              ? "Steer away!"
              : "Tap BLOCK!"
            : p.roll
              ? "Picking…"
              : itemTips[p.item] ||
                (p.draft > 0.1
                  ? "Hold this line!"
                  : p.guard
                    ? "Protected!"
                    : elapsed < 0 && pawPlay()
                      ? "Tap PAW to guard or bop"
                      : ""),
          treats: p.treats,
          party: familyBoost(p),
          magnet: p.magnet > 0,
          speed: p.done ? 0 : Math.round(p.v * 0.7),
        });
    });
  }
  if (finished.length === drivers.length) return results();
  animation = requestAnimationFrame(frame);
}
