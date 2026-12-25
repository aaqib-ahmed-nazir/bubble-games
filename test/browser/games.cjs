const assert = require("node:assert/strict");
const net = require("node:net");
const os = require("node:os");
const { fork } = require("node:child_process");
const { once } = require("node:events");
const { chromium } = require("playwright-core");

function hashSeed(base, text) {
  let h = base >>> 0;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 2654435761) >>> 0;
  }
  return h;
}

function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.unref();
    s.on("error", reject);
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
}

async function startServer() {
  const port = await freePort();
  assert.notEqual(port, 3000, "browser test must not bind port 3000");
  const child = fork("./server.cjs", {
    silent: true,
    env: { ...process.env, PORT: String(port), MOTION_HTTPS: "off" },
  });
  await once(child.stdout, "data");
  return { port, url: `http://127.0.0.1:${port}/?tv`, child };
}

// Track live DOM event listeners, seed Math.random and throttle SwiftShader #stage renders.
const INIT_SCRIPT = `
(() => {
  const origAdd = EventTarget.prototype.addEventListener;
  const origRemove = EventTarget.prototype.removeEventListener;
  const registry = new WeakMap();
  let liveListeners = 0;
  function getSet(target) {
    let m = registry.get(target);
    if (!m) {
      m = new Map();
      registry.set(target, m);
    }
    return m;
  }
  EventTarget.prototype.addEventListener = function (type, listener, options) {
    if (listener) {
      const capture = typeof options === "boolean" ? options : !!options?.capture;
      const onceOpt = typeof options === "object" && !!options?.once;
      const key = type + ":" + (capture ? 1 : 0);
      const m = getSet(this);
      let set = m.get(key);
      if (!set) {
        set = new Set();
        m.set(key, set);
      }
      if (!set.has(listener)) {
        set.add(listener);
        liveListeners++;
        if (onceOpt) {
          const wrapped = function (...args) {
            if (set.delete(listener)) liveListeners--;
            return typeof listener === "function"
              ? listener.apply(this, args)
              : listener.handleEvent?.apply(listener, args);
          };
          listener.__onceWrap = wrapped;
          return origAdd.call(this, type, wrapped, options);
        }
      }
    }
    return origAdd.call(this, type, listener, options);
  };
  EventTarget.prototype.removeEventListener = function (type, listener, options) {
    if (listener) {
      const capture = typeof options === "boolean" ? options : !!options?.capture;
      const key = type + ":" + (capture ? 1 : 0);
      const set = registry.get(this)?.get(key);
      if (set && set.delete(listener)) liveListeners--;
      if (listener.__onceWrap) {
        return origRemove.call(this, type, listener.__onceWrap, options);
      }
    }
    return origRemove.call(this, type, listener, options);
  };
  window.__testMetrics = () => {
    let sceneObjects = 0;
    if (typeof Stage !== "undefined" && Stage.set?.scene) {
      Stage.set.scene.traverse(() => sceneObjects++);
    }
    return {
      dom: document.querySelectorAll("*").length,
      listeners: liveListeners,
      sceneObjects,
      ticks: typeof Stage !== "undefined" && Stage.set ? Stage.set.ticks.length : 0,
      labels: typeof Stage !== "undefined" && Stage.set ? Stage.set.labels.length : 0,
    };
  };
  window.__setSeed = (seed) => {
    let a = seed >>> 0;
    Math.random = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  // Intercept Three.js UMD WebGLRenderer assignment so #stage renders only on real checkpoints
  // during fast-forward stepping while full 60 Hz simulation, camera math and 2D HUD run every frame.
  window.__allowRender = true;
  let _THREE;
  Object.defineProperty(window, "THREE", {
    configurable: true,
    get() {
      return _THREE;
    },
    set(val) {
      _THREE = val;
      if (val && typeof val === "object") {
        let _WGR;
        Object.defineProperty(val, "WebGLRenderer", {
          configurable: true,
          enumerable: true,
          get() {
            return _WGR;
          },
          set(Orig) {
            if (typeof Orig !== "function") {
              _WGR = Orig;
              return;
            }
            function WrappedRenderer(...args) {
              const inst = new Orig(...args);
              const origRender = inst.render;
              inst.render = function (...rArgs) {
                if (this.domElement?.id === "stage" && !window.__allowRender) return;
                return origRender.apply(this, rArgs);
              };
              return inst;
            }
            WrappedRenderer.prototype = Orig.prototype;
            _WGR = WrappedRenderer;
          },
        });
      }
    },
  });
})();
`;

