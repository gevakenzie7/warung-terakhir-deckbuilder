// Card catalogue for Warung Terakhir: every menu item Bu Sari can serve,
// what it costs, and the little combos that make a hand sing.
export const CARD_TYPES = {
  attack: { label: "Attack", color: "#e4572e" },
  skill: { label: "Skill", color: "#2a9d8f" },
  power: { label: "Power", color: "#7b5ea7" },
  curse: { label: "Debt", color: "#555b6e" },
};

// fx keys understood by the combat engine:
// dmg, hits, block, draw, energy, heal, pedas (burn/turn), rentan (vulnerable),
// ngantuk (weak), semangat (strength), all (hit every enemy), exhaust,
// addDebt, removeDebt, gold, retainBlock, doubleNext
export const CARDS = {
  kopi: {
    name: "Kopi Tubruk", icon: "☕", type: "attack", cost: 1, rarity: "starter",
    text: "Deal 7 damage.", fx: { dmg: 7 }, up: { dmg: 10 },
    flavor: "Thick enough to stand a spoon in.",
  },
  gorengan: {
    name: "Gorengan", icon: "🍤", type: "skill", cost: 1, rarity: "starter",
    text: "Gain 6 Block.", fx: { block: 6 }, up: { block: 9 },
    flavor: "Still crackling from the wok.",
  },
  esteh: {
    name: "Es Teh Manis", icon: "🧊", type: "skill", cost: 0, rarity: "common",
    text: "Draw 1 card. Gain 2 Block.", fx: { draw: 1, block: 2 },
    up: { draw: 2, block: 2 }, flavor: "Sweet, cold, instant courage.",
  },
  sambal: {
    name: "Sambal Bawang", icon: "🌶️", type: "attack", cost: 1, rarity: "common",
    text: "Deal 4 damage. Apply 3 Pedas (burns each turn).",
    fx: { dmg: 4, pedas: 3 }, up: { dmg: 6, pedas: 4 },
    flavor: "One spoon. Regret arrives on schedule.",
  },
  mie: {
    name: "Mie Instan Telur", icon: "🍜", type: "skill", cost: 1, rarity: "common",
    text: "Heal 5. Draw 1 card.", fx: { heal: 5, draw: 1 },
    up: { heal: 8, draw: 1 }, flavor: "Midnight medicine, egg on top.",
  },
  kerupuk: {
    name: "Kerupuk Kaleng", icon: "🍘", type: "skill", cost: 1, rarity: "common",
    text: "Gain 9 Block. Next turn, keep your Block.",
    fx: { block: 9, retainBlock: 1 }, up: { block: 13, retainBlock: 1 },
    flavor: "The tin rattles. The warung stands.",
  },
  sate: {
    name: "Sate Tusuk", icon: "🍢", type: "attack", cost: 1, rarity: "common",
    text: "Deal 3 damage 3 times.", fx: { dmg: 3, hits: 3 },
    up: { dmg: 4, hits: 3 }, flavor: "Char, peanut, repeat.",
  },
  rendang: {
    name: "Rendang Sapi", icon: "🍖", type: "attack", cost: 2, rarity: "uncommon",
    text: "Deal 16 damage.", fx: { dmg: 16 }, up: { dmg: 22 },
    flavor: "Cooked since yesterday. Worth it.",
  },
  nasi: {
    name: "Nasi Bungkus", icon: "🍙", type: "skill", cost: 1, rarity: "common",
    text: "Gain 5 Block. Heal 3.", fx: { block: 5, heal: 3 },
    up: { block: 8, heal: 5 }, flavor: "Banana leaf, warm rice, calm.",
  },
  jahe: {
    name: "Wedang Jahe", icon: "🫚", type: "power", cost: 1, rarity: "uncommon",
    text: "Gain 2 Semangat (attacks deal +2).", fx: { semangat: 2 },
    up: { semangat: 3 }, flavor: "Ginger fire in the chest.",
  },
  bon: {
    name: "Catatan Utang", icon: "📒", type: "attack", cost: 0, rarity: "uncommon",
    text: "Deal 13 damage. Add a Debt Note to your discard pile.",
    fx: { dmg: 13, addDebt: 1 }, up: { dmg: 18, addDebt: 1 },
    flavor: "“Put it on my tab.” The tab remembers.",
  },
  lunas: {
    name: "Bayar Lunas", icon: "💸", type: "skill", cost: 1, rarity: "uncommon",
    text: "Remove a Debt Note from your deck. Heal 6. Gain 4 Block.",
    fx: { removeDebt: 1, heal: 6, block: 4 },
    up: { removeDebt: 1, heal: 10, block: 6 },
    flavor: "Crossed out in red ink. Freedom.",
  },
  bakso: {
    name: "Bakso Beranak", icon: "🍲", type: "attack", cost: 2, rarity: "uncommon",
    text: "Deal 9 damage to ALL enemies. Apply 1 Rentan (takes +50%).",
    fx: { dmg: 9, all: 1, rentan: 1 }, up: { dmg: 13, all: 1, rentan: 2 },
    flavor: "One meatball, many children, no mercy.",
  },
  jamu: {
    name: "Jamu Pahitan", icon: "🌿", type: "skill", cost: 1, rarity: "common",
    text: "Apply 2 Ngantuk (enemy attacks 25% weaker). Draw 1.",
    fx: { ngantuk: 2, draw: 1 }, up: { ngantuk: 3, draw: 1 },
    flavor: "Bitter first. Sleepy later.",
  },
  pisang: {
    name: "Pisang Goreng Keju", icon: "🍌", type: "skill", cost: 1, rarity: "common",
    text: "Gain 7 Block. Gain 6 Receh (gold).",
    fx: { block: 7, gold: 6 }, up: { block: 10, gold: 10 },
    flavor: "Cheese on banana. Sales soar.",
  },
  dobel: {
    name: "Kopi Dobel Shot", icon: "⚡", type: "skill", cost: 0, rarity: "rare",
    text: "Gain 2 Energy. Exhaust.", fx: { energy: 2, exhaust: 1 },
    up: { energy: 3, exhaust: 1 }, flavor: "Hands shaking. Heart drumming.",
  },
  tumpeng: {
    name: "Nasi Tumpeng", icon: "🎉", type: "power", cost: 2, rarity: "rare",
    text: "Heal 10. Gain 10 Block. Draw 2 cards.",
    fx: { heal: 10, block: 10, draw: 2 },
    up: { heal: 14, block: 14, draw: 2 },
    flavor: "A cone of rice for a small victory.",
  },
  arang: {
    name: "Arang Membara", icon: "🔥", type: "attack", cost: 1, rarity: "uncommon",
    text: "Deal 5 damage. Apply 5 Pedas.", fx: { dmg: 5, pedas: 5 },
    up: { dmg: 7, pedas: 7 }, flavor: "The stove never truly sleeps.",
  },
  kipas: {
    name: "Kipas Sate", icon: "🪭", type: "skill", cost: 0, rarity: "common",
    text: "Gain 3 Block. If you attacked this turn, draw 1.",
    fx: { block: 3, drawIfAttacked: 1 }, up: { block: 5, drawIfAttacked: 1 },
    flavor: "Fan the coals, fan the plan.",
  },
  utang: {
    name: "Debt Note", icon: "🧾", type: "curse", cost: 1, rarity: "curse",
    text: "Unplayable weight. At end of turn in hand, lose 2 HP. Exhaust when paid with Bayar Lunas.",
    fx: {}, up: {}, flavor: "Rp47.000. Due since Tuesday.",
  },
};

