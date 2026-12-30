const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
const { EventEmitter } = require("node:events");
const { attachRoom } = require("../room.cjs");
const Racer = require("../public/driver.js");
const Catalog = require("../public/catalog.js");
const Daily = require("../public/daily.js");
const Deck = require("../public/deck.js");
const Bounty = require("../public/bounty.js");
const { renderSharePage } = require("../api/share.js");
const { published } = require("../tools/assets.cjs");

// A socket pair without a network, so every check is about the rules.
class Socket extends EventEmitter {
  readyState = 1;
  sent = [];
  send(raw) {
    this.sent.push(JSON.parse(raw));
  }
  close(code) {
    if (this.readyState !== 1) return;
    this.readyState = 3;
    this.closed = code;
    this.emit("close");
  }
  say(m) {
    this.emit("message", Buffer.from(JSON.stringify(m)), false);
  }
  last(type) {
    return this.sent.filter((m) => m.type === type).at(-1);
  }
}
function house(players = 1) {
  const rooms = new Map();
  const plug = () => {
    const ws = new Socket();
    attachRoom(ws, rooms, () => "ABCDE", async () => ({}));
    return ws;
  };
  const host = plug();
  host.say({ type: "host" });
  const code = [...rooms.keys()][0];
  const phones = Array.from({ length: players }, (_, i) => {
    const ws = plug();
    ws.id = "controller" + i;
    ws.say({ type: "join", code, id: ws.id, name: "Player " + i, look: i ? [99, -1, "2", 3] : [1, 2, 3, 4] });
    return ws;
  });
  return { rooms, host, phones, plug, code };
}

test("a phone's party input is rebuilt from checked fields and always carries its own seat", () => {
  const { host, phones } = house(2);
  const [a] = phones;
  a.say({ type: "pad", id: "controller1", x: 9, y: "up", a: 1, b: true, evil: "<b>" });
  assert.deepEqual(host.last("pad"), { type: "pad", id: "controller0", x: 1, y: 0, a: false, b: true });
  a.say({ type: "pick", id: "controller1", n: 3, t: 12, extra: 1 });
  assert.deepEqual(host.last("pick"), { type: "pick", id: "controller0", n: 3, t: 12 });
  const picks = host.sent.length;
  for (const bad of [{ n: -1, t: 1 }, { n: 64, t: 1 }, { n: 1.5, t: 1 }, { n: "1", t: 1 }, { n: 1 }, { n: 1, t: 1e9 }]) a.say({ type: "pick", ...bad });
  assert.equal(host.sent.length, picks);
});

test("aiming is bounded and carries the phone's own seat", () => {
  const { host, phones } = house(2);
  phones[0].say({ type: "gaze", id: "controller1", x: 40, y: "up", evil: 1 });
  assert.deepEqual(host.last("gaze"), { type: "gaze", id: "controller0", x: 1, y: 0 });
});

test("the host can remove a player during a game, and a locked room keeps them out", () => {
  const { host, phones, plug, code } = house(2);
  phones[0].say({ type: "remove", id: "controller1" });
  assert.equal(phones[1].closed, undefined);
  host.say({ type: "phase", phase: "race", locked: true, open: true });
  host.say({ type: "remove", id: "controller1" });
  assert.equal(phones[1].closed, 4002);
  assert.deepEqual(host.last("leave"), { type: "leave", id: "controller1", kicked: true });
  const back = plug();
  back.say({ type: "join", code, id: "controller1", name: "Back" });
  assert.match(back.sent.at(-1).error, /locked/);
});

