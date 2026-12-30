// Daily Quests, Check-In Gift Streak & Share Rewards.
// Three bite-sized goals each day (one shooting/action, one arcade/party, one share
// mission) plus a Daily Check-In Gift and an All-3-Quests +40 fish Jackpot.
const Bounty = (() => {
  const storageKey = "bubble-bounty-v1";
  const first = Date.UTC(2026, 11, 26);
  const dayNumber = (d = new Date()) =>
    Math.max(1, Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - first) / 864e5) + 1);
  const JACKPOT = 40;
  const giftAmounts = [10, 15, 20, 25, 35];
  const giftFor = (streak) => giftAmounts[Math.min(giftAmounts.length - 1, Math.max(0, streak - 1))];

  const actionPool = [
    { game: "ops", target: 5, reward: 25, text: "Score 5+ in Bubble Ops" },
    { game: "snow", target: 8, reward: 25, text: "Land 8+ hits in Snowball Showdown" },
    { game: "vac", target: 60, reward: 25, text: "Score 60+ in Vacuum Panic" },
    { game: "hoop", target: 8, reward: 25, text: "Score 8+ points in LeBubble Hoops" },
  ];
  const arcadePool = [
    { game: "flap", target: 5, reward: 20, text: "Pass 5+ posts in Flappy Bubble" },
    { game: "roof", target: 12, reward: 20, text: "Collect 12+ fish in Rooftop Dash" },
    { game: "bump", target: 4, reward: 20, text: "Score 4+ in Bubble Bumpers" },
    { game: "paint", target: 30, reward: 20, text: "Cover 30%+ rug in Messy Paws" },
    { game: "stack", target: 6, reward: 20, text: "Stack 6+ presents in Present Stackers" },
    { game: "quiz", target: 300, reward: 20, text: "Score 300+ pts in Brainy Whiskers" },
    { game: "pop", target: 40, reward: 20, text: "Score 40+ in Bubble Pop" },
    { game: "find", target: 3, reward: 20, text: "Spot Bubble 3+ times in Where's Bubble?" },
    { game: "shh", target: 4, reward: 20, text: "Steal 4+ cookies in Shh! Santa's Asleep" },
    { game: "draw", target: 6, reward: 20, text: "Score 6+ in Paw-casso" },
  ];

  function today(day = dayNumber()) {
    const a = actionPool[(day - 1) % actionPool.length];
    const b = arcadePool[(day * 3 + 1) % arcadePool.length];
    return [
      { id: "action", ...a, icon: "🎯" },
      { id: "arcade", ...b, icon: "⚡" },
      { id: "share", game: "", target: 1, reward: 15, icon: "📤", text: "Share a score, video clip or quiz today" },
    ];
  }

  function load(day = dayNumber()) {
    const base = { day, done: [], jackpot: false, giftDay: 0, giftStreak: 0 };
    try {
      const raw = JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
      const giftDay = Number.isInteger(raw.giftDay) && raw.giftDay > 0 ? Math.min(raw.giftDay, 99999) : 0;
      const giftStreak = Number.isInteger(raw.giftStreak) && raw.giftStreak > 0 ? Math.min(raw.giftStreak, 99999) : 0;
      base.giftDay = giftDay;
      base.giftStreak = giftStreak;
      if (raw.day === day && Array.isArray(raw.done)) {
        const clean = raw.done.filter((x) => x === "action" || x === "arcade" || x === "share");
        base.done = [...new Set(clean)];
        base.jackpot = raw.jackpot === true;
      }
    } catch {}
    return base;
  }

  function save(state) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {}
  }

  function pay(key, amount) {
    if (typeof Garage === "undefined") return;
    const name = Garage.wallet().name || "Player";
    Garage.earn(name, key, amount, false);
  }

  function finishQuest(state, q, day) {
    state.done.push(q.id);
    let bonus = 0;
    if (state.done.length >= 3 && !state.jackpot) {
      state.jackpot = true;
      bonus = JACKPOT;
    }
    save(state);
    pay("bounty-" + day + "-" + q.id, q.reward);
    if (bonus) pay("bounty-" + day + "-jackpot", bonus);
    if (typeof Party !== "undefined") Party.paintHub?.();
    return { ...q, jackpot: bonus };
  }

  function check(gameId, score, day = dayNumber()) {
    if (!gameId || !Number.isFinite(score)) return null;
    const list = today(day);
    const q = list.find((item) => item.game === gameId && score >= item.target);
    if (!q) return null;
    const state = load(day);
    if (state.done.includes(q.id)) return null;
    return finishQuest(state, q, day);
  }

  function shared(day = dayNumber()) {
    const q = today(day).find((item) => item.id === "share");
    const state = load(day);
    if (state.done.includes(q.id)) return null;
    return finishQuest(state, q, day);
  }

  function claimGift(day = dayNumber()) {
    const state = load(day);
    if (state.giftDay === day) return null;
    state.giftStreak = state.giftDay === day - 1 ? state.giftStreak + 1 : 1;
    state.giftDay = day;
    const reward = giftFor(state.giftStreak);
    save(state);
    pay("daily-gift-" + day, reward);
    if (typeof Party !== "undefined") Party.paintHub?.();
    return { streak: state.giftStreak, reward };
  }

  function status(day = dayNumber()) {
    const list = today(day);
    const state = load(day);
    const giftClaimed = state.giftDay === day;
    const nextStreak = giftClaimed ? state.giftStreak : state.giftDay === day - 1 ? state.giftStreak + 1 : 1;
    return {
      day,
      doneCount: state.done.length,
      total: list.length,
      jackpot: state.jackpot,
      jackpotReward: JACKPOT,
      giftClaimed,
      giftStreak: state.giftStreak,
      nextStreak,
      nextGift: giftFor(nextStreak),
      hasAlert: !giftClaimed,
      items: list.map((q) => ({ ...q, done: state.done.includes(q.id) })),
    };
  }

  function open(onPlay) {
    function render(note = "") {
      const st = status();
      const body = Garage.sheet("Daily Quests & Rewards (" + st.doneCount + "/" + st.total + ")");
      body.classList.add("bountySheet");
      body.innerHTML =
        '<div class="giftCard' +
        (st.giftClaimed ? " cleared" : "") +
        '"><div><b>🎁 Daily Check-In Gift · Day ' +
        st.nextStreak +
        '</b><small>' +
        (st.giftClaimed
          ? "Claimed today! Come back tomorrow to keep your streak going."
          : "Free bonus fish every day you play (up to +35 🐟/day on a 5-day streak).") +
        '</small></div><button id="claimGift" type="button" class="gold"' +
        (st.giftClaimed ? " disabled" : "") +
        ">" +
        (st.giftClaimed ? "✓ Claimed" : "Claim +" + st.nextGift + " 🐟") +
        '</button></div>' +
        (note ? '<p class="cardNote">' + note + "</p>" : "") +
        '<p class="cardNote">Finish all 3 quests today for a <b>+' +
        st.jackpotReward +
        " 🐟 Bonus Jackpot</b>! Spend fish on hats, outfits, coats and karts.</p>" +
        '<div id="bountyList"></div>' +
        '<div class="garageActions"><button id="bountyShop" type="button" class="gold">🛍️ Open Bubble Shop (🐟 ' +
        Garage.wallet().balance +
        ')</button><button id="bountyInvite" type="button">🎁 Free Squad Drip</button></div>';

      body.querySelector("#claimGift").onclick = () => {
        const res = claimGift();
        if (!res) return;
        if (typeof tone === "function") {
          tone(760, 0.18, 980);
          setTimeout(() => tone(980, 0.25, 1470), 115);
        }
        render("🎉 Day " + res.streak + " check-in claimed: +" + res.reward + " 🐟!");
      };
      body.querySelector("#bountyShop").onclick = () => {
        $("garage")?.close();
        Wardrobe.open();
      };
      const inv = body.querySelector("#bountyInvite");
      inv.hidden = typeof Invite === "undefined" || !Invite.hosted();
      inv.onclick = () => {
        $("garage")?.close();
        Invite.show();
      };

      const listEl = body.querySelector("#bountyList");
      for (const q of st.items) {
        const row = document.createElement("div");
        row.className = "bountyRow" + (q.done ? " cleared" : "");
        const info = document.createElement("span");
        const title = document.createElement("b");
        title.textContent = q.icon + " " + q.text;
        const prize = document.createElement("small");
        prize.textContent = q.done ? "✓ Claimed +" + q.reward + " 🐟" : "Reward: +" + q.reward + " 🐟";
        info.append(title, prize);
        row.append(info);
        if (!q.done && q.game) {
          const go = document.createElement("button");
          go.type = "button";
          go.className = "gold";
          go.textContent = "Play ▶";
          go.onclick = () => {
            $("garage")?.close();
            onPlay?.(q.game);
          };
          row.append(go);
        } else if (!q.done && q.id === "share") {
          const tag = document.createElement("em");
          tag.textContent = "Any share";
          row.append(tag);
        } else {
          const ok = document.createElement("em");
          ok.textContent = "Done!";
          row.append(ok);
        }
        listEl.append(row);
      }
      const chest = document.createElement("div");
      chest.className = "bountyRow" + (st.jackpot ? " cleared" : "");
      chest.innerHTML =
        "<span><b>🏆 All 3 Quests Jackpot</b><small>" +
        (st.jackpot ? "✓ Claimed +" + st.jackpotReward + " 🐟!" : st.doneCount + " of 3 quests done · +" + st.jackpotReward + " 🐟 bonus") +
        "</small></span><em>" +
        (st.jackpot ? "Claimed!" : "+" + st.jackpotReward + " 🐟") +
        "</em>";
      listEl.append(chest);
    }
    render();
  }

  return { dayNumber, today, check, shared, claimGift, status, open };
})();
if (typeof module !== "undefined") module.exports = Bounty;
