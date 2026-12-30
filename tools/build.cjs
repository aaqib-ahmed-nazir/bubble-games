// Only the browser game is included. Test rooms, source photos, recordings
// and launch materials never enter the web bundle.
const fs = require("node:fs"),
  path = require("node:path"),
  esbuild = require("esbuild");
const { publicOrigin, defaultOrigin } = require("./origin.cjs");
const canonical = publicOrigin(process.env.BUBBLE_KART_ORIGIN);
const out = path.join(__dirname, "../dist");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const { assets } = require("./assets.cjs");
for (const f of assets) {
  if (!fs.lstatSync("public/" + f).isFile())
    throw Error("Expected a regular game asset: " + f);
  const output = path.join(out, f);
  if (f.endsWith(".html")) {
    let html = fs
      .readFileSync("public/" + f, "utf8")
      .replace(
        '<script src="/app.js">',
        '<script src="/hosted.js"></script>\n    <script src="/app.js">',
      );
    html = html.replaceAll(defaultOrigin, canonical);
    fs.writeFileSync(output, html);
  } else if (f === "garage.js" || f === "robots.txt" || f === "sitemap.xml") {
    const text = fs.readFileSync("public/" + f, "utf8");
    fs.writeFileSync(output, text.replaceAll(defaultOrigin, canonical));
  } else if ((f.endsWith(".css") || f.endsWith(".js")) && !["sw.js", "three.min.js", "jsqr.js"].includes(f)) {
    // Classic scripts share global names. Preserve identifiers across files.
    const result = esbuild.transformSync(fs.readFileSync("public/" + f, "utf8"), {
      loader: f.endsWith(".css") ? "css" : "js",
      minifyWhitespace: true,
      minifySyntax: true,
      legalComments: "eof",
    });
    fs.writeFileSync(output, result.code);
  } else fs.copyFileSync("public/" + f, output);
}
esbuild.buildSync({
  entryPoints: ["hosted.js"],
  outfile: path.join(out, "hosted.js"),
  bundle: true,
  minify: true,
  platform: "browser",
  target: "es2021",
  legalComments: "eof",
});
const licenses = fs
  .readdirSync("licenses")
  .sort()
  .map((f) => fs.readFileSync("licenses/" + f, "utf8"));
for (const name of ["qrcode", "dijkstrajs"]) {
  const dir = path.join("node_modules", name);
  if (!fs.existsSync(dir)) continue;
  const license = fs
    .readdirSync(dir)
    .find((f) => /^licen[sc]e(\.\w+)?$/i.test(f));
  if (license)
    licenses.push(
      name + "\n" + fs.readFileSync(path.join(dir, license), "utf8"),
    );
}
// The service worker keeps one complete copy of a release. Music is kept once
// it has been heard, so opening the site does not download every tune. The
// trailer is never kept.
const { published } = require("./assets.cjs");
const { createHash } = require("node:crypto");
// A new trailer gets a new address, so nobody is shown an old copy.
const party = path.join(out, "party.js"),
  film = createHash("sha256").update(fs.readFileSync(path.join(out, "trailer.mp4"))).digest("hex").slice(0, 10);
fs.writeFileSync(party, fs.readFileSync(party, "utf8").replace("/trailer.mp4", "/trailer.mp4?v=" + film));
const hash = createHash("sha256");
const keep = [...published].filter(
  (f) => !/\.mp[34]$|^(sw\.js|credits\.txt|cover\.png|today\.(png|html)|terms\.html|privacy\.html|games\.html|tv\.html|ar\.html|make-quiz\.html|robots\.txt|sitemap\.xml|google[a-f0-9]+\.html)$/.test(f),
);
// Any changed file makes a new version, including music, which is kept too.
for (const f of [...published].filter((f) => !/^(sw\.js|credits\.txt)$/.test(f)).sort())
  hash.update(f).update(fs.readFileSync(path.join(out, f)));
const worker = path.join(out, "sw.js");
fs.writeFileSync(
  worker,
  fs
    .readFileSync(worker, "utf8")
    .replace('"dev";', JSON.stringify(hash.digest("hex").slice(0, 12)) + ";")
    .replace("files = []", "files = " + JSON.stringify(keep.map((f) => "/" + f))),
);
fs.writeFileSync(path.join(out, "credits.txt"), licenses.join("\n\n"));
console.log("Bubble Games web build ready in dist/");