async function runCase(page, cfg) {
  return page.evaluate((c) => {
    const { gameId, count, level, seed, mode, fill, renderEvery } = c;
    window.__allowRender = true;
    window.__setSeed(seed);

    let a = (seed ^ 0x9e3779b9) >>> 0;
    const rand = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const names = ["Mum", "Dad", "Kit", "Rae", "Sam", "Pip", "Leo", "Zoe"];
    const slots = [3, 1, 2, 4, 5, 6, 7, 0];

    const setup = { fill, level, decor: "auto", rounds: 5 };
    localStorage.setItem("bubble-games-setup", JSON.stringify(setup));
    Party.opts.fill = fill;
    Party.opts.level = level;
    Party.opts.decor = "auto";
    Party.opts.rounds = 5;
    // Bubble Ops has several rooms and rules. Each case tries another pair.
    const picks = Catalog.get(gameId).picks;
    if (picks) {
      const n = count + level + fill;
      Party.opts.picks = { map: picks.map[(n + level) % picks.map.length].id, mode: picks.mode[n % picks.mode.length].id };
    }

    players.clear();
    for (let i = 0; i < count; i++) {
      const id = "ph" + i;
      players.set(id, {
        id,
        name: names[i],
        slot: slots[i],
        look: [i % 4, i % 3, i % 3, i % 3],
        online: true,
        pad: { x: 0, y: 0, a: false, b: false },
        taps: { a: 0, b: 0 },
      });
    }

    const errors = [];
    const checkFinite = (frameIdx) => {
      const cast = Party.debug.cast || [];
      for (const p of cast) {
        if (!Number.isFinite(p.score)) {
          errors.push(`frame ${frameIdx}: non-finite score for ${p.id}: ${p.score}`);
          return false;
        }
        if (p.rig?.root?.position) {
          const pos = p.rig.root.position;
          if (!Number.isFinite(pos.x) || !Number.isFinite(pos.y) || !Number.isFinite(pos.z)) {
            errors.push(`frame ${frameIdx}: non-finite rig position for ${p.id}: (${pos.x},${pos.y},${pos.z})`);
            return false;
          }
        }
        if (p.rig?.root?.rotation) {
          const rot = p.rig.root.rotation;
          if (!Number.isFinite(rot.x) || !Number.isFinite(rot.y) || !Number.isFinite(rot.z)) {
            errors.push(`frame ${frameIdx}: non-finite rig rotation for ${p.id}: (${rot.x},${rot.y},${rot.z})`);
            return false;
          }
        }
      }
      const s = Stage.set;
      if (s?.camera) {
        const cp = s.camera.position;
        const cr = s.camera.rotation;
        const vals = [cp.x, cp.y, cp.z, cr.x, cr.y, cr.z, s.camera.fov, s.eye?.x, s.eye?.y, s.eye?.z, s.look?.x, s.look?.y, s.look?.z];
        if (vals.some((v) => v !== undefined && !Number.isFinite(v))) {
          errors.push(`frame ${frameIdx}: non-finite camera values: ${JSON.stringify(vals)}`);
          return false;
        }
        const views = s.views?.();
        if (Array.isArray(views)) {
          for (const v of views) {
            const vp = v.camera?.position;
            if (vp && (!Number.isFinite(vp.x) || !Number.isFinite(vp.y) || !Number.isFinite(vp.z))) {
              errors.push(`frame ${frameIdx}: non-finite split camera position: (${vp.x},${vp.y},${vp.z})`);
              return false;
            }
          }
        }
      }
      return true;
    };

    const dt = 1 / 60;
    let frames = 0;
    let simTime = 0;
    let ok = true;
    let resultsVisible = false;
    let tallyRows = 0;
    let inResultsMetrics = null;

    try {
      Party.play(gameId);
      Stage.halt();
      if (Party.mode !== "intro") {
        throw new Error(`expected mode 'intro' after Party.play(${gameId}), got '${Party.mode}'`);
      }
      Party.count();
      Stage.halt();

      const spec = Party.debug.spec;
      const rawLimit = spec?.seconds || 120;
      const maxSimSeconds = rawLimit > 700 ? 620 : rawLimit + (spec?.overTime || 2) + 35;
      const maxFrames = Math.ceil(maxSimSeconds * 60);

      const removeAt = mode === "remove" || mode === "both" ? 12 : -1;
      const joinAt = mode === "join" || mode === "both" ? 18 : -1;
      let didRemove = false;
      let didJoin = false;
      let lateId = null;
      let lastMode = Party.mode;

      while (Party.mode !== "results" && frames < maxFrames) {
        let forceRender = Party.mode !== lastMode || frames < 2;
        lastMode = Party.mode;

        if (Party.mode === "play") {
          if (!didRemove && removeAt > 0 && simTime >= removeAt) {
            didRemove = true;
            forceRender = true;
            const victim = "ph0";
            if (players.has(victim)) {
              if (rand() < 0.5) players.delete(victim);
              else players.get(victim).online = false;
              Party.left(victim);
            }
          }

          if (!didJoin && joinAt > 0 && simTime >= joinAt && players.size < 8) {
            didJoin = true;
            forceRender = true;
            lateId = "phLate";
            const used = new Set([...players.values()].map((p) => p.slot));
            const freeSlot = slots.find((s) => !used.has(s)) ?? 0;
            players.set(lateId, {
              id: lateId,
              name: "Latecomer",
              slot: freeSlot,
              look: [0, 0, 0, 0],
              online: true,
              pad: { x: 1, y: -1, a: true, b: true },
              taps: { a: 2, b: 2 },
            });
            Party.joined(lateId);
          }

          for (const [pid, entry] of players) {
            if (!entry.online) continue;
            const v = Party.debug.view(pid);

            if (mode === "hold") {
              const corner = (frames >> 5) & 3;
              const xs = [1, -1, 1, -1];
              const ys = [1, 1, -1, -1];
              Party.handle({ type: "pad", id: pid, x: xs[corner], y: ys[corner], a: true, b: true });
            } else if (frames % 12 === 0) {
              const extreme = rand() < 0.45;
              const x = extreme ? (rand() < 0.5 ? -1 : 1) : (rand() * 2 - 1);
              const y = extreme ? (rand() < 0.5 ? -1 : 1) : (rand() * 2 - 1);
              Party.handle({ type: "pad", id: pid, x, y, a: rand() < 0.55, b: rand() < 0.35 });
            }

            if (v?.l === "choice" && frames % 45 === 0) {
              // Mix valid indices and the max protocol index (63) allowed by room.cjs.
              const n = rand() < 0.15 ? 63 : Math.floor(rand() * Math.max(1, v.o?.length || 4));
              Party.handle({ type: "pick", id: pid, n, t: v.t });
            } else if (pid === lateId && frames % 90 === 0) {
              // Latecomer sends pick/ink/gaze while waiting for the next round.
              const anyView = Party.debug.cast
                .map((p) => Party.debug.view(p.id))
                .find((vw) => vw && Number.isInteger(vw.t));
              if (anyView) {
                Party.handle({ type: "pick", id: pid, n: 0, t: anyView.t });
              }
              Party.handle({ type: "ink", id: pid, p: [100, 100, 200, 200], c: 1, w: 1, start: true });
              Party.handle({ type: "gaze", id: pid, x: 0.5, y: -0.5 });
            }

            if (v?.l === "draw" && frames % 30 === 0) {
              const pts = rand() < 0.1
                ? []
                : [
                    Math.floor(rand() * 1001),
                    Math.floor(rand() * 1001),
                    Math.floor(rand() * 1001),
                    Math.floor(rand() * 1001),
                  ];
              Party.handle({
                type: "ink",
                id: pid,
                p: pts,
                c: Math.floor(rand() * 10),
                w: Math.floor(rand() * 3),
                start: frames % 90 === 0,
              });
            }

            if (v?.gaze && frames % 10 === 0) {
              Party.handle({ type: "gaze", id: pid, x: (rand() - 0.5) * 0.4, y: (rand() - 0.5) * 0.2 });
            }
          }
        }

        window.__allowRender = forceRender || renderEvery <= 1 || frames % renderEvery === 0;
        Stage.step(dt);
        frames++;
        simTime += dt;

        if (!checkFinite(frames)) {
          ok = false;
          break;
        }
      }

      window.__allowRender = true;
      if (ok && Party.mode !== "results") {
        ok = false;
        errors.push(`did not reach results within ${maxSimSeconds}s simulated time (stuck in mode='${Party.mode}', left=${Party.debug.left?.toFixed?.(2)})`);
      }

      if (ok) {
        Stage.halt();
        const card = document.getElementById("partyCard");
        resultsVisible = !!card && !card.hidden && card.classList.contains("resultCard");
        tallyRows = document.querySelectorAll("#tally > div").length;
        if (!resultsVisible || tallyRows < 1) {
          ok = false;
          errors.push(`results card missing or empty (visible=${resultsVisible}, rows=${tallyRows})`);
        }
        for (let i = 0; i < 6 && ok; i++) {
          Stage.step(dt);
          if (!checkFinite(frames + i + 1)) ok = false;
        }
      }

      inResultsMetrics = window.__testMetrics();
    } catch (err) {
      ok = false;
      errors.push(`thrown at frame ${frames} (${simTime.toFixed(2)}s sim): ${err?.stack || err}`);
    } finally {
      window.__allowRender = true;
      try {
        const buttons = [...document.querySelectorAll("#nextRow button")];
        const hubBtn = buttons.find((b) => /All games|End the night/.test(b.textContent));
        if (ok && hubBtn) hubBtn.click();
        else Party.hub();
        Stage.halt();
      } catch (hubErr) {
        ok = false;
        errors.push(`hub recovery threw: ${hubErr?.stack || hubErr}`);
      }
    }

    const backInHub = Party.mode === "hub" && !document.getElementById("hub").hidden;
    if (!backInHub) {
      ok = false;
      errors.push(`failed to return to hub (mode='${Party.mode}', hubHidden=${document.getElementById("hub")?.hidden})`);
    } else {
      for (let i = 0; i < 3; i++) Stage.step(dt);
    }

    const hubMetrics = window.__testMetrics();
    return { ok, errors, frames, simTime: Number(simTime.toFixed(2)), resultsVisible, tallyRows, inResultsMetrics, hubMetrics };
  }, cfg);
}

