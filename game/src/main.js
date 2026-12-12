// Warung Terakhir — entry point. Wires the engine to the screen,
// the keyboard to the hand, and Bu Sari to five long nights.
import { makeCard } from "./cards.js";
import {
  endTurn, log, newRun, playCard, reachableNodes, removeOneDebt,
  rollRewardChoices, startCombat,
} from "./engine.js";
import { applyEventChoice, rollEvent } from "./events.js";
import { findNode, pick } from "./map.js";
import { renderHand, renderOverlay, renderStage, renderTopbar } from "./render.js";
import { isMuted, setMuted, sfx } from "./audio.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || (Date.now() % 1000000000));
let run = newRun(seed);
let overlay = null;
let toastTimer = null;

function toast(text) {
  const node = document.getElementById("toast");
  node.textContent = text;
  node.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove("show"), 2400);
}

function draw() {
  renderTopbar(run, handlers);
  renderStage(run, handlers);
  renderHand(run, handlers);
  renderOverlay(run, { ...handlers, overlay });
  if (run.combat) run.combat.floaters = [];
}

function goToMap() {
  run.combat = null;
  run.reward = null;
  run.shop = null;
  run.event = null;
  run.screen = "map";
  draw();
}

function enterNode(node) {
  run.nodeId = node.id;
  node.done = true;
  run.night = Math.min(6, node.layer);
  if (node.kind === "battle" || node.kind === "elite" || node.kind === "boss") {
    startCombat(run, node.kind, node.layer);
    sfx.turn();
  } else if (node.kind === "rest") {
    run.screen = "rest";
  } else if (node.kind === "shop") {
    run.shop = {
      items: rollRewardChoices(run).map((card) => ({
        card,
        price: card.upgraded ? 85 : 45 + Math.floor(run.rng() * 35),
        sold: false,
      })),
    };
    run.screen = "shop";
    sfx.coin();
  } else if (node.kind === "event") {
    run.event = rollEvent(run);
    run.screen = "event";
  }
  draw();
}

