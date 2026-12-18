// Screens around the duel: title with modes and the nine captains, the
// Wind Card draft, victory and defeat with statistics, and pause.
import { SUITS, drawSuitGlyph } from './suits.js';
import { CAPTAINS } from './captains.js';
import { MODES } from './state.js';
import { drawBackdrop, drawCard, drawMapStrip, drawPinisi, roundRect, text, W } from './render.js';

function button(ctx, zones, id, x, y, w, h, label, sub, active) {
  ctx.fillStyle = active ? '#c9973f' : 'rgba(6,26,44,0.88)';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = active ? '#ffd94d' : '#3f7f8c';
  ctx.lineWidth = active ? 4 : 2;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  text(ctx, label, x + w / 2, y + (sub ? h / 2 - 13 : h / 2), 24, active ? '#2a1a02' : '#ffffff', 'center', 900);
  if (sub) text(ctx, sub, x + w / 2, y + h / 2 + 17, 14.5, active ? '#5a3d08' : '#bfe3ff', 'center', 600);
  zones.push({ kind: 'button', id, x, y, w, h });
}

export function drawTitle(ctx, ui, save, t) {
  drawBackdrop(ctx, t, false);
  drawPinisi(ctx, 640, 196, 1.5, 'rgba(255,233,176,0.16)', t);
  const zones = [];
  text(ctx, 'LAYAR PINISI', W / 2, 84, 92, '#ffd94d', 'center', 900);
  text(ctx, '60 Cards  •  5 Suits  •  9 Captains  •  One Archipelago Duel', W / 2, 148, 27, '#ffffff', 'center', 800);
  text(ctx, 'Trick-taking with Tell-Tide Reading: two enemy cards face up, one intent to counter.',
    W / 2, 186, 19, '#bfe3ff', 'center', 600);

  // five suit legend, shape + colour
  SUITS.forEach((suit, i) => {
    const x = 340 + i * 150;
    ctx.fillStyle = 'rgba(6,26,44,0.8)';
    roundRect(ctx, x - 62, 212, 124, 92, 14); ctx.fill();
    ctx.strokeStyle = suit.color; ctx.lineWidth = 2;
    roundRect(ctx, x - 62, 212, 124, 92, 14); ctx.stroke();
    drawSuitGlyph(ctx, suit, x, 244, 24);
    text(ctx, suit.name, x, 286, 15, '#ffffff', 'center', 800);
  });

  // four modes
  MODES.forEach((mode, i) => {
    button(ctx, zones, 'mode:' + mode.id, 120 + i * 270, 330, 250, 86,
      mode.name, mode.text, ui.mode === mode.id);
  });

  // nine captains as harbour buttons
  text(ctx, 'CHOOSE YOUR HARBOUR', W / 2, 452, 19, '#ffd94d', 'center', 900);
  CAPTAINS.forEach((captain, i) => {
    const x = 60 + i * 132;
    const unlocked = i < save.unlocked;
    const active = ui.captainIndex === i;
    ctx.fillStyle = active ? captain.hue : 'rgba(6,26,44,0.88)';
    roundRect(ctx, x, 478, 120, 104, 14); ctx.fill();
    ctx.strokeStyle = active ? '#ffd94d' : '#3f7f8c';
    ctx.lineWidth = active ? 4 : 2;
    roundRect(ctx, x, 478, 120, 104, 14); ctx.stroke();
    const suit = SUITS.find((s) => s.id === captain.favSuit);
    drawSuitGlyph(ctx, suit, x + 60, 508, 17, active ? '#10243d' : suit.color);
    text(ctx, captain.port, x + 60, 540, 15, active ? '#10243d' : '#ffffff', 'center', 800);
    text(ctx, unlocked ? captain.name.replace('Captain ', 'Capt. ') : '🔒 locked',
      x + 60, 562, 13, active ? '#10243d' : '#bfe3ff', 'center', 600);
    const stars = save.stars[captain.id];
    if (stars) text(ctx, '★'.repeat(stars), x + 60, 492, 14, '#ffd94d', 'center', 900);
    if (unlocked) zones.push({ kind: 'button', id: 'captain:' + i, x, y: 478, w: 120, h: 104 });
  });

  button(ctx, zones, 'start', 440, 606, 400, 72, '⚓  SET SAIL', 'Click, or press Enter', true);
  text(ctx, 'Keys: 1-8 select • Enter play • H hint • P pause • M mute    Best score ' + save.bestScore + ' • Wins ' + save.wins,
    W / 2, 700, 16, '#bfe3ff', 'center', 600);
  return zones;
}

