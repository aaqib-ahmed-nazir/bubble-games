const $ = (id) => document.getElementById(id),
  players = new Map(),
  phone = !$("home");
let socket,
  phase = "lobby",
  course = REEF,
  laps = 3,
  cpu = 3,
  phonesOnly = false,
  previousCpu = 3,
  muted = false,
  audio,
  me,
  retry,
  turn = 0,
  roomCode = location.pathname.split("/")[1].toUpperCase();
let wakeLock,
  requestingWake = false,
  locked = false,
  joinPending = false,
  rememberPlayer = false,
  roundKey = "",
  challengeRun = null,
  currentGame = "kart";
function setRoomLock(value) {
  locked = value;
  $("lockRoom").setAttribute("aria-pressed", String(locked));
  $("lockRoom").setAttribute(
    "aria-label",
    locked ? "Unlock room" : "Lock room",
  );
  $("lockRoom").title = locked ? "Unlock room" : "Lock room";
  $("lockRoom").innerHTML = locked ? "<i>&#xf023;</i>" : "<i>&#xf09c;</i>";
  $("home").classList.toggle("locked", locked);
  $("scanTitle").textContent = $("hubJoin").querySelector("h2").textContent = locked ? "Room locked" : "Scan to join";
  broadcast();
}
async function keepAwake() {
  const active =
    !document.hidden &&
    (phone
      ? $("phone").classList.contains("pad")
      : phase === "race" || Party.on());
  if (!active) {
    if (wakeLock) await wakeLock.release().catch(() => {});
    return;
  }
  if (!navigator.wakeLock || wakeLock || requestingWake) return;
  requestingWake = true;
  try {
    const lock = await navigator.wakeLock.request("screen");
    wakeLock = lock;
    lock.addEventListener(
      "release",
      () => {
        if (lock === wakeLock) wakeLock = null;
      },
      { once: true },
    );
  } catch {
  } finally {
    requestingWake = false;
  }
}
document.addEventListener("visibilitychange", keepAwake);
function tone(freq, duration = 0.12, end = freq, type = "sine") {
  if (!audio || muted) return;
  let o = audio.createOscillator(),
    g = audio.createGain(),
    t = audio.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(end, t + duration);
  g.gain.setValueAtTime(0.055, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(t + duration);
}
function wakeAudio() {
  const first = !audio;
  audio ??= new AudioContext();
  audio.resume();
  if (first && !phone) Stage.sfx.wake();
}
document.addEventListener("keydown", () => !phone && wakeAudio());
document.addEventListener(
  "click",
  (e) => {
    const button = e.target.closest("button");
    if (button || !phone) wakeAudio();
    if (button) tone(510, 0.09, 740);
  },
  true,
);
function send(m) {
  if (socket?.readyState === 1) socket.send(JSON.stringify(m));
}
function connect() {
  socket = window.HostedConnection
    ? new window.HostedConnection(phone, roomCode)
    : new WebSocket(location.origin.replace("http", "ws"));
  const connection = socket;
  // A pending Wi-Fi handshake can otherwise leave the join button unresponsive.
  const waiting = setTimeout(() => {
    if (!phone || connection !== socket || connection.readyState !== 0) return;
    if ($("seats")) $("seats").textContent = "Still looking for the TV…";
    if ($("error") && joinPending)
      $("error").textContent = "Pairing… Keep the TV lobby open.";
  }, 3200);
  const deadline = setTimeout(
    () => {
      if (connection.readyState === WebSocket.CONNECTING) connection.close();
    },
    window.HostedConnection ? 15000 : 6000,
  );
  socket.onopen = () => {
    clearTimeout(waiting);
    clearTimeout(deadline);
    if (phone) {
      if (joinPending || sessionStorage.active === roomCode) join();
      else askSeats();
    } else send({ type: "host", code: sessionStorage.room });
  };
  socket.onmessage = (e) => {
    if (
      connection !== socket ||
      typeof e.data !== "string" ||
      e.data.length > 65536
    )
      return;
    let m;
    try {
      m = JSON.parse(e.data);
    } catch {
      return;
    }
    if (!m || typeof m !== "object" || Array.isArray(m)) return;
    if (phone) return phoneMessage(m);
    if (m.type === "room") {
      sessionStorage.room = m.code;
      $("qr").src = m.qr;
      $("qr").dataset.url = m.url;
      const address = new URL(m.url);
      $("url").textContent = m.hosted
        ? address.host + "/join"
        : address.host + address.pathname;
      $("joinHint").textContent = m.hosted
        ? "Room " + m.code + " • Scan or enter the code"
        : "Use your phone on the same Wi-Fi";
      $("qr").hidden = false;
      Party.joinCard(m);
      broadcast();
    }
    if (m.type === "join") {
      if (
        [...players.values()].some(
          (p) => p.id !== m.id && sameName(p.name, m.name),
        )
      ) {
        send({ type: "remove", id: m.id });
        return;
      }
      players.set(m.id, { ...m, turn: 0, online: true });
      Party.joined(m.id);
      if (phase !== "lobby" && currentGame === "kart") {
        const driver = drivers.find((p) => p.id === m.id);
        if (driver) driver.name = m.name;
      }
      roster();
      tone(580, 0.3, 1100);
    }
    if (
      m.type === "kart" &&
      players.has(m.id) &&
      (phase === "lobby" || phase === "results")
    ) {
      players.get(m.id).kit = Racer.kit(m.kit);
      roster();
    }
    if (m.type === "leave") {
      if (phase === "lobby" || (m.kicked && Party.on())) players.delete(m.id);
      else {
        Object.assign(players.get(m.id) || {}, {
          online: false,
          turn: 0,
          auto: false,
          gas: false,
          use: false,
          paw: false,
          brake: false,
          drift: false,
        });
        if (
          phase === "race" &&
          currentGame === "kart" &&
          drivers.some((p) => p.id === m.id && !p.done)
        )
          pauseRace();
      }
      Party.left(m.id);
      roster();
    }
    if (["pad", "gaze", "pick", "ink", "look"].includes(m.type)) Party.handle(m);
    if (m.type === "input") {
      let p = players.get(m.id);
      if (p) {
        Object.assign(p, {
          turn: m.turn,
          gas: m.gas,
          brake: m.brake,
          drift: m.drift,
          auto: m.auto,
        });
        p.last = performance.now();
        if (m.use && phase === "race") p.use = true;
        if (m.paw && phase === "race") p.paw = true;
      }
    }
  };
  socket.onclose = (event) => {
    clearTimeout(waiting);
    clearTimeout(deadline);
    if (connection !== socket) return;
    if (phone && event.code === 4004 && sessionStorage.active !== roomCode) {
      signup(
        "Can’t find the room. Check that the TV is open and scan its latest QR.",
      );
      return;
    }
    if (phone && (event.code === 4001 || event.code === 4002)) {
      clearTimeout(retry);
      sessionStorage.removeItem("active");
      if (event.code === 4002) turnDown(roomCode);
      autoGas = false;
      disableTilt();
      clearPad();
      signup(
        event.code === 4001
          ? "This remote moved to another tab."
          : "The host removed you from the room.",
      );
      return;
    }
    if (phone) {
      disableTilt();
      clearPad();
      if (sessionStorage.active !== roomCode) {
        signup(
          "Connection timed out. Check Wi-Fi and the TV's room code, then try again.",
        );
        return;
      }
      Pad.hide();
      $("phone").innerHTML =
        '<div role="status" class="panel reconnect">Reconnecting… Check that the TV is open and both devices are online.<a href="/join">Try another room</a></div>';
    } else {
      $("qr").hidden = true;
      $("url").textContent = "Reconnecting…";
      if (phase === "race" && [...players.keys()].some((id) => id !== "keys"))
        pauseRace();
      for (let p of players.values())
        if (p.id !== "keys") {
          p.online = false;
          if (phase === "lobby") players.delete(p.id);
        }
      roster();
    }
    retry = setTimeout(connect, 900);
  };
}
function broadcast() {
  keepAwake();
  send({
    type: "phase",
    phase,
    locked,
    // The host can recreate reserved seats after the LAN server restarts.
    reserved:
      phase === "lobby"
        ? []
        : [...players.values()]
            .filter((p) => p.id !== "keys")
            .map(({ id, name, slot, kit, look }) => ({
              id,
              name,
              slot,
              kit,
              look,
            })),
    track: tracks[course][0],
    event: gameModes[mode].name,
    game: currentGame,
    open: Party.on(),
    keyboard: players.has("keys")
      ? { slot: players.get("keys").slot, name: players.get("keys").name }
      : null,
  });
}
function setPhonesOnly(value) {
  if (value === phonesOnly) return;
  phonesOnly = value;
  if (phonesOnly) {
    previousCpu = cpu;
    cpu = 0;
    players.delete("keys");
  } else cpu = previousCpu;
  $("phonesOnly").setAttribute("aria-pressed", String(phonesOnly));
  $("phonesOnly").querySelector("span").textContent = phonesOnly ? "ON" : "OFF";
  broadcast();
  roster();
}
function sameName(a, b) {
  return Racer.key(a) === Racer.key(b);
}
function roster() {
  summary();
  if (
    phase === "lobby" &&
    $("addRival") &&
    players.size >= 2 &&
    $("modal").open
  )
    closeModal();
  if (phase === "results" && $("away")) {
    const unavailable = [...players.values()].filter((p) => !p.online);
    $("away").hidden = !unavailable.length;
    $("away").textContent =
      "Waiting for " +
      unavailable.map((p) => p.name).join(", ") +
      ". Reconnect to continue.";
    $("again").disabled = $("nextCourse").disabled = unavailable.length > 0;
  }
  if (phase === "paused" && currentGame === "kart" && $("resume")) {
    const missing = drivers.filter(
      (d) => !d.bot && !d.done && !players.get(d.id)?.online,
    );
    $("resume").disabled = missing.length > 0;
    $("missing").textContent = missing.length
      ? "Waiting for " +
        missing.map((d) => d.name).join(", ") +
        ". Reconnect the phone or return to the lobby."
      : "";
  }
  if ($("character"))
    updateSeats(
      [...players.values()].filter((p) => p.id !== "keys").map((p) => p.slot),
    );
  $("keyboard").hidden = phonesOnly;
  $("keyboard").disabled = players.size === 8 && !players.has("keys");
  $("start").disabled = phonesOnly && !players.size;
  $("start").innerHTML = $("start").disabled
    ? "Waiting for phones"
    : "<i>&#xf11e;</i> Start Race <i>&#xf054;</i>";

  $("roster").replaceChildren();
  $("roster").hidden = !players.size;
  for (let p of players.values()) {
    const div = document.createElement("div");
    div.textContent =
      faces[p.slot] +
      " " +
      p.name +
      (p.slot === 0 && p.name !== "Bubble" ? " • Bubble" : "");
    const source = document.createElement("small");
    source.textContent =
      p.id === "keys" ? (directPlay ? "Touch" : "Keyboard") : "Phone";
    const remove = document.createElement("button");
    remove.setAttribute("aria-label", "Remove " + p.name);
    remove.textContent = "×";
    remove.onclick = () => {
      if (p.id === "keys") {
        players.delete("keys");
        Party.left("keys");
        broadcast();
        roster();
      } else send({ type: "remove", id: p.id });
    };
    if (p.kit) {
      const art = document.createElement("img");
      art.src = "/kart" + Racer.kit(p.kit) + ".webp";
      art.alt = art.title = Racer.kits[Racer.kit(p.kit)].name;
      div.prepend(art);
    }
    div.append(source, remove);
    div.style.borderColor = colors[p.slot];
    $("roster").append(div);
  }
  $("keyboard").innerHTML =
    "<i>&#xf11c;</i> " +
    (players.has("keys") ? "Edit keyboard player" : "Add keyboard player");
}
function modal(html) {
  $("modal").innerHTML = html;
  if (!$("modal").open) $("modal").showModal();
}
function closeModal() {
  $("modal").close();
}
function updateSeats(busy = [], block = "") {
  if (!$("character")) return;
  const select = $("character");
  for (const [i, name] of characters.entries()) {
    const option = select.options[i + 1];
    if (!option) continue;
    option.disabled = busy.includes(i);
    option.textContent =
      faces[i] + "  " + name + (option.disabled ? " • taken" : "");
  }
  if (busy.includes(Number(select.value))) {
    select.value = "-1";
    if ($("error"))
      $("error").textContent =
        "Your driver is taken. Auto pick will find a free one.";
  }
  if ($("seats")) {
    $("seats").textContent = block || 8 - busy.length + " free · Ready to join";
    $("seats").classList.toggle("blocked", !!block);
    $("joinButton").disabled = !!block;
  }
  paintDrivers();
}
function paintDrivers() {
  const select = $("character");
  if (!select) return;
  for (const [i, button] of [...$("driverStrip").children].entries()) {
    const option = select.options[i];
    button.disabled = option.disabled;
    button.setAttribute("aria-label", option.textContent);
    button.title = option.textContent;
    button.setAttribute("aria-pressed", String(select.value === option.value));
  }
}
function chooseCharacter(initial = -1) {
  const select = $("character");
  const strip = document.createElement("div");
  strip.id = "driverStrip";
  strip.setAttribute("role", "group");
  strip.setAttribute("aria-label", "Drivers");
  select.closest("label").after(strip);
  for (const slot of [-1, 0, 1, 2, 3, 4, 5, 6, 7]) {
    const option = new Option(
      slot === -1 ? "Auto pick" : faces[slot] + "  " + characters[slot],
      slot,
    );
    select.add(option);
    const button = document.createElement("button");
    button.type = "button";
    if (slot === 0) button.append(bubbleIcon());
    else if (slot === -1) button.textContent = "?";
    else button.textContent = faces[slot];
    button.onclick = () => {
      select.value = String(slot);
      select.onchange();
    };
    strip.append(button);
  }
  select.value = String(Racer.slot(initial) ? initial : -1);
  select.onchange = () => {
    select.setCustomValidity("");
    paintDrivers();
  };
  if (phone) {
    paintDrivers();
    select.onfocus = askSeats;
  } else
    updateSeats(
      [...players.values()].filter((p) => p.id !== "keys").map((p) => p.slot),
    );
}
function askSeats() {
  if (phone && $("name") && !joinPending && socket?.readyState === 1)
    send({ type: "seats", code: roomCode, id: identity });
}
const saveLine =
  '<label class="saveProfile"><input type="checkbox" name="remember"> Save my racer on this device</label>';
function kartSetup(o) {
  mode = o.mode;
  laps = o.laps;
  cpu = o.cpu;
  mirror = false;
  mischief = true;
  course = o.course;
  change(0);
}
function keyboard(auto = false, go = start) {
  if (players.size === 8 && !players.has("keys")) return;
  modal(
    '<form><h2>Who\'s playing?</h2><input aria-label="Racer name" placeholder="Your name" maxlength="12" autofocus><label class="choose">Character<select id="character"></select></label>' +
      saveLine +
      (Party.mode === "kart"
        ? "<p>↑ Gas • ↓ Brake • ← → Steer<br>Shift to drift • Space for items • E for paw</p>"
        : "<p>Arrow keys to move • Space for the big button<br>Shift for the second • Mouse to aim</p>") +
      '<button class="gold">' +
      (!auto ? "Ready!" : go === start ? "Start Race" : "Let\'s play") +
      '</button></form><button id="cancel">Cancel</button>',
  );
  let input = $("modal").querySelector("input");
  const pref = Garage.preferred();
  input.value = players.get("keys")?.name || pref?.name || "";
  Garage.bindSave(input.form);
  input.oninput = () => input.setCustomValidity("");
  chooseCharacter(players.get("keys")?.slot ?? pref?.selection);
  if (directPlay) {
    if (Party.mode === "kart")
      input.form.querySelector("p").textContent =
        "You drive forward by yourself. Slide down while steering to drift. Release for turbo!";
    else input.form.querySelector("p").remove();
    input.removeAttribute("autofocus");
    input.blur();
  } else input.focus();
  $("cancel").onclick = closeModal;
  if (players.has("keys") && !directPlay) {
    let remove = document.createElement("button");
    remove.textContent = "Remove player";
    remove.onclick = () => {
      players.delete("keys");
      Party.left("keys");
      broadcast();
      roster();
      closeModal();
    };
    $("modal").append(remove);
  }
  $("modal").querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    const free = (i) =>
      ![...players.values()].some((p) => p.id !== "keys" && p.slot === i);
    const choice = Number($("character").value);
    if (choice >= 0 && !free(choice)) {
      $("character").setCustomValidity("That driver is taken.");
      $("character").reportValidity();
      return;
    }
    const slot = choice >= 0 ? choice : Racer.pick(free);
    if (slot < 0) return closeModal();
    const nick = Racer.nickname(input.value) || "Player";
    if (!Garage.allowSave(input.form, nick)) return;
    if (
      [...players.values()].some(
        (p) => p.id !== "keys" && sameName(p.name, nick),
      )
    ) {
      input.setCustomValidity("This name is already in the lobby.");
      input.reportValidity();
      return;
    }
    Garage.selectProfile(nick, choice, input.form.elements.remember.checked);
    players.set("keys", {
      id: "keys",
      name: nick,
      kit: Garage.equipment(nick),
      look: Garage.outfit(nick),
      slot,
      online: true,
      turn: 0,
    });
    Party.joined("keys");
    broadcast();
    roster();
    closeModal();
    if (auto) go();
  };
}
function change(n) {
  course = (course + n + tracks.length) % tracks.length;
  $("track").textContent = tracks[course][0];
  $("courseNumber").textContent =
    (mirror ? "MIRROR " : "COURSE ") + (course + 1) + " / " + tracks.length;
  $("thumb").getContext("2d").drawImage(paint(course, true), 0, 0, 150, 104);
  summary();
  if (n && phase === "lobby") rememberSetup();
}
function start(continueCup = false) {
  if ([...players.values()].some((p) => !p.online)) return lobby();
  if (!players.size) return phonesOnly ? lobby() : keyboard(true);
  if (mode === "crown" && players.size + cpu < 2) {
    modal(
      '<h2>Crown Chase needs a rival</h2><p>Invite a second phone or race against the AI.</p><button class="gold" id="addRival">Add one AI &amp; race</button><button id="chooseMode">Change mode</button><button id="ok">Back to lobby</button>',
    );
    $("ok").onclick = closeModal;
    $("chooseMode").onclick = settings;
    $("addRival").onclick = () => {
      setPhonesOnly(false);
      cpu = 1;
      rememberSetup();
      roster();
      start();
    };
    return;
  }
  if (!renderer && !$("world").getContext("webgl2", { antialias: true })) {
    modal(
      '<h2>3D graphics unavailable</h2><p>Enable hardware acceleration in the TV browser or use Chrome on your Mac.</p><button id="ok">OK</button>',
    );
    $("ok").onclick = closeModal;
    return;
  }
  stopPodium();
  if (mode === "cup" && continueCup !== true) cup = newCup(course);
  if (challengeRun && !matchingChallenge()) challengeRun = null;
  closeModal();
  $("garage")?.close();
  roundKey = Garage.code();
  phase = "race";
  broadcast();
  $("home").hidden = $("help").hidden = true;
  $("game").hidden = $("pause").hidden = false;
  for (let p of players.values()) {
    p.turn = 0;
    p.use = p.paw = false;
  }
  if (directPlay) TouchPlay.clear();
  resetRace();
  playMusic();
}
function lobby() {
  if (Party.night) return Party.hub();
  stopPodium();
  closeModal();
  phase = "lobby";
  cup = null;
  stopMusic();
  broadcast();
  $("home").hidden = $("help").hidden = false;
  $("game").hidden = $("pause").hidden = true;
  for (let p of players.values()) if (!p.online) players.delete(p.id);
  roster();
}
const held = new Set();
function releaseKeyboard() {
  for (const p of players.values()) p.use = p.paw = false;
  if (directPlay) TouchPlay.clear();
  held.clear();
  const keys = players.get("keys");
  if (keys)
    Object.assign(keys, {
      turn: 0,
      gas: false,
      brake: false,
      drift: false,
      use: false,
    });
}
function pauseRace() {
  if (Party.on()) return Party.pause();
  if (phase !== "race") return;
  cancelAnimationFrame(animation);
  phase = "paused";
  releaseKeyboard();
  updateMix();
  broadcast();
  pitStop();
}
function pitStop() {
  modal(
    '<h2>Pit stop!</h2><p id="missing"></p><button id="resume" class="gold">Resume</button><button id="arrangeIt">🎮 Move my buttons</button><button id="endRace">End race &amp; see results</button><button id="exit">Back to lobby</button>',
  );
  $("arrangeIt").hidden = !directPlay;
  $("arrangeIt").onclick = () => {
    closeModal();
    Layout.edit(true, pitStop);
  };
  $("endRace").hidden = !finished.length;
  $("endRace").onclick = results;
  roster();
  $("resume").onclick = () => {
    closeModal();
    clock = performance.now();
    phase = "race";
    if (!song || elapsed < 0) playMusic();
    updateMix();
    broadcast();
    animation = requestAnimationFrame(frame);
  };
  $("exit").onclick = lobby;
}
function host() {
  $("loading").remove();
  parent.awake?.();
  if (directPlay) TouchPlay.setup();
  else if (window.HostedConnection && !window.RTCPeerConnection) {
    $("joinHint").textContent = "This browser can’t connect phones.";
    $("url").textContent = "Try Chrome or Safari.";
    $("qr").hidden = true;
  } else connect();
  document.querySelector("nav").hidden = false;
  restoreSetup();
  if (new URLSearchParams(location.search).has("daily")) {
    mode = "chase";
    course = dailyTrack();
    mirror = false;
    laps = 1;
  }
  if (!directPlay || new URLSearchParams(location.search).has("daily") || new URLSearchParams(location.search).has("challenge")) change(0);
  $("prev").onclick = () => change(-1);
  $("next").onclick = () => change(1);
  $("settings").onclick = $("setup").onclick = settings;
  $("keyboard").onclick = () => keyboard();
  $("phonesOnly").onclick = () => {
    setPhonesOnly(!phonesOnly);
    rememberSetup();
  };
  if (!directPlay && sessionStorage.phonesOnly === "true") setPhonesOnly(true);
  $("start").onclick = () => start();
  $("pause").onclick = pauseRace;
  $("sound").onclick = () => {
    muted = !muted;
    if (phase === "race") updateMix();
    Stage.sfx.level();
    $("sound").innerHTML = muted ? "<i>&#xf6a9;</i>" : "<i>&#xf028;</i>";
  };
  $("full").onclick = () =>
    parent.fillScreen
      ? parent.fillScreen(true)
      : document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen?.();
  // iPhones cannot fill the screen from a web page.
  $("full").hidden = !document.documentElement.requestFullscreen;
  $("help").onclick = howToPlay;
  $("garageButton").onclick = Garage.show;
  $("lockRoom").onclick = () => setRoomLock(!locked);
  $("lockedBadge").onclick = () => setRoomLock(false);
  $("modal").oncancel = (e) => {
    if (phase !== "lobby") {
      e.preventDefault();
      if (phase === "paused") ($("resume") || $("ok"))?.click();
    }
  };
  function key(e) {
    if (Party.on()) return;
    if (phase !== "race") {
      held.clear();
      return;
    }
    if (e.code === "Escape" && e.type === "keydown") {
      e.preventDefault();
      pauseRace();
      return;
    }
    let p = players.get("keys");
    if (!p) return;
    if (
      [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "KeyA",
        "KeyD",
        "KeyE",
        "Space",
      ].includes(e.code)
    )
      e.preventDefault();
    if (e.type === "keydown") held.add(e.code);
    else held.delete(e.code);
    p.gas = held.has("ArrowUp") || held.has("KeyW");
    p.brake = held.has("ArrowDown") || held.has("KeyS");
    p.drift = held.has("ShiftLeft") || held.has("ShiftRight");
    p.turn =
      Number(held.has("ArrowRight") || held.has("KeyD")) -
      Number(held.has("ArrowLeft") || held.has("KeyA"));
    if (e.code === "KeyE" && !e.repeat && e.type === "keydown") p.paw = true;
    if (e.code === "Space" && !e.repeat && e.type === "keydown") p.use = true;
  }
  Party.setup();
  const query = new URLSearchParams(location.search);
  if (query.has("daily") || query.has("challenge")) Party.kartMenu();
  else Party.hub();
  offerChallenge(Garage.fromURL(location.search));
  if (query.has("trailer")) {
    Party.trailer();
    query.delete("trailer");
    history.replaceState(
      null,
      "",
      location.pathname + (query.size ? "?" + query : ""),
    );
  }
  const invited = Invite.arrive(location.search);
  if (query.has("pal")) {
    query.delete("pal");
    history.replaceState(
      null,
      "",
      location.pathname + (query.size ? "?" + query : ""),
    );
  }
  const begin = (id) => {
    if (players.size) Party.play(id);
    else keyboard(true, () => Party.play(id));
  };
  const opened = Brag.offer(location.search, begin) || Daily.offer(location.search, () => begin("daily")) || Deck.offer(location.search, begin);
  if (!opened && query.has("makequiz")) {
    query.delete("makequiz");
    history.replaceState(null, "", location.pathname + (query.size ? "?" + query : ""));
    Deck.open(() => begin("quiz"));
  } else if (!opened && query.has("game")) {
    const wanted = query.get("game");
    query.delete("game");
    history.replaceState(null, "", location.pathname + (query.size ? "?" + query : ""));
    if (wanted === "daily" || Catalog.get(wanted)) begin(wanted);
  }
  if (invited && !$("modal").open) {
    modal(
      '<div id="invited"></div><h2>You’re in the squad!</h2><p>Finish one game and you and your friend both unlock the Bestie hearts. They’re not for sale.</p><button class="gold" id="ok">Bet. Let’s go</button>',
    );
    $("invited").append(Invite.poster());
    $("ok").onclick = closeModal;
  }
  if (directPlay) {
    offerNear();
    setInterval(offerNear, 15000);
    document.addEventListener("visibilitychange", offerNear);
  }
  window.onkeydown = window.onkeyup = key;
  window.onblur = releaseKeyboard;
  setInterval(() => {
    for (let p of players.values())
      if (p.id !== "keys" && performance.now() - p.last > 750)
        Object.assign(p, {
          turn: 0,
          gas: false,
          brake: false,
          drift: false,
          auto: false,
        });
  }, 250);
}
// Someone at home opened the game on the TV. Ask once, then one tap joins.
async function offerNear() {
  const busy = () => document.hidden || Party.mode !== "hub" || document.querySelector("dialog[open]");
  if (busy()) return;
  const [code] = await nearRooms();
  if (!code || busy()) return;
  modal(
    '<div id="nearBy"><i>📺</i><h2>Join the TV?</h2><p></p><button class="gold" id="ok">Join in</button><button id="notNow">Not now</button></div>',
  );
  $("nearBy").querySelector("p").textContent = "Room " + code + " is live on your Wi-Fi.";
  $("ok").onclick = () => top.location.assign("/" + code + "#in");
  $("notNow").onclick = () => closeModal();
  $("modal").addEventListener("close", () => turnDown(code), { once: true });
}
// A new QR scan in the same browser must reclaim the original driver's seat.
const driverKey = "bubble-kart-driver-" + roomCode;
let requestedName = "",
  requestedCharacter = -1,
  // Arrived from a scan or the "Join in" button inside the game.
  quick = false,
  identity;
