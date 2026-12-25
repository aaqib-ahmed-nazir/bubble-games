// Today's Flap. One life, the same posts for everybody, new posts every day.
// It is worked out from the date, so there is nothing to look up or sign in to.
const Daily = (() => {
  const info = {
    id: "daily",
    name: "Today's Flap",
    kind: "Daily challenge",
    icon: "🪶",
    color: "#ffb300",
    line: "One life. Everyone gets the same posts.",
    how: ["Tap FLAP to go up. Stop and you drop", "One life. Touch a post and it's over", "Everyone gets the same posts today. New ones tomorrow"],
    song: "course0",
  };
  const first = Date.UTC(2026, 11, 26);
  const number = (d = new Date()) => Math.max(1, Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - first) / 864e5) + 1);
  // The same day always rolls the same numbers.
  function dice(day) {
    let s = (day * 2654435761) >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), s | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const storageKey = "bubble-daily-v1";
  const whole = (n, most) => (Number.isInteger(n) && n > 0 ? Math.min(n, most) : 0);
  const me = { day: 0, best: 0, tries: 0, streak: 0 };
  try {
    const old = JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
    me.day = whole(old.day, 99999);
    me.best = whole(old.best, 9999);
    me.tries = whole(old.tries, 9999);
    me.streak = whole(old.streak, 99999);
  } catch {}
  let target = null;
  const played = () => me.day === number() && me.tries > 0;
  const posts = (n) => n + (n === 1 ? " post" : " posts");
  function finished(day, score) {
    if (me.day !== day) Object.assign(me, { streak: me.day === day - 1 ? me.streak + 1 : 1, day, best: 0, tries: 0 });
    me.tries++;
    const better = score > me.best;
    me.best = Math.max(me.best, score);
    try {
      localStorage.setItem(storageKey, JSON.stringify(me));
    } catch {}
    return better;
  }
  const streak = () => (me.streak > 1 ? "🔥 " + me.streak + " days in a row" : "");
  function line(better, day) {
    if (target?.day === day) return me.best > target.score ? "You beat your friend's " + target.score + "!" : me.best === target.score ? "Level with your friend. One more!" : "Your friend got " + target.score + ". Run it back?";
    return [me.tries === 1 ? "First try!" : better ? "New best today!" : "Best today: " + me.best, streak()].filter(Boolean).join("  ·  ");
  }
  // One green square for every five posts. No name and no room in the link.
  function text() {
    const url = Invite.link(Garage.home() + "?flap=" + me.day + "." + me.best);
    return [
      "Today's Flap #" + me.day + " 🪶",
      "🟩".repeat(Math.min(10, Math.floor(me.best / 5))) + "💥 " + posts(me.best) + ", " + me.tries + (me.tries === 1 ? " try" : " tries"),
      streak(),
      url,
    ].filter(Boolean).join("\n");
  }
  function button() {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "bragButton";
    b.textContent = navigator.share ? "Share my score 📤" : "Copy my score 📋";
    if (navigator.share)
      b.onclick = () => {
        Invite.shared();
        navigator.share({ text: text() }).catch(() => {});
      };
    else Garage.copyButton(b, text());
    return b;
  }
  // "?flap=3.14": a friend got past 14 posts on day 3.
  function read(search) {
    const m = /^(\d{1,5})\.(\d{1,4})$/.exec(new URLSearchParams(search).get("flap") || "");
    return m ? { day: +m[1], score: +m[2] } : null;
  }
  function offer(search, begin) {
    const d = read(search);
    if (!d) return false;
    const today = d.day === number();
    if (today) target = d;
    modal('<h2>Today\'s Flap 🪶</h2><p id="goal"></p><button class="gold" id="accept">Bet. Let\'s go</button><button id="cancel">Look around first</button>');
    $("goal").textContent = today
      ? "Your friend got past " + posts(d.score) + ". You get the same ones, and one life."
      : "Your friend got past " + posts(d.score) + " on another day. Here's today's. One life.";
    $("accept").onclick = () => {
      closeModal();
      begin();
    };
    $("cancel").onclick = closeModal;
    const tidy = new URL(location.href);
    tidy.searchParams.delete("flap");
    history.replaceState(null, "", tidy.pathname + tidy.search);
    return true;
  }
  return { info, number, dice, played, posts, finished, line, text, button, read, offer };
})();
if (typeof module !== "undefined") module.exports = Daily;
