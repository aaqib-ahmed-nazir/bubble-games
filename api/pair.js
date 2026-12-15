const http = require("node:http");
const { getCache } = require("@vercel/functions");
const { attachPairing } = require("../lib/pair.cjs");
const server = http.createServer((req, res) => handle(req, res));
const handle = attachPairing(
  server,
  getCache({ namespace: "bubble-kart-pair-v1" }),
);
module.exports = server;
