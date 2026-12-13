// ui.js — renders every screen of Lanterns of the Hollow Tide from engine
// state and turns clicks and keys back into engine calls. It owns no rules.

import { CARDS, RELICS, POTIONS, FLOOR_NAMES, cardDef } from "./data.js";
import { NODE_KINDS, reachable, intentText, cardNeedsTarget, playable } from "./engine.js";
import { creatureSvg, lanternSvg } from "./art.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function cardHtml(card, opts = {}) {
  const def = cardDef(card.id, card.upgraded);
  const cls = ["card", opts.cls || "", opts.unplayable ? "unplayable" : "", opts.selected ? "selected" : ""].join(" ");
  const style = `--hue:${def.hue}` + (opts.style ? `;${opts.style}` : "");
  return `<div class="${cls}" style="${style}" ${opts.attrs || ""} title="${esc(def.name)} — ${esc(def.text)}">
    <div class="cost">${def.cost}</div>
    <div class="cname">${esc(def.name)}</div>
    <div class="ctype">${def.type}</div>
    <div class="cart">${def.icon}</div>
    <div class="ctext">${esc(def.text)}</div>
    <div class="rarity">${def.rarity}${card.upgraded ? " · upgraded" : ""}</div>
  </div>`;
}

function statusChips(fighter, isPlayer) {
  const chips = [];
  const block = isPlayer ? fighter.playerBlock : fighter.block;
  if (block > 0) chips.push(`<span class="chip block">◈ ${block} Block</span>`);
  if (fighter.strength) chips.push(`<span class="chip str">↑ ${fighter.strength} Strength</span>`);
  if (fighter.weak) chips.push(`<span class="chip weak">☠ ${fighter.weak} Weak</span>`);
  if (fighter.vuln) chips.push(`<span class="chip vuln">◎ ${fighter.vuln} Vulnerable</span>`);
  if (fighter.rot) chips.push(`<span class="chip rot">✿ ${fighter.rot} Rot</span>`);
  if (fighter.frail) chips.push(`<span class="chip frail">◐ ${fighter.frail} Frail</span>`);
  if (isPlayer && fighter.powerBlock) chips.push(`<span class="chip block">◎ +${fighter.powerBlock} Block/turn</span>`);
  if (isPlayer && fighter.powerStorm) chips.push(`<span class="chip str">⛈ Storm ${fighter.powerStorm}</span>`);
  if (isPlayer && fighter.powerEnergy) chips.push(`<span class="chip str">♥ +${fighter.powerEnergy} Energy/turn</span>`);
  return `<div class="chips">${chips.join("")}</div>`;
}

export function topbarHtml(run) {
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const relics = run.relics.map((id) =>
    `<span class="relic-chip" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${RELICS[id].icon} ${esc(RELICS[id].name)}</span>`).join("");
  const potions = run.potions.map((id, i) =>
    `<button class="potion-chip" data-potion="${i}" title="${esc(POTIONS[id].name)}: ${esc(POTIONS[id].text)}">${POTIONS[id].icon} ${esc(POTIONS[id].name)}</button>`).join("");
  return `
    <span class="brand">✦ Lanterns of the Hollow Tide</span>
    <span class="stat">♥ <b>${run.hp}/${run.maxHp}</b><span class="hpbar"><i style="width:${hpPct}%"></i></span></span>
    <span class="stat">◉ <b>${run.gold}</b> gold</span>
    <span class="stat">▤ <b>${run.deck.length}</b> cards</span>
    ${relics}${potions}
    <span class="spacer"></span>
    <span class="stat" style="color:var(--dim)">seed ${run.seed}</span>
    <button id="deck-btn">View deck (D)</button>
    <button id="sound-btn" title="Toggle sound">♪</button>`;
}

