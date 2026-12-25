// Race settings belong to the TV tab. Every controller in that room uses them.
const raceLengths = { race: 3, cup: 2 };
function restoreSetup() {
  try {
    const saved = JSON.parse(sessionStorage.bubbleSetup || "{}");
    if (Object.hasOwn(gameModes, saved.mode)) mode = saved.mode;
    mirror = saved.mirror === true;
    mischief = saved.mischief !== false;
    if (Number.isInteger(saved.difficulty) && cpuLevels[saved.difficulty])
      difficulty = saved.difficulty;
    if (Number.isInteger(saved.course) && tracks[saved.course])
      course = saved.course;
    if (Number.isInteger(saved.cpu) && saved.cpu >= 0 && saved.cpu <= 7)
      cpu = saved.cpu;
    if ([30, 60, 90].includes(saved.dashSeconds))
      dashSeconds = saved.dashSeconds;
    for (const k of Object.keys(raceLengths)) {
      const v = saved.lengths?.[k];
      if (Number.isInteger(v) && v >= 1 && v <= 5) raceLengths[k] = v;
    }
    laps = mode === "chase" ? 1 : (raceLengths[mode] ?? raceLengths.race);
  } catch {}
}
function rememberSetup() {
  if (phase === "lobby") broadcast();
  try {
    sessionStorage.bubbleSetup = JSON.stringify({
      mode,
      difficulty,
      course,
      mirror,
      mischief,
      cpu: phonesOnly ? previousCpu : cpu,
      dashSeconds,
      lengths: raceLengths,
    });
    sessionStorage.phonesOnly = String(phonesOnly);
  } catch {}
}
function summary() {
  const bots = Math.min(cpu, 8 - players.size);
  const length = isTimed()
    ? dashSeconds + " seconds"
    : (mode === "cup" ? "3 tracks · " : "") +
      laps +
      (laps === 1 ? " lap" : " laps");
  const rivals =
    mode === "chase"
      ? "Target " + prettyTime(bubbleTarget())
      : phonesOnly
        ? "Phones only"
        : bots
          ? bots +
            " " +
            cpuLevels[difficulty].name +
            " CPU" +
            (bots > 1 ? "s" : "")
          : "No CPUs";
  $("modeIcon").textContent = gameModes[mode].icon;
  $("modeName").textContent = gameModes[mode].name;
  $("summary").textContent = length + "\n" + rivals;
  $("setup").setAttribute(
    "aria-label",
    "Race setup. " +
      gameModes[mode].name +
      ", " +
      length +
      ", " +
      rivals +
      ". Change mode and CPU speed.",
  );
  if ($("modal").open && $("courses")) refreshSetup();
}
function refreshSetup() {
  const dash = isTimed();
  const count = Math.min(cpu, 8 - players.size);
  $("rules").textContent = gameModes[mode].tip;
  const pranks = $("pranks");
  pranks.hidden = mode === "crown" || mode === "chase";
  pranks.textContent = mischief ? "🐾 Pranks on" : "Pranks off";
  pranks.setAttribute("aria-pressed", String(mischief));
  if (!pranks.hidden && !mischief)
    $("rules").textContent += " No swipes or attack items.";
  document.querySelector("#modal .counters").hidden = mode === "chase";
  $("paceSetup").hidden = mode !== "chase";
  if (mode === "chase") {
    $("paceGoal").textContent =
      tracks[course][0] + "  •  " + prettyTime(bubbleTarget());
    $("today").setAttribute(
      "aria-pressed",
      String(course === dailyTrack() && !mirror),
    );
  }
  $("mirrorTrack").setAttribute("aria-pressed", String(mirror));
  for (const btn of $("modes").children)
    btn.setAttribute("aria-pressed", String(btn.dataset.mode === mode));
  for (const [index, btn] of [...$("courses").children].entries())
    btn.setAttribute("aria-pressed", String(index === course));
  const lengths = dash ? [30, 60, 90] : [1, 2, 3, 4, 5];
  const label = dash ? "Seconds" : mode === "cup" ? "Laps per race" : "Laps";
  const length = dash ? dashSeconds : laps;
  $("lengthLabel").textContent = label;
  $("v1").textContent = length;
  $("v2").textContent = count;
  $("minus1").disabled = length === lengths[0];
  $("plus1").disabled = length === lengths.at(-1);
  $("minus1").setAttribute("aria-label", "Fewer " + label);
  $("plus1").setAttribute("aria-label", "More " + label);
  $("minus2").disabled = !count;
  $("plus2").disabled = phonesOnly || count >= Math.min(7, 8 - players.size);
  $("difficulty").hidden = !count;
  $("enableCPU").hidden = count > 0 || players.size === 8;
  $("enableCPU").textContent = phonesOnly
    ? "Turn off Phones only & add CPUs"
    : "Add CPU racers";
  $("fullGrid").hidden = players.size !== 8;
  for (const [i, btn] of [...$("difficulty").children].entries())
    btn.setAttribute("aria-pressed", String(i === difficulty));
  $("trackLabel").textContent = mode === "cup" ? "First track" : "Track";
  $("route").textContent =
    mode === "cup"
      ? newCup(course)
          .tracks.map((n) => tracks[n][0])
          .join("  →  ")
      : sceneryNotes[course];
}
function settings() {
  modal(`<header id="setupHead"><h2>Race setup</h2><button class="gold" id="ok">Done <i>&#xf00c;</i></button></header>
    <div id="modes" role="group" aria-label="Game mode"></div>
    <div id="ruleLine"><p id="rules"></p><button id="pranks" title="Toggle paw swipes and attack items"></button></div>
    <div id="paceSetup" hidden><div><small>ONE LAP TO BEAT</small><b id="paceGoal"></b></div><button id="today">Today’s track</button></div>
    <div class="counters">
      <div class="setting"><span id="lengthLabel"></span><div class="adjust"><button id="minus1">−</button><b id="v1"></b><button id="plus1">+</button></div></div>
      <div class="setting"><span>CPU racers</span><div class="adjust"><button id="minus2" aria-label="Fewer CPU racers">−</button><b id="v2"></b><button id="plus2" aria-label="More CPU racers">+</button></div></div>
      <div class="setting speedSetting"><span>CPU speed</span><div id="difficulty" role="group" aria-label="CPU speed"></div>
      <button id="enableCPU"></button><span id="fullGrid">All 8 seats taken</span></div>
    </div>
    <div class="trackHead"><b id="trackLabel"></b><button id="mixTrack"><i>&#xf074;</i>Surprise me</button><button id="mirrorTrack"><i>&#xf337;</i>Mirror</button><span id="route"></span></div>
    <div id="courses" role="group" aria-label="Track"></div>`);
  $("setupHead").prepend(bubbleIcon());
  function update() {
    summary();
    rememberSetup();
  }
  $("pranks").onclick = () => {
    mischief = !mischief;
    update();
  };
  $("today").onclick = () => {
    if (mirror) $("mirrorTrack").click();
    change(dailyTrack() - course);
    update();
  };
  for (const [key, config] of Object.entries(gameModes)) {
    const btn = document.createElement("button");
    btn.dataset.mode = key;
    btn.innerHTML =
      '<span aria-hidden="true">' + config.icon + "</span>" + config.name;
    btn.onclick = () => {
      mode = key;
      laps = key === "chase" ? 1 : (raceLengths[key] ?? raceLengths.race);
      update();
    };
    $("modes").append(btn);
  }
  cpuLevels.forEach((level, i) => {
    const btn = document.createElement("button");
    btn.textContent = level.name;
    btn.onclick = () => {
      difficulty = i;
      update();
    };
    $("difficulty").append(btn);
  });
  $("enableCPU").onclick = () => {
    setPhonesOnly(false);
    if (!cpu) cpu = 3;
    update();
  };
  tracks.forEach(([name], i) => {
    const btn = document.createElement("button");
    const image = document.createElement("img");
    image.src = "/track" + i + ".webp";
    image.alt = "";
    const thumbnail = document.createElement("canvas");
    thumbnail.width = 288;
    thumbnail.height = 162;
    thumbnail.getContext("2d").drawImage(paint(i, true, true), 0, 0, 288, 162);
    const label = document.createElement("span");
    label.textContent = name;
    btn.append(image, thumbnail, label);
    btn.title = sceneryNotes[i];
    btn.onclick = () => {
      change(i - course);
      update();
    };
    $("courses").append(btn);
  });
  for (const n of [-1, 1]) {
    const prefix = n < 0 ? "minus" : "plus";
    $(prefix + "1").onclick = () => {
      if (isTimed()) dashSeconds = clamp(dashSeconds + n * 30, 30, 90);
      else laps = raceLengths[mode] = clamp(laps + n, 1, 5);
      update();
    };
    $(prefix + "2").onclick = () => {
      cpu = clamp(
        Math.min(cpu, 8 - players.size) + n,
        0,
        Math.min(7, 8 - players.size),
      );
      update();
    };
  }
  $("mixTrack").onclick = () => {
    change(drawCourse() - course);
    update();
  };
  $("mirrorTrack").onclick = () => {
    mirror = !mirror;
    change(0);
    for (const [i, c] of [...$("courses").querySelectorAll("canvas")].entries())
      c.getContext("2d").drawImage(paint(i, true, true), 0, 0, 288, 162);
    update();
  };
  refreshSetup();
  $("ok").onclick = closeModal;
}

