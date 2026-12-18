// Match state and flow: modes, dealing, playing a trick, drafting Wind
// Cards between tricks, and the localStorage save that remembers harbours,
// stars, charms and your best score between visits.
import { buildDeck, shuffleDeck, dealHands, sortHand, makeRng, seedFromText } from './deck.js';
import { SUITS } from './suits.js';
import { CAPTAINS, captainByIndex } from './captains.js';
import { CHARMS, hasCharm } from './charms.js';
import { scoreTrick, legalCards } from './trick.js';
import { readTell, declareIntent, chooseCaptainCard } from './ai.js';

export const MODES = [
  { id: 'voyage', name: 'Voyage', text: 'All 9 harbours in order.' },
  { id: 'quick',  name: 'Quick Duel', text: 'One duel, first to sink the other.' },
  { id: 'expert', name: 'Expert', text: 'Only 1 tell card. Read harder.' },
  { id: 'daily',  name: 'Daily Seed', text: 'Same sea for everyone today.' },
];

const SAVE_KEY = 'layar-pinisi-save-v1';

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) { /* private mode: sail without a logbook */ }
  return { unlocked: 1, stars: {}, charms: [], bestScore: 0, mode: 'voyage', wins: 0 };
}

export function storeSave(save) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (err) { /* ignore */ }
}

export function dailySeed() {
  const d = new Date();
  return seedFromText('layar-' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate());
}

export function newMatch(modeId, captainIndex, seed, save) {
  const rng = makeRng(seed);
  const captain = captainByIndex(captainIndex);
  const deck = shuffleDeck(buildDeck(), rng);
  const dealt = dealHands(deck);
  const ownedCharms = pickStartingCharms(rng, save);
  const state = {
    screen: 'table',
    mode: modeId,
    seed,
    rng,
    captain,
    captainIndex,
    playerHand: sortHand(dealt.player),
    captainHand: dealt.captain,
    stock: dealt.stock,
    trumpSuit: SUITS[Math.floor(rng() * SUITS.length)].id,
    leader: captain.id === 'jayapura' ? 'captain' : (rng() < 0.5 ? 'player' : 'captain'),
    trick: { lead: null, follow: null },
    trickNumber: 1,
    playerScore: 0,
    captainScore: 0,
    playerLife: 30 + (hasCharm(ownedCharms, 'life-ch') ? 6 : 0),
    captainLife: captain.life,
    charms: ownedCharms,
    suitWins: { player: {}, captain: {} },
    stats: { tricksWon: 0, tricksLost: 0, combos: 0, counters: 0, bestTrick: 0 },
    tells: [],
    intent: null,
    banner: '',
    bannerUntil: 0,
    message: captain.line,
    hint: null,
    selected: 0,
    paused: false,
    draftChoices: [],
    pendingCharm: null,
    anim: { dealAt: performance.now(), playAt: 0, shake: 0 },
    particles: [],
    firstCaptainLoss: true,
    awaiting: 'player',
    lastResult: null,
  };
  refreshTell(state);
  return state;
}

function pickStartingCharms(rng, save) {
  const pool = CHARMS.map((c) => c.id);
  const owned = [];
  const saved = (save && save.charms) || [];
  for (const id of saved) if (owned.length < 3 && pool.includes(id)) owned.push(id);
  while (owned.length < 3) {
    const id = pool[Math.floor(rng() * pool.length)];
    if (!owned.includes(id)) owned.push(id);
  }
  return owned;
}

export function tellCountFor(state) {
  if (state.mode === 'expert' && !hasCharm(state.charms, 'tell-ch')) return 1;
  return 2;
}

export function refreshTell(state) {
  state.tells = readTell(state.captainHand, state.trumpSuit, tellCountFor(state));
  state.intent = declareIntent(state.captain, state.captainHand, state.trumpSuit, state.rng);
}

export function ledCard(state) {
  return state.trick.lead ? state.trick.lead.card : null;
}

export function playerLegal(state) {
  return legalCards(state.playerHand, state.leader === 'captain' ? ledCard(state) : null);
}

// Play one card for a side. Returns a result object when the trick closes.
export function playCard(state, owner, card) {
  const hand = owner === 'player' ? state.playerHand : state.captainHand;
  const idx = hand.findIndex((c) => c.id === card.id);
  if (idx < 0) return null;
  hand.splice(idx, 1);
  const entry = { owner, card };
  state.anim.playAt = performance.now();
  if (!state.trick.lead) {
    state.trick.lead = entry;
    state.awaiting = owner === 'player' ? 'captain' : 'player';
    return null;
  }
  state.trick.follow = entry;
  return resolveTrick(state);
}

