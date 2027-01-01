// Bragging rights: a picture of the W (or the L) for the group chat, and a
// link that drops a friend straight into the same game with a score to beat.
const Brag = (() => {
  let dare = null;
  // The link holds a game and a score. No name, no room, nothing about anybody.
  const link = (id, score) => Garage.home() + "?dare=" + id + "." + Math.max(0, Math.min(99999, Math.floor(score) || 0));
  const shareUrl = (id, score) => {
    const cleanScore = Math.max(0, Math.min(99999, Math.floor(score) || 0));
    const base = typeof Invite !== "undefined" && Invite.hosted()
      ? Garage.home() + "s?dare=" + id + "." + cleanScore
      : link(id, cleanScore);
    return typeof Invite !== "undefined" ? Invite.link(base) : base;
  };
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
    const url = r.daily ? r.daily.url : r.drip ? Invite.link(Garage.home()) : shareUrl(r.id, r.score),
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
    const canClip = typeof Clip !== "undefined" && Clip.supported();
    body.innerHTML =
      '<div id="cardArt"></div><p class="cardNote">Only your nickname and score go on the picture.' + (Invite.hosted() ? " If a friend plays from your link, you both unlock an outfit." : "") + '</p>' +
      (canClip ? '<button id="clipCard" type="button">🎬 Save 9:16 video clip (Reels / TikTok)</button>' : "") +
      Garage.shareButtons;
    const art = picture(name, r);
    art.setAttribute("role", "img");
    art.setAttribute("aria-label", r.drip ? name + " wearing the " + r.drip : name + ", place " + r.rank + " in " + info.name + ", " + r.note);
    body.querySelector("#cardArt").append(art);
    if (r.drip) body.querySelector(".cardNote").textContent = "Only your nickname goes on the picture.";
    Garage.copyButton(body.querySelector("#challengeLink"), url);
    Garage.bindShare(body, art, "bubble-games.png", { title: "Bubble Games", text: r.daily ? words + "\n" + url : words + " " + url }, url);
    if (canClip) {
      const btn = body.querySelector("#clipCard");
      const say = (text) => (body.querySelector(".cardNote").textContent = text);
      let busy = false;
      btn.onclick = async () => {
        if (busy) return;
        busy = true;
        btn.disabled = true;
        const original = btn.textContent;
        btn.textContent = "🎬 Recording 0%…";
        try {
          const file = await Clip.record(
            name,
            r,
            (pct) => {
              if (body.isConnected) btn.textContent = "🎬 Recording " + pct + "%…";
            },
            () => body.isConnected,
          );
          if (!body.isConnected) return;
          Invite.shared();
          const bonus = typeof Bounty !== "undefined" && Bounty.shared();
          const bonusText = bonus ? " 🎉 Daily share bonus: +" + bonus.reward + " 🐟!" : "";
          navigator.clipboard?.writeText(url).catch(() => {});
          const alone = { files: [file] };
          if (navigator.share && navigator.canShare?.(alone)) {
            say("Pick Reels, TikTok or Save Video. Your link is copied for the caption!" + bonusText);
            await navigator.share(alone).catch((e) => {
              if (e.name !== "AbortError") say("Couldn't open share menu. Tap again to save.");
            });
          } else {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(file);
            a.download = file.name;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 30000);
            say("9:16 clip saved and link copied! Post it on Reels, TikTok or Shorts." + bonusText);
          }
        } catch (e) {
          if (body.isConnected && e?.message !== "Cancelled")
            say("Couldn't record a clip on this browser. Save the image instead.");
        } finally {
          busy = false;
          if (body.isConnected) {
            btn.disabled = false;
            btn.textContent = original;
          }
        }
      };
    }
  }
  // ---- Bubble Kart photo finish -------------------------------------------
  async function showPhoto(shot, winner, second, by) {
    await document.fonts.load("50px Title").catch(() => {});
    const W = 1080,
      H = 1350,
      art = document.createElement("canvas"),
      g = art.getContext("2d");
    art.width = W;
    art.height = H;
    g.fillStyle = "#14204a";
    g.fillRect(0, 0, W, H);
    g.drawImage(shot, 0, 135);
    const say = (text, y, size, color) => {
      g.font = size + "px Title";
      size = Math.min(size, (size * (W - 90)) / g.measureText(text).width);
      g.font = size + "px Title";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineJoin = "round";
      g.lineWidth = size * 0.2;
      g.strokeStyle = "#14204a";
      g.strokeText(text, W / 2, y);
      g.fillStyle = color;
      g.fillText(text, W / 2, y);
    };
    say("PHOTO FINISH", 92, 140, "#ffdf17");
    say(winner + " beat " + second + " by " + by, 1150, 78, "#fff");
    say("BUBBLE KART", 1248, 58, "#ffdf17");
    say(new URL(Garage.home()).host, 1310, 40, "#fff");
    art.setAttribute("role", "img");
    art.setAttribute("aria-label", "Photo finish: " + winner + " beat " + second + " by " + by);
    const url = Invite.link(Garage.home() + "?game=kart");
    const body = Garage.sheet("Photo finish");
    body.classList.add("brag");
    body.innerHTML = '<div id="cardArt"></div><p class="cardNote">Only the two nicknames go on the picture.</p>' + Garage.shareButtons;
    body.querySelector("#cardArt").append(art);
    Garage.copyButton(body.querySelector("#challengeLink"), url);
    Garage.bindShare(body, art, "photo-finish.png", { title: "Bubble Kart", text: winner + " beat " + second + " by " + by + " in Bubble Kart. Race us: " + url }, url);
  }
  // ---- Paw-casso comic strip gallery --------------------------------------
  function gallery(frames) {
    const items = frames.slice(0, 6);
    const cols = items.length >= 3 ? 2 : 1;
    const rows = Math.ceil(items.length / cols);
    const W = 1080,
      pad = 44,
      gap = 28,
      headerH = 190,
      footerH = 148;
    const cardW = (W - pad * 2 - gap * (cols - 1)) / cols;
    const imgH = Math.round((cardW - 28) * 0.75);
    const cardH = imgH + 96;
    const H = headerH + rows * cardH + (rows - 1) * gap + footerH;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d");
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#ffb86c");
    bg.addColorStop(1, "#ff7fa8");
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    const say = (text, x, y, size, color = "#fff", wide = W - 90) => {
      g.font = size + "px Title";
      const m = g.measureText(text).width || 1;
      size = Math.min(size, (size * wide) / m);
      g.font = size + "px Title";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineJoin = "round";
      g.lineWidth = size * 0.2;
      g.strokeStyle = "#14204a";
      g.strokeText(text, x, y + size * 0.05);
      g.strokeText(text, x, y);
      g.fillStyle = color;
      g.fillText(text, x, y);
    };
    say("PAW-CASSO GALLERY", W / 2, 74, 78, "#ffdf17");
    say("Drawings from tonight's round", W / 2, 138, 36, "#ffffff");
    items.forEach((f, i) => {
      const col = i % cols,
        row = Math.floor(i / cols);
      const x = pad + col * (cardW + gap),
        y = headerH + row * (cardH + gap);
      g.fillStyle = "#00000024";
      g.beginPath();
      g.roundRect(x + 6, y + 10, cardW, cardH, 26);
      g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.roundRect(x, y, cardW, cardH, 26);
      g.fill();
      g.save();
      g.beginPath();
      g.roundRect(x + 14, y + 14, cardW - 28, imgH, 16);
      g.clip();
      g.drawImage(f.canvas, x + 14, y + 14, cardW - 28, imgH);
      g.restore();
      g.strokeStyle = "#e3eaf7";
      g.lineWidth = 3;
      g.beginPath();
      g.roundRect(x + 14, y + 14, cardW - 28, imgH, 16);
      g.stroke();
      const cap = (text, cy, sz, col) => {
        g.font = sz + "px Title";
        const m = g.measureText(text).width || 1;
        g.font = Math.min(sz, (sz * (cardW - 36)) / m) + "px Title";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillStyle = col;
        g.fillText(text, x + cardW / 2, cy);
      };
      cap(f.artist + " drew: " + f.word, y + imgH + 44, cols === 1 ? 38 : 29, "#14204a");
      cap(f.solved ? "✓ " + f.solved + " guessed it" : "💀 Stumped everyone", y + imgH + 76, cols === 1 ? 28 : 22, f.solved ? "#159958" : "#d9435f");
    });
    say("BUBBLE GAMES", W / 2, H - 92, 54, "#ffdf17");
    say(new URL(Garage.home()).host, W / 2, H - 40, 36, "#ffffff");
    return c;
  }
  async function showGallery(frames) {
    if (!frames?.length) return;
    await document.fonts.load("50px Title").catch(() => {});
    const url = shareUrl("draw", 0);
    const body = Garage.sheet("Paw-casso comic strip");
    body.classList.add("brag");
    body.innerHTML =
      '<div id="cardArt"></div><p class="cardNote">Every drawing from this round, ready for the group chat.</p>' +
      Garage.shareButtons;
    const art = gallery(frames);
    art.setAttribute("role", "img");
    art.setAttribute("aria-label", "Paw-casso drawing strip from Bubble Games");
    body.querySelector("#cardArt").append(art);
    Garage.copyButton(body.querySelector("#challengeLink"), url);
    Garage.bindShare(
      body,
      art,
      "paw-casso-strip.png",
      { title: "Paw-casso | Bubble Games", text: "Our Paw-casso masterpieces on Bubble Games 🎨 " + url },
      url,
    );
  }
  // ---- Game Night Wrapped group poster ------------------------------------
  function nightPoster(table, theme, games = []) {
    const W = 1080,
      H = 1350,
      c = document.createElement("canvas"),
      g = c.getContext("2d");
    c.width = W;
    c.height = H;
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#190d4a");
    sky.addColorStop(0.55, "#4d239a");
    sky.addColorStop(1, "#a44bd8");
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#ffffff16";
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      g.beginPath();
      g.moveTo(W / 2, 340);
      g.arc(W / 2, 340, 1300, a, a + Math.PI / 12);
      g.fill();
    }
    const say = (text, x, y, size, color = "#fff", wide = W - 96) => {
      g.font = size + "px Title";
      const m = g.measureText(text).width || 1;
      size = Math.min(size, (size * wide) / m);
      g.font = size + "px Title";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineJoin = "round";
      g.lineWidth = size * 0.2;
      g.strokeStyle = "#14204a";
      g.strokeText(text, x, y + size * 0.05);
      g.strokeText(text, x, y);
      g.fillStyle = color;
      g.fillText(text, x, y);
    };
    const champ = table[0];
    say((theme?.icon ? theme.icon + " " : "") + (theme?.name || "GAME NIGHT").toUpperCase() + " WRAPPED", W / 2, 74, 52, "#ffdf17");
    say(champ.name.toUpperCase() + " WINS THE NIGHT!", W / 2, 146, 68, "#ffffff");
    g.drawImage(Critter.photo(champ.slot, champ.look, { size: 420, body: true, yaw: 0.2, pose: "cheer" }), W / 2 - 190, 166, 380, 380);

    const rows = table.slice(0, 8);
    const topY = 556;
    const rowH = Math.min(76, Math.floor(620 / Math.max(1, rows.length)));
    const lastIdx = rows.length > 2 ? rows.length - 1 : -1;
    rows.forEach((p, i) => {
      const y = topY + i * (rowH + 8);
      const rank = table.findIndex((q) => q.total === p.total) + 1;
      g.fillStyle = i === 0 ? "#ffdf17" : "#ffffffeb";
      g.beginPath();
      g.roundRect(72, y, W - 144, rowH, 22);
      g.fill();
      g.drawImage(Critter.photo(p.slot, p.look, { size: 120 }), 92, y + (rowH - 54) / 2, 54, 54);
      g.fillStyle = "#14204a";
      g.textAlign = "left";
      g.textBaseline = "middle";
      const medal = ["🥇", "🥈", "🥉"][rank - 1] || "#" + rank;
      g.font = "34px Title";
      g.fillText(medal + " " + p.name, 162, y + rowH / 2, 410);
      const tag = i === 0 ? "👑 MVP" : i === lastIdx ? "💀 Took the L" : rank === 2 ? "🔥 Runner-up" : rank === 3 ? "⚡ Podium" : "";
      if (tag) {
        g.font = "24px Title";
        g.fillStyle = i === lastIdx ? "#c83254" : "#4b2c99";
        g.textAlign = "center";
        g.fillText(tag, 710, y + rowH / 2, 200);
      }
      g.fillStyle = "#14204a";
      g.font = "34px Title";
      g.textAlign = "right";
      g.fillText(p.total + " pts", W - 100, y + rowH / 2, 160);
    });
    const listText = games.map((gid) => Catalog.get(gid)?.name).filter(Boolean).slice(0, 7).join(" · ");
    if (listText) say(listText, W / 2, 1218, 28, "#dbe7ff", W - 120);
    say("BUBBLE GAMES  ·  " + new URL(Garage.home()).host, W / 2, 1284, 44, "#ffdf17");
    return c;
  }
  async function showNight(table, theme, games) {
    if (!table?.length) return;
    await Promise.all([document.fonts.load("50px Title"), Wardrobe.load()]).catch(() => {});
    const url = Invite.link(Garage.home());
    const body = Garage.sheet("Game Night Wrapped");
    body.classList.add("brag");
    body.innerHTML =
      '<div id="cardArt"></div><p class="cardNote">Your full Game Night scoreboard, ready for the group chat or Stories.</p>' +
      Garage.shareButtons;
    const art = nightPoster(table, theme, games);
    art.setAttribute("role", "img");
    art.setAttribute("aria-label", "Game Night Wrapped scoreboard from Bubble Games");
    body.querySelector("#cardArt").append(art);
    Garage.copyButton(body.querySelector("#challengeLink"), url);
    Garage.bindShare(
      body,
      art,
      "bubble-game-night.png",
      { title: "Game Night Wrapped | Bubble Games", text: table[0].name + " won Game Night on Bubble Games 🏆 " + url },
      url,
    );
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
  return { show, button, picture, gallery, showGallery, nightPoster, showNight, showPhoto, clean, link, offer, verdict, best };
})();
