// Move, resize and fade the buttons on a phone. Every place is kept as a
// distance from where the button normally sits, so it suits any screen.
const Layout = (() => {
  const party = { move: ".padRing,.padCross", a: ".padBtn.red,.padBtn.huge", b: ".padBtn.blue" };
  const kart = { steer: "#touchSteer", use: "#touchUse", gas: "#touchGas", brake: "#touchBrake", paw: "#touchPaw" };
  const names = [...Object.keys(party), ...Object.keys(kart)];
  const storageKey = "bubble-layout-v1";
  const num = (v, low, high, other) => (Number.isFinite(v) ? Math.max(low, Math.min(high, v)) : other);
  const blank = () => ({ clear: 0, swap: false, at: {} });
  let me = blank();
  try {
    const old = JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
    me.clear = num(old.clear, 0, 85, 0);
    me.swap = old.swap === true;
    for (const n of names) {
      const p = old.at?.[n];
      if (p) me.at[n] = { x: num(p.x, -100, 100, 0), y: num(p.y, -100, 100, 0), s: num(p.s, 0.6, 1.6, 1) };
    }
  } catch {}
  function apply() {
    const css = document.documentElement.style;
    for (const n of names) {
      const p = me.at[n];
      for (const k of ["x", "y", "s"]) p ? css.setProperty(`--${n}-${k}`, p[k]) : css.removeProperty(`--${n}-${k}`);
    }
    me.clear ? css.setProperty("--solid", 1 - me.clear / 100) : css.removeProperty("--solid");
    document.body.classList.toggle("swapped", me.swap);
  }
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(me));
    } catch {}
  }
  const find = (set) =>
    Object.entries(set)
      .map(([n, q]) => [n, document.querySelector("#touchDock:not([hidden]) :is(" + q + "),#touchPad:is(" + q + "),#touchPad :is(" + q + ")")])
      .filter(([, e]) => e && e.offsetWidth);
  // A big button can poke out where a small one fitted. Bring it back in.
  function fit() {
    if (!Object.keys(me.at).length) return;
    for (const [, e] of find(party)) {
      if (e.dataset.fit) continue;
      e.dataset.fit = 1;
      const r = e.getBoundingClientRect();
      e.style.setProperty("--nx", Math.max(0, -r.left) - Math.max(0, r.right - innerWidth) + "px");
      e.style.setProperty("--ny", Math.max(0, -r.top) - Math.max(0, r.bottom - innerHeight) + "px");
    }
  }
  // The real buttons stay where they are. This sheet sits on top and moves them.
  function edit(racing, done) {
    const set = racing ? kart : party,
      sheet = document.createElement("div");
    sheet.id = "arrange";
    sheet.innerHTML =
      '<div><p>Drag a button to move it</p><label>Size<input id="btnSize" type="range" min="60" max="160"></label><label>See-through<input id="btnClear" type="range" min="0" max="85"></label><button id="btnReset">Reset</button><button id="btnDone" class="gold">Done</button></div>';
    document.body.append(sheet);
    document.body.classList.add("arranging");
    const paw = $("touchPaw"),
      pawHidden = paw?.hidden;
    if (racing) paw.hidden = false;
    const bar = sheet.firstChild,
      size = $("btnSize"),
      clear = $("btnClear");
    let held = "",
      drag = null;
    const place = (n) => (me.at[n] ??= { x: 0, y: 0, s: 1 });
    const element = (n) => find(set).find(([m]) => m === n)?.[1];
    function pick(n) {
      held = n;
      for (const [m, e] of find(set)) e.classList.toggle("picked", m === n);
      size.value = (me.at[n]?.s ?? 1) * 100;
    }
    // Keeps the whole button on the screen and out from under the sliders.
    function inside(n) {
      const e = element(n),
        p = place(n);
      e.style.removeProperty("--nx");
      e.style.removeProperty("--ny");
      apply();
      const r = e.getBoundingClientRect(),
        top = bar.getBoundingClientRect().bottom;
      p.x += ((Math.max(0, -r.left) - Math.max(0, r.right - innerWidth)) / innerWidth) * 100;
      p.y += ((Math.max(0, top - r.top) - Math.max(0, r.bottom - innerHeight)) / innerHeight) * 100;
      // Moving with the right thumb? Then the right half of the screen steers.
      if (n === "move") me.swap = (r.left + r.right) / 2 > innerWidth / 2;
      apply();
    }
    sheet.onpointerdown = (e) => {
      if (drag || bar.contains(e.target)) return;
      const near = find(set)
        .map(([n, b]) => {
          const r = b.getBoundingClientRect();
          return { n, r, d: Math.hypot(e.clientX - (r.left + r.right) / 2, e.clientY - (r.top + r.bottom) / 2) };
        })
        .filter(({ r }) => e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY > r.top - 12 && e.clientY < r.bottom + 12)
        .sort((a, b) => a.d - b.d)[0];
      if (!near) return;
      e.preventDefault();
      sheet.setPointerCapture(e.pointerId);
      pick(near.n);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: { ...place(near.n) } };
    };
    sheet.onpointermove = (e) => {
      if (e.pointerId !== drag?.id) return;
      const p = place(held);
      p.x = drag.from.x + ((e.clientX - drag.x) / innerWidth) * 100;
      p.y = drag.from.y + ((e.clientY - drag.y) / innerHeight) * 100;
      inside(held);
    };
    sheet.onpointerup = sheet.onpointercancel = sheet.onlostpointercapture = (e) => {
      if (e.pointerId !== drag?.id) return;
      drag = null;
      save();
    };
    size.oninput = () => {
      place(held).s = size.value / 100;
      inside(held);
      save();
    };
    clear.oninput = () => {
      me.clear = +clear.value;
      apply();
      save();
    };
    $("btnReset").onclick = () => {
      me = blank();
      clear.value = 0;
      for (const [, e] of find(set)) e.removeAttribute("style");
      apply();
      save();
      pick(held);
    };
    $("btnDone").onclick = () => {
      for (const [, e] of find(set)) e.classList.remove("picked");
      if (racing) paw.hidden = pawHidden;
      sheet.remove();
      document.body.classList.remove("arranging");
      done();
    };
    // The picture may be lying on its side, so follow the finger ourselves.
    for (const input of [size, clear]) {
      const slide = (e) => {
        const r = input.getBoundingClientRect();
        input.value = +input.min + ((e.clientX - r.left) / r.width) * (input.max - input.min);
        input.oninput();
      };
      input.onpointerdown = (e) => {
        e.preventDefault();
        input.setPointerCapture(e.pointerId);
        slide(e);
      };
      input.onpointermove = (e) => input.hasPointerCapture(e.pointerId) && slide(e);
      input.ontouchstart = (e) => e.preventDefault();
    }
    clear.value = me.clear;
    pick(racing ? "steer" : (find(set)[0]?.[0] ?? "a"));
  }
  apply();
  return { edit, fit };
})();
