// The road through five nights: a branching map of rooms that ends,
// one way or another, at the Raja Utang's golden chair.
export function makeRng(seed) {
  let s = (seed >>> 0) || 123456789;
  return function rng() {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

export const ROOM_KINDS = {
  start: { icon: "🏮", label: "Warung Bu Sari" },
  battle: { icon: "⚔️", label: "Hungry Customer" },
  elite: { icon: "💀", label: "Elite Trouble" },
  rest: { icon: "🛏️", label: "Rest on the Bench" },
  shop: { icon: "🛒", label: "Toko Kelontong" },
  event: { icon: "❓", label: "Strange Night" },
  boss: { icon: "👑", label: "Raja Utang" },
};

// Layers 0..6. Layer 0 is home, layer 6 is the boss. Each middle layer
// offers two or three rooms; edges only run forward to a neighbouring row,
// so the road ahead is always readable at a glance.
export function generateMap(rng) {
  const layers = [];
  layers.push([{ id: "0-0", layer: 0, row: 1, kind: "start", done: true, next: [] }]);
  const plans = [
    ["battle", "battle", "event"],
    ["battle", "rest", "shop"],
    ["elite", "battle", "event"],
    ["shop", "battle", "rest"],
    ["elite", "rest", "battle"],
  ];
  plans.forEach((kinds, i) => {
    const shuffled = shuffle(rng, kinds);
    layers.push(shuffled.map((kind, row) => ({
      id: `${i + 1}-${row}`, layer: i + 1, row, kind, done: false, next: [],
    })));
  });
  layers.push([{ id: "6-1", layer: 6, row: 1, kind: "boss", done: false, next: [] }]);
  for (let l = 0; l < layers.length - 1; l++) {
    for (const node of layers[l]) {
      for (const target of layers[l + 1]) {
        if (Math.abs(target.row - node.row) <= 1) node.next.push(target.id);
      }
      if (!node.next.length) node.next.push(layers[l + 1][0].id);
    }
  }
  return layers;
}

export function findNode(layers, id) {
  for (const layer of layers) {
    const hit = layer.find((n) => n.id === id);
    if (hit) return hit;
  }
  return null;
}

export const NIGHT_NAMES = [
  "Malam Pertama", "Malam Kedua", "Malam Ketiga",
  "Malam Keempat", "Malam Kelima", "Malam Terakhir",
];
