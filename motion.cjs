// Optional local HTTPS endpoint for phone browsers that require a secure context.
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path"),
  https = require("node:https");
const { execFileSync } = require("node:child_process");
const { isIP } = require("node:net");
// A disconnected Mac can temporarily advertise localhost. OpenSSL rejects
// IP:localhost. Keep the active certificate until the network returns.
function subjectNames(host) {
  const value = host.replace(/^\[|\]$/g, "");
  if (isIP(value)) return "IP:" + value + ",DNS:localhost";
  if (value === "localhost") return "DNS:localhost,IP:127.0.0.1";
  if (!/^[a-z0-9.-]{1,253}$/i.test(value))
    throw Error("Unsupported LAN address");
  return "DNS:" + value + ",DNS:localhost";
}
module.exports = function motionServer(server, port, base) {
  let address,
    failedAddress,
    retryAt = 0;
  function certificate(ip) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bubble-kart-"));
    try {
      const key = path.join(dir, "key.pem"),
        cert = path.join(dir, "cert.pem");
      const config = path.join(dir, "openssl.cnf");
      fs.writeFileSync(
        config,
        "[req]\ndistinguished_name=dn\nx509_extensions=ext\n[dn]\n[ext]\nsubjectAltName=" +
          subjectNames(ip) +
          "\nbasicConstraints=CA:FALSE\nextendedKeyUsage=serverAuth\n",
      );
      execFileSync(
        "openssl",
        [
          "req",
          "-x509",
          "-newkey",
          "rsa:2048",
          "-nodes",
          "-days",
          "30",
          "-subj",
          "/CN=Bubble Kart",
          "-config",
          config,
          "-keyout",
          key,
          "-out",
          cert,
        ],
        { stdio: "ignore" },
      );
      return { key: fs.readFileSync(key), cert: fs.readFileSync(cert) };
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
  try {
    address = new URL(base()).hostname;
    const tls = https.createServer(certificate(address), (req, res) =>
      server.emit("request", req, res),
    );
    tls.on("upgrade", (...args) => server.emit("upgrade", ...args));
    tls.on("error", (err) =>
      console.warn("Motion connection unavailable", err.message),
    );
    tls.listen(port + 1, "0.0.0.0");
    const refresh = setInterval(() => {
      const next = new URL(base()).hostname;
      if (
        next === address ||
        next === "localhost" ||
        (next === failedAddress && Date.now() < retryAt)
      )
        return;
      try {
        tls.setSecureContext(certificate(next));
        address = next;
        failedAddress = null;
      } catch {
        if (next !== failedAddress)
          console.warn(
            "Could not refresh the local motion certificate. Touch steering is available.",
          );
        failedAddress = next;
        retryAt = Date.now() + 60000;
      }
    }, 5000);
    refresh.unref();
    server.once("close", () => {
      clearInterval(refresh);
      tls.close();
    });
  } catch {
    console.warn("Motion HTTPS unavailable. Use touch steering.");
  }
};

module.exports.subjectNames = subjectNames;
