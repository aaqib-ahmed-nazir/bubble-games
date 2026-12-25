// Bubble Games as an app: it opens without a connection once it has been
// loaded online. The build fills in both of these values.
const version = "dev";
const files = [];
const store = "bubble-" + version;
const known = /^\/[\w.-]+\.(html|css|js|webp|png|svg|ico|woff2|mp3|webmanifest)$/;
const media = /\.(webp|png|woff2|mp3)$|three\.min\.js$/;

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches
      .open(store)
      .then((cache) =>
        cache.addAll(files.map((f) => new Request(f, { cache: "no-cache" }))),
      ),
  );
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== store).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});
async function reply(request, path) {
  const cache = await caches.open(store);
  const saved = await cache.match(path);
  // Pictures and music come from this phone. Code is checked online first, so
  // a phone and the TV it joins are always on the same version.
  if (saved && media.test(path) && version !== "dev") return saved;
  try {
    const fresh = await fetch(request);
    if (fresh.status === 200 && !fresh.redirected)
      await cache.put(path, fresh.clone()).catch(() => {});
    return fresh;
  } catch (error) {
    if (saved) return saved;
    throw error;
  }
}
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  const path = url.pathname === "/" ? "/index.html" : url.pathname;
  // Rooms, pairing and anything unknown always go straight to the network.
  if (
    e.request.method !== "GET" ||
    url.origin !== location.origin ||
    e.request.headers.has("range") ||
    !known.test(path)
  )
    return;
  e.respondWith(reply(e.request, path));
});
