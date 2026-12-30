// Played on a phone, the game is always widescreen. The home page holds it in a
// frame and lays that frame on its side while the phone is upright, so it
// works even with the phone's rotation locked.
(() => {
  const query = new URLSearchParams(location.search);

  // A tablet may still be the big screen. A phone never is, whatever link
  // brought it here, because nothing in the TV view can be tapped.
  const short = Math.min(screen.width, screen.height);
  // A laptop with a touch screen still has a mouse, so it stays a laptop.
  const touchOnly = matchMedia("(hover: none) and (pointer: coarse)").matches;
  const handset =
    navigator.maxTouchPoints > 0 &&
    (short <= 500 || (touchOnly && !query.has("tv")));
  if (self === top)
    addEventListener("load", () =>
      navigator.serviceWorker?.register("/sw.js").catch(() => {}),
    );
  // The address people share for the daily challenge or dynamic share cards.
  if (/^\/today(\.html)?\/?$/.test(location.pathname)) {
    if (!query.get("flap")) query.set("flap", "today");
    return location.replace("/?" + query);
  }
  if (/^\/(s|api\/share)\/?$/.test(location.pathname)) {
    const qs = query.toString();
    return location.replace("/" + (qs ? "?" + qs : ""));
  }
  if (location.pathname === "/phone.html") return location.replace("/" + location.search + location.hash);
  // Only the playable document runs game code. Keep the top-level URL and
  // its canonical intact when a handset needs the rotated frame.
  if (!handset || self !== top) {
    for (const entry of document.getElementById("gameScripts").content.querySelectorAll("script")) {
      const script = document.createElement("script");
      script.async = false;
      script.src = entry.src;
      document.body.append(script);
    }
    return;
  }
  document.body.replaceChildren(document.getElementById("handset").content.cloneNode(true));
  const shell = document.getElementById("phoneShell");
  const notch = document.getElementById("notch");
  query.delete("tv");
  query.set("play", "");
  const frame = document.createElement("iframe");
  frame.title = "Bubble Games";
  frame.allow = "autoplay; fullscreen; screen-wake-lock";
  frame.src = "/?" + query;
  // The game says when it is up. An upright phone gets a moment to read the hint.
  const splash = document.getElementById("splash"),
    opened = performance.now();
  window.awake = () => {
    const wait = innerHeight > innerWidth ? Math.max(0, 850 - (performance.now() - opened)) : 0;
    setTimeout(() => {
      splash.style.opacity = 0;
      splash.style.pointerEvents = "none";
      setTimeout(() => splash.remove(), 300);
    }, wait);
  };
  setTimeout(window.awake, 15000);
  let typing = false;
  const iphone = navigator.standalone !== undefined && short <= 500;
  // Saved to the Home Screen, an iPhone reports a page shorter than its screen
  // and leaves a dark strip along the bottom. The game takes the whole screen.
  function room() {
    const w = innerWidth,
      h = innerHeight;
    if (!iphone || !navigator.standalone || typing) return [w, h];
    const long = Math.max(screen.width, screen.height),
      full = w > h ? short : long,
      gap = full - h;
    return [w, w === (w > h ? long : short) && gap > 0 && gap < 110 ? full : h];
  }
  function fit() {
    // A keyboard opens the way the phone is held, so typing is upright.
    const [w, h] = room(),
      side = h > w && !typing;
    document.body.style.height = h + "px";
    Object.assign(frame.style, {
      width: (side ? h : w) + "px",
      height: (side ? w : h) + "px",
      transform: side ? `translateX(${w}px) rotate(90deg)` : "none",
    });
    const pad = getComputedStyle(notch),
      page = frame.contentDocument?.documentElement;
    // On its side, the left of the game is at the top of the phone.
    for (const [edge, turned] of [
      ["Top", "Right"],
      ["Right", "Bottom"],
      ["Bottom", "Left"],
      ["Left", "Top"],
    ])
      page?.style.setProperty(
        "--safe-" + edge.toLowerCase(),
        // Held sideways, an iPhone has no notch along the top, but may say so.
        edge === "Top" && iphone && w > h ? "0px" : pad["padding" + (side ? turned : edge)],
      );
  }
  frame.onload = () => {
    const page = frame.contentDocument;
    const type = (on) => (e) => {
      if (!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.target.type === "checkbox") return;
      typing = on;
      // Moving between two fields should not spin the picture.
      setTimeout(fit, on ? 0 : 120);
    };
    page.addEventListener("focusin", type(true));
    page.addEventListener("focusout", type(false));
    fit();
  };
  shell.append(frame);
  fit();
  // An iPhone settles on its new size a moment after it has been turned.
  const settle = () => [0, 120, 450, 1000].forEach((ms) => setTimeout(fit, ms));
  for (const turn of ["resize", "orientationchange", "pageshow"]) addEventListener(turn, settle);
  // Android can add the app in one tap. On an iPhone it is done by hand.
  window.isApp =
    navigator.standalone === true ||
    matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches;
  window.installer = null;
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    window.installer = e;
  });
  // Android hides the browser bars on the first Play. iPhones have no such call.
  let filled = false;
  window.fillScreen = async (toggle) => {
    const page = document.documentElement;
    if (!page.requestFullscreen || (filled && !toggle)) return;
    filled = true;
    try {
      if (toggle && document.fullscreenElement)
        return await document.exitFullscreen();
      await page.requestFullscreen({ navigationUI: "hide" });
      await screen.orientation?.lock?.("landscape");
    } catch {}
  };
})();
