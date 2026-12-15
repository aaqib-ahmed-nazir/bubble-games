// Opt in game assets here. A source image or recording copied into public/
// by a designer must remain off both the LAN server and the hosted site.
const numbered = (prefix, extension, count) =>
  Array.from({ length: count }, (_, i) => prefix + i + "." + extension);
const scripts = [
  "app",
  "audio",
  "bubble",
  "chase",
  "driver",
  "game",
  "garage",
  "landmarks",
  "menu",
  "pace-data",
  "podium",
  "race",
  "rivalry",
  "road",
  "three.min",
  "tilt",
  "touch",
  "worlds",
];
const assets = new Set([
  "index.html",
  "controller.html",
  "style.css",
  "game.webmanifest",
  "remote.webmanifest",
  "body.woff2",
  "icons.woff2",
  "title.woff2",
  "apple-touch-icon.png",
  "favicon.ico",
  "favicon.svg",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable.png",
  "cover.png",
  "bubble.webp",
  ...scripts.map((name) => name + ".js"),
  ...numbered("course", "mp3", 9),
  ...numbered("track", "webp", 9),
  ...numbered("kart", "webp", 6),
]);
const published = new Set([...assets, "hosted.js", "credits.txt"]);
module.exports = { assets, published };
