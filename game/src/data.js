// data.js — every card, creature, relic and omen in Lanterns of the Hollow Tide.
// Original names and numbers; the engine reads these tables and nothing else.

export const CARD_TYPES = { attack: "Attack", skill: "Skill", power: "Power" };

// fx keys understood by the engine:
// dmg (per hit), hits, block, draw, energy, strength, weak, vuln, rot (poison),
// heal, gold, exhaustSelf, allEnemies, weakSelf, frailSelf, retainBlock
export const CARDS = {
  spark:      { name: "Lantern Spark", cost: 1, type: "attack", rarity: "starter", icon: "✦", hue: 38,
                text: "Deal 6 damage.", fx: { dmg: 6 }, up: { text: "Deal 9 damage.", fx: { dmg: 9 } } },
  brace:      { name: "Tide Brace", cost: 1, type: "skill", rarity: "starter", icon: "◈", hue: 199,
                text: "Gain 5 Block.", fx: { block: 5 }, up: { text: "Gain 8 Block.", fx: { block: 8 } } },
  gaff:       { name: "Gaff Hook", cost: 1, type: "attack", rarity: "common", icon: "⚓", hue: 16,
                text: "Deal 5 damage. Apply 1 Weak.", fx: { dmg: 5, weak: 1 },
                up: { text: "Deal 7 damage. Apply 2 Weak.", fx: { dmg: 7, weak: 2 } } },
  swell:      { name: "Rising Swell", cost: 2, type: "attack", rarity: "common", icon: "≋", hue: 210,
                text: "Deal 7 damage to ALL enemies.", fx: { dmg: 7, allEnemies: true },
                up: { text: "Deal 10 damage to ALL enemies.", fx: { dmg: 10, allEnemies: true } } },
  oilskin:    { name: "Oilskin Coat", cost: 1, type: "skill", rarity: "common", icon: "☂", hue: 160,
                text: "Gain 7 Block. Draw 1 card.", fx: { block: 7, draw: 1 },
                up: { text: "Gain 10 Block. Draw 1 card.", fx: { block: 10, draw: 1 } } },
  kindle:     { name: "Kindle", cost: 0, type: "skill", rarity: "common", icon: "♨", hue: 28,
                text: "Gain 1 Energy. Exhaust.", fx: { energy: 1, exhaustSelf: true },
                up: { text: "Gain 2 Energy. Exhaust.", fx: { energy: 2, exhaustSelf: true } } },
  saltcut:    { name: "Salt Cut", cost: 1, type: "attack", rarity: "common", icon: "✂", hue: 340,
                text: "Deal 4 damage. Apply 3 Rot.", fx: { dmg: 4, rot: 3 },
                up: { text: "Deal 6 damage. Apply 5 Rot.", fx: { dmg: 6, rot: 5 } } },
  fogbell:    { name: "Fog Bell", cost: 1, type: "skill", rarity: "common", icon: "♪", hue: 262,
                text: "Apply 2 Weak to ALL enemies.", fx: { weak: 2, allEnemies: true },
                up: { text: "Apply 3 Weak to ALL enemies.", fx: { weak: 3, allEnemies: true } } },
  harpoon:    { name: "Glass Harpoon", cost: 2, type: "attack", rarity: "uncommon", icon: "➤", hue: 190,
                text: "Deal 14 damage.", fx: { dmg: 14 },
                up: { text: "Deal 19 damage.", fx: { dmg: 19 } } },
  undertow:   { name: "Undertow", cost: 1, type: "attack", rarity: "uncommon", icon: "↺", hue: 222,
                text: "Deal 3 damage 3 times.", fx: { dmg: 3, hits: 3 },
                up: { text: "Deal 4 damage 3 times.", fx: { dmg: 4, hits: 3 } } },
  barnacle:   { name: "Barnacle Shell", cost: 2, type: "power", rarity: "uncommon", icon: "◎", hue: 96,
                text: "At the start of your turn, gain 4 Block.", fx: { powerBlock: 4 },
                up: { text: "At the start of your turn, gain 6 Block.", fx: { powerBlock: 6 } } },
  wicktrim:   { name: "Trim the Wick", cost: 1, type: "power", rarity: "uncommon", icon: "✧", hue: 46,
                text: "Gain 2 Strength.", fx: { strength: 2 },
                up: { text: "Gain 3 Strength.", fx: { strength: 3 } } },
  lanternOil: { name: "Lantern Oil", cost: 1, type: "skill", rarity: "uncommon", icon: "⚱", hue: 52,
                text: "Draw 3 cards. Exhaust.", fx: { draw: 3, exhaustSelf: true },
                up: { cost: 0, text: "Draw 3 cards. Exhaust.", fx: { draw: 3, exhaustSelf: true } } },
  riptide:    { name: "Riptide", cost: 1, type: "attack", rarity: "uncommon", icon: "∿", hue: 178,
                text: "Deal 8 damage. If it kills, gain 1 Energy and draw 1.",
                fx: { dmg: 8, onKillEnergy: 1, onKillDraw: 1 },
                up: { text: "Deal 11 damage. If it kills, gain 1 Energy and draw 1.",
                      fx: { dmg: 11, onKillEnergy: 1, onKillDraw: 1 } } },
  glassjaw:   { name: "Cracked Lens", cost: 1, type: "skill", rarity: "uncommon", icon: "⌖", hue: 288,
                text: "Apply 2 Vulnerable.", fx: { vuln: 2 },
                up: { text: "Apply 3 Vulnerable.", fx: { vuln: 3 } } },
  secondWind: { name: "Second Wind", cost: 1, type: "skill", rarity: "uncommon", icon: "❋", hue: 140,
                text: "Heal 5 HP. Exhaust.", fx: { heal: 5, exhaustSelf: true },
                up: { text: "Heal 8 HP. Exhaust.", fx: { heal: 8, exhaustSelf: true } } },
  stormglass: { name: "Storm Glass", cost: 2, type: "power", rarity: "rare", icon: "⛈", hue: 244,
                text: "Whenever you play an Attack, deal 3 damage to a random enemy.",
                fx: { powerStorm: 3 },
                up: { text: "Whenever you play an Attack, deal 5 damage to a random enemy.",
                      fx: { powerStorm: 5 } } },
  leviathan:  { name: "Leviathan's Price", cost: 3, type: "attack", rarity: "rare", icon: "♆", hue: 232,
                text: "Deal 26 damage to ALL enemies. Exhaust.",
                fx: { dmg: 26, allEnemies: true, exhaustSelf: true },
                up: { text: "Deal 34 damage to ALL enemies. Exhaust.",
                      fx: { dmg: 34, allEnemies: true, exhaustSelf: true } } },
  moonTide:   { name: "Moon Tide", cost: 2, type: "skill", rarity: "rare", icon: "☾", hue: 256,
                text: "Gain 14 Block. Your Block is kept next turn.",
                fx: { block: 14, retainBlock: true },
                up: { text: "Gain 20 Block. Your Block is kept next turn.",
                      fx: { block: 20, retainBlock: true } } },
  emberHeart: { name: "Ember Heart", cost: 1, type: "power", rarity: "rare", icon: "♥", hue: 4,
                text: "Gain 1 extra Energy each turn.", fx: { powerEnergy: 1 },
                up: { cost: 0, text: "Gain 1 extra Energy each turn.", fx: { powerEnergy: 1 } } },
  drownSong:  { name: "Drowning Song", cost: 2, type: "skill", rarity: "rare", icon: "𝄞", hue: 276,
                text: "Apply 6 Rot to ALL enemies. Exhaust.",
                fx: { rot: 6, allEnemies: true, exhaustSelf: true },
                up: { text: "Apply 9 Rot to ALL enemies. Exhaust.",
                      fx: { rot: 9, allEnemies: true, exhaustSelf: true } } },
  quickstep:  { name: "Quickstep", cost: 0, type: "attack", rarity: "common", icon: "»", hue: 84,
                text: "Deal 4 damage.", fx: { dmg: 4 },
                up: { text: "Deal 6 damage.", fx: { dmg: 6 } } },
  ballast:    { name: "Ballast Stone", cost: 2, type: "skill", rarity: "common", icon: "⬢", hue: 30,
                text: "Gain 13 Block.", fx: { block: 13 },
                up: { text: "Gain 17 Block.", fx: { block: 17 } } },
  netcast:    { name: "Net Cast", cost: 1, type: "skill", rarity: "common", icon: "✛", hue: 120,
                text: "Apply 1 Weak and 1 Vulnerable.", fx: { weak: 1, vuln: 1 },
                up: { text: "Apply 2 Weak and 2 Vulnerable.", fx: { weak: 2, vuln: 2 } } },
};