test("drawings accept only short lists of whole points with a real ink and width", () => {
  const { host, phones } = house();
  const [a] = phones;
  a.say({ type: "ink", p: [0, 1000, 5, 6], c: 9, w: 2, start: "yes", note: "x" });
  assert.deepEqual(host.last("ink"), { type: "ink", id: "controller0", p: [0, 1000, 5, 6], c: 9, w: 2, start: false });
  const before = host.sent.length;
  const ok = { p: [1, 2], c: 0, w: 0 };
  for (const bad of [{ p: [1] }, { p: [1, 1001] }, { p: [1, 0.5] }, { p: [1, null] }, { p: Array(82).fill(1) }, { p: "12" }, { c: 10 }, { c: "#fff" }, { w: 3 }])
    a.say({ type: "ink", ...ok, ...bad });
  assert.equal(host.sent.length, before);
  a.say({ type: "ink", clear: true, p: ["<img>"] });
  assert.deepEqual(host.last("ink"), { type: "ink", id: "controller0", clear: true });
});

test("only the TV can send a layout and it reaches one phone", () => {
  const { host, phones } = house(2);
  const [a, b] = phones;
  host.say({ type: "pad", id: "controller0", v: { l: "stick", a: "DASH" } });
  assert.deepEqual(a.last("pad"), { type: "pad", v: { l: "stick", a: "DASH" } });
  assert.equal(b.last("pad"), undefined);
  a.say({ type: "pad", id: "controller1", v: { l: "choice" } });
  assert.equal(b.last("pad"), undefined);
  host.say({ type: "pad", id: "__proto__", v: { l: "stick" } });
  host.say({ type: "pad", id: "controller1", v: "text" });
  assert.equal(b.last("pad"), undefined);
});

test("outfits are bounded on arrival and on every change", () => {
  const { host, phones } = house(2);
  const joins = host.sent.filter((m) => m.type === "join");
  assert.deepEqual(joins.map((m) => m.look), [[1, 2, 3, 4], [0, 0, 0, 3]]);
  phones[0].say({ type: "look", look: [13, 9, 8, 8, 5] });
  assert.deepEqual(host.last("look").look, [13, 9, 8, 8]);
  phones[0].say({ type: "look", look: [15, 10, 10, 10] });
  assert.deepEqual(host.last("look").look, [0, 0, 0, 0]);
  assert.deepEqual(Racer.look({ length: 4 }), [0, 0, 0, 0]);
  for (const rail of Racer.rails) {
    assert.equal(Racer.wardrobe[rail][0].cost, 0);
    assert.ok(Racer.wardrobe[rail].every((i) => Number.isInteger(i.cost) && i.cost >= 0));
  }
});

test("latecomers get in only while the TV says the door is open", () => {
  const { host, plug, code } = house();
  const join = (id) => {
    const ws = plug();
    ws.say({ type: "join", code, id, name: id });
    return ws;
  };
  host.say({ type: "phase", phase: "race", game: "snow", open: false });
  assert.match(join("latecomer").sent[0].error, /Game underway/);
  host.say({ type: "phase", phase: "race", game: "snow", open: true });
  assert.equal(join("latecomer2").last("joined").game, "snow");
  host.say({ type: "phase", phase: "race", game: "<script>", open: "yes" });
  assert.match(join("latecomer3").sent[0].error, /Game underway/);
});

test("every Bubble Ops room on the picker exists, with short names and rules", () => {
  const maps = fs.readFileSync("public/ops-maps.js", "utf8");
  const { map, mode } = Catalog.get("ops").picks;
  for (const m of map) assert.match(maps, new RegExp("const " + m.id + " = \\{"), m.id);
  for (const o of [...map, ...mode]) assert.ok(o.name.length <= 22, o.name);
  for (const o of mode) assert.ok(o.line.length <= 60, o.id);
});