export function titleHtml(run) {
  return `<section class="screen" style="justify-content:center">
    ${lanternSvg(72)}
    <h1 class="title">Lanterns of the Hollow Tide</h1>
    <p class="subtitle">The harbor drowned at midnight and the tide never went out. You are its last
      lantern-keeper: climb eight flooded floors, build a deck from what the water gives up,
      and put out the Drowned Warden's light before he puts out yours.</p>
    <div class="howto">
      <div class="panel"><b>⚔ Fight by intent</b>Every enemy shows what it will do next — damage,
        block, a curse. Spend <b>3 Energy</b> a turn on cards from your hand; click a card, then a target,
        or press <kbd>1</kbd>–<kbd>9</kbd>. <kbd>Space</kbd> ends the turn.</div>
      <div class="panel"><b>▤ Build the deck</b>Win fights to draft new cards, rest to heal or upgrade,
        shop to buy and forget, and follow omens. Weak, Vulnerable and Rot make small cards lethal.</div>
      <div class="panel"><b>♆ End the run</b>The map forks every floor: battles, elites, caches, shops
        and rests — all roads end at the Warden on floor 8. Beat him to win; die and the tide keeps you.</div>
    </div>
    <button class="primary big" id="start-btn">Light the lantern — begin the climb</button>
    <p class="subtitle" style="margin-top:14px;font-size:14px">Mouse + keyboard · sound on ♪ · a full run takes about ten minutes</p>
  </section>`;
}

export function mapHtml(run) {
  const open = new Set(reachable(run).map((n) => `${n.floor}:${n.col}`));
  const pos = (node) => {
    const x = node.kind === "boss" ? 56 : 34 + node.col * 22;
    const y = 94 - node.floor * 12.4;
    return { x, y };
  };
  let links = "";
  for (const row of run.map) for (const node of row) {
    if (node.kind === "none") continue;
    const a = pos(node);
    for (const c of node.links) {
      const b = pos(run.map[node.floor + 1][c]);
      const live = run.floor === node.floor && run.col === node.col;
      links += `<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%" stroke="${live ? "#ffd970" : "rgba(140,165,220,0.4)"}" stroke-width="${live ? 3.4 : 2}" stroke-dasharray="6 7"/>`;
    }
  }
  let nodes = "", labels = "";
  for (const row of run.map) for (const node of row) {
    if (node.kind === "none") continue;
    const p = pos(node);
    const isOpen = open.has(`${node.floor}:${node.col}`) && run.screen === "map";
    const here = run.floor === node.floor && run.col === node.col;
    const kind = NODE_KINDS[node.kind];
    nodes += `<button class="node ${node.kind} ${node.done ? "done" : ""} ${here ? "here" : ""} ${isOpen ? "open" : ""}"
      style="left:${p.x}%;top:${p.y}%" ${isOpen ? `data-node="${node.floor}:${node.col}"` : "disabled"}
      title="${kind.label} — floor ${node.floor + 1}">${kind.icon}<small>${kind.label}</small></button>`;
  }
  for (let f = 0; f < run.map.length; f++) {
    labels += `<div class="floor-label" style="top:${94 - f * 12.4}%">Floor ${f + 1}<br>${FLOOR_NAMES[f]}</div>`;
  }
  const nextKinds = reachable(run).map((n) => NODE_KINDS[n.kind].label).join(" · ");
  return `<section class="screen">
    <h2>The flooded climb</h2>
    <p class="lede">${run.floor < 0 ? "Pick a door on the first floor. Every road forks, and every road ends at the Warden."
      : `Floor ${run.floor + 1} cleared. Choose the next room: ${nextKinds}.`}</p>
    <div id="map-wrap">
      <div id="map"><svg class="links">${links}</svg>${labels}${nodes}</div>
      <div id="map-side">
        <div class="panel"><b>Your deck — ${run.deck.length} cards</b><br>
          ${deckSummary(run)}<br><button id="deck-btn-2" style="margin-top:8px">View deck (D)</button></div>
        <div class="panel"><b>Reading the map</b><br>
          ⚔ Battle &nbsp; ♜ Elite (relic!)<br>☾ Rest: heal or upgrade<br>
          ◉ Shop &nbsp; ? Omen &nbsp; ✦ Cache<br>♆ The Drowned Warden, floor 8</div>
        <div class="panel"><b>Keeper's note</b><br>Elites and caches grant relics. Rests before the
          Warden are precious — plan the fork, not just the next room.</div>
      </div>
    </div>
  </section>`;
}

