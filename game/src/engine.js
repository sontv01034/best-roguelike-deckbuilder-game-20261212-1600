// engine.js — the pure rules of Lanterns of the Hollow Tide.
// No DOM in here: the UI renders state and forwards clicks, and the headless
// self-test drives this same code through whole runs.

import { CARDS, ENEMIES, ENCOUNTERS, RELICS, POTIONS, EVENTS, STARTER_DECK, cardDef, rewardPool } from "./data.js";

// ---- seeded randomness (mulberry32) ---------------------------------------
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  const next = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle: (arr) => {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    },
    chance: (p) => next() < p,
  };
}

let uidCounter = 1;
const uid = () => uidCounter++;
export const makeCard = (id, upgraded = false) => ({ uid: uid(), id, upgraded });

// ---- run / map -------------------------------------------------------------
// The map is 8 floors; each floor holds 3 rooms and every room links to the
// room above it in its column and to one neighbour, so the road always forks.
// Floor 8 is the Warden alone. A run ends by beating him or by dying.
export const FLOORS = 8;
export const COLS = 3;

const NODE_KINDS = {
  battle:  { icon: "⚔", label: "Battle" },
  elite:   { icon: "♜", label: "Elite" },
  rest:    { icon: "☾", label: "Rest" },
  shop:    { icon: "◉", label: "Shop" },
  event:   { icon: "?", label: "Omen" },
  treasure:{ icon: "✦", label: "Cache" },
  boss:    { icon: "♆", label: "The Warden" },
};
export { NODE_KINDS };

export function generateMap(rng) {
  const floors = [];
  for (let f = 0; f < FLOORS; f++) {
    const row = [];
    for (let c = 0; c < COLS; c++) {
      let kind = "battle";
      if (f === FLOORS - 1) kind = c === 1 ? "boss" : "none";
      else if (f === 0) kind = "battle";
      else if (f === FLOORS - 2) kind = c === 1 ? "rest" : rng.pick(["shop", "event", "battle"]);
      else {
        const roll = rng.next();
        kind = roll < 0.44 ? "battle" : roll < 0.56 ? "elite" : roll < 0.68 ? "event"
             : roll < 0.79 ? "rest" : roll < 0.90 ? "shop" : "treasure";
      }
      row.push({ floor: f, col: c, kind, done: false, links: [] });
    }
    floors.push(row);
  }
  for (let f = 0; f < FLOORS - 1; f++) {
    for (let c = 0; c < COLS; c++) {
      const node = floors[f][c];
      if (node.kind === "none") continue;
      const targets = new Set();
      if (f === FLOORS - 2) targets.add(1);
      else {
        targets.add(c);
        targets.add(Math.max(0, Math.min(COLS - 1, c + (rng.chance(0.5) ? 1 : -1))));
      }
      node.links = [...targets].sort();
    }
  }
  return floors;
}

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng,
    hp: 84, maxHp: 84, gold: 60,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [], potions: ["ember"],
    map: generateMap(rng),
    floor: -1, col: -1,           // current node; -1 = not yet entered
    screen: "title",              // title | map | combat | reward | shop | rest | event | treasure | over | victory
    combat: null, reward: null, shop: null, event: null,
    stats: { fights: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0 },
    log: [],
  };
}

export function reachable(run) {
  if (run.floor < 0) return run.map[0].filter((n) => n.kind !== "none");
  const here = run.map[run.floor][run.col];
  return here.links.map((c) => run.map[run.floor + 1][c]).filter((n) => n.kind !== "none");
}

export function enterNode(run, node) {
  run.floor = node.floor; run.col = node.col; node.done = true;
  const depth = node.floor;
  if (node.kind === "battle" || node.kind === "elite" || node.kind === "boss") {
    const tier = node.kind === "boss" ? "boss" : node.kind === "elite" ? "elite" : depth < 3 ? "early" : "mid";
    startCombat(run, run.rng.pick(ENCOUNTERS[tier]), node.kind);
  } else if (node.kind === "shop") { openShop(run); }
  else if (node.kind === "event") { run.event = run.rng.pick(EVENTS); run.screen = "event"; }
  else if (node.kind === "treasure") { run.screen = "treasure"; run.reward = rollReward(run, true); }
  else { run.screen = "rest"; }
  return run.screen;
}