export const STARTER_DECK = [
  "spark", "spark", "spark", "spark", "spark",
  "brace", "brace", "brace", "brace",
  "gaff", "oilskin",
];

// intent kinds: attack {dmg,hits} defend {block} buff {strength} hex {weak|vuln|frail} rot {rot} summon
export const ENEMIES = {
  gull:     { name: "Gutter Gull", hp: [24, 30], art: "gull", hue: 205,
              moves: [ { kind: "attack", dmg: 7, label: "Peck" },
                       { kind: "attack", dmg: 4, hits: 2, label: "Flurry" },
                       { kind: "buff", strength: 2, label: "Screech" } ] },
  crab:     { name: "Rust Crab", hp: [34, 42], art: "crab", hue: 14,
              moves: [ { kind: "attack", dmg: 9, label: "Clamp" },
                       { kind: "defend", block: 10, label: "Shell Up" },
                       { kind: "attack", dmg: 12, label: "Crush" } ] },
  eel:      { name: "Wire Eel", hp: [28, 36], art: "eel", hue: 168,
              moves: [ { kind: "attack", dmg: 6, label: "Shock" },
                       { kind: "hex", weak: 2, label: "Static Haze" },
                       { kind: "attack", dmg: 5, hits: 2, label: "Coil Snap" } ] },
  cultist:  { name: "Tide Acolyte", hp: [30, 38], art: "acolyte", hue: 268,
              moves: [ { kind: "buff", strength: 3, label: "Chant" },
                       { kind: "attack", dmg: 8, label: "Drown Bolt" },
                       { kind: "hex", vuln: 2, label: "Open the Deep" } ] },
  jelly:    { name: "Glass Jelly", hp: [26, 34], art: "jelly", hue: 318,
              moves: [ { kind: "rot", rot: 3, label: "Sting Bloom" },
                       { kind: "attack", dmg: 7, label: "Drift Slam" },
                       { kind: "defend", block: 8, label: "Pulse Veil" } ] },
  brute:    { name: "Harbor Brute", hp: [52, 64], art: "brute", hue: 32,
              moves: [ { kind: "attack", dmg: 13, label: "Anchor Swing" },
                       { kind: "attack", dmg: 7, hits: 2, label: "Double Haul" },
                       { kind: "buff", strength: 2, label: "Heave" } ] },
  siren:    { name: "Moth Siren", hp: [44, 54], art: "siren", hue: 292,
              moves: [ { kind: "hex", weak: 2, label: "Lullaby" },
                       { kind: "attack", dmg: 11, label: "Wing Shear" },
                       { kind: "rot", rot: 4, label: "Powder Rot" } ] },
  warden:   { name: "The Drowned Warden", hp: [104, 104], art: "warden", hue: 222, boss: true,
              moves: [ { kind: "attack", dmg: 12, label: "Tide Hammer" },
                       { kind: "summon", label: "Call the Drowned" },
                       { kind: "attack", dmg: 5, hits: 3, label: "Harbor Chains" },
                       { kind: "hex", frail: 2, label: "Sodden Curse" },
                       { kind: "buff", strength: 3, label: "The Bell Tolls" } ] },
};

