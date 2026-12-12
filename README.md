# 🏮 Warung Terakhir — The Last Warung

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/gevakenzie7/warung-terakhir-deckbuilder/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/gevakenzie7/warung-terakhir-deckbuilder/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder for the make.fun **$100 "Make the best roguelike
deckbuilder game"** bounty: Bu Sari's little coffee stall owes the Raja
Utang one final tab. Survive five nights of branching rooms — hungry
customers, elites, rest benches, a kelontong shop and strange events —
build your menu deck card by card, read every enemy's telegraphed intent,
and cross out every Debt Note before the boss sits down on night five.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step, no dependencies.

- **3 energy a turn**, 5-card hand. Click a card or press **1–5**.
- **Intents** float over each enemy: exactly what it will do next.
- **Combo:** alternate Skill → Attack for +3 damage, Attack → Skill for +3 Block.
- **Statuses:** Pedas 🌶️ burns each turn, Rentan 💥 takes +50% damage,
  Ngantuk 😴 attacks 25% weaker, Semangat 💪 strengthens your attacks.
- **Debt Notes 📒** clog your hand and sting for 2 HP if held. The free
  13-damage *Catatan Utang* adds one to your discard — power now, pain later.
  *Bayar Lunas*, rest stops and the shop remove them for good.
- **Map:** choose your road through five nights; every road ends at the
  Raja Utang 👑. Win a fight, draft 1 of 3 cards, grow the menu.
- Keys: **←/→** target · **Space** end turn · **D** deck · **M** map ·
  **H** help · **Esc** close.

## Structure

- `game/src/cards.js` — the menu: 21 cards, rarities, upgrades, combos
- `game/src/enemies.js` — night customers and their intent patterns
- `game/src/engine.js` — combat: turns, energy, statuses, debt
- `game/src/map.js` — the branching five-night road and the seeded RNG
- `game/src/events.js` — strange nights between the fights
- `game/src/render.js` — the lamplit warung, cards, intents, map
- `game/src/audio.js` — original WebAudio kettle-and-coin sounds
- `game/src/main.js` — flow, keyboard, screenshot scenes, self-test
- `main.ts` — hands `game/` + `screenshots/` in with a dossier

Add `?test=1` to the URL to run the built-in self-test: it simulates 40
full runs and reports pass/fail in the page.

Built for [make.fun](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600).
MIT licensed.
