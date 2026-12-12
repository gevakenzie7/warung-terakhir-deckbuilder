// Strange nights between the fights: small choices with real teeth.
import { makeCard } from "./cards.js";
import { log } from "./engine.js";
import { pick } from "./map.js";

export const EVENTS = [
  {
    icon: "🐈", title: "Kucing Warung",
    text: "The warung cat, Belang, drags in a wallet stuffed with receh — then looks at your sambal like it owes her money.",
    choices: [
      { label: "Take the receh", detail: "+35 gold. Belang judges you silently.",
        apply(run) { run.gold += 35; return "+35 receh. Belang keeps the wallet."; } },
      { label: "Feed Belang instead", detail: "Heal 10. She purrs like a small motorcycle.",
        apply(run) { run.hp = Math.min(run.maxHp, run.hp + 10); return "Healed 10. Belang approves."; } },
    ],
  },
  {
    icon: "🌧️", title: "Hujan Deras",
    text: "Rain hammers the zinc roof. A soaked student begs for shelter and offers to wash dishes — or pay double.",
    choices: [
      { label: "Shelter + dishes", detail: "Heal 8 and upgrade a random card.",
        apply(run) {
          run.hp = Math.min(run.maxHp, run.hp + 8);
          const plain = run.deck.filter((c) => !c.upgraded && c.id !== "utang");
          if (plain.length) pick(run.rng, plain).upgraded = true;
          return "Warm, dry, and one card upgraded ★.";
        } },
      { label: "Double price", detail: "+30 gold, lose 4 HP to guilt (and rain).",
        apply(run) { run.gold += 30; run.hp = Math.max(1, run.hp - 4); return "+30 receh. The guilt is damp."; } },
    ],
  },
  {
    icon: "📒", title: "Buku Tab Lama",
    text: "Behind the rice cooker: the old tab book. One page could vanish into the stove. So could a good card, if you're careless.",
    choices: [
      { label: "Burn a page", detail: "Remove a Debt Note (or gain 20 gold if none).",
        apply(run) {
          const i = run.deck.findIndex((c) => c.id === "utang");
          if (i >= 0) { run.deck.splice(i, 1); return "One Debt Note turns to ash."; }
          run.gold += 20; return "No debt to burn. Found 20 receh in the pages.";
        } },
      { label: "Read every name", detail: "Add Catatan Utang to your deck. Knowledge is power.",
        apply(run) { run.deck.push(makeCard("bon")); return "Catatan Utang added. Use it wisely."; } },
    ],
  },
  {
    icon: "🎤", title: "Pengamen Tengah Malam",
    text: "A street singer performs the saddest dangdut ballad ever written about instant noodles. The whole kampung weeps into its kopi.",
    choices: [
      { label: "Tip the singer", detail: "Pay 20 gold, heal 12, gain a Wedang Jahe.",
        apply(run) {
          if (run.gold < 20) return "Not enough receh. He sings anyway, softer.";
          run.gold -= 20;
          run.hp = Math.min(run.maxHp, run.hp + 12);
          run.deck.push(makeCard("jahe"));
          return "Healed 12. Wedang Jahe added to your deck.";
        } },
      { label: "Request an encore", detail: "Lose 5 HP. Gain Nasi Tumpeng.",
        apply(run) {
          run.hp = Math.max(1, run.hp - 5);
          run.deck.push(makeCard("tumpeng"));
          return "Worth every tear. Nasi Tumpeng added.";
        } },
    ],
  },
];

export function rollEvent(run) {
  return pick(run.rng, EVENTS);
}

export function applyEventChoice(run, index) {
  const choice = run.event.choices[index];
  const result = choice.apply(run);
  log(run, result);
  return result;
}