async function openWorkerPage(url, headless) {
  const launchOpts = {
    headless,
    args: [
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--mute-audio",
    ],
  };
  if (process.env.CHROME_PATH) launchOpts.executablePath = process.env.CHROME_PATH;
  else launchOpts.channel = "chrome";

  const browser = await chromium.launch(launchOpts);
  const context = await browser.newContext({ viewport: { width: 320, height: 180 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on("pageerror", (err) => pageErrors.push(String(err.stack || err)));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  await page.addInitScript(INIT_SCRIPT);
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => typeof Party !== "undefined" && Party.mode === "hub", { timeout: 15000 });
  await page.evaluate(() => Stage.halt());
  return { browser, page, pageErrors, consoleErrors };
}

async function main() {
  const startWall = Date.now();
  const seed = process.env.SEED ? Number(process.env.SEED) >>> 0 : 0x51a7b00b;
  const fullMode = process.env.BROWSER_FULL === "1";
  const onlyGame = process.env.GAME || "";
  const headless = process.env.HEADLESS !== "0";
  const renderEvery = Math.max(1, Number(process.env.RENDER_EVERY || 600) || 600);
  const workerCount = onlyGame
    ? 1
    : Math.max(1, Math.min(Number(process.env.WORKERS || 3) || 3, os.cpus().length));

  console.log(
    `Browser suite starting | seed=${seed} | mode=${fullMode ? "full" : "ci"} | workers=${workerCount} | renderEvery=${renderEvery}${onlyGame ? " | game=" + onlyGame : ""}`,
  );

  const server = await startServer();
  const workers = [];
  const failures = [];
  let passed = 0;
  let total = 0;

  try {
    for (let i = 0; i < workerCount; i++) {
      workers.push(await openWorkerPage(server.url, headless));
    }

    const games = await workers[0].page.evaluate(() =>
      Catalog.games.map((g) => g.id).filter((id) => id !== "kart"),
    );
    const selectedGames = onlyGame ? games.filter((id) => id === onlyGame) : games;
    assert.ok(selectedGames.length > 0, `no matching games for GAME=${onlyGame}`);

    const counts = [1, 4, 8];
    const levels = [0, 1, 2];
    const hostileModes = ["hold", "both", "remove", "join"];
    const cases = [];

    for (let gi = 0; gi < selectedGames.length; gi++) {
      const gameId = selectedGames[gi];
      if (fullMode) {
        for (const count of counts) {
          for (const level of levels) {
            const mode = hostileModes[(gi + count + level) % hostileModes.length];
            const fill = count === 1 && level === 0 ? 0 : 4;
            cases.push({ gameId, count, level, mode, fill });
          }
        }
      } else {
        for (let k = 0; k < 3; k++) {
          const count = counts[k];
          const level = levels[(gi + k) % 3];
          const mode = hostileModes[(gi + k) % hostileModes.length];
          const fill = count === 1 ? 0 : 4;
          cases.push({ gameId, count, level, mode, fill });
        }
      }
    }

    // Fan out matrix cases across parallel workers.
    let cursor = 0;
    await Promise.all(
      workers.map(async (w) => {
        while (cursor < cases.length) {
          const c = cases[cursor++];
          total++;
          const caseSeed = hashSeed(seed, `${c.gameId}:${c.count}:${c.level}:${c.mode}`);
          const label = `${c.gameId} (players=${c.count}, fill=${c.fill}, level=${c.level}, input=${c.mode}, seed=${caseSeed})`;
          const t0 = Date.now();
          w.pageErrors.length = 0;
          w.consoleErrors.length = 0;

          const res = await runCase(w.page, { ...c, renderEvery, seed: caseSeed });
          const elapsed = ((Date.now() - t0) / 1000).toFixed(2);
          const errs = [...res.errors];
          for (const e of w.pageErrors) errs.push(`pageerror: ${e}`);
          for (const e of w.consoleErrors) errs.push(`console.error: ${e}`);

          if (res.ok && errs.length === 0) {
            passed++;
            console.log(`PASS ${label} | ${res.simTime}s sim in ${elapsed}s wall | dom=${res.hubMetrics.dom} scene=${res.hubMetrics.sceneObjects} listeners=${res.hubMetrics.listeners}`);
          } else {
            failures.push({ label, seed: caseSeed, errors: errs, simTime: res.simTime, elapsed });
            console.error(`FAIL ${label} | ${res.simTime}s sim in ${elapsed}s wall\n  ${errs.join("\n  ")}`);
          }
        }
      }),
    );

    // Repeated-round leak check on a clean sequence (warmup + 3 rounds of one game).
    total++;
    const w0 = workers[0];
    const leakGame = onlyGame || (selectedGames.includes("snow") ? "snow" : selectedGames[0]);
    const leakLabel = `leak-check (${leakGame} x3 repeated rounds)`;
    await runCase(w0.page, {
      gameId: leakGame,
      count: 4,
      level: 1,
      mode: "hold",
      fill: 4,
      renderEvery,
      seed: hashSeed(seed, "leak-warmup"),
    });
    const baselineHub = await w0.page.evaluate(() => window.__testMetrics());
    const snapshots = [];
    w0.pageErrors.length = 0;
    w0.consoleErrors.length = 0;
    for (let r = 0; r < 3; r++) {
      const res = await runCase(w0.page, {
        gameId: leakGame,
        count: 4,
        level: 1,
        mode: "hold",
        fill: 4,
        renderEvery,
        seed: hashSeed(seed, `leak:${r}`),
      });
      snapshots.push({ round: r + 1, ok: res.ok, errors: res.errors, hub: res.hubMetrics });
    }
    const leakErrs = [];
    for (const e of w0.pageErrors) leakErrs.push(`pageerror: ${e}`);
    for (const e of w0.consoleErrors) leakErrs.push(`console.error: ${e}`);
    const first = snapshots[0].hub;
    const last = snapshots[snapshots.length - 1].hub;
    if (last.sceneObjects > first.sceneObjects) {
      leakErrs.push(`hub sceneObjects grew across repeated rounds: ${first.sceneObjects} -> ${last.sceneObjects}`);
    }
    if (last.dom > first.dom) {
      leakErrs.push(`hub DOM nodes grew across repeated rounds: ${first.dom} -> ${last.dom}`);
    }
    if (last.listeners > first.listeners) {
      leakErrs.push(`hub event listeners grew across repeated rounds: ${first.listeners} -> ${last.listeners}`);
    }
    if (last.sceneObjects > baselineHub.sceneObjects) {
      leakErrs.push(`hub sceneObjects grew over baseline: baseline=${baselineHub.sceneObjects} -> final=${last.sceneObjects}`);
    }
    if (last.dom > baselineHub.dom) {
      leakErrs.push(`hub DOM nodes grew over baseline: baseline=${baselineHub.dom} -> final=${last.dom}`);
    }
    if (last.listeners > baselineHub.listeners) {
      leakErrs.push(`hub event listeners grew over baseline: baseline=${baselineHub.listeners} -> final=${last.listeners}`);
    }

    if (leakErrs.length === 0 && snapshots.every((s) => s.ok)) {
      passed++;
      console.log(`PASS ${leakLabel} | baseline=${JSON.stringify(baselineHub)} final=${JSON.stringify(last)}`);
    } else {
      failures.push({ label: leakLabel, seed, errors: [...leakErrs, ...snapshots.flatMap((s) => s.errors)] });
      console.error(`FAIL ${leakLabel}\n  ${leakErrs.join("\n  ")}`);
    }
  } finally {
    await Promise.all(workers.map((w) => w.browser.close().catch(() => {})));
    server.child.kill();
  }

  const totalSec = ((Date.now() - startWall) / 1000).toFixed(1);
  console.log(`\nBrowser suite done | seed=${seed} | ${passed}/${total} passed | ${failures.length} failed | ${totalSec}s`);
  if (failures.length > 0) {
    console.error(`\nReproduce with: SEED=${seed}${fullMode ? " BROWSER_FULL=1" : ""} node test/browser/games.cjs`);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
