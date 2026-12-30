// The camera button on the join page. An installed app has no other way to
// read the code on the TV. Pictures are read on the phone and never leave it.
const Scan = (() => {
  const able = () => isSecureContext && !!navigator.mediaDevices?.getUserMedia;
  // Only rooms on this site or the game's own address. Never any other link.
  function room(text) {
    let at;
    try {
      at = new URL(text);
    } catch {
      return "";
    }
    const ours = [location.origin, new URL(Garage.home()).origin].includes(at.origin);
    const code = at.pathname.slice(1).toUpperCase();
    if (!ours || !/^([A-Z0-9]{4}|[A-Z0-9]{6})$/.test(code) || code === "JOIN") return "";
    return (at.origin === location.origin ? "/" : at.origin + "/") + code;
  }
  let reader;
  const load = () =>
    (reader ??= new Promise((done, fail) => {
      const s = document.createElement("script");
      s.src = "/jsqr.js";
      s.onload = done;
      s.onerror = () => ((reader = null), fail(Error("No reader")));
      document.body.append(s);
    }));
  // Resolves with a room to visit, or with a reason to type the code instead.
  async function open() {
    if ($("scanner")) return {};
    const box = document.createElement("div");
    box.id = "scanner";
    box.innerHTML =
      '<video playsinline muted autoplay></video><i></i><p role="status">Point at the code on the TV</p><button type="button">Type the code</button>';
    document.body.append(box);
    const video = box.querySelector("video");
    let stream,
      open = true;
    const away = () => document.hidden && stop();
    const stop = () => {
      open = false;
      stream?.getTracks().forEach((t) => t.stop());
      document.removeEventListener("visibilitychange", away);
      box.remove();
    };
    box.querySelector("button").onclick = stop;
    try {
      await Promise.all([
        navigator.mediaDevices
          .getUserMedia({ audio: false, video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } } })
          .then((s) => {
            stream = s;
            if (!open) s.getTracks().forEach((t) => t.stop());
            return s;
          }),
        load(),
      ]);
      if (!open) return stop(), {};
      document.addEventListener("visibilitychange", away);
      video.srcObject = stream;
      await video.play();
    } catch (e) {
      const closed = !open;
      stop();
      if (closed) return {};
      return { note: e.name === "NotAllowedError" ? "Allow the camera to scan, or type the code." : "The camera didn't start. Type the code instead." };
    }
    const c = document.createElement("canvas"),
      pen = c.getContext("2d", { willReadFrequently: true });
    while (open) {
      const side = Math.min(video.videoWidth, video.videoHeight);
      if (side) {
        c.width = c.height = Math.min(560, side);
        pen.drawImage(video, (video.videoWidth - side) / 2, (video.videoHeight - side) / 2, side, side, 0, 0, c.width, c.height);
        const seen = jsQR(pen.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: "dontInvert" });
        const go = seen && room(seen.data);
        if (go) {
          navigator.vibrate?.(40);
          stop();
          return { go };
        }
        if (seen?.data) box.querySelector("p").textContent = "That isn't a Bubble Games code";
      }
      await new Promise((r) => setTimeout(r, 90));
    }
    return {};
  }
  return { able, room, open };
})();
