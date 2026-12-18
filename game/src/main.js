// Layar Pinisi — 60 Cards, 5 Suits, 9 Captains, One Archipelago Duel.
// Entry point: wires state, rendering, input and audio into one loop,
// plus deterministic ?shot= hooks for screenshots and ?autotest=1.
import { SUITS } from './suits.js';
import { buildDeck, sortHand } from './deck.js';
import { CAPTAINS } from './captains.js';
import { CHARMS } from './charms.js';
import { COMBOS, comboBannerText, isLegal } from './trick.js';
import { hintForPlayer, INTENTS } from './ai.js';
import {
  MODES, loadSave, newMatch, dailySeed, ledCard, playerLegal, playCard,
  captainPlay, advanceAfterTrick, takeDraftCard, awardVictoryCharm, recordResult,
} from './state.js';
import { drawTable, spawnParticles, W, H } from './render.js';
import { drawTitle, drawDraft, drawEndScreen, drawPause } from './screens.js';
import { attachInput, zoneAt } from './input.js';
import { audio } from './audio.js';

const canvas = document.getElementById('sea');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const save = loadSave();
const ui = { mode: save.mode || 'voyage', captainIndex: 0, selected: 0, hover: -1 };
let state = null;
let zones = [];
let recorded = false;
let busy = false;

function startMatch(captainIndex, seed) {
  const useSeed = seed !== undefined ? seed
    : ui.mode === 'daily' ? dailySeed()
    : Math.floor(Math.random() * 1e9);
  state = newMatch(ui.mode, captainIndex, useSeed, save);
  ui.captainIndex = captainIndex;
  ui.selected = 0;
  recorded = false;
  busy = false;
  audio.ensure();
  state.playerHand.forEach((card, i) => setTimeout(() => audio.dealTick(i), i * 70));
  maybeCaptainTurn();
}

function awaitingPlayer() {
  return state && state.screen === 'table' && state.awaiting === 'player' && !busy && !state.paused;
}

function maybeCaptainTurn() {
  if (!state || state.screen !== 'table' || state.awaiting !== 'captain' || busy) return;
  busy = true;
  setTimeout(() => {
    busy = false;
    if (!state || state.screen !== 'table' || state.paused) return;
    const result = captainPlay(state);
    audio.cardSlide();
    if (result) resolveFlow(result);
  }, 720);
}

function playerPlay(card) {
  if (!awaitingPlayer()) return false;
  const led = state.leader === 'captain' ? ledCard(state) : null;
  if (!isLegal(state.playerHand, card, led)) {
    state.hint = { card, reason: 'You must follow the led suit while you hold it.' };
    return false;
  }
  audio.ensure();
  audio.cardSlide();
  const result = playCard(state, 'player', card);
  ui.selected = Math.max(0, Math.min(ui.selected, state.playerHand.length - 1));
  if (result) resolveFlow(result);
  else maybeCaptainTurn();
  return true;
}

function resolveFlow(result) {
  busy = true;
  const comboText = comboBannerText(result.combos);
  state.banner = (result.winner === 'player' ? 'YOU WIN +' : state.captain.port.toUpperCase() + ' WINS +') +
    result.points + (comboText ? '  •  ' + comboText : '');
  state.bannerUntil = performance.now() + 1600;
  if (result.winner === 'player') {
    audio.trickWin(result.combos);
    spawnParticles(state, 640, 350, result.combos.length ? '#ffd94d' : '#2ee6a8', 30);
  } else {
    audio.trickLose();
    spawnParticles(state, 640, 350, '#ff7a59', 16);
  }
  setTimeout(() => {
    busy = false;
    const next = advanceAfterTrick(state);
    if (next === 'victory' || next === 'defeat') finishMatch(next === 'victory');
    else if (next === 'draft') audio.draft();
    else maybeCaptainTurn();
  }, 1550);
}

function finishMatch(won) {
  if (recorded) return;
  recorded = true;
  if (won) {
    awardVictoryCharm(state, save);
    audio.victory();
    spawnParticles(state, 640, 300, '#ffd94d', 90);
  } else audio.defeat();
  recordResult(state, save, won);
}

function onButton(id) {
  audio.ensure();
  if (id.startsWith('mode:')) { ui.mode = id.slice(5); return; }
  if (id.startsWith('captain:')) { ui.captainIndex = Number(id.slice(8)); return; }
  if (id === 'start') startMatch(ui.captainIndex);
  else if (id === 'next') startMatch(Math.min(CAPTAINS.length - 1, state.captainIndex + 1));
  else if (id === 'retry') startMatch(state.captainIndex);
  else if (id === 'title') state = null;
}

