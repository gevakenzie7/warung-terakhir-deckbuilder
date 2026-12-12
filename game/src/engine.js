// Combat engine: turns, energy, intents, statuses and the debt that
// follows you from room to room. Pure state transitions, no DOM here.
import { CARDS, cardFx, comboBonus, makeCard, starterDeck } from "./cards.js";
import { ENCOUNTERS, ENEMIES } from "./enemies.js";
import { generateMap, makeRng, pick, shuffle } from "./map.js";

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng,
    screen: "title",
    hp: 62, maxHp: 62, gold: 45,
    deck: starterDeck(),
    map: generateMap(rng),
    nodeId: "0-0",
    night: 1,
    kills: 0, cardsPlayed: 0, turns: 0,
    log: ["Bu Sari lights the stove. Five nights to save the warung."],
    combat: null, reward: null, shop: null, event: null,
    message: "",
  };
}

export function reachableNodes(run) {
  const here = run.map.flat().find((n) => n.id === run.nodeId);
  return here ? here.next : [];
}

function spawnEnemy(run, id, layer) {
  const def = ENEMIES[id];
  const scale = 1 + Math.min(3, Math.max(0, layer - 1)) * 0.07;
  const hp = Math.round(def.hp * scale);
  return {
    id, name: def.name, icon: def.icon, quote: def.quote, boss: !!def.boss,
    hp, maxHp: hp, block: 0, strength: 0,
    pedas: 0, rentan: 0, ngantuk: 0,
    moves: def.moves, moveIndex: Math.floor(run.rng() * def.moves.length),
    intent: null,
  };
}

function chooseIntent(run, enemy) {
  enemy.intent = enemy.moves[enemy.moveIndex % enemy.moves.length];
  enemy.moveIndex += 1;
}

export function startCombat(run, kind, layer) {
  const pool = kind === "boss" ? ENCOUNTERS.boss
    : kind === "elite" ? ENCOUNTERS.elite
    : ENCOUNTERS[layer <= 2 ? 1 : 2];
  const ids = pick(run.rng, pool);
  const drawPile = shuffle(run.rng, run.deck.map((c) => ({ ...c })));
  run.combat = {
    kind, layer,
    enemies: ids.map((id) => spawnEnemy(run, id, layer)),
    drawPile, hand: [], discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, block: 0, semangat: 0,
    retainBlock: false, energyPenalty: 0,
    lastType: null, attackedThisTurn: false, combo: 0,
    target: 0, turn: 1, over: false, won: false,
    floaters: [],
  };
  run.combat.enemies.forEach((e) => chooseIntent(run, e));
  drawCards(run, 5);
  run.screen = "combat";
  log(run, `${run.combat.enemies.map((e) => e.name).join(" & ")} sits down. ${run.combat.enemies[0].quote}`);
}