export function drawDraft(ctx, state, t) {
  drawBackdrop(ctx, t, false);
  const zones = [];
  text(ctx, 'WIND CARD DRAFT', W / 2, 110, 54, '#ffd94d', 'center', 900);
  text(ctx, 'The monsoon offers you one card. Choose well, sailor.', W / 2, 158, 21, '#ffffff', 'center', 600);
  const n = state.draftChoices.length;
  state.draftChoices.forEach((card, i) => {
    const x = W / 2 + (i - (n - 1) / 2) * 220 - 85;
    drawCard(ctx, card, x, 220, 170, 238, { glow: true, trump: card.suit === state.trumpSuit });
    text(ctx, 'Press ' + (i + 1), x + 85, 492, 18, '#ffe9b0', 'center', 800);
    zones.push({ kind: 'draft', index: i, card, x, y: 220, w: 170, h: 238 });
  });
  text(ctx, 'Contract trump next trick: ' + state.trumpSuit.toUpperCase() +
    '   •   You ♥' + Math.max(0, state.playerLife) + '  score ' + state.playerScore +
    '   •   ' + state.captain.port + ' ♥' + Math.max(0, state.captainLife) + '  score ' + state.captainScore,
    W / 2, 560, 20, '#bfe3ff', 'center', 700);
  return zones;
}

function statBox(ctx, x, y, label, value) {
  ctx.fillStyle = 'rgba(6,26,44,0.85)';
  roundRect(ctx, x, y, 190, 92, 16); ctx.fill();
  ctx.strokeStyle = '#3f7f8c'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, 190, 92, 16); ctx.stroke();
  text(ctx, value, x + 95, y + 36, 38, '#ffffff', 'center', 900);
  text(ctx, label, x + 95, y + 70, 15, '#bfe3ff', 'center', 700);
}

export function drawEndScreen(ctx, state, save, won, t) {
  drawBackdrop(ctx, t, false);
  drawPinisi(ctx, 640, 250, 2.1, won ? 'rgba(255,217,77,0.22)' : 'rgba(10,20,40,0.6)', t);
  const zones = [];
  text(ctx, won ? 'HARBOUR WON!' : 'SHIPWRECKED', W / 2, 96, 80, won ? '#ffd94d' : '#ff7a59', 'center', 900);
  text(ctx, won
    ? state.captain.port + ' lowers its flag. ' + state.captain.name + ' salutes your sails.'
    : state.captain.name + ' of ' + state.captain.port + ' keeps the harbour. The tide will turn.',
    W / 2, 152, 21, '#ffffff', 'center', 600);
  text(ctx, 'YOU  ' + state.playerScore + '  ♥' + Math.max(0, state.playerLife) +
    '      —      ' + state.captain.port.toUpperCase() + '  ' + state.captainScore + '  ♥' + Math.max(0, state.captainLife),
    W / 2, 200, 30, '#ffe9b0', 'center', 900);

  const s = state.stats;
  statBox(ctx, 150, 250, 'TRICKS WON', String(s.tricksWon));
  statBox(ctx, 370, 250, 'COMBOS LANDED', String(s.combos));
  statBox(ctx, 590, 250, 'COUNTER-TIDES', String(s.counters));
  statBox(ctx, 810, 250, 'BEST TRICK', String(s.bestTrick));
  statBox(ctx, 1030, 250, 'BEST SCORE', String(Math.max(save.bestScore, state.playerScore)));

  if (won && state.pendingCharm) {
    ctx.fillStyle = 'rgba(124,45,18,0.9)';
    roundRect(ctx, 390, 378, 500, 92, 18); ctx.fill();
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3;
    roundRect(ctx, 390, 378, 500, 92, 18); ctx.stroke();
    text(ctx, 'NEW CHARM: ' + state.pendingCharm.name, W / 2, 408, 25, '#ffd94d', 'center', 900);
    text(ctx, state.pendingCharm.text, W / 2, 442, 18, '#ffffff', 'center', 600);
  } else if (won) {
    text(ctx, 'Every charm already sails with you. The archipelago is yours.', W / 2, 420, 20, '#a7f3d0', 'center', 700);
  } else {
    text(ctx, 'Read the tell cards. Counter the intent. Come back with the next tide.', W / 2, 420, 20, '#bfe3ff', 'center', 700);
  }

  drawMapStrip(ctx, 390, 486, 500, 104, save, state.captainIndex, true);
  const next = Math.min(CAPTAINS.length - 1, state.captainIndex + 1);
  if (won && state.captainIndex < CAPTAINS.length - 1) {
    button(ctx, zones, 'next', 250, 612, 360, 68, 'NEXT: ' + CAPTAINS[next].port.toUpperCase(), 'Sail on, captain', true);
    button(ctx, zones, 'title', 670, 612, 360, 68, 'HARBOUR MAP', 'Choose another duel', false);
  } else {
    button(ctx, zones, 'retry', 250, 612, 360, 68, won ? 'SAIL AGAIN' : 'TRY AGAIN', 'Same harbour, new tide', true);
    button(ctx, zones, 'title', 670, 612, 360, 68, 'HARBOUR MAP', 'Choose another duel', false);
  }
  return zones;
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(3,12,24,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  text(ctx, 'PAUSED', W / 2, 300, 64, '#ffd94d', 'center', 900);
  text(ctx, 'The lanterns wait. Press P to sail on, M to mute, H for a hint.', W / 2, 360, 21, '#ffffff', 'center', 600);
  text(ctx, 'Follow the led suit if you can. Contract suit is trump. Counter the intent for +5.',
    W / 2, 400, 19, '#bfe3ff', 'center', 600);
}
