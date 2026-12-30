const fs = require("node:fs");
const assert = require("node:assert/strict");
const { published } = require("./assets.cjs");
const { publicOrigin } = require("./origin.cjs");
const base = publicOrigin(process.env.BUBBLE_KART_ORIGIN);
const read = (name) => fs.readFileSync("dist/" + name, "utf8");
assert.deepEqual(new Set(fs.readdirSync("dist")), published);
for (const name of published) {
  const entry = fs.lstatSync("dist/" + name);
  assert.ok(entry.isFile() && entry.size > 0, name);
}
for (const name of ["index.html", "controller.html"]) {
  const doc = read(name);
  assert.ok(doc.includes('src="/hosted.js"'), name);
  assert.ok(
    doc.indexOf('src="/hosted.js"') < doc.indexOf('src="/app.js"'),
    name,
  );
  const references = doc.matchAll(/(?:src|href)="\/([^"?#]+)"/g);
  for (const [, file] of references) {
    if (["join", "today", "terms", "privacy", "games", "tv", "make-quiz"].includes(file)) continue;
    assert.ok(published.has(file), name + " needs " + file);
  }
}
assert.ok(read("index.html").includes('rel="canonical" href="' + base + '"'));
assert.ok(read("index.html").includes('content="' + base + 'cover.png"'));
assert.ok(read("terms.html").includes('rel="canonical" href="' + base + 'terms"'));
assert.ok(read("privacy.html").includes('rel="canonical" href="' + base + 'privacy"'));
assert.ok(read("games.html").includes('rel="canonical" href="' + base + 'games"'));
assert.ok(read("tv.html").includes('rel="canonical" href="' + base + 'tv"'));
assert.ok(read("make-quiz.html").includes('rel="canonical" href="' + base + 'make-quiz"'));
assert.ok(read("robots.txt").includes("Sitemap: " + base + "sitemap.xml"));
assert.ok(read("sitemap.xml").includes("<loc>" + base + "games</loc>"));
assert.ok(read("garage.js").includes(JSON.stringify(base)));
const files = JSON.parse(/files = (\[.*?\]);/.exec(read("sw.js"))[1]);
assert.match(read("sw.js"), /version = "[0-9a-f]{12}";/);
assert.match(read("party.js"), /src="\/trailer\.mp4\?v=[0-9a-f]{10}"/);
assert.ok(files.includes("/phone.html") && files.includes("/hosted.js"));
for (const file of files) assert.ok(published.has(file.slice(1)), file);
const headers = require("../vercel.json").headers[0].headers;
const csp = headers.find((h) => h.key === "Content-Security-Policy").value;
assert.match(csp, /script-src 'self';/);
assert.match(csp, /object-src 'none';/);
assert.ok(
  headers.some((h) => h.key === "Referrer-Policy" && h.value === "no-referrer"),
);
console.log(
  "Checked " +
    published.size +
    " release assets, page references, canonical URLs and headers.",
);