export function log(run, text) {
  run.log.push(text);
  if (run.log.length > 7) run.log.shift();
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = shuffle(run.rng, c.discardPile);
      c.discardPile = [];
      log(run, "Bu Sari reshuffles the menu.");
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

function floater(run, side, index, text, cls) {
  run.combat.floaters.push({ side, index, text, cls, id: Math.random() });
}

export function damageEnemy(run, enemy, raw) {
  let amount = raw;
  if (enemy.rentan > 0) amount = Math.round(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  const idx = run.combat.enemies.indexOf(enemy);
  floater(run, "enemy", idx, dealt > 0 ? `-${dealt}` : "Blocked", dealt > 0 ? "dmg" : "blk");
  return dealt;
}

export function damagePlayer(run, raw) {
  const c = run.combat;
  const blocked = Math.min(c.block, raw);
  c.block -= blocked;
  const dealt = raw - blocked;
  run.hp -= dealt;
  floater(run, "player", 0, dealt > 0 ? `-${dealt}` : "Blocked", dealt > 0 ? "hurt" : "blk");
  return dealt;
}

export function canPlay(run, card) {
  const c = run.combat;
  if (!c || c.over) return false;
  if (card.id === "utang") return false;
  return CARDS[card.id].cost <= c.energy;
}

// Plays hand[index] at the selected enemy. Returns an event tag for sound.
export function playCard(run, index) {
  const c = run.combat;
  const card = c.hand[index];
  if (!card || !canPlay(run, card)) return null;
  const def = CARDS[card.id];
  const fx = cardFx(card);
  c.energy -= def.cost;
  c.hand.splice(index, 1);
  run.cardsPlayed += 1;

  const combo = comboBonus(c.lastType, def.type);
  if (combo) { c.combo += 1; log(run, `${combo.label}! The warung rhythm builds.`); }
  else if (def.type !== "power") c.combo = 0;
  c.lastType = def.type;
  if (def.type === "attack") c.attackedThisTurn = true;

  const targets = fx.all
    ? c.enemies.filter((e) => e.hp > 0)
    : [c.enemies[c.target]?.hp > 0 ? c.enemies[c.target] : c.enemies.find((e) => e.hp > 0)].filter(Boolean);

  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (const enemy of targets) {
      for (let h = 0; h < hits; h++) {
        damageEnemy(run, enemy, fx.dmg + c.semangat + (combo?.dmg || 0));
      }
    }
  }
  for (const enemy of targets) {
    if (fx.pedas) enemy.pedas += fx.pedas;
    if (fx.rentan) enemy.rentan += fx.rentan;
    if (fx.ngantuk) enemy.ngantuk += fx.ngantuk;
  }
  if (fx.block) {
    c.block += fx.block + (combo?.block || 0);
    floater(run, "player", 0, `+${fx.block + (combo?.block || 0)} Block`, "blk");
  }
  if (fx.heal) {
    run.hp = Math.min(run.maxHp, run.hp + fx.heal);
    floater(run, "player", 0, `+${fx.heal} HP`, "heal");
  }
  if (fx.energy) c.energy += fx.energy;
  if (fx.semangat) c.semangat += fx.semangat;
  if (fx.gold) run.gold += fx.gold;
  if (fx.retainBlock) c.retainBlock = true;
  if (fx.draw) drawCards(run, fx.draw);
  if (fx.drawIfAttacked && c.attackedThisTurn) drawCards(run, fx.drawIfAttacked);
  if (fx.addDebt) {
    c.discardPile.push(makeCard("utang"));
    log(run, "A Debt Note slips into your discard pile…");
  }
  if (fx.removeDebt) removeOneDebt(run);
  log(run, `Bu Sari serves ${def.name}${card.upgraded ? "+" : ""}.`);

  if (fx.exhaust || def.type === "power") c.exhaustPile.push(card);
  else c.discardPile.push(card);

  checkCombatEnd(run);
  return def.type === "attack" ? "hit" : fx.heal ? "heal" : "playCard";
}

export function removeOneDebt(run) {
  const c = run.combat;
  const piles = c ? [c.hand, c.discardPile, c.drawPile] : [];
  for (const pile of piles) {
    const i = pile.findIndex((card) => card.id === "utang");
    if (i >= 0) { pile.splice(i, 1); syncDeckDebt(run); log(run, "One Debt Note is crossed out forever."); return true; }
  }
  const i = run.deck.findIndex((card) => card.id === "utang");
  if (i >= 0) { run.deck.splice(i, 1); log(run, "One Debt Note is crossed out forever."); return true; }
  return false;
}

function syncDeckDebt(run) {
  const i = run.deck.findIndex((card) => card.id === "utang");
  if (i >= 0) run.deck.splice(i, 1);
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  // Debt Notes left in hand bite.
  const debts = c.hand.filter((card) => card.id === "utang").length;
  if (debts) {
    run.hp -= debts * 2;
    log(run, `${debts} unpaid Debt Note(s) sting for ${debts * 2} HP.`);
    floater(run, "player", 0, `-${debts * 2} debt`, "hurt");
  }
  c.discardPile.push(...c.hand);
  c.hand = [];
  c.lastType = null;
  c.attackedThisTurn = false;
  c.combo = 0;

  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.pedas > 0) {
      enemy.hp -= enemy.pedas;
      floater(run, "enemy", c.enemies.indexOf(enemy), `-${enemy.pedas} pedas`, "dmg");
      enemy.pedas = Math.max(0, enemy.pedas - 1);
      if (enemy.hp <= 0) { log(run, `${enemy.name} surrenders to the sambal!`); continue; }
    }
    enemy.block = 0;
    const move = enemy.intent;
    if (move) {
      if (move.kind === "attack") {
        const hits = move.hits || 1;
        for (let h = 0; h < hits; h++) {
          let value = move.value + enemy.strength;
          if (enemy.ngantuk > 0) value = Math.round(value * 0.75);
          damagePlayer(run, value);
        }
        log(run, `${enemy.name}: ${move.label}!`);
      } else if (move.kind === "defend") {
        enemy.block += move.value;
        log(run, `${enemy.name} guards (${move.label}).`);
      } else if (move.kind === "buff") {
        enemy.strength += move.value;
        log(run, `${enemy.name} grows stronger: ${move.label}.`);
      } else if (move.kind === "debuff") {
        c.energyPenalty += 1;
        log(run, `${enemy.name}: ${move.label}.`);
      } else if (move.kind === "steal") {
        const taken = Math.min(run.gold, move.value);
        run.gold -= taken;
        log(run, `${enemy.name} snatches ${taken} Receh!`);
        floater(run, "player", 0, `-${taken} receh`, "hurt");
      } else if (move.kind === "debt") {
        c.discardPile.push(makeCard("utang"));
        log(run, `${enemy.name} adds a Debt Note to your discard pile.`);
      }
    }
    if (enemy.rentan > 0) enemy.rentan -= 1;
    if (enemy.ngantuk > 0) enemy.ngantuk -= 1;
    chooseIntent(run, enemy);
    if (run.hp <= 0) break;
  }

  run.turns += 1;
  c.turn += 1;
  if (!c.retainBlock) c.block = 0;
  c.retainBlock = false;
  c.energy = Math.max(0, c.maxEnergy - c.energyPenalty);
  c.energyPenalty = 0;
  drawCards(run, 5);
  checkCombatEnd(run);
}

