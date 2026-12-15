// Rebuild the checked-in app icons from Bubble's vector badge with librsvg.
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "../public");
const logo = fs.readFileSync(path.join(root, "favicon.svg"), "utf8");
const square = logo
  .replace('viewBox="0 0 256 256"', 'viewBox="-40 -40 336 336"')
  .replace(
    "</defs>",
    '</defs><rect x="-40" y="-40" width="336" height="336" fill="#102451"/>',
  );
function png(size, source = logo) {
  return execFileSync(
    "rsvg-convert",
    ["-w", String(size), "-h", String(size)],
    { input: source },
  );
}
function write(file, data) {
  fs.writeFileSync(path.join(root, file), data);
}
write("apple-touch-icon.png", png(180, square));
write("icon-192.png", png(192));
write("icon-512.png", png(512));
write("icon-maskable.png", png(512, square));
const sizes = [16, 32, 48];
const directory = Buffer.alloc(6 + 16 * sizes.length);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(sizes.length, 4);
let offset = directory.length;
const bitmaps = sizes.map((size, i) => {
  const bitmap = png(size);
  const idx = 6 + i * 16;
  directory[idx] = directory[idx + 1] = size;
  directory.writeUInt16LE(1, idx + 4);
  directory.writeUInt16LE(32, idx + 6);
  directory.writeUInt32LE(bitmap.length, idx + 8);
  directory.writeUInt32LE(offset, idx + 12);
  offset += bitmap.length;
  return bitmap;
});
write("favicon.ico", Buffer.concat([directory, ...bitmaps]));
