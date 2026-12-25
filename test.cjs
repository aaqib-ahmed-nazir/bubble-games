const test = require("node:test"),
  assert = require("node:assert/strict");
const { fork } = require("node:child_process"),
  { once } = require("node:events");
const WS = require("ws"),
  vm = require("node:vm"),
  fs = require("node:fs");
test(
  "eight unique drivers, steering, full room, reconnect and cleanup",
  { timeout: 10000 },
  async (t) => {
    const port = 34000 + Math.floor(Math.random() * 5000);
    const server = fork("./server.cjs", {
      silent: true,
      env: { ...process.env, PORT: port },
    });
    t.after(() => server.kill());
    await once(server.stdout, "data");
    async function connect(m) {
      const ws = new WS("ws://127.0.0.1:" + port);
      t.after(() => ws.terminate());
      await once(ws, "open");
      ws.send(JSON.stringify(m));
      return [ws, JSON.parse((await once(ws, "message"))[0])];
    }
    const [host, { code, qr, url }] = await connect({ type: "host" });
    assert.match(qr, /^data:image\/png/);
    const png = require("pngjs").PNG.sync.read(
      Buffer.from(qr.split(",")[1], "base64"),
    );
    const decoded = require("jsqr")(png.data, png.width, png.height);
    assert.equal(decoded.data, url);
    assert.equal(new URL(decoded.data).pathname, "/" + code);
    assert.equal(
      (await fetch("http://127.0.0.1:" + port + "/" + code)).status,
      200,
    );
    const join = (i) =>
      connect({ type: "join", id: "controller" + i, name: "Racer " + i, code });
    const [first, firstDriver] = await join(0);
    const [, duplicate] = await connect({
      type: "join",
      id: "duplicate0",
      name: "RACER   0",
      code,
    });
    assert.match(duplicate.error, /already racing/);
    const moved = once(first, "close");
    const [replacement, same] = await join(0);
    assert.equal(same.slot, firstDriver.slot);
    assert.notEqual(same.slot, 0);
    assert.equal((await moved)[0], 4001);
    const removed = once(replacement, "close");
    host.send(JSON.stringify({ type: "remove", id: same.id }));
    assert.equal((await removed)[0], 4002);
    const [cat, selected] = await connect({
      type: "join",
      id: "catplayer",
      name: "Kit",
      character: 0,
      code,
    });
    assert.equal(selected.slot, 0);
    const [, taken] = await connect({
      type: "join",
      id: "othercat",
      name: "Sam",
      character: 0,
      code,
    });
    assert.match(taken.error, /taken/);
    const removedCat = once(cat, "close");
    host.send(JSON.stringify({ type: "remove", id: selected.id }));
    await removedCat;
    let phones = [],
      seats = [];
    for (let i = 0; i < 8; i++) {
      const [phone, player] = await join(i);
      assert.equal(seats.includes(player.slot), false);
      assert.equal(player.slot === 0, i === 7);
      seats.push(player.slot);
      phones.push(phone);
    }
    assert.equal((await join(9))[1].error, "Room full");
    const input = once(host, "message");
    phones[5].send(
      JSON.stringify({
        type: "input",
        turn: 1,
        use: true,
        gas: true,
        drift: true,
      }),
    );
    assert.deepEqual(JSON.parse((await input)[0]), {
      type: "input",
      turn: 1,
      use: true,
      gas: true,
      brake: false,
      auto: false,
      drift: true,
      id: "controller5",
    });
    let phase = once(phones[0], "message");
    host.send(JSON.stringify({ type: "phase", phase: "race" }));
    await phase;
    let leave = once(host, "message");
    phones[2].close();
    await leave;
    assert.equal((await join(2))[1].slot, seats[2]);
    assert.match((await join(10))[1].error, /underway/);
    let closed = once(phones[0], "close");
    host.close();
    await closed;
  },
);
test("each course completes with eight karts and finite physics", () => {
  const source = fs.readFileSync("./public/game.js", "utf8");
  vm.runInNewContext(
    source +
      `
 let course;for(course=0;course<tracks.length;course++){
 makeRoad(tracks[course].at(-1))
 elapsed=-3;nextNote=-3;objects=[];effects=[];finished=[]
 drivers=Array.from({length:8},(_,slot)=>({slot,d:-50*slot,v:0,side:0,heading:0,charge:0,lane:0,item:slot%4+1,spin:0,shield:0,boost:0,treats:0,skill:.92,bot:true}))
 for(let i=0;i<90*120&&finished.length<8;i++)step(1/90)
 assert.equal(finished.length,8)
 assert.ok(drivers.every(p=>Number.isFinite(p.lane)&&Math.abs(p.lane)<=EDGE&&p.d>=lengthOfLap*laps))
 }`,
    { assert, laps: 3, players: new Map(), tone() {} },
  );
});
test("tilt calibration works in both landscape orientations, including wraparound", () => {
  const source = fs.readFileSync("public/tilt.js", "utf8");
  vm.runInNewContext(
    source +
      `
 for(const side of [90,-90]){
 const center=gravityAngle(0,side)
 assert.equal(Math.abs(steering(gravityAngle(2,side),center)),0)
 assert.ok(steering(gravityAngle(-15*Math.sign(side),side),center)>.35)
 assert.ok(steering(gravityAngle(15*Math.sign(side),side),center)<-.35)
 }
 assert.equal(gravityAngle(0,0),null)
 assert.equal(steering(-Math.PI+.01,Math.PI-.01),0)
 assert.equal(steering(1,0),1)
 `,
    { assert },
  );
});
test("gas, steering, drift release and braking control a human kart", () => {
  vm.runInNewContext(
    fs.readFileSync("public/game.js", "utf8") +
      `
 makeRoad(tracks[0].at(-1))
 const input={online:true,turn:0,gas:false}
 const p={id:'phone',v:0,d:0,side:0,heading:0,lane:0,charge:0,boost:0,boosts:0,spin:0,shield:0,treats:0}
 players.set('phone',input);drivers=[p];objects=[];effects=[];elapsed=0
 function run(n){for(let i=0;i<n;i++)step(.01)}
 run(100);assert.equal(p.d,0)
 input.gas=true;run(120);assert.ok(p.v>130)
 input.drift=true;input.turn=.4;run(55);assert.ok(p.lane>5)
 input.drift=false;input.turn=0;run(1);assert.ok(p.boost>0)
 input.brake=true;run(100);assert.ok(p.v<1)
 input.online=false;input.auto=true;const stopped=p.d;run(100)
 assert.equal(p.v,0);assert.equal(stopped,p.d)
 `,
    { assert, course: 0, players: new Map(), tone() {}, laps: 3 },
  );
});
test("shared box grants separate rolls, all twelve items activate and triple turbo counts down", () => {
  vm.runInNewContext(
    fs.readFileSync("public/game.js", "utf8") +
      `
 makeRoad(tracks[0].at(-1))
 drivers=[0,1].map(slot=>({slot,id:slot,rank:slot+1,v:0,d:80,lane:0,side:0,item:0,spin:0,shield:0,heading:0,boost:0,treats:0,boosts:0,spins:0,meows:0}))
 objects=[{type:'box',d:80,lane:0}];effects=[];elapsed=1
 step(.01)
 for(const p of drivers){assert.ok(p.roll>0);const held=p.item;use(p);assert.equal(p.item,held)}
 assert.equal(items.length,13);assert.equal(itemTips.length,items.length);
 for(let i=1;i<items.length;i++){
 const p=drivers[1];p.item=i;p.roll=0;p.charges=3;p.spin=0;use(p)
 if(i===5){assert.equal(p.charges,2);use(p);use(p)}
 assert.equal(p.item,0)
 }
 // Nine Lives should never shorten an active five second shield.
 assert.equal(drivers[1].shield,5)
 assert.equal(drivers[1].boost,4)
 drivers[1].shield=0;drivers[1].boost=0;drivers[1].item=10;use(drivers[1])
 assert.equal(drivers[1].shield,4)
 assert.equal(drivers[1].boost,3.8)
 `,
    {
      course: 0,
      assert,
      players: new Map([
        [0, { online: true }],
        [1, { online: true }],
      ]),
      laps: 1,
      tone() {},
    },
  );
});
test("each circuit has four clear lanes, a continuous surface and three usable jumps", () => {
  vm.runInNewContext(
    fs.readFileSync("public/game.js", "utf8") +
      `
    for(course=0;course<tracks.length;course++){
      makeRoad(tracks[course].at(-1))
      objects=courseObjects()
      assert.equal(LANES.length,4)
      assert.deepEqual(objects.filter(o=>o.type==="box").slice(0,4).map(o=>o.lane),LANES)
      for(const side of [-98,98]){
        for(let i=0;i<lengthOfLap;i+=5){
          const a=surface(i,side),b=surface(i+5,side)
          assert.ok((b.x-a.x)*Math.cos(a.a)+(b.y-a.y)*Math.sin(a.a)>0,"Fold in "+tracks[course][0])
          assert.ok(Math.abs(b.h-a.h)<5)
        }
        assert.ok(Math.abs(surface(0,side).h-surface(lengthOfLap,side).h)<1e-6)
      }
      const ramps=objects.filter(o=>o.type==="ramp")
      assert.equal(ramps.length,3)
      for(const ramp of ramps)for(const speed of [90,200,310]){
        const p={lane:ramp.lane,d:ramp.d-RAMP_LENGTH-1,v:speed,boost:0,boosts:0,bot:true}
        let peak=0
        effects=[]
        for(let i=0;i<170;i++){
          jump(p,1/90,p.v/90)
          p.d+=p.v/90
          peak=Math.max(peak,p.lift)
        }
        assert.ok(peak>RAMP_HEIGHT)
        assert.equal(p.lift,0)
        assert.equal(p.boosts,1)
      }
    }`,
    { assert, course: 0 },
  );
});
test("Bubble uses a CPU seat only when available and never adds a viewport", () => {
  vm.runInNewContext(
    fs.readFileSync("public/game.js", "utf8") +
      `
 const players=new Map([["phone",{slot:1,name:"Sam"}]])
 let cpu=0
 assert.equal(makeGrid().length,1)
 assert.equal(drivers[0].slot,1)
 cpu=2
 assert.equal(makeGrid().filter(p=>!p.bot).length,1)
 assert.ok(drivers.some(p=>p.slot===0&&p.bot&&p.name==="Bubble"))
 players.set("other",{slot:0,name:"Kim"})
 assert.equal(makeGrid().filter(p=>p.slot===0).length,1)
 assert.equal(drivers.filter(p=>!p.bot).length,2)
 `,
    { assert },
  );
});

