// The dressing room. The phone fetches the 3D code only when it is needed.
const Wardrobe = (() => {
  let loading, raf = 0, room;
  const script = (src) =>
    new Promise((done, fail) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = done;
      s.onerror = fail;
      document.body.append(s);
    });
  function load() {
    return (loading ??= (async () => {
      if (!window.THREE) await script("/three.min.js");
      if (typeof Clay === "undefined") await script("/clay.js");
      if (typeof Critter === "undefined") await script("/critter.js");
    })().catch((e) => {
      loading = null;
      throw e;
    }));
  }
  const titles = { hat: "Hats", face: "Faces", wear: "Outfits", coat: "Coats", kart: "🏎️ Karts" };
  function shut() {
    cancelAnimationFrame(raf);
    raf = 0;
    if (room) {
      room.box?.k?.dispose();
      room.kit?.dispose();
      room.renderer.dispose();
      room.renderer.forceContextLoss();
      room = null;
    }
  }
  // The window itself. The dressing room and the squad drip share it.
  function frame(title, html) {
    $("garage")?.close();
    let d = $("wardrobe");
    if (!d) {
      d = document.createElement("dialog");
      d.id = "wardrobe";
      document.body.append(d);
      // The close event arrives late, so the window may be open again.
      d.addEventListener("close", () => d.open || shut());
    }
    shut();
    d.className = "";
    d.innerHTML = '<header><h2></h2><b id="purse"></b><button aria-label="Close">×</button></header><div id="mirror"><canvas></canvas><div id="mirrorName"></div></div>' + html;
    d.querySelector("h2").textContent = title;
    d.querySelector("header button").onclick = () => d.close();
    if (!d.open) d.showModal();
    return d;
  }
  const mySlot = (hint) => [hint, typeof me !== "undefined" ? me?.slot : null, players.get("keys")?.slot, Garage.wallet().selection].find(Racer.slot) ?? 0;
  // A turning 3D animal. Drag it to look around the back.
  function mirror(slot, look) {
    shut();
    const canvas = $("mirror").querySelector("canvas");
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd8c6ff, 2.1));
    const sun = new THREE.DirectionalLight(0xfff3dc, 2.4);
    sun.position.set(-3, 5, 7);
    scene.add(sun);
    const eye = new THREE.PerspectiveCamera(28, 1, 0.1, 40);
    // Step back a little for the tallest hat.
    const tall = look[0] === 14;
    eye.position.set(0, tall ? 2.1 : 1.9, tall ? 9.4 : 8.2);
    eye.lookAt(0, tall ? 1.72 : 1.45, 0);
    const here = (room = { renderer, scene, kit: null, rig: null, joy: 0, move: "cheer", box: null, pop: 0 });
    function wear(look) {
      if (room !== here) return;
      room.kit?.dispose();
      if (room.rig) scene.remove(room.rig.root);
      room.kit = Clay.kit();
      const stand = room.kit.group(scene);
      room.rig = Critter.build(room.kit, stand, { slot, look });
      room.kit.shape(stand, "tube", Critter.tint[slot], 0, -0.16, 0, 3, 0.3, 3);
      room.kit.shape(stand, "tube", "#ffffff", 0, -0.02, 0, 2.7, 0.08, 2.7);
      room.rig.root = stand;
    }
    wear(look);
    let then = performance.now(),
      t = 0,
      spin = 0.35,
      drag = null;
    canvas.onpointerdown = (e) => {
      drag = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove = (e) => {
      if (drag === null) return;
      spin += (e.clientX - drag) * 0.012;
      drag = e.clientX;
    };
    canvas.onpointerup = canvas.onpointercancel = () => (drag = null);
    (function turn(now) {
      if (room !== here) return;
      raf = requestAnimationFrame(turn);
      const dt = Math.max(0, Math.min(0.05, (now - then) / 1000 || 0));
      then = now;
      t += dt;
      const box = canvas.parentNode.getBoundingClientRect();
      if (canvas.dataset.size !== box.width + "x" + box.height) {
        canvas.dataset.size = box.width + "x" + box.height;
        renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
        renderer.setSize(box.width, box.height, false);
        eye.aspect = box.width / Math.max(1, box.height);
        eye.updateProjectionMatrix();
      }
      room.joy = Math.max(0, room.joy - dt);
      const root = room.rig.root;
      root.rotation.y = Math.PI + spin + (drag === null ? Math.sin(t * 0.6) * 0.45 : 0);
      if (room.box) present(room, dt, t);
      room.rig.animate(t, dt, { pose: room.joy ? room.move : "idle", happy: true });
      renderer.render(scene, eye);
    })(then);
    return {
      wear,
      cheer(s = 2.6) {
        here.joy = s;
        here.move = Critter.moves[Math.floor(Math.random() * Critter.moves.length)];
      },
      alive: () => room === here,
      // Hides the animal inside a present. The answer opens it.
      wrap() {
        const k = Clay.kit(),
          g = k.group(scene),
          lid = k.group(g, 0, 1.95, 0);
        k.slab(g, "#d81f63", 0, 0.95, 0, 2.3, 1.9, 2.3, 0.2);
        k.slab(g, "#ffe14d", 0, 0.95, 0, 0.5, 1.94, 2.36, 0.1);
        k.slab(g, "#ffe14d", 0, 0.95, 0, 2.36, 1.94, 0.5, 0.1);
        k.slab(lid, "#ff4f8f", 0, 0.1, 0, 2.6, 0.5, 2.6, 0.18);
        k.slab(lid, "#ffe14d", 0, 0.12, 0, 0.5, 0.52, 2.66, 0.1);
        k.slab(lid, "#ffe14d", 0, 0.12, 0, 2.66, 0.52, 0.5, 0.1);
        for (const x of [-1, 1]) k.shape(lid, "ball", "#ffe14d", x * 0.42, 0.55, 0, 0.8, 0.5, 0.42, 0, 0, x * 0.5);
        here.box = { k, g, lid };
        room.rig.root.visible = false;
        return () => (here.pop = 0.001);
      },
    };
  }
  // The present wobbles until it is opened, then the animal jumps out.
  function present(r, dt, t) {
    const { k, g, lid } = r.box,
      root = r.rig.root;
    if (!r.pop) {
      const beat = Math.max(0, Math.sin(t * 3.2)) ** 3;
      g.rotation.set(0, 0.5 + Math.sin(t * 0.8) * 0.2, Math.sin(t * 34) * 0.07 * beat);
      lid.position.y = 1.95 + beat * 0.12;
      return;
    }
    r.pop += dt;
    const p = Math.min(1, r.pop / 0.55);
    lid.position.set(p * 2.4, 1.95 + 5 * p - 1.6 * p * p, 0);
    lid.rotation.z = -p * 5;
    g.scale.set(1 + p * 0.25, Math.max(0.001, 1 - p), 1 + p * 0.25);
    root.visible = true;
    root.scale.setScalar(Math.max(0.001, p < 1 ? 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2 : 1));
    root.rotation.y += (1 - p) * 7;
    if (p < 1) return;
    r.scene.remove(g);
    k.dispose();
    r.box = null;
  }
  // Paper falls over the window for a few seconds.
  function confetti(d) {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    for (let i = 0; i < 60; i++) {
      const bit = document.createElement("i");
      bit.className = "drip";
      bit.style.cssText = `left:${Math.random() * 100}%;background:${["#ffe14d", "#ff4f8f", "#59d8ff", "#6ff0a6", "#b07cff"][i % 5]};animation-delay:${Math.random() * 0.5}s;--x:${Math.random() * 14 - 7}em`;
      bit.onanimationend = () => bit.remove();
      d.append(bit);
    }
  }
  async function open(slotHint) {
    const d = frame(
      "🛍️ Bubble Shop",
      '<section><div id="rails" role="group" aria-label="Shop categories"></div><div id="hangers"></div><div id="shopPerks"><button id="shopQuests" type="button">🎯 Earn fish (Quests)</button><button id="shopSquad" type="button">🎁 Free Squad Drip</button></div><footer><span id="tagName"></span><button id="wearIt" class="gold"></button></footer></section>',
    );
    d.addEventListener("close", () => typeof Party !== "undefined" && Party.paintHub?.(), { once: true });
    try {
      await load();
    } catch {
      $("mirrorName").textContent = "Couldn’t load the mirror. Check your connection.";
      return;
    }
    if (!d.open || !$("rails")) return;
    let rail = "hat",
      trial = Garage.wallet().look.slice(),
      kartPick = Garage.wallet().kit;
    const tabs = [...Racer.rails, "kart"];
    const glass = mirror(mySlot(slotHint), trial);
    const build = () => glass.wear(trial);
    const qBtn = $("shopQuests");
    qBtn.hidden = typeof Bounty === "undefined";
    qBtn.onclick = () => {
      d.close();
      Bounty.open((gid) => typeof Party !== "undefined" && Party.play(gid));
    };
    const sqBtn = $("shopSquad");
    sqBtn.hidden = typeof Invite === "undefined" || !Invite.hosted();
    sqBtn.onclick = () => Invite.show();
    function paint(message = "") {
      const w = Garage.wallet(),
        isKart = rail === "kart",
        at = Racer.rails.indexOf(rail);
      $("purse").textContent = "🐟 " + w.balance;
      $("mirrorName").textContent = w.saved ? w.name : "Guest. Save a racer to keep your unlocks";
      $("rails").replaceChildren(
        ...tabs.map((r) => {
          const b = document.createElement("button");
          b.textContent = titles[r];
          b.setAttribute("aria-pressed", String(r === rail));
          b.onclick = () => {
            rail = r;
            trial = Garage.wallet().look.slice();
            kartPick = Garage.wallet().kit;
            build();
            paint();
          };
          return b;
        }),
      );
      if (isKart) {
        const ownsKart = (i) => i === 0 || w.owned.includes(i);
        $("hangers").replaceChildren(
          ...Racer.kits.map((k, i) => {
            const b = document.createElement("button");
            b.className = "kartItem" + (ownsKart(i) ? "" : " locked");
            const pic = document.createElement("img");
            pic.src = "/kart" + i + ".webp";
            pic.alt = "";
            const sm = document.createElement("small");
            sm.textContent = w.kit === i ? "Driving" : ownsKart(i) ? "Owned" : k.cost + " 🐟";
            b.append(pic, k.name, sm);
            b.setAttribute("aria-pressed", String(kartPick === i));
            b.onclick = () => {
              kartPick = i;
              if (ownsKart(i)) Garage.equip(i);
              paint();
            };
            return b;
          }),
        );
        const k = Racer.kits[kartPick],
          owned = ownsKart(kartPick),
          short = k.cost - w.balance;
        $("tagName").textContent = message || k.name + " · " + k.desc;
        const buy = $("wearIt");
        buy.textContent = owned ? "Done" : short > 0 ? "Need " + short + " more 🐟" : "Buy kart for " + k.cost + " 🐟";
        buy.disabled = !owned && short > 0;
        buy.onclick = () => {
          if (owned) return d.close();
          if (!Garage.equip(kartPick, true)) return paint("Couldn’t save that. Try again.");
          glass.cheer();
          confetti(d);
          if (typeof tone === "function") {
            tone(760, 0.18, 980);
            setTimeout(() => tone(980, 0.25, 1470), 115);
          }
          paint(k.name + " is yours!");
        };
        return;
      }
      const owns = (i) => Garage.has(rail + i) || w.closet.includes(rail + i);
      const pals = (n) => n + (n === 1 ? " friend" : " friends");
      $("hangers").replaceChildren(
        ...Racer.wardrobe[rail].map((it, i) => {
          const b = document.createElement("button");
          b.append(it.name, document.createElement("small"));
          b.lastChild.textContent = w.look[at] === i ? "Wearing" : owns(i) ? "Yours" : it.friends ? "🎁 " + pals(it.friends) : it.cost + " 🐟";
          b.setAttribute("aria-pressed", String(trial[at] === i));
          b.classList.toggle("locked", !owns(i));
          b.onclick = () => {
            trial[at] = i;
            build();
            // Free and owned clothes go straight on.
            if (owns(i)) Garage.wearPiece(rail, i);
            paint();
          };
          return b;
        }),
      );
      const i = trial[at],
        it = Racer.wardrobe[rail][i],
        short = it.cost - w.balance;
      $("tagName").textContent = message || it.name;
      const buy = $("wearIt");
      buy.textContent = owns(i) ? "Done" : it.friends ? "Invite friends" : short > 0 ? "Need " + short + " more 🐟" : "Buy for " + it.cost + " 🐟";
      buy.disabled = !owns(i) && (it.friends ? !Invite.hosted() : short > 0);
      buy.onclick = () => {
        if (owns(i)) return d.close();
        if (it.friends) return Invite.show();
        if (!Garage.wearPiece(rail, i, true)) return paint("Couldn’t save that. Try again.");
        glass.cheer();
        confetti(d);
        if (typeof tone === "function") {
          tone(760, 0.18, 980);
          setTimeout(() => tone(980, 0.25, 1470), 115);
        }
        paint(it.name + " is yours!");
      };
    }
    paint();
    Invite.check().then(() => glass.alive() && paint());
  }
  return { open, load, frame, mirror, mySlot, confetti };
})();
