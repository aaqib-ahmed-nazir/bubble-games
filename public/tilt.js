// Gravity projected into screen coordinates handles either landscape orientation.
let angleZero = null,
  tiltTurn = 0,
  usingMotion = false,
  lastReading = 0,
  checkMotion;
function gravityAngle(beta, gamma) {
  const rad = Math.PI / 180;
  const x = Math.cos(beta * rad) * Math.sin(gamma * rad),
    y = Math.sin(beta * rad);
  return Math.hypot(x, y) < 0.28 ? null : Math.atan2(x, y);
}
function steering(angle, center) {
  const delta =
    (Math.atan2(Math.sin(angle - center), Math.cos(angle - center)) * 180) /
    Math.PI;
  return (
    Math.sign(delta) * Math.min(1, Math.max(0, (Math.abs(delta) - 3) / 29))
  );
}
function disableTilt() {
  usingMotion = false;
  angleZero = null;
  tiltTurn = 0;
  clearTimeout(checkMotion);
  window.removeEventListener("deviceorientation", motionReading);
  if ($("tilt")) {
    $("tilt").textContent = "Tilt steering";
    $("center").hidden = true;
  }

  transmit();
}
function motionReading(e) {
  if (!usingMotion || e.beta == null || e.gamma == null) return;
  const angle = gravityAngle(e.beta, e.gamma);
  if (angle === null) {
    tiltTurn = 0;
    return;
  }
  if (angleZero === null) {
    angleZero = angle;
    $("tilt").textContent = "Tilt ON";
    $("center").hidden = false;
    clearTimeout(checkMotion);
  }
  tiltTurn += 0.42 * (steering(angle, angleZero) - tiltTurn);
  const now = performance.now();
  if (now - lastReading >= 27) {
    lastReading = now;
    transmit();
  }
}
function setupTilt() {
  $("center").onclick = () => {
    angleZero = null;
    tiltTurn = 0;
    transmit();
  };
  $("tilt").onclick = async () => {
    if (usingMotion) {
      disableTilt();
      return;
    }
    if (!isSecureContext && location.protocol === "http:") {
      const url = new URL(location.href);
      url.protocol = "https:";
      url.port = Number(location.port || 80) + 1;
      url.hash = new URLSearchParams({
        driver: identity,
        name: requestedName,
        character: requestedCharacter,
      }).toString();
      modal(
        '<h2>Tilt steering</h2><p>Motion needs HTTPS. This Mac uses a local certificate that your phone may not trust. If your browser shows a warning, keep using the directional pad.</p><button id="secure" class="gold">Open motion controller</button><button id="stay">Keep touch controls</button>',
      );
      $("secure").onclick = () => {
        closeModal();
        location.assign(url.href);
      };
      $("stay").onclick = closeModal;
      return;
    }
    try {
      if (typeof DeviceOrientationEvent === "undefined") throw Error();
      if (
        typeof DeviceOrientationEvent.requestPermission === "function" &&
        (await DeviceOrientationEvent.requestPermission()) !== "granted"
      )
        throw Error();
      usingMotion = true;
      angleZero = null;
      tiltTurn = 0;
      $("tilt").textContent = "Hold level…";
      window.addEventListener("deviceorientation", motionReading);
      checkMotion = setTimeout(() => {
        disableTilt();
        $("tilt").textContent = "No motion • Retry";
      }, 3500);
    } catch {
      $("tilt").textContent = "Motion blocked • Retry";
    }
  };
}
