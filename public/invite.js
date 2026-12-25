// Invite perks. A shared link carries a random number. When a friend opens it
// and finishes a game, both sides unlock clothes that treats cannot buy.
const Invite = (() => {
  const storageKey = "bubble-invite-v1";
  const valid = (s) => typeof s === "string" && /^[a-f0-9]{16}$/.test(s);
  const gifts = Object.entries(Racer.wardrobe)
    .flatMap(([rail, list]) => list.filter((it) => it.friends).map((it) => ({ rail, ...it })))
    .sort((a, b) => a.friends - b.friends);
  const most = gifts.at(-1).friends;
  const clean = (n) => (Number.isInteger(n) && n > 0 ? Math.min(n, most) : 0);
  // code: mine. from: whoever invited me, until they have been told.
  const me = { code: "", from: "", met: false, friends: 0, seen: 0, shared: false };
  try {
    const old = JSON.parse(localStorage.getItem(storageKey) || "{}") || {};
    if (valid(old.code)) me.code = old.code;
    if (valid(old.from)) me.from = old.from;
    me.met = old.met === true;
    me.shared = old.shared === true;
    me.friends = clean(old.friends);
    me.seen = clean(old.seen);
  } catch {}
  if (!me.code) me.code = Array.from(crypto.getRandomValues(new Uint8Array(8)), (n) => n.toString(16).padStart(2, "0")).join("");
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(me));
    } catch {}
  }
  const hosted = () => !!window.HostedConnection;
  // Only the public site can count friends, so a home server sends plain links.
  function link(url) {
    if (!hosted()) return url;
    const to = new URL(url);
    to.searchParams.set("pal", me.code);
    return to.href;
  }
  // Call when a link is really sent or copied.
  function shared() {
    me.shared = true;
    save();
  }
  async function ask(m) {
    if (!hosted()) return null;
    try {
      const r = await fetch("/api/pair", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(m),
      });
      const back = r.ok && (await r.json());
      return back?.kind === "friends" ? clean(back.friends) : null;
    } catch {
      return null;
    }
  }
  // ---- the friend's side ---------------------------------------------------
  function arrive(search) {
    const pal = new URLSearchParams(search).get("pal");
    if (!valid(pal) || pal === me.code || me.met) return false;
    me.from = pal;
    save();
    return true;
  }
  async function finished() {
    if (!me.from) return;
    me.met = true;
    me.friends = Math.max(1, me.friends);
    save();
    // No connection? The number stays, and the next finished game tries again.
    if ((await ask({ kind: "friend", code: me.from, friend: me.code })) === null) return;
    me.from = "";
    save();
  }
  // ---- the inviter's side --------------------------------------------------
  async function check() {
    if (!me.shared || me.friends >= most) return;
    me.friends = Math.max(me.friends, (await ask({ kind: "friends", code: me.code })) ?? 0);
    save();
  }
  const news = () => gifts.filter((g) => g.friends <= me.friends && g.friends > me.seen);
  // Each prize is shown with the ones before it, so the last is the full fit.
  const at = (g) => Racer.wardrobe[g.rail].findIndex((it) => it.name === g.name);
  function fit(n) {
    const look = Garage.wallet().look.slice();
    for (const g of gifts.slice(0, n + 1)) look[Racer.rails.indexOf(g.rail)] = at(g);
    return look;
  }
  const wearAll = (n) => gifts.slice(0, n + 1).filter((g) => g.friends <= me.friends).forEach((g) => Garage.wearPiece(g.rail, at(g)));
  const lines = ["Matching with your bestie. Iconic.", "Main character entrance.", "Full fit. Infinite aura. Zero larping."];
  // Never on top of another window. It waits for the next visit to the hub.
  function announce() {
    const fresh = news();
    if (!fresh.length || document.querySelector("dialog[open]")) return;
    me.seen = me.friends;
    save();
    reveal(gifts.indexOf(fresh.at(-1)));
  }
  async function glass(d, n) {
    try {
      await Wardrobe.load();
    } catch {
      $("mirrorName").textContent = "Couldn’t load the mirror. Check your connection.";
      return null;
    }
    // The window may have been closed, or used for something else, meanwhile.
    return d.open && $("drip") ? Wardrobe.mirror(Wardrobe.mySlot(), fit(n)) : null;
  }
  // The big moment: a present, a tap, and the new outfit jumps out.
  async function reveal(n) {
    const d = Wardrobe.frame(
      "You got a present!",
      '<div id="drip" class="reveal"><p id="dripLine"></p><button id="openGift" class="gold">Tap to open 🎁</button><div id="dripRow" hidden><button id="wearDrip" class="gold">Wear it</button><button id="flexDrip">Flex it 📸</button><button id="moreDrip">Squad drip</button></div></div>',
    );
    d.className = "unboxing";
    $("dripLine").textContent = "Your squad came through.";
    $("moreDrip").onclick = () => show();
    $("wearDrip").onclick = () => {
      wearAll(n);
      d.close();
    };
    $("flexDrip").onclick = () => {
      wearAll(n);
      d.close();
      Brag.show(Garage.wallet().name, { drip: gifts[n].name, slot: Wardrobe.mySlot(), look: fit(n), rank: 1 });
    };
    const g = await glass(d, n);
    if (!g) return;
    const pop = g.wrap();
    $("openGift").onclick = $("mirror").onclick = () => {
      $("mirror").onclick = null;
      $("openGift").hidden = true;
      $("dripRow").hidden = false;
      d.classList.add("open");
      d.querySelector("h2").textContent = "New drip unlocked!";
      $("mirrorName").textContent = gifts[n].name;
      $("dripLine").textContent = lines[n];
      pop();
      g.cheer(4);
      Wardrobe.confetti(d);
      if (typeof Stage !== "undefined") {
        Stage.sfx.win();
        setTimeout(() => Stage.sfx.say(n ? "cinema" : "aura"), 700);
      }
    };
  }
  async function show() {
    const d = Wardrobe.frame(
      "Squad drip",
      '<section id="drip"><p id="dripLine"></p><div id="paws"></div><div id="prizes"></div><footer><button id="inviteLink">Copy link</button><button id="sendInvite" class="gold">Invite the squad</button></footer></section>',
    );
    $("dripLine").textContent = "Not for sale. A friend finishes one game from your link, you both get the " + gifts[0].name + ".";
    const url = link(Garage.home());
    Garage.copyButton($("inviteLink"), url);
    if (navigator.share)
      $("sendInvite").onclick = () => {
        shared();
        navigator.share({ title: "Bubble Games", text: "Game night. You in? Finish one game and we both unlock secret drip:", url }).catch(() => {});
      };
    else {
      $("inviteLink").hidden = true;
      $("sendInvite").textContent = "Copy invite link";
      Garage.copyButton($("sendInvite"), url);
    }
    let pick = Math.max(0, gifts.findIndex((g) => g.friends > me.friends)),
      mirror = null;
    if (me.friends >= most) pick = gifts.length - 1;
    function paint() {
      $("paws").replaceChildren(
        ...Array.from({ length: most }, (_, i) => {
          const paw = document.createElement("i");
          paw.textContent = "🐾";
          paw.className = i < me.friends ? "in" : "";
          return paw;
        }),
        me.friends >= most ? "Whole squad in!" : me.friends + " of " + most + " friends in",
      );
      $("prizes").replaceChildren(
        ...gifts.map((g, i) => {
          const b = document.createElement("button"),
            tag = document.createElement("small"),
            got = g.friends <= me.friends;
          b.className = got ? "got" : "";
          b.setAttribute("aria-pressed", String(i === pick));
          tag.textContent = got ? "✓ Unlocked" : "🔒 " + g.friends + (g.friends === 1 ? " friend" : " friends");
          if (mirror) b.append(Critter.photo(Wardrobe.mySlot(), fit(i), { size: 200, body: true, yaw: 0.6, pose: "cheer" }));
          b.append(g.name, tag);
          b.onclick = () => {
            pick = i;
            mirror?.wear(fit(i));
            mirror?.cheer();
            if (got) wearAll(i);
            paint();
          };
          return b;
        }),
      );
      $("mirrorName").textContent = gifts[pick].friends <= me.friends ? lines[pick] : "Try-on. " + lines[pick];
    }
    paint();
    mirror = await glass(d, pick);
    if (!mirror) return;
    paint();
    await check();
    if (mirror.alive()) paint();
  }
  // Two friends in matching hats, for the welcome.
  function poster() {
    const row = document.createDocumentFragment(),
      mine = Wardrobe.mySlot();
    [mine, mine ? 0 : 5].forEach((slot, i) => row.append(Critter.photo(slot, [14, 0, 0, 0], { size: 260, body: true, yaw: i ? 0.35 : -0.35, pose: "cheer" })));
    return row;
  }
  return { link, shared, arrive, finished, check, announce, show, poster, hosted, friends: () => me.friends };
})();