// Results use slot identities, never player names, to preserve the cup order.
function raceAwards() {
  const awards = [
    ["captures", "Crown Cat"],
    ["blocks", "Safe Paws"],
    ["bops", "Paw Master"],
    ["ringSets", "Ring Leader"],
    ["lanterns", "Night Light"],
    ["goldFish", "Flying Fisher"],
    ["scratches", "Claw Champion"],
    ["passes", "Slipstream Star"],
    ["meows", "Loudest Meow"],
    ["drifts", "Drift Cat"],
    ["treats", "Snack Bandit"],
    ["jumps", "Air Paws"],
    ["spins", "Tumble Cat"],
    ["boosts", "Zoomies Champ"],
    ["scenic", "Trail Blazer"],
  ];
  const badges = new Map();
  const finishers = drivers.filter((p) => p.done && !p.bot);
  for (const [key, title] of awards) {
    const best = finishers
      .toSorted((a, b) => b[key] - a[key])
      .find((p) => p[key] > 0 && !badges.has(p));
    if (best) badges.set(best, title);
  }
  return badges;
}
function soloRecord(p) {
  const dash = mode === "dash";
  const key =
    (mode === "chase" ? "chase-" : "") +
    (mirror ? "mirror-" : "") +
    (dash
      ? "bubble-dash-" + course + "-" + dashSeconds
      : "bubble-kart-best-" + course + "-" + laps);
  const value = dash ? p.treats : p.done;
  const format = (v) =>
    mode === "chase"
      ? prettyTime(Math.round(v * 1000))
      : dash
        ? v + " treats"
        : v.toFixed(2) + "s";
  try {
    const previous = Number(localStorage.getItem(key));
    if (!previous || (dash ? value > previous : value < previous)) {
      localStorage.setItem(key, String(value));
      return previous
        ? "New record! " +
            format(Math.abs(previous - value)) +
            (dash ? " more" : " faster")
        : "Solo best • " + format(value);
    }
    return "Solo best • " + format(previous);
  } catch {
    return "Solo score • " + format(value);
  }
}
function results() {
  if (phase === "results") return;
  phase = "results";
  releaseKeyboard();
  stopMusic();
  broadcast();
  const dash = mode === "dash",
    royal = mode === "crown",
    series = mode === "cup";
  if (series) scoreRound();
  const final = series && cup.rounds.length === cup.tracks.length;
  const standings = series ? cupStandings() : [];
  const order = series
    ? standings.map((entry) => drivers.find((p) => p.slot === entry.slot))
    : drivers;
  const badges = raceAwards();
  const winner = order[0];
  const chase = mode === "chase";
  const beaten = (p) =>
    chase && !!p.done && Math.round(p.done * 1000) < bubbleTarget();
  const margin = (p) =>
    prettyTime(Math.abs(bubbleTarget() - Math.round(p.done * 1000)));
  const nextTrack = series
    ? final
      ? cup.tracks[0]
      : cup.tracks[cup.rounds.length]
    : (course + 1) % tracks.length;
  modal(`<header id="resultHead"><div><small id="resultEvent"></small><h2 id="resultTitle"></h2></div></header>
     <div id="scores"></div><p id="challengeTarget"></p><p id="bowlTotal"></p><p id="away" hidden></p>
     <button class="gold" id="again"></button><div id="resultButtons"><button id="nextCourse"></button><button id="exit">Back to lobby</button></div><button id="resultCard" hidden>View my race card</button>`);
  $("resultHead").prepend(bubbleIcon(true));
  $("resultEvent").textContent =
    (series
      ? "Bubble Cup • " + cup.rounds.length + "/3"
      : gameModes[mode].name) +
    "  •  " +
    tracks[course][0];
  $("resultTitle").textContent = chase
    ? beaten(winner)
      ? drivers.length === 1
        ? "You beat Bubble!"
        : winner.name + " beat Bubble!"
      : Math.round(winner.done * 1000) === bubbleTarget()
        ? "Photo finish • tied!"
        : "Bubble wins by " + margin(winner)
    : final
      ? winner.name + " wins the Cup!"
      : series
        ? winner.name + " leads the Cup!"
        : drivers.length === 1
          ? "Purr-fect finish!"
          : winner.name + " wins!";
  order.forEach((p, i) => {
    const row = document.createElement("div");
    row.className = "scoreRow";
    row.style.setProperty("--paint", colors[p.slot]);
    row.innerHTML =
      '<div class="place"></div><div class="racer"></div><span class="ribbon"></span><div class="score"></div>';
    const [place, who, award, score] = row.children;
    const placeIndex = chase && !beaten(p) ? i + 1 : i;
    row.classList.toggle("won", placeIndex === 0);
    place.textContent =
      p.done || series
        ? ["🥇", "🥈", "🥉"][placeIndex] || String(placeIndex + 1)
        : "–";
    who.textContent = faces[p.slot] + " " + p.name;
    const badge = badges.get(p);
    if (p.bot) {
      const tag = document.createElement("small");
      tag.textContent = "CPU";
      who.append(tag);
    }
    if (series) {
      const earned = cup.rounds.at(-1).get(p.slot);
      award.textContent = p.done
        ? "Place " + p.rank + "   +" + earned
        : "Did not finish";
      score.textContent = standings[i].points + " pts";
    } else {
      award.textContent = badge ?? "";
      if (chase && p.done)
        award.textContent = beaten(p)
          ? "Ahead by " + margin(p)
          : Math.round(p.done * 1000) === bubbleTarget()
            ? "Tied with Bubble"
            : "Behind by " + margin(p);
      if (royal && p.done)
        award.textContent =
          p.captures +
          " crown" +
          (p.captures === 1 ? "" : "s") +
          " · " +
          p.bops +
          " bop" +
          (p.bops === 1 ? "" : "s");
      score.textContent =
        royal && p.done
          ? "👑 " + p.royalTime.toFixed(2) + "s"
          : chase && p.done
            ? prettyTime(Math.round(p.done * 1000))
            : dash
              ? "🐟 " + p.treats
              : p.done
                ? p.done.toFixed(2) + "s  •  🐟 " + p.treats
                : "Did not finish";
    }
    $("scores").append(row);
    if (!p.bot) {
      const title =
        chase && p.done
          ? beaten(p)
            ? "Beat Bubble!"
            : "Try again!"
          : series
            ? final
              ? "Cup finish"
              : "Cup standings"
            : !p.done
              ? "Did not finish"
              : i === 0
                ? "🏆 Winner!"
                : "Finished!";
      const result = p.done
        ? {
            key: roundKey,
            slot: p.slot,
            mode,
            track: course,
            level: difficulty,
            cpus: drivers.filter((q) => q.bot).length,
            rank: series ? i + 1 : p.rank,
            field: drivers.length,
            food: p.treats,
            kit: p.kit || 0,
            bops: p.bops,
            blocks: p.blocks,
            passes: p.passes,
            jumps: p.jumps,
            drifts: p.drifts,
            stolen: p.stolen,
            royalMs: Math.round(p.royalTime * 1000),
            captures: p.captures,
            pranks: mischief,
            laps,
            seconds: dashSeconds,
            ms: Math.round(p.done * 1000),
            badge: badge || "",
            cup: final,
            points: series ? standings[i].points : 0,
            won: chase ? beaten(p) : p.rank === 1,
            mirror,
          }
        : null;
      if (result && p.id === "keys" && Garage.record(result, p.name)) {
        $("resultCard").textContent =
          Garage.rewardText() + "  ·  Race card & karts";
        $("resultCard").hidden = false;
        $("resultCard").onclick = () => Garage.showCard();
      }
      send({
        type: "status",
        id: p.id,
        rank: i + 1,
        status: title,
        result,
        item: series ? standings[i].points + " pts" : badge || "Bubble Kart",
        tip:
          royal && p.done
            ? "👑 " + p.royalTime.toFixed(2) + "s · 🐟 " + p.treats
            : chase && p.done
              ? prettyTime(Math.round(p.done * 1000)) + " · 🐟 " + p.treats
              : series
                ? p.done
                  ? "Place " + p.rank
                  : "Did not finish"
                : "🐟 " + p.treats + " treats",
        treats: p.treats,
      });
    }
  });
  if (chase)
    $("challengeTarget").textContent =
      "Bubble’s time  •  " + prettyTime(bubbleTarget());
  if (challengeRun) {
    const human = drivers.find((p) => !p.bot && p.done);
    if (human) {
      const beat = royal
        ? Math.round(human.royalTime * 1000) > challengeRun.target
        : dash
          ? human.treats > challengeRun.target
          : Math.round(human.done * 1000) < challengeRun.target;
      $("challengeTarget").textContent =
        (chase ? "Bubble " + prettyTime(bubbleTarget()) + "   •   " : "") +
        (beat ? "Challenge beaten! " : "Target to beat • ") +
        targetLabel(challengeRun);
    }
  }
  const fills = Math.floor(bowl.total / bowl.goal);
  $("bowlTotal").textContent =
    (!series && drivers.length === 1 ? soloRecord(winner) + "   •   " : "") +
    "🐟 " +
    bowl.total +
    " for Bubble  ·  " +
    fills +
    " bowl" +
    (fills === 1 ? "" : "s") +
    " filled";
  for (let i = 0; i < 62; i++) {
    const bit = document.createElement("div");
    bit.className = "confetti";
    bit.style.cssText =
      "left:" +
      Math.random() * 100 +
      "%;background:" +
      colors[i % 8] +
      ";animation-delay:" +
      Math.random() * 1.5 +
      "s";
    $("game").append(bit);
    bit.onanimationend = () => bit.remove();
  }
  [523, 659, 784, 1046].forEach((f, i) =>
    setTimeout(() => {
      if (phase === "results") tone(f, 0.44);
    }, i * 135),
  );
  $("again").textContent = series
    ? final
      ? "Race cup again"
      : "Next race • " + tracks[nextTrack][0]
    : "Race again";
  $("again").onclick = () => {
    if (series) change(nextTrack - course);
    start(series && !final);
  };
  $("nextCourse").hidden = series && !final;
  $("nextCourse").textContent = final
    ? "Next cup"
    : "Next • " + tracks[nextTrack][0];
  $("nextCourse").onclick = () => {
    change(1);
    start();
  };
  $("exit").onclick = lobby;
  roster();
  const podium = order.filter(
    (p) => p.done || (series && cup.totals.get(p.slot)?.finishes),
  );
  ceremony(chase ? chasePodium(podium) : podium);
  Party.kartDone(order);
}
function howToPlay() {
  if (Party.mode !== "kart") {
    const steps = directPlay
      ? [
          "<b>Pick a game</b> and tap Play. You start against the computer.",
          "<b>Left thumb moves.</b> The big buttons are on the right.",
          "<b>Win fish</b> 🐟 and spend them on hats and outfits in Dress up.",
          "<b>Got a TV or laptop?</b> Open this site on it, then tap Join a TV here. Your phone becomes the controller.",
        ]
      : [
          "<b>Scan the code</b> with up to eight phones. Each phone is a controller.",
          "<b>Pick a game</b> and press Play. Every game shows its controls first.",
          "<b>No phone?</b> Add a keyboard player.",
          "<b>Making an evening of it?</b> Game Night adds up the points over several games.",
        ];
    modal(
      '<div id="getApp"><h2>How to play</h2><ol><li>' +
        steps.join("</li><li>") +
        '</li></ol><button class="gold" id="ok">Got it!</button></div>',
    );
    $("ok").onclick = closeModal;
    return;
  }
  modal(`<div id="guide">
  <h2>How to play</h2>
  <p>Scan the QR on up to eight phones on the same Wi-Fi. Pick a driver, hold the phone sideways and start on the TV.</p>
  <h3>Beat the countdown</h3>
  <p>Hold <b>2</b> for gas and press <b>1</b> to brake. Press gas when the countdown shows <b>1</b> for a launch boost. Auto-gas is optional.</p>
  <p>Steer with the pad or tilt. Slide diagonally down while turning, then release for a drift boost. Tap the yellow <b>ITEM</b> button to use a pickup.</p>
  <h3>Swipe or save it?</h3>
  <p>When <b>BOP</b> lights up, tap it to swipe a nearby racer. A hit knocks them sideways and takes one treat, or two in Dinner Dash. If <b>BLOCK</b> flashes, tap it for a counter-boost. If you see <b>DODGE</b>, steer away!</p>
  <p>Tap <b>GUARD</b> for a short shield. It shares a cooldown with BOP. Hold a line behind a kart for a slipstream boost. Turn off Pranks in Race setup for a gentle race.</p>
  <h3>Feed Bubble together</h3>
  <p>🐟 Follow food trails to raise top speed. Each driver gets their own treats. Fill the family bowl together for zoomies and a shield for all human racers.</p>
  <p>🐾 Hit pink paw pads at scratching posts for speed. Green catnip boosts pull in food. Dodge the bouncing yarn balls. Orange dots on the map mark ramps.</p>
  <p>Follow the gold circles on the map. Drive through blue, pink and gold rings in order for three treats and a turbo. The turquoise stretch on Whisker Reef takes you underwater.</p>
  <p>Finish a race to bank treats. Open My garage to unlock six kart styles and see Bubble’s challenges. All karts drive the same. Save a local profile to keep your collection.</p>
  <h3>Choose your line</h3>
  <p>Blue signs lead to faster stretches. Gold signs lead up to food and a jump. Stay on your side until the roads meet. Mirror flips the turns. Surprise me draws tracks without repeats.</p>
  <p>Charge your drift on the ice, grab stars over the city, and collect three glowing lanterns for a turbo. Hop over syrup, ride the canyon wind and catch fuel in midair in space.</p>
  <h3>Pick a mode</h3>
  <p>🏁 Quick Race is a sprint to the finish. 🏆 Bubble Cup adds points across three races. 🐟 Dinner Dash is a timed food hunt. Golden fish over ramps are worth five. Distance breaks ties.</p>
  <p>👑 Crown Chase needs two or more racers. Cross the gold line first or bop the wearer to take the crown. Keep moving to score. Watch the gold bar! Every six seconds the crown jumps back onto the road. It escapes early if you park or fall too far behind. Most crown time wins. Captures, then distance, break ties.</p>
  <p>🐾 Beat Bubble is a one-lap time trial against a ghost. Each track has a different run. The cyan diamond on the minimap marks Bubble. Tap Today’s track for a new challenge every day.</p>
  <h3>What's in the boxes?</h3>
  <div id="guideItems"></div>
  <p>Keyboard controls use WASD or arrows, Shift to drift, Space for items, E to bop or block and Esc to pause.</p>
  <button class="gold" id="ok">Got it!</button></div>`);
  if (directPlay) {
    $("guide").querySelector("p").textContent =
      "Tap Start Race to race on this device. Tap Join a TV race if someone has a room open on another screen.";
    const tips = $("guide").querySelectorAll("p");
    tips[1].textContent =
      "You drive forward by yourself. Hold GAS when the countdown shows 1 for a launch boost. Turn Auto off to work the pedals.";
    tips[2].textContent =
      "Steer with either arrow. Slide your thumb down and release to drift into a turbo. Tap the yellow item to use a pickup.";
    tips[tips.length - 1].hidden = true;
  }
  for (let i = 1; i < items.length; i++) {
    const row = document.createElement("div");
    row.innerHTML = "<b>" + items[i] + "</b>" + itemTips[i];
    $("guideItems").append(row);
  }
  $("ok").onclick = closeModal;
}