function raceTest(name, body) {
  test(name, () => {
    const source = fs.readFileSync("public/game.js", "utf8");
    vm.runInNewContext(
      source +
        `
    const input={id:"remote",slot:0,online:true,turn:0,gas:false}
    const players=new Map([[input.id,input]])
    let course=0,laps=1,cpu=0
    const tone=()=>{},requestAnimationFrame=()=>{},cancelAnimationFrame=()=>{},buildRace=()=>{}
    resetRace()
    const p=drivers[0]
    function run(n){while(n-->0)step(1/90)}
   ` +
        body,
      { assert, performance },
    );
  });
}
raceTest(
  "only holding manual gas from the 1 count gives a launch boost",
  `
 run(315);input.gas=true;run(70)
 assert.ok(p.launch && p.boost>1 && p.boosts===1)
 for(const mode of ["early","released","auto"]){
    input.gas=mode==="early";input.auto=mode==="auto"
    resetRace();run(315);input.gas=true;run(40)
    if(mode==="released")input.gas=false
    run(30);assert.equal(drivers[0].boost,0)
 }
`,
);
raceTest(
  "solo boxes always have useful items and protection survives chained hits",
  `
 for(let i=0;i<100;i++){
   Math.random=()=>i/100
   pickup(p);assert.ok([1,4,5,6,7,10].includes(p.item))
 }
 objects=[];elapsed=1
 spin(p);run(83);spin(p)
 assert.equal(p.spins,1)
 run(90);spin(p);assert.equal(p.spins,2)
`,
);
raceTest(
  "releasing steering at either curb returns the kart to a lane",
  `
 elapsed=1;objects=[];input.gas=true
 for(const side of [-1,1]){
  p.lane=EDGE*side;p.side=0;p.heading=0;p.d=1;p.v=188
  run(90);assert.ok(Math.abs(p.lane)<70)
 }
`,
);
raceTest(
  "a photo finish ranks crossing times rather than player join order",
  `
 const rival={...input,id:"rival",slot:1,gas:true}
 players.set(rival.id,rival);input.gas=true;resetRace()
 elapsed=32;objects=[]
 for(const [i,kart] of drivers.entries()){
   kart.d=lengthOfLap-1+i*.7;kart.v=170;kart.lane=i?30:-30
 }
 run(1)
 assert.equal(finished.length,2)
 assert.equal(drivers[0].id,"rival")
 assert.ok(drivers[0].done<drivers[1].done)
`,
);