export function captainPlay(state) {
  const card = chooseCaptainCard(state, state.leader === 'player' ? ledCard(state) : null);
  return playCard(state, 'captain', card);
}

function resolveTrick(state) {
  const result = scoreTrick(state.trick.lead, state.trick.follow, state.trumpSuit, {
    captain: state.captain,
    charms: state.charms,
    suitWins: state.suitWins,
    intent: state.intent,
  });
  state.suitWins[result.winner][result.winCard.suit] =
    (state.suitWins[result.winner][result.winCard.suit] || 0) + 1;
  let damage = result.damage;
  if (result.winner === 'player') {
    state.playerScore += result.points;
    if (state.captain.id === 'sunda' && state.firstCaptainLoss) damage = 0;
    state.firstCaptainLoss = false;
    state.captainLife -= damage;
    state.stats.tricksWon += 1;
  } else {
    state.captainScore += result.points;
    state.playerLife -= damage;
    state.stats.tricksLost += 1;
    state.anim.shake = performance.now();
  }
  state.stats.combos += result.combos.length;
  if (result.combos.includes('counter')) state.stats.counters += 1;
  state.stats.bestTrick = Math.max(state.stats.bestTrick, result.points);
  state.lastResult = { ...result, damage };
  state.leader = result.winner;
  return state.lastResult;
}

// After the banner pause: clear the trick, draw back up, maybe draft.
export function advanceAfterTrick(state) {
  state.trick = { lead: null, follow: null };
  state.hint = null;
  if (state.captainLife <= 0) { state.screen = 'victory'; return 'victory'; }
  if (state.playerLife <= 0) { state.screen = 'defeat'; return 'defeat'; }
  while (state.playerHand.length < 8 && state.stock.length) state.playerHand.push(state.stock.pop());
  while (state.captainHand.length < 8 && state.stock.length) state.captainHand.push(state.stock.pop());
  state.playerHand = sortHand(state.playerHand);
  if (!state.playerHand.length || !state.captainHand.length) {
    const won = state.playerLife >= state.captainLife;
    state.screen = won ? 'victory' : 'defeat';
    return state.screen;
  }
  state.trickNumber += 1;
  state.trumpSuit = SUITS[Math.floor(state.rng() * SUITS.length)].id;
  if (state.captain.id === 'jayapura') state.leader = 'captain';
  refreshTell(state);
  if (state.trickNumber % 3 === 0 && state.stock.length >= 3) {
    offerDraft(state);
    return 'draft';
  }
  state.awaiting = state.leader;
  return 'table';
}

// Draft a Wind Card 1-from-3 (4 with the Monsoon Fan) between tricks.
export function offerDraft(state) {
  const count = hasCharm(state.charms, 'wind-ch') ? 4 : 3;
  state.draftChoices = [];
  for (let i = 0; i < count && state.stock.length; i++) state.draftChoices.push(state.stock.pop());
  state.screen = 'draft';
}

export function takeDraftCard(state, card) {
  const idx = state.draftChoices.findIndex((c) => c.id === card.id);
  if (idx < 0) return false;
  state.draftChoices.splice(idx, 1);
  for (const rest of state.draftChoices) state.stock.unshift(rest);
  state.draftChoices = [];
  state.playerHand = sortHand([...state.playerHand, card]);
  if (state.captain.id === 'palembang' && state.stock.length) {
    state.captainHand.push(state.stock.pop()); // Musi Patience
  }
  state.screen = 'table';
  state.awaiting = state.leader;
  refreshTell(state);
  return true;
}

export function awardVictoryCharm(state, save) {
  const missing = CHARMS.filter((c) => !state.charms.includes(c.id) && !save.charms.includes(c.id));
  if (!missing.length) return null;
  const charm = missing[Math.floor(state.rng() * missing.length)];
  state.pendingCharm = charm;
  if (!save.charms.includes(charm.id)) save.charms.push(charm.id);
  return charm;
}

export function recordResult(state, save, won) {
  save.bestScore = Math.max(save.bestScore, state.playerScore);
  save.mode = state.mode;
  if (won) {
    save.wins += 1;
    const stars = state.playerLife >= 20 ? 3 : state.playerLife >= 10 ? 2 : 1;
    const prev = save.stars[state.captain.id] || 0;
    save.stars[state.captain.id] = Math.max(prev, stars);
    save.unlocked = Math.max(save.unlocked, Math.min(CAPTAINS.length, state.captainIndex + 2));
  }
  storeSave(save);
}
