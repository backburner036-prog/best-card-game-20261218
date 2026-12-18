// Nine harbour captains of the archipelago. Each one plays differently:
// aggression, trump love, hoarding high cards, and one named ability that
// bends a rule of the duel in their favour.
export const CAPTAINS = [
  { id: 'sunda', name: 'Captain Laras', port: 'Sunda Kelapa', x: 0.30, y: 0.62, life: 26,
    aggression: 0.35, trumpLove: 0.3, hoard: 0.4, favSuit: 'layar', hue: '#ff7a59',
    ability: 'Harbour Welcome', abilityText: 'First trick she loses costs her no life.',
    line: 'Every tide returns to Sunda Kelapa, sailor.' },
  { id: 'makassar', name: 'Captain Daeng', port: 'Makassar', x: 0.55, y: 0.58, life: 28,
    aggression: 0.55, trumpLove: 0.5, hoard: 0.3, favSuit: 'keris', hue: '#19c2b8',
    ability: 'Pinisi Pride', abilityText: 'His Layar Pinisi cards count +1 value.',
    line: 'My pinisi has outrun storms you cannot name.' },
  { id: 'banjarmasin', name: 'Captain Intan', port: 'Banjarmasin', x: 0.47, y: 0.42, life: 28,
    aggression: 0.4, trumpLove: 0.65, hoard: 0.55, favSuit: 'gong', hue: '#f2b63c',
    ability: 'River Diamond', abilityText: 'Twin Currents pays her +4 extra.',
    line: 'The river hides diamonds. I hide better cards.' },
  { id: 'surabaya', name: 'Captain Bimo', port: 'Surabaya', x: 0.40, y: 0.66, life: 30,
    aggression: 0.7, trumpLove: 0.4, hoard: 0.2, favSuit: 'gunung', hue: '#ef476f',
    ability: 'Hero Harbour', abilityText: 'Winning a trick by 6+ deals +2 life damage.',
    line: 'Surabaya does not blink. Neither do I.' },
  { id: 'palembang', name: 'Captain Sri', port: 'Palembang', x: 0.22, y: 0.48, life: 30,
    aggression: 0.45, trumpLove: 0.75, hoard: 0.6, favSuit: 'parang', hue: '#b07fe8',
    ability: 'Musi Patience', abilityText: 'She draws an extra Wind Card every draft.',
    line: 'The Musi is slow, sailor. So is my revenge.' },
  { id: 'banda', name: 'Captain Pala', port: 'Banda Neira', x: 0.78, y: 0.55, life: 32,
    aggression: 0.6, trumpLove: 0.55, hoard: 0.45, favSuit: 'gong', hue: '#ffd166',
    ability: 'Nutmeg Price', abilityText: 'Every Gong trick she wins pays +3 score.',
    line: 'Once, this island was worth more than Manhattan.' },
  { id: 'kupang', name: 'Captain Fina', port: 'Kupang', x: 0.66, y: 0.78, life: 32,
    aggression: 0.8, trumpLove: 0.35, hoard: 0.15, favSuit: 'keris', hue: '#2ee6a8',
    ability: 'Dry Wind', abilityText: 'Needle Thread pays her double.',
    line: 'Kupang wind cuts. Watch your sails.' },
  { id: 'manado', name: 'Captain Rian', port: 'Manado', x: 0.62, y: 0.30, life: 34,
    aggression: 0.65, trumpLove: 0.8, hoard: 0.5, favSuit: 'gunung', hue: '#ff5d8f',
    ability: 'Volcano Watch', abilityText: 'His Gunung Api trump cannot be Needle-Threaded.',
    line: 'Lokons shadow falls on careless players.' },
  { id: 'jayapura', name: 'Captain Yos', port: 'Jayapura', x: 0.90, y: 0.42, life: 38,
    aggression: 0.85, trumpLove: 0.7, hoard: 0.35, favSuit: 'layar', hue: '#4cc9f0',
    ability: 'First Sunrise', abilityText: 'He leads every contract trick; Counter-Tide pays half.',
    line: 'The sun rises on Jayapura first. So does defeat.' },
];

export function captainByIndex(i) {
  return CAPTAINS[Math.max(0, Math.min(CAPTAINS.length - 1, i))];
}