raceTest(
  "food is per kart and per lap, with a shared bowl for humans only",
  `
 players.set("other",{id:"other",slot:1,online:true,turn:0})
 cpu=1;laps=2;resetRace()
 const [one,two,bot]=drivers
 assert.equal(bowl.goal,16)
 for(const driver of drivers){driver.lane=0;driver.d=80}
 objects=[{type:"food",d:80,lane:0}]
 elapsed=1;run(1)
 assert.deepEqual(drivers.map(d=>d.treats),[1,1,1])
 assert.equal(bowl.total,2)
 run(160)
 assert.equal(one.treats,1)
 one.d=lengthOfLap+80;one.lane=0;run(1)
 assert.equal(one.treats,2)
 for(let j=0;j<12;j++)feedBubble(one)
 assert.equal(bowl.total,15)
 assert.equal(familyBoost(two),false)
 feedBubble(two,5)
 assert.equal(bowl.total,20)
 assert.ok(familyBoost(one)&&familyBoost(two)&&!familyBoost(bot))
 assert.ok(one.shield>0&&two.shield>0)
 assert.equal(bot.shield,0)
 run(155)
 assert.equal(two.v,0,"family boosts never take over a stopped kart")
 assert.equal(familyBoost(two),false)
 resetRace();assert.equal(bowl.total,0)
`,
);
raceTest(
  "scratch posts give one boost, catnip draws in food across lanes",
  `
 elapsed=1;p.d=210;p.lane=68
 objects=[{type:"scratch",d:210,lane:68}]
 run(1)
 assert.equal(p.scratches,1);assert.ok(p.boost>1)
 run(10);assert.equal(p.scratches,1)
 p.d=500;p.lane=-66
 objects=[{type:"catnip",d:500,lane:-66},{type:"food",d:500,lane:66}]
 run(1)
 assert.ok(p.magnet>2)
 assert.equal(p.treats,1)
`,
);
raceTest(
  "Bubble Cup wraps courses, carries points, counts each round once and skips DNFs",
  `
 mode="cup";course=tracks.length-1;cup=newCup(course)
 assert.deepEqual(cup.tracks,[course,0,1])
 drivers=[{slot:3,done:29,rank:1},{slot:1,done:32,rank:2},{slot:5,rank:3}]
 scoreRound();scoreRound()
 assert.equal(cup.rounds.length,1)
 assert.equal(cup.totals.get(3).points,12)
 assert.equal(cup.totals.get(5).points,0)
 course=0
 drivers=[{slot:1,done:27,rank:1},{slot:3,done:32,rank:2},{slot:5,done:35,rank:3}]
 scoreRound()
 assert.equal(cup.totals.get(1).points,21)
 assert.equal(cupStandings()[0].slot,1,"tie broken by combined time")
 course=1
 drivers=[{slot:3,done:30,rank:1},{slot:1,done:31,rank:2},{slot:5,done:40,rank:3}]
 scoreRound()
 assert.equal(cupStandings()[0].slot,3)
 assert.equal(cupStandings()[0].points,33)
 assert.equal(cup.rounds.length,3)
`,
);
raceTest(
  "Dinner Dash stops on the exact time limit and breaks food ties by distance",
  `
 mode="dash";dashSeconds=30;cpu=2;resetRace()
 const [human,second,third]=drivers
 assert.equal(objects.filter(o=>o.type==="gold").length,3)
 objects=[];elapsed=28.8
 human.d=lengthOfLap+200;human.treats=2
 second.d=400;second.treats=9;third.d=800;third.treats=9
 run(1);assert.ok(!human.done)
 assert.equal(remainingTime(),"0:02")
 run(125)
 assert.equal(remainingTime(),"0:00");assert.equal(elapsed,30)
 assert.equal(finished.length,3)
 assert.equal(drivers[0],third);assert.equal(human.rank,3)
 run(100);assert.equal(elapsed,30)
`,
);
raceTest(
  "a golden fish needs a jump and awards five treats exactly once",
  `
 mode="dash";resetRace();elapsed=1
 const fish=objects.find(o=>o.type==="gold"), jumper=drivers[0]
 jumper.d=fish.d-14;jumper.lane=fish.lane;run(1);assert.equal(jumper.treats,0)
 const ramp=objects.find(o=>o.type==="ramp")
 jumper.d=ramp.d-10;jumper.v=210;input.gas=true
 run(35)
 assert.equal(jumper.goldFish,1);assert.equal(jumper.treats,5)
 assert.equal(bowl.total,5)
`,
);
raceTest(
  "CPU levels increase both top speed and lookahead and never force extra views",
  `
 let previous=0
 for(difficulty=0;difficulty<3;difficulty++){
   cpu=1;resetRace()
   const bot=drivers.find(p=>p.bot)
   assert.ok(bot.skill>previous)
   if(difficulty>0)assert.ok(cpuLevels[difficulty].look>cpuLevels[difficulty-1].look)
   previous=bot.skill
   elapsed=.1;objects=[];run(110)
   assert.ok(bot.v>140)
   assert.equal(drivers.filter(q=>!q.bot).length,1)
   assert.equal(drivers.find(p=>!p.bot).v,0)
 }
`,
);

raceTest(
  "all three hoops give a chain boost once, with no reward for a missing ring",
  `
 elapsed=1;const rings=objects.filter(o=>o.type==="ring")
 assert.equal(rings.length,9)
 objects=rings
 function hit(i){p.v=0;p.lane=rings[i].lane;p.d=rings[i].d;run(1)}
 hit(0);hit(2);assert.equal(p.treats,0)
 hit(3);hit(4);hit(5);run(6)
 assert.equal(p.ringSets,1)
 assert.ok(p.boost>1.4)
 assert.equal(p.treats,3);assert.equal(bowl.total,3)
 hit(5);assert.equal(p.treats,3)
`,
);
raceTest(
  "Whisker Reef surfaces each lap and the three special courses have different hang times",
  `
 function flight(track,rampIndex){
   course=track;resetRace()
   const a=drivers[0],ramp=objects.filter(t=>t.type==="ramp")[rampIndex]
   a.v=201;a.lane=ramp.lane;a.d=ramp.d-1
   let frames=0
   do{jump(a,1/90,a.v/90);a.d+=a.v/90;frames++}while(a.airtime&&frames<180)
   assert.equal(a.jumps,1)
   assert.ok(frames<170)
   return [a.gravity,frames]
 }
 const base=flight(0,1)
 assert.equal(flight(REEF,1)[0],250)
 assert.equal(submerged(0),0)
 assert.equal(submerged(.39*lengthOfLap),1)
 assert.equal(submerged(.945*lengthOfLap),0)
 assert.ok(flight(ORBIT,1)[1]>base[1]+20)
 assert.ok(flight(DEN,1)[1]>base[1]+9)
`,
);

