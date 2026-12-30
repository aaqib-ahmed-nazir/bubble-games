// One phone, many controllers. The TV says which layout to show and this file
// draws it. It also sits over the picture when someone plays on one phone.
const Pad = (() => {
  let root, emit, view = null, sig = "", beat = 0, state, sent = "", last = 0, wait = 0, every, cursor, seats = "";
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const buzz = (p) => navigator.vibrate?.(p);
  const str = (v, n = 60) => (typeof v === "string" ? v.slice(0, n) : "");
  function mount(element, send, pause = 33) {
    root = element;
    every = pause;
    emit = send;
    root.oncontextmenu = (e) => e.preventDefault();
    clear();
    clearInterval(beat);
    beat = setInterval(() => view && busy() && push(true), 220);
  }
  const busy = () => state.a || state.b || state.x || state.y;
  function clear() {
    state = { x: 0, y: 0, a: false, b: false };
    cursor = { x: 0, y: 0 };
  }
  // The stick reports at most 30 times a second. Buttons go out at once.
  function push(now) {
    clearTimeout(wait);
    const m = {
      type: "pad",
      x: Math.round(state.x * 100) / 100,
      y: Math.round(state.y * 100) / 100,
      a: state.a,
      b: state.b,
    };
    const body = JSON.stringify(m);
    if (!now && body === sent) return;
    const gap = performance.now() - last;
    if (!now && gap < every) {
      wait = setTimeout(push, every + 1 - gap);
      return;
    }
    sent = body;
    last = performance.now();
    emit(m);
  }
  function button(cls, label, key) {
    const b = el("button", "padBtn " + cls);
    b.type = "button";
    const face = el("span");
    Art.draw(face, label);
    b.append(face);
    b.setAttribute("aria-label", label);
    const set = (on) => {
      if (state[key] === on) return;
      state[key] = on;
      b.classList.toggle("down", on);
      if (on) buzz(14);
      push(true);
    };
    b.onpointerdown = (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      set(true);
    };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => set(false);
    return b;
  }
  // Dragging anywhere on the right looks around, even while holding FIRE.
  // Small moves add up between sends, so none are lost on a slow link.
  let lookX = 0,
    lookY = 0,
    lookAt = 0,
    lookWait = 0;
  function look() {
    clearTimeout(lookWait);
    const gap = performance.now() - lookAt;
    if (gap < every) return void (lookWait = setTimeout(look, every + 1 - gap));
    if (!lookX && !lookY) return;
    lookAt = performance.now();
    emit({ type: "gaze", x: lookX, y: lookY });
    lookX = lookY = 0;
  }
  function gaze(e) {
    const at = new Map();
    e.addEventListener("pointerdown", (m) => {
      e.setPointerCapture(m.pointerId);
      at.set(m.pointerId, [m.clientX, m.clientY]);
    });
    e.addEventListener("pointermove", (m) => {
      const was = at.get(m.pointerId);
      if (!was) return;
      const size = Math.min(innerWidth, innerHeight);
      lookX += (m.clientX - was[0]) / size;
      lookY += (m.clientY - was[1]) / size;
      look();
      at.set(m.pointerId, [m.clientX, m.clientY]);
    });
    for (const end of ["pointerup", "pointercancel"]) e.addEventListener(end, (m) => at.delete(m.pointerId));
    return e;
  }
  function tapButton(cls, label, fn) {
    const b = el("button", cls, label);
    b.type = "button";
    b.onclick = () => {
      buzz(18);
      fn(b);
    };
    return b;
  }
  const choose = (n) => emit({ type: "pick", n, t: Number.isInteger(view?.t) ? view.t : 0 });
  // Four move buttons. A thumb can slide between them, and the corners go
  // diagonally, so nobody has to lift off to change direction.
  function cross() {
    const zone = el("div", "padZone"),
      ring = el("div", "padCross"),
      arrows = ["▲", "▶", "▼", "◀"].map((t, i) => {
        const b = el("i", "", t);
        b.style.gridArea = ["up", "right", "down", "left"][i];
        ring.append(b);
        return b;
      }),
      at = new Map();
    let was = "";
    zone.append(ring);
    const read = () => {
      const box = ring.getBoundingClientRect();
      let x = 0,
        y = 0;
      for (const [cx, cy] of at.values()) {
        const dx = cx - box.left - box.width / 2,
          dy = cy - box.top - box.height / 2;
        if (Math.hypot(dx, dy) < box.width * 0.09) continue;
        const turn = (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI) / 4;
        x += Math.round(Math.cos(turn));
        y += Math.round(Math.sin(turn));
      }
      x = Math.sign(x);
      y = Math.sign(y);
      [y < 0, x > 0, y > 0, x < 0].forEach((on, i) => arrows[i].classList.toggle("down", on));
      const now = x + "," + y;
      if (now === was) return;
      was = now;
      const d = Math.hypot(x, y) || 1;
      state.x = x / d;
      state.y = y / d;
      if (x || y) buzz(8);
      push(true);
    };
    zone.onpointerdown = (e) => {
      e.preventDefault();
      zone.setPointerCapture(e.pointerId);
      at.set(e.pointerId, [e.clientX, e.clientY]);
      read();
    };
    zone.onpointermove = (e) => at.has(e.pointerId) && (at.set(e.pointerId, [e.clientX, e.clientY]), read());
    zone.onpointerup = zone.onpointercancel = zone.onlostpointercapture = (e) => at.delete(e.pointerId) && read();
    return zone;
  }
  // The stick appears wherever the thumb lands.
  function stick() {
    const zone = el("div", "padZone"),
      ring = el("div", "padRing"),
      nub = el("div", "padNub");
    ring.append(nub);
    zone.append(ring, el("small", "", "MOVE"));
    let id = null,
      ox = 0,
      oy = 0;
    const move = (e) => {
      // The ring may have been resized, and the nub inside it with it.
      const wide = ring.getBoundingClientRect().width,
        r = Math.max(34, wide * 0.38),
        zoom = wide / ring.offsetWidth || 1;
      let x = (e.clientX - ox) / r,
        y = (e.clientY - oy) / r;
      const len = Math.hypot(x, y);
      if (len > 1) {
        // Let the base follow a long drag so turning back is instant.
        ox += (x - x / len) * r;
        oy += (y - y / len) * r;
        x /= len;
        y /= len;
      }
      nub.style.transform = `translate(${(x * r) / zoom}px,${(y * r) / zoom}px)`;
      const dead = Math.hypot(x, y) < 0.16;
      state.x = dead ? 0 : x;
      state.y = dead ? 0 : y;
      push();
    };
    zone.onpointerdown = (e) => {
      if (id !== null) return;
      e.preventDefault();
      id = e.pointerId;
      zone.setPointerCapture(id);
      const box = zone.getBoundingClientRect();
      ox = e.clientX;
      oy = e.clientY;
      ring.style.left = ox - box.left + "px";
      ring.style.top = oy - box.top + "px";
      zone.classList.add("live");
      move(e);
    };
    zone.onpointermove = (e) => e.pointerId === id && move(e);
    zone.onpointerup = zone.onpointercancel = zone.onlostpointercapture = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      ring.style.left = ring.style.top = nub.style.transform = "";
      zone.classList.remove("live");
      state.x = state.y = 0;
      push(true);
    };
    return zone;
  }
  // Works like a laptop trackpad. The TV draws the pointer.
  function track(label) {
    const zone = el("div", "padTrack");
    zone.append(el("b", "", label), el("small", "", "Slide your thumb anywhere here"));
    const dot = el("i", "padDot");
    zone.append(dot);
    let id = null,
      px = 0,
      py = 0;
    zone.onpointerdown = (e) => {
      if (id !== null) return;
      e.preventDefault();
      id = e.pointerId;
      zone.setPointerCapture(id);
      px = e.clientX;
      py = e.clientY;
      zone.classList.add("live");
      put(e);
    };
    const put = (e) => {
      const box = zone.getBoundingClientRect();
      dot.style.left = e.clientX - box.left + "px";
      dot.style.top = e.clientY - box.top + "px";
    };
    zone.onpointermove = (e) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - px,
        dy = e.clientY - py;
      px = e.clientX;
      py = e.clientY;
      put(e);
      const size = Math.min(innerWidth, innerHeight),
        gain = 1.7 + Math.min(1.6, Math.hypot(dx, dy) / 14);
      cursor.x = Math.max(-1, Math.min(1, cursor.x + (dx / size) * gain * 0.62));
      cursor.y = Math.max(-1, Math.min(1, cursor.y + (dy / size) * gain));
      state.x = cursor.x;
      state.y = cursor.y;
      push();
    };
    zone.onpointerup = zone.onpointercancel = zone.onlostpointercapture = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      zone.classList.remove("live");
    };
    state.x = cursor.x;
    state.y = cursor.y;
    return zone;
  }
  // Slide left and right to swing the cannon, let go to shoot.
  function launcher() {
    const zone = el("div", "padTrack padLaunch"),
      arrow = el("div", "padArrow"),
      ball = el("div", "padBall");
    zone.append(arrow, ball, el("small", "", "Slide to aim. Let go to shoot"));
    let id = null,
      from = 0,
      base = 0;
    zone.onpointerdown = (e) => {
      if (id !== null) return;
      e.preventDefault();
      id = e.pointerId;
      zone.setPointerCapture(id);
      from = e.clientX;
      base = state.x;
      zone.classList.add("live");
    };
    zone.onpointermove = (e) => {
      if (e.pointerId !== id) return;
      state.x = Math.max(-1, Math.min(1, base + ((e.clientX - from) / zone.offsetWidth) * 2.1));
      arrow.style.transform = `rotate(${state.x * 78}deg)`;
      push();
    };
    zone.onpointerup = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      zone.classList.remove("live");
      push(true);
      state.a = true;
      push(true);
      state.a = false;
      push(true);
      buzz(20);
    };
    zone.onpointercancel = zone.onlostpointercapture = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      zone.classList.remove("live");
    };
    return zone;
  }
  const inks = ["#1d2340", "#e8354a", "#ff9a1f", "#ffd92e", "#17b36b", "#1f8fff", "#8a5cff", "#ff7fc0", "#8b5a3c", "#ffffff"];
  function easel() {
    const box = el("div", "padEasel"),
      paper = el("canvas", "padPaper"),
      tools = el("div", "padInks");
    paper.width = 800;
    paper.height = 600;
    const g = paper.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, 800, 600);
    let c = 0,
      w = 1,
      id = null,
      line = [],
      fresh = false,
      px = 0,
      py = 0;
    const flush = () => {
      if (!line.length) return;
      emit({ type: "ink", p: line, c, w, start: fresh });
      const tail = line.slice(-2);
      line = [];
      fresh = false;
      return tail;
    };
    const at = (e) => {
      const r = paper.getBoundingClientRect();
      return [
        Math.max(0, Math.min(1000, Math.round(((e.clientX - r.left) / r.width) * 1000))),
        Math.max(0, Math.min(1000, Math.round(((e.clientY - r.top) / r.height) * 1000))),
      ];
    };
    const dab = (x, y) => {
      g.strokeStyle = inks[c];
      g.lineWidth = [7, 15, 40][w];
      g.lineCap = g.lineJoin = "round";
      g.beginPath();
      g.moveTo(px * 0.8, py * 0.6);
      g.lineTo(x * 0.8 + 0.01, y * 0.6);
      g.stroke();
      px = x;
      py = y;
      line.push(x, y);
      if (line.length >= 60) flush();
    };
    paper.onpointerdown = (e) => {
      if (id !== null) return;
      e.preventDefault();
      id = e.pointerId;
      paper.setPointerCapture(id);
      flush();
      fresh = true;
      [px, py] = at(e);
      dab(px, py);
    };
    paper.onpointermove = (e) => {
      if (e.pointerId !== id) return;
      const [x, y] = at(e);
      if (Math.hypot(x - px, y - py) > 5) dab(x, y);
    };
    paper.onpointerup = paper.onpointercancel = paper.onlostpointercapture = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      flush();
    };
    const timer = setInterval(() => (box.isConnected ? flush() : clearInterval(timer)), 70);
    const mark = () => {
      [...tools.querySelectorAll("[data-c]")].forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.c === c)));
      size.textContent = ["Thin", "Medium", "Fat"][w];
    };
    inks.forEach((tone, i) => {
      const b = tapButton("padInk", "", () => ((c = i), mark()));
      b.dataset.c = i;
      b.style.background = tone;
      b.setAttribute("aria-label", i === 9 ? "Eraser" : "Colour " + (i + 1));
      tools.append(b);
    });
    const size = tapButton("padTool", "", () => ((w = (w + 1) % 3), mark()));
    tools.append(
      size,
      tapButton("padTool", "Clear", () => {
        g.fillStyle = "#fff";
        g.fillRect(0, 0, 800, 600);
        line = [];
        emit({ type: "ink", clear: true });
      }),
    );
    mark();
    box.append(paper, tools);
    return box;
  }
  function shelf(body) {
    const sheet = el("div", "padShelf");
    sheet.append(el("h3", "", view.cap ? "Pick a game" : "Vote for a game"));
    const grid = el("div", "padGrid");
    Catalog.games.forEach((g, i) => {
      const b = tapButton("padGame", "", () => {
        choose(i);
        [...grid.children].forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
      });
      const img = el("img");
      img.src = "/cover-" + g.id + ".webp";
      img.alt = "";
      b.append(img, el("span", "", g.name));
      b.setAttribute("aria-pressed", String(view.sel === g.id));
      grid.append(b);
    });
    sheet.append(grid);
    const foot = el("footer");
    if (view.cap)
      foot.append(
        tapButton("gold", "Play it", () => choose(40)),
        tapButton("padTool", "🏆 Game Night", () => choose(41)),
      );
    foot.append(tapButton("padTool", "Close", () => sheet.remove()));
    sheet.append(foot);
    body.append(sheet);
  }
  // The captain can run the room from the sofa.
  function people(body) {
    root.querySelector(".padFolk")?.remove();
    const sheet = el("div", "padShelf padFolk"),
      list = el("div", "padSeats");
    sheet.append(el("h3", "", "Players"));
    for (const p of (Array.isArray(view.folk) ? view.folk : []).slice(0, 8)) {
      const row = el("div");
      row.append(el("span", "", str(p?.name, 12)));
      if (p?.me) row.append(el("small", "", "You"));
      else {
        let sure = false;
        const b = tapButton("padTool", "Kick", () => {
          if (sure) return choose(52 + (p?.slot | 0));
          sure = true;
          b.textContent = "Sure?";
        });
        row.append(b);
      }
      list.append(row);
    }
    const foot = el("footer");
    foot.append(
      tapButton("padTool", "🤖 " + str(view.bots, 24), () => choose(43)),
      tapButton("padTool", view.shut ? "🔒 Room locked" : "🔓 Room open", () => choose(42)),
      tapButton("gold", "Done", () => sheet.remove()),
    );
    sheet.append(list, foot);
    body.append(sheet);
  }
  const layouts = {
    hub(body) {
      const mid = el("div", "padMid");
      mid.append(
        tapButton("gold padWide", view.cap ? "Pick a game" : "Vote for a game", () => shelf(body)),
        tapButton("padWide", "👗 Dress up", () => Wardrobe.open()),
        ...(view.cap ? [tapButton("padWide", "👥 Players", () => people(body))] : []),
        el("p", "", str(view.note, 90) || "Run around while you wait"),
      );
      body.append(stick(), mid, button("green", "JUMP", "a"));
    },
    ready(body) {
      const card = el("div", "padHow");
      card.append(el("h3", "", str(view.title)));
      const list = el("ol");
      for (const h of (Array.isArray(view.how) ? view.how : []).slice(0, 4)) list.append(el("li", "", str(h, 90)));
      card.append(list);
      const go = tapButton("gold padReady", "I'm ready!", () => {
        go.disabled = true;
        go.textContent = "Ready!";
        choose(1);
      });
      // Whoever holds the crown may change the place and the rules.
      const row = el("div", "padPicks");
      (Array.isArray(view.o) ? view.o : []).slice(0, 2).forEach((o, i) => row.append(tapButton("", str(o, 30) + " ⟳", () => choose(i + 2))));
      if (row.children.length) card.append(row);
      card.append(go);
      body.append(card);
    },
    stick(body) {
      const keys = el("div", "padKeys");
      const red = button("red", str(view.a, 12), "a");
      if (view.b) keys.append(button("blue small", str(view.b, 12), "b"));
      keys.append(red);
      body.append(stick(), keys);
    },
    // Move with one thumb, aim and fire with the other.
    fps(body) {
      const keys = el("div", "padKeys"),
        sight = gaze(el("div", "padGaze"));
      sight.append(el("small", "", "Slide here to aim"));
      keys.append(gaze(button("blue small", str(view.b, 12), "b")), gaze(button("red", str(view.a, 12), "a")));
      body.append(cross(), sight, keys);
    },
    // Hide and seek: only this phone knows where its cat is.
    hide(body) {
      const map = el("canvas", "padMap");
      map.width = 520;
      map.height = 300;
      body.append(stick(), map, button("red", str(view.a, 12), "a"));
    },
    aim(body) {
      body.append(track("AIM"), button("red", str(view.a, 12), "a"));
    },
    button(body) {
      body.append(button("huge", str(view.a, 24), "a"));
    },
    launch(body) {
      body.append(launcher());
    },
    draw(body) {
      body.append(easel());
    },
    choice(body) {
      if (view.q) body.append(el("h3", "padAsk", str(view.q, 140)));
      const grid = el("div", "padChoices");
      (Array.isArray(view.o) ? view.o : []).slice(0, 8).forEach((o, i) => {
        const b = tapButton("padChoice c" + (i % 6), str(o, 60), () => {
          choose(i);
          [...grid.children].forEach((c) => (c.disabled = true));
          b.classList.add("mine");
        });
        grid.append(b);
      });
      grid.dataset.n = grid.children.length;
      body.append(grid);
    },
    show(body) {
      const card = el("div", "padShow");
      card.append(el("div", "padIcon", str(view.icon, 8)), el("h3", "", str(view.title)), el("p", "", str(view.note, 120)));
      body.append(card);
    },
    result(body) {
      const card = el("div", "padShow");
      const rank = Number.isInteger(view.rank) ? view.rank : 0;
      card.append(el("div", "padIcon", ["🐾", "🥇", "🥈", "🥉"][rank] || "🐾"));
      card.append(el("h3", "", str(view.title)), el("p", "", str(view.note, 120)));
      if (view.quip) card.append(el("p", "quip", str(view.quip, 40)));
      if (view.prize) card.append(el("b", "padPrize", "🐟 +" + (view.prize | 0) + " treats"));
      const row = el("footer");
      (Array.isArray(view.o) ? view.o : []).slice(0, 3).forEach((o, i) =>
        row.append(
          tapButton(i ? "padTool" : "gold", str(o, 30), () => {
            choose(i);
          }),
        ),
      );
      const brag = Brag.button(requestedName || "Me", view.brag);
      if (brag) row.append(brag);
      card.append(row, tapButton("padTool", "👗 Spend treats", () => Wardrobe.open()));
      body.append(card);
    },
  };
  function chart() {
    const map = root.querySelector(".padMap"),
      g = map.getContext("2d"),
      at = (v, size) => (Math.max(0, Math.min(100, Number(v) || 0)) / 100) * size,
      box = (r) => [at(r[0], 520), at(r[1], 300), at(r[2], 520), at(r[3], 300)];
    g.fillStyle = "#0b1130";
    g.fillRect(0, 0, 520, 300);
    g.fillStyle = "#5a69b8";
    for (const r of (Array.isArray(view.map) ? view.map : []).slice(0, 16)) {
      if (!Array.isArray(r)) continue;
      const [a, b, c, d] = box(r);
      g.beginPath();
      g.roundRect(a, b, c - a, d - b, 10);
      g.fill();
    }
    const me = Array.isArray(view.me) ? view.me : [50, 50];
    g.font = "46px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#ffdb2255";
    g.beginPath();
    g.arc(at(me[0], 520), at(me[1], 300), 34, 0, 7);
    g.fill();
    g.fillStyle = "#fff";
    g.fillText("🐱", at(me[0], 520), at(me[1], 300) + 3);
  }
  function live() {
    if (view.l === "hide") chart();
    const s = root.querySelector(".padLive");
    if (s) s.textContent = str(view.live, 60);
    const a = root.querySelector(".padBtn.red span,.padBtn.huge span");
    if (a && view.a) {
      Art.draw(a, str(view.a, 24));
      a.parentNode.setAttribute("aria-label", str(view.a, 24));
    }
    root.querySelector(".padBtn.red,.padBtn.huge")?.classList.toggle("glow", view.glow === true);
    if (view.l === "launch") {
      root.querySelector(".padBall").style.background = /^#[0-9a-f]{6}$/i.test(view.c) ? view.c : "#fff";
    }
    root.style.setProperty("--mood", /^#[0-9a-f]{6}$/i.test(view.mood) ? view.mood : "transparent");
  }
  function show(v) {
    if (!v || typeof v !== "object" || !Object.hasOwn(layouts, v.l)) return;
    const next = JSON.stringify([v.l, v.t, v.title, v.q, v.o, v.b, v.how, v.cap, v.rank, v.key]);
    const fresh = next !== sig;
    view = v;
    root.hidden = false;
    if (fresh) {
      sig = next;
      const keep = v.l === "aim" ? cursor : null;
      clear();
      if (keep) cursor = keep;
      root.replaceChildren();
      root.className = "pad-" + v.l;
      const bar = el("header", "padBar");
      bar.append(el("span", "padWho"), el("span", "padLive"));
      const body = el("div", "padBody");
      root.append(bar, body);
      layouts[v.l](body);
      onview?.(v, bar);
      push(true);
    } else if (v.l === "hub") {
      const p = root.querySelector(".padMid p");
      if (p) p.textContent = str(v.note, 90) || "Run around while you wait";
      const now = JSON.stringify([v.folk, v.bots, v.shut]);
      if (now !== seats && root.querySelector(".padFolk")) people(root.querySelector(".padBody"));
      seats = now;
    }
    if (Number.isInteger(v.buzz) && v.buzz > 0) buzz([Math.min(400, v.buzz)]);
    live();
  }
  let onview;
  function hide() {
    view = null;
    sig = "";
    if (root) {
      root.hidden = true;
      root.replaceChildren();
    }
    clear();
  }
  function release() {
    if (!view) return;
    const keep = view.l === "aim" || view.l === "launch";
    state.a = state.b = false;
    if (!keep) state.x = state.y = 0;
    root.querySelectorAll(".down").forEach((b) => b.classList.remove("down"));
    push(true);
  }
  return {
    mount,
    show,
    hide,
    release,
    inks,
    set onview(fn) {
      onview = fn;
    },
    get view() {
      return view;
    },
  };
})();
