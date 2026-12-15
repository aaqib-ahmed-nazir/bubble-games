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
    if (file === "join") continue;
    assert.ok(published.has(file), name + " needs " + file);
  }
}
assert.ok(read("index.html").includes('rel="canonical" href="' + base + '"'));
assert.ok(read("index.html").includes('content="' + base + 'cover.png"'));
assert.ok(read("garage.js").includes(JSON.stringify(base)));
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
