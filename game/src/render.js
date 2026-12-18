// Canvas rendering: a lantern-lit Nusantara harbour table at night, pinisi
// sails on the horizon, batik parang trim, and cards drawn entirely by
// code. Everything is sized to read at thumbnail scale.
import { SUITS, suitById, drawSuitGlyph } from './suits.js';
import { CAPTAINS } from './captains.js';
import { charmById } from './charms.js';
import { COMBOS } from './trick.js';

export const W = 1280;
export const H = 720;
export const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, color, align, weight) {
  ctx.font = (weight || 700) + ' ' + size + 'px ' + FONT;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, x, y, maxWidth, size, color, align, lineHeight) {
  ctx.font = '600 ' + size + 'px ' + FONT;
  const words = str.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      text(ctx, line, x, yy, size, color, align, 600);
      line = word;
      yy += lineHeight || size * 1.25;
    } else line = trial;
  }
  if (line) text(ctx, line, x, yy, size, color, align, 600);
  return yy;
}

// Night harbour backdrop: gradient sea, moon, pinisi silhouettes with
// seven sails, harbour lanterns, and a batik parang border on the table.
export function drawBackdrop(ctx, t, showTable) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#071a33');
  sky.addColorStop(0.45, '#0b2c4a');
  sky.addColorStop(1, '#06231f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // stars
  ctx.fillStyle = 'rgba(255,240,200,0.8)';
  for (let i = 0; i < 90; i++) {
    const sx = (i * 173) % W;
    const sy = (i * 97) % 300;
    ctx.globalAlpha = 0.25 + ((i * 37) % 60) / 100;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // moon
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath(); ctx.arc(1218, 40, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0b2c4a';
  ctx.beginPath(); ctx.arc(1229, 34, 19, 0, Math.PI * 2); ctx.fill();
  drawPinisi(ctx, 150, 210, 1.15, 'rgba(4,18,32,0.85)', t);
  drawPinisi(ctx, 1085, 235, 0.9, 'rgba(4,18,32,0.7)', t + 2);
  drawPinisi(ctx, 640, 150, 0.55, 'rgba(4,18,32,0.45)', t + 4);
  // sea shimmer
  ctx.strokeStyle = 'rgba(120,220,210,0.18)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const yy = 300 + i * 30;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 64) {
      ctx.lineTo(x, yy + Math.sin(x / 90 + t + i) * 3);
    }
    ctx.stroke();
  }
  if (showTable !== false) {
  // the table: deep teak with a batik parang wave trim
  const table = ctx.createRadialGradient(640, 380, 120, 640, 380, 760);
  table.addColorStop(0, '#14532d');
  table.addColorStop(0.7, '#0d3b2e');
  table.addColorStop(1, '#082a22');
  ctx.fillStyle = table;
  roundRect(ctx, 196, 96, 888, 612, 36); ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 4;
  roundRect(ctx, 196, 96, 888, 612, 36); ctx.stroke();
  ctx.strokeStyle = 'rgba(242,182,60,0.5)';
  ctx.lineWidth = 3;
  for (let x = 230; x < 1060; x += 46) {
    ctx.beginPath();
    ctx.arc(x, 116, 16, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, 688, 16, 0, Math.PI);
    ctx.stroke();
  }
  }
  drawLantern(ctx, 52, 96, t);
  drawLantern(ctx, 1228, 96, t + 1.5);
  drawLantern(ctx, 52, 640, t + 3);
  drawLantern(ctx, 1228, 640, t + 4.5);
}

