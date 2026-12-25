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
  } else if (f === "garage.js") {
    const js = fs.readFileSync("public/garage.js", "utf8");
    fs.writeFileSync(output, js.replaceAll(defaultOrigin, canonical));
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
// it has been heard, so opening the site does not download every tune.
const { published } = require("./assets.cjs");
const hash = require("node:crypto").createHash("sha256");
const keep = [...published].filter(
  (f) => !/\.mp3$|^(sw\.js|credits\.txt|cover\.png)$/.test(f),
);
for (const f of keep) hash.update(f).update(fs.readFileSync(path.join(out, f)));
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
