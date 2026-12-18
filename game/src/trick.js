// Trick rules: follow suit, the contract suit is trump and changes every
// trick, four combo lanes plus the Counter-Tide tell bonus.
import { charmBonus } from './charms.js';

export const COMBOS = [
  { id: 'twin',    name: 'Twin Currents', points: 6,  text: 'Win with a card matching the led value.' },
  { id: 'sailcut', name: 'Sail Cut',      points: 5,  text: 'Cut a non-trump lead with trump.' },
  { id: 'needle',  name: 'Needle Thread', points: 7,  text: 'Win by exactly one value.' },
  { id: 'harbour', name: 'Harbour Set',   points: 9,  text: 'Win your third trick in one suit.' },
  { id: 'counter', name: 'Counter-Tide',  points: 5,  text: 'Read the tell and counter the intent.' },
];

export function comboById(id) {
  return COMBOS.find((c) => c.id === id);
}

// Cards a follower may legally play: follow the led suit if you hold it.
export function legalCards(hand, ledCard) {
  if (!ledCard) return hand.slice();
  const following = hand.filter((c) => c.suit === ledCard.suit);
  return following.length ? following : hand.slice();
}

export function isLegal(hand, card, ledCard) {
  return legalCards(hand, ledCard).some((c) => c.id === card.id);
}

// Effective value, including Captain Daeng's Pinisi Pride.
export function effectiveValue(card, owner, captain) {
  let v = card.value;
  if (owner === 'captain' && captain && captain.id === 'makassar' && card.suit === 'layar') v += 1;
  return v;
}

// Who wins a two-card trick? Trump beats the led suit, the led suit beats
// everything else, higher value wins inside a suit.
export function trickWinner(lead, follow, trumpSuit, captain) {
  const leadV = effectiveValue(lead.card, lead.owner, captain);
  const followV = effectiveValue(follow.card, follow.owner, captain);
  const leadTrump = lead.card.suit === trumpSuit;
  const followTrump = follow.card.suit === trumpSuit;
  if (followTrump && !leadTrump) return follow.owner;
  if (leadTrump && !followTrump) return lead.owner;
  if (follow.card.suit === lead.card.suit) return followV > leadV ? follow.owner : lead.owner;
  return lead.owner;
}

// Did the player counter the captain's declared intent?
export function countersIntent(intent, playerCard, captainCard, winner, trumpSuit) {
  if (winner !== 'player' || !intent) return false;
  if (intent.id === 'trump') return playerCard.suit === trumpSuit || captainCard.suit === trumpSuit;
  if (intent.id === 'chase') return playerCard.value >= captainCard.value - 1;
  if (intent.id === 'save') return playerCard.value <= 6; // won cheap while they hoarded
  return false;
}

// Score one resolved trick. Returns points, life damage and combo ids so
// the HUD banner, the hint engine and the autotest all read the same truth.
export function scoreTrick(lead, follow, trumpSuit, ctx) {
  const winner = trickWinner(lead, follow, trumpSuit, ctx.captain);
  const winCard = winner === lead.owner ? lead.card : follow.card;
  const loseCard = winner === lead.owner ? follow.card : lead.card;
  const combos = [];
  if (winCard.value === loseCard.value) combos.push('twin');
  if (winCard.suit === trumpSuit && loseCard.suit !== trumpSuit && lead.card.suit !== trumpSuit) combos.push('sailcut');
  const margin = Math.abs(effectiveValue(winCard, winner, ctx.captain) - effectiveValue(loseCard, winner === 'player' ? 'captain' : 'player', ctx.captain));
  const needleBlocked = ctx.captain && ctx.captain.id === 'manado' && winner === 'player' && loseCard.suit === 'gunung' && loseCard.suit === trumpSuit;
  if (margin === 1 && winCard.suit === loseCard.suit && !needleBlocked) combos.push('needle');
  const suitWins = (ctx.suitWins[winner][winCard.suit] || 0) + 1;
  if (suitWins % 3 === 0) combos.push('harbour');

  const playerCard = lead.owner === 'player' ? lead.card : follow.card;
  const captainCard = lead.owner === 'captain' ? lead.card : follow.card;
  if (countersIntent(ctx.intent, playerCard, captainCard, winner, trumpSuit)) combos.push('counter');

  let points = winCard.value + Math.ceil(loseCard.value / 2);
  for (const id of combos) {
    let p = comboById(id).points;
    if (id === 'twin' && winner === 'captain' && ctx.captain.id === 'banjarmasin') p += 4;
    if (id === 'needle' && winner === 'captain' && ctx.captain.id === 'kupang') p *= 2;
    if (id === 'counter' && ctx.captain.id === 'jayapura') p = Math.ceil(p / 2);
    points += p;
  }
  if (winner === 'player') points += charmBonus(ctx.charms, winCard, combos);
  if (winner === 'captain' && ctx.captain.id === 'banda' && winCard.suit === 'gong') points += 3;

  let damage = Math.max(1, Math.round(points / 6));
  if (winner === 'captain' && ctx.captain.id === 'surabaya' && margin >= 6) damage += 2;
  return { winner, winCard, loseCard, combos, points, damage, margin };
}

export function comboBannerText(combos) {
  return combos.map((id) => comboById(id).name.toUpperCase() + ' +' + comboById(id).points).join('  •  ');
}