// ---- combat ----------------------------------------------------------------
function spawnEnemy(run, id) {
  const def = ENEMIES[id];
  const hp = run.rng.int(def.hp[0], def.hp[1]) + (def.boss ? 0 : run.floor);
  const enemy = {
    uid: uid(), id, name: def.name, art: def.art, hue: def.hue, boss: !!def.boss,
    hp, maxHp: hp, block: 0, strength: 0, weak: 0, vuln: 0, rot: 0,
    moveIndex: run.rng.int(0, def.moves.length - 1), intent: null, summoned: false,
  };
  enemy.intent = def.moves[enemy.moveIndex];
  return enemy;
}

export function startCombat(run, enemyIds, kind) {
  const drawPile = run.rng.shuffle(run.deck.map((c) => ({ ...c })));
  run.combat = {
    kind, turn: 0, energy: 0, maxEnergy: 3,
    drawPile, hand: [], discard: [], exhaust: [],
    enemies: enemyIds.map((id) => spawnEnemy(run, id)),
    playerBlock: 0, strength: 0, weak: 0, vuln: 0, frail: 0,
    powerBlock: 0, powerStorm: 0, powerEnergy: 0, retainBlock: false,
    over: false, won: false, fx: [],
  };
  const c = run.combat;
  if (run.relics.includes("ironHook")) c.strength += 1;
  if (run.relics.includes("stormBead")) for (const e of c.enemies) damageEnemy(run, e, 4, true);
  run.screen = "combat";
  beginPlayerTurn(run, true);
  // After the first turn begins, or its block reset would eat the relic.
  if (run.relics.includes("brassKey")) c.playerBlock += 6;
  return c;
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = run.rng.shuffle(c.discard); c.discard = [];
      pushFx(run, { kind: "shuffle", text: "Discard shuffled into deck" });
    }
    c.hand.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++; run.stats.turns++;
  if (!c.retainBlock) c.playerBlock = 0;
  c.retainBlock = false;
  if (c.powerBlock) c.playerBlock += c.powerBlock;
  c.energy = c.maxEnergy + c.powerEnergy;
  if (first && run.relics.includes("spareWick")) c.energy += 1;
  let draw = 5;
  if (first && run.relics.includes("tideCharm")) draw += 1;
  drawCards(run, draw);
  if (c.weak > 0) c.weak--;
  if (c.vuln > 0) c.vuln--;
  if (c.frail > 0) c.frail--;
}

export function pushFx(run, fx) { if (run.combat) run.combat.fx.push(fx); }

export function damageEnemy(run, enemy, amount, ignoreBlock = false) {
  if (enemy.hp <= 0) return 0;
  let dealt = amount;
  if (!ignoreBlock && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, dealt);
    enemy.block -= absorbed; dealt -= absorbed;
  }
  enemy.hp -= dealt;
  run.stats.damageDealt += dealt;
  pushFx(run, { kind: "hit", target: enemy.uid, amount: dealt, blocked: amount - dealt });
  return dealt;
}

function damagePlayer(run, amount) {
  const c = run.combat;
  let dealt = amount;
  if (c.playerBlock > 0) {
    const absorbed = Math.min(c.playerBlock, dealt);
    c.playerBlock -= absorbed; dealt -= absorbed;
  }
  run.hp -= dealt;
  pushFx(run, { kind: "hurt", amount: dealt, blocked: amount - dealt });
  if (run.hp <= 0) { run.hp = 0; c.over = true; c.won = false; run.screen = "over"; }
  return dealt;
}

export function cardNeedsTarget(card) {
  const def = cardDef(card.id, card.upgraded);
  if (def.fx.allEnemies) return false;
  return def.fx.dmg !== undefined || def.fx.weak !== undefined || def.fx.vuln !== undefined || def.fx.rot !== undefined;
}

export function playable(run, card) {
  const c = run.combat;
  return c && !c.over && cardDef(card.id, card.upgraded).cost <= c.energy;
}