export const ENCOUNTERS = {
  early: [["gull"], ["crab"], ["gull", "gull"], ["eel"], ["jelly"], ["cultist"]],
  mid:   [["crab", "gull"], ["eel", "jelly"], ["cultist", "gull"], ["brute"], ["siren"], ["eel", "eel"]],
  elite: [["brute", "gull"], ["siren", "jelly"], ["brute", "cultist"]],
  boss:  [["warden"]],
};

export const RELICS = {
  brassKey:   { name: "Brass Key", icon: "⚷", text: "Start each combat with 6 Block." },
  warmCoal:   { name: "Warm Coal", icon: "♨", text: "Heal 4 HP after each combat." },
  tideCharm:  { name: "Tide Charm", icon: "☾", text: "Draw 1 extra card on turn 1." },
  ironHook:   { name: "Iron Hook", icon: "⚓", text: "Start each combat with 1 Strength." },
  coinPurse:  { name: "Coin Purse", icon: "◉", text: "Gain 25% more gold." },
  spareWick:  { name: "Spare Wick", icon: "✧", text: "Gain 1 Energy on turn 1." },
  saltWard:   { name: "Salt Ward", icon: "✚", text: "+10 Max HP (heal 10 now)." },
  stormBead:  { name: "Storm Bead", icon: "⛈", text: "Deal 4 damage to ALL enemies at combat start." },
};

