// Compare a public release against a local build without cookies or credentials.
// Use only on a deployment you administer. This does not create any game rooms.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { published } = require("./assets.cjs");
const { publicOrigin } = require("./origin.cjs");
const origin = publicOrigin(process.env.BUBBLE_KART_ORIGIN);

async function verify() {
  const todo = [...published, "join", "today", "?tv", "?play", "?daily"];
  const headers = require("../vercel.json").headers[0].headers;
  let checked = 0;
  async function checkFile(route) {
    const file =
      route === "join"
        ? "controller.html"
        : route.startsWith("?")
          ? "index.html"
          : route === "today"
            ? "today.html"
            : route;
    const expected = fs.readFileSync("dist/" + file);
    const url = new URL(route === "index.html" ? "" : route, origin);
    const response = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(30000),
    });
    assert.equal(
      response.status,
      200,
      route + " returned HTTP " + response.status,
    );
    for (const { key, value } of headers) {
      assert.equal(response.headers.get(key), value, route + " changed " + key);
    }
    if (route === "join") {
      assert.match(response.headers.get("cache-control") || "", /no-store/);
      assert.match(response.headers.get("x-robots-tag") || "", /noindex/);
    }
    let size = 0;
    for await (const part of response.body) {
      const end = size + part.length;
      assert.ok(
        end <= expected.length && expected.subarray(size, end).equals(part),
        route + " differs from the local build",
      );
      size = end;
    }
    assert.equal(size, expected.length, route + " has an incomplete response");
    checked++;
  }
  async function worker() {
    while (todo.length) await checkFile(todo.pop());
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  console.log(
    "Verified " + checked + " responses, including headers, at " + origin,
  );
}

verify().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
