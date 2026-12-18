// Twelve passive charms. You start each duel with three, earn more by
// winning harbours, and every charm bends scoring in a way you can plan
// around before you play a card.
export const CHARMS = [
  { id: 'lentera',   name: 'Harbour Lantern', icon: 'lantern', text: 'Counter-Tide pays +3 extra.' },
  { id: 'keris-ch',  name: 'Pocket Keris',    icon: 'diamond', text: 'Keris tricks you win pay +2.' },
  { id: 'gong-ch',   name: 'Pocket Gong',     icon: 'circle',  text: 'Gong tricks you win pay +2.' },
  { id: 'parang-ch', name: 'Parang Sash',     icon: 'wave',    text: 'Parang tricks you win pay +2.' },
  { id: 'layar-ch',  name: 'Spare Sail',      icon: 'sail',    text: 'Layar tricks you win pay +2.' },
  { id: 'api-ch',    name: 'Ember Stone',     icon: 'flame',   text: 'Gunung Api tricks you win pay +2.' },
  { id: 'twin-ch',   name: 'Twin Currents Charm', icon: 'twin', text: 'Twin Currents pays double.' },
  { id: 'needle-ch', name: 'Golden Needle',   icon: 'needle',  text: 'Needle Thread pays +4 extra.' },
  { id: 'harbour-ch', name: 'Harbour Seal',   icon: 'seal',    text: 'Harbour Set pays +6 extra.' },
  { id: 'wind-ch',   name: 'Monsoon Fan',     icon: 'fan',     text: 'Draft offers 4 Wind Cards, not 3.' },
  { id: 'life-ch',   name: 'Jamu Flask',      icon: 'flask',   text: 'Start each duel with +6 life.' },
  { id: 'tell-ch',   name: 'Spyglass',        icon: 'glass',   text: 'Expert mode still shows 2 tell cards.' },
];

export function charmById(id) {
  return CHARMS.find((c) => c.id === id) || CHARMS[0];
}

export function hasCharm(owned, id) {
  return owned.includes(id);
}

// Score bonus a charm set grants for one won trick. Kept here so the
// trick scorer and the hint engine always agree with each other.
export function charmBonus(owned, trickCard, combos) {
  let bonus = 0;
  const suitCharm = { keris: 'keris-ch', gong: 'gong-ch', parang: 'parang-ch', layar: 'layar-ch', gunung: 'api-ch' };
  if (hasCharm(owned, suitCharm[trickCard.suit])) bonus += 2;
  if (combos.includes('twin') && hasCharm(owned, 'twin-ch')) bonus += 6;
  if (combos.includes('needle') && hasCharm(owned, 'needle-ch')) bonus += 4;
  if (combos.includes('harbour') && hasCharm(owned, 'harbour-ch')) bonus += 6;
  if (combos.includes('counter') && hasCharm(owned, 'lentera')) bonus += 3;
  return bonus;
}