export const POTIONS = {
  ember:  { name: "Ember Flask", icon: "♨", text: "Deal 12 damage to an enemy.", fx: { dmg: 12 } },
  brine:  { name: "Brine Tonic", icon: "⚱", text: "Gain 12 Block.", fx: { block: 12 } },
  vigour: { name: "Vigour Draught", icon: "✦", text: "Gain 2 Energy.", fx: { energy: 2 } },
  mending:{ name: "Mending Salts", icon: "✚", text: "Heal 10 HP.", fx: { heal: 10 } },
};

export const EVENTS = [
  { id: "shrine", title: "The Sunken Shrine", art: "shrine",
    body: "A shrine of green glass rises from the floodwater, its offering bowl still dry. Something inside it hums at the pitch of your lantern.",
    choices: [
      { label: "Offer 30 gold", detail: "Gain a relic", need: { gold: 30 }, fx: { gold: -30, relic: true } },
      { label: "Drink the bowl water", detail: "Heal 14 HP", fx: { heal: 14 } },
      { label: "Leave it humming", detail: "Nothing happens", fx: {} },
    ] },
  { id: "wreck", title: "The Wreck of the Petrel", art: "wreck",
    body: "A mail boat lies split on the rocks, its strongbox chained to the mast and its logbook open to a page that ends mid-sentence.",
    choices: [
      { label: "Force the strongbox", detail: "Gain 60 gold, lose 6 HP", fx: { gold: 60, hp: -6 } },
      { label: "Read the logbook", detail: "Upgrade a random card", fx: { upgradeRandom: true } },
      { label: "Salvage the sails", detail: "Gain a card", fx: { card: true } },
    ] },
  { id: "keeper", title: "The Other Keeper", art: "keeper",
    body: "An old keeper tends a lantern that burns blue. \"Trade you,\" she says. \"Your dullest memory for my brightest flame.\"",
    choices: [
      { label: "Trade a memory", detail: "Remove a card from your deck", fx: { removeCard: true } },
      { label: "Buy her flame", detail: "Pay 40 gold, gain a rare card", need: { gold: 40 }, fx: { gold: -40, rareCard: true } },
      { label: "Share your supper", detail: "Heal 10 HP", fx: { heal: 10 } },
    ] },
];

export const FLOOR_NAMES = [
  "The Flooded Steps", "Gullmarket Row", "The Sluice Gates", "Lantern Alley",
  "The Drowned Arcade", "Bell Tower Landing", "The Hollow Stair", "The Warden's Door",
];

export function cardDef(id, upgraded) {
  const base = CARDS[id];
  if (!base) throw new Error("unknown card " + id);
  if (!upgraded || !base.up) return { id, upgraded: false, ...base };
  return { id, upgraded: true, ...base, ...base.up, name: base.name + "+" };
}

export function rewardPool(rarity) {
  return Object.keys(CARDS).filter((id) => CARDS[id].rarity === rarity);
}