test("every game on the shelf ships its code, cover and song", () => {
  assert.equal(new Set(Catalog.games.map((g) => g.id)).size, Catalog.games.length);
  for (const g of Catalog.games) {
    assert.ok(published.has("cover-" + g.id + ".webp"), g.id);
    assert.ok(fs.statSync("public/cover-" + g.id + ".webp").size > 2000, g.id);
    assert.ok(g.how.length === 3 && g.how.every((h) => h.length <= 60), g.id);
    if (g.id === "kart") continue;
    assert.ok(published.has("g-" + g.id + ".js"));
    assert.ok(published.has(g.song + ".mp3") && fs.existsSync("public/" + g.song + ".mp3"), g.id);
    assert.match(fs.readFileSync("public/g-" + g.id + ".js", "utf8"), new RegExp('Party\\.add\\("' + g.id + '"'));
    assert.ok(fs.readFileSync("public/index.html", "utf8").includes("/g-" + g.id + ".js"), g.id);
  }
  for (const n of Catalog.nights) {
    assert.ok(!n.games.length || n.games.length >= 5, n.id);
    assert.ok(n.games.every(Catalog.get), n.id);
  }
});

test("the quiz bank has one right answer and three different wrong ones", () => {
  const rows = [...fs.readFileSync("public/g-quiz.js", "utf8").matchAll(/^ {4}(\[".*"\]),$/gm)].map((m) => JSON.parse(m[1]));
  assert.ok(rows.length > 110);
  assert.equal(new Set(rows.map((r) => r[0])).size, rows.length);
  for (const r of rows) {
    assert.equal(r.length, 5, r[0]);
    assert.equal(new Set(r.slice(1).map((s) => s.toLowerCase())).size, 4, r[0]);
    assert.ok(r[0].length <= 90 && r.slice(1).every((s) => s.length <= 40), r[0]);
  }
});

test("everyone gets the same daily course, a new one each day, and bad links are ignored", () => {
  const roll = (day) => Array.from({ length: 40 }, Daily.dice(day));
  assert.deepEqual(roll(7), roll(7));
  assert.notDeepEqual(roll(7), roll(8));
  assert.ok(roll(7).every((n) => n >= 0 && n < 1));
  assert.equal(Daily.number(new Date(2026, 11, 26, 0, 1)), 1);
  assert.equal(Daily.number(new Date(2026, 11, 26, 23, 59)), 1);
  assert.equal(Daily.number(new Date(2027, 0, 1, 12)), 7);
  assert.equal(Daily.number(new Date(2001, 0, 1)), 1);
  assert.deepEqual(Daily.read("?flap=3.14"), { day: 3, score: 14 });
  for (const bad of ["", "3", "3.", ".4", "3.99999", "3.1.4", "-1.4", "<b>.4", "3.4 "]) assert.equal(Daily.read("?flap=" + encodeURIComponent(bad)), null, bad);
});
test("a dare link holds a known game and a score and nothing else gets through", () => {
  assert.deepEqual(Catalog.dare("?dare=snow.28"), { id: "snow", target: 28 });
  for (const bad of ["", "snow", "snow.", "snow.-1", "snow.1e9", "snow.999999", "kart.5", "__proto__.5", "constructor.3", "<b>.4", "snow.4.5", " snow.4"])
    assert.equal(Catalog.dare("?dare=" + encodeURIComponent(bad)), null, bad);
});