function deckSummary(run) {
  const counts = { attack: 0, skill: 0, power: 0 };
  let upgraded = 0;
  for (const c of run.deck) { counts[CARDS[c.id].type]++; if (c.upgraded) upgraded++; }
  return `${counts.attack} Attacks · ${counts.skill} Skills · ${counts.power} Powers${upgraded ? ` · ${upgraded} upgraded` : ""}`;
}

export function combatHtml(run, ui) {
  const c = run.combat;
  const enemies = c.enemies.map((e, i) => {
    const intent = intentText(e);
    const hpPct = Math.max(0, Math.round((e.hp / e.maxHp) * 100));
    const targetable = ui.selectedCard !== null && cardNeedsTarget(c.hand[ui.selectedCard]) && e.hp > 0;
    return `<div class="fighter enemy ${e.boss ? "boss" : ""} ${e.hp <= 0 ? "dead" : ""} ${targetable ? "targetable" : ""}"
        data-enemy="${i}" id="enemy-${e.uid}">
      ${e.hp > 0 ? `<div class="intent ${intent.danger ? "" : "calm"}" title="Next move: ${esc(intent.label)}">
        <span>${intent.icon} ${esc(intent.text)}</span><small>${esc(intent.label)}</small></div>` : `<div class="intent calm">✝ drowned</div>`}
      ${creatureSvg(e.art, e.hue)}
      <div class="nameplate">${esc(e.name)}${e.boss ? " ♆" : ""}</div>
      <div class="plate-hp"><i style="width:${hpPct}%"></i><span>${Math.max(0, e.hp)} / ${e.maxHp} HP</span></div>
      ${statusChips(e, false)}
    </div>`;
  }).join("");
  const hand = c.hand.map((card, i) => {
    const mid = (c.hand.length - 1) / 2;
    const rot = (i - mid) * 4.2, lift = Math.abs(i - mid) * 7;
    return cardHtml(card, {
      unplayable: !playable(run, card),
      selected: ui.selectedCard === i,
      style: `transform:rotate(${rot}deg) translateY(${lift}px)`,
      attrs: `data-card="${i}"`,
    });
  }).join("");
  const hint = ui.selectedCard !== null
    ? (cardNeedsTarget(c.hand[ui.selectedCard]) ? "Choose a target — click an enemy (Esc to cancel)" : "Click the card again to play it")
    : "Click a card to play it · keys 1–9 select · Space ends turn";
  return `<section class="screen" style="padding-bottom:0">
    <div id="turn-banner">${c.kind === "boss" ? "♆ THE DROWNED WARDEN" : c.kind === "elite" ? "♜ Elite fight" : `Floor ${run.floor + 1} — ${FLOOR_NAMES[run.floor]}`}
      · Turn ${c.turn} · enemies act on the intents shown above them</div>
    <div id="arena">
      <div class="fighter" id="player-fighter">
        <div class="intent calm"><span>✦ You</span><small>the lantern-keeper</small></div>
        ${creatureSvg("keeper", 210)}
        <div class="nameplate">Lantern-Keeper</div>
        <div class="plate-hp"><i style="width:${Math.max(0, Math.round(run.hp / run.maxHp * 100))}%"></i>
          <span>${run.hp} / ${run.maxHp} HP</span></div>
        ${statusChips(c, true)}
      </div>
      <div id="enemies">${enemies}</div>
    </div>
    <div id="hint">${hint}</div>
    <div id="combat-bar">
      <div id="energy"><div class="orb">${c.energy}/${c.maxEnergy + c.powerEnergy}</div><small>ENERGY</small></div>
      <div class="pile"><div class="stack">▤</div>Draw<br>${c.drawPile.length}</div>
      <div id="hand">${hand || `<p class="lede">Hand empty — end the turn.</p>`}</div>
      <div class="pile discard"><div class="stack">♻</div>Discard<br>${c.discard.length}${c.exhaust.length ? `<br>Exhaust ${c.exhaust.length}` : ""}</div>
      <button class="primary" id="endturn">End turn ⏎</button>
    </div>
  </section>`;
}