test("a recovered TV restores seats, pauses, and returns results to only the original controller", () => {
  const { attachRoom } = require("./room.cjs");
  const rooms = new Map();
  function client() {
    const events = {};
    const socket = {
      readyState: 1,
      messages: [],
      on: (key, fn) => (events[key] = fn),
      send(raw) {
        this.messages.push(JSON.parse(raw));
      },
      receive(m) {
        events.message(JSON.stringify(m));
      },
      close() {
        this.readyState = 3;
        events.close();
      },
    };
    attachRoom(
      socket,
      rooms,
      () => "MINT",
      () => {},
    );
    return socket;
  }
  const host = client();
  const entry = { id: "driver-001", name: "Rae", slot: 6 };
  host.receive({ type: "host", code: "MINT" });
  host.receive({ type: "phase", phase: "paused", reserved: [entry] });
  const other = client();
  other.receive({ type: "join", id: "driver-002", name: "Kit", code: "MINT" });
  assert.match(other.messages.at(-1).error, /underway/);
  const peer = client();
  const ask = { type: "join", ...entry, character: 2, code: "MINT" };
  peer.receive(ask);
  assert.equal(peer.messages[0].slot, 6);
  assert.equal(peer.messages[0].phase, "paused");
  host.receive({ type: "phase", phase: "race", reserved: [entry] });
  assert.equal(peer.messages.at(-1).reserved, undefined);
  host.receive({ type: "phase", phase: "results" });
  const score = { type: "status", rank: 2, id: entry.id, item: "26 pts" };
  host.receive(score);
  peer.close();
  const back = client();
  back.receive(ask);
  assert.deepEqual(back.messages.at(-1), score);
  host.close();
  assert.equal(rooms.size, 0);
  assert.equal(back.readyState, 3);
});
test("app icons, manifests, course music and selector images are present", () => {
  for (const name of ["game", "remote"]) {
    const manifest = JSON.parse(
      fs.readFileSync("public/" + name + ".webmanifest", "utf8"),
    );
    assert.equal(manifest.start_url, name === "game" ? "/" : "/join");
    for (const icon of manifest.icons) {
      const data = fs.readFileSync("public" + icon.src);
      const png = require("pngjs").PNG.sync.read(data);
      assert.equal(icon.sizes, png.width + "x" + png.height);
    }
  }
  const ico = fs.readFileSync("public/favicon.ico");
  assert.equal(ico.readUInt16LE(4), 3);
  const tracks = new Function(
    fs.readFileSync("public/game.js", "utf8") + "\nreturn tracks",
  )();
  for (const i of tracks.keys()) {
    const mp3 = fs.readFileSync("public/course" + i + ".mp3");
    assert.ok(mp3.byteLength > 500000);
    const photo = fs.readFileSync("public/track" + i + ".webp");
    assert.equal(photo.toString("ascii", 8, 12), "WEBP");
  }
});