test("a phone redraws only a checked result, and every spoken line is shipped", () => {
  const run = (name, extra) => new Function("Catalog", "Racer", "Garage", "Stage", "return " + /const (\w+) = ([\s\S]*);\s*$/.exec(fs.readFileSync("public/" + name + ".js", "utf8"))[2])(Catalog, Racer, extra, {});
  const Brag = run("brag", { home: () => "https://game.test/" });
  const good = { id: "snow", slot: 3, rank: 1, score: 12, note: "12 hits", look: [1, 0, 2, 0], champ: false };
  assert.deepEqual(Brag.clean({ ...good, extra: "x" }), good);
  for (const bad of [null, 4, "x", { ...good, id: "nope" }, { ...good, slot: 9 }, { ...good, rank: 0 }, { ...good, rank: "1" }, { ...good, score: NaN }]) assert.equal(Brag.clean(bad), null);
  assert.deepEqual(Brag.clean({ ...good, look: ["<b>", -1, 1e9], note: "x".repeat(99) }).look, [0, 0, 0, 0]);
  assert.equal(Brag.link("snow", -4), "https://game.test/?dare=snow.0");
  const Hype = run("hype");
  assert.equal(new Set([0, 1, 2, 3, 4, 5, 6, 7].map(Hype.title)).size, 8);
  for (let i = 0; i < 300; i++) assert.ok(Hype.quip(1 + (i % 8), 8, i).length <= 40);
  for (const line of fs.readFileSync("tools/voice.py", "utf8").matchAll(/^ {4}"(\w+)": \("/gm)) assert.ok(published.has("say-" + line[1] + ".mp3"), line[1]);
});

test("custom quiz decks round-trip in URLs and reject malformed, duplicate or oversized input", () => {
  const sample = {
    t: "Family Quiz 🎉",
    b: "Bubble",
    q: [
      ["Who stole the fish?", "Bubble", "Mochi", "Whiskers", "Ghost"],
      ["Best game night snack?", "Pizza", "Ice", "Soap", "Rocks"],
      ["Who blames lag?", "Everyone", "Nobody", "The TV", "The cat"],
    ],
  };
  const tok = Deck.encode(sample);
  assert.ok(tok.length > 20 && /^[A-Za-z0-9_-]+$/.test(tok));
  assert.deepEqual(Deck.read("?deck=" + tok), sample);
  const dirty = Deck.clean({ t: "  My\nQuiz\x00 ", b: "A\tb", q: sample.q });
  assert.equal(dirty.t, "My Quiz");
  assert.equal(dirty.b, "A b");
  assert.equal(Deck.clean({ t: "Too short", q: sample.q.slice(0, 2) }), null);
  assert.equal(
    Deck.clean({ t: "Dup answers", q: [["Q1?", "Same", "same", "C", "D"], ...sample.q.slice(1)] }),
    null,
  );
  for (const bad of ["", "!!!", "A".repeat(4000), Buffer.from("{}").toString("base64url")])
    assert.equal(Deck.decode(bad), null, bad.slice(0, 12));
});

test("daily quests rotate deterministically, pay once per day, include check-in gift and jackpot", () => {
  const day = 42;
  const list = Bounty.today(day);
  assert.equal(list.length, 3);
  assert.ok(["ops", "snow", "vac", "hoop"].includes(list[0].game));
  assert.equal(list[2].id, "share");
  const firstHit = Bounty.check(list[0].game, list[0].target, day);
  assert.equal(firstHit?.id, "action");
  assert.equal(Bounty.check(list[0].game, list[0].target - 1, day), null);
  assert.ok(Bounty.shared(day)?.reward > 0);
  const gift = Bounty.claimGift(day);
  assert.equal(gift?.streak, 1);
  assert.equal(gift?.reward, 10);
});

test("dynamic share cards render tailored escaped OpenGraph previews for quizzes and dares", () => {
  const deckTok = Deck.encode({
    t: 'Class <7B> & "Friends"',
    b: "Sam",
    q: [
      ["Q1?", "A", "B", "C", "D"],
      ["Q2?", "A", "B", "C", "D"],
      ["Q3?", "A", "B", "C", "D"],
    ],
  });
  const quizHtml = renderSharePage("?deck=" + deckTok, "https://example.test/");
  assert.match(quizHtml, /Class &lt;7B&gt; &amp; &quot;Friends&quot;/);
  assert.match(quizHtml, /cover-quiz\.webp/);
  assert.doesNotMatch(quizHtml, /<7B>/);
  const dareHtml = renderSharePage("?dare=ops.18&pal=0123456789abcdef", "https://example.test/");
  assert.match(dareHtml, /Can you beat 18 in Bubble Ops\?/);
  assert.match(dareHtml, /cover-ops\.webp/);
  assert.match(dareHtml, /pal=0123456789abcdef/);
  const fallback = renderSharePage("?dare=evil.999", "https://example.test/");
  assert.match(fallback, /cover\.png/);
});
