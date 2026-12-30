// The evening's host. It runs the hub, explains each game, keeps score and
// strings games into a night. The TV decides everything; phones only ask.
const Party = (() => {
  const makers = {};
  const rest = () => ({ x: 0, y: 0, a: false, b: false });
  let mode = "off",
    id = "",
    G = null,
    spec = null,
    cast = [],
    left = 0,
    timer = 0,
    shown = -1,
    token = 1,
    night = null,
    sel = "snow",
    ready = new Set(),
    roundId = "",
    asked = false,
    lastPlayed = "",
    daily = 0,
    fresh = false,
    clearedQuest = null,
    decor = "";
  const votes = new Map();
  const tunes = {
    mix: "🔀 Always changing",
    auto: "Each game's own",
    "tune-lofi": "☕ Lo-fi chill",
    "tune-arcade": "👾 Arcade",
    "tune-disco": "🪩 Disco",
    "tune-beach": "🏝️ Beach",
    "tune-rock": "🎸 Rock",
    "tune-hub": "🎷 Jazz lounge",
    "tune-xmas": "🎄 Christmas",
    off: "Off",
  };
  let opts = { fill: 4, level: 1, decor: "auto", music: "mix", rounds: 5, hideCode: false, picks: { map: "living", mode: "pops" } };
  let easy = false;
  try {
    const saved = JSON.parse(localStorage.getItem("bubble-games-setup") || "{}");
    if ([0, 2, 4, 6, 8].includes(saved.fill)) opts.fill = saved.fill;
    if ([0, 1, 2].includes(saved.level)) opts.level = saved.level;
    if (["auto", "xmas", "spooky", "party", "cosy"].includes(saved.decor)) opts.decor = saved.decor;
    if (Object.hasOwn(tunes, saved.music)) opts.music = saved.music;
    if ([3, 5, 7].includes(saved.rounds)) opts.rounds = saved.rounds;
    if (saved.hideCode === true) opts.hideCode = true;
    for (const k in opts.picks) if (typeof saved.picks?.[k] === "string") opts.picks[k] = saved.picks[k];
  } catch {}
  const applyStreamer = () => document.body.classList.toggle("streamerHide", !directPlay && !!opts.hideCode);
  const keepOpts = () => {
    try {
      localStorage.setItem("bubble-games-setup", JSON.stringify(opts));
    } catch {}
  };
  const now = () => performance.now();
  const add = (name, maker) => (makers[name] = maker);
  const humans = () => [...players.values()];
  // The first phone runs the room unless the host hands the crown over.
  let crown = "";
  const captain = () => {
    const phones = [...players.values()].filter((p) => p.id !== "keys" && p.online);
    return (phones.find((p) => p.id === crown) || phones[0])?.id || "";
  };
  // The host's choice of music replaces the one a game asks for.
  let asking = "",
    nextSong = 0;
  const heard = [];
  const songs = [...["lofi", "arcade", "disco", "beach", "rock", "hub", "sneak", "puzzle", "ops"].map((s) => "tune-" + s), ...Array.from({ length: 9 }, (_, i) => "course" + i)];
  function song(name, rate = 1) {
    if (opts.music === "mix") {
      // The last ten seconds speed up whatever is on. Nothing repeats for a while.
      if (rate > 1 && heard.length) return heard.at(-1);
      const pool = season() === "xmas" ? [...songs, "tune-xmas"] : songs;
      name = heard.length ? Hype.pick(pool.filter((s) => !heard.includes(s))) : name;
      heard.push(name);
      if (heard.length > 9) heard.shift();
    } else if (opts.music !== "auto") name = opts.music === "off" ? "" : opts.music;
    return name;
  }
  function tune(name, rate = 1) {
    asking = name;
    Stage.sfx.music(song(name, rate), rate);
    clearTimeout(nextSong);
    // A long stay in one place gets a new song too.
    const swap = () => {
      if (opts.music !== "mix" || !asking || mode === "off" || mode === "kart") return;
      if (mode === "play" && left < 25) return void (nextSong = setTimeout(swap, 30000));
      tune(asking);
    };
    nextSong = setTimeout(swap, 75000);
  }
  function hush() {
    clearTimeout(nextSong);
    Stage.sfx.stop();
  }
  const season = () => Props.season(opts.decor);
  const levelNames = ["Gentle", "Lively", "Fierce"];

  // ---- controls ----------------------------------------------------------
  function padOf(entry) {
    entry.pad ??= rest();
    entry.taps ??= { a: 0, b: 0 };
    entry.look ??= [0, 0, 0, 0];
    entry.color = colors[entry.slot];
    entry.tap ??= function (k) {
      if (!this.taps[k]) return false;
      this.taps[k]--;
      return true;
    };
    return entry;
  }
  function press(entry, next) {
    padOf(entry);
    for (const k of ["a", "b"]) if (next[k] && !entry.pad[k]) entry.taps[k] = Math.min(3, entry.taps[k] + 1);
    Object.assign(entry.pad, next);
  }
  function handle(m) {
    const entry = players.get(m.id);
    if (!entry) return;
    if (m.type === "look") {
      entry.look = Racer.look(m.look);
      if (!preview && mode === "hub") Den.sync(humans().map(padOf));
      return;
    }
    if (m.type === "pad") return press(entry, { x: m.x, y: m.y, a: m.a, b: m.b });
    // Somebody who arrived mid-round has a phone but no seat until the next one.
    const seat = mode === "play" && player(m.id);
    if (m.type === "gaze") return seat && spec.gaze?.(seat, m.x, m.y);
    if (m.type === "ink") return seat && spec.ink?.(seat, m);
    if (m.type !== "pick") return;
    if (mode === "kart") return kartPick(m);
    if (mode === "hub") return hubPick(m);
    if (mode === "intro" && m.n === 1) {
      ready.add(m.id);
      Stage.sfx.ding();
      paintReady();
    } else if (mode === "intro" && m.id === captain() && (m.n === 2 || m.n === 3)) change(m.n === 2 ? "map" : "mode");
    else if (seat && m.t === token) spec.pick?.(seat, m.n);
    else if (mode === "results" && m.id === captain()) resultPick(m.n);
  }
  const player = (pid) => cast.find((p) => p.id === pid);
  // Send a layout once, then trickle small changes so the link stays quiet.
  function view(pid, v) {
    const entry = players.get(pid);
    if (!entry) return;
    entry.want = v;
  }
  function flush(force) {
    const t = now();
    for (const p of players.values()) {
      if (!p.want) continue;
      const v = p.buzz ? { ...p.want, buzz: p.buzz } : p.want;
      const body = JSON.stringify(v);
      if (body === p.sentView) continue;
      const big = p.want.l !== p.lastL || p.want.t !== p.lastT;
      if (!big && !force && t - (p.sentAt || 0) < 130) continue;
      p.buzz = 0;
      p.sentView = JSON.stringify(p.want);
      p.sentAt = t;
      p.lastL = p.want.l;
      p.lastT = p.want.t;
      if (p.id === "keys") directPlay && dock(v);
      else send({ type: "pad", id: p.id, v });
    }
  }
  function dock(v) {
    // To aim on a phone, touch the picture itself.
    if (["hub", "ready", "result", "aim"].includes(v.l)) return Pad.hide();
    if (v.l === "show") v = { ...v, title: String(v.title).replace("TV", "picture"), note: String(v.note).replace("TV", "picture") };
    Pad.show(v);
    Layout.fit();
  }
  // Move the buttons of the game you are in. In the lobby, the full set.
  function arrange(back) {
    closeModal();
    const want = mode === "paused" && player("keys")?.want;
    Pad.hide();
    Pad.show(["stick", "fps", "button", "hide"].includes(want?.l) ? want : { l: "fps", a: "FIRE", b: "YARN" });
    Layout.fit();
    Layout.edit(false, () => {
      Pad.hide();
      back();
    });
  }
  const buzz = (p, ms) => {
    const e = players.get(p.id);
    if (e) e.buzz = ms;
  };
  // Someone joined, came back or changed seats.
  function joined(pid) {
    const entry = players.get(pid);
    if (!entry) return;
    padOf(entry);
    entry.sentView = "";
    entry.lastL = "";
    if (mode === "hub") {
      if (pid !== "keys" && sel === "daily") sel = "snow";
      if (!preview) Den.sync(humans().map(padOf));
      hubViews();
      Stage.sfx.pop(4);
    } else if (mode === "kart") kartViews();
    else if (mode === "results") {
      if (Garage.wallet().saved) $("keepFish")?.remove();
      resultViews();
    } else entry.want = player(pid)?.want || { l: "show", icon: "🍿", title: "Hang tight!", note: "You're in the next round." };
    flush(true);
    paintHub();
    if ($("folk") && $("modal").open) people();
  }
  function left_(pid) {
    const entry = players.get(pid);
    if (entry) entry.pad = rest();
    if (mode === "hub") {
      if (!preview) Den.sync(humans().map(padOf));
      votes.delete(pid);
      hubViews();
    } else if (mode === "intro") paintReady();
    paintHub();
    if ($("folk") && $("modal").open) people();
  }

  // ---- hub ---------------------------------------------------------------
  // No WebGL work while a first-time phone visitor is just browsing.
  let preview = typeof directPlay !== "undefined" && directPlay;
  function animateLobby() {
    if (mode !== "hub") return;
    preview = false;
    $("hub").classList.remove("preview");
    const S = Den.open(decor);
    Den.sync(humans().map(padOf));
    S.draw = Den.draw;
    Stage.run((dt, t) => {
      keysDrive(dt);
      Den.update(dt, t);
      flush();
    });
  }
  function hub() {
    closeModal();
    stopPodium();
    Stage.halt();
    Stage.sfx.duck(1);
    night = null;
    mode = "hub";
    id = "";
    currentGame = "hub";
    phase = "lobby";
    spec = G = null;
    cast = [];
    for (const p of players.values()) if (!p.online) players.delete(p.id);
    if (directPlay) seatMe();
    document.body.dataset.scene = "hub";
    $("home").hidden = $("game").hidden = true;
    $("stage").hidden = $("overlay").hidden = $("hub").hidden = $("help").hidden = false;
    $("chips").hidden = $("clockFace").hidden = $("partyCard").hidden = $("pause").hidden = true;
    Pad.hide();
    decor = season();
    $("hub").classList.toggle("preview", preview);
    if (!preview) animateLobby();
    stopMusic();
    tune(decor === "xmas" ? "tune-xmas" : "tune-hub");
    broadcast();
    roster();
    paintHub();
    hubViews();
    if (preview) flush(true);
    Invite.check().then(() => mode === "hub" && Invite.announce());
  }
  // On a phone there is a player from the start. The badge changes who it is.
  function seatMe() {
    if (players.has("keys")) return;
    const pref = Garage.preferred(),
      name = Garage.wallet().name;
    players.set("keys", {
      id: "keys",
      name,
      kit: Garage.equipment(name),
      look: Garage.outfit(name),
      slot: Racer.slot(pref?.selection) ? pref.selection : 1 + Math.floor(Math.random() * 7),
      online: true,
      turn: 0,
    });
  }
  function hubViews() {
    const cap = captain();
    for (const p of players.values())
      view(
        p.id,
        p.id === cap
          ? {
              l: "hub",
              cap: true,
              sel,
              note: "🐺 You're the GL, group leader. Pick what to play!",
              folk: humans().map((q) => ({ name: q.name, slot: q.slot, me: q.id === cap })),
              bots: botText(),
              shut: locked,
            }
          : { l: "hub", cap: false, sel, note: "Vote for a game or dress up" },
      );
  }
  // The shelf starts with today's challenge. Phones at a TV pick from the rest.
  const about = (which) => (which === "daily" ? Daily.info : Catalog.get(which));
  const shelf = () => (captain() ? Catalog.games : [Daily.info, ...Catalog.games]);
  function select(next) {
    if (!about(next)) return;
    sel = next;
    paintHub();
    hubViews();
  }
  function hubPick(m) {
    const cap = m.id === captain();
    if (asked && cap && m.t === token) {
      const pick = Catalog.nights[m.n];
      asked = false;
      if (pick) return startNight(pick.id);
      closeModal();
      return hubViews();
    }
    if (m.n < Catalog.games.length) {
      votes.set(m.id, Catalog.games[m.n].id);
      if (cap) select(Catalog.games[m.n].id);
      Stage.sfx.pop(m.n % 6);
      return paintHub();
    }
    if (!cap) return;
    if (m.n === 40) play(sel, true);
    if (m.n === 41) nightMenu();
    if (m.n === 42) setRoomLock(!locked);
    if (m.n === 43) fillMore();
    if (m.n >= 52 && m.n < 60) kick(humans().find((p) => p.slot === m.n - 52 && p.id !== cap));
    if (m.n > 41) refresh();
  }
  function paintHub() {
    if (!$("deck")) return;
    if (!$("deck").children.length)
      for (const g of [Daily.info, ...Catalog.games]) {
        const b = document.createElement("button");
        b.className = "tile";
        b.dataset.game = g.id;
        b.style.setProperty("--tone", g.color);
        b.innerHTML = '<img alt="" loading="lazy"><span></span><em></em>';
        b.querySelector("img").src = "/cover-" + (g.id === "daily" ? "flap" : g.id) + ".webp";
        b.querySelector("span").textContent = g.name;
        b.onclick = () => (sel === g.id || (g.id === "daily" && captain()) ? play(g.id) : select(g.id));
        $("deck").append(b);
      }
    for (const b of $("deck").children) {
      const on = b.dataset.game === sel;
      b.setAttribute("aria-pressed", String(on));
      if (on && mode === "hub") {
        const d = $("deck");
        d.scrollTo({ left: b.offsetLeft - d.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" });
      }
      b.querySelector("em").replaceChildren(
        ...[...votes].filter(([pid, v]) => v === b.dataset.game && players.has(pid)).map(([pid]) => {
          const dot = document.createElement("i");
          dot.style.background = colors[players.get(pid).slot];
          return dot;
        }),
      );
    }
    const g = about(sel);
    $("pickName").textContent = g.name;
    $("pickKind").textContent = g.icon + " " + g.kind;
    $("pickLine").textContent = g.line;
    if ($("makeQuiz")) $("makeQuiz").hidden = sel !== "quiz";
    $("playAr").hidden = !directPlay || !["kart", "ops", "vac"].includes(sel);
    $("hubHint").textContent = players.size
      ? players.size + (players.size === 1 ? " player" : " players") + " in the house"
      : directPlay
        ? "Tap a game to play on this phone"
        : "Scan to join, or play with this keyboard";
    $("hubCpu").textContent = "🎵 Music & options";
    if ($("hubDress")) $("hubDress").textContent = "🛍️ Shop · 🐟 " + Garage.wallet().balance;
    if ($("hubInvite") && typeof Invite !== "undefined") {
      const f = Invite.friends();
      $("hubInvite").textContent = f >= 5 ? "🎁 Squad ✓" : "🎁 Free Drip (" + f + "/5)";
    }
    if ($("hubQuests") && typeof Bounty !== "undefined") {
      const q = Bounty.status();
      $("hubQuests").textContent = q.hasAlert
        ? "🎯 Quests 🎁"
        : q.doneCount >= q.total
          ? "🎯 Quests ✓"
          : "🎯 Quests " + q.doneCount + "/" + q.total;
    }
    const me = directPlay && players.get("keys");
    if (me) {
      $("hubMe").querySelector("i").replaceChildren(preview ? faces[me.slot] : face(me, 120));
      $("hubMe").querySelector("b").textContent = me.name;
      $("hubMe").querySelector("small").textContent = "🐟 " + Garage.wallet().balance;
    }
    $("hubKeys").textContent = directPlay ? "📺 Join a TV" : "👥 Players";
  }
  // ---- the host's list of players ----------------------------------------
  const botText = () => (opts.fill ? "AI fills " + opts.fill + " seats" : "No AI players");
  const spin = (list, v) => list[(list.indexOf(v) + 1) % list.length];
  function fillMore() {
    opts.fill = spin([0, 2, 4, 6, 8], opts.fill);
    keepOpts();
  }
  function kick(p) {
    if (!p) return;
    if (p.id !== "keys") return send({ type: "remove", id: p.id });
    players.delete("keys");
    left_("keys");
    broadcast();
    roster();
  }
  function refresh() {
    if (mode === "hub") hubViews();
    paintHub();
    if ($("modal")?.open && $("folk")) people();
  }
  let backTo = null;
  function people(back = backTo) {
    backTo = back;
    modal('<h2>Players</h2><p id="seats"></p><div id="folk"></div><button id="hostIn">⌨️ Play on this screen</button><button id="bots" class="optRow">AI players<strong></strong></button><button id="shut" class="optRow">New players<strong></strong></button><button id="ok" class="gold">Done</button>');
    const list = humans(),
      cap = captain();
    $("seats").textContent = list.length ? list.length + " of 8 seats taken" : "Scan the code on the TV to join, or play on this screen";
    for (const p of list) {
      const row = document.createElement("div"),
        name = document.createElement("span"),
        small = document.createElement("small"),
        button = (label, fn) => {
          const b = document.createElement("button");
          b.textContent = label;
          b.onclick = () => fn(b);
          row.append(b);
        };
      small.textContent = p.id === "keys" ? "This screen" : !p.online ? "Phone away" : p.id === cap ? "👑 Group leader (GL)" : "Phone";
      name.append(p.name, small);
      row.append(face(p, 72), name);
      if (p.id === "keys" && mode === "hub") button("Edit", () => keyboard());
      if (p.id !== "keys" && p.online && p.id !== cap)
        button("Make GL", () => {
          crown = p.id;
          howl();
          refresh();
          $("seats").textContent = "🐺 AROOO! " + p.name + " is the alpha now";
        });
      button(p.id === "keys" ? "Leave" : "Kick", (b) => {
        if (p.id === "keys" || b.dataset.sure) return kick(p), refresh();
        b.dataset.sure = 1;
        b.textContent = "Sure?";
      });
      $("folk").append(row);
    }
    $("hostIn").hidden = players.has("keys") || list.length >= 8 || mode !== "hub";
    $("hostIn").onclick = () => keyboard();
    $("bots").querySelector("strong").textContent = opts.fill ? "Fill up to " + opts.fill : "Off";
    $("bots").onclick = () => (fillMore(), refresh());
    $("shut").querySelector("strong").textContent = locked ? "🔒 Locked out" : "Can join";
    $("shut").onclick = () => (setRoomLock(!locked), refresh());
    $("ok").onclick = () => {
      closeModal();
      backTo = null;
      back?.();
    };
  }
  function joinCard(m) {
    $("hubQr").src = m.qr;
    $("hubQr").hidden = false;
    const at = new URL(m.url);
    $("hubUrl").textContent = m.hosted ? at.host + "/join" : at.host + at.pathname;
    $("hubCode").textContent = m.hosted ? "Room " + m.code : "Same Wi-Fi as this screen";
  }
  function options() {
    modal('<h2>Party options</h2><div id="optList"></div><p class="legalLinks"><a href="/terms" target="_blank" rel="noopener">Terms</a> · <a href="/privacy" target="_blank" rel="noopener">Privacy</a> · <a href="/credits.txt" target="_blank" rel="noopener">Credits</a></p><button id="ok" class="gold">Done</button>');
    const row = (label, value, next) => {
      const b = document.createElement("button");
      b.className = "optRow";
      const s = document.createElement("strong");
      b.append(label, s);
      s.textContent = value();
      b.onclick = () => {
        next();
        s.textContent = value();
        keepOpts();
      };
      $("optList").append(b);
    };
    row("Music", () => tunes[opts.music], () => {
      opts.music = spin(Object.keys(tunes), opts.music);
      tune(asking);
    });
    row("AI players", () => (opts.fill ? "Up to " + opts.fill : "Off"), () => (opts.fill = spin([0, 2, 4, 6, 8], opts.fill)));
    row("AI skill", () => levelNames[opts.level], () => (opts.level = spin([0, 1, 2], opts.level)));
    const names = { auto: "By date", xmas: "Christmas", cosy: "Cosy", spooky: "Spooky", party: "Birthday" };
    row("Decorations", () => names[opts.decor], () => (opts.decor = spin(Object.keys(names), opts.decor)));
    if (!directPlay)
      row("Streamer mode", () => (opts.hideCode ? "Code hidden" : "Off"), () => {
        opts.hideCode = !opts.hideCode;
        applyStreamer();
      });
    const qBtn = document.createElement("button");
    qBtn.textContent = "✍️ Make your own quiz";
    qBtn.onclick = () => {
      closeModal();
      Deck.open(() => play("quiz"));
    };
    $("optList").append(qBtn);
    const fbBtn = document.createElement("button");
    fbBtn.textContent = "💡 Suggest a game / Report a bug";
    fbBtn.onclick = () => {
      closeModal();
      feedback();
    };
    $("optList").append(fbBtn);
    if (directPlay) {
      const b = document.createElement("button");
      b.textContent = "🎮 Move my buttons";
      b.onclick = () => arrange(options);
      $("optList").append(b);
    }
    $("ok").onclick = () => {
      closeModal();
      if (mode === "hub" && season() !== decor) hub();
      else paintHub();
    };
  }
  function feedback() {
    const body = Garage.sheet("Ideas & bug reports");
    body.classList.add("deckBuilder");
    body.innerHTML =
      '<p class="cardNote">Help shape the Bubble Games fleet! Pitch a new game, art or outfit idea, feature, or report a bug.</p>' +
      '<div id="fbKinds" class="fbKinds" role="group" aria-label="Suggestion type"></div>' +
      '<input id="fbTitle" maxlength="80" placeholder="Short title (e.g. Laser Tag Cats, Crown hat, Button bug)" aria-label="Title">' +
      '<textarea id="fbBody" maxlength="600" rows="4" placeholder="Tell us how it works, what it looks like, or what happened…" aria-label="Details"></textarea>' +
      '<p id="fbNote" class="cardNote" role="status"></p>' +
      '<div class="garageActions"><button id="fbSend" type="button" class="gold">Submit on GitHub ↗</button><button id="fbCopy" type="button">📋 Copy idea</button></div>';
    const kinds = [
      { id: "game", label: "🎮 New game", tag: "[Game Idea]", labels: "game-idea,enhancement" },
      { id: "art", label: "🎨 Art / outfit", tag: "[Art Idea]", labels: "enhancement" },
      { id: "feat", label: "✨ Feature", tag: "[Idea]", labels: "enhancement" },
      { id: "bug", label: "🐛 Bug", tag: "[Bug]", labels: "bug" },
    ];
    let cur = kinds[0];
    const row = body.querySelector("#fbKinds");
    function paintKinds() {
      row.replaceChildren(
        ...kinds.map((k) => {
          const b = document.createElement("button");
          b.type = "button";
          b.textContent = k.label;
          b.setAttribute("aria-pressed", String(k === cur));
          b.onclick = () => {
            cur = k;
            paintKinds();
          };
          return b;
        }),
      );
    }
    paintKinds();
    function build() {
      const t = body.querySelector("#fbTitle").value.trim();
      const d = body.querySelector("#fbBody").value.trim();
      if (!t || !d) {
        body.querySelector("#fbNote").textContent = "Add a short title and a few details first.";
        return null;
      }
      const title = cur.tag + " " + t;
      const meta =
        cur.id === "bug"
          ? "\n\n---\nContext: game=" + (id || sel || "hub") + ", mode=" + (directPlay ? "phone" : "tv/web") + ", screen=" + innerWidth + "x" + innerHeight
          : "";
      return { title, text: d + meta, labels: cur.labels };
    }
    body.querySelector("#fbSend").onclick = () => {
      const out = build();
      if (!out) return;
      const u =
        "https://github.com/aaqib-ahmed-nazir/bubble-games/issues/new?labels=" +
        encodeURIComponent(out.labels) +
        "&title=" +
        encodeURIComponent(out.title) +
        "&body=" +
        encodeURIComponent(out.text);
      open(u, "_blank", "noopener");
      body.querySelector("#fbNote").textContent = "Opened a pre-filled form on GitHub. Hit Submit there!";
    };
    body.querySelector("#fbCopy").onclick = async () => {
      const out = build();
      if (!out) return;
      try {
        await navigator.clipboard.writeText(out.title + "\n\n" + out.text);
        body.querySelector("#fbNote").textContent = "Copied! Paste it in YouTube comments, Discord or X.";
      } catch {
        body.querySelector("#fbNote").textContent = "Select and copy your note above.";
      }
    };
  }
  function nightMenu() {
    modal('<h2>Game Night</h2><p>Play a run of games. Points add up. Someone gets the big fish.</p><div id="nights"></div><button id="roundCount"></button><button id="ok">Back</button>');
    const order = [...Catalog.nights];
    if (season() !== "xmas") order.push(order.shift());
    for (const n of order) {
      const b = document.createElement("button");
      b.className = "nightCard";
      const icon = document.createElement("i");
      icon.textContent = n.icon;
      const words = document.createElement("span");
      const small = document.createElement("small");
      small.textContent = n.line;
      words.append(n.name, small);
      b.append(icon, words);
      b.onclick = () => startNight(n.id);
      $("nights").append(b);
    }
    const count = () => ($("roundCount").textContent = "Rounds: " + opts.rounds);
    count();
    $("roundCount").onclick = () => {
      opts.rounds = { 3: 5, 5: 7, 7: 3 }[opts.rounds];
      keepOpts();
      count();
    };
    $("ok").onclick = () => {
      asked = false;
      closeModal();
      hubViews();
    };
    asked = true;
    token++;
    view(captain(), { l: "choice", t: token, q: "Pick a Game Night", o: [...Catalog.nights.map((n) => n.icon + " " + n.name), "← Back"] });
  }

  // ---- rounds ------------------------------------------------------------
  function shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function startNight(which) {
    asked = false;
    if (!players.size) return keyboard(true, () => startNight(which));
    closeModal();
    const theme = Catalog.nights.find((n) => n.id === which);
    const every = Catalog.games.map((g) => g.id);
    let list = theme.games.length ? [...theme.games] : shuffle(every);
    const spare = shuffle(every.filter((g) => !list.includes(g)));
    while (list.length < opts.rounds) list.push(spare.pop());
    night = { theme, list: list.slice(0, opts.rounds), at: 0, points: new Map() };
    play(night.list[0]);
  }
  // The same computer friends stay for the whole night.
  function seatCast() {
    const list = humans().map((p) => ({
      id: p.id,
      name: p.name,
      slot: p.slot,
      look: Racer.look(p.look),
      color: colors[p.slot],
      bot: false,
    }));
    const taken = new Set(list.map((p) => p.slot));
    // Two big boards beat four tiny ones on a phone.
    const cap = (directPlay && Catalog.get(id)?.solo) || 8;
    // Team games need two even sides, even with computers switched off.
    const even = Catalog.get(id)?.teams ? Math.max(opts.fill ? 6 : 2, list.length + (list.length % 2)) : 0;
    const want = daily ? list.length : Math.min(cap, Math.max(list.length, opts.fill, even, Catalog.get(id)?.least || 0));
    const hats = season() === "xmas" ? [1, 3, 4] : season() === "party" ? [2, 5, 6] : season() === "spooky" ? [10, 9, 0] : [0, 3, 7];
    for (let s = 0; s < 8 && list.length < want; s++)
      if (!taken.has(s))
        list.push({ id: "cpu" + s, name: characters[s], slot: s, look: [hats[s % 3], 0, s % 2 ? 0 : 1, 0], color: colors[s], bot: true });
    return list.map((p) => ({
      ...p,
      score: 0,
      pad: rest(),
      taps: { a: 0, b: 0 },
      think: 0,
      tap(k) {
        // The computer also presses for anyone whose phone has dropped out.
        const src = this.bot || this.away ? this : players.get(this.id) || this;
        if (!src.taps?.[k]) return false;
        src.taps[k]--;
        return true;
      },
      // Bots press buttons through the same path as people.
      hit(k) {
        this.taps[k] = 1;
      },
    }));
  }
  // Some games have a choice of places and rules. Game Night picks for you.
  const chosen = (info, k) => info.picks[k].find((o) => o.id === (night ? G?.pick : opts.picks)?.[k]) || info.picks[k][0];
  const howTo = (info, list) => {
    const extra = info.picks && chosen(info, "map").how;
    return extra ? [...list.slice(0, 2), extra] : list;
  };
  function change(k, to) {
    const list = Catalog.get(id)?.picks?.[k];
    if (mode !== "intro" || night || !list) return;
    opts.picks[k] = to || list[(list.indexOf(chosen(Catalog.get(id), k)) + 1) % list.length].id;
    keepOpts();
    Stage.sfx.pop(3);
    play(id);
  }
  function play(next, byPhone) {
    const again = next === "daily" && mode === "results";
    daily = 0;
    if (next === "kart") return night ? kartRound() : kartFromHub(byPhone);
    if (!makers[next] && next !== "daily") return;
    // Someone this computer knows starts at once. Others pick a name first.
    if (!players.size && Garage.wallet().saved) {
      seatMe();
      roster();
    }
    if (!players.size) return keyboard(true, () => play(next));
    if (directPlay) parent.fillScreen?.();
    closeModal();
    Stage.halt();
    Stage.sfx.duck(1);
    const info = about(next);
    if (next === "daily") {
      daily = Daily.number();
      next = "flap";
    }
    id = lastPlayed = next;
    preview = false;
    mode = "intro";
    currentGame = next;
    phase = "race";
    roundId = Garage.code();
    ready = new Set();
    easy = false;
    cast = seatCast();
    document.body.dataset.scene = "play";
    $("home").hidden = $("game").hidden = $("hub").hidden = $("help").hidden = true;
    $("stage").hidden = $("overlay").hidden = $("pause").hidden = false;
    G = {
      cast,
      daily,
      pick: info.picks && Object.fromEntries(Object.entries(info.picks).map(([k, list]) => [k, night ? Hype.pick(list).id : chosen(info, k).id])),
      get level() {
        return easy ? 0 : opts.level;
      },
      season: season(),
      sfx: Stage.sfx,
      get left() {
        return left;
      },
      score,
      buzz,
      view(p, v) {
        p.want = v;
        view(p.id, v);
      },
      ask(p, v) {
        p.want = { ...v, t: token };
        view(p.id, p.want);
      },
      newToken: () => ++token,
      done: () => finish(),
      extend: (s) => (left = s),
    };
    spec = makers[next](G);
    G.S = Stage.set;
    const me = directPlay && spec.zoom && cast.find((p) => p.id === "keys");
    if (me) Stage.set.follow = { at: me.rig.root.position, zoom: spec.zoom, lean: spec.lean };
    left = spec.seconds;
    shown = -1;
    Stage.set.draw = (pen, W, H) => {
      spec.draw?.(pen, W, H);
      if (mode === "count") bigNumber(timer > 0 ? String(Math.ceil(timer)) : "GO!");
      else if (mode === "play" && timer < 0.55) bigNumber("GO!", 1 - timer / 0.55);
      else if (mode === "over" && timer < 1.7) bigNumber("Finish!", timer - 1.2);
    };
    broadcast();
    // Only the current game can play music, even after a kart round.
    stopMusic();
    tune(info.song);
    chips();
    introCard(info);
    for (const p of cast)
      if (!p.bot) {
        players.get(p.id).taps = { a: 0, b: 0 };
        view(p.id, {
          l: "ready",
          t: ++token,
          title: info.icon + " " + info.name,
          how: info.picks ? [chosen(info, "mode").line, ...howTo(info, info.how).slice(-3)] : info.how,
          o: info.picks && !night && p.id === captain() ? [chosen(info, "map").name, chosen(info, "mode").name] : undefined,
        });
      }
    timer = 40;
    // Another go at the daily starts straight away.
    if (again) {
      count();
      timer = 1;
    }
    Stage.run(frame);
  }
  function bigNumber(t, fade = 0) {
    const pen = Stage.pen;
    pen.globalAlpha = Math.max(0, 1 - fade);
    Stage.text(t, Stage.W / 2, 420, 190 + (mode === "count" ? (1 - (timer % 1 || 1)) * -50 : fade * 80), "#ffdf17");
    pen.globalAlpha = 1;
  }
  function introCard(info) {
    const c = $("partyCard");
    c.hidden = false;
    c.className = "panel introCard";
    c.innerHTML =
      '<img alt=""><div><small></small><h2></h2><p></p><ol></ol><div id="readyRow"></div><button id="startRound" class="gold">Start</button></div>';
    c.querySelector("img").src = "/cover-" + id + ".webp";
    c.querySelector("small").textContent = night ? night.theme.icon + " Round " + (night.at + 1) + " of " + night.list.length : info.icon + " " + info.kind;
    c.querySelector("h2").textContent = info.name;
    c.querySelector("p").textContent = info.picks ? chosen(info, "mode").line : info.line;
    if (info.picks) {
      for (const k in info.picks) {
        const row = document.createElement("div");
        row.className = "picks";
        for (const o of info.picks[k]) {
          const b = document.createElement("button");
          b.textContent = o.name;
          b.className = o === chosen(info, k) ? "on" : "";
          b.disabled = !!night;
          b.onclick = () => change(k, o.id);
          row.append(b);
        }
        c.querySelector("ol").before(row);
      }
    }
    const keys = players.has("keys") && !directPlay && !captain();
    for (const h of howTo(info, keys && spec.keys ? spec.keys : (directPlay && info.touch) || info.how)) {
      const li = document.createElement("li");
      li.textContent = h;
      c.querySelector("ol").append(li);
    }
    $("startRound").onclick = count;
    $("clockFace").hidden = true;
    paintReady();
  }
  function paintReady() {
    if (!$("readyRow")) return;
    const waiting = humans().filter((p) => p.id !== "keys" && p.online && player(p.id));
    $("readyRow").replaceChildren(
      ...cast.filter((p) => !p.bot).map((p) => {
        const d = document.createElement("div");
        d.append(face(p, 84), p.name);
        d.className = ready.has(p.id) ? "ok" : "";
        return d;
      }),
    );
    if (waiting.length && waiting.every((p) => ready.has(p.id)) && !players.has("keys")) count();
  }
  function count() {
    if (mode !== "intro") return;
    mode = "count";
    timer = 3;
    shown = 4;
    $("partyCard").hidden = true;
    $("clockFace").hidden = false;
    for (const p of cast) if (!p.bot && p.want) view(p.id, p.want);
    spec.pads?.();
    paintClock();
  }
  function frame(dt, t) {
    keysDrive(dt);
    for (const p of cast) {
      if (p.bot) continue;
      const src = players.get(p.id);
      p.away = !src?.online;
      if (!p.away) p.pad = src.pad ?? rest();
    }
    if (mode === "intro") {
      timer -= dt;
      spec.idle?.(dt, t);
      if (timer < 0) count();
    } else if (mode === "count") {
      timer -= dt;
      const n = Math.ceil(timer);
      if (n !== shown && n > 0) {
        shown = n;
        Stage.sfx.count();
      }
      spec.idle?.(dt, t);
      if (timer <= 0) {
        mode = "play";
        timer = 0;
        for (const p of players.values()) p.taps = { a: 0, b: 0 };
        Stage.sfx.go();
        Stage.sfx.say("go");
        spec.go?.();
      }
    } else if (mode === "play") {
      timer += dt;
      left -= dt;
      mercy();
      for (const p of cast)
        if (p.bot || p.away) {
          if (p.away && !p.bot) p.pad = p.ghost ??= rest();
          spec.bot?.(p, dt, t);
        }
      spec.play(dt, t);
      if (mode !== "play") return;
      paintClock();
      if (left <= 0) finish();
    } else if (mode === "over") {
      timer += dt;
      if (timer > 1.7) $("clockFace").hidden = true;
      spec.idle?.(dt, t);
      if (timer > (spec.overTime || 1.7)) results();
    }
    flush();
  }
  // On Lively, the computer eases off while no person is anywhere near the lead.
  function mercy() {
    if (opts.level !== 1 || timer < 10) return (easy = false);
    const top = (bot) => cast.reduce((n, p) => (p.bot === bot ? Math.max(n, p.score) : n), 0);
    const bots = top(true),
      people = top(false);
    easy = bots >= 4 && people < bots * (easy ? 0.8 : 0.6);
  }
  function paintClock() {
    const n = Math.max(0, Math.ceil(left));
    if (spec.clock === false) {
      $("clockFace").textContent = spec.banner?.() ?? "";
      return;
    }
    if (n === +$("clockFace").dataset.n && !spec.banner) return;
    if (mode === "play" && n <= 10 && n > 0 && n !== +$("clockFace").dataset.n) {
      Stage.sfx.tick();
      if (n === 10) {
        tune(Catalog.get(id).song, 1.1);
        if (id !== "shh") Stage.sfx.say("ten");
      }
    }
    if (n === 67 && mode === "play" && $("clockFace").dataset.n === "68") {
      Stage.sfx.say("sixseven", 0.7);
      if (!Stage.calm()) $("clockFace").animate([-9, 9, -9, 9, 0].map((a) => ({ transform: `translateX(-50%) rotate(${a}deg) scale(${a ? 1.3 : 1})` })), { duration: 1000 });
    }
    $("clockFace").dataset.n = n;
    $("clockFace").textContent = n + (spec.banner ? "  " + spec.banner() : "");
    $("clockFace").classList.toggle("hurry", n <= 10);
  }
  function score(p, n, at, color) {
    p.score = Math.max(0, p.score + n);
    paintChip(p, n);
    if (at) Stage.set.float((n > 0 ? "+" : "") + n, at.x, at.y, at.z, color || (n > 0 ? "#ffe14d" : "#ff8d8d"), 44);
  }
  const face = (p, size = 96) => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    c.getContext("2d").drawImage(Critter.photo(p.slot, p.look, { size: 160 }), 0, 0, size, size);
    c.setAttribute("aria-hidden", "true");
    return c;
  };
  function chips() {
    $("chips").hidden = spec.chips === false;
    $("chips").replaceChildren(
      ...cast.map((p) => {
        const d = (p.chip = document.createElement("div"));
        d.style.setProperty("--paint", p.color);
        const name = document.createElement("span"),
          b = document.createElement("b");
        name.textContent = Stage.mine(p) ? "YOU" : p.name;
        d.classList.toggle("me", Stage.mine(p));
        b.textContent = "0";
        d.append(face(p), name, b);
        return d;
      }),
    );
    $("chips").dataset.n = cast.length;
    if (directPlay) cast.forEach((p, i) => (p.chip.hidden = p.bot && i > 2));
  }
  function paintChip(p, n = 0) {
    const b = p.chip?.querySelector("b");
    if (!b) return;
    b.textContent = spec.chip ? spec.chip(p) : p.score;
    // A phone has room for the top two and you.
    if (directPlay)
      [...cast]
        .sort((a, b) => b.score - a.score)
        .forEach((q, i) => {
          if (!q.chip) return;
          q.chip.hidden = i > 1 && q.bot;
          q.chip.style.order = i;
        });
    if (n && !Stage.calm()) p.chip.animate([{ transform: "scale(1.16)" }, { transform: "none" }], { duration: 240 });
  }
  function finish() {
    if (mode !== "play") return;
    mode = "over";
    timer = 0;
    document.exitPointerLock?.();
    Stage.sfx.whistle();
    spec.end?.();
    for (const p of cast) view(p.id, { l: "show", icon: "🏁", title: "Time!", note: "Look up at the TV" });
  }
  function rank(list) {
    const order = [...list].sort((a, b) => b.score - a.score);
    order.forEach((p, i) => (p.rank = i && order[i - 1].score === p.score ? order[i - 1].rank : i + 1));
    return order;
  }
  const prizes = [12, 9, 7, 5, 5, 4, 4, 4],
    pointsFor = [10, 7, 5, 4, 3, 2, 1, 1];
  const nth = (n) => n + (["", "st", "nd", "rd"][n] || "th");
  let board = [],
    finale = false;
  function results() {
    const order = rank(cast);
    const unit = spec.unit || ((p) => p.score + " pts");
    board = order.map((p) => ({ ...p, note: unit(p), chip: null }));
    showResults();
  }
  // Kart rounds and party games share the same scoreboard.
  function showResults() {
    mode = "results";
    phase = "results";
    Stage.sfx.duck(1);
    for (const p of board) p.quip = Hype.quip(p.rank, board.length, p.score, humans().length > 1 && p.id === captain());
    if (night) {
      for (const p of board) {
        const row = night.points.get(p.id) || { total: 0 };
        row.total += pointsFor[p.rank - 1];
        Object.assign(row, { id: p.id, name: p.name, slot: p.slot, look: p.look, color: p.color, bot: p.bot, gained: pointsFor[p.rank - 1] });
        night.points.set(p.id, row);
      }
      night.at++;
    }
    finale = !!night && night.at >= night.list.length;
    if (humans().length) Invite.finished();
    const mine = board.find((p) => p.id === "keys");
    fresh = !!mine && (daily ? Daily.finished(daily, mine.score) : id !== "kart" && Brag.best(id + (G.pick?.mode ? "-" + G.pick.mode : ""), mine));
    clearedQuest = mine && typeof Bounty !== "undefined" ? Bounty.check(daily ? "flap" : id, mine.score) : null;
    broadcast();
    podiumScene(board);
    resultCard();
    resultViews();
    tune(season() === "xmas" ? "tune-xmas" : "tune-hub");
    Stage.sfx.win();
    const winners = board.filter((p) => p.rank === 1);
    if (humans().length > 1 && board[0].id === captain()) setTimeout(howl, 700);
    else if (board[0].slot === 0) setTimeout(() => meow(true), 700);
    setTimeout(() => mode === "results" && Stage.sfx.say(winners.every((p) => p.bot) || (daily && !fresh) ? "cooked" : Hype.pick(["aura", "cinema", "w"])), 1100);
    for (const p of board)
      if (p.id === "keys" && prize(p)) Garage.earn(p.name, roundId, prize(p), p.rank === 1 && !daily);
  }
  // On the daily, a treat for every point.
  const prize = (p) => (daily ? Math.min(12, p.score) : prizes[p.rank - 1]);
  const standings = () => [...night.points.values()].sort((a, b) => b.total - a.total);
  function resultCard() {
    $("chips").hidden = $("clockFace").hidden = $("pause").hidden = true;
    const c = $("partyCard");
    c.hidden = false;
    c.className = "panel resultCard";
    const table = finale ? standings() : board;
    const champ = table[0];
    const drawn = table.filter((p) => (finale ? p.total === champ.total : p.rank === 1));
    c.innerHTML = '<small></small><h2></h2><p class="quip"></p><div id="tally"></div><div id="nextRow"></div>';
    c.querySelector("small").textContent = night
      ? finale
        ? night.theme.icon + " " + night.theme.name + " champion"
        : "After round " + night.at + " of " + night.list.length
      : daily
        ? Daily.info.icon + " " + Daily.info.name + " #" + daily
        : spec?.customDeck
          ? "✍️ " + spec.customDeck.t
          : Catalog.get(id).icon + " " + Catalog.get(id).name;
    c.querySelector("h2").textContent = drawn.length > 1 ? "It's a tie!" : (Stage.mine(champ) ? "You win" : champ.name + " wins") + (finale ? " the night!" : "!");
    c.querySelector(".quip").textContent = drawn.length > 1 ? "Too close to call. Run it back?" : finale || Math.random() < 0.5 ? "All hail " + Hype.title(champ.slot) + "!" : champ.quip || "Certified W";
    const running = night && !finale;
    for (const [i, p] of table.entries()) {
      const row = document.createElement("div");
      row.style.setProperty("--paint", p.color);
      const place = document.createElement("i"),
        name = document.createElement("span"),
        val = document.createElement("b");
      const r = finale ? table.findIndex((q) => q.total === p.total) + 1 : p.rank;
      place.textContent = ["🥇", "🥈", "🥉"][r - 1] || r;
      name.textContent = Stage.mine(p) ? "YOU" : p.name;
      row.classList.toggle("me", Stage.mine(p));
      val.textContent = finale ? p.total + " pts" : p.note;
      if (running) {
        const total = document.createElement("em");
        total.textContent = "+" + night.points.get(p.id).gained + " → " + night.points.get(p.id).total;
        val.append(total);
      }
      row.style.animationDelay = i * 70 + "ms";
      row.append(place, face(p, 72), name, val);
      $("tally").append(row);
    }
    for (const [i, label] of nextLabels().entries()) {
      const b = document.createElement("button");
      b.textContent = label;
      if (!i) b.className = "gold";
      b.onclick = () => resultPick(i);
      $("nextRow").append(b);
    }
    const me = board.find((p) => p.id === "keys");
    // Playing alone, the card is about you, not about which computer won.
    if (me && !night && humans().length === 1) {
      if (daily) {
        c.querySelector("h2").textContent = Daily.points(me.score);
        c.querySelector(".quip").textContent = Hype.quip(fresh ? 1 : 8, 8, me.score);
        $("tally").hidden = true;
      } else if (me.rank > 1) c.querySelector(".quip").textContent = "You came " + nth(me.rank) + ". " + me.quip;
      else c.querySelector("h2").textContent = drawn.length > 1 ? "You tied for first!" : "You win!";
    }
    const verdict = [
      clearedQuest
        ? "🎯 Daily Quest cleared! +" +
          clearedQuest.reward +
          " 🐟" +
          (clearedQuest.jackpot ? " + 🏆 " + clearedQuest.jackpot + " 🐟 Jackpot!" : "")
        : "",
      !night ? (daily ? me && Daily.line(fresh, daily) : Brag.verdict(id, me) || fresh) : "",
    ].filter(Boolean).join("  ·  ");
    if (verdict) {
      const p = document.createElement("p");
      p.className = "verdict";
      p.textContent = verdict;
      $("tally").before(p);
    }
    const share = me && (daily ? Daily.button(me) : Brag.button(me.name, bragOf(me)));
    if (share) $("nextRow").append(share);
    if (id === "draw" && spec?.gallery?.length) {
      const strip = document.createElement("button");
      strip.type = "button";
      strip.className = "bragButton";
      strip.textContent = "🎨 Save comic strip";
      strip.onclick = () => Brag.showGallery(spec.gallery);
      $("nextRow").append(strip);
    }
    if (finale) {
      const wrap = document.createElement("button");
      wrap.type = "button";
      wrap.className = "bragButton";
      wrap.textContent = "🏆 Night Wrapped";
      wrap.onclick = () => Brag.showNight(table, night.theme, night.list);
      $("nextRow").append(wrap);
    }
    if (id === "quiz" && typeof Deck !== "undefined") {
      if (spec?.customDeck) {
        const shareDeck = document.createElement("button");
        shareDeck.type = "button";
        shareDeck.textContent = "🔗 Share this quiz";
        Garage.copyButton(shareDeck, Deck.link(spec.customDeck));
        $("nextRow").append(shareDeck);
      }
      const make = document.createElement("button");
      make.type = "button";
      make.textContent = "✍️ Make your own quiz";
      make.onclick = () => Deck.open(() => play("quiz"));
      $("nextRow").append(make);
    }
    keepButton();
  }
  // What a player may brag about: this round, or the whole night at the end.
  function bragOf(p) {
    const table = finale ? standings() : null;
    const row = table?.find((q) => q.id === p.id);
    const place = row ? table.findIndex((q) => q.total === row.total) + 1 : p.rank;
    if (id === "kart" || daily) return null;
    return { id, slot: p.slot, look: p.look, rank: place, score: p.score, note: p.note, champ: finale && place === 1 };
  }
  // Fish won before choosing a name would be lost when the page closes.
  function keepButton() {
    if (!directPlay || Garage.wallet().saved) return;
    const b = document.createElement("button");
    b.id = "keepFish";
    b.textContent = "Save my fish 🐟";
    b.onclick = () => keyboard();
    $("nextRow").append(b);
  }
  function nextLabels() {
    if (!night) return [daily ? "Try again" : "Play again", "All games"];
    if (finale) return ["Another night", "All games"];
    return ["Next: " + Catalog.get(night.list[night.at]).name, "End the night"];
  }
  function resultPick(n) {
    if (mode !== "results" || n > 1) return;
    if (n === 1) return hub();
    if (!night) return play(daily ? "daily" : id);
    if (finale) return startNight(night.theme.id);
    play(night.list[night.at]);
  }
  function resultViews() {
    const cap = captain(),
      table = night && standings();
    for (const p of players.values()) {
      const r = board.find((q) => q.id === p.id);
      const row = finale ? table.find((q) => q.id === p.id) : null;
      const place = row ? table.findIndex((q) => q.total === row.total) + 1 : r?.rank || 0;
      view(p.id, {
        l: "result",
        key: roundId,
        rank: place,
        first: r?.rank === 1,
        title: !r ? "You're in next!" : place === 1 ? (finale ? "Champion of the night!" : "You won!") : "You came " + nth(place),
        note: r ? r.note + (night ? " · " + (night.points.get(p.id)?.total ?? 0) + " night points" : "") : "Next game starts soon",
        prize: r ? prize(r) : 0,
        quip: r?.quip || "",
        o: p.id === cap ? nextLabels() : [],
        brag: r ? bragOf(r) : null,
      });
    }
    flush(true);
  }
  function podiumScene(list) {
    Stage.halt();
    const gold = finale;
    const S = Stage.open({ sky: gold ? "#2a1a66" : "#3a6fe0", fov: 30, reach: 12, sunAt: [-7, 14, 12], top: "#ffffff", ground: "#8f7bff" });
    S.sky(gold ? "#1b1050" : "#2553c9", gold ? "#a44bd8" : "#7fd8ff", { stars: gold ? 160 : 0 });
    // The scores sit beside the podium.
    const beside = 4.5;
    S.cam(beside, 4.8, 21, beside, 2.5, 0);
    const base = S.group(S.scene);
    S.shape(base, "tube", gold ? "#4b2f9f" : "#5fd08a", 0, -0.5, -1, 60, 1, 60);
    S.shape(base, "disc", "#ffffff", 0, 0.02, 0, 12, 0.08, 8);
    S.shape(base, "disc", gold ? "#ff5ca8" : "#ffd23d", 0, 0.05, 0, 11.4, 0.08, 7.5);
    S.fuse(base);
    const table = finale ? standings() : list;
    const spots = [[0, 0.6, 2.3], [-3, 0.9, 1.6], [3, 0.9, 1.1]];
    const actors = table.slice(0, 8).map((p, i) => {
      const rig = S.critter(p, i < 3 ? 1.1 : 0.9);
      let x, y, z;
      if (i < 3) {
        [x, z, y] = spots[i];
        const step = S.group(S.scene, x, 0, z);
        S.slab(step, ["#ffc21c", "#cfe0f5", "#ff9d5c"][i], 0, y / 2, 0, 2.7, y, 2.4, 0.22);
        S.shape(step, "plane", S.picture(S.sketch(128, 128, (c) => {
          c.font = "110px Title";
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.fillStyle = "#14204a";
          c.fillText(i + 1, 64, 70);
        })), 0, y / 2, 1.22, 1, 1, 1);
      } else {
        // Last place gets the floor at the front, where everyone can see.
        const front = i === Math.min(8, table.length) - 1;
        x = front ? -1.5 : (i - 5) * 2.1;
        y = 0;
        z = front ? 3.9 : -2.4;
      }
      return { rig, x, y, z, i };
    });
    let trophy;
    if (finale) {
      trophy = S.group(S.scene, 0, 7.2, 0.6);
      trophy.scale.setScalar(0.78);
      const g = S.mat("#ffc21c", { metal: 0.55, rough: 0.25 });
      S.shape(trophy, "ball", g, 0, 0, 0, 2, 1.2, 0.9);
      S.shape(trophy, "cone", g, -1.2, 0, 0, 1, 1, 0.5, 0, 0, -Math.PI / 2);
      S.shape(trophy, "ball", "#14204a", 0.6, 0.15, 0.42, 0.2);
      S.shape(trophy, "tube", g, 0, -0.9, 0, 0.3, 0.8, 0.3);
      S.shape(trophy, "tube", "#14204a", 0, -1.4, 0, 1.2, 0.4, 1.2);
    }
    // First place dances, last place takes it badly. The camera goes in for a look.
    const still = Stage.calm();
    const dance = Critter.moves[Math.floor(Math.random() * Critter.moves.length)];
    const last = actors.length > 2 ? actors.length - 1 : -1;
    const poseOf = (i, t) => {
      if (t < 1.1) return "air";
      if (i === 0) return t < 1.7 ? "cheer" : dance;
      if (i === last) return t < 3.7 ? "stun" : "flop";
      return (t * 0.7 + i) % 4 < 1.6 ? "cheer" : "idle";
    };
    let party = 0;
    Stage.run((dt, t) => {
      keysDrive(dt);
      const near = still ? 0 : Math.max(0, Math.min(1, (t - 1.3) * 3, (4 - t) * 1.4)) ** 2;
      S.cam(beside - near * 1.7, 4.8 - near * 0.3, 21 - near * 6, beside - near * 1.7, 2.5 + near * 0.9, 0);
      for (const a of actors) {
        const rise = Math.min(1, Math.max(0, t * 1.6 - (a.i < 3 ? (2 - a.i) * 0.55 : 0)));
        const e = 1 - (1 - rise) ** 3;
        a.rig.root.position.set(a.x, a.y - (1 - e) * 6, a.z);
        a.rig.root.rotation.y = Math.PI + Math.sin(t * 1.4 + a.i) * 0.22 + (beside - a.x) * 0.045;
        a.rig.animate(t, dt, { pose: poseOf(a.i, t), happy: a.i !== last });
      }
      if (trophy) {
        trophy.rotation.y = t * 1.5;
        trophy.position.y = 7.15 + Math.sin(t * 2) * 0.16;
      }
      party -= dt;
      if (party < 0 && t < (finale ? 60 : 9)) {
        party = finale ? 0.55 : 0.9;
        S.burst((Math.random() - 0.4) * 13, 6 + Math.random() * 3, -1 + Math.random() * 3, {
          n: 22,
          color: Props.wraps,
          speed: 5,
          up: 3,
          size: 0.24,
          life: 2.2,
          gravity: 5,
          flat: 0.35,
          floor: 0.1,
        });
        if (finale) Stage.sfx.pop(Math.floor(Math.random() * 6));
      }
      flush();
    });
  }

  // ---- kart --------------------------------------------------------------
  function leaveStage() {
    Stage.halt();
    Stage.close();
    hush();
    Pad.hide();
    $("stage").hidden = $("overlay").hidden = $("hub").hidden = $("chips").hidden = $("clockFace").hidden = $("partyCard").hidden = true;
  }
  function kartMenu() {
    if (directPlay) parent.fillScreen?.();
    closeModal();
    leaveStage();
    mode = "kart";
    currentGame = "kart";
    phase = "lobby";
    document.body.dataset.scene = "kart";
    $("home").hidden = $("help").hidden = false;
    $("game").hidden = $("pause").hidden = true;
    broadcast();
    roster();
    kartViews();
  }
  function kartViews() {
    const cap = captain();
    // The phase makes each view new, so phones get their buttons back.
    for (const p of players.values()) view(p.id, { l: "kart", cap: p.id === cap, night: !!night, phase, t: token });
    flush(true);
  }
  // From a phone, go straight to the grid on a fresh track.
  function kartFromHub(byPhone) {
    kartMenu();
    restoreSetup();
    window.change(0);
    if (byPhone) {
      window.change(drawCourse() - course);
      start();
    }
  }
  function kartRound() {
    kartMenu();
    lastPlayed = "kart";
    roundId = Garage.code();
    kartSetup({ mode: "race", laps: 1, cpu: Math.max(0, opts.fill - players.size), course: drawCourse() });
    start();
  }
  function kartPick(m) {
    if (m.id !== captain()) return;
    if (m.n === 51) return night && phase === "results" ? kartNext() : hub();
    if (m.n === 50 && phase === "results") return night ? kartNext() : $("again")?.click();
    if (m.n === 50 && phase === "lobby") start();
  }
  let kartBoard = null;
  function kartNext() {
    if (!kartBoard) return hub();
    board = kartBoard;
    kartBoard = null;
    closeModal();
    stopPodium();
    $("game").hidden = true;
    $("stage").hidden = $("overlay").hidden = false;
    document.body.dataset.scene = "play";
    currentGame = id = "kart";
    showResults();
  }
  // Called once the kart result sheet is on screen.
  function kartDone(order) {
    if (mode !== "kart") return;
    kartViews();
    if (!night) return;
    kartBoard = order.map((p, i) => ({
      id: p.bot ? "cpu" + p.slot : p.id,
      name: p.name,
      slot: p.slot,
      look: Racer.look(players.get(p.id)?.look),
      color: colors[p.slot],
      bot: p.bot,
      rank: i + 1,
      note: p.done ? p.done.toFixed(2) + "s" : "Did not finish",
    }));
    $("again").textContent = "Continue Game Night";
    $("again").onclick = kartNext;
    $("resultButtons").hidden = true;
  }

  // ---- keyboard, mouse and pause -----------------------------------------
  const keysDown = new Set();
  let mouse = null;
  function keysDrive(dt) {
    const e = players.get("keys");
    if (!e || directPlay) return;
    padOf(e);
    const on = (...k) => k.some((c) => keysDown.has(c));
    const x = on("ArrowRight", "KeyD") - on("ArrowLeft", "KeyA"),
      y = on("ArrowDown", "KeyS") - on("ArrowUp", "KeyW");
    const l = e.want?.l;
    if (l === "fps") {
      // Letters move, arrows and the mouse aim.
      const side = on("KeyD") - on("KeyA"),
        d = Math.hypot(side, y) || 1,
        turn = on("ArrowRight") - on("ArrowLeft"),
        seat = mode === "play" && player("keys");
      e.pad.x = side / d;
      e.pad.y = y / d;
      if (turn && seat) spec.gaze?.(seat, turn * dt * 0.8, 0);
    } else if (l === "aim" || l === "launch") {
      const v = l === "aim" ? 1.5 : 0.95;
      if (x || y) mouse = null;
      if (mouse && l === "aim") {
        e.pad.x = mouse.x;
        e.pad.y = mouse.y;
      }
      e.pad.x = clamp(e.pad.x + x * dt * v, -1, 1);
      if (l === "aim") e.pad.y = clamp(e.pad.y + y * dt * v, -1, 1);
    } else {
      const d = Math.hypot(x, y) || 1;
      e.pad.x = x / d;
      e.pad.y = y / d;
    }
  }
  function key(e) {
    if ($("modal").open || $("garage")?.open || $("wardrobe")?.open || /INPUT|SELECT/.test(e.target.tagName)) return;
    const down = e.type === "keydown";
    if (mode === "off" || mode === "kart") return;
    if (down && e.code === "Escape") {
      // Or the same key press closes the pause menu it just opened.
      e.preventDefault();
      if (["intro", "count", "play"].includes(mode)) pause();
      return;
    }
    const kb = players.get("keys");
    if (mode === "hub" && down && !kb) {
      const list = shelf(),
        i = list.findIndex((g) => g.id === sel);
      if (e.code === "ArrowRight" || e.code === "ArrowLeft") {
        return select(list.at((i + (e.code === "ArrowRight" ? 1 : -1)) % list.length).id);
      }
      if (e.code === "Enter" && e.target === document.body) return play(sel);
    }
    if (mode === "intro" && down && (e.code === "Enter" || e.code === "Space")) {
      e.preventDefault();
      return count();
    }
    if (!kb) return;
    if (/^(Arrow|Space)/.test(e.code)) e.preventDefault();
    if (e.repeat) return;
    if (down) keysDown.add(e.code);
    else keysDown.delete(e.code);
    if (e.code === "Space" || (e.code === "Enter" && mode === "play")) press(kb, { a: down });
    if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyE") press(kb, { b: down });
    const digit = /^(?:Digit|Numpad)([1-8])$/.exec(e.code);
    if (down && digit && mode === "play") spec.pick?.(player("keys"), +digit[1] - 1);
  }
  let clicks = 0;
  // Shooting with a mouse: click to grab it, move to aim, Escape to let go.
  function sight(e, kb) {
    const held = document.pointerLockElement === $("overlay");
    if (e.type === "pointermove" && held && mode === "play") spec.gaze?.(player("keys"), e.movementX / innerHeight / 2, e.movementY / innerHeight / 2);
    // A second mouse button arrives as a move, so watch the buttons instead.
    if (e.buttons === clicks) return;
    clicks = e.buttons;
    if (e.type === "pointerdown" && !held && e.pointerType === "mouse") $("overlay").requestPointerLock?.()?.catch?.(() => {});
    press(kb, { a: (e.buttons & 1) > 0, b: (e.buttons & 2) > 0 });
  }
  let landed = { t: 0, x: 0, y: 0 };
  function pointer(e) {
    const kb = players.get("keys");
    if (!kb || !["play", "count"].includes(mode)) return;
    const aim = kb.want?.l === "aim";
    if (kb.want?.l === "fps" && !directPlay) return sight(e, kb);
    if (aim && e.type !== "pointerup") {
      // Aim exactly where the mouse is, whatever slice of screen a game uses.
      const [top, height] = spec.span || [0, 1],
        box = $("overlay").getBoundingClientRect();
      mouse = {
        x: clamp(((e.clientX - box.left) / box.width) * 2 - 1, -1, 1),
        y: clamp((((e.clientY - box.top) / box.height - top) / height) * 2 - 1, -1, 1),
      };
    }
    if (e.type === "pointerdown" && spec.click && mode === "play") {
      const box = $("overlay").getBoundingClientRect();
      spec.click(player("keys"), ((e.clientX - box.left) / box.width) * Stage.W, ((e.clientY - box.top) / box.height) * Stage.H);
    }
    if (aim && mouse && directPlay) Object.assign(kb.pad, mouse);
    if (directPlay && spec.careful) {
      // A finger has to land before it can slide, so only a quick tap counts.
      if (e.type === "pointerdown") landed = { t: e.timeStamp, x: e.clientX, y: e.clientY };
      if (e.type !== "pointerup" || e.timeStamp - landed.t > 350 || Math.hypot(e.clientX - landed.x, e.clientY - landed.y) > 14) return;
      press(kb, { a: true });
    }
    if (e.type === "pointerdown") press(kb, { a: true });
    if (e.type === "pointerup") press(kb, { a: false });
  }
  let before = "";
  function pause() {
    if (!["intro", "count", "play"].includes(mode)) return;
    before = mode;
    mode = "paused";
    phase = "paused";
    Stage.halt();
    keysDown.clear();
    document.exitPointerLock?.();
    Pad.release();
    Stage.sfx.level();
    broadcast();
    for (const p of cast) view(p.id, { l: "show", icon: "⏸️", title: "Paused", note: "Back in a moment" });
    flush(true);
    pauseMenu();
  }
  function pauseMenu() {
    modal('<h2>Snack break!</h2><button id="resume" class="gold">Keep playing</button><button id="restart">Start this game again</button><button id="folks">👥 Players</button><button id="arrangeIt">🎮 Move my buttons</button><button id="exit">All games</button>');
    $("folks").hidden = directPlay;
    $("arrangeIt").hidden = !directPlay;
    $("arrangeIt").onclick = () => arrange(pauseMenu);
    $("folks").onclick = () => people(pauseMenu);
    $("resume").onclick = resume;
    $("restart").onclick = () => play(daily ? "daily" : id);
    $("exit").onclick = hub;
  }
  function resume() {
    if (mode !== "paused") return;
    closeModal();
    mode = before;
    phase = "race";
    broadcast();
    Stage.sfx.level();
    const info = daily ? Daily.info : Catalog.get(id);
    for (const p of cast)
      view(
        p.id,
        mode === "intro"
          ? ready.has(p.id)
            ? { l: "show", icon: "✅", title: "Ready!", note: "Waiting for the rest" }
            : { l: "ready", t: token, title: info.icon + " " + info.name, how: info.how }
          : mode === "count"
            ? { l: "show", icon: info.icon, title: "Get ready!", note: info.name }
            : p.want,
      );
    flush(true);
    Stage.run(frame);
  }
  async function getApp() {
    const ask = parent.installer;
    if (ask) {
      parent.installer = null;
      ask.prompt();
      if ((await ask.userChoice).outcome === "accepted") $("hubApp").hidden = true;
      return;
    }
    const apple = /iP(hone|ad|od)|Macintosh/.test(navigator.userAgent);
    modal(
      '<div id="getApp"><img src="/apple-touch-icon.png" alt=""><h2>Get the app</h2><ol>' +
        (apple
          ? "<li>Tap your browser's <b>Share</b> button</li><li>Tap <b>Add to Home Screen</b></li><li>Open <b>Bubble Games</b> from your home screen</li>"
          : "<li>Open your browser's <b>⋮</b> menu</li><li>Tap <b>Add to Home screen</b> or <b>Install app</b></li><li>Open <b>Bubble Games</b> from your home screen</li>") +
        '</ol><p>Full screen, no browser bars. No Share button? Open this page in ' +
        (apple ? "Safari" : "Chrome") +
        ' first.</p><button id="ok" class="gold">Got it!</button></div>',
    );
    $("ok").onclick = closeModal;
  }
  function watch() {
    modal(`<div id="watchVideos">
      <h2>Bubble &amp; Friends</h2>
      <a href="https://www.youtube.com/shorts/3umvllWdhZM" target="_blank" rel="noopener noreferrer">
        <span>One Coin</span><small>Watch the Short on YouTube ↗</small>
      </a>
      <a href="https://www.youtube.com/watch?v=b_cVBfEJuiw" target="_blank" rel="noopener noreferrer">
        <span>Official trailer</span><small>Watch on YouTube ↗</small>
      </a>
      <button id="localTrailer">Play trailer here</button>
      <button id="ok" class="gold">Back to lobby</button>
    </div>`);
    $("localTrailer").onclick = trailer;
    $("ok").onclick = closeModal;
  }
  function trailer() {
    modal('<video id="trailer" src="/trailer.mp4" poster="/cover.png" controls autoplay playsinline></video><div id="trailerRow"><button id="shareTrailer">📤 Share trailer</button><button id="ok" class="gold">Play now</button></div>');
    hush();
    const url = Invite.link(Garage.home() + "?trailer");
    if (navigator.share)
      $("shareTrailer").onclick = () => {
        Invite.shared();
        navigator.share({ title: "Bubble Games", text: "Party games with your phone as the controller. Watch this:", url }).catch(() => {});
      };
    else Garage.copyButton($("shareTrailer"), url);
    $("ok").onclick = closeModal;
    $("modal").addEventListener(
      "close",
      () => {
        $("trailer")?.remove();
        tune(asking);
      },
      { once: true },
    );
  }
  function setup() {
    if (directPlay) {
      // Let the input paint first. A direct game launch creates its own scene.
      const wake = () => requestAnimationFrame(() => {
        if (preview && mode === "hub" && !$("modal").open) {
          animateLobby();
          paintHub();
        }
      });
      document.addEventListener("pointerdown", wake, { passive: true });
      document.addEventListener("click", wake);
      $("modal").addEventListener("close", wake);
    }
    // The quickest way in for somebody alone on a phone, once a day.
    if (directPlay && !Daily.played()) sel = "daily";
    if ($("touchDock")) {
      Pad.mount($("touchDock"), (m) => handle({ ...m, id: "keys" }), 0);
      Pad.hide();
    }
    $("playPick").onclick = () => play(sel);
    if ($("makeQuiz")) $("makeQuiz").onclick = () => Deck.open(() => play("quiz"));
    $("nightPick").onclick = nightMenu;
    applyStreamer();
    $("hubKeys").onclick = () => (directPlay ? top.location.assign("/join#scan") : people(null));
    $("hubCpu").onclick = options;
    $("hubTrailer").onclick = watch;
    // The phone frame has no camera or motion, so AR takes the whole page.
    $("playAr").onclick = () => {
      const p = players.get("keys");
      top.location.assign("/ar?game=" + sel + (p ? `&slot=${p.slot}&look=${p.look.join(".")}` : ""));
    };
    if ($("hubQuests") && typeof Bounty !== "undefined")
      $("hubQuests").onclick = () => Bounty.open((gid) => play(gid));
    $("hubInvite").hidden = !Invite.hosted();
    $("hubInvite").onclick = () => Invite.show();
    if ($("hubDress")) {
      $("hubDress").hidden = false;
      $("hubDress").onclick = () => Wardrobe.open();
    }
    $("toHub").onclick = hub;
    if (directPlay) {
      $("hubJoin").hidden = true;
      $("hubMe").hidden = false;
      $("hubMe").onclick = () => keyboard();
      $("hubApp").hidden = parent.isApp !== false;
      $("hubApp").onclick = getApp;
    }
    addEventListener("keydown", key);
    addEventListener("keyup", key);
    addEventListener("blur", () => {
      keysDown.clear();
      const kb = players.get("keys");
      if (kb) kb.pad = rest();
    });
    $("overlay").addEventListener("contextmenu", (e) => players.get("keys")?.want?.l === "fps" && e.preventDefault());
    for (const type of ["pointermove", "pointerdown", "pointerup"]) $("overlay").addEventListener(type, pointer);
    document.addEventListener("visibilitychange", () => document.hidden && directPlay && pause());
  }
  return {
    add,
    setup,
    hub,
    play,
    startNight,
    kartMenu,
    kartDone,
    handle,
    joined,
    left: left_,
    joinCard,
    trailer,
    pause,
    resume,
    options,
    feedback,
    leader: captain,
    song,
    paintHub,
    count,
    on: () => mode !== "off" && mode !== "kart",
    get night() {
      return night;
    },
    get mode() {
      return mode;
    },
    get opts() {
      return opts;
    },
    get debug() {
      return { G, spec, cast, left, night, setLeft: (n) => (left = n), press, view: (pid) => players.get(pid)?.want };
    },
  };
})();
