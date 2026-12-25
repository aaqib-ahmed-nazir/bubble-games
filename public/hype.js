// The commentary: short, silly and safe to read out in front of Gran.
const Hype = (() => {
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const wins = ["+1000 aura", "Absolute cinema", "Certified W", "Chat, is this real?", "Main character energy", "Locked in. huss huss", "Let them cook", "Not larping. Actual W"];
  const near = ["Lowkey robbed", "So close it hurts", "Silver-ish aura", "Next one is yours, trust", "Locked in, just late", "Larping as first place"];
  const losses = ["Cooked.", "-1000 aura", "NPC moment", "Skill issue", "Go touch grass, then rematch", "That was a side quest", "Emotional damage", "Larping as a winner"];
  // One champion's name per animal, in slot order.
  const names = [
    "Bubblino Purrfettino",
    "Quackarella Splasherella",
    "Tigretto Spaghetto",
    "Pandolino Bambolino",
    "Ranocchio Ribbitino",
    "Porcellino Crashino",
    "Koalero Dormilero",
    "Scimmietto Bananetto",
  ];
  // The group leader, better known as the GL. The pack answers with a howl.
  const alpha = ["AROOO! Alpha W", "The GL has spoken. AROOO!", "Leader of the pack. AROOO!"],
    omega = ["The pack wants a new GL", "GL cooked by the group chat", "Alpha? More like alfalfa"];
  const shouts = {
    pop: ["MEGA POP!", "ABSOLUTE CINEMA!", "LET THEM COOK!"],
    spill: ["Overflow!", "Cooked!", "Emotional damage!"],
    caught: ["Caught!", "Caught in 4K!", "Busted!"],
    vase: ["Not the vase!", "-1000 aura!", "Gran saw that!"],
    wrong: ["Nope!", "Be so for real!", "Not it, chat!"],
  };
  const quip = (rank, of, score, leader) =>
    score === 67 ? "SIX SEVEN" : leader && rank === 1 ? pick(alpha) : leader && rank === of ? pick(omega) : rank === 1 ? pick(wins) : rank <= Math.max(2, Math.ceil(of / 2)) ? pick(near) : pick(losses);
  let quiet = 0;
  // Spoken praise in the middle of a game, never twice in quick succession.
  function cook() {
    if (performance.now() < quiet) return;
    quiet = performance.now() + 20000;
    Stage.sfx.say("cook", 0.75);
  }
  return { pick, quip, cook, title: (slot) => names[slot] ?? names[0], shout: (k) => pick(shouts[k]) };
})();