const handlers = {
  onHover(x, y) {
    const zone = zoneAt(zones, x, y);
    ui.hover = zone && zone.kind === 'card' ? zone.index : -1;
    canvas.style.cursor = zone ? 'pointer' : 'default';
  },
  onClick(x, y) {
    const zone = zoneAt(zones, x, y);
    if (!zone) return;
    if (zone.kind === 'card') {
      ui.selected = zone.index;
      playerPlay(zone.card);
    } else if (zone.kind === 'draft') {
      if (takeDraftCard(state, zone.card)) { audio.draft(); maybeCaptainTurn(); }
    } else if (zone.kind === 'button') onButton(zone.id);
  },
  onNumber(i) {
    if (state && state.screen === 'draft') {
      const card = state.draftChoices[i];
      if (card && takeDraftCard(state, card)) { audio.draft(); maybeCaptainTurn(); }
      return;
    }
    if (state && state.screen === 'table' && i < state.playerHand.length) ui.selected = i;
  },
  onConfirm() {
    if (!state) { onButton('start'); return; }
    if (state.screen === 'table') {
      const card = state.playerHand[ui.selected];
      if (card) playerPlay(card);
    } else if (state.screen === 'victory' || state.screen === 'defeat') {
      onButton(state.screen === 'victory' && state.captainIndex < CAPTAINS.length - 1 ? 'next' : 'retry');
    }
  },
  onMove(dir) {
    if (state && state.screen === 'table') {
      const n = state.playerHand.length;
      ui.selected = (ui.selected + dir + n) % n;
    } else if (!state) {
      ui.captainIndex = Math.max(0, Math.min(save.unlocked - 1, ui.captainIndex + dir));
    }
  },
  onHint() {
    if (awaitingPlayer()) {
      const led = state.leader === 'captain' ? ledCard(state) : null;
      state.hint = hintForPlayer(state, led);
      ui.selected = state.playerHand.findIndex((c) => c.id === state.hint.card.id);
    }
  },
  onPause() { if (state) state.paused = !state.paused; },
  onMute() { audio.toggleMute(); },
};
attachInput(canvas, handlers);

function frame(now) {
  const t = now / 1000;
  ctx.save();
  if (state && state.anim.shake && now - state.anim.shake < 320) {
    ctx.translate(Math.sin(now / 18) * 5, 0);
  }
  if (!state) {
    zones = drawTitle(ctx, ui, save, t);
  } else if (state.screen === 'draft') {
    zones = drawDraft(ctx, state, t);
  } else if (state.screen === 'victory' || state.screen === 'defeat') {
    zones = drawEndScreen(ctx, state, save, state.screen === 'victory', t);
  } else {
    zones = drawTable(ctx, state, save, t, {
      selected: ui.selected,
      hover: ui.hover,
      legalIds: playerLegal(state).map((c) => c.id),
      awaitingPlayer: awaitingPlayer(),
    });
  }
  if (state && state.paused) drawPause(ctx);
  ctx.restore();
  requestAnimationFrame(frame);
}

// --- deterministic screenshot scenes -------------------------------------
function card(suit, value) {
  return buildDeck().find((c) => c.suit === suit && c.value === value);
}

function shotScene(name) {
  save.unlocked = 9;
  save.stars = { sunda: 3, makassar: 3, banjarmasin: 2, surabaya: 2, palembang: 1 };
  save.bestScore = 148;
  save.wins = 7;
  ui.mode = 'voyage';
  ui.captainIndex = 5;
  if (name === 'title') { state = null; return; }
  state = newMatch('voyage', 5, 20261218, save);
  state.charms = ['lentera', 'twin-ch', 'layar-ch'];
  state.playerScore = 47;
  state.captainScore = 39;
  state.playerLife = 18;
  state.captainLife = 14;
  state.trickNumber = 7;
  state.trumpSuit = 'gong';
  state.stats = { tricksWon: 6, tricksLost: 4, combos: 5, counters: 3, bestTrick: 31 };
  if (name === 'cover') {
    state.playerHand = sortHand([card('keris', 12), card('keris', 5), card('gong', 8), card('parang', 11),
      card('parang', 3), card('layar', 9), card('layar', 4), card('gunung', 10)]);
    state.captainHand = [card('layar', 12), card('keris', 11), card('gong', 4), card('parang', 7),
      card('gunung', 6), card('keris', 2), card('gong', 9), card('parang', 5)];
    state.tells = [card('layar', 12), card('keris', 11)];
    state.intent = INTENTS[0];
    state.leader = 'captain';
    state.awaiting = 'captain';
    state.trick = { lead: { owner: 'captain', card: card('layar', 10) }, follow: { owner: 'player', card: card('gong', 10) } };
    state.banner = 'TWIN CURRENTS +6  •  SAIL CUT +5  •  COUNTER-TIDE +5';
    state.bannerUntil = performance.now() + 600000;
    state.hint = { card: card('gong', 8), reason: 'Sail Cut: your Gong trump cuts the Layar lead for +5.' };
    ui.selected = 2;
  } else if (name === 'victory') {
    state.screen = 'victory';
    state.playerScore = 96;
    state.captainScore = 61;
    state.playerLife = 17;
    state.captainLife = 0;
    state.pendingCharm = CHARMS[0];
  } else if (name === 'defeat') {
    state.screen = 'defeat';
    state.playerScore = 54;
    state.captainScore = 88;
    state.playerLife = 0;
    state.captainLife = 12;
  }
}

