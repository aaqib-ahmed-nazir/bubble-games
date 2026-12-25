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
  // Outfits are four small numbers: hat, face, wear and coat. They travel with
  // the nickname and only ever change how a player looks.
  const item = (name, cost = 0) => ({ name, cost });
  // Never for sale. These unlock when friends play from an invite link.
  const gift = (name, friends) => ({ name, cost: 0, friends });
  const wardrobe = {
    hat: [
      item("No hat"),
      item("Santa hat"),
      item("Party hat"),
      item("Bobble beanie", 10),
      item("Antlers", 15),
      item("Top hat", 20),
      item("Flower crown", 20),
      item("Headphones", 25),
      item("Chef hat", 25),
      item("Pirate hat", 30),
      item("Wizard hat", 40),
      item("Viking helmet", 45),
      item("Halo", 55),
      item("Royal crown", 90),
      gift("Bestie hearts", 1),
    ],
    face: [
      item("Bare face"),
      item("Race goggles"),
      item("Cool shades"),
      item("Round specs", 10),
      item("Red nose", 10),
      item("Heart glasses", 15),
      item("Eye patch", 15),
      item("Moustache", 20),
      item("Star glasses", 25),
      item("Monocle", 30),
    ],
    wear: [
      item("Racing scarf"),
      item("Bow tie"),
      item("Bell collar", 5),
      item("Cosy jumper", 15),
      item("Tutu", 20),
      item("Backpack", 20),
      item("Hero cape", 30),
      item("Angel wings", 50),
      item("Jet pack", 65),
      gift("Butterfly wings", 3),
    ],
    coat: [
      item("Natural"),
      item("Midnight", 10),
      item("Snowball", 10),
      item("Candyfloss", 20),
      item("Minty", 20),
      item("Ocean", 25),
      item("Lava", 35),
      item("Galaxy", 60),
      item("Solid gold", 110),
      gift("Aurora coat", 5),
    ],
  };
  const rails = Object.keys(wardrobe);
  const look = (value) =>
    rails.map((rail, i) =>
      Array.isArray(value) &&
      Number.isInteger(value[i]) &&
      value[i] >= 0 &&
      value[i] < wardrobe[rail].length
        ? value[i]
        : 0,
    );
  return {
    nickname,
    key,
    slot,
    identity,
    pick,
    kits,
    kit,
    wardrobe,
    rails,
    look,
  };
})();
if (typeof module !== "undefined") module.exports = Racer;
