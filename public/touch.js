// A shared home link can be played on a phone without a second screen.
// QR /ROOM links load controller.html and never create a second simulation.
// turn.js sends phones here with ?play.
const directPlay = new URLSearchParams(location.search).has("play");
const TouchPlay = (() => {
  const fingers = new Map();
  let auto = true;
  function update(use = false, paw = false) {
    const racer = players.get("keys");
    if (!racer) return;
    const keys = new Set([...fingers.values()].flat());
    racer.gas = keys.has("touchGas");
    racer.brake = keys.has("touchBrake");
    racer.turn = Number(keys.has("steerRight")) - Number(keys.has("steerLeft"));
    racer.drift = keys.has("touchDrift");
    if (use && phase === "race") racer.use = true;
    if (paw && phase === "race") racer.paw = true;
    // Holding GAS still earns a launch boost.
    racer.auto = auto && !racer.gas;
    for (const btn of document.querySelectorAll("#touchPad button"))
      btn.classList.toggle("held", keys.has(btn.id));
    $("touchAuto").setAttribute("aria-pressed", String(auto));
    $("touchAuto").textContent = auto ? "Auto on" : "Auto off";
    $("touchDrift").classList.toggle("sliding", racer.drift);
  }
  function clear() {
    fingers.clear();
    // Phones drive themselves forward, so thumbs are free to steer and throw.
    auto = true;
    if ($("touchPad")) update();
  }
  function setup() {
    document.body.classList.add("handheld");
    $("joinRemote").hidden = false;
    $("joinRemote").onclick = () => top.location.assign("/join");
    $("tvMode").hidden = Math.min(screen.width, screen.height) <= 500;
    $("tvMode").onclick = () => top.location.assign("/?tv");
    const pad = $("touchPad");
    pad.hidden = false;
    pad.innerHTML =
      '<button id="touchPaw" class="pawButton" hidden></button><div id="touchSteer"><button id="steerLeft" aria-label="Steer left"><i>&#xf053;</i></button><button id="steerRight" aria-label="Steer right"><i>&#xf054;</i></button><span id="touchDrift">Slide down to drift</span></div><div id="touchAction"><button id="touchUse" aria-label="Use item"></button><button id="touchGas" aria-label="Gas"></button><button id="touchBrake" aria-label="Brake"></button></div><button id="touchAuto" aria-pressed="false">Auto off</button>';
    for (const [button, label] of Object.entries({ touchPaw: "PAW", touchUse: "ITEM", touchGas: "GAS", touchBrake: "BRAKE" })) Art.draw($(button), label);
    pad.oncontextmenu = (e) => e.preventDefault();
    $("touchAuto").onclick = () => {
      if (phase === "race") {
        auto = !auto;
        update();
      }
    };
    for (const button of pad.querySelectorAll(
      "#touchSteer button,#touchAction button,#touchPaw",
    )) {
      const steering = button.parentNode.id === "touchSteer";
      const push = (e, initial) => {
        if (phase !== "race") return;
        const keys = [];
        if (steering) {
          const bounds = $("touchSteer").getBoundingClientRect();
          keys.push(
            e.clientX - bounds.left < bounds.width * 0.5
              ? "steerLeft"
              : "steerRight",
          );
          if (e.clientY - bounds.top > bounds.height * 0.68)
            keys.push("touchDrift");
        } else keys.push(button.id);
        fingers.set(e.pointerId, keys);
        update(
          initial && button.id === "touchUse",
          initial && button.id === "touchPaw",
        );
      };
      button.onpointerdown = (e) => {
        e.preventDefault();
        button.setPointerCapture(e.pointerId);
        push(e, true);
      };
      button.onpointermove = (e) => {
        if (steering && fingers.has(e.pointerId)) push(e, false);
      };
      button.onlostpointercapture =
        button.onpointerup =
        button.onpointercancel =
          (e) => {
            if (fingers.delete(e.pointerId)) update();
          };
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        clear();
        if (phase === "race") pauseRace();
      }
    });
    document.addEventListener(
      "gesturestart",
      (e) => {
        if (phase === "race") e.preventDefault();
      },
      { passive: false },
    );
  }
  function showItem(p) {
    if (p.id !== "keys") return;
    updatePawButton($("touchPaw"), pawReadout(p));
    const btn = $("touchUse"),
      ready = !!p.item && !p.roll && !p.spin;
    btn.classList.toggle("ready", ready);
    const label = ready ? items[p.item].split(" ")[0] : p.roll ? "?" : "ITEM";
    Art.draw(btn, label);
  }
  return { clear, setup, showItem };
})();