const manualJoin =
  phone && (roomCode === "JOIN" || roomCode === "CONTROLLER.HTML");
if (phone && !manualJoin) {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (!/^bubble-kart-driver-[A-Z0-9]{4,6}-until$/.test(k)) continue;
      if (Number(localStorage.getItem(k)) < Date.now()) {
        const idKey = k.slice(0, -6);
        localStorage.removeItem(idKey);
        localStorage.removeItem(k);
      }
    }
    identity = localStorage.getItem(driverKey);
  } catch {}
  if (!Racer.identity(identity))
    identity =
      (sessionStorage.active === roomCode &&
      Racer.identity(sessionStorage.driver)
        ? sessionStorage.driver
        : null) ||
      Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
  sessionStorage.driver = identity;
  try {
    localStorage.setItem(driverKey, identity);
    localStorage.setItem(driverKey + "-until", String(Date.now() + 86400000));
  } catch {}
}
const remembered = () =>
  joinPending ? rememberPlayer : sessionStorage.rememberRacer === "true";
function join() {
  send({
    type: "join",
    id: identity,
    code: roomCode,
    name: requestedName,
    character: requestedCharacter,
    kit: Garage.equipment(requestedName, remembered()),
    look: Garage.outfit(requestedName, remembered()),
  });
}
// Rooms opened on this same internet connection that nobody said no to.
const turnedDown = () => (sessionStorage.notNow || "").split(",");
const turnDown = (code) => (sessionStorage.notNow = [...turnedDown().slice(-20), code]);
async function nearRooms() {
  if (!window.HostedConnection) return [];
  try {
    const r = await fetch("/api/pair", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: '{"kind":"near"}',
      signal: AbortSignal.timeout(2500),
    });
    const { rooms } = await r.json();
    return rooms.filter((c) => /^[A-HJ-NP-Z2-9]{6}$/.test(c) && !turnedDown().includes(c)).slice(0, 3);
  } catch {
    return [];
  }
}
// Keep browser gestures out of the remote without changing the TV or join form.
const viewport = document.querySelector('meta[name="viewport"]');
const normalViewport = viewport.content;
function setRemoteLock(active) {
  document.documentElement.classList.toggle("remote", active);
  viewport.content = active
    ? normalViewport + ",minimum-scale=1,maximum-scale=1,user-scalable=no"
    : normalViewport;
}
const nicknames = "Biscuit Mochi Noodle Waffle Pickles Peanut Nugget Pudding Muffin Tofu Dumpling Pretzel Olive Crumpet Taco Bean Sushi Cookie Pepper Ziggy".split(" ");
function enterRoom() {
  $("phone").hidden = false;
  const count = window.HostedConnection ? 6 : 4;
  $("phone").innerHTML =
    `<form class="panel"><img src="/favicon.svg" class="joinIcon" alt="Bubble">
    <h2>Join a TV</h2><div id="near"></div>${Scan.able() ? '<button type="button" class="gold" id="scan">📷 Scan the code</button>' : ""}
    <p role="status" id="error"></p><p>${Scan.able() ? "Or type" : "Type"} the ${count}-character code on the TV.</p>
    <input id="room" aria-label="Room code" placeholder="Room code" maxlength="${count}" minlength="${count}" pattern="[A-Za-z0-9]{${count}}" autocapitalize="characters" spellcheck="false" autocomplete="off" required>
    <button${Scan.able() ? "" : ' class="gold"'}>Find room</button><a href="/">Play on this screen instead</a></form>`;
  $("room").oninput = () => {
    $("room").setCustomValidity("");
    if ($("room").value.length === count) $("phone").querySelector("form").requestSubmit();
  };
  const scan = async () => {
    $("error").textContent = "";
    const { go, note } = await Scan.open();
    if (go) location.assign(go + "#in");
    else if (note) $("error").textContent = note;
  };
  if ($("scan")) $("scan").onclick = scan;
  // A TV on the same Wi-Fi needs one tap. Otherwise "Join a TV" inside the
  // game goes straight to the camera.
  let camera = $("scan") && location.hash === "#scan";
  if (camera) history.replaceState(null, "", "/join");
  const look = async () => {
    const found = document.hidden ? [] : await nearRooms();
    if (!$("near")) return;
    $("near").replaceChildren(
      ...found.map((code) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "gold";
        b.textContent = "📺 Join room " + code;
        b.onclick = () => location.assign("/" + code + "#in");
        return b;
      }),
    );
    $("scan")?.classList.toggle("gold", !found.length);
    if (camera && !found.length) scan();
    camera = false;
    setTimeout(look, 6000);
  };
  look();
  $("phone").querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    const code = $("room").value.toUpperCase();
    if (code === "JOIN") {
      $("room").setCustomValidity("Check the code on the TV.");
      $("room").reportValidity();
    } else location.assign("/" + code);
  };
}
function signup(error = "") {
  me = null;
  joinPending = false;
  setRemoteLock(false);
  Pad.hide();
  $("wardrobe")?.close();
  $("phone").hidden = false;
  $("phone").className = "";
  keepAwake();
  $("phone").innerHTML =
    '<form class="panel signup"><header><img class="joinIcon" src="/favicon.svg" alt="Bubble"><div><h2>Join the party!</h2><a id="roomLink" href="/join" aria-label="Change room"></a></div></header><p role="status" id="error"></p><input id="name" maxlength="12" placeholder="Your nickname" aria-label="Your name" required autocomplete="nickname"><label class="choose">Character<select id="character"></select></label>' +
    saveLine +
    '<button class="gold" id="joinButton">Join in</button><footer><span id="seats">Finding the TV…</span><button type="button" id="openGarage">My garage</button></footer></form>';
  $("roomLink").textContent = "Room " + roomCode + "  ·  Change";
  $("error").textContent = error;
  $("name").value = requestedName;
  $("name").onfocus = () => $("name").select();
  $("openGarage").onclick = Garage.show;
  chooseCharacter(requestedCharacter);
  Garage.bindSave($("name").form);
  if (socket?.readyState === 1) askSeats();
  else if (error) $("seats").textContent = "Tap Join to retry";
  $("name").form.onsubmit = (e) => {
    e.preventDefault();
    requestedName = Racer.nickname($("name").value);
    requestedCharacter = Number($("character").value);
    if (!requestedName) {
      $("error").textContent = "Enter a racer name.";
      return;
    }
    if (!Garage.allowSave(e.target, requestedName)) return;
    joinPending = true;
    rememberPlayer = e.target.elements.remember.checked;
    $("error").textContent = "Connecting to the TV…";
    $("joinButton").disabled = true;
    if (socket?.readyState === 1) join();
    else if (socket?.readyState !== 0) {
      clearTimeout(retry);
      connect();
    }
  };
}
const touches = new Map();
let autoGas = false;
function transmit(use = false, paw = false) {
  const keys = new Set([...touches.values()].flat());
  document
    .querySelectorAll("#controls button")
    .forEach((b) => b.classList.toggle("down", keys.has(b.id)));
  turn = Number(keys.has("right")) - Number(keys.has("left")) || tiltTurn;

  send({
    type: "input",
    turn,
    gas: keys.has("gas"),
    brake: keys.has("brake"),
    drift: keys.has("drift"),
    use,
    paw,
    auto: autoGas,
  });
}
function clearPad() {
  autoGas = false;
  if ($("auto")) {
    $("auto").textContent = "Auto-gas OFF";
    $("auto").setAttribute("aria-pressed", "false");
  }
  tiltTurn = 0;
  touches.clear();
  document.querySelectorAll(".down").forEach((b) => b.classList.remove("down"));
  transmit();
}
function phoneMessage(m) {
  if (
    m.type === "seats" &&
    $("name") &&
    !joinPending &&
    Array.isArray(m.busy)
  ) {
    updateSeats(
      m.busy.filter(Racer.slot),
      typeof m.blocked === "string" ? m.blocked.slice(0, 80) : "",
    );
    return;
  }
  if (typeof m.error === "string" && m.error && m.error.length <= 180) {
    if (m.error.includes("character")) {
      requestedCharacter = -1;
      if (quick) return void ((quick = false), join());
    }
    if (m.error.startsWith("Waiting") && sessionStorage.active === roomCode) {
      clearTimeout(retry);
      retry = setTimeout(join, 1500);
    }
    if (m.error.startsWith("Waiting") && $("name") && !joinPending) {
      $("seats").textContent = "Waiting for the TV…";
      return;
    }
    if (!m.error.startsWith("Waiting")) sessionStorage.removeItem("active");
    signup(m.error);
    return;
  }
  if (m.type === "pad") {
    if (me) partyView(m.v);
    return;
  }
  const phases = ["lobby", "race", "paused", "results"];
  if (m.type === "joined") {
    if (
      m.id !== identity ||
      !Racer.slot(m.slot) ||
      !Racer.nickname(m.name) ||
      !phases.includes(m.phase)
    )
      return;
    m.name = Racer.nickname(m.name);
    if (!joinPending && sessionStorage.active !== roomCode) return;
    if (joinPending) {
      Garage.selectProfile(requestedName, requestedCharacter, rememberPlayer);
      sessionStorage.rememberRacer = String(rememberPlayer);
    } else if (
      sessionStorage.rememberRacer === "true" &&
      Garage.preferred()?.name === m.name
    ) {
      Garage.selectProfile(m.name, Garage.preferred().selection, true);
    }
    joinPending = false;
    clearTimeout(retry);
    setRemoteLock(true);
    me = m;
    turn = 0;
    sessionStorage.active = roomCode;
    sessionStorage.driver = identity;
    try {
      localStorage.setItem(driverKey, identity);
      localStorage.setItem(driverKey + "-until", String(Date.now() + 86400000));
    } catch {}
    sessionStorage.driverName = m.name;
    requestedCharacter = m.slot;
    sessionStorage.character = m.slot;
    $("phone").className = "pad";
    keepAwake();
    $("phone").style.setProperty("--paint", colors[m.slot]);
    $("phone").innerHTML =
      `<div id="info"><div id="who"></div><div id="state"></div><button id="quit">Leave</button></div>
      <div id="controls">
        <div id="dpad">
          <button id="item" aria-label="Use item"></button>
          <button id="left" aria-label="Left"><i>&#xf053;</i></button>
          <button id="right" aria-label="Right"><i>&#xf054;</i></button>
          <button id="drift" aria-label="Drift"></button>
        </div>
        <div id="readout">
          <div id="remoteCat"></div>
          <button id="paw" class="pawButton" aria-label="Paw swipe or block" hidden></button>
          <div id="lights" aria-hidden="true"></div>
          <div id="dash"></div>
          <div id="pickup"></div>
          <div id="tip"></div>
        </div>
        <div id="actions">
          <button id="brake" aria-label="Brake, button 1"><strong data-label="1"></strong><span></span></button>
          <button id="gas" aria-label="Gas, button 2"><strong data-label="2"></strong><span></span></button>
        </div>
      </div>
      <div id="options"><button id="remoteAgain" hidden></button><button id="remoteHub" hidden>All games</button><button id="remoteProfile">My garage</button><button id="tilt">Tilt steering</button><button id="center" hidden>Center</button><button id="auto"></button></div>`;
    for (const [e, label] of [["#item", "ITEM"], ["#drift", "DRIFT"], ["#paw", "PAW"], ["#brake span", "BRAKE"], ["#gas span", "GAS"]]) Art.draw($("phone").querySelector(e), label);
    touches.clear();
    $("remoteCat").replaceChildren(bubbleIcon(), bubbleIcon(true));
    setupTilt();
    for (let i = 0; i < 8; i++) {
      const led = document.createElement("span");
      if (i === m.slot) led.className = "lit";
      $("lights").append(led);
    }
    const toggle = () => {
      $("auto").textContent = "Auto-gas " + (autoGas ? "ON" : "OFF");
      $("auto").setAttribute("aria-pressed", String(autoGas));
      transmit();
    };
    $("remoteProfile").onclick = Garage.show;
    $("remoteAgain").onclick = () => send({ type: "pick", n: 50, t: 0 });
    $("remoteHub").onclick = () => send({ type: "pick", n: 51, t: 0 });
    $("auto").onclick = () => {
      autoGas = !autoGas;
      toggle();
    };
    toggle();
    $("who").textContent =
      faces[m.slot] +
      " " +
      m.name +
      (m.slot === 0 && m.name !== "Bubble" ? " • Bubble" : "");
    $("quit").onclick = () => {
      disableTilt();
      clearPad();
      for (const key of [
        "active",
        "driverName",
        "character",
        "rememberRacer",
        "driver",
      ])
        sessionStorage.removeItem(key);
      try {
        localStorage.removeItem(driverKey);
        localStorage.removeItem(driverKey + "-until");
      } catch {}
      socket.onclose = null;
      send({ type: "quit" });
      socket.close();
      signup();
      connect();
    };
    for (const button of document.querySelectorAll("#controls button")) {
      function press(e) {
        let keys = [button.id];
        if (button.closest("#dpad") && button.id !== "item") {
          const area = $("dpad").getBoundingClientRect();
          const x = (e.clientX - area.left) / area.width - 0.5,
            y = (e.clientY - area.top) / area.height - 0.5;
          keys = [];
          if (Math.abs(x) > 0.115) keys.push(x < 0 ? "left" : "right");
          if (y > 0.135) keys.push("drift");
        }
        touches.set(e.pointerId, keys);
        transmit(button.id === "item", button.id === "paw");
      }
      button.onpointerdown = (e) => {
        e.preventDefault();
        button.setPointerCapture(e.pointerId);
        press(e);
        navigator.vibrate?.(15);
      };
      button.onpointermove = (e) => {
        if (
          button.id !== "item" &&
          button.closest("#dpad") &&
          touches.has(e.pointerId)
        )
          press(e);
      };
      button.onlostpointercapture =
        button.onpointerup =
        button.onpointercancel =
          (e) => {
            if (touches.delete(e.pointerId)) transmit();
          };
    }
  }
  if (!me || !$("state")) return;
  if ((m.type === "phase" || m.type === "joined") && phases.includes(m.phase)) {
    const was = phase;
    phase = m.phase;
    if (m.game === "kart" || !m.game) Pad.hide();
    $("remoteAgain").hidden = $("remoteHub").hidden = true;
    me.chase = m.event === gameModes.chase.name;
    if (
      (phase === "lobby" && (phase !== was || m.type === "joined")) ||
      phase === "results" ||
      phase === "paused"
    )
      clearPad();
    updatePawButton($("paw"), null);
    $("remoteCat").hidden = false;
    $("remoteCat").classList.toggle("happy", phase === "results");
    $("dash").textContent = "";
    $("tip").textContent = "";
    $("item").classList.remove("loaded");
    $("quit").hidden = phase !== "lobby";
    $("remoteProfile").hidden = phase !== "lobby" && phase !== "results";
    $("remoteProfile").textContent = "My garage";
    $("remoteProfile").onclick = Garage.show;
    if (phase === "race") {
      $("garage")?.close();
      $("wardrobe")?.close();
    }
    $("state").textContent = {
      lobby: "Ready • Hold sideways",
      paused: "Pit stop",
      race: "Watch the TV!",
      results: "Finish!",
    }[phase];
    $("pickup").textContent =
      phase === "lobby" && typeof m.event === "string"
        ? m.event.slice(0, 40)
        : "Bubble Kart";
    if (phase === "lobby")
      $("tip").textContent =
        typeof m.track === "string" ? m.track.slice(0, 40) : "";
  }
  if (m.type === "status" && me) {
    if (
      m.id !== me.id ||
      !Number.isInteger(m.rank) ||
      m.rank < 1 ||
      m.rank > 8 ||
      typeof m.status !== "string"
    )
      return;
    if (
      ["status", "item", "tip"].some(
        (k) => m[k] != null && (typeof m[k] !== "string" || m[k].length > 64),
      )
    )
      return;
    if (
      (m.speed != null && !Number.isFinite(m.speed)) ||
      (m.treats != null && !Number.isInteger(m.treats))
    )
      return;
    if (
      phase === "results" &&
      m.result?.slot === me.slot &&
      Garage.record(m.result, me.name)
    ) {
      $("remoteProfile").textContent = "Race card";
      $("remoteProfile").onclick = () => Garage.showCard();
    }
    if (phase === "race" && m.ready && !$("item").classList.contains("loaded"))
      navigator.vibrate?.([35, 55, 35]);
    const toBlock = m.paw === "BLOCK" && $("paw").dataset.state !== "BLOCK";
    updatePawButton($("paw"), phase === "race" ? m.paw : null);
    $("remoteCat").hidden = !$("paw").hidden;
    if (toBlock && phase === "race") navigator.vibrate?.([32, 40, 32]);
    $("state").textContent =
      (m.crowned === true ? "👑 " : "") +
      (me.chase ? "" : "#" + m.rank + " · ") +
      m.status;
    $("remoteCat").classList.toggle("happy", !!m.party || phase === "results");
    $("pickup").textContent =
      m.item || (m.party ? "Zoomies!" : m.magnet ? "🌿 Catnip" : "Bubble Kart");
    $("item").classList.toggle("loaded", phase === "race" && !!m.ready);
    $("tip").textContent =
      m.tip || (m.treats ? "🐟 " + m.treats + " treats" : "");
    $("dash").textContent = m.speed == null ? "" : m.speed + " km/h";
  }
}
// The TV chooses a layout for every party game. Kart keeps its own remote.
function partyView(v) {
  if (!v || typeof v !== "object") return;
  if (v.l === "kart") {
    Pad.hide();
    const over = phase === "results",
      idle = phase === "lobby";
    $("remoteAgain").hidden = !(v.cap === true && (over || idle));
    $("remoteAgain").textContent = idle
      ? "Start race"
      : v.night
        ? "Next game"
        : "Race again";
    $("remoteHub").hidden = !(v.cap === true && (over || idle));
    return;
  }
  Pad.show(v);
  if (v.l === "result" && v.prize && Racer.identity(v.key))
    Garage.earn(me.name, v.key, v.prize, v.first === true);
}
// Both the phone and direct touchscreen use the same set of action labels.
function updatePawButton(button, value) {
  const ok =
    typeof value === "string" &&
    /^(?:PAW|BOP|SWIPE|BLOCK|GUARD|DODGE|[0-5]\.\d)$/.test(value);
  button.hidden = !ok;
  if (!ok) return;
  if (button.dataset.label === value && button.dataset.state) return;
  Art.draw(button, value);
  button.dataset.state = Number.isFinite(+value) ? "wait" : value;
  button.setAttribute(
    "aria-label",
    {
      BLOCK: "Block incoming swipe",
      BOP: "Bop a nearby racer",
      GUARD: "Guard",
      DODGE: "Steer away",
      PAW: "Paw available at speed",
      SWIPE: "Swiping",
    }[value] || "Ready in " + value + " seconds",
  );
}
Garage.onEquip = (name, kit) => {
  if (phase !== "lobby" && phase !== "results") return;
  if (phone) {
    if (me && $("state") && sameName(me.name, name)) {
      me.kit = kit;
      send({ type: "kart", kit });
    }
  } else {
    const local = players.get("keys");
    if (local && sameName(local.name, name)) {
      local.kit = kit;
      roster();
    }
  }
};
Garage.onLook = (name, look) => {
  if (phone) {
    if (me && sameName(me.name, name)) send({ type: "look", look });
  } else if (sameName(players.get("keys")?.name, name))
    Party.handle({ type: "look", id: "keys", look });
};
if (phone && !manualJoin) {
  Pad.mount($("padRoot"), send, 20);
  Pad.hide();
  Pad.onview = (v, bar) => {
    bar.firstChild.textContent = faces[me.slot] + " " + me.name;
    bar.style.setProperty("--paint", colors[me.slot]);
    if (v.l === "hub") {
      const leave = document.createElement("button");
      leave.textContent = "Leave";
      leave.onclick = () => $("quit").click();
      bar.append(leave);
    }
  };
}
if (manualJoin) enterRoom();
else if (phone) {
  // WebKit can still send pinch gestures even with a fixed viewport.
  const blockGesture = (e) => {
    if (!$("phone").classList.contains("pad")) return;
    if (e.type === "wheel" && !e.ctrlKey) return;
    if (e.cancelable) e.preventDefault();
  };
  for (const type of [
    "gesturestart",
    "gesturechange",
    "gestureend",
    "touchmove",
    "dblclick",
    "wheel",
  ]) {
    $("phone").addEventListener(type, blockGesture, { passive: false });
  }
  // The driving buttons use pointer events. Suppress the extra tap/zoom
  // action while leaving ordinary clicks on Auto-gas, Tilt and Leave intact.
  $("phone").addEventListener(
    "touchend",
    (e) => {
      if (e.target.closest("#controls")) blockGesture(e);
    },
    { passive: false },
  );
  const transfer = new URLSearchParams(location.hash.slice(1));
  if (
    !window.HostedConnection &&
    location.protocol === "https:" &&
    Racer.identity(transfer.get("driver"))
  ) {
    sessionStorage.driver = identity = transfer.get("driver");
    try {
      localStorage.setItem(driverKey, identity);
      localStorage.setItem(driverKey + "-until", String(Date.now() + 86400000));
    } catch {}
    sessionStorage.active = roomCode;
    sessionStorage.driverName = transfer.get("name");
    sessionStorage.character = transfer.get("character") ?? -1;
    history.replaceState(null, "", location.pathname);
  }
  const pref = Garage.preferred();
  // A ready-made name, so a guest can just tap Join.
  requestedName = pref?.name || nicknames[Math.floor(Math.random() * nicknames.length)];
  requestedCharacter = pref?.selection ?? -1;
  if (sessionStorage.active === roomCode) {
    requestedName = sessionStorage.driverName;
    requestedCharacter = Number(sessionStorage.character ?? -1);
  }
  quick = location.hash === "#in";
  if (quick) history.replaceState(null, "", location.pathname);
  signup();
  connect();
  // They already said yes. A saved name means there is nothing left to ask.
  if (quick && pref?.name) $("name").form.requestSubmit();
  setInterval(() => {
    if (!document.hidden && sessionStorage.active !== roomCode) askSeats();
  }, 2400);
  setInterval(() => {
    if (touches.size || autoGas || usingMotion) transmit();
  }, 150);
  window.onblur = () => {
    clearPad();
    Pad.release();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearPad();
      Pad.release();
    }
  });
  window.oncontextmenu = (e) => e.preventDefault();
} else host();