test("motion certificates handle an offline host and current LAN IP", () => {
  const { subjectNames } = require("./motion.cjs");
  assert.equal(subjectNames("localhost"), "DNS:localhost,IP:127.0.0.1");
  assert.equal(subjectNames("192.168.22.12"), "IP:192.168.22.12,DNS:localhost");
  assert.equal(subjectNames("[::1]"), "IP:::1,DNS:localhost");
  assert.throws(() => subjectNames("bad\nname"));
});
test("random driver choices leave Bubble free, respect taken seats and vary", () => {
  const R = require("./public/driver.js");
  assert.equal(
    R.pick(
      (n) => [0, 2, 6].includes(n),
      () => 0,
    ),
    2,
  );
  assert.equal(
    R.pick(
      (n) => [0, 2, 6].includes(n),
      () => 0.99,
    ),
    6,
  );
  assert.equal(
    R.pick((n) => n === 0),
    0,
  );
  assert.equal(
    R.pick(() => false),
    -1,
  );
  assert.equal(R.nickname({ toString: 5 }), "");
  assert.equal(R.nickname("  ＪＯ\u202e  Jo  "), "JO Jo");
});
function roomFixture() {
  const { attachRoom } = require("./room.cjs");
  const rooms = new Map();
  function peer(onlyController = true) {
    const handlers = {};
    const ws = {
      readyState: 1,
      messages: [],
      on(type, fn) {
        handlers[type] = fn;
      },
      send(raw) {
        this.messages.push(JSON.parse(raw));
      },
      receive(m) {
        handlers.message(JSON.stringify(m));
      },
      raw(str) {
        handlers.message(str);
      },
      close(code) {
        this.code = code;
        this.readyState = 3;
        handlers.close();
      },
    };
    attachRoom(
      ws,
      rooms,
      () => "A1BC",
      () => {},
      onlyController,
    );
    return ws;
  }
  const host = peer(false),
    code = "Q2W4XX";
  host.receive({ type: "host", code });
  return { host, rooms, peer, code };
}
test("a room advertises slots only, rejects duplicate picks and locks against new seats", () => {
  const { host, peer, code } = roomFixture(),
    a = peer(),
    b = peer();
  host.receive({
    type: "phase",
    phase: "lobby",
    keyboard: { slot: 5, name: "Sam" },
  });
  const q = { id: "racer-001", code, type: "join", character: 0, name: "Lara" };
  a.receive(q);
  b.receive({ ...q, id: "racer-002", name: "Kiki" });
  assert.match(b.messages.pop().error, /taken/);
  b.receive({ type: "seats", id: "racer-002", code });
  assert.deepEqual(b.messages.pop(), {
    type: "seats",
    busy: [0, 5],
    blocked: "",
  });
  host.receive({ type: "phase", phase: "lobby", locked: true });
  b.receive({ ...q, id: "racer-002", name: "Kiki", character: 6 });
  assert.match(b.messages.pop().error, /locked/);
  a.close();
  const same = peer();
  same.receive(q);
  assert.equal(same.messages[0].slot, 0);
  host.receive({ type: "remove", id: q.id });
  const removed = peer();
  removed.receive(q);
  assert.match(removed.messages[0].error, /locked/);
});
test("untrusted controllers cannot host, change the phase, forge input identities or flood a TV", () => {
  const { host, rooms, peer, code } = roomFixture(),
    ws = peer();
  ws.raw(":{");
  ws.raw("null");
  ws.raw("0".repeat(20000));
  ws.receive({ type: "host", code: "ELSE" });
  assert.equal(rooms.size, 1);
  ws.receive({ type: "join", id: "racer-003", code, name: { toString: 42 } });
  assert.ok(ws.messages.pop().error);
  ws.receive({ type: "join", id: "racer-003", code, name: "Toast" });
  ws.receive({ type: "phase", phase: "results" });
  assert.equal(rooms.get(code).phase, "lobby");
  ws.receive({
    type: "input",
    id: "keys",
    gas: "no",
    turn: { toString: 3 },
    drift: true,
  });
  const input = host.messages.pop();
  assert.equal(input.id, "racer-003");
  assert.equal(input.turn, 0);
  assert.equal(input.gas, false);
  assert.equal(input.drift, true);
  for (let i = 0; i < 225 && ws.readyState === 1; i++)
    ws.receive({ type: "input" });
  assert.equal(ws.code, 4008);
  assert.equal(rooms.get(code).players.size, 0);
});
test("Vercel signalling pairs across function instances and isolates site, host, sender and room", async () => {
  const { createPairing, local } = require("./lib/pair.cjs"),
    cache = local();
  const a = createPairing(cache),
    b = createPairing(cache),
    site = "game.example",
    code = "FJQ3DJ";
  const tv = { kind: "host", code, secret: "1".repeat(32) };
  const phone = {
    kind: "offer",
    code,
    secret: "2".repeat(32),
    sdp: "v=0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\n",
  };
  assert.equal((await b.request(phone, site)).error, "missing");
  assert.deepEqual((await a.request(tv, site)).offers, []);
  assert.equal(
    (await b.request({ ...tv, secret: phone.secret }, site)).error,
    "taken",
  );
  assert.equal((await b.request(phone, "other.example")).error, "missing");
  assert.equal(
    (await b.request({ ...phone, sdp: "123" }, site)).error,
    "invalid",
  );
  assert.equal((await b.request(phone, site)).kind, "sent");
  const [offer] = (await a.request({ ...tv, kind: "poll" }, site)).offers;
  assert.equal(offer.sdp, phone.sdp);
  assert.equal(offer.secret, undefined);
  const answer = {
    ...tv,
    kind: "answer",
    client: offer.client,
    sdp: phone.sdp + "a=answer",
  };
  assert.equal(
    (await b.request({ ...answer, secret: phone.secret }, site)).error,
    "invalid",
  );
  await a.request(answer, site);
  assert.equal(
    (await b.request({ ...phone, kind: "check", secret: "3".repeat(32) }, site))
      .sdp,
    undefined,
  );
  assert.equal(
    (await b.request({ ...phone, kind: "check" }, site)).sdp,
    answer.sdp,
  );
});
raceTest(
  "all routes are continuous in mirror and normal play and join cleanly",
  `
 for(mirror of [false,true])for(course=0;course<tracks.length;course++){
  resetRace();elapsed=3;
  for(const fork of activeRoute.forks){
    const [a,z,s]=fork,d=lengthOfLap*(a+z)/2;
    const high=surface(d,s*43),low=surface(d,-s*43);
    assert.ok(Math.hypot(high.x-low.x,high.y-low.y)>138);
    assert.ok(high.h>low.h);
    const flags=objects.filter(o=>branchAt(o.d)===fork);
    assert.ok(flags.some(o=>o.type==="ramp"&&o.lane*s>0));
    assert.ok(flags.some(o=>o.type==="food"&&o.lane*s>0));
    assert.ok(flags.some(o=>o.type==="catnip"&&o.lane*s<0));
    for(const side of [-1,1]){
      const kart=drivers[0];kart.d=d;kart.lane=side*46;chooseBranch(kart);assert.equal(kart.route,side);
      kart.lane=-side*60;chooseBranch(kart);assert.ok(kart.lane*side>=14);
      kart.d=z*lengthOfLap+8;chooseBranch(kart);assert.equal(kart.route,0);
      for(const x of [3,98])for(let i=a*lengthOfLap;i<z*lengthOfLap;i+=6){
        const l=surface(i,side*x),r=surface(i+6,side*x);
        assert.ok((r.x-l.x)*Math.cos(l.a)+(r.y-l.y)*Math.sin(l.a)>0,tracks[course][0]+" doubles back");
        assert.ok(Math.abs(r.h-l.h)<6);
      }
    }
  }
 }
`,
);
raceTest(
  "map interactions change driving, food and drift timing",
  `
 course=1;resetRace();elapsed=1;objects=[];let kart=drivers[0];kart.d=.35*lengthOfLap;kart.v=120;
 input.gas=true;input.turn=1;input.drift=true;run(25);assert.ok(kart.charge>.5);
 input.turn=0;input.drift=false;run(2);assert.equal(kart.drifts,1);
 for(const [index,kind] of [[2,"jelly"],[3,"star"],[5,"lantern"],[6,"bubble"],[7,"fuel"],[8,"train"]]){
   course=index;resetRace();elapsed=1;kart=drivers[0];
   const tile=objects.find(o=>o.type===kind);assert.ok(tile);
   trackPickup(tile,kart,0);
   if(index===2)assert.ok(kart.airtime>0);
   if(index===3)assert.ok(kart.shield>0&&kart.treats===2);
   if(index===5){for(const next of objects.filter(o=>o.type===kind).slice(1,3))trackPickup(next,kart,0);assert.equal(kart.treats,3);assert.ok(kart.boost>2)}
   if(index===6)assert.ok(kart.magnet>1);
   if(index===7)assert.ok(kart.shield>2);
   if(index===8)assert.ok(kart.hop>0);
 }
`,
);
test("garage records a finish once, guest play does not persist, challenges omit identities", () => {
  const localStorage = new Map();
  localStorage.setItem = localStorage.set;
  localStorage.getItem = localStorage.get;
  const source = ["driver", "game", "invite", "garage"]
    .map((n) => fs.readFileSync("public/" + n + ".js", "utf8"))
    .join("\n");
  const G = new Function(
    "localStorage",
    "window",
    "location",
    source + "\nreturn Garage;",
  )(
    localStorage,
    { HostedConnection: true },
    {
      hostname: "example.vercel.app",
      protocol: "https:",
      origin: "https://example.vercel.app",
    },
  );
  assert.ok(G.selectProfile("Kit", 0, true));
  const result = {
    key: "race-test-xyz",
    slot: 0,
    track: 8,
    cpus: 3,
    mode: "race",
    rank: 1,
    field: 4,
    food: 11,
    laps: 1,
    seconds: 30,
    level: 1,
    ms: 21920,
    mirror: true,
    won: true,
    badge: "Ring Leader",
  };
  G.record(result, "Kit");
  G.record(result, "Kit");
  assert.equal(G.preferred().races, 1);
  assert.equal(G.preferred().food, 11);
  assert.equal(G.preferred().wins, 1);
  const url = new URL(G.challenge(result));
  assert.equal(url.pathname, "/");
  assert.ok(!url.href.includes(result.key) && !url.href.includes("Kit"));
  assert.deepEqual(G.fromURL(url.search), {
    mode: "race",
    track: 8,
    length: 1,
    cpu: 3,
    difficulty: 1,
    mirror: true,
    target: 21920,
  });
  assert.equal(G.fromURL("?challenge=__proto__"), null);
  assert.equal(G.cleanResult({ ...result, rank: 99 }), null);
  const before = JSON.stringify([...localStorage]);
  G.selectProfile("Guest", 1, false);
  G.record({ ...result, key: "guest-round" }, "Guest");
  assert.equal(JSON.stringify([...localStorage]), before);
});

