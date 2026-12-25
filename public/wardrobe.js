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
  const titles = { hat: "Hats", face: "Faces", wear: "Outfits", coat: "Coats" };
  function shut() {
    cancelAnimationFrame(raf);
    raf = 0;
    if (room) {
      room.kit?.dispose();
      room.renderer.dispose();
      room.renderer.forceContextLoss();
      room = null;
    }
  }
  async function open(slotHint) {
    $("garage")?.close();
    let d = $("wardrobe");
    if (!d) {
      d = document.createElement("dialog");
      d.id = "wardrobe";
      document.body.append(d);
      d.addEventListener("close", shut);
    }
    d.innerHTML =
      '<header><h2>Dressing room</h2><b id="purse"></b><button aria-label="Close">×</button></header><div id="mirror"><canvas></canvas><div id="mirrorName"></div></div><section><div id="rails" role="group" aria-label="Clothes"></div><div id="hangers"></div><footer><span id="tagName"></span><button id="wearIt" class="gold"></button></footer></section>';
    d.querySelector("header button").onclick = () => d.close();
    if (!d.open) d.showModal();
    try {
      await load();
    } catch {
      $("mirrorName").textContent = "Couldn’t load the mirror. Check your connection.";
      return;
    }
    if (!d.open) return;
    const w = Garage.wallet();
    const slot = [slotHint, typeof me !== "undefined" ? me?.slot : null, players.get("keys")?.slot, w.selection].find(Racer.slot) ?? 0;
    let rail = "hat",
      trial = w.look.slice();
    shut();
    const canvas = d.querySelector("canvas");
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd8c6ff, 2.1));
    const sun = new THREE.DirectionalLight(0xfff3dc, 2.4);
    sun.position.set(-3, 5, 7);
    scene.add(sun);
    const eye = new THREE.PerspectiveCamera(28, 1, 0.1, 40);
    eye.position.set(0, 1.9, 8.2);
    eye.lookAt(0, 1.45, 0);
    room = { renderer, scene, kit: null, rig: null, joy: 0 };
    function build() {
      room.kit?.dispose();
      if (room.rig) scene.remove(room.rig.root);
      room.kit = Clay.kit();
      const stand = room.kit.group(scene);
      room.rig = Critter.build(room.kit, stand, { slot, look: trial });
      room.kit.shape(stand, "tube", Critter.tint[slot], 0, -0.16, 0, 3, 0.3, 3);
      room.kit.shape(stand, "tube", "#ffffff", 0, -0.02, 0, 2.7, 0.08, 2.7);
      room.rig.root = stand;
    }
    build();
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
    const here = room;
    (function turn(now) {
      if (room !== here) return;
      raf = requestAnimationFrame(turn);
      const dt = Math.min(0.05, (now - then) / 1000 || 0);
      then = now;
      t += dt;
      const box = canvas.parentNode.getBoundingClientRect();
      if (renderer.domElement.dataset.size !== box.width + "x" + box.height) {
        renderer.domElement.dataset.size = box.width + "x" + box.height;
        renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
        renderer.setSize(box.width, box.height, false);
        eye.aspect = box.width / Math.max(1, box.height);
        eye.updateProjectionMatrix();
      }
      room.joy = Math.max(0, room.joy - dt);
      room.rig.root.rotation.y = Math.PI + spin + (drag === null ? Math.sin(t * 0.6) * 0.45 : 0);
      room.rig.animate(t, dt, { pose: room.joy ? "cheer" : "idle", happy: true });
      renderer.render(scene, eye);
    })(then);
    function paint(message = "") {
      const w = Garage.wallet(),
        at = Racer.rails.indexOf(rail);
      $("purse").textContent = "🐟 " + w.balance;
      $("mirrorName").textContent = w.saved ? w.name : "Guest. Save a racer to keep your outfit";
      $("rails").replaceChildren(
        ...Racer.rails.map((r) => {
          const b = document.createElement("button");
          b.textContent = titles[r];
          b.setAttribute("aria-pressed", String(r === rail));
          b.onclick = () => {
            rail = r;
            trial = Garage.wallet().look.slice();
            build();
            paint();
          };
          return b;
        }),
      );
      const owns = (i) => !Racer.wardrobe[rail][i].cost || w.closet.includes(rail + i);
      $("hangers").replaceChildren(
        ...Racer.wardrobe[rail].map((it, i) => {
          const b = document.createElement("button");
          b.append(it.name, document.createElement("small"));
          b.lastChild.textContent = w.look[at] === i ? "Wearing" : owns(i) ? "Yours" : it.cost + " 🐟";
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
      buy.textContent = owns(i) ? "Done" : short > 0 ? "Need " + short + " more 🐟" : "Buy for " + it.cost + " 🐟";
      buy.disabled = !owns(i) && short > 0;
      buy.onclick = () => {
        if (owns(i)) return d.close();
        if (!Garage.wearPiece(rail, i, true)) return paint("Couldn’t save that. Try again.");
        room.joy = 1.6;
        if (typeof tone === "function") {
          tone(760, 0.18, 980);
          setTimeout(() => tone(980, 0.25, 1470), 115);
        }
        paint(it.name + " is yours!");
      };
    }
    paint();
  }
  return { open, load };
})();
