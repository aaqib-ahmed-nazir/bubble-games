// Dynamic OpenGraph social preview cards for shared dares (?dare=...) and
// custom quiz links (?deck=...). Bots read the rich preview; players go straight
// into the game via /turn.js (zero inline script, strict CSP).
const Catalog = require("../public/catalog.js");
const Deck = require("../public/deck.js");
const { publicOrigin } = require("../tools/origin.cjs");

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function renderSharePage(search, base = publicOrigin(process.env.BUBBLE_KART_ORIGIN)) {
  const params = new URLSearchParams(search);
  const deck = Deck.read(search);
  const dare = !deck ? Catalog.dare(search) : null;
  const pal = /^[a-f0-9]{16}$/.test(params.get("pal") || "") ? params.get("pal") : "";

  let title = "Bubble Games: A Growing Fleet of Browser Party Games";
  let ogTitle = "Bubble Games: A fleet of browser party games. No app needed.";
  let desc = "Play a growing fleet of browser party games starring Bubble the ginger cat and friends. Solo on a phone or up to 8 phones on the TV.";
  let image = base + "cover.png";
  let imageType = "image/png";
  let destParams = new URLSearchParams();

  if (deck) {
    const by = deck.b ? "Made by " + deck.b + " on Bubble Games. " : "A custom trivia deck on Bubble Games. ";
    title = deck.t + " | Bubble Games";
    ogTitle = "🧠 " + deck.t + " (" + deck.q.length + " questions)";
    desc = by + "Tap to play free in your browser, solo or on the TV with up to 8 phones. No sign-up.";
    image = base + "cover-quiz.webp";
    imageType = "image/webp";
    destParams.set("deck", Deck.encode(deck));
  } else if (dare) {
    const g = Catalog.get(dare.id);
    title = "Beat " + dare.target + " in " + g.name + " | Bubble Games";
    ogTitle = g.icon + " Can you beat " + dare.target + " in " + g.name + "?";
    desc = "Your friend scored " + dare.target + " in " + g.name + ". Jump straight in and beat their score in your browser. Free, no download.";
    image = base + "cover-" + g.id + ".webp";
    imageType = "image/webp";
    destParams.set("dare", dare.id + "." + dare.target);
  }
  if (pal) destParams.set("pal", pal);
  const dest = "/" + (destParams.toString() ? "?" + destParams.toString() : "");

  return `<!doctype html>
<html lang="en">
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <meta name="robots" content="noindex,nofollow" />
  <meta name="theme-color" content="#102451" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(ogTitle)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${esc(base + "s" + (destParams.toString() ? "?" + destParams.toString() : ""))}" />
  <meta property="og:image" content="${esc(image)}" />
  <meta property="og:image:type" content="${esc(imageType)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(ogTitle)}" />
  <meta name="twitter:description" content="${esc(desc)}" />
  <meta name="twitter:image" content="${esc(image)}" />
  <meta http-equiv="refresh" content="0;url=${esc(dest)}" />
  <script src="/turn.js"></script>
  <body style="background:#102451;color:#fff;font:16px sans-serif;display:grid;place-items:center;min-height:100vh;margin:0">
    <p>Opening Bubble Games… <a href="${esc(dest)}" style="color:#ffdf4a">Tap here if nothing happens</a>.</p>
  </body>
</html>`;
}

function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  const idx = (req.url || "").indexOf("?");
  const search = idx >= 0 ? req.url.slice(idx) : "";
  const html = renderSharePage(search);
  res.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "public, max-age=300",
    "X-Robots-Tag": "noindex, nofollow",
  });
  if (req.method === "HEAD") res.end();
  else res.end(html);
}

handler.renderSharePage = renderSharePage;
module.exports = handler;
