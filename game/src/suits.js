// The five suits of Layar Pinisi. Every suit is told apart by colour AND by
// a big shape, never by text alone, so a card reads at thumbnail size.
export const SUITS = [
  { id: 'keris',  name: 'Keris',        shape: 'diamond', color: '#19c2b8', dark: '#0a5f5a', ink: '#06302e',
    motto: 'The wavy blade slips between guards.' },
  { id: 'gong',   name: 'Gong',         shape: 'circle',  color: '#f2b63c', dark: '#8a5a08', ink: '#4a3003',
    motto: 'One deep note settles every argument.' },
  { id: 'parang', name: 'Parang',       shape: 'wave',    color: '#b07fe8', dark: '#5b2d96', ink: '#2e1452',
    motto: 'Batik waves that never break their rhythm.' },
  { id: 'layar',  name: 'Layar Pinisi', shape: 'sail',    color: '#ff7a59', dark: '#9c3517', ink: '#521a08',
    motto: 'Seven sails lean into the monsoon wind.' },
  { id: 'gunung', name: 'Gunung Api',   shape: 'flame',   color: '#ef476f', dark: '#8c1d3f', ink: '#4d0e22',
    motto: 'The volcano keeps its own counsel, then speaks.' },
];

export function suitById(id) {
  return SUITS.find((s) => s.id === id) || SUITS[0];
}

export function suitIndex(id) {
  return SUITS.findIndex((s) => s.id === id);
}

// Draw one suit glyph centred on (x, y) with radius r. Pure canvas paths,
// drawn by code: no borrowed art anywhere in the game.
export function drawSuitGlyph(ctx, suit, x, y, r, fill) {
  ctx.save();
  ctx.fillStyle = fill || suit.color;
  ctx.strokeStyle = fill || suit.color;
  ctx.lineWidth = Math.max(2, r * 0.16);
  ctx.lineJoin = 'round';
  if (suit.shape === 'diamond') {
    // Keris: a tall wavy diamond blade with a guard bar.
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.55, y - r * 0.35, x + r * 0.34, y + r * 0.28);
    ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.62, x, y + r * 0.78);
    ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.62, x - r * 0.34, y + r * 0.28);
    ctx.quadraticCurveTo(x - r * 0.55, y - r * 0.35, x, y - r);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - r * 0.62, y + r * 0.86);
    ctx.lineTo(x + r * 0.62, y + r * 0.86);
    ctx.stroke();
  } else if (suit.shape === 'circle') {
    // Gong: concentric rings around a raised boss.
    ctx.beginPath(); ctx.arc(x, y, r * 0.92, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(x, y, r * 0.66, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath(); ctx.arc(x, y, r * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill();
  } else if (suit.shape === 'wave') {
    // Parang: three stacked batik waves.
    for (let row = -1; row <= 1; row++) {
      ctx.beginPath();
      const yy = y + row * r * 0.52;
      ctx.moveTo(x - r, yy);
      ctx.bezierCurveTo(x - r * 0.5, yy - r * 0.55, x - r * 0.18, yy + r * 0.4, x + r * 0.22, yy - r * 0.1);
      ctx.bezierCurveTo(x + r * 0.55, yy - r * 0.5, x + r * 0.8, yy + r * 0.15, x + r, yy - r * 0.28);
      ctx.stroke();
    }
  } else if (suit.shape === 'sail') {
    // Layar Pinisi: the great fore-and-aft sail over a hull line.
    ctx.beginPath();
    ctx.moveTo(x - r * 0.15, y - r);
    ctx.quadraticCurveTo(x + r * 0.95, y - r * 0.25, x + r * 0.72, y + r * 0.55);
    ctx.lineTo(x - r * 0.15, y + r * 0.55);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - r * 0.32, y - r * 0.72);
    ctx.quadraticCurveTo(x - r * 0.95, y - r * 0.1, x - r * 0.8, y + r * 0.55);
    ctx.lineTo(x - r * 0.32, y + r * 0.55);
    ctx.closePath();
    ctx.globalAlpha = 0.65; ctx.fill(); ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.moveTo(x - r, y + r * 0.82);
    ctx.quadraticCurveTo(x, y + r * 1.08, x + r, y + r * 0.82);
    ctx.stroke();
  } else {
    // Gunung Api: a flame over a cone.
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.bezierCurveTo(x + r * 0.62, y - r * 0.3, x + r * 0.72, y + r * 0.18, x + r * 0.4, y + r * 0.5);
    ctx.bezierCurveTo(x + r * 0.18, y + r * 0.72, x - r * 0.18, y + r * 0.72, x - r * 0.4, y + r * 0.5);
    ctx.bezierCurveTo(x - r * 0.72, y + r * 0.18, x - r * 0.5, y - r * 0.42, x, y - r);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - r, y + r * 0.95);
    ctx.lineTo(x - r * 0.3, y + r * 0.42);
    ctx.lineTo(x + r * 0.3, y + r * 0.42);
    ctx.lineTo(x + r, y + r * 0.95);
    ctx.closePath();
    ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.restore();
}