export function drawPinisi(ctx, x, y, scale, color, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.8) * 3);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  // hull
  ctx.beginPath();
  ctx.moveTo(-95, 34);
  ctx.quadraticCurveTo(0, 62, 105, 26);
  ctx.lineTo(88, 44);
  ctx.quadraticCurveTo(0, 76, -78, 50);
  ctx.closePath(); ctx.fill();
  // two masts, seven sails
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-28, 36); ctx.lineTo(-28, -92); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(38, 34); ctx.lineTo(38, -76); ctx.stroke();
  const sails = [[-28, -92, 62, -18], [-28, -58, 54, 6], [-28, -30, 44, 30],
    [38, -76, 52, -8], [38, -46, 44, 14], [38, -20, 34, 32], [-28, -92, -70, -6]];
  for (const [mx, top, reach, bottom] of sails) {
    ctx.beginPath();
    ctx.moveTo(mx, top);
    ctx.quadraticCurveTo(mx + reach, (top + bottom) / 2, mx + reach * 0.72, bottom);
    ctx.lineTo(mx, bottom);
    ctx.closePath();
    ctx.globalAlpha = 0.92; ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawLantern(ctx, x, y, t) {
  const flicker = 0.85 + Math.sin(t * 7 + x) * 0.15;
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 74);
  glow.addColorStop(0, 'rgba(255,190,80,' + 0.5 * flicker + ')');
  glow.addColorStop(1, 'rgba(255,190,80,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, 74, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2a12';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - 58); ctx.lineTo(x, y - 26); ctx.stroke();
  ctx.fillStyle = '#ffb347';
  roundRect(ctx, x - 17, y - 26, 34, 48, 12); ctx.fill();
  ctx.fillStyle = '#ffdf9e';
  roundRect(ctx, x - 10, y - 18, 20, 32, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(122,72,10,0.8)';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * 10, y - 26); ctx.lineTo(x + i * 10, y + 22); ctx.stroke();
  }
  ctx.fillStyle = '#7a480a';
  ctx.fillRect(x - 13, y - 32, 26, 7);
  ctx.fillRect(x - 13, y + 21, 26, 7);
}

// Gunungan: the wayang mountain-of-life silhouette on the contract card.
export function drawGunungan(ctx, x, y, w, h, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -h / 2);
  ctx.bezierCurveTo(w * 0.34, -h * 0.28, w * 0.5, h * 0.1, w * 0.42, h / 2);
  ctx.lineTo(-w * 0.42, h / 2);
  ctx.bezierCurveTo(-w * 0.5, h * 0.1, -w * 0.34, -h * 0.28, 0, -h / 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath(); ctx.arc(0, -h * 0.08, w * 0.14, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * w * 0.1, h * 0.3);
    ctx.quadraticCurveTo(s * w * 0.42, h * 0.12, s * w * 0.3, -h * 0.16);
    ctx.stroke();
  }
  ctx.restore();
}

// One playing card: giant value, big suit shape, wind-cost pips, suit name.
export function drawCard(ctx, card, x, y, w, h, opts) {
  const o = opts || {};
  const suit = suitById(card.suit);
  ctx.save();
  if (o.rotate) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(o.rotate); ctx.translate(-w / 2, -h / 2); x = 0; y = 0; }
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = o.glow ? 26 : 10;
  ctx.shadowOffsetY = 5;
  if (o.glow) ctx.shadowColor = suit.color;
  const face = ctx.createLinearGradient(x, y, x, y + h);
  face.addColorStop(0, '#fffdf4');
  face.addColorStop(1, '#f3e5c3');
  ctx.fillStyle = face;
  roundRect(ctx, x, y, w, h, Math.min(14, w * 0.12)); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = o.selected ? '#ffd94d' : suit.dark;
  ctx.lineWidth = o.selected ? 5 : 3;
  roundRect(ctx, x, y, w, h, Math.min(14, w * 0.12)); ctx.stroke();
  ctx.strokeStyle = suit.color;
  ctx.lineWidth = 2;
  roundRect(ctx, x + 5, y + 5, w - 10, h - 10, 10); ctx.stroke();
  if (o.dim) { ctx.fillStyle = 'rgba(10,20,30,0.45)'; roundRect(ctx, x, y, w, h, 12); ctx.fill(); }
  // value, huge, top-left and bottom-right
  text(ctx, String(card.value), x + w * 0.2, y + h * 0.17, h * 0.3, suit.dark, 'center', 900);
  drawSuitGlyph(ctx, suit, x + w * 0.2, y + h * 0.38, w * 0.13);
  ctx.save();
  ctx.translate(x + w * 0.8, y + h * 0.83);
  ctx.rotate(Math.PI);
  text(ctx, String(card.value), 0, 0, h * 0.24, suit.dark, 'center', 900);
  ctx.restore();
  // centre emblem
  ctx.fillStyle = suit.color + '33';
  ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.52, w * 0.34, 0, Math.PI * 2); ctx.fill();
  drawSuitGlyph(ctx, suit, x + w / 2, y + h * 0.52, w * 0.27);
  if (card.face) text(ctx, card.face.split(' ')[0].toUpperCase(), x + w / 2, y + h * 0.78, Math.max(9, w * 0.1), suit.ink, 'center', 800);
  // wind cost pips
  for (let i = 0; i < card.cost; i++) {
    ctx.fillStyle = '#0e7c86';
    ctx.beginPath();
    ctx.arc(x + w / 2 + (i - (card.cost - 1) / 2) * w * 0.16, y + h * 0.9, w * 0.055, 0, Math.PI * 2);
    ctx.fill();
  }
  if (o.trump) {
    ctx.fillStyle = '#c9973f';
    roundRect(ctx, x + w * 0.24, y - 11, w * 0.52, 22, 11); ctx.fill();
    text(ctx, 'TRUMP', x + w / 2, y, 13, '#2a1a02', 'center', 900);
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h, rotate) {
  ctx.save();
  if (rotate) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rotate); ctx.translate(-w / 2, -h / 2); x = 0; y = 0; }
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#7c2d12');
  g.addColorStop(1, '#431407');
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#f2b63c'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 12); ctx.stroke();
  ctx.strokeStyle = 'rgba(242,182,60,0.65)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h * (0.22 + i * 0.19), w * 0.3, Math.PI, 0);
    ctx.stroke();
  }
  drawGunungan(ctx, x + w / 2, y + h / 2, w * 0.52, h * 0.56, '#f2b63c');
  ctx.restore();
}