test("all 18 Beat Bubble ghosts can be played and timed without claiming any driver seats", () => {
  const source = ["game", "pace-data", "chase"]
    .map((file) => fs.readFileSync("public/" + file + ".js", "utf8"))
    .join("\n");
  new Function(
    "assert",
    source +
      `
 const players=new Map([["keys",{slot:0,name:"Player",id:"keys",online:true,gas:true}]]);
 const tone=()=>{}, cancelAnimationFrame=()=>{}, requestAnimationFrame=()=>{}, buildRace=()=>{};
 const cpu=7,laps=1;
 let course;
 mode="chase";
 assert.equal(new Set(tracks.map((_,i)=>dailyTrack((20123+i)*86400000))).size,tracks.length);
 for(mirror of [false,true]){
  for(course=0;course<tracks.length;course++){
   resetRace();
   assert.equal(drivers.length,1);
   assert.equal(drivers[0].bot,undefined);
   const run=paceRun(),samples=decodePace(run);
   pace={samples,ghost:{name:"Replay"}};
   assert.ok(run[0]>12500&&run[0]<46000);
   assert.equal(samples.at(-1).ms,run[0]);
   assert.ok(Math.abs(samples.at(-1).d-lengthOfLap)<.25);
   for(const [i,point] of samples.entries()){
    assert.ok(Number.isFinite(point.d+point.lane+point.ms+point.lift));
    assert.ok(Math.abs(point.lane)<=EDGE&&point.lift>=0);
    if(i){assert.ok(samples[i-1].ms<point.ms);assert.ok(samples[i-1].d<=point.d)}
   }
   const p=drivers[0];
   assert.deepEqual([1,2,3,4,5,6].map(()=>{pickup(p);return p.item}),[1,6,5,4,1,7]);
   assert.deepEqual(chasePodium([{done:run[0]*.001+.26}])[0],pace.ghost);
   p.boxes=p.item=p.roll=0;
   for(let i=0;i<4600&&!p.done;i++){
    if(p.item&&!p.roll)players.get("keys").use=true;
    step(1/90)
   }
   assert.ok(p.done>0);assert.equal(Math.round(chaseTime(p)),run[0]);
  }
 }
 `,
  )(assert);
});
test("a Beat Bubble link carries a valid millisecond target, without the driver or the LAN address", () => {
  const source = ["driver", "game", "invite", "garage"]
    .map((n) => fs.readFileSync("public/" + n + ".js", "utf8"))
    .join("\n");
  const G = new Function(source + "\nreturn Garage;")();
  const url = new URL(
    G.challenge({
      mode: "chase",
      track: 7,
      ms: 20328,
      mirror: false,
      name: "Test",
      secret: "private",
    }),
  );
  assert.equal(
    url.href,
    "https://games.bubblenapping.top/?challenge=b.7.1.0.1.0.20328",
  );
  assert.deepEqual(G.fromURL(url.search), {
    mode: "chase",
    track: 7,
    length: 1,
    cpu: 0,
    difficulty: 1,
    mirror: false,
    target: 20328,
  });
  for (const bad of [
    "b.7.5.0.1.0.20328",
    "b.7.1.7.1.0.20328",
    "b.9.1.0.1.0.20328",
    "b.8.1.0.1.0.0",
    "b.1.1.0.1.0.9999999",
  ])
    assert.equal(G.fromURL("?challenge=" + bad), null);
});
test("the soundtrack pool stays at three decoded scores across an entire playlist", async () => {
  const source = fs.readFileSync("public/audio.js", "utf8");
  const param = { setTargetAtTime() {} };
  const voice = () => ({
    frequency: param,
    gain: { ...param },
    connect() {
      return this;
    },
    start() {},
    stop() {},
  });
  const audio = {
    createOscillator: voice,
    createGain: voice,
    createBufferSource: voice,
    createBiquadFilter: voice,
    decodeAudioData: () => Promise.resolve({}),
  };
  const demo = new Function(
    "audio",
    "fetch",
    source +
      `
    const Party={song:(n)=>n};let muted=false,course=0,phase="race",elapsed=-2;
    return {play(n){course=n;playMusic();return scores.get("course"+n)},size(){return scores.size},has(n){return scores.has("course"+n)},started(){return !!song}};
  `,
  )(audio, async () => ({
    ok: true,
    arrayBuffer() {
      return new ArrayBuffer(1);
    },
  }));
  for (let i = 0; i < 9; i++) {
    await demo.play(i);
    assert.ok(demo.size() <= 3);
    assert.ok(demo.started());
  }
  assert.equal(demo.size(), 3);
  assert.equal(demo.has(5), false);
  assert.equal(demo.has(8), true);
});

