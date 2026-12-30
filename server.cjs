const http = require("http"),
  fs = require("fs"),
  os = require("os"),
  QR = require("qrcode"),
  { WebSocketServer } = require("ws"),
  crypto = require("crypto");
const { assets, published } = require("./tools/assets.cjs");
const port = Number(process.env.PORT || 3000);
const preview = process.env.WEB_BUILD === "1";
// A hosted game can advertise the origin of its HTTPS reverse proxy.
// Local play still follows the computer's active Wi-Fi address.
const publicURL = process.env.PUBLIC_URL && new URL(process.env.PUBLIC_URL);
if (
  publicURL &&
  (!["http:", "https:"].includes(publicURL.protocol) ||
    publicURL.pathname !== "/" ||
    publicURL.search ||
    publicURL.hash ||
    publicURL.username ||
    publicURL.password)
)
  throw new Error("PUBLIC_URL must be an HTTP or HTTPS origin without a path.");
function currentBase() {
  if (publicURL) return publicURL.origin;
  const ips = Object.entries(os.networkInterfaces()).flatMap(([key, a]) =>
    a
      .filter((i) => !i.internal && i.family === "IPv4")
      .map((i) => ({ key, ip: i.address })),
  );
  const ip =
    process.env.LAN_IP ||
    ips.find((i) => /^en/.test(i.key))?.ip ||
    ips[0]?.ip ||
    "localhost";
  return "http://" + ip + ":" + port;
}
function updateQR(room, base) {
  const url = base + "/" + room.code;
  if (room.url === url) return;
  room.url = url;
  QR.toDataURL(url, { margin: 1, width: 320, color: { dark: "#101b39" } })
    .then((qr) => {
      if (room.url === url)
        send(room.host, {
          type: "room",
          url,
          qr,
          code: room.code,
          hosted: !!publicURL,
        });
    })
    .catch(() => {
      room.url = null;
    });
}
setInterval(() => {
  if (!rooms.size) return;
  const base = currentBase();
  for (const room of rooms.values()) updateQR(room, base);
}, 3000);
const types = {
  html: "text/html; charset=utf-8",
  mp3: "audio/mpeg",
  mp4: "video/mp4",
  css: "text/css",
  js: "text/javascript",
  woff2: "font/woff2",
  webp: "image/webp",
  ico: "image/x-icon",
  png: "image/png",
  svg: "image/svg+xml",
  webmanifest: "application/manifest+json",
  txt: "text/plain; charset=utf-8",
  xml: "application/xml; charset=utf-8",
};
const shareHandler = require("./api/share.js");
const server = http.createServer((req, res) => {
  for (const { key, value } of require("./vercel.json").headers[0].headers) {
    let header = value;
    if (key === "Content-Security-Policy") {
      const scheme = req.socket.encrypted ? "wss:" : "ws:";
      const host = req.headers.host || "";
      const local = /^[a-z0-9.\-]+(:[0-9]+)?$/i.test(host)
        ? scheme + "//" + host
        : "";
      header = value.replace(/wss:[^;]+/, local);
    }
    res.setHeader(key, header);
  }
  if (preview && req.url === "/api/pair") return pair(req, res);
  if (req.method !== "GET" && req.method !== "HEAD")
    return res.writeHead(405, { Allow: "GET, HEAD" }).end();
  let path = req.url.split("?")[0];
  if (path === "/s" || path === "/api/share") return shareHandler(req, res);
  if (path === "/healthz")
    return res
      .writeHead(200, {
        "Content-Type": "text/plain",
        "Cache-Control": "no-store",
      })
      .end("Bubble Games OK");
  if (path === "/") path = "/index.html";
  else if (path === "/today") path = "/today.html";
  else if (path === "/games") path = "/games.html";
  else if (path === "/tv") path = "/tv.html";
  else if (path === "/ar") path = "/ar.html";
  else if (path === "/make-quiz") path = "/make-quiz.html";
  else if (path === "/terms") path = "/terms.html";
  else if (path === "/privacy") path = "/privacy.html";
  else if (
    /^\/[a-zA-Z0-9]{4}\/?$/.test(path) ||
    (preview && /^\/[a-zA-Z0-9]{6}\/?$/.test(path))
  )
    path = "/controller.html";
  const ext = /^\/[\w.-]+\.(\w+)$/.exec(path)?.[1];
  if (
    !Object.hasOwn(types, ext) ||
    !(preview ? published : assets).has(path.slice(1))
  )
    return res.writeHead(404).end();
  const file = __dirname + (preview ? "/dist" : "/public") + path;
  fs.lstat(file, (err, stats) => {
    if (err || !stats.isFile()) return res.writeHead(404).end();
    res.setHeader("Content-Type", types[ext]);
    // Validate cached files so phones get matching controls after a TV update.
    res.setHeader(
      "Cache-Control",
      ext === "html" ? "private, no-store" : "no-cache",
    );
    if (ext === "html") {
      return fs.readFile(file, "utf8", (error, html) => {
        if (error) return res.writeHead(500).end();
        if (publicURL)
          html = html.replaceAll(
            "https://games.bubblenapping.top/",
            publicURL.origin + "/",
          );
        res.end(html);
      });
    }
    const tag = '"' + stats.size + "-" + stats.mtimeMs + '"';
    res.setHeader("ETag", tag);
    if (req.headers["if-none-match"] === tag) return res.writeHead(304).end();
    // Safari only plays a video that can be asked for in parts.
    const part = ext === "mp4" && /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
    const start = part ? Number(part[1]) : 0;
    const end = Math.min(part && part[2] ? Number(part[2]) : Infinity, stats.size - 1);
    if (ext === "mp4") res.setHeader("Accept-Ranges", "bytes");
    if (part) {
      if (start > end)
        return res.writeHead(416, { "Content-Range": "bytes */" + stats.size }).end();
      res.statusCode = 206;
      res.setHeader("Content-Range", "bytes " + start + "-" + end + "/" + stats.size);
    }
    res.setHeader("Content-Length", end - start + 1);
    if (req.method === "HEAD") return res.end();
    const stream = fs.createReadStream(file, part ? { start, end } : {});
    stream.on("error", () => res.destroy());
    res.on("close", () => stream.destroy());
    stream.pipe(res);
  });
});
const { attachRoom, send } = require("./room.cjs");
const rooms = new Map();
const pair = preview ? require("./lib/pair.cjs").attachPairing(server) : null;
const sockets = new WebSocketServer({
  ...(preview ? { noServer: true } : { server }),
  path: "/",
  maxPayload: 16384,
  verifyClient({ origin, req }) {
    if (preview || sockets.clients.size >= 128) return false;
    if (!origin) return true;
    return publicURL
      ? origin === publicURL.origin
      : origin ===
          (req.socket.encrypted ? "https://" : "http://") + req.headers.host;
  },
});
sockets.on("connection", (ws) => {
  ws.on("error", () => ws.terminate());
  ws.alive = true;
  ws.on("pong", () => (ws.alive = true));
  attachRoom(
    ws,
    rooms,
    () => crypto.randomBytes(2).toString("hex").toUpperCase(),
    (room) => updateQR(room, currentBase()),
  );
});
setInterval(() => {
  for (let w of sockets.clients) {
    if (!w.alive) w.terminate();
    else {
      w.alive = false;
      w.ping();
    }
  }
}, 10000);
server.listen(port, "0.0.0.0", () =>
  console.log("Bubble Games • " + currentBase()),
);
if (!preview && !publicURL && process.env.MOTION_HTTPS !== "off")
  require("./motion.cjs")(server, port, currentBase);