// Play hand[index] at enemies[targetIndex] (target ignored for untargeted cards).
export function playCard(run, handIndex, targetIndex = 0) {
  const c = run.combat;
  const card = c.hand[handIndex];
  if (!card || !playable(run, card)) return false;
  const def = cardDef(card.id, card.upgraded);
  const fx = def.fx;
  c.energy -= def.cost;
  c.hand.splice(handIndex, 1);
  run.stats.cardsPlayed++;
  const living = () => c.enemies.filter((e) => e.hp > 0);
  const targets = fx.allEnemies ? living() : [c.enemies[targetIndex]].filter((e) => e && e.hp > 0);
  let killed = false;

  if (fx.dmg !== undefined) {
    const hits = fx.hits || 1;
    for (const target of targets) {
      for (let h = 0; h < hits && target.hp > 0; h++) {
        let dmg = fx.dmg + c.strength;
        if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (target.vuln > 0) dmg = Math.floor(dmg * 1.5);
        damageEnemy(run, target, Math.max(0, dmg));
      }
      if (target.hp <= 0) killed = true;
    }
    if (c.powerStorm > 0 && living().length) {
      damageEnemy(run, run.rng.pick(living()), c.powerStorm, true);
    }
  }
  for (const target of targets) {
    if (fx.weak) target.weak += fx.weak;
    if (fx.vuln) target.vuln += fx.vuln;
    if (fx.rot) target.rot += fx.rot;
  }
  if (fx.block) c.playerBlock += c.frail > 0 ? Math.floor(fx.block * 0.75) : fx.block;
  if (fx.retainBlock) c.retainBlock = true;
  if (fx.draw) drawCards(run, fx.draw);
  if (fx.energy) c.energy += fx.energy;
  if (fx.strength) c.strength += fx.strength;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.powerBlock) c.powerBlock += fx.powerBlock;
  if (fx.powerStorm) c.powerStorm += fx.powerStorm;
  if (fx.powerEnergy) c.powerEnergy += fx.powerEnergy;
  if (killed && fx.onKillEnergy) c.energy += fx.onKillEnergy;
  if (killed && fx.onKillDraw) drawCards(run, fx.onKillDraw);

  if (def.type === "power" || fx.exhaustSelf) c.exhaust.push(card);
  else c.discard.push(card);
  pushFx(run, { kind: "play", name: def.name });
  checkCombatEnd(run);
  return true;
}

export function usePotion(run, potionIndex, targetIndex = 0) {
  const c = run.combat;
  const id = run.potions[potionIndex];
  if (!id || !c || c.over) return false;
  const fx = POTIONS[id].fx;
  run.potions.splice(potionIndex, 1);
  if (fx.dmg) { const t = c.enemies[targetIndex]; if (t && t.hp > 0) damageEnemy(run, t, fx.dmg, true); }
  if (fx.block) c.playerBlock += fx.block;
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  pushFx(run, { kind: "play", name: POTIONS[id].name });
  checkCombatEnd(run);
  return true;
}

function checkCombatEnd(run) {
  const c = run.combat;
  if (c.over) return;
  if (c.enemies.every((e) => e.hp <= 0)) {
    c.over = true; c.won = true;
    run.stats.fights++;
    if (c.kind === "elite") run.stats.elites++;
    // The lantern mends its keeper a little after every fight.
    run.hp = Math.min(run.maxHp, run.hp + 3 + (run.relics.includes("warmCoal") ? 4 : 0));
    if (c.kind === "boss") { run.screen = "victory"; return; }
    run.reward = rollReward(run, false, c.kind === "elite");
    run.screen = "reward";
  }
}

