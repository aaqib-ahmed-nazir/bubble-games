// Paw-casso. One player draws on their phone, the rest race to guess.
// Bubble takes a turn as well, so it works with just one player.
Party.add("draw", (G) => {
  const S = Stage.open({ sky: "#ffd9a0", fov: 28, reach: 16, sunAt: [-8, 15, 12], sun: 2.1, fill: 2, top: "#fff6e6", ground: "#f5b8a0" });
  S.cam(0, 5.6, 24, 0, 5, 0);
  const set = S.group(S.scene);
  S.shape(set, "cube", "#e5a36b", 0, -0.5, 0, 60, 1, 24);
  S.shape(set, "cube", "#ffcf8f", 0, 8, -8, 60, 22, 1);
  S.shape(set, "cube", "#ffffff", 0, 0.5, -7.4, 60, 1, 0.4);
  // Framed masterpieces, mostly paw prints.
  [[-10.6, 9.4, "#58b7ff"], [10.6, 9.4, "#ff7fc0"], [-10.4, 4.9, "#8fecc6"], [10.4, 4.9, "#ffd23d"]].forEach(([x, y, c], i) => {
    S.slab(set, "#8a4f22", x, y, -7.3, 3.6, 3.2, 0.4, 0.12);
    S.slab(set, c, x, y, -7.05, 3, 2.6, 0.2, 0.05);
    S.shape(set, "ball", "#14204a", x, y - 0.25, -6.9, 1, 0.8, 0.12);
    for (const [a, b] of [[-0.6, 0.35], [-0.22, 0.75], [0.22, 0.75], [0.6, 0.35]]) S.shape(set, "ball", "#14204a", x + a, y + b, -6.9, 0.36, 0.42, 0.12);
  });
  S.slab(set, "#94582f", -4.6, 3.6, -1.3, 0.4, 8.6, 0.4, 0.1, 0, 0, 0.1);
  S.slab(set, "#94582f", 4.6, 3.6, -1.3, 0.4, 8.6, 0.4, 0.1, 0, 0, -0.1);
  S.slab(set, "#b97a4b", 0, 1.95, -0.5, 10.6, 0.4, 0.9, 0.12);
  S.slab(set, "#ffffff", 0, 5.6, -0.95, 9.5, 7.2, 0.3, 0.12);
  S.fuse(set, true);
  const sheet = document.createElement("canvas");
  sheet.width = 800;
  sheet.height = 600;
  const g = sheet.getContext("2d");
  const skin = S.picture(sheet, { alpha: false });
  S.shape(S.scene, "plane", skin, 0, 5.6, -0.72, 9, 6.75, 1);
  const wipe = () => {
    g.fillStyle = "#fff";
    g.fillRect(0, 0, 800, 600);
    skin.map.needsUpdate = true;
  };
  wipe();
  const widths = [7, 15, 40];
  function stroke(points, c, w) {
    g.strokeStyle = Pad.inks[c];
    g.lineWidth = widths[w];
    g.lineCap = g.lineJoin = "round";
    g.beginPath();
    g.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
    if (points.length === 2) g.lineTo(points[0] + 0.1, points[1]);
    g.stroke();
    skin.map.needsUpdate = true;
  }
  // ---- Bubble's sketchbook -----------------------------------------------
  // o = ellipse (x y rx ry from to), l = line. First two numbers: ink, width.
  const o = (c, w, x, y, rx, ry = rx, a = 0, b = 360) => {
    const n = Math.max(10, Math.ceil(Math.abs(b - a) / 9));
    const p = Array.from({ length: n + 1 }, (_, i) => {
      const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
      return [x + Math.cos(t) * rx, y + Math.sin(t) * ry];
    });
    return { c, w, p: p.flat() };
  };
  const l = (c, w, ...p) => ({ c, w, p });
  const rays = (c, w, x, y, a, b, n, turn = 0) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i / n) * Math.PI * 2 + turn;
      return l(c, w, x + Math.cos(t) * a, y + Math.sin(t) * a, x + Math.cos(t) * b, y + Math.sin(t) * b);
    });
  const book = {
    Sun: [o(2, 2, 400, 300, 70), o(3, 2, 400, 300, 40), ...rays(2, 1, 400, 300, 125, 205, 10)],
    Snowman: [o(5, 1, 400, 430, 120), o(5, 1, 400, 235, 82), l(0, 2, 345, 150, 455, 150), l(0, 2, 370, 115, 430, 115), o(0, 1, 372, 220, 5), o(0, 1, 428, 220, 5), l(2, 1, 400, 245, 350, 258), o(0, 1, 400, 390, 5), o(0, 1, 400, 440, 5), l(8, 1, 290, 380, 200, 300), l(8, 1, 510, 380, 600, 300)],
    House: [l(8, 1, 250, 290, 250, 500, 550, 500, 550, 290), l(1, 1, 210, 300, 400, 140, 590, 300, 210, 300), l(8, 1, 365, 500, 365, 390, 435, 390, 435, 500), l(5, 1, 280, 340, 340, 340, 340, 390, 280, 390, 280, 340), l(5, 1, 470, 340, 525, 340, 525, 390, 470, 390, 470, 340)],
    Fish: [o(5, 1, 370, 300, 165, 95), l(5, 1, 530, 300, 640, 210, 640, 390, 530, 300), o(0, 1, 285, 275, 8), o(5, 0, 350, 300, 30, 60, -80, 80), l(5, 1, 350, 205, 410, 150, 440, 215)],
    Cat: [o(2, 1, 400, 320, 150, 130), l(2, 1, 275, 245, 270, 120, 355, 198), l(2, 1, 445, 198, 530, 120, 525, 245), o(0, 1, 345, 300, 10), o(0, 1, 455, 300, 10), l(7, 1, 388, 345, 412, 345, 400, 360, 388, 345), o(0, 0, 378, 368, 22, 18, 0, 170), o(0, 0, 422, 368, 22, 18, 10, 180), l(0, 0, 320, 350, 200, 330), l(0, 0, 320, 365, 200, 380), l(0, 0, 480, 350, 600, 330), l(0, 0, 480, 365, 600, 380)],
    "Christmas tree": [l(4, 1, 400, 110, 300, 250, 500, 250, 400, 110), l(4, 1, 400, 200, 260, 370, 540, 370, 400, 200), l(4, 1, 400, 310, 220, 490, 580, 490, 400, 310), l(8, 2, 400, 510, 400, 550), o(1, 1, 360, 330, 8), o(5, 1, 440, 420, 8), o(3, 1, 330, 440, 8), o(6, 1, 410, 235, 8), o(3, 2, 400, 95, 8)],
    Star: [l(3, 1, 400, 100, 455, 245, 610, 250, 490, 350, 530, 500, 400, 415, 270, 500, 310, 350, 190, 250, 345, 245, 400, 100)],
    Heart: [l(1, 1, 400, 480, 260, 350, 205, 260, 225, 175, 300, 145, 365, 175, 400, 240, 435, 175, 500, 145, 575, 175, 595, 260, 540, 350, 400, 480)],
    Car: [l(1, 1, 180, 400, 180, 310, 270, 295, 330, 210, 480, 210, 540, 295, 630, 315, 630, 400, 180, 400), o(0, 1, 280, 410, 45), o(0, 1, 530, 410, 45), l(5, 1, 305, 290, 345, 235, 395, 235, 395, 290, 305, 290), l(5, 1, 420, 235, 470, 235, 505, 290, 420, 290, 420, 235)],
    Boat: [l(8, 1, 190, 390, 260, 490, 540, 490, 610, 390, 190, 390), l(8, 1, 400, 390, 400, 120), l(1, 1, 415, 130, 570, 350, 415, 350, 415, 130), l(5, 0, 120, 530, 200, 510, 280, 530, 360, 510, 440, 530, 520, 510, 600, 530, 680, 510)],
    Balloon: [o(1, 1, 400, 230, 110, 135), l(1, 1, 385, 365, 415, 365, 400, 345, 385, 365), l(0, 0, 400, 370, 380, 420, 420, 470, 390, 530), o(7, 1, 365, 180, 22, 34, 170, 280)],
    "Ice cream": [l(8, 1, 320, 300, 400, 530, 480, 300, 320, 300), o(7, 1, 400, 240, 95, 85, 160, 380), o(1, 1, 400, 140, 18), l(8, 0, 350, 310, 425, 440), l(8, 0, 450, 310, 375, 440)],
    Flower: [...[0, 60, 120, 180, 240, 300].map((a) => o(7, 1, 400 + Math.cos((a * Math.PI) / 180) * 75, 220 + Math.sin((a * Math.PI) / 180) * 75, 38)), o(3, 2, 400, 220, 16), l(4, 1, 400, 330, 400, 540), o(4, 1, 450, 440, 48, 22), o(4, 1, 350, 470, 48, 22)],
    Umbrella: [o(6, 1, 400, 300, 200, 180, 180, 360), l(6, 1, 200, 300, 250, 270, 300, 300, 350, 270, 400, 300, 450, 270, 500, 300, 550, 270, 600, 300), l(0, 1, 400, 120, 400, 490), o(0, 1, 365, 490, 35, 35, 0, 180)],
    Present: [l(1, 1, 250, 260, 250, 500, 550, 500, 550, 260, 250, 260), l(1, 1, 225, 200, 575, 200, 575, 260, 225, 260, 225, 200), l(3, 1, 400, 200, 400, 500), o(3, 1, 350, 160, 50, 32), o(3, 1, 450, 160, 50, 32)],
    Candle: [l(1, 1, 350, 270, 350, 500, 450, 500, 450, 270, 350, 270), l(0, 0, 400, 270, 400, 225), l(2, 1, 400, 110, 365, 180, 380, 215, 420, 215, 435, 180, 400, 110), o(3, 1, 400, 190, 10)],
    Rocket: [l(5, 1, 330, 430, 330, 240, 400, 100, 470, 240, 470, 430, 330, 430), o(5, 1, 400, 260, 32), l(1, 1, 330, 350, 260, 450, 330, 430), l(1, 1, 470, 350, 540, 450, 470, 430), l(2, 1, 355, 445, 370, 530, 400, 470, 430, 530, 445, 445)],
    Mouse: [o(0, 1, 380, 350, 150, 95), o(7, 1, 285, 245, 48), o(7, 1, 375, 235, 48), o(0, 1, 290, 330, 7), o(7, 1, 228, 365, 10), l(0, 1, 530, 360, 610, 330, 640, 390, 700, 350)],
    Apple: [o(1, 1, 355, 340, 105, 125, 60, 300), o(1, 1, 445, 340, 105, 125, 120, -120), l(8, 1, 400, 235, 415, 150), o(4, 1, 465, 175, 45, 20)],
    Moon: [o(3, 1, 400, 300, 170, 170, 50, 310), o(3, 1, 480, 300, 120, 140, 68, 292), l(3, 0, 610, 140, 610, 180), l(3, 0, 590, 160, 630, 160), l(3, 0, 180, 430, 180, 470), l(3, 0, 160, 450, 200, 450)],
    Rainbow: [o(1, 1, 400, 460, 280, 300, 180, 360), o(2, 1, 400, 460, 250, 268, 180, 360), o(3, 1, 400, 460, 220, 236, 180, 360), o(4, 1, 400, 460, 190, 204, 180, 360), o(5, 1, 400, 460, 160, 172, 180, 360), o(6, 1, 400, 460, 130, 140, 180, 360)],
    Snowflake: [...rays(5, 1, 400, 300, 0, 210, 6, 0.52), ...[0, 1, 2, 3, 4, 5].flatMap((i) => {
      const t = i * (Math.PI / 3) + 0.52,
        x = 400 + Math.cos(t) * 130,
        y = 300 + Math.sin(t) * 130;
      return [l(5, 1, x + Math.cos(t + 0.8) * 60, y + Math.sin(t + 0.8) * 60, x, y, x + Math.cos(t - 0.8) * 60, y + Math.sin(t - 0.8) * 60)];
    })],
    Pizza: [l(8, 2, 230, 170, 320, 140, 400, 132, 480, 140, 570, 170), l(3, 1, 250, 195, 400, 520, 550, 195), o(1, 1, 360, 250, 24), o(1, 1, 450, 260, 24), o(1, 1, 400, 360, 24)],
    Glasses: [o(0, 1, 280, 300, 90, 80), o(0, 1, 520, 300, 90, 80), o(0, 1, 400, 290, 34, 24, 180, 360), l(0, 1, 190, 285, 120, 250), l(0, 1, 610, 285, 680, 250)],
    Key: [o(3, 1, 270, 300, 85), o(3, 1, 270, 300, 34), l(3, 1, 355, 300, 620, 300), l(3, 1, 560, 300, 560, 360), l(3, 1, 610, 300, 610, 370)],
    Butterfly: [o(6, 1, 300, 230, 95, 75), o(6, 1, 500, 230, 95, 75), o(7, 1, 320, 380, 72, 62), o(7, 1, 480, 380, 72, 62), l(0, 2, 400, 200, 400, 420), l(0, 0, 395, 185, 350, 110), l(0, 0, 405, 185, 450, 110)],
    Spider: [o(0, 1, 400, 330, 85, 75), o(0, 1, 400, 230, 42), ...[-1, 1].flatMap((s) => [0, 1, 2, 3].map((i) => l(0, 1, 400 + s * 75, 290 + i * 26, 400 + s * 165, 210 + i * 55, 400 + s * 215, 300 + i * 65))), l(0, 0, 400, 188, 400, 40)],
    Ghost: [l(6, 1, 280, 500, 280, 280, 310, 180, 400, 135, 490, 180, 520, 280, 520, 500, 480, 455, 440, 500, 400, 455, 360, 500, 320, 455, 280, 500), o(0, 1, 360, 270, 14, 22), o(0, 1, 440, 270, 14, 22), o(0, 1, 400, 345, 20, 26)],
    "Cup of tea": [l(5, 1, 260, 280, 290, 480, 480, 480, 510, 280, 260, 280), o(5, 1, 510, 365, 62, 55, -90, 100), l(0, 0, 330, 240, 350, 200, 325, 170, 345, 130), l(0, 0, 420, 240, 440, 200, 415, 170, 435, 130), l(5, 1, 220, 510, 550, 510)],
    Cactus: [l(4, 2, 400, 520, 400, 170), l(4, 2, 400, 390, 290, 390, 290, 290), l(4, 2, 400, 340, 510, 340, 510, 240), l(2, 1, 320, 525, 480, 525, 460, 580, 340, 580, 320, 525), o(7, 1, 400, 140, 12)],
    Owl: [o(8, 1, 400, 330, 130, 170), o(3, 1, 350, 260, 44), o(3, 1, 450, 260, 44), o(0, 1, 350, 260, 10), o(0, 1, 450, 260, 10), l(2, 1, 385, 300, 415, 300, 400, 335, 385, 300), o(8, 1, 295, 370, 40, 90, 90, 270), o(8, 1, 505, 370, 40, 90, -90, 90)],
  };
  // Words people can draw. Bubble's own pictures are on the list too.
  const words = [
    ...Object.keys(book),
    "Banana", "Bed", "Bicycle", "Bird", "Birthday cake", "Book", "Bridge", "Broom", "Burger", "Bus", "Camera", "Carrot", "Castle",
    "Cheese", "Clock", "Cloud", "Crab", "Crown", "Dinosaur", "Dog", "Dragon", "Drum", "Duck", "Elephant", "Envelope", "Fire engine",
    "Football", "Frog", "Giraffe", "Guitar", "Hammer", "Hat", "Hedgehog", "Helicopter", "Island", "Jellyfish", "Kite", "Ladder",
    "Lamp", "Leaf", "Lighthouse", "Lion", "Mermaid", "Mountain", "Mushroom", "Octopus", "Paintbrush", "Penguin", "Piano",
    "Pirate", "Popcorn", "Rabbit", "Reindeer", "Robot", "Sandcastle", "Santa", "Scarf", "Scissors", "Sheep", "Shoe", "Skateboard",
    "Sleigh", "Snail", "Snake", "Sock", "Submarine", "Swing", "Teddy bear", "Telephone", "Tent", "Toothbrush", "Tractor", "Train",
    "Treasure chest", "Turtle", "Unicorn", "Volcano", "Watermelon", "Whale", "Windmill", "Witch", "Wizard",
  ];
  const any = (n) => Math.floor(Math.random() * n);
  const mix = (list) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = any(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  // ---- players -----------------------------------------------------------
  const n = G.cast.length;
  for (const [i, p] of G.cast.entries()) {
    const side = i % 2 ? 1 : -1,
      k = Math.floor(i / 2);
    p.home = [side * [6.2, 8.7, 7.3, 9.9][k], 0, [2.8, 2.8, -0.8, -0.8][k]];
    p.rig = S.critter(p, 0.95);
    p.rig.root.position.set(...p.home);
    p.joy = 0;
  }
  // A computer Bubble steps up to the easel. If a person is playing as Bubble,
  // the pen simply moves by itself.
  const bubble = G.cast.find((p) => p.bot && p.slot === 0);
  const guest = G.cast.some((p) => p.slot === 0) ? null : S.critter({ slot: 0, look: [0, 0, 0, 0], color: "#ff473f" }, 0.95);
  if (guest) guest.root.visible = false;
  // Everybody with a phone draws. Bubble fills the gaps.
  const artists = mix(G.cast.filter((p) => !p.bot && p.id !== "keys"));
  const turns = artists.length ? (artists.length < 3 ? [...artists, null, ...artists, null] : [...artists, null]) : [null, null, null, null];
  const LONG = [48, 40, 34][G.level];
  const used = new Set();
  const snaps = [];
  let round = -1,
    phase = "wait",
    clock = 0,
    artist = null,
    byHand = false,
    word = "",
    solved = 0,
    ink = 0,
    script = [],
    at = 0;
  function next() {
    round++;
    // Skip anyone who has left since the running order was made.
    while (round < turns.length && turns[round]?.away) round++;
    if (round >= turns.length) return G.done();
    byHand = !!turns[round];
    artist = turns[round] || bubble || null;
    const list = (byHand ? words : Object.keys(book)).filter((w) => !used.has(w));
    word = list[any(list.length)];
    used.add(word);
    wipe();
    phase = "intro";
    clock = 2.4;
    solved = ink = at = 0;
    script = byHand ? [] : book[word].map((s) => ({ ...s, i: 0 }));
    G.newToken();
    for (const p of G.cast) {
      p.done = false;
      p.wait = 0;
      p.guess = [16, 11, 7][G.level] + Math.random() * 15;
      const others = mix(words.filter((w) => w !== word));
      p.list = mix([word, ...others.slice(0, 5)]);
      G.view(p, p === artist ? { l: "show", icon: "🎨", title: "You're the artist!", note: "Your word is " + word } : { l: "show", icon: "🖍️", title: who() + " is drawing", note: "Get ready to guess" });
    }
    G.sfx.power();
  }
  const who = () => (artist ? artist.name : guest ? "Bubble" : "A ghostly paw");
  const offer = (p) => G.ask(p, { l: "choice", q: "What is it?", o: p.list, live: "🎨 " + p.score });
  function begin() {
    phase = "draw";
    clock = LONG;
    for (const p of G.cast) p === artist ? G.ask(p, { l: "draw", live: "Draw: " + word, key: round }) : offer(p);
    G.sfx.go();
  }
  function end() {
    phase = "show";
    clock = 3.8;
    const snap = document.createElement("canvas");
    snap.width = 400;
    snap.height = 300;
    snap.getContext("2d").drawImage(sheet, 0, 0, 400, 300);
    snaps.push({ canvas: snap, word, artist: who(), solved });
    if (artist && solved) G.score(artist, solved * 2, { x: artist.rig.root.position.x, y: 4, z: 3 });
    for (const p of G.cast) G.view(p, { l: "show", icon: solved ? "🎉" : "🙈", title: "It was " + word + "!", note: p === artist ? solved + (solved === 1 ? " person" : " people") + " got it" : p.done ? "Good eyes" : "Tricky one" });
    solved ? G.sfx.ding() : G.sfx.sad();
  }
  function pick(p, i) {
    if (phase !== "draw" || p === artist || p.done || p.wait > 0 || !p.list[i]) return;
    if (p.list[i] === word) {
      p.done = true;
      p.joy = 1.4;
      solved++;
      const pts = 3 + Math.round((clock / LONG) * 7) + (solved === 1 ? 2 : 0);
      G.score(p, pts, { x: p.home[0], y: 3.8, z: p.home[2] });
      G.sfx.coin();
      G.buzz(p, 90);
      G.view(p, { l: "show", icon: "✅", title: "You got it!", note: "+" + pts + " points. Keep it secret!" });
      if (G.cast.every((q) => q.done || q === artist || q.away)) clock = Math.min(clock, 0.8);
    } else {
      p.wait = 3;
      p.joy = -1;
      p.list = p.list.filter((_, j) => j !== i);
      S.float(Hype.shout("wrong"), p.home[0], 3.8, p.home[2], "#ff8d8d", 40);
      G.sfx.wrong();
      G.view(p, { l: "show", icon: "🙀", title: "Not that!", note: "Look again..." });
    }
  }
  return {
    seconds: 9999,
    clock: false,
    gallery: snaps,
    unit: (p) => p.score + (p.score === 1 ? " point" : " points"),
    keys: ["Watch the easel", "Press the number of your guess", "Fast guesses score the most"],
    banner: () => (phase === "draw" ? String(Math.max(0, Math.ceil(clock))) : round < 0 ? "" : Math.min(turns.length, round + 1) + " / " + turns.length),
    idle(dt, t) {
      for (const p of G.cast) p.rig.animate(t, dt, { happy: true });
    },
    go: next,
    pick,
    ink(p, m) {
      if (phase !== "draw" || p !== artist) return;
      if (m.clear) return wipe();
      const pts = m.p.map((v, i) => (i % 2 ? v * 0.6 : v * 0.8));
      if (!pts.length) return;
      // Join up with the last packet unless the pen was lifted.
      stroke(m.start || !p.pen ? pts : [...p.pen, ...pts], m.c, m.w);
      p.pen = pts.slice(-2);
      ink += pts.length;
    },
    play(dt, t) {
      clock -= dt;
      if (phase === "intro" && clock < 0) begin();
      else if (phase === "draw") {
        if (!byHand) {
          // Bubble draws at a steady scribble.
          let move = dt * [420, 560, 700][G.level];
          while (move > 0.01 && at < script.length) {
            const s = script[at];
            const [x, y, u, v] = s.p.slice(s.i, s.i + 4);
            const len = Math.max(3, Math.hypot(u - x, v - y)),
              from = s.f || 0,
              to = Math.min(1, from + move / len);
            const q = (f) => [x + (u - x) * f, y + (v - y) * f];
            stroke([...q(from), ...q(to)], s.c, s.w);
            move -= (to - from) * len;
            s.f = to;
            s.pen = q(to);
            if (to >= 1) {
              s.f = 0;
              s.i += 2;
              if (s.i + 4 > s.p.length) {
                at++;
                move -= 60;
              }
            }
          }
        }
        if (clock <= 0 || artist?.away) end();
      } else if (phase === "show" && clock < 0) next();
      for (const p of G.cast) {
        const drawing = p === artist && phase !== "show";
        const goal = drawing ? [-6, 0, 0.4] : p.home;
        const r = p.rig.root;
        const dx = goal[0] - r.position.x,
          dz = goal[2] - r.position.z,
          d = Math.hypot(dx, dz);
        if (d > 0.08) {
          r.position.x += (dx / d) * Math.min(d, dt * 7);
          r.position.z += (dz / d) * Math.min(d, dt * 7);
        }
        r.position.y = p.joy > 0 ? Math.abs(Math.sin(t * 9)) * 0.5 : 0;
        const face = drawing || phase === "draw" ? [-r.position.x * 0.55, -1.6] : [-r.position.x * 0.06, 1];
        if (d > 0.3) p.rig.turn(dx, dz, Math.min(1, dt * 10));
        else p.rig.turn(...face, Math.min(1, dt * 6));
        if (p.wait > 0 && (p.wait -= dt) <= 0 && phase === "draw") offer(p);
        p.joy -= Math.sign(p.joy) * dt;
        if (Math.abs(p.joy) < 0.03) p.joy = 0;
        p.rig.animate(t, dt, { speed: d > 0.3 ? 6 : 0, pose: d > 0.3 ? "idle" : p.joy > 0 ? "cheer" : p.joy < 0 ? "stun" : drawing && phase === "draw" ? "hold" : phase === "show" && p.done ? "cheer" : "idle", happy: true });
      }
      if (guest) {
        guest.root.visible = !artist && round >= 0;
        guest.root.position.set(-5.7, 0, 0.6);
        guest.turn(1, phase === "draw" ? -1 : 0.9, Math.min(1, dt * 8));
        guest.animate(t, dt, { pose: phase === "draw" ? "throw" : phase === "show" ? "cheer" : "idle", happy: true });
      }
    },
    bot(p, dt) {
      if (phase !== "draw" || p === artist || p.done || p.wait > 0) return;
      p.guess -= dt * (byHand && ink < 60 ? 0.15 : 1);
      if (p.guess > 0) return;
      p.guess = 5 + Math.random() * 6;
      pick(p, Math.random() < [0.4, 0.6, 0.8][G.level] ? p.list.indexOf(word) : any(p.list.length));
    },
    draw(pen, W, H) {
      if (round < 0) return;
      if (phase === "intro") {
        Stage.text(who() + " draws!", W / 2, 385, 96, "#ffdf17");
      } else if (phase === "show") {
        Stage.panel(W / 2 - 330, 640, 660, 104, "#17b36bf2", 52, "#fff");
        Stage.wrap("It was " + word + "!", W / 2, 692, 54, 600);
      } else {
        const kb = G.cast.find((p) => p.id === "keys");
        if (kb && !kb.done && !directPlay && kb.wait <= 0) {
          // Numbered choices for whoever is on the keyboard.
          const k = kb.list.length,
            w = Math.min(230, (W - 60) / k - 10);
          kb.list.forEach((o, i) => {
            const x = W / 2 + (i - (k - 1) / 2) * (w + 10);
            Stage.panel(x - w / 2, 742, w, 58, "#1b1450f2", 20, kb.color, 4);
            Stage.wrap(i + 1 + "  " + o, x, 771, 27, w - 20, "#fff", 1);
          });
        } else Stage.text("What is " + who() + " drawing?", W / 2, 768, 40, "#fff");
      }
      for (const p of G.cast) Stage.tag(p, p.rig.root.position.x, 3.05, p.rig.root.position.z, p.done && phase === "draw" ? "✓" : "");
    },
  };
});
