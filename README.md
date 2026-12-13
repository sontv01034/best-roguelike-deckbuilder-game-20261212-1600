# Lanterns of the Hollow Tide

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/sontv01034/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/sontv01034/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete, original roguelike deckbuilder that runs offline in a desktop browser.
The harbor drowned at midnight and the tide never went out. You are its last
lantern-keeper: climb eight flooded floors, build a deck from what the water
gives up, and put out the Drowned Warden's light before he puts out yours.

## Play

Serve the `game/` folder with any static server and open it in Chrome:

```sh
node serve.ts          # then open http://localhost:8077/
```

No build step, no network requests, no dependencies — every script, style and
creature (inline SVG drawn in code) ships under `game/`.

## How to play

- **Map:** each floor forks into three rooms — battles, elites, rests, shops,
  omens and caches. Every road ends at the Warden on floor 8.
- **Combat:** you draw 5 cards a turn and spend **3 Energy**. Enemies telegraph
  their next move as an **intent** above their heads (damage, block, curses,
  summons) — plan around it. Click a card, then a target; or press `1`–`9`.
  `Space` ends the turn, `D` views your deck, `Esc` cancels.
- **Deckbuilding:** draft 1 of 3 cards after each fight, upgrade at rests,
  buy and forget cards at the Gullmarket, and collect relics and potions.
  Weak, Vulnerable and Rot stack into real plans with multi-hit and
  strength-scaling cards.
- **Win / lose:** beat the Drowned Warden (he summons the drowned and curses
  your block) to end the run in victory; die and the tide keeps you. Either
  way you get run stats and a one-click new seed.

## Features

- 24 original cards (attacks, skills, powers) with upgraded forms, 8 enemy
  types with distinct intent patterns, a two-phase-feeling boss, 8 relics,
  4 potions, 3 story events, shops, rests and treasure caches.
- Seeded runs (`?seed=123`), draw/discard/exhaust piles, block/strength/
  weak/vulnerable/rot/frail status system, floating damage numbers, card
  fan with hover lift, and WebAudio chimes — all synthesized, no assets.
- Source split by job: `game/src/data.js` (cards/creatures/relics),
  `engine.js` (pure rules, headless-testable), `art.js` (SVG bestiary),
  `ui.js` (screens), `main.js` (input, sound, screenshot staging),
  `style.css` (the flooded-harbor look).

## Screenshots

`screenshots/` holds four real renders: mid-combat with hand, energy and
intents; the branching map; an elite reward draft; and the Warden boss fight.

## License

MIT — see `LICENSE`.