// End the player turn: enemies act on their shown intents, then a new turn.
export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  c.discard.push(...c.hand); c.hand = [];
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0 || c.over) continue;
    if (enemy.rot > 0) {
      damageEnemy(run, enemy, enemy.rot, true);
      enemy.rot = Math.max(0, enemy.rot - 1);
      if (enemy.hp <= 0) { checkCombatEnd(run); continue; }
    }
    enemy.block = 0;
    const move = enemy.intent;
    if (move.kind === "attack") {
      const hits = move.hits || 1;
      for (let h = 0; h < hits && !c.over; h++) {
        let dmg = move.dmg + enemy.strength;
        if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
        damagePlayer(run, Math.max(0, dmg));
      }
    } else if (move.kind === "defend") enemy.block += move.block;
    else if (move.kind === "buff") enemy.strength += move.strength;
    else if (move.kind === "hex") {
      if (move.weak) c.weak += move.weak;
      if (move.vuln) c.vuln += move.vuln;
      if (move.frail) c.frail += move.frail;
    } else if (move.kind === "rot") {
      // Rot on the keeper: lose HP through block at once, shown as a sting.
      damagePlayer(run, move.rot);
      pushFx(run, { kind: "sting", amount: move.rot });
    } else if (move.kind === "summon") {
      const alive = c.enemies.filter((e) => e.hp > 0).length;
      if (alive < 3) {
        const minion = spawnEnemy(run, run.rng.pick(["gull", "jelly", "eel"]));
        minion.summoned = true;
        c.enemies.push(minion);
        pushFx(run, { kind: "summon", name: minion.name });
      } else enemy.strength += 2;
    }
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.vuln > 0) enemy.vuln--;
    // Next intent: walk the move list, skipping a second summon in a row.
    const moves = ENEMIES[enemy.id].moves;
    enemy.moveIndex = (enemy.moveIndex + 1) % moves.length;
    if (moves[enemy.moveIndex].kind === "summon" && c.enemies.filter((e) => e.hp > 0).length >= 3) {
      enemy.moveIndex = (enemy.moveIndex + 1) % moves.length;
    }
    enemy.intent = moves[enemy.moveIndex];
  }
  if (!c.over) beginPlayerTurn(run);
}

export function intentText(enemy) {
  const m = enemy.intent;
  if (m.kind === "attack") {
    let dmg = m.dmg + enemy.strength;
    if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
    return { icon: "⚔", text: m.hits ? `${dmg}×${m.hits}` : `${dmg}`, label: m.label, danger: true };
  }
  if (m.kind === "defend") return { icon: "◈", text: `${m.block}`, label: m.label };
  if (m.kind === "buff") return { icon: "↑", text: `+${m.strength} Str`, label: m.label };
  if (m.kind === "hex") return { icon: "☠", text: m.weak ? `${m.weak} Weak` : m.vuln ? `${m.vuln} Vuln` : `${m.frail} Frail`, label: m.label };
  if (m.kind === "rot") return { icon: "✿", text: `${m.rot} sting`, label: m.label };
  return { icon: "♆", text: "Summon", label: m.label };
}

// ---- rewards, shop, rest, events ------------------------------------------
export function rollReward(run, treasure = false, elite = false) {
  const rng = run.rng;
  const cards = [];
  const seen = new Set();
  while (cards.length < 3) {
    const roll = rng.next();
    const rarity = treasure || elite
      ? (roll < 0.35 ? "rare" : roll < 0.8 ? "uncommon" : "common")
      : (roll < 0.08 ? "rare" : roll < 0.42 ? "uncommon" : "common");
    const id = rng.pick(rewardPool(rarity));
    if (seen.has(id)) continue;
    seen.add(id);
    cards.push(makeCard(id, rng.chance(0.12)));
  }
  let gold = treasure ? rng.int(45, 75) : elite ? rng.int(35, 55) : rng.int(14, 28);
  if (run.relics.includes("coinPurse")) gold = Math.round(gold * 1.25);
  const relicChoices = Object.keys(RELICS).filter((r) => !run.relics.includes(r));
  return {
    cards, gold, taken: false,
    relic: (treasure || elite) && relicChoices.length ? rng.pick(relicChoices) : null,
    potion: rng.chance(0.4) && run.potions.length < 3 ? rng.pick(Object.keys(POTIONS)) : null,
  };
}

export function claimReward(run, cardIndex) {
  const r = run.reward;
  if (!r || r.taken) return;
  r.taken = true;
  run.gold += r.gold; run.stats.goldEarned += r.gold;
  if (cardIndex >= 0 && r.cards[cardIndex]) run.deck.push(r.cards[cardIndex]);
  if (r.relic) gainRelic(run, r.relic);
  if (r.potion && run.potions.length < 3) run.potions.push(r.potion);
  run.reward = null;
  run.screen = "map";
}

export function gainRelic(run, id) {
  if (run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === "saltWard") { run.maxHp += 10; run.hp += 10; }
}