export function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over) return;
  if (run.hp <= 0) {
    run.hp = 0;
    c.over = true;
    run.screen = "defeat";
    return;
  }
  if (c.enemies.every((e) => e.hp <= 0)) {
    c.over = true;
    c.won = true;
    run.kills += c.enemies.length;
    // Debt Notes added mid-fight join the permanent deck. The tab follows you.
    const newDebts = [...c.discardPile, ...c.hand, ...c.drawPile]
      .filter((card) => card.id === "utang").length
      - run.deck.filter((card) => card.id === "utang").length;
    for (let i = 0; i < newDebts; i++) run.deck.push(makeCard("utang"));
    const goldWon = c.kind === "boss" ? 0 : c.kind === "elite" ? 42 : 18 + Math.floor(run.rng() * 14);
    run.gold += goldWon;
    if (c.kind === "boss") {
      run.screen = "victory";
    } else {
      run.reward = { gold: goldWon, choices: rollRewardChoices(run), elite: c.kind === "elite" };
      run.screen = "reward";
    }
  }
}

export function rollRewardChoices(run) {
  const pool = ["esteh", "sambal", "mie", "kerupuk", "sate", "nasi", "jamu",
    "pisang", "kipas", "rendang", "jahe", "bon", "lunas", "bakso", "arang",
    "dobel", "tumpeng"];
  return shuffle(run.rng, pool).slice(0, 3)
    .map((id) => makeCard(id, run.rng() < 0.18));
}

export function scoreRun(run) {
  const debtFree = run.deck.every((c) => c.id !== "utang") ? 150 : 0;
  return run.kills * 100 + run.gold * 2 + run.hp * 5 + run.deck.length * 10 + debtFree;
}