export function rewardHtml(run, treasure = false) {
  const r = run.reward;
  const loot = [`<span class="loot">◉ +${r.gold} gold</span>`];
  if (r.relic) loot.push(`<span class="loot">${RELICS[r.relic].icon} Relic: ${esc(RELICS[r.relic].name)} — ${esc(RELICS[r.relic].text)}</span>`);
  if (r.potion) loot.push(`<span class="loot">${POTIONS[r.potion].icon} Potion: ${esc(POTIONS[r.potion].name)}</span>`);
  return `<section class="screen" style="justify-content:center">
    <h2>${treasure ? "✦ A cache in the floodwater" : "Victory — the tide gives something back"}</h2>
    <p class="lede">Take one card for your deck, or skip and keep the deck lean. Gold${r.relic ? ", the relic" : ""}${r.potion ? " and the potion are" : " is"} yours either way.</p>
    <div class="card-row">${r.cards.map((card, i) => cardHtml(card, { attrs: `data-reward="${i}"` })).join("")}</div>
    <div class="loot-line">${loot.join("")}</div>
    <button id="skip-reward">Skip the card</button>
  </section>`;
}

export function shopHtml(run) {
  const s = run.shop;
  const cells = s.stock.map((item, i) => `<div class="shop-cell">
      ${cardHtml(item.card, { cls: item.sold ? "sold" : "", attrs: item.sold ? "" : `data-buy="${i}"` })}
      <div class="price">${item.sold ? "sold" : `◉ ${item.price}`}</div></div>`).join("");
  const extras = [];
  if (s.relic) extras.push(`<button class="choice" data-buy-relic ${s.relic.sold || run.gold < s.relic.price ? "disabled" : ""}>
    <b>${RELICS[s.relic.id].icon} ${esc(RELICS[s.relic.id].name)}</b><span>${esc(RELICS[s.relic.id].text)}</span>
    <div class="price">${s.relic.sold ? "sold" : `◉ ${s.relic.price}`}</div></button>`);
  extras.push(`<button class="choice" data-buy-potion ${s.potion.sold || run.gold < s.potion.price || run.potions.length >= 3 ? "disabled" : ""}>
    <b>${POTIONS[s.potion.id].icon} ${esc(POTIONS[s.potion.id].name)}</b><span>${esc(POTIONS[s.potion.id].text)}</span>
    <div class="price">${s.potion.sold ? "sold" : `◉ ${s.potion.price}`}</div></button>`);
  extras.push(`<button class="choice" id="remove-card" ${s.removed || run.gold < s.removePrice ? "disabled" : ""}>
    <b>✂ Forget a card</b><span>Remove one card from your deck for good. A lean deck draws its best cards more often.</span>
    <div class="price">${s.removed ? "done" : `◉ ${s.removePrice}`}</div></button>`);
  return `<section class="screen">
    <h2>◉ The Gullmarket stall</h2>
    <p class="lede">"Everything the tide washed up, keeper. You have <b style="color:var(--gold)">◉ ${run.gold} gold</b>." Click a card to buy it.</p>
    <div class="card-row">${cells}</div>
    <div class="choices" style="margin-top:20px">${extras.join("")}</div>
    <button class="primary big" id="leave-shop" style="margin-top:22px">Leave the stall</button>
  </section>`;
}

