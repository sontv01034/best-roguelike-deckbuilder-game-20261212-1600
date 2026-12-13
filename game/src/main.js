// main.js — boots Lanterns of the Hollow Tide, wires input to the engine,
// plays tiny WebAudio chimes, and stages deterministic screenshot scenes.

import {
  newRun, enterNode, playCard, endTurn, usePotion, claimReward,
  buyShopCard, buyShopRelic, buyShopPotion, removeDeckCard,
  restHeal, restUpgrade, resolveEvent, cardNeedsTarget, playable, makeCard, startCombat,
} from "./engine.js";
import {
  topbarHtml, titleHtml, mapHtml, combatHtml, rewardHtml, shopHtml,
  restHtml, eventHtml, endHtml, deckModalHtml,
} from "./ui.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed")) || Math.floor(Math.random() * 900000) + 100000;
let run = newRun(seed);
const ui = { selectedCard: null, modal: null, sound: true, log: [] };

const app = document.getElementById("app");
const modal = document.getElementById("modal");
const toast = document.getElementById("toast");

// ---- tiny synth: no audio files, just oscillators --------------------------
let audioCtx = null;
function tone(freq, dur = 0.12, type = "sine", gain = 0.05, when = 0) {
  if (!ui.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + when;
    const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* sound is decoration; never break the game for it */ }
}
const sfx = {
  play: () => { tone(660, 0.1, "triangle"); tone(990, 0.12, "triangle", 0.04, 0.05); },
  hit: () => tone(160, 0.14, "sawtooth", 0.045),
  hurt: () => tone(110, 0.2, "sawtooth", 0.06),
  coin: () => { tone(1320, 0.08, "square", 0.03); tone(1760, 0.14, "square", 0.03, 0.06); },
  turn: () => tone(440, 0.1, "sine", 0.04),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, "triangle", 0.05, i * 0.11)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.26, "triangle", 0.05, i * 0.14)),
};

