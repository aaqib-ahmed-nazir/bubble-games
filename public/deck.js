// Custom quiz decks encoded right inside a shareable URL (?deck=...).
// Zero backend, zero accounts: write inside-joke trivia about your friends or
// family and send one link that drops everyone straight into Brainy Whiskers.
const Deck = (() => {
  const MIN_Q = 3;
  const MAX_Q = 8;
  const MAX_TOKEN = 3200;
  let armed = null;

  const strip = (s, max) =>
    String(s ?? "")
      .replace(/[\u0000-\u001f\u007f]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, max);

  function clean(raw) {
    if (!raw || typeof raw !== "object") return null;
    const t = strip(raw.t ?? raw.title, 40);
    const b = strip(raw.b ?? raw.by, 16);
    const list = Array.isArray(raw.q) ? raw.q : [];
    if (!t || list.length < MIN_Q || list.length > MAX_Q) return null;
    const q = [];
    for (const row of list) {
      if (!Array.isArray(row) || row.length !== 5) return null;
      const ask = strip(row[0], 90);
      const ans = row.slice(1).map((a) => strip(a, 36));
      if (!ask || ans.some((a) => !a)) return null;
      if (new Set(ans.map((a) => a.toLowerCase())).size !== 4) return null;
      q.push([ask, ...ans]);
    }
    return { t, b, q };
  }

  function toBase64Url(bytes) {
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fromBase64Url(str) {
    const pad = str.length % 4 ? "=".repeat(4 - (str.length % 4)) : "";
    const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/") + pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function encode(raw) {
    const d = clean(raw);
    if (!d) return "";
    const bytes = new TextEncoder().encode(JSON.stringify(d));
    const tok = toBase64Url(bytes);
    return tok.length <= MAX_TOKEN ? tok : "";
  }

  function decode(token) {
    if (typeof token !== "string" || !token || token.length > MAX_TOKEN || !/^[A-Za-z0-9_-]+$/.test(token))
      return null;
    try {
      const json = new TextDecoder().decode(fromBase64Url(token));
      return clean(JSON.parse(json));
    } catch {
      return null;
    }
  }

  function read(search) {
    const tok = new URLSearchParams(search).get("deck");
    return tok ? decode(tok) : null;
  }

  function link(raw) {
    const tok = encode(raw);
    if (!tok) return "";
    const hosted = typeof Invite !== "undefined" && Invite.hosted();
    const base = Garage.home() + (hosted ? "s?deck=" : "?deck=") + tok;
    return typeof Invite !== "undefined" ? Invite.link(base) : base;
  }

  function arm(raw) {
    armed = clean(raw);
    return !!armed;
  }

  function take() {
    const cur = armed;
    armed = null;
    return cur;
  }

  const sample = {
    t: "How well do you know the squad?",
    b: "Bubble",
    q: [
      ["Who is always the last one ready to leave?", "Everyone knows who", "The punctual one", "The cat", "The GPS"],
      ["What gets ordered first on game night?", "Pizza", "Plain salad", "Boiled water", "Just napkins"],
      ["Who blames lag every single time they lose?", "The loudest one", "The Wi-Fi router", "The couch", "Nobody ever"],
      ["What is the real prize for winning tonight?", "Eternal bragging rights", "A single crisp", "Doing the dishes", "A firm handshake"],
    ],
  };

  function offer(search, begin) {
    const d = read(search);
    if (!d) return false;
    const tidy = new URL(location.href);
    tidy.searchParams.delete("deck");
    history.replaceState(null, "", tidy.pathname + tidy.search);
    modal('<h2>🧠 <span id="deckTitle"></span></h2><p id="goal"></p><button class="gold" id="accept">Play this quiz</button><button id="cancel">Look around first</button>');
    $("deckTitle").textContent = d.t;
    $("goal").textContent =
      (d.b ? "Made by " + d.b + " · " : "") +
      d.q.length +
      " custom questions. Play solo or put it on the TV.";
    $("accept").onclick = () => {
      closeModal();
      arm(d);
      begin("quiz");
    };
    $("cancel").onclick = closeModal;
    return true;
  }

  function open(onPlay) {
    const body = Garage.sheet("Make your own quiz");
    body.classList.add("deckBuilder");
    body.innerHTML =
      '<p class="cardNote">Write 3 to 8 inside-joke questions about your friends or family, then share one link. Everything lives inside the link itself.</p>' +
      '<div class="deckMeta">' +
      '<input id="deckName" maxlength="40" placeholder="Quiz title (e.g. Family Trivia)" aria-label="Quiz title">' +
      '<input id="deckBy" maxlength="16" placeholder="Your name (optional)" aria-label="Your name">' +
      "</div>" +
      '<div id="deckRows"></div>' +
      '<div class="garageActions"><button id="deckAdd" type="button">+ Add question</button><button id="deckSample" type="button">🎲 Fill sample</button></div>' +
      '<p id="deckErr" class="cardNote" role="status"></p>' +
      '<div class="garageActions"><button id="deckPlay" type="button" class="gold">▶ Play now</button><button id="deckShare" type="button">🔗 Share quiz link</button></div>';

    const savedName = Garage.wallet().saved ? Garage.wallet().name : "";
    if (savedName) body.querySelector("#deckBy").value = savedName;

    const rowsEl = body.querySelector("#deckRows");
    const errEl = body.querySelector("#deckErr");

    function addRow(vals = ["", "", "", "", ""]) {
      if (rowsEl.children.length >= MAX_Q) return;
      const box = document.createElement("div");
      box.className = "deckQ";
      const head = document.createElement("div");
      head.className = "deckQHead";
      const num = document.createElement("strong");
      const del = document.createElement("button");
      del.type = "button";
      del.textContent = "Remove";
      del.onclick = () => {
        if (rowsEl.children.length <= MIN_Q) return;
        box.remove();
        renumber();
      };
      head.append(num, del);
      box.append(head);

      const qIn = document.createElement("input");
      qIn.maxLength = 90;
      qIn.placeholder = "Question";
      qIn.value = vals[0] || "";
      box.append(qIn);

      const grid = document.createElement("div");
      grid.className = "deckAns";
      ["✓ Right answer", "Wrong answer 1", "Wrong answer 2", "Wrong answer 3"].forEach((ph, idx) => {
        const a = document.createElement("input");
        a.maxLength = 36;
        a.placeholder = ph;
        a.value = vals[idx + 1] || "";
        if (!idx) a.className = "rightAns";
        grid.append(a);
      });
      box.append(grid);
      rowsEl.append(box);
      renumber();
    }

    function renumber() {
      const all = [...rowsEl.children];
      all.forEach((box, i) => {
        box.querySelector("strong").textContent = "Question " + (i + 1);
        box.querySelector("button").hidden = all.length <= MIN_Q;
      });
      body.querySelector("#deckAdd").disabled = all.length >= MAX_Q;
    }

    function readForm() {
      const t = body.querySelector("#deckName").value;
      const b = body.querySelector("#deckBy").value;
      const q = [...rowsEl.children].map((box) => [...box.querySelectorAll("input")].map((el) => el.value));
      const d = clean({ t, b, q });
      if (!d) {
        errEl.textContent = "Add a title and fill in every question with 4 different answers.";
        return null;
      }
      if (!encode(d)) {
        errEl.textContent = "That quiz is a little too long for one link. Shorten a few lines.";
        return null;
      }
      errEl.textContent = "";
      return d;
    }

    for (let i = 0; i < MIN_Q; i++) addRow();
    body.querySelector("#deckAdd").onclick = () => addRow();
    body.querySelector("#deckSample").onclick = () => {
      body.querySelector("#deckName").value = sample.t;
      if (!body.querySelector("#deckBy").value) body.querySelector("#deckBy").value = sample.b;
      rowsEl.replaceChildren();
      for (const row of sample.q) addRow(row);
      errEl.textContent = "Sample loaded. Tweak it or hit Play now!";
    };
    body.querySelector("#deckPlay").onclick = () => {
      const d = readForm();
      if (!d) return;
      $("garage")?.close();
      arm(d);
      onPlay?.();
    };
    body.querySelector("#deckShare").onclick = async () => {
      const d = readForm();
      if (!d) return;
      const url = link(d);
      if (typeof Invite !== "undefined") Invite.shared();
      const bonus = typeof Bounty !== "undefined" && Bounty.shared();
      const bonusText = bonus ? " 🎉 Daily share bonus: +" + bonus.reward + " 🐟!" : "";
      if (navigator.share) {
        try {
          await navigator.share({
            title: d.t + " | Bubble Games",
            text: "I made a custom quiz for you on Bubble Games: " + d.t,
            url,
          });
          errEl.textContent = "Shared! Anyone who opens your link plays your quiz." + bonusText;
          return;
        } catch (e) {
          if (e.name === "AbortError") return;
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        errEl.textContent = "Quiz link copied! Send it to your group chat." + bonusText;
      } catch {
        errEl.textContent = url;
      }
    };
  }

  return { clean, encode, decode, read, link, arm, take, offer, open };
})();
if (typeof module !== "undefined") module.exports = Deck;
