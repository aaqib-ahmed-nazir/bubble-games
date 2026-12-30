// Vacuum Panic AR: a toy house all round you, fish to grab and vacuums to jump
// on. See ar.js for what a game gives back.
const VacAR = (E) => {
  const { S, set, sfx, rand, any, clamp, casts, burst, float, steer, stick, cats } = E,
    { king } = Vacs(S),
    house = Rooms(S, set),
    ROUND = 90,
    // When each room opens, and in which order, going out both ways.
    OPENS = [0, 14, 28, 42, 56],
    ORDER = [0, 1, 4, 2, 3],
    vacs = [],
    food = [];
  let me,
    nextFish = 0,
    stars = 0,
    rooms = 0;
  function drop(x, z, gold, from, star) {
    const g = casts[star ? "star" : gold ? "prize" : "fish"].clone();
    set.add(g);
    // Some land up on the furniture. Only you are brave enough to climb.
    food.push({ g, x, z, y: house.ground(x, z, 9) % 9, gold, star, t: 0, from });
  }
  function scatter(star, room) {
    const open = house.list.filter((o) => o.open);
    // Usually near you, so there is always something to run for.
    room ??= Math.random() < Math.max(0.1, 0.45 - E.level * 0.05) ? house.nearest(me.x, me.z) : any(open);
    for (let i = 0; i < 20; i++) {
      const a = rand(0, 7),
        d = Math.sqrt(Math.random()) * (house.R - 0.8),
        at = { x: room.x + Math.sin(a) * d, z: room.z + Math.cos(a) * d },
        was = { ...at };
      if (E.things.some((o) => Math.hypot(o.block.x - at.x, o.block.z - at.z) < 1.7)) continue;
      // Clear of furniture, or right on top of it.
      const high = house.ground(at.x, at.z, 9) > 0;
      if (!high) house.shove(at, 0.7);
      if (high || Math.hypot(at.x - was.x, at.z - was.z) < 0.01) return drop(at.x, at.z, Math.random() < (high ? 0.4 : 0.1), null, star);
    }
  }
  function unlock() {
    const room = house.list[ORDER[rooms++]];
    house.open(room.i);
    if (rooms === 1) return;
    sfx.power();
    navigator.vibrate?.(80);
    E.toward(room.name, room.a);
    // First one there gets the best of it.
    for (let i = 0; i < 3; i++) scatter(false, room);
    for (const f of food.slice(-3)) {
      set.remove(f.g);
      food.splice(food.indexOf(f), 1);
      drop(f.x, f.z, true);
    }
    for (let i = 0; i < 3; i++) burst(room.x + rand(-5, 5), 2, room.z + rand(-5, 5), ["#ff5ca8", "#ffd23d", "#4cc3ff", "#ffffff"], 20);
  }
  function join(kind) {
    const v = kind === "king" ? king(set) : { g: S.group(set).add(casts[kind].clone()) };
    // They come out of the newest room.
    const home = house.list[ORDER[rooms - 1]];
    let x, z;
    // On open floor, and never on top of you.
    for (let i = 0; i < 20; i++) {
      [x, z] = home.at(rand(-4, 4), rand(-3, 4));
      if (!house.shove({ x, z }, 1.2) && Math.hypot(x - me.x, z - me.z) > 5) break;
    }
    Object.assign(v, { kind, x, z, yaw: -home.a, detour: 0, side: 1, slowed: 0, do: "hunt", t: 0, age: 0, wait: 2, full: 0 });
    v.size = kind === "king" ? 0.52 : 1;
    v.r = kind === "king" ? 1.7 : 1.1;
    v.pace = { robot: 2.7, gold: 3.7, king: 3.2 }[kind] * Math.min(2, 1 + (E.level - 1) * 0.08);
    vacs.push(v);
    sfx.whirr();
    if (kind === "king") {
      sfx.alert();
      float("THE VACUUM KING!");
    }
  }
  const fence = (o, r) => E.fence(house, o, r);
  const free = (p) => !p.inside && p.safe <= 0;
  // The star makes a cat enormous for a while. Then the vacuums run away.
  const big = (p) => p.giant > 0;
  // Friends go for the nearest fish and run when a vacuum gets close.
  function think(p, dt) {
    let x = 0,
      z = 0;
    // Whatever is up on the furniture is left for you.
    const near = food.filter((f) => f.t > 0.3 && f.y < 0.5).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[p.slot % 2 && food.length > 3 ? 1 : 0];
    if (near) {
      const to = house.way(p.x, p.z, near);
      [x, z] = [to.x - p.x, to.z - p.z];
    }
    // Stuck behind something: hop and go round.
    if (Math.hypot(p.x - p.px, p.z - p.pz) < dt * 1.2) p.stuck += dt;
    else p.stuck = Math.max(0, p.stuck - dt * 0.5);
    [p.px, p.pz] = [p.x, p.z];
    if (p.stuck > 0.35) {
      p.stuck = 0;
      p.detour = 0.7;
      p.leap = true;
    }
    if ((p.detour -= dt) > 0) [x, z] = [x * 0.3 - z, z * 0.3 + x];
    const len = Math.hypot(x, z) || 1;
    x /= len;
    z /= len;
    for (const v of vacs) {
      const dx = p.x - v.x,
        dz = p.z - v.z,
        d = Math.hypot(dx, dz) || 1;
      if (v.do === "dizzy" || big(p) || d > 3.6 + v.r) continue;
      const fear = (3.6 + v.r - d) * 0.9;
      // Sideways as well as back, so nobody gets stuck in front of one.
      x += ((dx - dz * 0.7) / d) * fear;
      z += ((dz + dx * 0.7) / d) * fear;
      if (v.do === "charge" && d < v.r + 1.9 && Math.random() < dt * (2 + E.level)) p.leap = true;
    }
    const n = Math.max(1, Math.hypot(x, z));
    // Slower than you, so a child can win. They improve as you do.
    const pace = Math.min(1, 0.5 + E.level * 0.05);
    return [(x / n) * pace, (z / n) * pace];
  }
  function run(p, dt) {
    p.safe -= dt;
    p.giant -= dt;
    p.size += ((big(p) ? 1.9 : 1) - p.size) * Math.min(1, dt * 8);
    p.rig.root.visible = p.safe <= 0 || Math.sin(E.time * 26) > -0.4;
    if (p.inside) {
      const v = p.inside;
      p.gone += dt;
      // In she goes. A moment later, out she pops.
      const k = Math.min(1, p.gone / 0.35);
      p.x += (v.x - p.x) * k;
      p.z += (v.z - p.z) * k;
      p.y = 0.4 + Math.sin(k * Math.PI) * 1.2;
      p.rig.root.scale.setScalar(Math.max(0.001, (1 - k) / 15));
      p.rig.root.rotation.y += dt * 20;
      if (p.gone > 1.7) {
        p.inside = null;
        v.full--;
        p.safe = 2.2;
        p.vy = 13;
        const out = house.nearest(p.x, p.z),
          a = Math.atan2(out.x - p.x, out.z - p.z) + rand(-0.6, 0.6);
        p.vx = Math.sin(a) * 8;
        p.vz = Math.cos(a) * 8;
        p.y = 1;
        p.air = true;
        p.rig.root.scale.setScalar(1 / 15);
        burst(p.x, 1.4, p.z, ["#cfcae0", "#ffffff"], 18);
        sfx.jump();
        if (p.me) sfx.pop(3);
      }
    } else {
      E.walk(house, p, ...(p.me ? steer() : think(p, dt)), dt);
      for (const f of [...food]) {
        if (f.t < 0.3 || Math.hypot(f.x - p.x, f.z - p.z) > 1.25 * p.size || Math.abs(p.y - f.y) > 1.7) continue;
        food.splice(food.indexOf(f), 1);
        set.remove(f.g);
        if (f.star) {
          p.giant = 6;
          burst(f.x, 1.4, f.z, ["#ffe14d", "#ffffff", p.color], 36);
          sfx.power();
          if (p.me) navigator.vibrate?.(120);
          float(p.me ? "GIANT CAT!" : p.name + " is huge!", p.me ? null : p);
          continue;
        }
        p.score += f.gold ? 3 : 1;
        burst(f.x, f.y + 1, f.z, [f.gold ? "#ffc21c" : "#4cc3ff", "#ffffff"], f.gold ? 16 : 7);
        if (!p.me) continue;
        float(f.gold ? "+3" : "+1", p);
        f.gold ? sfx.ding() : sfx.coin();
        navigator.vibrate?.(15);
      }
    }
    const speed = Math.hypot(p.vx, p.vz);
    p.rig.root.position.set(p.x, p.y, p.z);
    if (!p.inside) p.rig.root.scale.setScalar(p.size / 15);
    if (speed > 0.6 && !p.inside) p.rig.turn(p.vx, p.vz, Math.min(1, dt * 14));
    p.rig.animate(E.time, dt, { speed: p.inside ? 0 : speed, pose: p.air || p.inside ? "air" : "idle", happy: p.score > 0 });
  }
  function suck(v, p) {
    p.inside = v;
    p.gone = 0;
    v.full++;
    v.do = "hunt";
    v.t = 0;
    v.wait = 2;
    const lost = Math.min(p.me ? 2 + E.level : 3, p.score);
    p.score -= lost;
    for (let i = 0; i < lost; i++) {
      const at = { x: p.x + rand(-3, 3), z: p.z + rand(-3, 3) };
      fence(at, 0.7);
      drop(at.x, at.z, false, { x: p.x, z: p.z });
    }
    burst(p.x, 1, p.z, ["#cfcae0", p.color, "#ffffff"], 20);
    sfx.splat();
    if (!p.me) return float("Slurp!", p);
    navigator.vibrate?.(250);
    sfx.sad();
    float(any(["HOOVERED!", "SLURP!", "COOKED!"]));
  }
  function stomp(v, p) {
    if (!big(p)) p.vy = 12;
    if (p.me) p.score += 2;
    v.do = "dizzy";
    v.t = 0;
    v.wait = 3;
    burst(v.x, 1.4, v.z, ["#ffd23d", "#ffffff", "#ff3046"], 24);
    sfx.bonk();
    if (!p.me) return;
    float("BONK! +2", p);
    sfx.ding();
    navigator.vibrate?.(60);
  }
  function drive(v, dt) {
    v.t += dt;
    v.age += dt;
    // The better you get, the more of them come after you.
    const range = (p) => Math.hypot(p.x - v.x, p.z - v.z) * (p.me ? Math.max(0.4, 1.08 - E.level * 0.08) : 1),
      prey = cats.filter((p) => free(p) && !big(p)).sort((a, b) => range(a) - range(b))[0];
    let speed = 0;
    if (v.do === "dizzy") {
      v.yaw += dt * 11 * Math.max(0, 1 - v.t / v.wait);
      if (v.t > v.wait) Object.assign(v, { do: "hunt", t: 0, wait: 1.5 });
    } else if (v.do === "charge") {
      speed = 10.5;
      if (v.t > 0.85) Object.assign(v, { do: "hunt", t: 0, wait: rand(1.4, 2.8) });
    } else if (prey) {
      const to = house.way(v.x, v.z, prey),
        // Round the furniture, not into it.
        want = Math.atan2(to.x - v.x, to.z - v.z) + ((v.detour -= dt) > 0 ? v.side * 1.25 : 0),
        d = Math.atan2(Math.sin(want - v.yaw), Math.cos(want - v.yaw)),
        far = Math.hypot(prey.x - v.x, prey.z - v.z);
      v.yaw += clamp(d, -dt * 3, dt * 3);
      if (v.do === "rev") {
        if (v.t > Math.max(0.35, 0.68 - E.level * 0.03)) {
          Object.assign(v, { do: "charge", t: 0 });
          sfx.dash();
        }
      } else {
        speed = v.pace;
        if (v.t > v.wait && Math.abs(d) < 0.4 && far < 8 && to === prey) {
          Object.assign(v, { do: "rev", t: 0 });
          sfx.whirr();
        }
      }
    }
    speed *= house.feel(v.x, v.z).slow;
    const from = [v.x, v.z];
    v.x += Math.sin(v.yaw) * speed * dt;
    v.z += Math.cos(v.yaw) * speed * dt;
    if (fence(v, v.r * 0.8) && v.do === "charge") {
      Object.assign(v, { do: "hunt", t: 0, wait: 2 });
      sfx.bonk();
      burst(v.x, 0.6, v.z, ["#cfcae0"], 6);
    }
    if (v.do === "hunt" && speed && Math.hypot(v.x - from[0], v.z - from[1]) < speed * dt * 0.5) {
      if ((v.slowed += dt) > 0.2) Object.assign(v, { slowed: 0, detour: rand(0.7, 1.2), side: v.detour > -0.6 ? -v.side : v.side });
    } else v.slowed = 0;
    for (const w of vacs) {
      const dx = v.x - w.x,
        dz = v.z - w.z,
        q = Math.hypot(dx, dz) || 0.01;
      if (w === v || q > v.r + w.r) continue;
      v.x += (dx / q) * (v.r + w.r - q) * 0.5;
      v.z += (dz / q) * (v.r + w.r - q) * 0.5;
    }
    const shiver = v.do === "rev" ? Math.sin(v.t * 60) * 0.12 : 0,
      gulp = v.full ? 1 + Math.sin(E.time * 18) * 0.07 : 1,
      grow = v.size * Math.min(1, v.age * 2 + 0.01);
    v.g.position.set(v.x + shiver, v.do === "dizzy" ? Math.abs(Math.sin(v.t * 9)) * 0.15 : 0, v.z);
    v.g.rotation.set(v.do === "charge" ? 0.1 : v.do === "rev" ? -0.16 : 0, v.yaw, v.do === "dizzy" ? Math.sin(v.t * 9) * 0.16 : 0);
    v.g.scale.set(grow * gulp, grow * (v.do === "dizzy" ? 0.7 : gulp), grow * gulp);
    if (v.hose) Vacs.wave(v, v.age);
    if (v.do === "dizzy" || v.age < 0.8) return;
    for (const p of cats) {
      if (!free(p) || Math.hypot(p.x - v.x, p.z - v.z) > v.r + 0.45 * p.size) continue;
      if (big(p)) return stomp(v, p);
      if (v.kind !== "king" && p.air && p.y > 0.5 && p.vy < 2) return stomp(v, p);
      if (p.y < (v.kind === "king" ? 2.4 : 0.7)) return suck(v, p);
    }
  }
  function graze(dt) {
    nextFish -= dt;
    if (nextFish < 0 && food.length < 5 + rooms * 3 && phase === "play") {
      scatter();
      nextFish = rand(0.25, 0.6);
    }
    for (const f of food) {
      f.t += dt;
      const k = Math.min(1, f.t * 3),
        from = f.from || f;
      f.g.position.set(from.x + (f.x - from.x) * k, f.y + 0.85 + Math.sin(k * Math.PI) * (f.from ? 2.4 : 0.6) + Math.sin(E.time * 3 + f.x) * 0.12, from.z + (f.z - from.z) * k);
      f.g.rotation.y = E.time * (f.star ? 3 : 1.8) + f.x;
      f.g.scale.setScalar(k * (f.gold ? 1.25 : 1));
    }
  }
  function play(dt) {
    const gone = ROUND - E.left,
      due = ["robot", E.level > 2 ? "gold" : "robot", "gold", E.level > 4 ? "gold" : "robot", "king", "gold", "king"],
      at = [0.5, 15, 29, 43, 57, 64, 72],
      most = E.level > 6 ? 7 : E.level > 3 ? 6 : 5;
    if (rooms < 5 && gone > OPENS[rooms]) unlock();
    if (stars < 2 && gone > [20, 60][stars]) {
      stars++;
      scatter(true);
      sfx.ding();
    }
    if (vacs.length < most && gone > at[vacs.length]) join(due[vacs.length]);
    for (const p of cats) run(p, dt);
    for (const v of vacs) drive(v, dt);
    if (E.left > 0) return;
    for (const v of vacs.splice(0)) {
      burst(v.x, 1, v.z, ["#d32f5c", "#ffd23d", "#ffffff"], 20);
      set.remove(v.g);
    }
    for (const f of food.splice(0)) set.remove(f.g);
    for (const p of cats) p.inside = null;
    for (const p of cats) p.inside = null;
    for (const p of cats) p.inside = null;
    cats.sort((a, b) => b.score - a.score);
    E.end("TIME!");
    E.podium(house);
  }
  // Everyone back to their places.
  function reset() {
    me = cats[0];
    for (const v of vacs.splice(0)) set.remove(v.g);
    for (const f of food.splice(0)) set.remove(f.g);
    cats.forEach((p, i) => Object.assign(p, { x: [0, -2.6, 2.6, 0][i], z: [4, 2.2, 2.6, 0][i] - E.H, px: 0, pz: 0, stuck: 0, detour: 0, safe: 0, giant: 0, size: 1, inside: null }));
    E.left = ROUND;
    nextFish = stars = rooms = 0;
    house.shut();
    unlock();
    for (let i = 0; i < 6; i++) scatter();
  }
  return {
    title: "Vacuum Panic AR",
    intro: "A toy house is about to pop up <b>all around you</b>. <b>Turn</b> to follow your cat from room to room. Climb, grab the most fish, and <b>jump</b> on the vacuums!",
    place: "Stand in the middle. The house will grow all around you",
    song: "course7",
    saves: ["bubble-ar-level", "bubble-ar-fish"],
    solids: house.solids,
    home: house.list[0],
    // Real things can go anywhere there is floor.
    fits: (x, z) => !house.keep({ x, z }, 0),
    clear(x, z) {
      for (const f of [...food])
        if (Math.hypot(f.x - x, f.z - z) < 1.7) {
          set.remove(f.g);
          food.splice(food.indexOf(f), 1);
        }
    },
    reset,
    play,
    animate(dt) {
      graze(dt);
      house.animate(dt, E.time);
    },
    points: () => "🐟 " + me.score,
    tag(p, best) {
      p.tag.textContent = (best && p.score === best ? "👑 " : "") + p.name + (p.me ? "" : " " + p.score);
      return !p.inside;
    },
    result(level) {
      const won = cats[0] === me;
      return {
        won,
        title: won ? "You win!" : "So close!",
        next: "The vacuums are faster!",
        score: me.score,
        text: `I caught ${me.score} fish on level ${level} of Vacuum Panic AR. There is a whole toy house on my floor. Beat me:`,
        row: (p) => "🐟 " + p.score,
      };
    },
  };
};
