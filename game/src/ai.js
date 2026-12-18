// Tell-Tide Reading, the signature mechanic: two of the captain's cards
// always lie face up as tells, and an intent icon declares what the
// captain means to do. Read it, counter it, collect Counter-Tide +5.
import { legalCards, trickWinner } from './trick.js';

export const INTENTS = [
  { id: 'trump', label: 'TRUMP',     icon: '⚑', text: 'Means to cut with the contract suit.' },
  { id: 'save',  label: 'SAVE HIGH', icon: '◆', text: 'Hoarding high cards for later.' },
  { id: 'chase', label: 'CHASE',     icon: '➤', text: 'Chasing this trick at any price.' },
];

// Pick the face-up tell cards: the captain's strongest trump and strongest
// off-suit card, so the tell is information you can actually plan around.
export function readTell(captainHand, trumpSuit, tellCount) {
  const sorted = captainHand.slice().sort((a, b) => b.value - a.value);
  const tells = [];
  const trumpTell = sorted.find((c) => c.suit === trumpSuit);
  if (trumpTell) tells.push(trumpTell);
  for (const card of sorted) {
    if (tells.length >= tellCount) break;
    if (!tells.includes(card)) tells.push(card);
  }
  return tells.slice(0, tellCount);
}

export function declareIntent(captain, captainHand, trumpSuit, rng) {
  const trumps = captainHand.filter((c) => c.suit === trumpSuit);
  const highs = captainHand.filter((c) => c.value >= 10);
  const roll = rng();
  if (trumps.length && roll < captain.trumpLove) return INTENTS[0];
  if (highs.length >= 2 && roll < captain.trumpLove + captain.hoard * 0.6) return INTENTS[1];
  if (roll < captain.trumpLove + captain.aggression * 0.5) return INTENTS[2];
  return trumps.length ? INTENTS[0] : INTENTS[1];
}

// Choose the captain's card. Personality weights the choice; the declared
// intent biases it so the tell stays honest enough to counter.
export function chooseCaptainCard(state, ledCard) {
  const captain = state.captain;
  const legal = legalCards(state.captainHand, ledCard);
  const rng = state.rng;
  const scored = legal.map((card) => {
    let score = rng() * 2;
    const isTrump = card.suit === state.trumpSuit;
    if (ledCard) {
      const wouldWin = trickWinner(
        { owner: 'player', card: ledCard },
        { owner: 'captain', card },
        state.trumpSuit, captain) === 'captain';
      if (wouldWin) score += 4 + captain.aggression * 5 - card.value * captain.hoard * 0.35;
      else score += (13 - card.value) * 0.45; // dumping low is fine
      if (isTrump && ledCard.suit !== state.trumpSuit) score += captain.trumpLove * 4;
      if (card.value === ledCard.value) score += 2.5; // Twin Currents bait
      if (Math.abs(card.value - ledCard.value) === 1 && card.suit === ledCard.suit) score += 2;
    } else {
      score += card.value * captain.aggression * 0.55;
      if (card.suit === captain.favSuit) score += 2;
      if (isTrump) score += captain.trumpLove * 3 - 1;
      if (card.value >= 11) score -= captain.hoard * 4;
    }
    if (state.intent && state.intent.id === 'save' && card.value >= 10) score -= 6;
    if (state.intent && state.intent.id === 'trump' && isTrump) score += 4;
    if (state.intent && state.intent.id === 'chase') score += card.value * 0.3;
    return { card, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0].card;
}

// A hint with a reason, never a bare arrow: the best legal card and why.
export function hintForPlayer(state, ledCard) {
  const legal = legalCards(state.playerHand, ledCard);
  let best = legal[0];
  let bestScore = -Infinity;
  let reason = 'A safe card to sail with.';
  for (const card of legal) {
    let score = 0;
    let why = 'A safe card to sail with.';
    if (ledCard) {
      const wins = trickWinner(
        { owner: 'captain', card: ledCard },
        { owner: 'player', card },
        state.trumpSuit, state.captain) === 'player';
      if (wins && card.value === ledCard.value) { score = 90; why = 'Twin Currents: matching value pays +6.'; }
      else if (wins && Math.abs(card.value - ledCard.value) === 1) { score = 85; why = 'Needle Thread: win by one for +7.'; }
      else if (wins && card.suit === state.trumpSuit && ledCard.suit !== state.trumpSuit) { score = 80; why = 'Sail Cut: trump cuts the lead for +5.'; }
      else if (wins) { score = 60 - card.value; why = 'Wins the trick; cheapest winner keeps your highs.'; }
      else { score = 30 - card.value; why = 'Cannot win: shed your lowest card and save trump.'; }
      if (state.intent && state.intent.id === 'trump' && card.suit === state.trumpSuit && wins) {
        score += 12; why = 'Counter-Tide: out-trump the declared TRUMP intent for +5.';
      }
    } else {
      const tellMax = Math.max(0, ...state.tells.map((c) => c.value));
      if (card.suit === state.trumpSuit && card.value > tellMax) { score = 70; why = 'Your trump beats every tell card face up.'; }
      else if (card.value >= 10 && card.suit !== state.trumpSuit) { score = 55; why = 'Lead a high card and force out their trump.'; }
      else if (card.value <= 4) { score = 45; why = 'A low lead probes the tell without risk.'; }
      else { score = 40 + card.value; why = 'Solid lead while the contract favours you.'; }
    }
    if (score > bestScore) { bestScore = score; best = card; reason = why; }
  }
  return { card: best, reason };
}
