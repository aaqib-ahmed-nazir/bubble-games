// Build-time public links must stay independent of a player's room, local
// network and preview host. The optional setting is an HTTPS origin only.
const { isIP } = require("node:net");
const defaultOrigin = "https://bubble-game-night.vercel.app/";
function publicOrigin(raw) {
  if (!raw) return defaultOrigin;
  const url = new URL(raw);
  if (
    url.protocol !== "https:" ||
    url.port ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    !/^https:\/\/[a-z0-9.-]+\/?$/i.test(raw) ||
    !url.hostname.includes(".") ||
    /\.(localhost|local|internal)$/i.test(url.hostname) ||
    isIP(url.hostname) ||
    url.hostname
      .split(".")
      .some((label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))
  )
    throw Error(
      "BUBBLE_KART_ORIGIN needs a public HTTPS hostname with no path.",
    );
  return url.origin + "/";
}
module.exports = { publicOrigin, defaultOrigin };