function drawPortrait(ctx, captain, x, y, r) {
  ctx.save();
  ctx.fillStyle = captain.hue;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  // captain's hat and face, drawn simply and boldly
  ctx.fillStyle = '#10243d';
  ctx.beginPath(); ctx.arc(x, y - r * 0.28, r * 0.72, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - r * 0.95, y - r * 0.34, r * 1.9, r * 0.18);
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(x, y + r * 0.16, r * 0.52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10243d';
  ctx.beginPath(); ctx.arc(x - r * 0.2, y + r * 0.08, r * 0.07, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.2, y + r * 0.08, r * 0.07, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#10243d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y + r * 0.3, r * 0.24, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  const suit = suitById(captain.favSuit);
  drawSuitGlyph(ctx, suit, x + r * 0.78, y + r * 0.72, r * 0.34, '#fff3d6');
  ctx.restore();
}

function lifeBar(ctx, x, y, w, life, maxLife, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, x, y, w, 16, 8); ctx.fill();
  ctx.fillStyle = color;
  const frac = Math.max(0, Math.min(1, life / maxLife));
  if (frac > 0) { roundRect(ctx, x + 2, y + 2, (w - 4) * frac, 12, 6); ctx.fill(); }
}

// Archipelago map strip: nine ports, unlocked ones lit, current ringed.
export function drawMapStrip(ctx, x, y, w, h, save, currentIndex, compact) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,26,44,0.82)';
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(242,182,60,0.55)'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  if (!compact) text(ctx, 'ARCHIPELAGO VOYAGE', x + w / 2, y + 18, w < 300 ? 12 : 14, '#ffd94d', 'center', 900);
  const top = y + (compact ? 12 : 34);
  const plotH = h - (compact ? 24 : 46);
  ctx.strokeStyle = 'rgba(140,220,210,0.4)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  CAPTAINS.forEach((c, i) => {
    const px = x + 16 + c.x * (w - 32);
    const py = top + c.y * plotH;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.stroke();
  ctx.setLineDash([]);
  CAPTAINS.forEach((c, i) => {
    const px = x + 16 + c.x * (w - 32);
    const py = top + c.y * plotH;
    const unlocked = !save || i < save.unlocked;
    ctx.fillStyle = unlocked ? c.hue : '#33506b';
    ctx.beginPath(); ctx.arc(px, py, i === currentIndex ? 10 : 7, 0, Math.PI * 2); ctx.fill();
    if (i === currentIndex) {
      ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(px, py, 14, 0, Math.PI * 2); ctx.stroke();
    }
    if (!compact && w >= 300) text(ctx, c.port, px, py + 20, 10.5, unlocked ? '#e8f6ff' : '#7d97ad', 'center', 700);
    const stars = save && save.stars[c.id];
    if (stars) text(ctx, '★'.repeat(stars), px, py - 16, 11, '#ffd94d', 'center', 900);
  });
  ctx.restore();
}

function drawCharmRow(ctx, state, x, y) {
  text(ctx, 'YOUR CHARMS', x, y - 14, 13, '#ffd94d', 'left', 900);
  state.charms.forEach((id, i) => {
    const charm = charmById(id);
    const cx = x + i * 58;
    ctx.fillStyle = 'rgba(255,243,214,0.14)';
    roundRect(ctx, cx, y, 52, 52, 12); ctx.fill();
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2;
    roundRect(ctx, cx, y, 52, 52, 12); ctx.stroke();
    const suit = SUITS.find((s) => s.shape === charm.icon);
    if (suit) drawSuitGlyph(ctx, suit, cx + 26, y + 24, 15);
    else text(ctx, { lantern: '✦', twin: '≈', needle: '✂', seal: '⬟', fan: '≋', flask: '♥', glass: '◎' }[charm.icon] || '✦',
      cx + 26, y + 25, 24, '#ffd94d', 'center', 900);
    text(ctx, charm.name.split(' ')[0], cx + 26, y + 64, 10, '#e8f6ff', 'center', 700);
  });
}