// Drive real one-shot actions in the same tick as the network handler.
const duel = `
 const second={id:"second",slot:1,name:"June",turn:0,gas:true,online:true};
 players.set(second.id,second);input.gas=true;
 resetRace();elapsed=2;objects=[];
 const [a,b]=drivers;
 for(const racer of drivers){racer.d=125;racer.v=174}
 b.d+=8;b.treats=3;
`;
raceTest(
  "a swipe has a warning, a single hit, a short nudge and recovery without a new seat",
  duel +
    `
 assert.equal(pawReadout(a),"BOP");
 input.paw=true;run(1);
 assert.equal(a.targetPaw,b);assert.equal(pawReadout(b),"BLOCK");
 assert.equal(input.paw,false);assert.equal(b.treats,3);assert.equal(a.bops,0);
 run(60);
 assert.equal(a.bops,1);assert.equal(b.treats,2);assert.equal(a.stolen,1);assert.equal(a.treats,1);
 assert.equal(b.attacker,null);assert.ok(b.nudge>50&&b.protectedFor>1&&b.v<a.v);
 assert.equal(closeForPaw(a,b),false);assert.equal(players.size,2);
 input.paw=true;run(100);assert.equal(a.bops,1);assert.equal(b.spin,0);
 assert.ok(Math.abs(b.nudge)<1&&Math.abs(b.lane)<=EDGE);
`,
);
raceTest(
  "a late block saves the crown and triggers a counter boost regardless of driver order",
  duel +
    `
 mode="crown";crown={owner:b,d:0,lastChange:2,idle:0,transfers:1};
 input.paw=true;run(42);assert.ok(a.swing>0);drivers.reverse();second.paw=true;run(17);
 assert.equal(crown.owner,b);assert.equal(a.bops,0);assert.equal(b.blocks,1);
 assert.ok(b.boost>0&&b.guard>0);assert.equal(b.treats,3);
 assert.equal(a.targetPaw,null);assert.equal(b.attacker,null);assert.equal(pawReadout(b),"GUARD");
`,
);
raceTest(
  "jumping, changing lanes, split roads and shields all counter a swipe",
  duel +
    `
 for(const reason of ["jump","veer","road","bubble"]){
  Object.assign(a,{d:120,v:190,lane:-20,route:0,waitPaw:0,boost:0});
  Object.assign(b,{d:130,v:180,lane:20,lift:0,route:0,shield:0,protectedFor:0});
  callPaw(a);assert.ok(a.swing>0);
  if(reason==="jump")b.lift=25;
  if(reason==="veer")b.lane=73;
  if(reason==="road"){a.route=1;b.route=-1;}
  if(reason==="bubble")b.shield=1;
  for(let n=0;n<60;n++)tickPaws(1/90);
  assert.equal(a.bops,0);assert.equal(b.attacker,null);
 }
 assert.equal(b.blocks,1);assert.equal(b.treats,3);
`,
);
raceTest(
  "Dinner Dash bops and Fish Heist transfer existing food without falsely filling the family bowl",
  duel +
    `
 mode="dash";
 b.treats=9;callPaw(a);run(60);
 assert.equal(a.treats,2);assert.equal(b.treats,7);assert.equal(bowl.total,0);
 a.rank=2;b.rank=1;b.protectedFor=0;a.item=11;use(a);
 assert.equal(a.treats,5);assert.equal(b.treats,4);assert.equal(bowl.total,0);
 b.shield=2;a.item=11;a.boost=0;use(a);
 assert.equal(b.treats,4);assert.ok(a.boost>1);
 b.shield=0;a.item=12;use(a);assert.equal(b.paintBy,a.slot);
 assert.ok(b.paintTime>1&&b.paintTime<2);run(185);assert.equal(b.paintTime,0);
`,
);
raceTest(
  "turning off pranks keeps pickups, drafting and racing but prevents attacks",
  duel +
    `
 mischief=false;
 for(const current of ["cup","race","dash","chase"]){
  mode=current;callPaw(a);assert.equal(a.swing,0);assert.equal(pawReadout(a),null);
  for(let n=0;n<120;n++){pickup(a);assert.ok([1,4,5,6,7,10].includes(a.item))}
 }
 mode="race";b.d=a.d+100;b.lane=a.lane;
 for(let n=0;n<79;n++)tickPaws(1/90);
 assert.equal(a.passes,1);assert.ok(a.boost>1);assert.equal(b.passes,0);
 for(let n=0;n<30;n++)tickPaws(1/90);assert.equal(a.passes,1);
 mode="chase";a.draftLock=0;
 for(let n=0;n<180;n++)tickPaws(1/90);assert.equal(a.passes,1);
`,
);
raceTest(
  "the crown is stolen only on contact, times its new wearer and escapes a parked driver",
  duel +
    `
 mode="crown";mischief=false;crown={owner:null,d:b.d,idle:0,transfers:0,lastChange:0};
 tickCrown(1/90,b.d);assert.equal(crown.owner,b);
 assert.equal(b.captures,1);assert.equal(pawReadout(a),"GUARD");
 b.protectedFor=0;input.paw=true;run(15);assert.equal(crown.owner,b);
 run(48);assert.equal(crown.owner,a);assert.equal(crown.transfers,2);assert.equal(a.captures,1);
 assert.ok(b.royalTime>0.5&&a.royalTime>0);
 const score=a.royalTime;a.v=0;
 for(let n=0;n<141;n++)tickCrown(1/90,b.d);
 assert.equal(a.royalTime,score);assert.equal(crown.owner,null);
 assert.ok(crown.d>b.d);
`,
);
raceTest(
  "two phones can contest every fresh crown without ever attacking",
  duel +
    `
 mode="crown";dashSeconds=30;
 resetRace();let prevOwner,heldFrom;
 const leaders=new Set();
 for(let i=0;i<3200;i++){
  step(1/90);
  if(crown.owner!==prevOwner){prevOwner=crown.owner;heldFrom=elapsed}
  if(crown.owner){leaders.add(crown.owner);assert.ok(elapsed-heldFrom<6.04)}
 }
 assert.equal(elapsed,30);assert.equal(finished.length,2);
 assert.ok(crown.transfers>=3);assert.ok(leaders.size>=2);
 assert.ok(drivers[0].royalTime>=drivers[1].royalTime);
 assert.ok(drivers.reduce((s,d)=>s+d.royalTime,0)<=dashSeconds);
 assert.ok(drivers.every(d=>d.done===30&&!d.bot&&d.royalTime>0));
`,
);
raceTest(
  "Crown Chase finishes every course with a full field and no out of range results",
  `
 mode="crown";dashSeconds=30;cpu=7;input.auto=true;
 for(course=0;course<tracks.length;course++){
  let seed=course*11+19;
  Math.random=()=>(seed=(seed*16807)%2147483647)/2147483647;
  mirror=!!(course%2);difficulty=course%3;resetRace();
  for(let j=0;j<3100;j++){
   const human=drivers.find(d=>!d.bot);
   if(!(j%17)){input.use=true;input.paw=!!human.attacker||!!pawTarget(human)}
   step(1/90)
  }
  assert.equal(finished.length,8);assert.ok(crown.transfers>=3);
  assert.ok(drivers.every(q=>q.done===30&&Number.isFinite(q.d+q.v+q.royalTime+q.nudge)));
  const scored=drivers.reduce((sum,q)=>sum+q.royalTime,0);
  assert.ok(scored>10&&scored<=30);
  assert.equal(crown.transfers,drivers.reduce((sum,q)=>sum+q.captures,0));
 }
`,
);
test("rooms forward the paw button and allowed cosmetic only for the sending seat", () => {
  const { host, peer, code } = roomFixture(),
    one = peer(),
    two = peer();
  const join = {
    code,
    type: "join",
    id: "remote-one",
    name: "Luca",
    character: 3,
    kit: 2,
  };
  one.receive(join);
  two.receive({
    ...join,
    id: "remote-two",
    name: "June",
    character: 1,
    kit: 125,
  });
  assert.equal(one.messages.at(-1).kit, 2);
  assert.equal(two.messages.at(-1).kit, 0);
  host.messages.length = 0;
  one.receive({ type: "kart", kit: -1 });
  one.receive({ type: "kart", kit: "5" });
  assert.equal(host.messages.length, 0);
  one.receive({ type: "kart", kit: 4, id: "remote-two", v: 1e6 });
  assert.deepEqual(host.messages.pop(), {
    type: "kart",
    id: "remote-one",
    kit: 4,
  });
  host.receive({ type: "phase", phase: "race" });
  one.receive({ type: "kart", kit: 5 });
  assert.equal(host.messages.length, 0);
  one.receive({
    type: "input",
    id: "remote-two",
    paw: true,
    target: "remote-two",
    v: 1e8,
    kit: 5,
  });
  const sent = host.messages.pop();
  assert.equal(sent.id, join.id);
  assert.equal(sent.paw, true);
  assert.ok(!("target" in sent) && !("v" in sent) && !("kit" in sent));
  one.close();
  const back = peer();
  back.receive({ ...join, kit: 0 });
  assert.equal(back.messages.at(-1).kit, 4);
});
function mockGarage() {
  const storage = new Map();
  storage.setItem = storage.set;
  storage.getItem = storage.get;
  const source = ["driver", "game", "invite", "garage"]
    .map((n) => fs.readFileSync("public/" + n + ".js", "utf8"))
    .join("\n");
  const load = () =>
    new Function("localStorage", source + "\nreturn Garage;")(storage);
  return { load, storage };
}
const crownResult = {
  key: "crown-result-1",
  mode: "crown",
  slot: 0,
  track: 7,
  cpus: 3,
  rank: 1,
  field: 4,
  food: 26,
  laps: 3,
  seconds: 30,
  level: 1,
  ms: 30000,
  mirror: false,
  won: true,
  badge: "Crown Cat",
  royalMs: 11354,
  captures: 3,
  bops: 6,
  blocks: 1,
  stolen: 5,
};
test("earned treats buy a kart exactly once, survive reloads and stay separate for guests", () => {
  const { load, storage } = mockGarage(),
    G = load();
  G.selectProfile("Milo", 0, true);
  assert.equal(G.equip(1, true), false);
  G.record(crownResult, "Milo");
  G.record(crownResult, "Milo");
  assert.equal(G.wallet().balance, 69);
  assert.equal(G.equip(3), false);
  assert.equal(G.equip(3, true), true);
  assert.ok(G.equip(0) && G.equip(3));
  assert.equal(G.wallet().balance, 9);
  assert.equal(G.equip(5, true), false);
  assert.equal(G.equip("0", true), false);
  assert.equal(load().equipment("Milo"), 3);
  assert.equal(load().wallet().balance, 9);
  G.selectProfile("June", 1, true);
  assert.equal(G.wallet().balance, 0);
  G.selectProfile("Milo", 0, true);
  assert.equal(G.wallet().kit, 3);
  const previous = JSON.stringify([...storage]);
  G.selectProfile("G", 0, false);
  G.record(crownResult, "G");
  assert.ok(G.equip(2, true));
  assert.equal(G.wallet().balance, 34);
  assert.equal(JSON.stringify([...storage]), previous);
  assert.equal(load().wallet().kit, 3);
});
test("party treats pay once per round and clothes are bought once", () => {
  const { load } = mockGarage(),
    G = load();
  G.selectProfile("Milo", 0, true);
  G.earn("Milo", "round-0001", 12, true);
  G.earn("Milo", "round-0001", 12, true);
  assert.equal(G.wallet().balance, 12);
  // Free clothes need no treats, the rest need enough of them.
  assert.ok(G.wearPiece("hat", 1));
  assert.equal(G.wearPiece("hat", 3), false);
  assert.equal(G.wearPiece("hat", 13, true), false);
  assert.ok(G.wearPiece("hat", 3, true));
  assert.equal(G.wallet().balance, 2);
  assert.ok(G.wearPiece("hat", 0) && G.wearPiece("hat", 3));
  assert.equal(G.wallet().balance, 2);
  for (const bad of [
    ["hat", 99],
    ["hat", -1],
    ["hat", "1"],
    ["shoes", 1],
    ["__proto__", 1],
  ])
    assert.equal(G.wearPiece(bad[0], bad[1], true), false);
  assert.deepEqual([...load().outfit("Milo")], [3, 0, 0, 0]);
  assert.equal(load().wallet().balance, 2);
});
test("invite outfits are never sold and unlock only with enough friends", () => {
  const { load, storage } = mockGarage(),
    G = load();
  G.selectProfile("Milo", 0, true);
  G.earn("Milo", "round-0001", 60, true);
  for (const [rail, i] of [
    ["hat", 14],
    ["wear", 9],
    ["coat", 9],
  ])
    assert.equal(G.wearPiece(rail, i, true), false);
  assert.equal(G.wallet().balance, 60);
  storage.setItem("bubble-invite-v1", JSON.stringify({ friends: 3 }));
  const later = load();
  assert.ok(later.wearPiece("hat", 14) && later.wearPiece("wear", 9));
  assert.equal(later.wearPiece("coat", 9, true), false);
  assert.deepEqual([...load().outfit("Milo")], [14, 0, 9, 0]);
  for (const bad of ["null", "{", JSON.stringify({ friends: "9", code: 4 })]) {
    storage.setItem("bubble-invite-v1", bad);
    assert.deepEqual([...load().outfit("Milo")], [0, 0, 0, 0]);
  }
});
test("new and legacy racer profiles bound malformed prices, duplicate ownership and kart IDs", () => {
  const { load, storage } = mockGarage();
  storage.setItem(
    "bubble-kart-garage-v1",
    JSON.stringify({
      profiles: [
        {
          id: "driver-000",
          name: "Pat",
          food: 45,
          kit: 5,
          owned: [1, 1, -1, 5, 77, "2", null],
        },
      ],
      selected: "driver-000",
    }),
  );
  const G = load();
  assert.deepEqual(G.wallet().owned, [0, 1]);
  assert.equal(G.wallet().kit, 0);
  assert.equal(G.wallet().balance, 30);
  assert.equal(G.equip(2, true), false);
  assert.ok(G.equip(1));
  assert.equal(G.equipment("Pat"), 1);
});
test("crown and no-prank challenges preserve the rules while omitting the room, profile and kit", () => {
  const G = mockGarage().load();
  const url = new URL(G.challenge({ ...crownResult, name: "Secret", kit: 5 }));
  assert.equal(url.search, "?challenge=c.7.30.3.1.0.11354");
  assert.deepEqual(G.fromURL(url.search), {
    mode: "crown",
    track: 7,
    length: 30,
    cpu: 3,
    difficulty: 1,
    mirror: false,
    target: 11354,
  });
  for (const score of [
    "c.7.15.3.1.0.1",
    "c.7.30.3.1.0.30001",
    "c.7.30.3.1.0.45.0",
    "b.1.1.0.1.0.1.0",
  ])
    assert.equal(G.fromURL("?challenge=" + score), null);
  assert.equal(G.cleanResult({ ...crownResult, royalMs: 40000 }), null);
  const link = G.challenge({ ...crownResult, mode: "dash", pranks: false });
  assert.equal(G.fromURL(new URL(link).search).pranks, false);
});
