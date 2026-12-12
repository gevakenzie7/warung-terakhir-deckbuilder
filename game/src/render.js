// Rendering: a lamplit warung at midnight, cards fanned like a menu,
// intents floating over every hungry head, the road always in sight.
import { CARD_TYPES, CARDS, cardName, upgradedSummary } from "./cards.js";
import { intentText } from "./enemies.js";
import { NIGHT_NAMES, ROOM_KINDS, findNode } from "./map.js";
import { canPlay, reachableNodes, scoreRun } from "./engine.js";

const el = (tag, cls, html) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html !== undefined) node.innerHTML = html;
  return node;
};
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => (
  { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

export function renderTopbar(run, handlers) {
  const bar = document.getElementById("topbar");
  const node = findNode(run.map, run.nodeId);
  const night = NIGHT_NAMES[Math.min(5, Math.max(0, (node?.layer || 1) - 1))];
  bar.innerHTML = "";
  bar.append(el("div", "brand", "🏮 <b>WARUNG TERAKHIR</b> <span>the last warung</span>"));
  const stats = el("div", "stats");
  stats.append(el("span", "stat hp", `❤️ ${run.hp}/${run.maxHp}`));
  stats.append(el("span", "stat", `🪙 ${run.gold} receh`));
  const deckBtn = el("button", "stat btn", `🂠 Deck ${run.deck.length}`);
  deckBtn.title = "View your deck (D)";
  deckBtn.onclick = handlers.onDeck;
  stats.append(deckBtn);
  stats.append(el("span", "stat night", `🌙 ${night}`));
  const mute = el("button", "stat btn", handlers.muted ? "🔇" : "🔊");
  mute.onclick = handlers.onMute;
  stats.append(mute);
  const help = el("button", "stat btn", "？ Help");
  help.onclick = handlers.onHelp;
  stats.append(help);
  bar.append(stats);
  bar.append(miniMap(run));
}

function miniMap(run) {
  const wrap = el("div", "minimap");
  wrap.title = "The road: five nights to the Raja Utang";
  for (const layer of run.map) {
    const col = el("div", "mini-col");
    for (const node of layer) {
      const dot = el("span", "mini-dot"
        + (node.id === run.nodeId ? " here" : "")
        + (node.done ? " done" : "")
        + (node.kind === "boss" ? " boss" : ""),
      ROOM_KINDS[node.kind].icon);
      dot.title = ROOM_KINDS[node.kind].label;
      col.append(dot);
    }
    wrap.append(col);
  }
  return wrap;
}

export function cardElement(card, opts = {}) {
  const def = CARDS[card.id];
  const node = el("button", `card ${def.type}${opts.big ? " big" : ""}`
    + (opts.disabled ? " disabled" : "") + (card.upgraded ? " upgraded" : ""));
  node.style.setProperty("--accent", CARD_TYPES[def.type].color);
  node.innerHTML = `
    <span class="cost">${def.cost}</span>
    <span class="card-name">${esc(cardName(card))}</span>
    <span class="card-icon">${def.icon}</span>
    <span class="card-type">${CARD_TYPES[def.type].label}${card.upgraded ? " ★" : ""}</span>
    <span class="card-text">${esc(def.text)}${card.upgraded ? ` <b>${esc(upgradedSummary(card))}</b>` : ""}</span>
    <span class="card-flavor">${esc(def.flavor)}</span>
    ${opts.key ? `<span class="card-key">${opts.key}</span>` : ""}`;
  if (opts.onClick) node.onclick = opts.onClick;
  if (opts.price !== undefined) {
    node.append(el("span", "price", `🪙 ${opts.price}`));
  }
  return node;
}

function hpBar(hp, maxHp, block) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar"><div class="hpfill" style="width:${pct}%"></div>
    <span>${hp}/${maxHp}${block ? ` · 🛡️${block}` : ""}</span></div>`;
}

function statusChips(enemy) {
  const chips = [];
  if (enemy.pedas) chips.push(`🌶️ Pedas ${enemy.pedas}`);
  if (enemy.rentan) chips.push(`💥 Rentan ${enemy.rentan}`);
  if (enemy.ngantuk) chips.push(`😴 Ngantuk ${enemy.ngantuk}`);
  if (enemy.strength) chips.push(`💪 +${enemy.strength}`);
  return chips.length ? `<div class="chips">${chips.map((c) => `<span>${c}</span>`).join("")}</div>` : "";
}

export function renderStage(run, handlers) {
  const stage = document.getElementById("stage");
  stage.innerHTML = "";
  if (run.screen === "title") return renderTitle(run, stage, handlers);
  if (run.screen === "map") return renderMap(run, stage, handlers);
  if (run.screen === "combat") return renderCombat(run, stage, handlers);
  if (run.screen === "reward") return renderReward(run, stage, handlers);
  if (run.screen === "rest") return renderRest(run, stage, handlers);
  if (run.screen === "shop") return renderShop(run, stage, handlers);
  if (run.screen === "event") return renderEvent(run, stage, handlers);
  if (run.screen === "victory" || run.screen === "defeat") {
    return renderEnding(run, stage, handlers);
  }
}

function renderTitle(run, stage, handlers) {
  const panel = el("div", "title-screen");
  panel.innerHTML = `
    <div class="awning"></div>
    <h1>🏮 WARUNG TERAKHIR</h1>
    <p class="subtitle">The Last Warung — a roguelike deckbuilder</p>
    <p class="story">Bu Sari's little coffee stall owes the <b>Raja Utang</b> one final tab.
    For <b>five nights</b> the kampung's hungriest troublemakers will sit down,
    telegraph their intentions, and try to close her shutters forever.
    Serve them. Block them. Sambal them. <b>Cross out every Debt Note.</b></p>
    <div class="howto">
      <span>🂠 Build your deck</span><span>⚡ 3 energy a turn</span>
      <span>👀 Read enemy intents</span><span>🗺️ Choose your road</span>
      <span>📒 Debt follows you</span><span>👑 Boss on night five</span>
    </div>`;
  const start = el("button", "primary big-btn", "▶ Open the warung (Enter)");
  start.onclick = handlers.onStart;
  panel.append(start);
  panel.append(el("p", "keys-hint",
    "Mouse or keys 1–5 play cards · ←/→ choose target · Space ends turn · D deck · M map"));
  stage.append(panel);
}

function renderMap(run, stage, handlers) {
  const reachable = new Set(reachableNodes(run));
  const panel = el("div", "map-screen");
  panel.append(el("h2", "", "🗺️ The road through five nights"));
  panel.append(el("p", "map-hint",
    "Choose the next room. Elites pay better, rest heals, the shop sells power — and every road ends at the Raja Utang 👑."));
  const board = el("div", "map-board");
  const W = 1060, H = 380;
  const pos = (node) => ({
    x: 70 + node.layer * ((W - 140) / 6),
    y: 60 + node.row * ((H - 120) / 2),
  });
  let lines = "";
  for (const layer of run.map) {
    for (const node of layer) {
      for (const nextId of node.next) {
        const target = findNode(run.map, nextId);
        const a = pos(node), b = pos(target);
        const live = node.id === run.nodeId && reachable.has(nextId);
        lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
          class="${live ? "edge live" : node.done && target.done ? "edge done" : "edge"}"/>`;
      }
    }
  }
  board.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${lines}</svg>`;
  for (const layer of run.map) {
    for (const node of layer) {
      const p = pos(node);
      const kind = ROOM_KINDS[node.kind];
      const btn = el("button", "map-node"
        + (node.id === run.nodeId ? " here" : "")
        + (node.done ? " done" : "")
        + (reachable.has(node.id) ? " reachable" : "")
        + (node.kind === "boss" ? " boss" : ""),
      `<span class="node-icon">${kind.icon}</span><span class="node-label">${kind.label}</span>`);
      btn.style.left = `${(p.x / W) * 100}%`;
      btn.style.top = `${(p.y / H) * 100}%`;
      btn.disabled = !reachable.has(node.id);
      btn.onclick = () => handlers.onNode(node);
      board.append(btn);
    }
  }
  panel.append(board);
  const legend = el("div", "legend",
    Object.values(ROOM_KINDS).map((k) => `<span>${k.icon} ${k.label}</span>`).join(""));
  panel.append(legend);
  stage.append(panel);
}

function renderCombat(run, stage, handlers) {
  const c = run.combat;
  const scene = el("div", "combat-scene");
  scene.innerHTML = `<div class="moon">🌕</div><div class="stars"></div>
    <div class="awning"></div><div class="lamps">🏮 🏮 🏮 🏮 🏮</div>`;

  const hero = el("div", "fighter hero");
  hero.innerHTML = `
    <div class="intent hero-intent">⚡ Energy ${c.energy}/${c.maxEnergy}${c.semangat ? ` · 💪 Semangat +${c.semangat}` : ""}${c.combo ? ` · 🔥 Combo ×${c.combo}` : ""}</div>
    <div class="portrait hero-portrait">👵🏽</div>
    <div class="fighter-name">Bu Sari, last warung keeper</div>
    ${hpBar(run.hp, run.maxHp, c.block)}
    <div class="chips"><span>🂠 Draw ${c.drawPile.length}</span><span>♻️ Discard ${c.discardPile.length}</span><span>🔥 Exhaust ${c.exhaustPile.length}</span></div>`;
  scene.append(hero);

  const foes = el("div", "foes");
  c.enemies.forEach((enemy, i) => {
    const dead = enemy.hp <= 0;
    const node = el("button", "fighter enemy"
      + (dead ? " dead" : "") + (c.target === i && !dead ? " targeted" : ""));
    node.innerHTML = `
      <div class="intent ${enemy.intent?.kind || ""}">${dead ? "💨 Served & gone" : intentText(enemy.intent)}</div>
      <div class="portrait enemy-portrait">${dead ? "💨" : enemy.icon}</div>
      <div class="fighter-name">${esc(enemy.name)}${enemy.boss ? " 👑 BOSS" : ""}</div>
      ${hpBar(Math.max(0, enemy.hp), enemy.maxHp, enemy.block)}
      ${statusChips(enemy)}`;
    node.disabled = dead;
    node.onclick = () => handlers.onTarget(i);
    foes.append(node);
  });
  scene.append(foes);

  const logBox = el("div", "combat-log",
    run.log.slice(-3).map((line) => `<div>${esc(line)}</div>`).join(""));
  scene.append(logBox);

  for (const f of c.floaters) {
    const tag = el("div", `floater ${f.cls}`, esc(f.text));
    tag.style.left = f.side === "player" ? "18%" : `${58 + f.index * 18}%`;
    tag.style.top = "34%";
    scene.append(tag);
  }
  stage.append(scene);
}

export function renderHand(run, handlers) {
  const bar = document.getElementById("handbar");
  bar.innerHTML = "";
  if (run.screen !== "combat") {
    bar.append(el("div", "hand-hint",
      run.screen === "map" ? "Pick a glowing room to continue the night…"
      : run.screen === "title" ? "A deck of kopi, gorengan and one dangerous tab book."
      : ""));
    return;
  }
  const c = run.combat;
  const left = el("div", "pile-info",
    `<div class="energy-orb">⚡<b>${c.energy}</b><span>/${c.maxEnergy}</span></div>
     <div>🂠 Deck ${c.drawPile.length}</div><div>♻️ ${c.discardPile.length}</div>`);
  bar.append(left);
  const hand = el("div", "hand");
  c.hand.forEach((card, i) => {
    const playable = canPlay(run, card);
    hand.append(cardElement(card, {
      key: i + 1, disabled: !playable,
      onClick: () => handlers.onPlay(i),
    }));
  });
  if (!c.hand.length) hand.append(el("div", "empty-hand", "No cards — end the turn."));
  bar.append(hand);
  const end = el("button", "primary end-turn", "End Turn ⏭<span>Space</span>");
  end.onclick = handlers.onEndTurn;
  bar.append(end);
}

function renderReward(run, stage, handlers) {
  const r = run.reward;
  const panel = el("div", "panel-screen");
  panel.innerHTML = `<h2>🎉 Served! +${r.gold} receh</h2>
    <p>${r.elite ? "Elite trouble, elite menu. " : ""}Add one card to your deck — or keep it lean.</p>`;
  const row = el("div", "choice-row");
  r.choices.forEach((card) => {
    row.append(cardElement(card, { big: true, onClick: () => handlers.onReward(card) }));
  });
  panel.append(row);
  const skip = el("button", "ghost-btn", "Skip — keep the deck lean");
  skip.onclick = () => handlers.onReward(null);
  panel.append(skip);
  stage.append(panel);
}

function renderRest(run, stage, handlers) {
  const panel = el("div", "panel-screen");
  panel.innerHTML = `<h2>🛏️ Rest on the bench</h2>
    <p>The stove ticks as it cools. Bu Sari can sleep, or sharpen the menu.</p>`;
  const row = el("div", "choice-row");
  const heal = el("button", "choice-card", "😴<b>Sleep</b><span>Heal 18 HP</span>");
  heal.onclick = () => handlers.onRest("heal");
  const up = el("button", "choice-card", "⭐<b>Upgrade</b><span>Upgrade a random card ★</span>");
  up.onclick = () => handlers.onRest("upgrade");
  const pay = el("button", "choice-card", "📒<b>Settle up</b><span>Remove a Debt Note, heal 6</span>");
  pay.onclick = () => handlers.onRest("debt");
  row.append(heal, up, pay);
  panel.append(row);
  stage.append(panel);
}

function renderShop(run, stage, handlers) {
  const panel = el("div", "panel-screen");
  panel.innerHTML = `<h2>🛒 Toko Kelontong</h2>
    <p>“For you, Bu Sari, special price.” You have 🪙 ${run.gold} receh.</p>`;
  const row = el("div", "choice-row");
  run.shop.items.forEach((item, i) => {
    row.append(cardElement(item.card, {
      big: true, price: item.price, disabled: item.sold || run.gold < item.price,
      onClick: () => handlers.onBuy(i),
    }));
  });
  panel.append(row);
  const services = el("div", "choice-row small");
  const remove = el("button", "choice-card",
    `🧾<b>Burn a Debt Note</b><span>🪙 40 — remove one from your deck</span>`);
  remove.disabled = run.gold < 40 || !run.deck.some((c) => c.id === "utang");
  remove.onclick = handlers.onShopRemoveDebt;
  const leave = el("button", "choice-card", "🚪<b>Leave</b><span>Back to the road</span>");
  leave.onclick = handlers.onLeaveShop;
  services.append(remove, leave);
  panel.append(services);
  stage.append(panel);
}

function renderEvent(run, stage, handlers) {
  const ev = run.event;
  const panel = el("div", "panel-screen event-screen");
  panel.innerHTML = `<div class="event-icon">${ev.icon}</div><h2>${esc(ev.title)}</h2><p>${esc(ev.text)}</p>`;
  const row = el("div", "choice-row");
  ev.choices.forEach((choice, i) => {
    const btn = el("button", "choice-card",
      `<b>${esc(choice.label)}</b><span>${esc(choice.detail)}</span>`);
    btn.onclick = () => handlers.onEvent(i);
    row.append(btn);
  });
  panel.append(row);
  stage.append(panel);
}

function renderEnding(run, stage, handlers) {
  const won = run.screen === "victory";
  const debts = run.deck.filter((c) => c.id === "utang").length;
  const panel = el("div", "panel-screen ending");
  panel.innerHTML = won
    ? `<div class="event-icon">🏮</div><h2>The warung stays open!</h2>
       <p>The Raja Utang pays his own tab, bows to the sambal, and leaves.
       Bu Sari hangs the lantern for one more dawn.</p>`
    : `<div class="event-icon">🌧️</div><h2>The shutters close…</h2>
       <p>On ${NIGHT_NAMES[Math.min(5, run.night - 1)] || "the last night"}, the tab finally
       outweighed the stove. But warungs, like roguelikes, reopen.</p>`;
  panel.append(el("div", "score-box", `
    <span>🏆 Score <b>${scoreRun(run)}</b></span>
    <span>⚔️ Served ${run.kills}</span><span>🂠 Deck ${run.deck.length}</span>
    <span>📒 Debt Notes ${debts}</span><span>🃏 Cards played ${run.cardsPlayed}</span>
    <span>❤️ HP ${run.hp}</span><span>🪙 ${run.gold}</span>`));
  const again = el("button", "primary big-btn", "↻ New run, new night (Enter)");
  again.onclick = handlers.onRestart;
  panel.append(again);
  stage.append(panel);
}

export function renderOverlay(run, handlers) {
  const overlay = document.getElementById("overlay");
  overlay.innerHTML = "";
  if (!handlers.overlay) return;
  const box = el("div", "overlay-box");
  if (handlers.overlay === "deck") {
    box.innerHTML = `<h2>🂠 Your deck (${run.deck.length})</h2>
      <p>Every Debt Note here will follow you into every fight.</p>`;
    const grid = el("div", "deck-grid");
    [...run.deck]
      .sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name))
      .forEach((card) => grid.append(cardElement(card, {})));
    box.append(grid);
  } else if (handlers.overlay === "help") {
    box.innerHTML = `<h2>？ How to keep the warung</h2>
      <ul class="help-list">
        <li><b>Goal:</b> survive five nights of rooms and defeat the Raja Utang 👑.</li>
        <li><b>Energy:</b> 3 ⚡ a turn. Click a card (or press 1–5) to play it at the targeted enemy.</li>
        <li><b>Intents:</b> the bubble over each enemy shows exactly what it will do. Block the big hits.</li>
        <li><b>Combo:</b> alternate Skill → Attack for +3 damage, Attack → Skill for +3 Block.</li>
        <li><b>Pedas 🌶️</b> burns each turn · <b>Rentan 💥</b> takes +50% · <b>Ngantuk 😴</b> attacks weaker.</li>
        <li><b>Debt Notes 📒</b> clog your hand and sting for 2 HP if held. Bayar Lunas, rest stops and shops remove them.</li>
        <li><b>Catatan Utang</b> hits for 13 for free — and adds a Debt Note. Power now, pain later.</li>
        <li>Keys: 1–5 play · ←/→ target · Space end turn · D deck · M map · H help · Esc close.</li>
      </ul>`;
  }
  const close = el("button", "primary", "Close (Esc)");
  close.onclick = handlers.onCloseOverlay;
  box.append(close);
  overlay.append(box);
  overlay.onclick = (e) => { if (e.target === overlay) handlers.onCloseOverlay(); };
}