// The full duel table. Returns click zones for the player's hand.
export function drawTable(ctx, state, save, t, ui) {
  drawBackdrop(ctx, t);
  const captain = state.captain;
  const zones = [];

  // header: captain identity left, giant score + life both sides
  drawPortrait(ctx, captain, 262, 52, 34);
  text(ctx, captain.name.toUpperCase(), 308, 38, 25, '#ffffff', 'left', 900);
  text(ctx, captain.port + '  •  ' + captain.ability, 308, 66, 16, '#ffd94d', 'left', 700);
  text(ctx, 'CAPTAIN', 1018, 26, 15, '#ffb3a0', 'center', 900);
  text(ctx, String(state.captainScore), 1018, 62, 46, '#ffffff', 'center', 900);
  text(ctx, '♥ ' + Math.max(0, state.captainLife), 1128, 62, 34, '#ff7a59', 'center', 900);
  lifeBar(ctx, 948, 84, 220, state.captainLife, captain.life, '#ff7a59');

  // left rail: contract card with gunungan, combo legend
  const trump = suitById(state.trumpSuit);
  ctx.fillStyle = 'rgba(6,26,44,0.85)';
  roundRect(ctx, 18, 150, 164, 250, 16); ctx.fill();
  ctx.strokeStyle = trump.color; ctx.lineWidth = 3;
  roundRect(ctx, 18, 150, 164, 250, 16); ctx.stroke();
  text(ctx, 'CONTRACT', 100, 172, 15, '#ffd94d', 'center', 900);
  drawGunungan(ctx, 100, 238, 86, 104, trump.color);
  drawSuitGlyph(ctx, trump, 100, 238, 26, '#fff3d6');
  text(ctx, trump.name.toUpperCase(), 100, 312, 19, '#ffffff', 'center', 900);
  text(ctx, 'is TRUMP', 100, 336, 16, trump.color, 'center', 800);
  text(ctx, 'Trick ' + state.trickNumber + '  •  stock ' + state.stock.length, 100, 368, 14, '#bfe3ff', 'center', 700);
  text(ctx, 'COMBO LANES', 100, 428, 14, '#ffd94d', 'center', 900);
  COMBOS.forEach((combo, i) => {
    text(ctx, combo.name, 28, 452 + i * 27, 14.5, '#e8f6ff', 'left', 700);
    text(ctx, '+' + combo.points, 172, 452 + i * 27, 14.5, '#ffd94d', 'right', 900);
  });

  // right rail: map strip, tell-tide explainer
  drawMapStrip(ctx, 1098, 118, 168, 196, save, state.captainIndex, false);
  ctx.fillStyle = 'rgba(6,26,44,0.85)';
  roundRect(ctx, 1098, 326, 168, 168, 16); ctx.fill();
  ctx.strokeStyle = '#19c2b8'; ctx.lineWidth = 2;
  roundRect(ctx, 1098, 326, 168, 168, 16); ctx.stroke();
  text(ctx, 'TELL-TIDE', 1182, 348, 16, '#19c2b8', 'center', 900);
  text(ctx, 'READING', 1182, 370, 16, '#19c2b8', 'center', 900);
  wrapText(ctx, 'Face-up tell cards + intent. Counter it for +5.', 1182, 398, 146, 14, '#e8f6ff', 'center', 19);
  if (state.intent) {
    ctx.fillStyle = '#7c2d12';
    roundRect(ctx, 1114, 442, 136, 36, 18); ctx.fill();
    text(ctx, state.intent.icon + ' ' + state.intent.label, 1182, 461, 17, '#ffd94d', 'center', 900);
  }

  // captain hand across the top: backs, with tell cards face up
  const oppN = state.captainHand.length;
  const oppW = 76, oppH = 106;
  const oppSpan = Math.min(760, oppN * 92);
  const oppX0 = 640 - oppSpan / 2;
  state.captainHand.forEach((card, i) => {
    const cx = oppN === 1 ? 640 - oppW / 2 : oppX0 + (oppSpan - oppW) * (i / Math.max(1, oppN - 1));
    const rot = (i - (oppN - 1) / 2) * 0.045;
    const isTell = state.tells.some((c) => c.id === card.id);
    if (isTell) {
      drawCard(ctx, card, cx, 118, oppW, oppH, { rotate: rot, glow: true, trump: card.suit === state.trumpSuit });
      ctx.fillStyle = '#19c2b8';
      roundRect(ctx, cx + oppW / 2 - 30, 104, 60, 20, 10); ctx.fill();
      text(ctx, 'TELL', cx + oppW / 2, 114, 13, '#04201d', 'center', 900);
    } else {
      drawCardBack(ctx, cx, 118, oppW, oppH, rot);
    }
  });

  // centre trick: lead and follow, big
  const trickY = 268;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(640, trickY + 86, 300, 104, 0, 0, Math.PI * 2); ctx.fill();
  const lead = state.trick.lead;
  const follow = state.trick.follow;
  if (lead) {
    const lx = follow ? 512 : 576;
    drawCard(ctx, lead.card, lx, trickY, 128, 178, { rotate: -0.05, trump: lead.card.suit === state.trumpSuit });
    text(ctx, lead.owner === 'player' ? 'YOU LED' : captain.port.toUpperCase() + ' LED', lx + 64, trickY + 198, 15, '#ffe9b0', 'center', 900);
  }
  if (follow) {
    drawCard(ctx, follow.card, 672, trickY, 128, 178, { rotate: 0.05, trump: follow.card.suit === state.trumpSuit });
    text(ctx, follow.owner === 'player' ? 'YOU' : captain.port.toUpperCase(), 736, trickY + 198, 15, '#ffe9b0', 'center', 900);
  }
  if (!lead) {
    text(ctx, state.awaiting === 'player' ? 'Your lead — pick a card' : captain.name + ' is thinking…',
      640, trickY + 80, 26, '#ffe9b0', 'center', 800);
    wrapText(ctx, state.message, 640, trickY + 122, 560, 17, '#bfe3ff', 'center', 22);
  }

  // combo banner
  if (state.banner && performance.now() < state.bannerUntil) {
    ctx.fillStyle = 'rgba(124,45,18,0.92)';
    roundRect(ctx, 290, 238, 700, 44, 22); ctx.fill();
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2;
    roundRect(ctx, 290, 238, 700, 44, 22); ctx.stroke();
    text(ctx, state.banner, 640, 261, 21, '#ffd94d', 'center', 900);
  }

  // player score + life, giant, bottom-left of the table
  text(ctx, 'YOU', 262, 452, 15, '#a7f3d0', 'center', 900);
  text(ctx, String(state.playerScore), 262, 488, 46, '#ffffff', 'center', 900);
  text(ctx, '♥ ' + Math.max(0, state.playerLife), 262, 526, 30, '#2ee6a8', 'center', 900);
  lifeBar(ctx, 196, 544, 132, state.playerLife, 36, '#2ee6a8');
  drawCharmRow(ctx, state, 1100, 532);

  // hint line
  if (state.hint) {
    ctx.fillStyle = 'rgba(6,26,44,0.9)';
    roundRect(ctx, 330, 472, 620, 34, 17); ctx.fill();
    text(ctx, 'HINT: ' + state.hint.reason, 640, 490, 15, '#a7f3d0', 'center', 700);
  }

  // player hand: a fan of big readable cards
  const hand = state.playerHand;
  const cw = 112, ch = 156;
  const span = Math.min(820, hand.length * 118);
  const x0 = 640 - span / 2;
  hand.forEach((card, i) => {
    const cx = hand.length === 1 ? 640 - cw / 2 : x0 + (span - cw) * (i / Math.max(1, hand.length - 1));
    const lift = ui.selected === i ? -26 : (ui.hover === i ? -14 : 0);
    const legal = ui.legalIds.includes(card.id);
    drawCard(ctx, card, cx, 540 + lift, cw, ch, {
      rotate: (i - (hand.length - 1) / 2) * 0.03,
      selected: ui.selected === i,
      dim: ui.awaitingPlayer && !legal,
      trump: card.suit === state.trumpSuit,
    });
    text(ctx, String(i + 1), cx + cw / 2, 712, 15, '#ffe9b0', 'center', 900);
    zones.push({ kind: 'card', index: i, card, x: cx, y: 540 + lift, w: cw, h: ch });
  });

  drawParticles(ctx, state);
  return zones;
}

export function spawnParticles(state, x, y, color, count) {
  for (let i = 0; i < (count || 26); i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 4;
    state.particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 2,
      life: 1, color: color || '#ffd94d', size: 2 + Math.random() * 4,
    });
  }
}

function drawParticles(ctx, state) {
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const p of state.particles) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.life -= 0.02;
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
