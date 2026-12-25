// Played on a phone, the game is always widescreen. phone.html holds it in a
// frame and lays that frame on its side while the phone is upright, so it
// works even with the phone's rotation locked.
(() => {
  const query = new URLSearchParams(location.search);
  const notch = document.getElementById("notch");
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
  if (!notch) {
    if (handset && self === top)
      location.replace("/phone.html" + location.search);
    return;
  }
  if (!handset) return location.replace("/" + location.search);
  query.delete("tv");
  query.set("play", "");
  const frame = document.createElement("iframe");
  frame.title = "Bubble Games";
  frame.allow = "autoplay; fullscreen; screen-wake-lock";
  frame.src = "/?" + query;
  let typing = false;
  function fit() {
    // A keyboard opens the way the phone is held, so typing is upright.
    const w = innerWidth,
      h = innerHeight,
      side = h > w && !typing;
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
        pad["padding" + (side ? turned : edge)],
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
  document.body.append(frame);
  fit();
  addEventListener("resize", fit);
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