let shuffleBag = [];
function drawCourse() {
  shuffleBag = shuffleBag.filter((n) => n !== course);
  if (!shuffleBag.length)
    shuffleBag = tracks.map((_, i) => i).filter((i) => i !== course);
  return shuffleBag.splice(Math.floor(Math.random() * shuffleBag.length), 1)[0];
}
function matchingChallenge() {
  const r = challengeRun;
  return (
    r &&
    r.mode === mode &&
    r.track === course &&
    r.mirror === mirror &&
    (mode === "crown" ||
      mode === "chase" ||
      (r.pranks !== false) === mischief) &&
    (mode === "chase" ||
      (r.difficulty === difficulty &&
        (r.cpu === cpu ||
          (r.mode === "crown" &&
            !r.cpu &&
            cpu === 1 &&
            players.size === 1)))) &&
    r.length === (isTimed() ? dashSeconds : laps)
  );
}
function targetLabel(r) {
  return r.mode === "crown"
    ? (r.target / 1000).toFixed(3) + "s with the crown"
    : r.mode === "chase"
      ? prettyTime(r.target)
      : r.mode === "dash"
        ? r.target + " treats"
        : (r.target / 1000).toFixed(2) + "s";
}
function offerChallenge(r) {
  if (!r) return;
  modal(
    '<h2>Beat my score!</h2><p id="goal"></p><button class="gold" id="accept">Take the challenge</button><button id="cancel">Open lobby</button>',
  );
  $("goal").textContent =
    gameModes[r.mode].name +
    " • " +
    tracks[r.track][0] +
    (r.mirror ? " in Mirror" : "") +
    " • " +
    (isTimed(r.mode)
      ? r.length + " seconds"
      : r.length + (r.length === 1 ? " lap" : " laps")) +
    " • Beat " +
    targetLabel(r);
  $("accept").onclick = () => {
    setPhonesOnly(false);
    mode = r.mode;
    mirror = r.mirror;
    if (mode !== "chase" && mode !== "crown") mischief = r.pranks !== false;
    if (mode !== "chase") {
      cpu = r.cpu;
      difficulty = r.difficulty;
    }
    if (isTimed()) dashSeconds = r.length;
    else if (mode === "chase") laps = 1;
    else laps = raceLengths.race = r.length;
    challengeRun = r;
    change(r.track - course);
    closeModal();
  };
  $("cancel").onclick = closeModal;
  const cleanURL = new URL(location.href);
  cleanURL.searchParams.delete("challenge");
  history.replaceState(null, "", cleanURL.pathname + cleanURL.search);
}