export function restHtml(run) {
  const heal = Math.round(run.maxHp * 0.3);
  return `<section class="screen" style="justify-content:center">
    <h2>☾ A dry landing</h2>
    <p class="lede">For one landing the water is only ankle-deep. Trim the lantern, breathe, choose one.</p>
    <div class="choices">
      <button class="choice" id="rest-heal"><b>☾ Rest</b><span>Heal ${heal} HP (30% of max). You are at ${run.hp}/${run.maxHp}.</span></button>
      <button class="choice" id="rest-upgrade"><b>✧ Hone a card</b><span>Upgrade one card in your deck permanently — bigger numbers, same cost.</span></button>
    </div>
  </section>`;
}

export function eventHtml(run) {
  const ev = run.event;
  const choices = ev.choices.map((ch, i) => {
    const cant = ch.need && ch.need.gold && run.gold < ch.need.gold;
    return `<button class="choice" data-event="${i}" ${cant ? "disabled" : ""}>
      <b>${esc(ch.label)}</b><span>${esc(ch.detail)}${cant ? ` (needs ◉ ${ch.need.gold})` : ""}</span></button>`;
  }).join("");
  return `<section class="screen" style="justify-content:center">
    <div class="event-art">${creatureSvg(ev.art, 160)}</div>
    <h2>? ${esc(ev.title)}</h2>
    <p class="lede">${esc(ev.body)}</p>
    <div class="choices">${choices}</div>
  </section>`;
}

export function endHtml(run, won) {
  const s = run.stats;
  return `<section class="screen" style="justify-content:center">
    ${lanternSvg(64)}
    <h2 style="font-size:44px">${won ? "✦ The tide goes out" : "☠ The lantern goes under"}</h2>
    <p class="lede">${won
      ? "The Warden's blue light gutters and dies. Somewhere below, eight floors of harbor remember how to be dry. The keeper climbs down into morning."
      : `On floor ${run.floor + 1}, ${FLOOR_NAMES[Math.max(0, run.floor)]}, the water closed over the light. Another keeper, another seed, another climb.`}</p>
    <div class="stats-grid">
      <div class="panel"><b>${s.fights}</b><span>fights won</span></div>
      <div class="panel"><b>${run.deck.length}</b><span>cards in deck</span></div>
      <div class="panel"><b>${s.cardsPlayed}</b><span>cards played</span></div>
      <div class="panel"><b>${s.damageDealt}</b><span>damage dealt</span></div>
      <div class="panel"><b>${s.goldEarned}</b><span>gold earned</span></div>
      <div class="panel"><b>${s.turns}</b><span>turns taken</span></div>
    </div>
    <button class="primary big" id="again-btn">${won ? "Climb again — new seed" : "Light another lantern — new run"}</button>
  </section>`;
}

export function deckModalHtml(run, mode) {
  const title = mode === "upgrade" ? "✧ Choose a card to upgrade"
    : mode === "remove" ? "✂ Choose a card to forget forever"
    : `▤ Your deck — ${run.deck.length} cards`;
  const sorted = run.deck.map((card, i) => ({ card, i }))
    .sort((a, b) => cardDef(a.card.id).cost - cardDef(b.card.id).cost || a.card.id.localeCompare(b.card.id));
  const cards = sorted.map(({ card, i }) => {
    const pickable = mode === "view" || (mode === "upgrade" && !card.upgraded) || mode === "remove";
    return cardHtml(card, {
      cls: pickable ? "" : "sold",
      attrs: pickable && mode !== "view" ? `data-pick="${i}"` : "",
    });
  }).join("");
  return `<h2>${title}</h2><p class="lede">${deckSummary(run)}${mode === "view" ? " · Esc or click outside to close" : ""}</p>
    <div class="deck-grid">${cards}</div>
    ${mode === "view" ? `<div style="text-align:center"><button id="close-modal">Close</button></div>` : ""}`;
}
