// The 60-card archipelago deck: 5 suits, values 1-12, a wind cost on every
// card. Seeded shuffling keeps Daily Seed and the screenshot hooks honest.
import { SUITS } from './suits.js';

export const VALUES_PER_SUIT = 12;
export const HAND_SIZE = 8;

// Small deterministic PRNG (mulberry32) so a seed always deals the same duel.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function nextRandom() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedFromText(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Wind cost: the pips printed under the value. High cards are precious.
export function windCost(value) {
  return Math.ceil(value / 3); // 1-3 -> 1, 4-6 -> 2, 7-9 -> 3, 10-12 -> 4
}

export function buildDeck() {
  const cards = [];
  for (const suit of SUITS) {
    for (let value = 1; value <= VALUES_PER_SUIT; value++) {
      cards.push({
        id: suit.id + '-' + value,
        suit: suit.id,
        value,
        cost: windCost(value),
        face: value >= 10 ? ['Jack of Tides', 'Queen of Harbours', 'King of Monsoons'][value - 10] : '',
      });
    }
  }
  return cards;
}

export function shuffleDeck(cards, rng) {
  const deck = cards.slice();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Deal 8 and 8, alternating like a harbour dealer who trusts nobody.
export function dealHands(deck) {
  const player = [];
  const captain = [];
  for (let i = 0; i < HAND_SIZE; i++) {
    player.push(deck.pop());
    captain.push(deck.pop());
  }
  return { player, captain, stock: deck };
}

export function sortHand(hand) {
  const order = {};
  SUITS.forEach((s, i) => { order[s.id] = i; });
  return hand.slice().sort((a, b) => order[a.suit] - order[b.suit] || a.value - b.value);
}

export function cardLabel(card) {
  const suit = SUITS.find((s) => s.id === card.suit);
  return card.value + ' of ' + (suit ? suit.name : card.suit);
}