export const REWARD_POOL = [
  "esteh", "sambal", "mie", "kerupuk", "sate", "nasi", "jamu", "pisang",
  "kipas", "rendang", "jahe", "bon", "lunas", "bakso", "arang",
  "dobel", "tumpeng",
];

export function starterDeck() {
  return [
    "kopi", "kopi", "kopi", "kopi", "kopi",
    "gorengan", "gorengan", "gorengan", "gorengan",
    "esteh", "sambal",
  ].map((id) => makeCard(id));
}

let uid = 1;
export function makeCard(id, upgraded = false) {
  return { uid: uid++, id, upgraded };
}

export function cardDef(card) {
  return CARDS[card.id];
}

export function cardFx(card) {
  const def = CARDS[card.id];
  return card.upgraded ? { ...def.fx, ...def.up } : def.fx;
}

export function upgradedSummary(card) {
  if (!card.upgraded) return "";
  const fx = cardFx(card);
  const parts = [];
  if (fx.dmg) parts.push(`${fx.dmg} damage${fx.hits ? ` ×${fx.hits}` : ""}${fx.all ? " to all" : ""}`);
  if (fx.block) parts.push(`${fx.block} Block`);
  if (fx.heal) parts.push(`heal ${fx.heal}`);
  if (fx.draw) parts.push(`draw ${fx.draw}`);
  if (fx.pedas) parts.push(`${fx.pedas} Pedas`);
  if (fx.energy) parts.push(`+${fx.energy} Energy`);
  if (fx.semangat) parts.push(`+${fx.semangat} Semangat`);
  return parts.length ? `★ Now: ${parts.join(", ")}.` : "";
}

export function cardName(card) {
  return CARDS[card.id].name + (card.upgraded ? "+" : "");
}

// The warung combo: alternating hot drinks and fried snacks builds rhythm.
// Returns a bonus description when the last two played types alternate.
export function comboBonus(lastType, thisType) {
  if (!lastType || lastType === thisType) return null;
  if (thisType === "attack" && lastType === "skill") return { dmg: 3, label: "Combo +3 damage" };
  if (thisType === "skill" && lastType === "attack") return { block: 3, label: "Combo +3 Block" };
  return null;
}
