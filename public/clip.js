// 9:16 vertical animated highlight clip for TikTok, Instagram Reels and Shorts.
// Renders your 3D character dancing (or fainting) right in the browser with no server.
const Clip = (() => {
  const mimes = [
    ["video/mp4;codecs=avc1.42E01E", "mp4"],
    ["video/mp4", "mp4"],
    ["video/webm;codecs=vp9", "webm"],
    ["video/webm;codecs=vp8", "webm"],
    ["video/webm", "webm"],
  ];
  function pickMime() {
    if (typeof MediaRecorder === "undefined" || typeof HTMLCanvasElement === "undefined" || !HTMLCanvasElement.prototype.captureStream)
      return null;
    for (const [mime, ext] of mimes)
      if (!MediaRecorder.isTypeSupported || MediaRecorder.isTypeSupported(mime)) return { mime, ext };
    return null;
  }
  const supported = () => !!pickMime() && typeof THREE !== "undefined" && typeof Critter !== "undefined";

  let studio = null;
  function getStudio() {
    if (studio) return studio;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(560, 560, false);
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd8c6ff, 2.2));
    const sun = new THREE.DirectionalLight(0xfff3dc, 2.4);
    sun.position.set(-3, 5, 7);
    scene.add(sun);
    const eye = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
    eye.position.set(0, 1.7, 7.8);
    eye.lookAt(0, 1.38, 0);
    studio = { renderer, scene, eye };
    return studio;
  }

  function headline(r) {
    if (r.daily) return [r.daily.title, r.note.toUpperCase()];
    if (r.drip) return ["The squad came through.", "NEW DRIP"];
    if (r.champ) return ["While you were out partying,", "I WON THE NIGHT"];
    if (r.rank === 1) return ["In this town, everyone's out partying.", "I GOT THE W"];
    if (r.rank <= 3) return ["In this town, everyone's out partying.", "SO CLOSE. LOCKED IN."];
    return ["Minus one thousand aura.", "TOOK THE L"];
  }

  async function record(name, r, onProgress, isAlive = () => true) {
    const spec = pickMime();
    if (!spec) throw Error("Video clips are not supported in this browser.");
    await document.fonts.load("50px Title").catch(() => {});
    const W = 720,
      H = 1280,
      FPS = 30,
      FRAMES = 96;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d");
    const info = Catalog.get(r.id);
    const win = r.rank <= 3 || r.champ || r.drip;
    const tones = r.champ || r.drip ? ["#1b1050", "#a44bd8"] : win ? [info.color, "#ffd23d"] : ["#222f57", "#6f84bd"];
    const [top, big] = headline(r);
    const host = new URL(Garage.home()).host;
    const sub1 = r.daily ? name + "  •  " + r.daily.tries : r.drip ? name + " unlocked" : name + "  •  " + (["1st", "2nd", "3rd"][r.rank - 1] || r.rank + "th");
    const sub2 = r.daily ? r.daily.line : r.drip || (r.champ ? "Champion of Game Night" : info.name + "  •  " + r.note);

    const { renderer, scene, eye } = getStudio();
    const kit = Clay.kit();
    const rig = Critter.build(kit, scene, { slot: r.slot, look: r.look });
    const dance = win ? Critter.moves[Math.floor(Math.random() * Critter.moves.length)] : "flop";
    // Pre-settle a few frames so the pose starts cleanly.
    for (let i = 0; i < 6; i++) rig.animate(0.1, 0.033, { pose: win ? "cheer" : "stun", happy: win });

    // Confetti (win) or aura-drop particles (loss).
    const bits = Array.from({ length: 28 }, (_, i) => ({
      x: (i / 28) * W + (i % 3) * 17,
      y: ((i * 97) % H) - 120,
      vx: win ? Math.sin(i * 2.1) * 45 : 0,
      vy: win ? 130 + (i % 5) * 42 : 160 + (i % 4) * 35,
      s: win ? 12 + (i % 4) * 5 : 10 + (i % 3) * 4,
      a: i * 0.7,
      col: ["#ffdf17", "#ff5ca8", "#5ef2b5", "#58b7ff", "#ffffff"][i % 5],
    }));

    const say = (text, x, y, size, color = "#fff", wide = W - 76) => {
      g.font = size + "px Title";
      const measured = g.measureText(text).width || 1;
      size = Math.min(size, (size * wide) / measured);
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

    const fit = (text, y, size) => {
      g.font = size + "px Title";
      const measured = g.measureText(text).width || 1;
      g.font = Math.min(size, (size * (W - 150)) / measured) + "px Title";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = "#14204a";
      g.fillText(text, W / 2, y);
    };

    const stream = c.captureStream(FPS);
    const chunks = [];
    const rec = new MediaRecorder(stream, { mimeType: spec.mime, videoBitsPerSecond: 3200000 });
    const finished = new Promise((resolve, reject) => {
      rec.ondataavailable = (e) => e.data?.size && chunks.push(e.data);
      rec.onerror = (e) => reject(e.error || Error("Recording failed"));
      rec.onstop = () => resolve(new File(chunks, "bubble-games-clip." + spec.ext, { type: spec.mime.split(";")[0] }));
    });
    rec.start();

    try {
      for (let f = 0; f < FRAMES; f++) {
        if (!isAlive()) throw Error("Cancelled");
        const t = f / FPS;
        const dt = 1 / FPS;
        const pose = win ? (t < 0.35 ? "cheer" : dance) : t < 0.6 ? "stun" : "flop";
        rig.root.rotation.y = Math.PI + Math.sin(t * 2.1) * 0.28;
        rig.animate(t, dt, { pose, happy: win });
        rig.root.updateMatrixWorld(true);
        renderer.render(scene, eye);

        // Background gradient
        const sky = g.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, tones[0]);
        sky.addColorStop(1, tones[1]);
        g.fillStyle = sky;
        g.fillRect(0, 0, W, H);

        // Slowly spinning sunburst rays
        g.save();
        g.translate(W / 2, 650);
        g.rotate(t * (win ? 0.35 : -0.1));
        g.fillStyle = "#ffffff1c";
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6;
          g.beginPath();
          g.moveTo(0, 0);
          g.arc(0, 0, 1200, a, a + Math.PI / 12);
          g.fill();
        }
        g.restore();

        // Particles
        for (const b of bits) {
          const bx = (b.x + b.vx * t + W) % W;
          const by = (b.y + b.vy * t) % (H + 140) - 70;
          g.save();
          g.translate(bx, by);
          if (win) {
            g.rotate(b.a + t * 4);
            g.fillStyle = b.col;
            g.fillRect(-b.s / 2, -b.s * 0.3, b.s, b.s * 0.6);
          } else {
            g.fillStyle = "#b7d4ff88";
            g.beginPath();
            g.ellipse(0, 0, b.s * 0.35, b.s * 0.75, 0, 0, 7);
            g.fill();
          }
          g.restore();
        }

        // Ground shadow + 3D character
        const pop = Math.min(1, t * 4.5);
        const scale = 0.85 + 0.15 * (1 - (1 - pop) ** 3);
        g.fillStyle = "#00000028";
        g.beginPath();
        g.ellipse(W / 2, 875, 175 * scale, 30 * scale, 0, 0, 7);
        g.fill();
        const drawSize = 620 * scale;
        g.drawImage(renderer.domElement, (W - drawSize) / 2, 575 - drawSize / 2, drawSize, drawSize);

        // Animated "huss." pop-ins on top-3 clips
        if (win) {
          [
            ["huss.", 126, 430, -0.15, 44, 0.3],
            ["huss.", 596, 515, 0.14, 52, 0.85],
            ["huss.", 138, 665, -0.1, 56, 1.4],
          ].forEach(([word, x, y, rot, sz, at]) => {
            if (t < at) return;
            const k = Math.min(1, (t - at) * 6);
            g.save();
            g.translate(x, y - (1 - k) * 24);
            g.rotate(rot);
            g.scale(k, k);
            say(word, 0, 0, sz, "#fff", 220);
            g.restore();
          });
        }

        // Headlines
        say(top, W / 2, 108, 42);
        const pulse = 1 + Math.sin(t * 7) * (win ? 0.03 : 0.01);
        g.save();
        g.translate(W / 2, 204);
        g.scale(pulse, pulse);
        say(big, 0, 0, 102, "#ffdf17");
        g.restore();

        // Score card pill
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.roundRect(52, 932, W - 104, 152, 36);
        g.fill();
        fit(sub1, 982, 44);
        fit(sub2, 1044, r.drip ? 44 : 34);

        // Brand watermark (non-tappable video needs readable domain!)
        say("BUBBLE GAMES", W / 2, 1146, 50, "#ffdf17");
        say(host, W / 2, 1206, 36, "#ffffff");

        if (onProgress && f % 4 === 0) onProgress(Math.round((f / FRAMES) * 100));
        await new Promise((res) => setTimeout(res, 1000 / FPS));
      }
      onProgress?.(100);
      rec.stop();
      return await finished;
    } catch (e) {
      if (rec.state !== "inactive") rec.stop();
      throw e;
    } finally {
      stream.getTracks().forEach((tr) => tr.stop());
      scene.remove(rig.root);
      kit.dispose();
    }
  }

  return { supported, record };
})();
