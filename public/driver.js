// Common rules for the keyboard, WebRTC TV and local game server.
const Racer = (() => {
  function nickname(value) {
    if (typeof value !== "string") return "";
    return Array.from(
      value
        .normalize("NFKC")
        .replace(/[\p{Cf}\p{Cc}\p{Cs}]/gu, "")
        .replace(/\s+/gu, " ")
        .trim(),
    )
      .slice(0, 12)
      .join("")
      .trim();
  }
  const key = (value) => nickname(value).toLowerCase();
  const slot = (n) => Number.isInteger(n) && n >= 0 && n < 8;
  const identity = (id) => typeof id === "string" && /^[\w-]{8,64}$/.test(id);
  function pick(free, random = Math.random) {
    const pool = [1, 2, 3, 4, 5, 6, 7].filter(free);
    if (pool.length) return pool[Math.floor(random() * pool.length)];
    return free(0) ? 0 : -1;
  }
  // These only affect appearance. A controller never supplies speed or physics.
  const kits = [
    {
      name: "Bubble Classic",
      cost: 0,
      desc: "The original scarf and spoiler.",
    },
    { name: "Cardboard GT", cost: 15, desc: "Handle with care. Contains cat." },
    { name: "Tuna Tin", cost: 35, desc: "The lid is your spoiler." },
    { name: "Salmon Roll", cost: 60, desc: "Fresh fish. Very fast delivery." },
    {
      name: "Comet Cat",
      cost: 90,
      desc: "Twin jets for a trip past the moon.",
    },
    { name: "Royal Purr", cost: 135, desc: "A gilded ride for house royalty." },
  ];
  const kit = (n) => (Number.isInteger(n) && n >= 0 && n < kits.length ? n : 0);
  return { nickname, key, slot, identity, pick, kits, kit };
})();
if (typeof module !== "undefined") module.exports = Racer;
