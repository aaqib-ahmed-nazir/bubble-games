// Tumble Cats. A wobbly obstacle race above the bubble bath. The course is
// shuffled every time, everybody gets their own window, and falling off only
// costs a moment.
Party.add("tumble", (G) => {
  const S = Stage.open({ sky: "#8fd8ff", fov: 46, fitted: true, reach: 22, sunAt: [-9, 24, 12], fill: 1.75, sun: 2.3, top: "#ffffff", ground: "#ffc6e6" });
  S.sky("#4aa8f0", "#ffd3ee");
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const mix = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
  const tones = ["#ff7ab8", "#8a5cff", "#38a9ff", "#ffb52e", "#3ccf8e"];
  const BODY = 0.55,
    RUN = 7.4,
    FLOOR = -7;
  // Everything runs along d, the distance from the start. World z is -d.
  const decks = [],
    walls = [],
    parts = [],
    veils = [],
    marks = [];
  let clock = 0,
    end = 0,
    high = 0,
    started = false,
    placed = 0;
  // ---- pieces of course --------------------------------------------------
  function deck(x0, x1, d0, d1, y, tone, o = {}) {
    const g = S.group(S.scene, 0, 0, 0);
    if (!o.bare) {
      S.slab(g, tone, (x0 + x1) / 2, y - 0.5, -(d0 + d1) / 2, x1 - x0, 1, d1 - d0, 0.28);
      S.slab(g, "#ffffff", (x0 + x1) / 2, y - 0.96, -(d0 + d1) / 2, x1 - x0 - 0.5, 0.5, d1 - d0 - 0.5, 0.2);
      S.fuse(g);
    }
    const it = { x0, x1, d0, d1, y, g, dx: 0, dy: 0, ...o };
    decks.push(it);
    return it;
  }
  const paws = (d, y) => {
    const g = S.group(S.scene, 0, y + 0.02, -d);
    S.shape(g, "disc", "#ffffff", 0, 0, 0.4, 1.5, 0.03, 1.15).castShadow = false;
    for (const [x, z] of [[-0.8, -0.25], [-0.3, -0.62], [0.3, -0.62], [0.8, -0.25]]) S.shape(g, "disc", "#ffffff", x, 0, z, 0.45, 0.03, 0.55).castShadow = false;
    S.fuse(g, true);
  };
  const pads = {
    // Broom handles sweep round. Hop over them.
    sweep(d, y, tone) {
      deck(-6, 6, d, d + 19, y, tone);
      const bars = [d + 5.5, d + 13.5].map((at, i) => {
        const g = S.group(S.scene, 0, y + 0.52, -at);
        S.shape(g, "tube", "#ffffff", 0, 0.1, 0, 1.3, 1.3, 1.3);
        S.shape(g, "dome", "#ffd23d", 0, 0.75, 0, 1.3, 0.9, 1.3);
        for (let k = -5; k < 5; k++) S.shape(g, "tube", k % 2 ? "#ff4f6d" : "#ffffff", k * 1.12 + 0.56, 0, 0, 0.62, 1.12, 0.62, 0, 0, Math.PI / 2);
        S.fuse(g);
        return { g, at, a: i * 1.2, w: (i ? -1.5 : 1.25) * [0.8, 1, 1.25][G.level] };
      });
      return {
        d,
        len: 19,
        play(dt) {
          for (const b of bars) b.g.rotation.y = b.a += b.w * dt;
        },
        touch(p) {
          for (const b of bars) {
            const x = p.x,
              z = -(p.d - b.at),
              c = Math.cos(b.a),
              s = Math.sin(b.a);
            const along = x * c - z * s,
              off = x * s + z * c;
            if (Math.hypot(x, z) < 1.15 && p.y < y + 1.3) shove(p, x * 6 || 5, 3, (p.d - b.at) * 6);
            else if (Math.abs(along) < 5.7 && Math.abs(off) < 0.31 + BODY * 0.75 && p.y < y + 0.8) {
              const v = b.w * along;
              shove(p, s * -v * 1.5, 6.5, c * v * 1.5);
            }
          }
        },
        guide(p) {
          let x = p.lane * 3.4,
            jump = false;
          for (const b of bars) {
            const z = -(p.d - b.at);
            if (Math.abs(p.d - b.at) < 2.4 && Math.abs(p.x) < 2) x = p.lane < 0 ? -3 : 3;
            const r = Math.hypot(p.x, z);
            if (r > 6) continue;
            // How long until either end of the handle comes past?
            let gap = (Math.atan2(-z, p.x) - b.a) * Math.sign(b.w);
            gap = ((gap % Math.PI) + Math.PI) % Math.PI;
            if (gap / Math.abs(b.w) < 0.24 + p.skill * 0.05) jump = true;
          }
          return { x, jump };
        },
      };
    },
    // Balls of yarn swing across a narrow plank.
    swing(d, y, tone) {
      deck(-2.1, 2.1, d, d + 21, y, tone);
      const balls = [4, 8.6, 13.2, 17.8].map((k, i) => {
        const at = d + k,
          g = S.group(S.scene, 0, y + 9, -at),
          color = tones[(i + 1) % 5];
        S.shape(g, "tube", "#ffffff", 0, -3.8, 0, 0.12, 7.4, 0.12);
        S.shape(g, "ball", color, 0, -7.6, 0, 2.5);
        for (let j = 0; j < 4; j++) S.shape(g, "ring", "#ffffff", 0, -7.6, 0, 2.7, 2.7, 1.1, j * 0.8, j * 1.2, 0);
        S.fuse(g);
        const post = S.group(S.scene);
        for (const s of [-1, 1]) S.shape(post, "tube", "#ffe8f5", s * 6.6, y + 4, -at, 0.4, 10.4, 0.4);
        S.shape(post, "tube", "#ffe8f5", 0, y + 9.1, -at, 0.4, 13.4, 0.4, 0, 0, Math.PI / 2);
        S.fuse(post);
        veils.push({ at: at + 0.8, g });
        return { g, at, ph: i * 1.5, x: 0, v: 0, y: 0 };
      });
      const w = [1.5, 1.8, 2.1][G.level];
      return {
        d,
        len: 21,
        play(dt) {
          for (const b of balls) {
            const a = Math.sin(clock * w + b.ph) * 0.82;
            b.g.rotation.z = a;
            const x = Math.sin(a) * 7.6;
            b.v = (x - b.x) / Math.max(dt, 0.001);
            b.x = x;
            b.y = y + 9 - Math.cos(a) * 7.6;
          }
        },
        touch(p) {
          for (const b of balls) if (Math.hypot(p.x - b.x, p.y + 0.9 - b.y, p.d - b.at) < 1.25 + BODY) shove(p, clamp(b.v, -13, 13) + Math.sign(b.v || 1) * 3, 5, 0);
        },
        guide(p) {
          const b = balls.find((b) => b.at > p.d - 0.3);
          if (!b || b.at - p.d > 3.4) return { x: 0 };
          // Go just after it has swept past.
          const soon = Math.sin(Math.sin((clock + (b.at - p.d) / RUN) * w + b.ph) * 0.82) * 7.6;
          return { x: 0, wait: b.at - p.d > 1.5 && Math.abs(soon) < 2.7 + p.skill * 0.5 };
        },
      };
    },
    // Cushions that sink when someone stands on them.
    hop(d, y, tone) {
      deck(-5, 5, d, d + 2.6, y, tone);
      const rows = [];
      for (let r = 0; r < 4; r++) {
        const at = d + 5.4 + r * 4.3,
          n = 3;
        rows.push(
          Array.from({ length: n }, (_, i) => {
            const x = (i - 1) * 4.2 + (r % 2 ? 0.8 : -0.8),
              g = S.group(S.scene, x, y, -at);
            S.slab(g, tones[(r + i) % 5], 0, -0.35, 0, 3.6, 0.7, 3.3, 0.34);
            S.shape(g, "ball", "#ffffff", 0, 0, 0, 0.5, 0.16, 0.5);
            S.fuse(g);
            const it = { x0: x - 1.8, x1: x + 1.8, d0: at - 1.65, d1: at + 1.65, y, g, dx: 0, dy: 0, home: x, at, wear: 0, gone: 0, drift: r % 2 ? 0.9 : 0, ph: r * 1.3 };
            decks.push(it);
            return it;
          }),
        );
      }
      deck(-5, 5, d + 21, d + 23, y, tone);
      return {
        d,
        len: 23,
        play(dt) {
          for (const row of rows)
            for (const c of row) {
              const x = c.home + Math.sin(clock * 1.1 + c.ph) * c.drift;
              c.dx = (x - (c.x0 + 1.8)) / Math.max(dt, 0.001);
              c.x0 = x - 1.8;
              c.x1 = x + 1.8;
              const busy = G.cast.some((p) => p.on === c && p.out <= 0);
              if (c.gone > 0) c.gone -= dt;
              else {
                c.wear = Math.max(0, c.wear + (busy ? dt : -dt * 0.6));
                if (c.wear > [3, 2.3, 1.6][G.level]) {
                  c.gone = 1.7;
                  c.wear = 0;
                  if (heard(c.at)) G.sfx.pop(0);
                }
              }
              const down = c.gone > 0.4 ? y - 4 : y - c.wear * 0.24;
              const ny = c.y + (down - c.y) * (1 - Math.exp(-dt * (c.gone > 0 ? 3.4 : 7)));
              c.dy = (ny - c.y) / Math.max(dt, 0.001);
              c.y = ny;
              c.g.position.set(x, c.y, -c.at);
              c.g.rotation.z = Math.sin(clock * 34) * 0.03 * Math.min(1, c.wear);
            }
        },
        guide(p) {
          // In the air, keep heading for the cushion this jump was for.
          const row = !p.on && p.hop?.d === d ? p.hop.row : rows.find((r) => r[0].at > p.d + 0.9 && !r.includes(p.on));
          p.hop = row && { d, row };
          if (!row) return { x: p.lane * 2, jump: p.d < d + 21 && p.d > d + 19.2 };
          const c = row.filter((c) => c.gone <= 0).sort((a, b) => Math.abs(a.x0 + 1.8 - p.x - p.lane * 2) - Math.abs(b.x0 + 1.8 - p.x - p.lane * 2))[0];
          if (!c) return { x: p.x, wait: true };
          const x = c.x0 + 1.8,
            edge = p.on ? p.on.d1 - p.d : 9;
          const past = !p.on && p.d > c.at + 0.5;
          return { x, jump: edge < (p.vd > 4 ? 0.6 + p.skill * 0.25 : 0.2), wait: past || (edge < 0.8 && Math.abs(x - p.x) > 2.4) };
        },
      };
    },
    // Some doors are paper. Some are very much not.
    doors(d, y, tone) {
      deck(-6.6, 6.6, d, d + 20, y, tone);
      const rows = [4.5, 10.5, 16.5].map((k, r) => {
        const at = d + k,
          real = new Set(mix([0, 1, 2, 3, 4]).slice(0, [2, 3, 4][r === 0 ? 0 : r === 1 ? 1 : 1]));
        const frame = S.group(S.scene);
        for (let i = 0; i <= 5; i++) S.slab(frame, "#ffffff", -6.5 + i * 2.6, y + 1.6, -at, 0.34, 3.2, 0.7, 0.12);
        S.slab(frame, "#ffffff", 0, y + 3.3, -at, 13.4, 0.44, 0.8, 0.14);
        S.fuse(frame);
        veils.push({ at, g: frame });
        return {
          at,
          doors: Array.from({ length: 5 }, (_, i) => {
            const x = -5.2 + i * 2.6,
              g = S.group(S.scene, x, y, -at);
            S.slab(g, tones[(i + r) % 5], 0, 1.55, 0, 2.2, 3.05, 0.34, 0.12);
            S.shape(g, "ball", "#ffd23d", 0.75, 1.5, 0.22, 0.3);
            S.shape(g, "heart", "#ffffff", 0, 2.1, 0.19, 0.8, 0.8, 0.3);
            S.fuse(g);
            veils.push({ at, g });
            return { x, g, solid: real.has(i), open: 0, vy: 0, tried: false };
          }),
        };
      });
      return {
        d,
        len: 20,
        play(dt) {
          for (const r of rows)
            for (const o of r.doors)
              if (o.open > 0 && o.open < 3) {
                o.open += dt;
                o.vy -= 20 * dt;
                o.g.position.y += o.vy * dt;
                o.g.position.z -= 7 * dt;
                o.g.rotation.x -= 6 * dt;
                if (o.open >= 3) o.g.visible = false;
              }
        },
        touch(p) {
          for (const r of rows) {
            if (Math.abs(p.d - r.at) > 0.45 + BODY || p.y > y + 3.3) continue;
            const i = clamp(Math.floor((p.x + 6.5) / 2.6), 0, 4),
              o = r.doors[i];
            const post = Math.abs(p.x - o.x) > 1.3 - 0.17 - BODY * 0.4;
            if (o.open && !post) continue;
            if (!o.solid && !post) {
              o.open = 0.01;
              o.vy = 5;
              G.sfx.splat();
              G.buzz(p, 60);
              S.burst(o.x, y + 1.6, -r.at, { n: 18, color: [tones[i], "#ffffff"], speed: 5, up: 3, size: 0.24, flat: 0.3 });
              p.vd *= 0.8;
              continue;
            }
            const side = p.d < r.at ? -1 : 1;
            if (post && o.open) p.x += (o.x - p.x) * 0.2;
            p.d = r.at + side * (0.46 + BODY);
            if (p.vd * side < 0) {
              if (p.vd > 4 && !post) {
                o.tried = true;
                p.daze = 0.35;
                p.vd = -5;
                if (heard(p.d)) G.sfx.bonk();
                G.buzz(p, 80);
              } else p.vd = 0;
            }
          }
        },
        guide(p) {
          const r = rows.find((r) => r.at > p.d + 0.2);
          if (!r) return { x: p.lane * 4 };
          const near = (a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x);
          const open = r.doors.filter((o) => o.open).sort(near)[0];
          p.door ??= {};
          if (p.door.row !== r || p.door.o?.tried) p.door = { row: r, o: pick(r.doors.filter((o) => !o.tried)) };
          const o = open || p.door.o;
          return { x: o.x, wait: r.at - p.d < 2.6 && Math.abs(o.x - p.x) > 0.7 };
        },
      };
    },
    // Big records carry everybody round.
    spin(d, y, tone) {
      const discs = [5.4, 16.2].map((k, i) => {
        const at = d + k,
          g = S.group(S.scene, 0, y, -at);
        S.shape(g, "disc", tone, 0, -0.45, 0, 10.6, 0.9, 10.6);
        S.shape(g, "disc", "#ffffff", 0, 0.01, 0, 8.4, 0.03, 8.4);
        S.shape(g, "disc", tones[(i + 2) % 5], 0, 0.02, 0, 7.6, 0.04, 7.6);
        S.shape(g, "disc", "#ffd23d", 0, 0.03, 0, 2, 0.06, 2);
        for (let j = 0; j < 6; j++) S.shape(g, "ball", "#ffffff", Math.cos(j * 1.047) * 2.9, 0.04, Math.sin(j * 1.047) * 2.9, 0.7, 0.06, 0.7);
        S.fuse(g);
        const it = { round: 5.3, x0: -5.3, x1: 5.3, d0: at - 5.3, d1: at + 5.3, at, y, g, dx: 0, dy: 0, w: (i ? -1 : 1) * [0.7, 0.95, 1.2][G.level], a: 0 };
        decks.push(it);
        // Something to dodge on the way round.
        const pin = S.group(g);
        for (const s of [-1, 1]) {
          S.shape(pin, "tube", "#ffffff", s * 3.6, 0.7, 0, 0.9, 1.5, 0.9);
          S.shape(pin, "ball", "#ff4f6d", s * 3.6, 1.55, 0, 1.05);
        }
        return it;
      });
      return {
        d,
        len: 21.8,
        play(dt) {
          for (const c of discs) c.g.rotation.y = c.a += c.w * dt;
        },
        touch(p) {
          for (const c of discs)
            for (const s of [-1, 1]) {
              const x = Math.cos(c.a) * 3.6 * s,
                dd = c.at + Math.sin(c.a) * 3.6 * s;
              const q = Math.hypot(p.x - x, p.d - dd);
              if (q < 0.5 + BODY && p.y < y + 1.7) shove(p, ((p.x - x) / (q || 1)) * 7, 4, ((p.d - dd) / (q || 1)) * 7);
            }
        },
        guide(p) {
          const c = p.d < discs[0].d1 - 0.2 ? discs[0] : discs[1];
          return { x: (p.lane * 2 - Math.sign(c.w) * 0.8) * 0.7, jump: c.d1 - p.d < 0.9 && Math.abs(p.x) < 2.6 };
        },
      };
    },
    // Uphill, with yarn coming the other way.
    hill(d, y, tone) {
      const rise = 5.5,
        len = 26;
      const top = (at) => y + clamp((at - d - 2) / (len - 4), 0, 1) * rise;
      const g = S.group(S.scene);
      S.slab(g, tone, 0, y - 0.5, -(d + 1), 11, 1, 2.2, 0.2);
      const run = len - 4,
        slope = Math.atan2(rise, run),
        long = Math.hypot(rise, run);
      const ramp = S.group(g, 0, y + rise / 2, -(d + len / 2));
      ramp.rotation.x = slope;
      S.slab(ramp, tone, 0, -0.5, 0, 11, 1, long + 0.3, 0.2);
      for (let i = 0; i < 6; i++) S.slab(ramp, "#ffffff", 0, 0.02, long / 2 - 2.4 - i * 3.6, 9.6, 0.06, 0.5, 0.03);
      for (const s of [-1, 1]) S.slab(ramp, "#ffffff", s * 5.6, 0.25, 0, 0.5, 1.1, long, 0.2);
      S.slab(g, tone, 0, y + rise - 0.5, -(d + len - 1), 11, 1, 2.2, 0.2);
      S.fuse(g);
      decks.push({ x0: -5.4, x1: 5.4, d0: d, d1: d + len, y, top, g, dx: 0, dy: 0 });
      const balls = Array.from({ length: 6 }, (_, i) => {
        const b = S.group(S.scene, 0, -50, 0);
        S.shape(b, "ball", tones[i % 5], 0, 0, 0, 2);
        for (let j = 0; j < 4; j++) S.shape(b, "ring", "#ffffff", 0, 0, 0, 2.2, 2.2, 0.9, j * 0.8, j * 1.2, 0);
        S.fuse(b);
        return { b, x: 0, d: -99, v: 0 };
      });
      let next = 0;
      return {
        d,
        len,
        rise,
        play(dt) {
          next -= dt;
          if (next < 0) {
            next = [1.7, 1.25, 0.95][G.level];
            const b = balls.find((b) => b.d < d - 3);
            if (b) Object.assign(b, { x: (Math.random() - 0.5) * 8.4, d: d + len + 0.5, v: 4 });
          }
          for (const b of balls) {
            if (b.d < d - 3) continue;
            b.v = Math.min([8, 9.5, 11][G.level], b.v + dt * 5);
            b.d -= b.v * dt;
            const by = b.d > d ? top(b.d) + 1 : top(d) + 1 - (d - b.d) ** 2 * 0.8;
            b.b.position.set(b.x, by, -b.d);
            b.b.rotation.x += (b.v * dt) / 1;
            if (b.d < d - 3) b.b.position.y = -50;
          }
        },
        touch(p) {
          for (const b of balls)
            if (Math.hypot(p.x - b.x, p.d - b.d) < 0.95 + BODY && p.y < top(b.d) + 1.75) shove(p, (p.x - b.x) * 5, 5.5, -9);
        },
        guide(p) {
          let x = p.x,
            jump = false;
          for (const b of balls) {
            const far = b.d - p.d;
            if (far < -1 || far > 7) continue;
            if (Math.abs(b.x - p.x) < 1.9) {
              x = clamp(b.x + (p.x > b.x ? 2.5 : -2.5), -4.6, 4.6);
              if (Math.abs(x - b.x) < 1.7) x = b.x - Math.sign(b.x || 1) * 2.6;
              if (far < 2.2 && far > 0) jump = true;
            }
          }
          return { x, jump };
        },
      };
    },
  };
  // ---- lay the course ----------------------------------------------------
  deck(-7, 7, -6, 8, 0, "#ffd23d");
  const line = S.group(S.scene);
  for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) S.slab(line, (i + j) % 2 ? "#ffffff" : "#27336b", -6.5 + i, 0.02, -(1 + j), 1, 0.05, 1, 0.01);
  S.fuse(line, true);
  end = 8;
  const plan = [...mix(["sweep", "swing", "hop", "doors", "spin"]), "hill"];
  plan.forEach((kind, i) => {
    end += 1.1;
    const part = pads[kind](end, high, tones[i % 5]);
    marks.push({ d: end + 1, y: high });
    parts.push(part);
    end += part.len;
    high += part.rise || 0;
    if (kind !== "hill") {
      end += 1.1;
      deck(-4, 4, end, end + 3.4, high, "#ffffff");
      paws(end + 1.7, high);
      end += 3.4;
    }
  });
  marks[0] = { d: 4, y: 0 };
  end += 1;
  deck(-7, 7, end - 1, end + 13, high, "#ffd23d");
  const goal = end + 3;
  const arch = S.group(S.scene, 0, high, -goal);
  for (const s of [-1, 1]) {
    S.shape(arch, "tube", "#ff4f8f", s * 5.6, 2.4, 0, 1, 4.8, 1);
    S.shape(arch, "ball", "#ffffff", s * 5.6, 5, 0, 1.5);
  }
  S.slab(arch, "#ff4f8f", 0, 5.4, 0, 12.4, 1.7, 0.8, 0.3);
  S.fuse(arch);
  S.shape(arch, "plane", S.picture(S.sketch(1024, 160, (c) => {
    c.font = "128px Title";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#fff";
    c.fillText("PURR-FECT!", 512, 88);
  })), 0, 5.4, 0.46, 9.4, 1.46, 1);
  for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) S.slab(line, (i + j) % 2 ? "#ffffff" : "#27336b", -6.5 + i, high + 0.02, -(goal + j - 0.5), 1, 0.05, 1, 0.01);
  Props.gift(S, S.scene, -4.6, high, -(end + 11), 2, 1.8, 2, "#8a5cff", "#ffd23d", 0.3);
  Props.gift(S, S.scene, 4.8, high, -(end + 11.4), 1.7, 2.2, 1.7, "#38a9ff", "#ffffff", -0.3);
  const sea = S.shape(S.scene, "disc", S.mat("#ff9fd4", { rough: 0.2 }), 0, FLOOR, -end / 2, 260, 0.4, 260);
  sea.castShadow = false;
  const suds = S.group(S.scene);
  for (let i = 0; i < 150; i++) {
    const d = (i / 150) * (end + 50) - 18,
      side = i % 2 ? 1 : -1;
    S.shape(suds, "ball", i % 3 ? "#ffffff" : "#ffe0f4", side * (4 + ((i * 53) % 90) / 3), FLOOR + 0.2, -d, 1.4 + (i % 6) * 0.7).castShadow = false;
  }
  S.fuse(suds, true);
  const clouds = S.group(S.scene);
  for (let i = 0; i < 16; i++) {
    const x = (i % 2 ? 1 : -1) * (17 + ((i * 31) % 22)),
      y = 5 + ((i * 17) % 13),
      z = 10 - (i / 16) * (end + 40);
    for (const [a, b, r] of [[0, 0, 4], [2.2, -0.5, 3], [-2.3, -0.4, 3.1]]) S.shape(clouds, "ball", "#ffffff", x + a, y + b, z, r, r * 0.66, r * 0.7).castShadow = false;
  }
  S.fuse(clouds, true);
  // ---- the racers --------------------------------------------------------
  G.cast.forEach((p, i) => {
    p.rig = S.critter(p, 0.96);
    p.rig.root.rotation.order = "YXZ";
    Object.assign(p, {
      x: ((i % 4) - 1.5) * 2.9 + (i > 3 ? 0.9 : 0),
      d: i > 3 ? -3.4 : -1.2,
      y: 0,
      vx: 0,
      vy: 0,
      vd: 0,
      on: null,
      daze: 0,
      dive: 0,
      cool: 0,
      out: 0,
      safe: 0,
      mark: 0,
      done: 0,
      best: 0,
      coyote: 0,
      lane: ((i * 5) % 8) / 4 - 0.875,
      skill: Math.random(),
      face: [0, 1],
    });
  });
  const people = G.cast.filter((p) => !p.bot);
  const heard = (d) => people.some((p) => Math.abs(p.d - d) < 15);
  const views = [];
  const n = people.length,
    [cols, rows] = n < 2 ? [1, 1] : n < 3 ? [2, 1] : n < 5 ? [2, 2] : n < 7 ? [3, 2] : [4, 2];
  for (let i = 0; i < cols * rows; i++) {
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 220);
    S.scene.add(camera);
    const v = { p: people[i] || null, camera, at: null, rect: [(i % cols) / cols, Math.floor(i / cols) / rows, 1 / cols, 1 / rows] };
    // Anything between a window's camera and its cat is left out of that window.
    v.before = () => {
      const d = -v.at.look.z - 5;
      v.gone = [
        ...veils.filter((o) => o.at < d - 0.3 && o.at > d - 13).map((o) => o.g),
        ...G.cast.filter((q) => q !== v.p && q.d < d - 2.4 && q.d > d - 13).map((q) => q.rig.root),
      ].filter((g) => g.visible);
      for (const g of v.gone) g.visible = false;
    };
    v.after = () => v.gone.forEach((g) => (g.visible = true));
    views.push(v);
  }
  S.views = () => {
    if (!started) return null;
    for (const v of views) {
      const aspect = (S.W * v.rect[2]) / (S.H * v.rect[3]);
      if (v.camera.aspect === aspect) continue;
      v.camera.aspect = aspect;
      v.camera.fov = clamp(64 - aspect * 9, 44, 62);
      v.camera.updateProjectionMatrix();
    }
    return views;
  };
  function order() {
    return [...G.cast].sort((a, b) => (a.done || 99) - (b.done || 99) || b.best - a.best);
  }
  function film(dt, t) {
    const lead = order();
    const front = lead.find((p) => !p.done) || lead[0];
    let mid = 0;
    for (const v of views) {
      const p = v.p || front;
      const x = p.x * 0.55,
        y = Math.max(p.y, -1.5);
      let eye, look;
      if (p.done) {
        const a = t * 0.35 + p.slot;
        eye = [p.x + Math.sin(a) * 6, y + 3, -p.d + Math.cos(a) * 6];
        look = [p.x, y + 1.2, -p.d];
      } else {
        eye = [x, y + 5, -p.d + 8.4];
        look = [x, y + 0.9, -p.d - 5];
      }
      const k = v.at ? 1 - Math.exp(-dt * 7) : 1;
      v.at ??= { eye: new THREE.Vector3(), look: new THREE.Vector3() };
      v.at.eye.lerp(new THREE.Vector3(...eye), k);
      v.at.look.lerp(new THREE.Vector3(...look), k);
      v.camera.position.copy(v.at.eye);
      v.camera.lookAt(v.at.look);
      v.camera.updateMatrixWorld();
      mid += v.at.look.z / views.length;
    }
    // One set of shadows covers wherever people are.
    S.sun.position.set(-9, 24 + high, 12 + mid);
    S.sun.target.position.set(0, 0, mid);
    S.sun.target.updateMatrixWorld();
  }
  // ---- movement ----------------------------------------------------------
  function shove(p, x, up, d) {
    if (p.safe > 0 || p.out > 0 || p.done) return;
    p.vx = x;
    p.vd = d;
    p.vy = Math.max(p.vy, up);
    p.on = null;
    p.y += 0.08;
    p.daze = 0.75;
    p.safe = 0.5;
    p.dive = 0;
    if (heard(p.d)) G.sfx.bonk();
    G.buzz(p, 130);
    S.burst(p.x, p.y + 1, -p.d, { n: 12, color: ["#fff", "#ffd23d", p.color], speed: 4, up: 2, size: 0.24 });
  }
  function ground(p) {
    let best = null,
      top = -99;
    for (const c of decks) {
      const r = 0.24;
      if (p.d < c.d0 - r || p.d > c.d1 + r || p.x < c.x0 - r || p.x > c.x1 + r) continue;
      if (c.round && Math.hypot(p.x, p.d - c.at) > c.round + r) continue;
      const y = c.top ? c.top(p.d) : c.y;
      if (y <= p.y + 0.5 && y > top) {
        top = y;
        best = c;
      }
    }
    return best && { deck: best, y: top };
  }
  function live(p, dt) {
    p.safe -= dt;
    p.cool -= dt;
    p.daze -= dt;
    if (p.out > 0) {
      p.tap("a");
      p.tap("b");
      p.out -= dt;
      const m = marks[p.mark];
      if (p.out <= 0) Object.assign(p, { x: p.lane * 2, d: m.d, y: m.y + 3.5, drop: true, vx: 0, vy: 0, vd: 0, safe: 1.2, daze: 0, dive: 0, on: null });
      return;
    }
    if (p.on) p.drop = false;
    const free = p.daze <= 0 && !p.done && !p.drop;
    let ix = free ? p.pad.x : 0,
      id = free ? -p.pad.y : 0;
    const m = Math.hypot(ix, id);
    if (m > 1) {
      ix /= m;
      id /= m;
    }
    if (m > 0.15) p.face = [ix / (m > 1 ? 1 : m), id / (m > 1 ? 1 : m)];
    const grip = p.dive > 0 ? 0.6 : p.on ? 13 : p.daze > 0 ? 0.7 : 5;
    const k = 1 - Math.exp(-dt * grip);
    p.vx += (ix * RUN - p.vx) * k;
    p.vd += (id * RUN - p.vd) * k;
    p.coyote = p.on ? 0.11 : p.coyote - dt;
    if (p.tap("a") && free) p.keen = 0.13;
    p.keen = (p.keen || 0) - dt;
    if (p.keen > 0 && p.coyote > 0 && free) {
      p.vy = 10.4;
      p.vx += p.on?.dx || 0;
      p.on = null;
      p.coyote = p.keen = 0;
      p.y += 0.05;
      if (!p.bot) G.sfx.jump();
    }
    if (p.tap("b") && free && p.cool <= 0) {
      // A dive is a longer jump that ends on your tummy.
      p.dive = 0.55;
      p.cool = 1.3;
      p.vx = p.face[0] * 11.5;
      p.vd = p.face[1] * 11.5;
      p.vy = Math.max(p.vy, p.on ? 5 : 3.2);
      p.on = null;
      p.y += 0.05;
      if (!p.bot) G.sfx.dash();
    }
    p.dive -= dt;
    if (p.on) {
      p.x += p.on.dx * dt;
      if (p.on.w) {
        // Carried round by the record.
        const x = p.x,
          z = -(p.d - p.on.at),
          a = p.on.w * dt;
        p.x = x * Math.cos(a) + z * Math.sin(a);
        p.d = p.on.at - (z * Math.cos(a) - x * Math.sin(a));
      }
    }
    p.x += p.vx * dt;
    p.d += p.vd * dt;
    const g = ground(p);
    if (p.on && g && Math.abs(g.y - p.y) < 0.5) {
      p.y = g.y;
      p.vy = 0;
      p.on = g.deck;
    } else {
      p.on = null;
      p.vy -= 27 * dt;
      p.y += p.vy * dt;
      if (g && p.vy <= 0 && p.y <= g.y) {
        if (p.vy < -9 && !p.bot) G.sfx.land();
        p.y = g.y;
        p.vy = 0;
        p.on = g.deck;
        if (p.dive > -0.3 && p.dive < 0.55) p.daze = Math.max(p.daze, 0.16);
        p.dive = 0;
      }
    }
    if (p.y < FLOOR) {
      p.out = 1.1;
      p.falls = (p.falls || 0) + 1;
      p.lane = Math.random() * 1.6 - 0.8;
      if (heard(p.d)) G.sfx.splash();
      G.buzz(p, 260);
      S.burst(p.x, FLOOR + 0.3, -p.d, { n: 30, color: ["#ffffff", "#ffd3ee"], speed: 5, up: 9, size: 0.4, gravity: 13 });
      return;
    }
    if (p.done) return;
    for (const s of parts) if (p.d > s.d - 1 && p.d < s.d + s.len + 1) s.touch?.(p);
    p.best = Math.max(p.best, p.on ? p.d : 0);
    if (p.on) marks.forEach((m, i) => i > p.mark && p.d > m.d - 1.2 && (p.mark = i));
    if (p.d > goal && p.on) {
      p.done = clock;
      placed++;
      const points = [12, 10, 8, 7, 6, 5, 4, 3][placed - 1];
      p.score = 0;
      G.score(p, points, { x: p.x, y: p.y + 3, z: -p.d });
      G.buzz(p, 300);
      p.place = placed;
      S.burst(p.x, p.y + 2, -p.d, { n: 44, color: Props.wraps, speed: 7, up: 5, size: 0.26, life: 1.8, gravity: 7, flat: 0.35 });
      if (!p.bot || placed === 1) G.sfx.win();
      if (G.cast.every((q) => q.done || (q.bot && people.every((h) => h.done)))) G.extend(Math.min(G.left, 2.2));
    }
  }
  function pose(p, dt, t) {
    const v = Math.hypot(p.vx, p.vd);
    p.rig.root.visible = p.out <= 0 && !(p.safe > 0.5 && Math.sin(t * 34) > 0.3);
    p.rig.root.position.set(p.x, p.y, -p.d);
    const f = p.done ? [0, -1] : p.face;
    p.rig.turn(f[0], -f[1], Math.min(1, dt * 14));
    p.rig.root.rotation.x += ((p.dive > 0 ? -1.15 : 0) - p.rig.root.rotation.x) * Math.min(1, dt * 14);
    p.rig.animate(t, dt, { speed: p.on ? Math.min(9, v * 1.25) : 0, pose: p.done ? "cheer" : p.daze > 0.2 ? "stun" : !p.on ? "air" : "idle", happy: true });
  }
  const nth = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];
  const show = (p) =>
    G.view(p, p.done ? { l: "show", icon: ["🥇", "🥈", "🥉"][p.place - 1] || "🎉", title: nth[p.place - 1] + " place!", note: "Watch the others on the TV" } : { l: "stick", a: "JUMP", b: "DIVE", live: nth[order().indexOf(p)], mood: p.out > 0 ? "#ff9fd4" : undefined });
  return {
    seconds: 100,
    chips: false,
    unit: (p) => (p.done ? nth[p.place - 1] + " · " + p.done.toFixed(1) + "s" : Math.round((clamp(p.best, 0, goal) / goal) * 100) + "%"),
    keys: ["Arrow keys to run", "Space jumps. Shift dives", "Fall in and you pop back at the last paw print"],
    pads: () => G.cast.forEach(show),
    idle(dt, t) {
      if (started) film(dt, t);
      else {
        // Fly over the course while people read the rules.
        const d = (end / 2) * (1 - Math.cos(t * 0.24));
        S.cam(13, 11 + high * 0.6, -d + 9, 0, 0.6 + high * 0.4, -d - 6);
        S.sun.position.set(-9, 24, 12 - d);
        S.sun.target.position.set(0, 0, -d);
        S.sun.target.updateMatrixWorld();
        for (const s of parts) s.play?.(dt);
        clock += dt;
      }
      for (const p of G.cast) pose(p, dt, t);
    },
    go() {
      started = true;
      clock = 0;
      film(1, 0);
    },
    play(dt, t) {
      clock += dt;
      for (const s of parts) s.play?.(dt);
      for (const p of G.cast) live(p, dt);
      for (let i = 0; i < G.cast.length; i++)
        for (let j = i + 1; j < G.cast.length; j++) {
          const a = G.cast[i],
            b = G.cast[j];
          if (a.out > 0 || b.out > 0 || Math.abs(a.y - b.y) > 1.4) continue;
          const dx = b.x - a.x,
            dd = b.d - a.d,
            r = Math.hypot(dx, dd) || 0.01;
          if (r > 1.05) continue;
          const push = (1.05 - r) * 0.5;
          a.x -= (dx / r) * push;
          a.d -= (dd / r) * push;
          b.x += (dx / r) * push;
          b.d += (dd / r) * push;
          // Landing a dive on somebody bowls them over.
          for (const [p, q, s] of [[a, b, 1], [b, a, -1]]) if (p.dive > 0.05 && q.dive <= 0) shove(q, ((dx * s) / r) * 8, 4, ((dd * s) / r) * 8);
        }
      for (const p of G.cast) {
        pose(p, dt, t);
        show(p);
      }
      film(dt, t);
    },
    end() {
      // Anyone still running scores by how far they got.
      for (const p of G.cast) if (!p.done) p.score = Math.min(2, Math.floor((clamp(p.best, 0, goal) / goal) * 3));
    },
    bot(p, dt) {
      if (p.done || p.out > 0) return;
      const s = parts.find((s) => p.d < s.d + s.len + 0.6 && p.d > s.d - 2.6);
      const want = s?.guide?.(p) || { x: p.lane * 2 };
      // Hop the little gaps between sections.
      const gap = p.on && p.on.home == null && !p.on.round && p.on.d1 - p.d < 0.75 && !(s && p.d > s.d && s.guide && p.on.d1 < s.d + s.len - 1);
      p.think -= dt;
      if (p.think < 0) {
        p.think = 0.5 + Math.random();
        // Everybody has a wobble now and then.
        p.wob = Math.random() < [0.22, 0.12, 0.05][G.level] ? 0.25 + Math.random() * 0.4 : 0;
      }
      p.wob = (p.wob || 0) - dt;
      const pace = [0.76, 0.88, 0.98][G.level] - p.skill * 0.08;
      p.pad.x = clamp((want.x - p.x) * 0.9, -1, 1);
      p.pad.y = want.wait || p.wob > 0 ? (want.wait ? 0.02 : -0.25) : -pace;
      if ((want.jump || gap) && p.on) p.hit("a");
    },
    draw(pen, W, H) {
      if (!started) return;
      const list = order();
      for (const v of views) {
        const [fx, fy, fw, fh] = v.rect,
          x = fx * W,
          y = fy * H,
          w = fw * W,
          h = fh * H,
          k = clamp(Math.min(h / 620, w / 700), 0.6, 1.3);
        pen.save();
        pen.beginPath();
        pen.rect(x, y, w, h);
        pen.clip();
        for (const q of G.cast) {
          if (q === v.p || q.out > 0 || (v.p && q.d < v.p.d - 2.4)) continue;
          const s = new THREE.Vector3(q.x, q.y + 2.75, -q.d).project(v.camera);
          if (s.z > 1 || Math.abs(s.x) > 1.1 || Math.abs(q.d - v.at.look.z * -1) > 40) continue;
          Stage.text(q.name, x + ((s.x + 1) / 2) * w, y + ((1 - s.y) / 2) * h, clamp(34 - Math.hypot(q.d - (v.p?.d ?? q.d)) * 0.8, 15, 26) * k, q.color);
        }
        if (v.p) {
          if (Stage.mine(v.p) && !(v.p.out > 0)) {
            const s = new THREE.Vector3(v.p.x, v.p.y + 2.9, -v.p.d).project(v.camera);
            Stage.you(x + ((s.x + 1) / 2) * w, y + ((1 - s.y) / 2) * h);
          }
          const at = list.indexOf(v.p);
          // Keep clear of the clock in the middle of the screen.
          const top = y + 58 * k,
            side = x + (!fy && fx === 0.5 ? 84 : 26 * k);
          Stage.text(nth[at], side, top, 74 * k, ["#ffd23d", "#e8f0ff", "#ffb27a"][at] || "#ffffff", "left");
          Stage.text(v.p.name, side + 2 * k, top + 52 * k, 27 * k, v.p.color, "left");
          if (v.p.out > 0) Stage.text("Splash!", x + w / 2, y + h * 0.42, 74 * k, "#ffffff");
          else if (v.p.done) Stage.text(nth[v.p.place - 1] + " place!", x + w / 2, y + h * 0.24, 80 * k, "#ffdf17");
          else if (clock < 2.6) Stage.text("Run to the arch!", x + w / 2, y + h * 0.3, 46 * k, "#ffffff");
        } else Stage.text("Bubble cam", x + 26 * k, y + 40 * k, 30 * k, "#ffffff", "left");
        pen.restore();
      }
      pen.fillStyle = "#14204a";
      if (cols > 1) for (let i = 1; i < cols; i++) pen.fillRect((i / cols) * W - 3, 0, 6, H);
      if (rows > 1) pen.fillRect(0, H / 2 - 3, W, 6);
      // Who is where along the course.
      const bw = Math.min(520, W * 0.36),
        bx = W / 2 - bw / 2,
        by = rows > 1 ? H / 2 - 9 : 108;
      Stage.panel(bx - 12, by - 2, bw + 24, 20, "#14204ad9", 10);
      for (const p of [...list].reverse()) {
        const f = clamp((p.done ? goal : p.d) / goal, 0, 1);
        pen.beginPath();
        pen.arc(bx + f * bw, by + 8, p.bot ? 9 : 13, 0, 7);
        pen.fillStyle = p.color;
        pen.fill();
        pen.lineWidth = 3;
        pen.strokeStyle = "#fff";
        pen.stroke();
      }
    },
    debug: { parts, decks, marks, goal, plan },
  };
});