// --- headless play-test ---------------------------------------------------
function runAutotest() {
  const results = [];
  const check = (name, ok) => results.push({ name, ok: !!ok });
  const deck = buildDeck();
  check('density 60 cards', deck.length === 60);
  check('density 5 suits', SUITS.length === 5 && new Set(deck.map((c) => c.suit)).size === 5);
  check('density 9 captains', CAPTAINS.length === 9);
  check('density 12 charms', CHARMS.length === 12);
  check('density 4 modes', MODES.length === 4);
  check('density 4 combo lanes + counter', COMBOS.length === 5);
  check('every card has cost pips', deck.every((c) => c.cost >= 1 && c.cost <= 4));

  ui.mode = 'voyage';
  state = newMatch('voyage', 1, 424242, save);
  check('deal 8-8', state.playerHand.length === 8 && state.captainHand.length === 8);
  check('tell cards face up', state.tells.length === 2);
  check('intent declared', !!state.intent && INTENTS.includes(state.intent));

  // follow-suit legality
  const ledSuit = state.playerHand[0].suit;
  const legal = playerLegal(Object.assign({}, state, {
    leader: 'captain',
    trick: { lead: { owner: 'captain', card: card(ledSuit, 6) }, follow: null },
  }));
  check('legal follow suit', legal.every((c) => c.suit === ledSuit) && legal.length >= 1);

  // a full trick through the real play path, score must move
  state.leader = 'player';
  state.awaiting = 'player';
  const before = state.playerScore + state.captainScore;
  const leadResult = playCard(state, 'player', state.playerHand[0]);
  check('lead leaves trick open', leadResult === null && state.awaiting === 'captain');
  const trickResult = captainPlay(state);
  check('trick resolves with winner', !!trickResult && ['player', 'captain'].includes(trickResult.winner));
  check('trick score rises', state.playerScore + state.captainScore > before);
  check('combo lanes evaluated', Array.isArray(trickResult.combos));

  // forced combo: twin currents + counter-tide on a crafted trick
  const comboState = newMatch('voyage', 0, 777, save);
  comboState.trumpSuit = 'gong';
  comboState.intent = INTENTS[0];
  comboState.leader = 'captain';
  comboState.captainHand = [card('layar', 10), card('keris', 3)];
  comboState.playerHand = [card('gong', 10), card('keris', 4)];
  playCard(comboState, 'captain', comboState.captainHand[0]);
  const comboResult = playCard(comboState, 'player', comboState.playerHand[0]);
  check('twin currents combo triggers', comboResult.combos.includes('twin'));
  check('counter-tide triggers', comboResult.combos.includes('counter'));

  // draft adds a card
  const draftState = newMatch('voyage', 2, 31337, save);
  const handBefore = draftState.playerHand.length;
  draftState.trickNumber = 2;
  draftState.trick = { lead: null, follow: null };
  const step = advanceAfterTrick(draftState);
  check('draft offered between tricks', step === 'draft' && draftState.draftChoices.length >= 3);
  takeDraftCard(draftState, draftState.draftChoices[0]);
  check('draft adds a card', draftState.playerHand.length === handBefore + 1);

  // win and loss are both reachable
  const winState = newMatch('quick', 0, 99, save);
  winState.captainLife = 0;
  check('victory reachable', advanceAfterTrick(winState) === 'victory');
  const loseState = newMatch('quick', 0, 99, save);
  loseState.playerLife = 0;
  check('defeat reachable', advanceAfterTrick(loseState) === 'defeat');

  // keyboard: number selects, Enter plays, H hints
  state = newMatch('voyage', 3, 2026, save);
  state.leader = 'player';
  state.awaiting = 'player';
  busy = false;
  window.dispatchEvent(new KeyboardEvent('keydown', { key: '2' }));
  check('keyboard number selects', ui.selected === 1);
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'h' }));
  check('keyboard H gives reasoned hint', !!state.hint && state.hint.reason.length > 10);
  const handCount = state.playerHand.length;
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  check('keyboard Enter plays a card', state.playerHand.length === handCount - 1);
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'm' }));
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'm' }));
  check('keyboard M toggles mute twice', audio.muted === false);

  const passed = results.filter((r) => r.ok).length;
  const summary = 'AUTOTEST ' + passed + '/' + results.length + (passed === results.length ? ' PASS' : ' FAIL');
  console.log(summary);
  for (const r of results) console.log((r.ok ? 'ok' : 'FAIL') + ' - ' + r.name);
  const el = document.getElementById('autotest');
  el.textContent = summary + '\n' + results.map((r) => (r.ok ? 'ok' : 'FAIL') + ' - ' + r.name).join('\n');
  el.style.display = 'block';
  window.__autotest = { passed, total: results.length, results };
}

const shot = params.get('shot');
if (shot) shotScene(shot);
if (params.get('autotest') === '1') runAutotest();
window.__layarPinisi = { getState: () => state, startMatch, SUITS, CAPTAINS, CHARMS, MODES };
requestAnimationFrame(frame);