const handlers = {
  get muted() { return isMuted(); },
  onStart() { goToMap(); toast("Choose your first room of the night."); },
  onRestart() { run = newRun((Date.now() % 1000000000) + 7); overlay = null; goToMap(); },
  onNode(node) {
    if (!reachableNodes(run).includes(node.id)) return;
    enterNode(node);
  },
  onTarget(i) {
    if (run.combat) { run.combat.target = i; draw(); }
  },
  onPlay(i) {
    const result = playCard(run, i);
    if (!result) { toast("Not enough energy — or that Debt Note is unplayable."); return; }
    if (result === "hit") sfx.hit();
    else if (result === "heal") sfx.heal();
    else sfx.playCard();
    if (run.screen === "reward") sfx.win();
    if (run.screen === "victory") sfx.win();
    if (run.screen === "defeat") sfx.lose();
    draw();
  },
  onEndTurn() {
    const hpBefore = run.hp;
    endTurn(run);
    if (run.hp < hpBefore) sfx.hurt(); else sfx.turn();
    if (run.screen === "reward" || run.screen === "victory") sfx.win();
    if (run.screen === "defeat") sfx.lose();
    draw();
  },
  onReward(card) {
    if (card) {
      run.deck.push(card);
      toast(`${card.id} added to your deck.`);
      sfx.coin();
    }
    goToMap();
  },
  onRest(kind) {
    if (kind === "heal") {
      run.hp = Math.min(run.maxHp, run.hp + 18);
      toast("Slept on the bench. +18 HP.");
      sfx.heal();
    } else if (kind === "upgrade") {
      const plain = run.deck.filter((c) => !c.upgraded && c.id !== "utang");
      if (plain.length) {
        const card = pick(run.rng, plain);
        card.upgraded = true;
        toast("A card is upgraded ★.");
      } else toast("Nothing left to upgrade.");
      sfx.coin();
    } else {
      const removed = removeOneDebt(run);
      run.hp = Math.min(run.maxHp, run.hp + 6);
      toast(removed ? "Debt Note removed. +6 HP." : "No debt to settle. +6 HP.");
      sfx.heal();
    }
    goToMap();
  },
  onBuy(i) {
    const item = run.shop.items[i];
    if (!item || item.sold || run.gold < item.price) return;
    run.gold -= item.price;
    item.sold = true;
    run.deck.push(item.card);
    toast("Bought! It joins your deck.");
    sfx.coin();
    draw();
  },
  onShopRemoveDebt() {
    if (run.gold < 40) return;
    if (removeOneDebt(run)) {
      run.gold -= 40;
      toast("The Debt Note burns blue, then gone.");
      sfx.coin();
    }
    draw();
  },
  onLeaveShop() { goToMap(); },
  onEvent(i) {
    const result = applyEventChoice(run, i);
    toast(result);
    sfx.coin();
    goToMap();
  },
  onDeck() { overlay = overlay === "deck" ? null : "deck"; draw(); },
  onHelp() { overlay = overlay === "help" ? null : "help"; draw(); },
  onCloseOverlay() { overlay = null; draw(); },
  onMute() { setMuted(!isMuted()); draw(); },
};

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "escape") { overlay = null; draw(); return; }
  if (key === "d") return handlers.onDeck();
  if (key === "h") return handlers.onHelp();
  if (key === "m" && run.screen === "combat") { toast("Finish this customer first — the map waits."); return; }
  if (key === "enter") {
    if (run.screen === "title") return handlers.onStart();
    if (run.screen === "victory" || run.screen === "defeat") return handlers.onRestart();
  }
  if (run.screen !== "combat" || overlay) return;
  if (key === " " || key === "e") { event.preventDefault(); handlers.onEndTurn(); }
  if (/^[1-9]$/.test(key)) handlers.onPlay(Number(key) - 1);
  if (key === "arrowleft" || key === "arrowright") {
    const c = run.combat;
    const alive = c.enemies.map((e, i) => (e.hp > 0 ? i : -1)).filter((i) => i >= 0);
    const at = alive.indexOf(c.target);
    const next = alive[(at + (key === "arrowright" ? 1 : -1) + alive.length) % alive.length];
    if (next !== undefined) { c.target = next; draw(); }
  }
});

// --- Screenshot scenes: real game states, posed by the game's own code ---
function poseShot(name) {
  run = newRun(9);
  if (name === "title") { run.screen = "title"; return; }
  // Walk the road so the minimap tells the story.
  const path = ["0-0", "1-1", "2-0", "3-1"];
  for (const id of path) {
    const node = findNode(run.map, id);
    if (node) { node.done = true; run.nodeId = id; }
  }
  run.deck.push(makeCard("bon"), makeCard("bakso", true), makeCard("utang"));
  run.hp = 47; run.gold = 86; run.night = 3;
  if (name === "map") { run.screen = "map"; return; }
  if (name === "reward") {
    run.reward = { gold: 31, elite: false, choices: rollRewardChoices(run) };
    run.screen = "reward";
    return;
  }
  if (name === "boss") {
    const bossNode = findNode(run.map, "6-1");
    bossNode.done = true; run.nodeId = "6-1"; run.night = 6; run.hp = 39;
    startCombat(run, "boss", 6);
    run.combat.enemies[0].hp = 84;
    run.combat.enemies[0].pedas = 4;
    run.combat.enemies[0].rentan = 1;
    run.combat.block = 9; run.combat.semangat = 2; run.combat.combo = 2;
    run.combat.hand = [makeCard("bon"), makeCard("sambal", true),
      makeCard("lunas"), makeCard("gorengan"), makeCard("dobel")];
    log(run, "Raja Utang: “Every tab in this kampung ends with me.”");
    return;
  }
  // cover / combat: mid-fight, everything on screen at once
  const node = findNode(run.map, "3-1");
  node.done = true; run.nodeId = "3-1";
  startCombat(run, "elite", 3);
  run.combat.enemies.forEach((enemy, i) => {
    enemy.hp = Math.round(enemy.maxHp * (i === 0 ? 0.62 : 0.8));
  });
  if (run.combat.enemies[0]) { run.combat.enemies[0].pedas = 3; run.combat.enemies[0].rentan = 1; }
  run.combat.block = 6; run.combat.energy = 2; run.combat.combo = 1;
  run.combat.hand = [makeCard("kopi"), makeCard("sambal"), makeCard("bon"),
    makeCard("gorengan"), makeCard("esteh")];
  log(run, "Combo +3 damage! The warung rhythm builds.");
}

