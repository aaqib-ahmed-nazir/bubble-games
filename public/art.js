// Pictures for the game buttons. With no words on a button, a long press on a
// phone has nothing to select. The small caption is drawn by the stylesheet.
const Art = (() => {
  const line = (d, w = 6) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const cut = (d, w = 4) => `<path d="${d}" fill="none" stroke="#10245199" stroke-width="${w}" stroke-linecap="round"/>`;
  const fill = (d) => `<path d="${d}" fill="currentColor"/>`;
  const dot = (x, y, r, ry = r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="currentColor"/>`;
  const paw = dot(32, 43, 14, 11) + dot(13, 30, 5.5, 7.5) + dot(25, 17, 5.5, 8) + dot(39, 17, 5.5, 8) + dot(51, 30, 5.5, 7.5);
  const pictures = {
    gas: fill("M25 5h14a7 7 0 0 1 7 7l3 38a7 7 0 0 1-7 7H22a7 7 0 0 1-7-7l3-38a7 7 0 0 1 7-7z") + cut("M27 17h10M26 27h12M25 37h14M24 47h16"),
    brake: fill("M14 9h36a8 8 0 0 1 8 8v14a8 8 0 0 1-8 8H37v13a5 5 0 0 1-10 0V39H14a8 8 0 0 1-8-8V17a8 8 0 0 1 8-8z") + cut("M18 18v12M27 18v12M37 18v12M46 18v12"),
    item: line("M15 8h34a7 7 0 0 1 7 7v34a7 7 0 0 1-7 7H15a7 7 0 0 1-7-7V15a7 7 0 0 1 7-7z", 5) + line("M25 25a7 7 0 1 1 11 6c-3 2-4 3-4 6") + dot(32, 46, 3.6),
    drift: line("M12 56c2-14 24-14 24-28M28 58c2-14 24-14 24-28") + line("M27 21l9-11 9 11", 7),
    paw,
    guard: fill("M32 4l23 8v18c0 15-10 25-23 30C19 55 9 45 9 30V12z") + cut("M21 31l8 9 15-17", 6),
    dodge: line("M23 18L9 32l14 14M41 18l14 14-14 14M10 32h44", 7),
    aim: line("M32 13a19 19 0 1 0 0 38 19 19 0 0 0 0-38z") + line("M32 4v14M32 46v14M4 32h14M46 32h14") + dot(32, 32, 4),
    yarn: dot(31, 29, 23) + cut("M13 20c12-6 26-4 37 6M10 31c12-6 26-4 38 8M15 43c8-4 17-4 25 4M27 7c10 8 16 18 17 31") + line("M42 50c4 8 10 8 16 5", 5),
    throw: dot(41, 25, 17) + line("M19 21H6M21 35L9 41M31 47L20 58", 6),
    ball: dot(32, 32, 26) + cut("M6 32h52M32 6v52M14 13c12 11 12 27 0 38M50 13c-12 11-12 27 0 38"),
    dunk: dot(32, 14, 11) + line("M9 33h46", 7) + line("M15 36l6 22M49 36l-6 22M27 36l3 22M37 36l-3 22M18 47h28", 4),
    dash: fill("M38 2L11 36h16l-5 26 31-37H36z"),
    flap: fill("M5 15c18-10 42-8 54 4-5 5-10 6-15 6 1 3 3 4 6 5-5 6-11 6-16 4 1 4 3 6 6 7C28 50 10 42 5 15z") + cut("M16 21c8 1 16 2 24 4M18 29c5 1 9 3 14 5"),
    jump: line("M32 45V10M16 25L32 9l16 16", 8) + line("M12 57h40", 7),
    dive: line("M12 10l29 29M44 18v24H20", 8) + line("M10 57h44", 7),
    splat: dot(30, 33, 18, 16) + line("M20 24L11 13M37 20l5-12M46 38l11 5M24 46l-6 11M36 46l3 7", 8) + dot(10, 11, 5.5) + dot(43, 7, 5) + dot(58, 43, 5) + dot(17, 58, 4.5) + dot(56, 20, 4) + dot(6, 37, 3.5),
    meow: fill("M8 8l13 9a27 27 0 0 1 18 0l13-9c3 11 4 20 3 28-2 13-12 21-25 21S7 49 5 36C4 28 5 19 8 8z") + cut("M20 31v3M40 31v3M24 44c3 3 5 3 6 0 1 3 4 3 6 0", 5),
    torch: fill("M7 24h23l11-7v30l-11-7H7a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4z") + line("M49 32h11M48 20l9-6M48 44l9 6", 5) + cut("M15 32h7", 5),
    drop: fill("M14 5h36v25H14z") + cut("M32 6v23M15 17h34", 5) + line("M32 37v19M21 47l11 11 11-11", 7),
    pull: line("M30 14L13 32l17 18M52 14L35 32l17 18", 8),
    find: line("M27 8a19 19 0 1 0 0 38 19 19 0 0 0 0-38zM41 41l16 16", 8),
    ice: line("M32 5v54M9 18l46 28M55 18L9 46M24 9l8 7 8-7M24 55l8-7 8 7", 5),
    tick: line("M9 34l16 16 30-36", 10),
    sneak: `<g transform="translate(1 24) scale(.6)">${paw}</g><g transform="translate(26 0) scale(.6)">${paw}</g>`,
    home: fill("M32 5l28 25h-8v27H38V41H26v16H12V30H4z"),
    hand: fill("M18 34V15a4 4 0 0 1 8 0v12V9a4 4 0 0 1 8 0v18V11a4 4 0 0 1 8 0v18V17a4 4 0 0 1 8 0v24c0 12-7 19-17 19-9 0-13-4-17-11L8 37c-3-6 3-9 6-5z"),
  };
  const names = {
    GAS: "gas", BRAKE: "brake", ITEM: "item", DRIFT: "drift",
    PAW: "paw", BOP: "paw", SWIPE: "paw", GUARD: "guard", BLOCK: "guard", DODGE: "dodge",
    FIRE: "aim", YARN: "yarn", THROW: "throw", SHOOT: "ball", DUNK: "dunk", DASH: "dash", FLAP: "flap",
    JUMP: "jump", DIVE: "dive", SPLAT: "splat", MEOW: "meow", FLASH: "torch", DROP: "drop",
    "PULL!": "pull", "HEAVE!": "pull", "FOUND!": "find", "GOT IT!": "tick", FROZEN: "ice",
    "FREEZE!": "hand", "LET GO!": "hand", "HOLD TO SNEAK": "sneak", "HOLD TO RUN HOME": "home",
  };
  // An unknown label still shows, as the caption alone.
  function draw(e, label) {
    if (e.dataset.label === label) return;
    const name = Object.hasOwn(names, label) ? names[label] : "";
    e.classList.add("art");
    e.classList.toggle("plain", !name);
    e.classList.toggle("long", label.length > 8);
    e.dataset.label = label;
    e.innerHTML = name ? `<svg viewBox="0 0 64 64" aria-hidden="true">${pictures[name]}</svg>` : "";
  }
  return { draw, names };
})();
