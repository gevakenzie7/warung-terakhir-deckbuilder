// The night customers of the last warung. Each one telegraphs its intent,
// so every turn is a small argument you can win with the right hand.
export const ENEMIES = {
  begadang: {
    name: "Anak Begadang", icon: "🦉", hp: 34, tier: 1,
    quote: "“One more coffee. I have a deadline and no mercy.”",
    moves: [
      { kind: "attack", value: 7, label: "Begadang Jab" },
      { kind: "attack", value: 5, hits: 2, label: "Double Espresso" },
      { kind: "buff", value: 2, label: "Caffeine Rush (+2 Str)" },
    ],
  },
  preman: {
    name: "Preman Pasar", icon: "🦍", hp: 48, tier: 1,
    quote: "“Nice warung. Shame if the chairs… fell over.”",
    moves: [
      { kind: "attack", value: 10, label: "Table Slam" },
      { kind: "defend", value: 9, label: "Flex & Guard" },
      { kind: "attack", value: 13, label: "Protection Fee" },
    ],
  },
  ojol: {
    name: "Ojol Lapar", icon: "🛵", hp: 40, tier: 1,
    quote: "“Order number 47. I ate the first 46.”",
    moves: [
      { kind: "attack", value: 6, hits: 2, label: "Rush Hour" },
      { kind: "steal", value: 8, label: "Grab the Receh" },
      { kind: "attack", value: 9, label: "Last Delivery" },
    ],
  },
  satpam: {
    name: "Satpam Galak", icon: "👮", hp: 56, tier: 2,
    quote: "“Portal closes at ten. Your excuses close now.”",
    moves: [
      { kind: "defend", value: 12, label: "Portal Shield" },
      { kind: "attack", value: 11, label: "Whistle Blast" },
      { kind: "debuff", value: 1, label: "Curfew (−1 Energy next turn)" },
      { kind: "attack", value: 8, hits: 2, label: "Night Patrol" },
    ],
  },
  rentenir: {
    name: "Rentenir Senyum", icon: "🦊", hp: 52, tier: 2,
    quote: "“Borrow today, smile tomorrow, pay forever.”",
    moves: [
      { kind: "debt", value: 1, label: "Sign Here (add Debt Note)" },
      { kind: "attack", value: 12, label: "Interest Due" },
      { kind: "buff", value: 3, label: "Compound Interest (+3 Str)" },
    ],
  },
  tuyul: {
    name: "Tuyul Receh", icon: "👻", hp: 30, tier: 2,
    quote: "It only steals coins. And confidence.",
    moves: [
      { kind: "steal", value: 14, label: "Coin Snatch" },
      { kind: "attack", value: 8, label: "Cold Fingers" },
      { kind: "defend", value: 10, label: "Vanish" },
    ],
  },
  raja: {
    name: "Raja Utang", icon: "👑", hp: 118, tier: 3, boss: true,
    quote: "“Bu Sari. Every tab in this kampung ends with me.”",
    moves: [
      { kind: "attack", value: 14, label: "Collect the Tab" },
      { kind: "debt", value: 1, label: "New Ledger (add Debt Note)" },
      { kind: "attack", value: 8, hits: 3, label: "Three Knocks" },
      { kind: "defend", value: 16, label: "Golden Chair" },
      { kind: "buff", value: 2, label: "The Ledger Grows (+2 Str)" },
    ],
  },
};

export const ENCOUNTERS = {
  1: [["begadang"], ["preman"], ["ojol"], ["begadang", "ojol"]],
  2: [["satpam"], ["rentenir"], ["tuyul", "begadang"], ["preman", "ojol"]],
  elite: [["satpam", "rentenir"], ["preman", "tuyul"], ["rentenir", "ojol"]],
  boss: [["raja"]],
};

export function intentText(move) {
  if (!move) return "…";
  const hits = move.hits ? ` ×${move.hits}` : "";
  switch (move.kind) {
    case "attack": return `⚔️ ${move.value}${hits} — ${move.label}`;
    case "defend": return `🛡️ ${move.value} — ${move.label}`;
    case "buff": return `💪 — ${move.label}`;
    case "debuff": return `🌙 — ${move.label}`;
    case "steal": return `🪙 steal ${move.value} — ${move.label}`;
    case "debt": return `📒 — ${move.label}`;
    default: return move.label;
  }
}