const shot = params.get("shot");
if (shot) poseShot(shot);

// --- Self-test: plays a whole run headlessly and reports into the DOM ---
function runSelfTest() {
  const results = [];
  const check = (name, ok) => results.push(`${ok ? "PASS" : "FAIL"} ${name}`);
  let wins = 0, losses = 0, stuck = 0;
  for (let seedRun = 1; seedRun <= 40; seedRun++) {
    const sim = newRun(seedRun * 131);
    sim.screen = "map";
    let guard = 0;
    while (sim.screen !== "victory" && sim.screen !== "defeat" && guard++ < 600) {
      if (sim.screen === "map") {
        const next = reachableNodes(sim)
          .map((id) => findNode(sim.map, id))
          .sort((a, b) => (a.kind === "rest" && sim.hp < 30 ? -1 : 0)
            - (b.kind === "rest" && sim.hp < 30 ? -1 : 0))[0];
        if (!next) { stuck++; break; }
        sim.nodeId = next.id; next.done = true; sim.night = next.layer;
        if (["battle", "elite", "boss"].includes(next.kind)) startCombat(sim, next.kind, next.layer);
        else if (next.kind === "rest") { sim.hp = Math.min(sim.maxHp, sim.hp + 18); sim.screen = "map"; }
        else if (next.kind === "shop") sim.screen = "map";
        else if (next.kind === "event") { sim.event = rollEvent(sim); applyEventChoice(sim, 0); sim.screen = "map"; }
      } else if (sim.screen === "combat") {
        const c = sim.combat;
        let acted = true;
        while (acted && sim.screen === "combat") {
          acted = false;
          for (let i = 0; i < c.hand.length; i++) {
            if (playCard(sim, i)) { acted = true; break; }
          }
        }
        if (sim.screen === "combat") endTurn(sim);
      } else if (sim.screen === "reward") {
        if (sim.reward.choices[0]) sim.deck.push(sim.reward.choices[0]);
        sim.screen = "map";
      } else break;
    }
    if (sim.screen === "victory") wins++;
    else if (sim.screen === "defeat") losses++;
    else stuck++;
  }
  check(`40 simulated runs finish (wins ${wins}, losses ${losses}, stuck ${stuck})`, stuck === 0);
  check("deckbuilder loop can be won", wins > 0);
  check("deckbuilder loop can be lost", losses > 0);
  const probe = newRun(9);
  startCombat(probe, "battle", 1);
  check("combat deals a 5-card hand", probe.combat.hand.length === 5);
  check("enemies telegraph intents", probe.combat.enemies.every((e) => e.intent));
  check("energy starts at 3", probe.combat.energy === 3);
  check("map ends at a boss room", probe.map[6][0].kind === "boss");
  const tag = document.createElement("div");
  tag.id = "selftest";
  tag.textContent = results.join(" | ");
  document.body.append(tag);
  document.title = results.every((r) => r.startsWith("PASS")) ? "SELFTEST PASS" : "SELFTEST FAIL";
}

draw();
if (params.get("test")) runSelfTest();
window.__warung = { get run() { return run; }, handlers };