export function openShop(run) {
  const rng = run.rng;
  const stock = [];
  const seen = new Set();
  while (stock.length < 5) {
    const roll = rng.next();
    const rarity = roll < 0.15 ? "rare" : roll < 0.5 ? "uncommon" : "common";
    const id = rng.pick(rewardPool(rarity));
    if (seen.has(id)) continue;
    seen.add(id);
    const price = rarity === "rare" ? rng.int(140, 170) : rarity === "uncommon" ? rng.int(70, 95) : rng.int(40, 60);
    stock.push({ card: makeCard(id), price, sold: false });
  }
  const relicChoices = Object.keys(RELICS).filter((r) => !run.relics.includes(r));
  run.shop = {
    stock,
    relic: relicChoices.length ? { id: rng.pick(relicChoices), price: rng.int(130, 160), sold: false } : null,
    potion: { id: rng.pick(Object.keys(POTIONS)), price: 45, sold: false },
    removePrice: 75, removed: false,
  };
  run.screen = "shop";
}

export function buyShopCard(run, index) {
  const item = run.shop.stock[index];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price; item.sold = true; run.deck.push(item.card);
  return true;
}
export function buyShopRelic(run) {
  const item = run.shop.relic;
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price; item.sold = true; gainRelic(run, item.id);
  return true;
}
export function buyShopPotion(run) {
  const item = run.shop.potion;
  if (!item || item.sold || run.gold < item.price || run.potions.length >= 3) return false;
  run.gold -= item.price; item.sold = true; run.potions.push(item.id);
  return true;
}
export function removeDeckCard(run, deckIndex) {
  if (!run.shop || run.shop.removed || run.gold < run.shop.removePrice) return false;
  if (deckIndex < 0 || deckIndex >= run.deck.length) return false;
  run.gold -= run.shop.removePrice; run.shop.removed = true;
  run.deck.splice(deckIndex, 1);
  return true;
}

export function restHeal(run) {
  run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
  run.screen = "map";
}
export function restUpgrade(run, deckIndex) {
  const card = run.deck[deckIndex];
  if (!card || card.upgraded) return false;
  card.upgraded = true;
  run.screen = "map";
  return true;
}

// Event choices resolve through here; returns a short outcome line.
export function resolveEvent(run, choiceIndex) {
  const choice = run.event.choices[choiceIndex];
  if (!choice) return "";
  if (choice.need && choice.need.gold && run.gold < choice.need.gold) return "You cannot pay that.";
  const fx = choice.fx || {};
  const notes = [];
  if (fx.gold) { run.gold += fx.gold; if (fx.gold > 0) run.stats.goldEarned += fx.gold; notes.push(`${fx.gold > 0 ? "+" : ""}${fx.gold} gold`); }
  if (fx.hp) { run.hp = Math.max(1, run.hp + fx.hp); notes.push(`${fx.hp} HP`); }
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); notes.push(`healed ${fx.heal}`); }
  if (fx.relic) {
    const left = Object.keys(RELICS).filter((r) => !run.relics.includes(r));
    if (left.length) { const id = run.rng.pick(left); gainRelic(run, id); notes.push(`relic: ${RELICS[id].name}`); }
  }
  if (fx.card || fx.rareCard) {
    const id = run.rng.pick(rewardPool(fx.rareCard ? "rare" : run.rng.chance(0.5) ? "uncommon" : "common"));
    run.deck.push(makeCard(id));
    notes.push(`card: ${CARDS[id].name}`);
  }
  if (fx.upgradeRandom) {
    const plain = run.deck.filter((c) => !c.upgraded);
    if (plain.length) { const c = run.rng.pick(plain); c.upgraded = true; notes.push(`upgraded ${CARDS[c.id].name}`); }
  }
  if (fx.removeCard) {
    // Remove the plainest starter card — the dullest memory.
    const idx = run.deck.findIndex((c) => CARDS[c.id].rarity === "starter" && !c.upgraded);
    if (idx >= 0) { notes.push(`forgot ${CARDS[run.deck[idx].id].name}`); run.deck.splice(idx, 1); }
  }
  run.event = null;
  run.screen = "map";
  return notes.join(" · ") || "The tide keeps its counsel.";
}
