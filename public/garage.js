// Racer profiles are optional. Personal stats never enter the room protocol.
// Only the name, driver, kart style and a random seat key are needed to join.
const Garage = (() => {
  const storageKey = "bubble-kart-garage-v1";
  const dressing = () => typeof Wardrobe !== "undefined" && Wardrobe.open();
  const awardNames = [
    "Ring Leader",
    "Flying Fisher",
    "Claw Champion",
    "Loudest Meow",
    "Drift Cat",
    "Snack Bandit",
    "Air Paws",
    "Tumble Cat",
    "Zoomies Champ",
    "Trail Blazer",
    "Night Light",
    "Safe Paws",
    "Crown Cat",
    "Paw Master",
    "Slipstream Star",
  ];
  const integer = (n, lo, hi) => Number.isSafeInteger(n) && n >= lo && n <= hi;
  const count = (value) => (integer(value, 0, 1e9) ? value : 0);
  const validMode = (mode) =>
    typeof mode === "string" && Object.hasOwn(gameModes, mode);
  const code = () =>
    Array.from(crypto.getRandomValues(new Uint32Array(3))).join("-");
  const driverId = (value) => (Racer.slot(value) ? value : -1);
  // A LAN address or private preview URL should never leak into a shared link.
  const home = () => "https://games.bubblenapping.top/";
  function cleanResult(r) {
    if (
      !r ||
      typeof r !== "object" ||
      !Racer.identity(r.key) ||
      !validMode(r.mode) ||
      !Racer.slot(r.slot) ||
      !integer(r.track, 0, tracks.length - 1) ||
      !integer(r.level, 0, 2) ||
      !integer(r.cpus, 0, 7) ||
      !integer(r.rank, 1, 8) ||
      !integer(r.field, r.rank, 8) ||
      !integer(r.food, 0, 5000) ||
      !integer(r.laps, 1, 5) ||
      ![30, 60, 90].includes(r.seconds) ||
      !integer(r.ms, 1, 3600000)
    )
      return null;
    if (
      r.mode === "crown" &&
      (!integer(r.royalMs, 0, r.seconds * 1000) || r.field < 2)
    )
      return null;
    const stat = (k) => (integer(r[k], 0, 5000) ? r[k] : 0);
    return {
      key: r.key,
      kit: Racer.kit(r.kit),
      pranks: r.pranks !== false,
      bops: stat("bops"),
      blocks: stat("blocks"),
      passes: stat("passes"),
      jumps: stat("jumps"),
      drifts: stat("drifts"),
      stolen: stat("stolen"),
      royalMs: r.mode === "crown" ? r.royalMs : 0,
      captures: stat("captures"),
      slot: r.slot,
      mode: r.mode,
      track: r.track,
      level: r.level,
      cpus: r.cpus,
      rank: r.rank,
      field: r.field,
      food: r.food,
      laps: r.laps,
      seconds: r.seconds,
      ms: r.ms,
      mirror: r.mirror === true,
      badge: awardNames.includes(r.badge) ? r.badge : "",
      cup: r.mode === "cup" && r.cup === true,
      points: integer(r.points, 0, 36) ? r.points : 0,
      won: r.won === true,
    };
  }
  // The wallet is derived from earned food, medals and kit prices.
  // A duplicate result or repeat selection can never spend or earn twice.
  const missions = [
    ["start", "Finish your first race", 5, () => true],
    [
      "win",
      "Win against a rival",
      10,
      (r) => r.won && (r.field > 1 || r.mode === "chase"),
    ],
    ["bops", "Land two bops in a race", 8, (r) => r.bops >= 2],
    ["deflect", "Block a paw swipe", 8, (r) => r.blocks > 0],
    ["drifts", "Drift boost three times in one race", 10, (r) => r.drifts >= 3],
    ["royal", "Hold the crown for ten seconds", 12, (r) => r.royalMs >= 10000],
    ["tow", "Catch two slipstreams in one race", 10, (r) => r.passes >= 2],
    ["pace", "Beat Bubble’s ghost", 15, (r) => r.mode === "chase" && r.won],
    [
      "cup",
      "Win a multiplayer cup",
      20,
      (r) => r.cup && r.field > 1 && r.rank === 1,
    ],
    [
      "passport",
      "Finish all nine tracks",
      25,
      (r, p) => p.stamps.length === tracks.length,
    ],
  ];
  // Outfit pieces are stored as short tags, like "hat4".
  const pieces = new Map(
    Racer.rails.flatMap((rail) =>
      Racer.wardrobe[rail].map((it, i) => [rail + i, it]),
    ),
  );
  // Invite gifts belong to the browser, whichever racer is chosen.
  const freePiece = (tag) => {
    const it = pieces.get(tag);
    return it?.cost === 0 && (it.friends ?? 0) <= Invite.friends();
  };
  const balance = (p) =>
    p.food +
    p.bonus -
    p.owned.reduce((total, i) => total + Racer.kits[i].cost, 0) -
    p.closet.reduce((total, tag) => total + pieces.get(tag).cost, 0);
  const day = () => Math.floor(Date.now() / 86400000);
  function cleanProfile(p) {
    if (!p || !Racer.identity(p.id) || !Racer.nickname(p.name)) return null;
    const unique = (list, valid, n) =>
      Array.isArray(list)
        ? Array.from(new Set(list.filter(valid))).slice(-n)
        : [];
    const money = count(p.food) + count(p.bonus);
    let spent = 0;
    const owned = [
      0,
      ...unique(
        p.owned,
        (i) => i > 0 && Racer.kit(i) === i,
        Racer.kits.length,
      ).filter((i) => {
        if (spent + Racer.kits[i].cost > money) return false;
        spent += Racer.kits[i].cost;
        return true;
      }),
    ];
    const closet = unique(
      p.closet,
      (tag) => pieces.get(tag)?.cost > 0,
      pieces.size,
    ).filter((tag) => {
      if (spent + pieces.get(tag).cost > money) return false;
      spent += pieces.get(tag).cost;
      return true;
    });
    return {
      id: p.id,
      owned,
      closet,
      look: Racer.look(p.look).map((n, i) => {
        const tag = Racer.rails[i] + n;
        return freePiece(tag) || closet.includes(tag) ? n : 0;
      }),
      played: count(p.played),
      firsts: count(p.firsts),
      kit: owned.includes(p.kit) ? p.kit : 0,
      bonus: count(p.bonus),
      daily: count(p.daily),
      medals: unique(
        p.medals,
        (key) => missions.some((m) => m[0] === key),
        missions.length,
      ),
      name: Racer.nickname(p.name),
      selection: driverId(p.selection),
      races: count(p.races),
      wins: count(p.wins),
      food: count(p.food),
      cups: count(p.cups),
      stamps: unique(
        p.stamps,
        (n) => integer(n, 0, tracks.length - 1),
        tracks.length,
      ),
      badges: unique(
        p.badges,
        (s) => awardNames.includes(s),
        awardNames.length,
      ),
      recent: unique(p.recent, Racer.identity, 24),
      last: cleanResult(p.last),
    };
  }
  let memory = { profiles: [], selected: "" },
    active = "",
    last = null,
    asGuest = false,
    localOK = true;
  let guest = cleanProfile({ id: "guest-kart", name: "Guest" }),
    reward = null;
  function load() {
    let raw;
    try {
      raw = localStorage.getItem(storageKey);
    } catch {
      localOK = false;
      return memory;
    }
    // A damaged save is ignored. It does not mean saving is switched off.
    try {
      const data = JSON.parse(raw || "{}");
      if (Array.isArray(data?.profiles))
        memory = {
          profiles: data.profiles.slice(0, 8).map(cleanProfile).filter(Boolean),
          selected: Racer.identity(data.selected) ? data.selected : "",
        };
    } catch {}
    return memory;
  }
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(memory));
      return true;
    } catch {
      localOK = false;
      return false;
    }
  }
  function preferred() {
    const data = load();
    if (asGuest) return null;
    return data.profiles.find((p) => p.id === (active || data.selected));
  }
  function selectProfile(name, selection, remember) {
    const data = load();
    active = "";
    asGuest = !remember;
    if (!remember) {
      guest.name = Racer.nickname(name) || "Guest";
      guest.selection = driverId(selection);
      return true;
    }
    const safe = Racer.nickname(name);
    let p = data.profiles.find((p) => Racer.key(p.name) === Racer.key(safe));
    if (!p) {
      if (!safe || data.profiles.length >= 8) return false;
      const adopt =
        (own() || Racer.key(guest.name) === Racer.key(safe)) &&
        (guest.races > 0 || guest.played > 0);
      p = cleanProfile({
        ...(adopt ? guest : {}),
        name: safe,
        id: code(),
        selection,
      });
      if (adopt) guest = cleanProfile({ id: "guest-kart", name: "Guest" });
      data.profiles.push(p);
    }
    p.selection = driverId(selection);
    active = data.selected = p.id;
    return save();
  }
  // On your own phone a name is kept unless you untick it.
  const own = () => typeof directPlay !== "undefined" && directPlay;
  function bindSave(form) {
    const checkbox = form.querySelector("[name=remember]");
    const profile = preferred();
    const name = form.querySelector("input:not([type=checkbox])");
    checkbox.checked =
      own() || (!!profile && Racer.key(name.value) === Racer.key(profile.name));
    checkbox.closest("label").hidden = !localOK;
    checkbox.setCustomValidity("");
    if (name.dataset.garageBound) return;
    name.dataset.garageBound = "true";
    name.addEventListener("input", () => {
      checkbox.setCustomValidity("");
      if (
        checkbox.checked &&
        !own() &&
        Racer.key(name.value) !== Racer.key(preferred()?.name)
      )
        checkbox.checked = false;
    });
  }
  function allowSave(form, name) {
    const input = form.querySelector("[name=remember]");
    if (
      input?.checked &&
      load().profiles.length >= 8 &&
      !memory.profiles.some((p) => Racer.key(name) === Racer.key(p.name))
    ) {
      input.setCustomValidity(
        "Garage full. Remove a profile or race as a guest.",
      );
      input.reportValidity();
      input.onchange = () => input.setCustomValidity("");
      return false;
    }
    return true;
  }
  function record(raw, name) {
    const r = cleanResult(raw);
    if (!r) return false;
    last = { name: Racer.nickname(name), result: r };
    const p =
      load().profiles.find(
        (q) => q.id === active && Racer.key(name) === Racer.key(q.name),
      ) || guest;
    if (p.recent.includes(r.key)) return true;
    if (p === guest) guest.name = last.name || "Guest";
    p.recent.push(r.key);
    p.recent = p.recent.slice(-24);
    p.races++;
    p.food += r.food;
    if (r.won && (r.field > 1 || r.mode === "chase")) p.wins++;
    if (r.cup && r.rank === 1 && r.field > 1) p.cups++;
    if (!p.stamps.includes(r.track)) p.stamps.push(r.track);
    if (r.badge && !p.badges.includes(r.badge)) p.badges.push(r.badge);
    p.last = r;
    const before = p.bonus;
    const cleared = [];
    for (const [key, title, amount, met] of missions) {
      if (!p.medals.includes(key) && met(r, p)) {
        p.medals.push(key);
        p.bonus += amount;
        cleared.push(title);
      }
    }
    if (
      p.daily !== day() &&
      r.track === dailyTrack() &&
      !r.mirror &&
      r.mode === "chase"
    ) {
      p.daily = day();
      p.bonus += 10;
      cleared.push("Daily lap");
    }
    reward = {
      key: r.key,
      amount: r.food + p.bonus - before,
      bonus: p.bonus - before,
      cleared,
    };
    if (p !== guest) save();
    return true;
  }
  function equipment(name, remember = true) {
    const p =
      remember &&
      load().profiles.find((q) => Racer.key(q.name) === Racer.key(name));
    return p ? p.kit : guest.kit;
  }
  function wallet() {
    const profile = preferred() || guest;
    return {
      balance: balance(profile),
      kit: profile.kit,
      owned: profile.owned.slice(),
      closet: profile.closet.slice(),
      look: profile.look.slice(),
      selection: profile.selection,
      name: profile.name,
      saved: profile !== guest,
      medals: profile.medals.slice(),
      daily: profile.daily === day(),
    };
  }
  function equip(i, allowPurchase = false) {
    const p = preferred() || guest;
    if (i !== Racer.kit(i)) return false;
    if (!p.owned.includes(i)) {
      if (!allowPurchase || balance(p) < Racer.kits[i].cost) return false;
      p.owned.push(i);
    }
    p.kit = i;
    if (p !== guest && !save()) return false;
    Garage.onEquip?.(p.name, p.kit);
    return true;
  }
  // Party games pay a few treats for every finish. A repeated result from the
  // TV carries the same key and is only counted once.
  function earn(name, key, amount, first = false) {
    if (!Racer.identity(key) || !integer(amount, 0, 60)) return false;
    const p =
      load().profiles.find(
        (q) => q.id === active && Racer.key(name) === Racer.key(q.name),
      ) || guest;
    if (p.recent.includes(key)) return false;
    if (p === guest) guest.name = Racer.nickname(name) || "Guest";
    p.recent = [...p.recent, key].slice(-24);
    p.bonus += amount;
    p.played++;
    if (first) p.firsts++;
    if (p !== guest) save();
    return true;
  }
  function outfit(name, remember = true) {
    const p =
      remember &&
      load().profiles.find((q) => Racer.key(q.name) === Racer.key(name));
    return (p || guest).look.slice();
  }
  function wearPiece(rail, i, allowPurchase = false) {
    const p = preferred() || guest;
    const at = Racer.rails.indexOf(rail),
      tag = rail + i;
    if (at < 0 || !Number.isInteger(i) || !pieces.has(tag)) return false;
    if (!freePiece(tag) && !p.closet.includes(tag)) {
      const it = pieces.get(tag);
      if (!allowPurchase || it.friends || balance(p) < it.cost) return false;
      p.closet.push(tag);
    }
    p.look[at] = i;
    if (p !== guest && !save()) return false;
    Garage.onLook?.(p.name, p.look.slice());
    return true;
  }
  function rewardText() {
    return reward
      ? "🐟 +" +
          reward.amount +
          (reward.bonus ? " incl. " + reward.bonus + " bonus" : "")
      : "Finished";
  }
  // No host, player identity, nickname, room or controller path in this URL.
  function challenge(r) {
    const url = home();
    if (!url || !r || r.mode === "cup") return url;
    if (r.mode === "chase")
      return (
        url + "?challenge=b." + r.track + ".1.0.1." + +r.mirror + "." + r.ms
      );
    return (
      url +
      "?challenge=" +
      [
        r.mode === "crown" ? "c" : r.mode === "dash" ? "d" : "r",
        r.track,
        isTimed(r.mode) ? r.seconds : r.laps,
        r.cpus,
        r.level,
        +r.mirror,
        r.mode === "crown" ? r.royalMs : r.mode === "dash" ? r.food : r.ms,
        ...(r.pranks === false && r.mode !== "crown" ? [0] : []),
      ].join(".")
    );
  }
  function fromURL(search) {
    const data = new URLSearchParams(search).get("challenge");
    if (
      !data ||
      !/^[rdbc]\.\d\.\d{1,2}\.\d\.[012]\.[01]\.\d{1,7}(?:\.0)?$/.test(data)
    )
      return null;
    const [tag, t, n, c, l, m, v, safe] = data.split(".");
    const dash = tag === "d",
      royal = tag === "c";
    if ((tag === "b" || royal) && safe) return null;
    if (tag === "b" && (n !== "1" || c !== "0" || l !== "1")) return null;
    if (
      !tracks[+t] ||
      !integer(+c, 0, 7) ||
      !(dash || royal ? [30, 60, 90].includes(+n) : integer(+n, 1, 5)) ||
      !integer(
        +v,
        dash || royal ? 0 : 1,
        royal ? +n * 1000 : dash ? 5000 : 3600000,
      )
    )
      return null;
    return {
      mode: tag === "b" ? "chase" : royal ? "crown" : dash ? "dash" : "race",
      ...(safe ? { pranks: false } : {}),
      track: +t,
      length: +n,
      cpu: +c,
      difficulty: +l,
      mirror: m === "1",
      target: +v,
    };
  }
  function copyButton(btn, url) {
    if (!url) {
      btn.hidden = true;
      return;
    }
    const label = btn.textContent;
    let reset = 0;
    btn.onclick = async () => {
      Invite.shared();
      const bonus = typeof Bounty !== "undefined" && Bounty.shared();
      try {
        await navigator.clipboard.writeText(url);
        btn.textContent = bonus ? "Copied! +" + bonus.reward + " 🐟" : "Copied!";
        clearTimeout(reset);
        reset = setTimeout(() => {
          btn.textContent = label;
        }, 1750);
      } catch {
        const link = document.createElement("input");
        link.readOnly = true;
        link.value = url;
        btn.replaceWith(link);
        link.focus();
        link.select();
      }
    };
  }
  function dialog(title) {
    let d = $("garage");
    if (!d) {
      d = document.createElement("dialog");
      d.id = "garage";
      document.body.append(d);
    }
    d.innerHTML =
      '<header><img src="/favicon.svg" alt=""><h2></h2><button aria-label="Close">×</button></header><section></section>';
    d.querySelector("h2").textContent = title;
    d.querySelector("button").onclick = () => d.close();
    if (!d.open) d.showModal();
    d.scrollTop = 0;
    return d.querySelector("section");
  }
  function show() {
    const body = dialog("My garage");
    const p = preferred();
    body.innerHTML =
      '<div id="savedDrivers"></div><button id="seeKarts"></button><button id="seeClothes">Dress up your character</button><div id="cabinet"></div><form id="profileForm"><input aria-label="Racer nickname" maxlength="12" placeholder="Your nickname" required autocomplete="nickname"><label class="choose">Favourite driver<select></select></label><button class="gold">Create profile</button></form><p id="localNote"></p><div class="garageActions"><button id="guest">Race as guest</button><button id="copyHome">Copy game link</button></div><button id="localPrivacy">Privacy &amp; room safety</button>';
    const form = $("profileForm");
    const current = wallet();
    $("seeKarts").innerHTML =
      '<img alt="" src="/kart' +
      current.kit +
      '.webp"><span>Kart shop<small>' +
      Racer.kits[current.kit].name +
      "</small></span><strong>🐟 " +
      current.balance +
      " ›</strong>";
    $("seeKarts").onclick = () => showStore();
    $("seeClothes").onclick = dressing;
    if (!p && guest.races) form.querySelector("input").value = guest.name;
    $("localNote").textContent = localOK
      ? "Saved in this browser only. Choose a nickname you’re happy to show on the TV."
      : "Storage unavailable. You can still race as a guest.";
    for (const racer of memory.profiles) {
      const btn = document.createElement("button");
      btn.textContent =
        (faces[racer.last?.slot ?? racer.selection] || "🏁") + " " + racer.name;
      btn.setAttribute("aria-pressed", String(racer.id === p?.id));
      btn.onclick = () => {
        asGuest = false;
        active = memory.selected = racer.id;
        save();
        show();
        sync();
      };
      $("savedDrivers").append(btn);
    }
    function sync() {
      const current = preferred();
      const name = $("name");
      if (name) {
        name.value = current?.name || "";
        $("character").value = String(current?.selection ?? -1);
        $("character").onchange();
        bindSave(name.form);
      }
      if ($("garageButton"))
        $("garageButton").title = current?.name || "My garage";
    }
    const panel = $("cabinet");
    if (p) {
      panel.innerHTML =
        '<div class="garageStats"></div><div id="passport"></div><p id="medals"></p><button id="lastCard" class="gold">View race card</button><div class="garageActions"><button id="newProfile">New racer</button><button id="forget">Delete profile</button></div>';
      for (const [v, t] of [
        [p.races, "Races"],
        [p.wins, "Wins"],
        [p.cups, "Cups"],
        [p.food, "Treats"],
      ]) {
        const tile = document.createElement("div");
        const b = document.createElement("b");
        b.textContent = v;
        tile.append(b, t);
        panel.firstChild.append(tile);
      }
      tracks.forEach(([name], i) => {
        const tile = document.createElement("img");
        tile.src = "/track" + i + ".webp";
        tile.className = p.stamps.includes(i) ? "earned" : "";
        tile.alt = tile.title =
          name + (tile.className ? " • Raced" : " • Finish to unlock");
        $("passport").append(tile);
      });
      $("medals").textContent =
        p.stamps.length +
        "/" +
        tracks.length +
        " tracks   ·   " +
        (p.badges.length
          ? p.badges.join("  ·  ")
          : "Finish a race to earn a badge");
      $("lastCard").hidden = !p.last;
      $("lastCard").onclick = () =>
        showCard({ name: p.name, result: p.last }, true);
      $("newProfile").hidden = memory.profiles.length >= 8;
      $("newProfile").onclick = () => {
        active = "";
        asGuest = true;
        show();
        $("profileForm").querySelector("input").focus();
      };
      $("forget").onclick = () => {
        panel.replaceChildren();
        const title = document.createElement("p");
        title.textContent =
          "Remove " + p.name + " and all their stats from this browser?";
        const cancel = document.createElement("button");
        cancel.textContent = "Keep profile";
        cancel.onclick = show;
        const remove = document.createElement("button");
        remove.textContent = "Delete for good";
        remove.className = "deleteProfile";
        remove.onclick = () => {
          load();
          memory.profiles = memory.profiles.filter((q) => q.id !== p.id);
          active = memory.selected = "";
          last = null;
          asGuest = true;
          save();
          sync();
          show();
        };
        panel.append(title, cancel, remove);
      };
    }
    form.hidden = !!p || !localOK || memory.profiles.length >= 8;
    form.querySelector("select").add(new Option("Auto pick", "-1"));
    characters.forEach((name, i) =>
      form.querySelector("select").add(new Option(faces[i] + "  " + name, i)),
    );
    form.onsubmit = (e) => {
      e.preventDefault();
      const name = form.querySelector("input"),
        nick = Racer.nickname(name.value);
      if (
        !nick ||
        memory.profiles.some((p) => Racer.key(p.name) === Racer.key(nick))
      ) {
        name.setCustomValidity(
          nick ? "That racer is already saved." : "Enter a nickname.",
        );
        name.reportValidity();
        name.oninput = () => name.setCustomValidity("");
        return;
      }
      selectProfile(nick, Number(form.querySelector("select").value), true);
      sync();
      show();
    };
    $("guest").onclick = () => {
      active = memory.selected = "";
      asGuest = true;
      save();
      sync();
      $("garage").close();
    };
    copyButton($("copyHome"), Invite.link(home()));
    $("localPrivacy").onclick = () => {
      dialog("Playing together").innerHTML =
        '<p>Your profile and scores stay in this browser. The TV only gets your nickname, look and controls.</p><p>Links you share carry a random number, so we can count friends who play. Visits are counted without cookies or names.</p><p>Anyone with the room code can join, so lock the room once everyone is in.</p><button id="backGarage">Back to garage</button>';
      $("backGarage").onclick = show;
    };
  }
  function showStore(selected, tab = "karts", message = "") {
    const body = dialog("Kart shop");
    const w = wallet();
    let index = selected ?? w.kit;
    body.id = "kartShowroom";
    body.innerHTML =
      '<div id="shopTop"><button id="kartTab">Karts</button><button id="goalsTab">Challenges</button><b id="wallet"></b></div><div id="kartList"></div><div id="shopOrder"><div><b></b><small></small></div><button id="buy" class="gold"></button></div><p id="receipt" role="status"></p><button id="shopBack">My garage</button>';
    $("wallet").textContent = "🐟 " + w.balance;
    $("wallet").title = w.balance + " treats to spend";
    $("kartTab").setAttribute("aria-pressed", String(tab === "karts"));
    $("goalsTab").setAttribute("aria-pressed", String(tab !== "karts"));
    $("kartTab").onclick = () => showStore(index);
    $("goalsTab").onclick = () => showStore(index, "goals");
    $("shopBack").onclick = show;
    const list = $("kartList");
    const note =
      (w.saved ? w.name : "Guest • this session") +
      "   ·   All karts have the same speed.";
    $("receipt").textContent = message || note;
    if (tab === "goals") {
      $("shopOrder").hidden = true;
      list.className = "missions";
      $("receipt").textContent =
        "Complete a challenge for bonus treats. The daily lap resets at midnight UTC.";
      for (const [key, title, cost] of [
        [
          "today",
          "Daily • Finish Beat Bubble on " + tracks[dailyTrack()][0],
          10,
        ],
        ...missions,
      ]) {
        const row = document.createElement("div");
        const done = key === "today" ? w.daily : w.medals.includes(key);
        row.className = done ? "cleared" : "";
        const score = document.createElement("b");
        score.textContent = done ? "✓ Done" : "+" + cost + " 🐟";
        row.append(title, score);
        list.append(row);
      }
      return;
    }
    function choose(i) {
      index = i;
      for (const [j, btn] of [...list.children].entries())
        btn.setAttribute("aria-pressed", String(i === j));
      const kit = Racer.kits[i];
      const owned = w.owned.includes(i),
        short = kit.cost - w.balance;
      $("shopOrder").querySelector("b").textContent = kit.name;
      $("shopOrder").querySelector("small").textContent = kit.desc;
      $("receipt").textContent = note;
      const button = $("buy");
      button.textContent =
        i === w.kit
          ? "Equipped"
          : owned
            ? "Equip"
            : short > 0
              ? "Need " + short + " 🐟"
              : "Buy for " + kit.cost + " 🐟";
      button.disabled = i === w.kit || (!owned && short > 0);
      button.onclick = () => {
        if (!equip(i, true)) {
          showStore(
            i,
            "karts",
            "Couldn’t save. Check your treats or browser storage.",
          );
          return;
        }
        if (typeof tone === "function") {
          tone(760, 0.18, 980);
          setTimeout(() => tone(980, 0.25, 1470), 115);
        }
        showStore(i, "karts", kit.name + " equipped for " + w.name + "!");
      };
    }
    Racer.kits.forEach((k, i) => {
      const button = document.createElement("button");
      button.innerHTML =
        '<img alt="" src="/kart' +
        i +
        '.webp"><span>' +
        k.name +
        "</span><small></small>";
      button.querySelector("small").textContent =
        i === w.kit
          ? "✓ Equipped"
          : w.owned.includes(i)
            ? "Owned"
            : k.cost + " 🐟";
      button.onclick = () => choose(i);
      list.append(button);
    });
    choose(index);
    if (message) $("receipt").textContent = message;
  }
  async function picture(name, r) {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const g = canvas.getContext("2d");
    const art = new Image();
    art.src = r ? "/track" + r.track + ".webp" : "/bubble.webp";
    await Promise.all([
      art.decode().catch(() => {}),
      document.fonts.load("50px Title"),
      document.fonts.load("30px Body"),
    ]);
    const navy = "#10204a",
      gold = "#ffdc24",
      white = "#fffefa";
    g.fillStyle = navy;
    g.fillRect(0, 0, 1200, 630);
    if (art.naturalWidth) {
      const ratio = Math.max(1200 / art.naturalWidth, 630 / art.naturalHeight);
      const w = art.naturalWidth * ratio,
        h = art.naturalHeight * ratio;
      g.drawImage(art, (1200 - w) * (r ? 0.5 : 0.79), (630 - h) * 0.5, w, h);
    }
    const shade = g.createLinearGradient(70, 0, 1040, 100);
    shade.addColorStop(0, "#071739ed");
    shade.addColorStop(0.47, "#0a2256c2");
    shade.addColorStop(1, "#07153400");
    g.fillStyle = shade;
    g.fillRect(0, 0, 1200, 630);
    const path = (fill, ...points) => {
      g.fillStyle = fill;
      g.beginPath();
      for (const [x, y] of points) g.lineTo(x, y);
      g.closePath();
      g.fill();
    };
    const label = (
      txt,
      x,
      y,
      size,
      fill = white,
      limit = 1150,
      font = "Title",
      outline = 0,
    ) => {
      g.fillStyle = fill;
      g.font = size + "px " + font;
      g.textAlign = "left";
      g.textBaseline = "alphabetic";
      if (outline) {
        g.lineJoin = "round";
        g.strokeStyle = "#0d1d47";
        g.lineWidth = outline;
        g.strokeText(txt, x, y + outline * 0.36, limit);
        g.strokeText(txt, x, y, limit);
      }
      g.fillText(txt, x, y, limit);
    };
    function brand(x, y, size) {
      g.save();
      g.translate(x, y);
      g.rotate(-0.072);
      g.transform(1, 0, -0.11, 1, 0, 0);
      label("BUBBLE", 0, 0, size, white, 730, "Title", size * 0.11);
      label(
        "KART",
        0,
        size * 1.03,
        size * 1.42,
        gold,
        730,
        "Title",
        size * 0.115,
      );
      g.restore();
    }
    if (r) {
      brand(77, 113, 71);
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 10; i++)
          if ((i + j) % 2 === 0) {
            g.fillStyle = "#ffffff29";
            g.fillRect(1010 + j * 16 + i * 24, 0 + j * 24, 24, 24);
          }
      const event = r.cup ? "BUBBLE CUP" : tracks[r.track][0].toUpperCase();
      path(gold, [49, 235], [627, 235], [607, 293], [29, 293]);
      label(event, 72, 278, 41, navy, 517);
      const title =
        r.mode === "crown"
          ? (r.royalMs / 1000).toFixed(3) + "s"
          : r.mode === "chase"
            ? (r.ms / 1000).toFixed(3) + "s"
            : r.cup
              ? r.points + " PTS"
              : r.mode === "dash"
                ? r.food + " TREATS"
                : (r.ms / 1000).toFixed(2) + "s";
      label(title, 59, 435, 165, white, 644, "Title", 16);
      const detail = r.cup
        ? "CUP FINAL"
        : r.mode === "crown"
          ? r.seconds + " SECOND CROWN CHASE"
          : r.mode === "dash"
            ? r.seconds + " SECOND DINNER DASH"
            : r.laps +
              (r.laps === 1 ? " LAP" : " LAPS") +
              "  •  " +
              gameModes[r.mode].name.toUpperCase();
      label(
        detail + (r.mirror ? "  •  MIRROR" : ""),
        66,
        499,
        38,
        "#bdeeff",
        695,
      );
      g.save();
      g.translate(938, 293);
      g.rotate(0.098);
      g.drawImage(bubbleFaces[r.rank === 1 ? 1 : 0], -195, -196, 390, 390);
      path("#101f4d", [-220, 77], [213, 77], [188, 165], [-248, 165]);
      path("#ff4a44", [-213, 84], [203, 84], [182, 157], [-238, 157]);
      const position =
        r.mode === "chase"
          ? r.won
            ? "BEAT BUBBLE"
            : "BUBBLE WON"
          : r.field === 1
            ? "SOLO RUN"
            : "#" + r.rank + " OF " + r.field;
      g.textAlign = "center";
      g.fillStyle = white;
      g.font = "64px Title";
      g.fillText(position, -14, 144, 389);
      g.restore();
    } else {
      brand(73, 260, 146);
      label(
        "YOUR PHONE IS THE CONTROLLER",
        67,
        503,
        36,
        white,
        610,
        "Title",
        6,
      );
    }
    path(navy, [0, 546], [1200, 546], [1200, 630], [0, 630]);
    path(gold, [0, 546], [1200, 546], [1200, 553], [0, 553]);
    const suffix = r?.badge ? "   •   " + r.badge : "";
    label(
      r ? name + suffix : "1 to 8 drivers  •  9 tracks  •  5 modes",
      63,
      605,
      34,
      white,
      672,
    );
    label(
      new URL(home()).host,
      791,
      606,
      35,
      gold,
      357,
    );
    return canvas;
  }
  async function showCard(entry = last, back = false) {
    if (!entry?.result) return;
    const body = dialog("Your race card");
    body.innerHTML =
      '<div id="cardArt">Finishing the photo…</div><p class="cardNote">Only your nickname and race result go on the card.</p>' +
      shareButtons +
      '<button id="cardShop">Kart shop</button><button id="backGarage">Back to garage</button>';
    $("cardShop").onclick = () => showStore();
    if (reward?.key === entry.result.key) {
      $("cardShop").textContent = rewardText() + "  ·  Kart shop";
      if (reward.cleared.length)
        body.querySelector(".cardNote").textContent =
          "Challenge complete! " + reward.cleared.join(" · ");
    }
    $("backGarage").hidden = !back;
    $("backGarage").onclick = show;
    const r = entry.result;
    const url = Invite.link(challenge(r));
    copyButton($("challengeLink"), url);
    const canvas = await picture(entry.name, r);
    if (!body.isConnected) return;
    $("cardArt").replaceChildren(canvas);
    canvas.setAttribute(
      "aria-label",
      entry.name +
        " on " +
        tracks[r.track][0] +
        ", place " +
        r.rank +
        " with " +
        r.food +
        " treats.",
    );
    bindShare(body, canvas, "bubble-kart.png", {
      title: "Bubble Kart",
      text:
        "I raced in Bubble Kart! " +
        (r.mode === "cup" ? "Take on the Cup." : "Can you beat my score?") +
        (url ? " " + url : ""),
    }, url || home());
  }
  const shareButtons =
    '<div class="garageActions"><button id="shareCard" class="gold" disabled>💬 Send to friends</button><button id="instaCard" disabled>📸 Share on Instagram</button><button id="saveCard" disabled>⬇️ Save image</button></div><button id="challengeLink">🔗 Copy link</button>';
  function bindShare(body, canvas, name, words, url) {
    canvas.toBlob((blob) => {
      if (!body.isConnected || !blob) return;
      const file = new File([blob], name, { type: "image/png" });
      const [share, insta, save] = ["#shareCard", "#instaCard", "#saveCard"].map((q) => body.querySelector(q));
      const say = (text) => (body.querySelector(".cardNote").textContent = text);
      const alone = { files: [file] };
      const native = !!navigator.share && !!navigator.canShare?.(alone);
      const send = async (data) => {
        try {
          await navigator.share(data);
        } catch (e) {
          if (e.name !== "AbortError") say("That didn't open. Save the image instead.");
        }
      };
      const download = () => {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(file);
        link.download = file.name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      };
      save.onclick = () => {
        // On an iPhone, only the share sheet can put a picture in Photos.
        if (native && navigator.standalone !== undefined) {
          say("Tap Save Image to keep it in your photos.");
          send(alone);
        } else download();
      };
      // A website cannot post to Instagram itself. The phone hands the picture
      // over, without any words, because Instagram turns those away.
      insta.onclick = () => {
        Invite.shared();
        const bonus = typeof Bounty !== "undefined" && Bounty.shared();
        const bonusText = bonus ? " 🎉 Daily share bonus: +" + bonus.reward + " 🐟!" : "";
        navigator.clipboard?.writeText(url).catch(() => {});
        if (native) {
          say("Pick Instagram. Your link is copied, so you can add it as a sticker." + bonusText);
          send(alone);
        } else {
          download();
          say("Picture saved and link copied. Add them to your post." + bonusText);
          open("https://www.instagram.com/", "_blank", "noopener");
        }
      };
      share.hidden = !native;
      if (!native) save.className = "gold";
      share.onclick = () => {
        Invite.shared();
        const bonus = typeof Bounty !== "undefined" && Bounty.shared();
        if (bonus) say("🎉 Daily share bonus: +" + bonus.reward + " 🐟!");
        send({ ...words, ...alone });
      };
      share.disabled = insta.disabled = save.disabled = false;
    }, "image/png");
  }
  return {
    code,
    preferred,
    selectProfile,
    bindSave,
    allowSave,
    record,
    show,
    showStore,
    wallet,
    equipment,
    equip,
    earn,
    has: freePiece,
    outfit,
    wearPiece,
    rewardText,
    showCard,
    picture,
    sheet: dialog,
    copyButton,
    bindShare,
    shareButtons,
    fromURL,
    challenge,
    cleanResult,
    home,
  };
})();
