// Daily Quests & Share Rewards. Three bite-sized goals each day (one shooting/action,
// one arcade/party, one share mission) that pay bonus fish to unlock hats and karts.
const Bounty = (() => {
  const storageKey = "bubble-bounty-v1";
  const first = Date.UTC(2026, 11, 26);
  const dayNumber = (d = new Date()) =>
    Math.max(1, Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - first) / 864e5) + 1);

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
    try {
      const raw = JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
      if (raw.day === day && Array.isArray(raw.done)) {
        const clean = raw.done.filter((x) => x === "action" || x === "arcade" || x === "share");
        return { day, done: [...new Set(clean)] };
      }
    } catch {}
    return { day, done: [] };
  }

  function save(state) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {}
  }

  function pay(q, day) {
    if (typeof Garage === "undefined") return;
    const name = Garage.wallet().name || "Player";
    Garage.earn(name, "bounty-" + day + "-" + q.id, q.reward, false);
  }

  function check(gameId, score, day = dayNumber()) {
    if (!gameId || !Number.isFinite(score)) return null;
    const list = today(day);
    const q = list.find((item) => item.game === gameId && score >= item.target);
    if (!q) return null;
    const state = load(day);
    if (state.done.includes(q.id)) return null;
    state.done.push(q.id);
    save(state);
    pay(q, day);
    return q;
  }

  function shared(day = dayNumber()) {
    const q = today(day).find((item) => item.id === "share");
    const state = load(day);
    if (state.done.includes(q.id)) return null;
    state.done.push(q.id);
    save(state);
    pay(q, day);
    return q;
  }

  function status(day = dayNumber()) {
    const list = today(day);
    const state = load(day);
    return {
      day,
      doneCount: state.done.length,
      total: list.length,
      items: list.map((q) => ({ ...q, done: state.done.includes(q.id) })),
    };
  }

  function open(onPlay) {
    const st = status();
    const body = Garage.sheet("Daily Quests (" + st.doneCount + "/" + st.total + ")");
    body.classList.add("bountySheet");
    body.innerHTML =
      '<p class="cardNote">Finish quests today to earn bonus fish 🐟 for hats, glasses, outfits and karts. Fresh quests appear every day.</p><div id="bountyList"></div>';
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
  }

  return { dayNumber, today, check, shared, status, open };
})();
if (typeof module !== "undefined") module.exports = Bounty;
