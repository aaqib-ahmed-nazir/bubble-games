// Bragging rights: a picture of the W (or the L) for the group chat, and a
// link that drops a friend straight into the same game with a score to beat.
const Brag = (() => {
  let dare = null;
  // The link holds a game and a score. No name, no room, nothing about anybody.
  const link = (id, score) => Garage.home() + "?dare=" + id + "." + Math.max(0, Math.min(99999, Math.floor(score) || 0));
  const won = (r) => r.rank === 1;
  function lines(r) {
    if (r.daily) return [r.daily.title, r.note.toUpperCase()];
    if (r.drip) return ["The squad came through.", "NEW DRIP"];
    if (r.champ) return ["While you were out partying,", "I WON THE NIGHT"];
    if (won(r)) return ["In this town, everyone's out partying.", "I GOT THE W"];
    if (r.rank <= 3) return ["In this town, everyone's out partying.", "SO CLOSE. LOCKED IN."];
    return ["Minus one thousand aura.", "TOOK THE L"];
  }
  function picture(name, r) {
    const W = 1080,
      H = 1350,
      c = document.createElement("canvas"),
      g = c.getContext("2d"),
      info = Catalog.get(r.id);
    c.width = W;
    c.height = H;
    const sky = g.createLinearGradient(0, 0, 0, H);
    const tones = r.champ || r.drip ? ["#1b1050", "#a44bd8"] : r.rank <= 3 ? [info.color, "#ffd23d"] : ["#27355f", "#7f93c9"];
    sky.addColorStop(0, tones[0]);
    sky.addColorStop(1, tones[1]);
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#ffffff1f";
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      g.beginPath();
      g.moveTo(W / 2, 700);
      g.arc(W / 2, 700, 1300, a, a + Math.PI / 12);
      g.fill();
    }
    const say = (text, y, size, color = "#fff", wide = W - 110) => {
      g.font = size + "px Title";
      size = Math.min(size, (size * wide) / g.measureText(text).width);
      g.font = size + "px Title";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineJoin = "round";
      g.lineWidth = size * 0.2;
      g.strokeStyle = "#14204a";
      g.strokeText(text, W / 2, y + size * 0.05);
      g.strokeText(text, W / 2, y);
      g.fillStyle = color;
      g.fillText(text, W / 2, y);
    };
    const [top, big] = lines(r);
    g.fillStyle = "#0002";
    g.beginPath();
    g.ellipse(W / 2, 968, 250, 44, 0, 0, 7);
    g.fill();
    g.drawImage(Critter.photo(r.slot, r.look, { size: 860, body: true, yaw: 0.2, pose: r.rank <= 3 ? "cheer" : "flop" }), (W - 860) / 2, 170, 860, 860);
    say(top, 96, 62);
    say(big, 206, 150, "#ffdf17");
    // Three pants, each a little further away.
    if (r.rank <= 3)
      [["huss.", 150, 470, -0.16, 64], ["huss.", 930, 560, 0.15, 74], ["huss.", 160, 700, -0.1, 84]].forEach(([t, x, y, turn, size]) => {
        g.save();
        g.translate(x, y);
        g.rotate(turn);
        g.translate(-W / 2, 0);
        say(t, 0, size);
        g.restore();
      });
    g.fillStyle = "#fff";
    g.beginPath();
    g.roundRect(80, 1030, W - 160, 170, 44);
    g.fill();
    g.fillStyle = "#14204a";
    g.textAlign = "center";
    const fit = (text, y, size) => {
      g.font = size + "px Title";
      g.font = Math.min(size, (size * (W - 230)) / g.measureText(text).width) + "px Title";
      g.fillText(text, W / 2, y);
    };
    fit(r.daily ? name + "  •  " + r.daily.tries : r.drip ? name + " unlocked" : name + "  •  " + (["1st", "2nd", "3rd"][r.rank - 1] || r.rank + "th"), 1082, 64);
    fit(r.daily ? r.daily.line : r.drip || (r.champ ? "Champion of Game Night" : info.name + "  •  " + r.note), 1154, r.drip ? 62 : 46);
    // A picture on Instagram cannot be tapped, so it says where to play.
    say("BUBBLE GAMES", 1250, 64, "#ffdf17");
    say(new URL(Garage.home()).host, 1314, 44);
    return c;
  }
  async function show(name, r) {
    // A controller phone has not fetched the animals until now.
    try {
      await Promise.all([document.fonts.load("50px Title"), Wardrobe.load()]);
    } catch {
      Garage.sheet("Share").append("Couldn't make the picture. Check your connection.");
      return;
    }
    const url = r.daily ? r.daily.url : Invite.link(r.drip ? Garage.home() : link(r.id, r.score)),
      info = Catalog.get(r.id);
    const words = r.daily
      ? r.daily.text
      : r.drip
      ? "I unlocked the " + r.drip + " in Bubble Games. Finish one game and you get secret drip too:"
      : r.champ
      ? "I won Game Night. While you were out partying, I was playing Bubble Games."
      : won(r)
        ? "I got the W in " + info.name + ". While you were out partying, I was playing Bubble Games. Beat that:"
        : "Minus 1000 aura in " + info.name + ". Get the W for me:";
    const body = Garage.sheet(r.daily ? r.daily.title : r.drip ? "Flex it" : won(r) || r.champ ? "Share the W" : "Share the L");
    body.classList.add("brag");
    body.innerHTML =
      '<div id="cardArt"></div><p class="cardNote">Only your nickname and score go on the picture.' + (Invite.hosted() ? " If a friend plays from your link, you both unlock an outfit." : "") + '</p>' + Garage.shareButtons;
    const art = picture(name, r);
    art.setAttribute("role", "img");
    art.setAttribute("aria-label", r.drip ? name + " wearing the " + r.drip : name + ", place " + r.rank + " in " + info.name + ", " + r.note);
    body.querySelector("#cardArt").append(art);
    if (r.drip) body.querySelector(".cardNote").textContent = "Only your nickname goes on the picture.";
    Garage.copyButton(body.querySelector("#challengeLink"), url);
    Garage.bindShare(body, art, "bubble-games.png", { title: "Bubble Games", text: r.daily ? words + "\n" + url : words + " " + url }, url);
  }
  // Results arrive at a phone from the TV, so every field is checked again.
  function clean(r) {
    if (!r || typeof r !== "object" || !Catalog.get(r.id) || !Racer.slot(r.slot)) return null;
    if (!Number.isInteger(r.rank) || r.rank < 1 || r.rank > 8 || !Number.isFinite(r.score)) return null;
    const look = Array.isArray(r.look) ? r.look : [];
    return {
      id: r.id,
      slot: r.slot,
      rank: r.rank,
      score: r.score,
      champ: r.champ === true,
      note: String(r.note ?? "").slice(0, 40),
      look: [0, 1, 2, 3].map((i) => (Number.isInteger(look[i]) && look[i] >= 0 && look[i] < 40 ? look[i] : 0)),
    };
  }
  function button(name, raw) {
    const r = clean(raw);
    if (!r) return null;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "bragButton";
    b.textContent = r.champ || won(r) ? "Share the W 🏆" : "Share the L 💀";
    b.onclick = () => show(name, r);
    return b;
  }
  // ---- somebody else's score ----------------------------------------------
  function offer(search, begin) {
    const d = Catalog.dare(search);
    if (!d) return false;
    const info = Catalog.get(d.id);
    modal('<h2>Get the W</h2><p id="goal"></p><button class="gold" id="accept">Bet. Let\'s go</button><button id="cancel">Look around first</button>');
    $("goal").textContent = "A friend scored " + d.target + " in " + info.name + ". Match it or beat it. No excuses.";
    $("accept").onclick = () => {
      closeModal();
      dare = d;
      begin(d.id);
    };
    $("cancel").onclick = closeModal;
    const tidy = new URL(location.href);
    tidy.searchParams.delete("dare");
    history.replaceState(null, "", tidy.pathname + tidy.search);
    return true;
  }
  // One line on the results when the round just played was the dared one.
  function verdict(id, me) {
    if (!dare || dare.id !== id || !me) return "";
    return me.score >= dare.target ? "You got the W! " + dare.target + " is history." : dare.target + " still stands. Run it back?";
  }
  // Your best at each game stays on this device. The first go sets the bar.
  const bestKey = "bubble-best-v1";
  function best(game, me) {
    let all = {};
    try {
      all = JSON.parse(localStorage.getItem(bestKey) || "{}") || {};
    } catch {}
    const old = Object.hasOwn(all, game) ? all[game] : null;
    const had = Number.isFinite(old?.score);
    if (!(me.score > (had ? old.score : 0))) return had ? "Your best: " + String(old.note).slice(0, 40) : "";
    all[game] = { score: me.score, note: me.note };
    try {
      localStorage.setItem(bestKey, JSON.stringify(all));
    } catch {}
    return had ? "New personal best! 🔥" : "";
  }
  return { show, button, picture, clean, link, offer, verdict, best };
})();