function say(text) {
  ui.log.unshift(text);
  ui.log = ui.log.slice(0, 5);
  const el = document.getElementById("log");
  if (el) el.innerHTML = ui.log.map((l) => `<div>${l}</div>`).join("");
}
let toastTimer = 0;
function showToast(text) {
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

// ---- rendering --------------------------------------------------------------
function render() {
  let body = "";
  switch (run.screen) {
    case "title": body = titleHtml(run); break;
    case "map": body = mapHtml(run); break;
    case "combat": body = combatHtml(run, ui); break;
    case "reward": body = rewardHtml(run); break;
    case "treasure": body = rewardHtml(run, true); break;
    case "shop": body = shopHtml(run); break;
    case "rest": body = restHtml(run); break;
    case "event": body = eventHtml(run); break;
    case "victory": body = endHtml(run, true); break;
    case "over": body = endHtml(run, false); break;
    default: body = mapHtml(run);
  }
  app.innerHTML = `<header id="topbar">${topbarHtml(run)}</header><main>${body}</main>
    <div id="log">${ui.log.map((l) => `<div>${l}</div>`).join("")}</div>`;
  if (ui.modal) {
    modal.innerHTML = `<div class="box panel">${deckModalHtml(run, ui.modal)}</div>`;
    modal.classList.add("open");
  } else {
    modal.classList.remove("open");
    modal.innerHTML = "";
  }
  drainFx();
}

// Floating damage numbers + shakes, from engine fx queued during actions.
function drainFx() {
  if (!run.combat || !run.combat.fx.length) return;
  const fx = run.combat.fx.splice(0);
  for (const f of fx) {
    if (f.kind === "hit" && f.amount > 0) floatOver(`enemy-${f.target}`, `-${f.amount}`, "#ffd970");
    if (f.kind === "hit") shake(`enemy-${f.target}`);
    if (f.kind === "hurt" && f.amount > 0) { floatOver("player-fighter", `-${f.amount}`, "#ff8a7a"); shake("player-fighter"); }
    if (f.kind === "hurt" && f.blocked > 0 && f.amount === 0) floatOver("player-fighter", "blocked", "#a8dcff");
    if (f.kind === "summon") say(`♆ The Warden calls a ${f.name}!`);
    if (f.kind === "shuffle") say("♻ Discard shuffled into the draw pile");
  }
}
function floatOver(id, text, color) {
  const host = document.getElementById(id);
  if (!host) return;
  const el = document.createElement("div");
  el.className = "floater";
  el.textContent = text;
  el.style.color = color;
  el.style.left = `${38 + Math.random() * 24}%`;
  el.style.top = "34%";
  host.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}
function shake(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove("shake");
  void el.offsetWidth;
  el.classList.add("shake");
}

// ---- actions ------------------------------------------------------------------
function afterAction(before) {
  ui.selectedCard = null;
  if (run.screen === "victory" && before !== "victory") sfx.win();
  if (run.screen === "over" && before !== "over") sfx.lose();
  if (run.screen === "reward" && before === "combat") { sfx.coin(); say("✦ Fight won — draft a card"); }
  render();
}

function tryPlayCard(index, targetIndex) {
  const card = run.combat.hand[index];
  if (!card) return;
  if (!playable(run, card)) { showToast("Not enough Energy for that card"); return; }
  if (cardNeedsTarget(card) && targetIndex === undefined) {
    const living = run.combat.enemies.map((e, i) => (e.hp > 0 ? i : -1)).filter((i) => i >= 0);
    if (living.length === 1) targetIndex = living[0];
    else { ui.selectedCard = ui.selectedCard === index ? null : index; render(); return; }
  }
  const before = run.screen;
  if (playCard(run, index, targetIndex ?? 0)) { sfx.play(); sfx.hit(); afterAction(before); }
}

app.addEventListener("click", (ev) => {
  const t = ev.target.closest("[data-card],[data-enemy],[data-node],[data-reward],[data-buy],[data-event],[data-potion],button");
  if (!t) return;
  if (t.id === "start-btn") { run.screen = "map"; sfx.turn(); say("✦ The climb begins — pick a door"); render(); return; }
  if (t.id === "again-btn") {
    run = newRun(Math.floor(Math.random() * 900000) + 100000);
    run.screen = "map"; ui.log = []; say("✦ A new lantern, a new tide"); render(); return;
  }
  if (t.id === "deck-btn" || t.id === "deck-btn-2") { ui.modal = "view"; render(); return; }
  if (t.id === "sound-btn") { ui.sound = !ui.sound; showToast(ui.sound ? "♪ Sound on" : "♪ Sound off"); return; }
  if (t.dataset.node) {
    const [f, c] = t.dataset.node.split(":").map(Number);
    const before = run.screen;
    enterNode(run, run.map[f][c]);
    sfx.turn();
    say(`→ Floor ${f + 1}: ${run.map[f][c].kind}`);
    afterAction(before);
    return;
  }
  if (t.dataset.card !== undefined && run.screen === "combat") { tryPlayCard(Number(t.dataset.card)); return; }
  if (t.dataset.enemy !== undefined && run.screen === "combat" && ui.selectedCard !== null) {
    tryPlayCard(ui.selectedCard, Number(t.dataset.enemy)); return;
  }
  if (t.id === "endturn" && run.screen === "combat") {
    const before = run.screen;
    endTurn(run);
    sfx.turn();
    if (run.combat && !run.combat.over) say(`— Turn ${run.combat.turn} —`);
    afterAction(before);
    return;
  }
  if (t.dataset.potion !== undefined && run.screen === "combat") {
    const i = Number(t.dataset.potion);
    const living = run.combat.enemies.findIndex((e) => e.hp > 0);
    const before = run.screen;
    if (usePotion(run, i, Math.max(0, living))) { sfx.play(); afterAction(before); }
    return;
  }
  if (t.dataset.reward !== undefined) { claimReward(run, Number(t.dataset.reward)); sfx.coin(); render(); return; }
  if (t.id === "skip-reward") { claimReward(run, -1); render(); return; }
  if (t.dataset.buy !== undefined) {
    if (buyShopCard(run, Number(t.dataset.buy))) { sfx.coin(); say("◉ Card bought"); }
    else showToast("Not enough gold");
    render(); return;
  }
  if (t.hasAttribute("data-buy-relic")) { if (buyShopRelic(run)) sfx.coin(); render(); return; }
  if (t.hasAttribute("data-buy-potion")) { if (buyShopPotion(run)) sfx.coin(); else showToast("Potion belt full or not enough gold"); render(); return; }
  if (t.id === "remove-card") { ui.modal = "remove"; render(); return; }
  if (t.id === "leave-shop") { run.screen = "map"; render(); return; }
  if (t.id === "rest-heal") { restHeal(run); sfx.win(); showToast("☾ Rested — HP restored"); render(); return; }
  if (t.id === "rest-upgrade") { ui.modal = "upgrade"; render(); return; }
  if (t.dataset.event !== undefined) {
    const outcome = resolveEvent(run, Number(t.dataset.event));
    showToast(outcome); say(`? ${outcome}`); render(); return;
  }
});

modal.addEventListener("click", (ev) => {
  if (ev.target === modal || ev.target.id === "close-modal") { ui.modal = null; render(); return; }
  const pick = ev.target.closest("[data-pick]");
  if (!pick) return;
  const index = Number(pick.dataset.pick);
  if (ui.modal === "upgrade") {
    if (restUpgrade(run, index)) { showToast("✧ Card upgraded"); sfx.coin(); }
  } else if (ui.modal === "remove") {
    if (removeDeckCard(run, index)) { showToast("✂ Card forgotten"); sfx.coin(); }
    else showToast("Cannot remove that card");
  }
  ui.modal = null;
  render();
});

document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") { ui.selectedCard = null; ui.modal = null; render(); return; }
  if (ev.key.toLowerCase() === "d" && !ui.modal) { ui.modal = "view"; render(); return; }
  if (run.screen === "title" && (ev.key === "Enter" || ev.key === " ")) {
    run.screen = "map"; render(); return;
  }
  if (run.screen !== "combat" || ui.modal) return;
  if (ev.key === " " || ev.key === "Enter") {
    ev.preventDefault();
    const before = run.screen;
    endTurn(run); sfx.turn(); afterAction(before);
    return;
  }
  const n = Number(ev.key);
  if (n >= 1 && n <= 9 && run.combat.hand[n - 1]) tryPlayCard(n - 1);
});

// ---- deterministic screenshot staging (?shot=…) -------------------------------
// Each scene is a real game state reached through engine calls, so the
// screenshots show the game's own code exactly as a player would see it.
function stageShot(name) {
  run = newRun(seed);
  if (name === "combat") {
    run.floor = 2; run.col = 1;
    run.deck.push(makeCard("swell"), makeCard("wicktrim"), makeCard("saltcut", true));
    run.relics = ["brassKey", "tideCharm"];
    run.gold = 118; run.hp = 58;
    startCombat(run, ["crab", "gull", "eel"], "battle");
    // Stage a readable hand, then play Brace so Block, spent Energy and the
    // discard pile all show in the cover shot.
    run.combat.hand = ["wicktrim", "oilskin", "spark", "swell", "gaff"].map((id) => makeCard(id));
    run.combat.hand.push(makeCard("brace"));
    playCard(run, run.combat.hand.length - 1, 0);
    say("⚔ Rust Crab intends to Clamp for 9 — brace, then strike");
  } else if (name === "map") {
    run.screen = "map";
    run.floor = 2; run.col = 1;
    run.map[0][1].done = run.map[1][1].done = run.map[2][1].done = true;
    run.deck.push(makeCard("harpoon"), makeCard("fogbell"), makeCard("kindle"));
    run.relics = ["warmCoal"];
    run.gold = 142; run.hp = 61;
    say("→ Floor 3 cleared — the road forks");
  } else if (name === "reward") {
    run.floor = 3; run.col = 0;
    run.relics = ["ironHook"];
    run.gold = 96; run.hp = 49;
    startCombat(run, ["siren"], "elite");
    run.combat.enemies[0].hp = 1;
    const sparkAt = run.combat.hand.findIndex((c) => c.id === "spark");
    if (sparkAt >= 0) playCard(run, sparkAt, 0);
    say("♜ Elite drowned — draft your reward");
  } else if (name === "boss") {
    run.floor = 7; run.col = 1;
    run.deck.push(makeCard("leviathan"), makeCard("moonTide", true), makeCard("stormglass"), makeCard("undertow"));
    run.relics = ["brassKey", "ironHook", "warmCoal"];
    run.potions = ["ember", "vigour"];
    run.gold = 210; run.hp = 64; run.maxHp = 82;
    startCombat(run, ["warden"], "boss");
    say("♆ The Drowned Warden raises his blue lantern");
  }
  ui.selectedCard = null;
  render();
}

const shot = params.get("shot");
if (shot) stageShot(shot);
else render();

// Exposed for the headless self-test and curious keepers in the console.
window.__tide = { get run() { return run; }, stageShot };
