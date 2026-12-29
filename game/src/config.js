// TRENCHLINE — your broom digs the trench their stone falls into.
// Every sweep carves a permanent groove in the ice. Later stones that
// cross a groove get captured and channelled along it, so the trailing
// team digs a defensive trench in front of the house and the leader's
// next draw veers down the line the loser laid.
// Real counts, shown on the cover and reconciled here:
// 4 ends, 12 stones an end (6 a team), 4 house rings, 2,400 ice
// pebbles, 3 trench depths, 18 degrees of trench deflection.
export const BRAND = 'TRENCHLINE';
export const TWIST = 'your broom digs the trench their stone falls into';
export const NUMBERS = '4 ends · 12 stones an end · 4 house rings · 2,400 ice pebbles · 3 trench depths · 18° trench deflection';
export const ENDS = 4;
export const STONES_PER_TEAM = 6;
export const HOUSE_RINGS = 4;
export const PEBBLES = 2400;
export const TRENCH_DEPTHS = 3;
export const DEFLECT_DEG = 18;
export const W = 1280, H = 720;
export const SHEET = { x: 64, y: 148, w: 1152, h: 448 };
export const HOUSE = { x: 1006, y: 372, rings: [152, 112, 72, 32] };
export const HACK = { x: 168, y: 372 };
export const STONE_R = 17;
export const TEAMS = [
  { id: 0, name: 'RED', main: '#d93636', dark: '#8f1d1d', light: '#ff7a6b' },
  { id: 1, name: 'GOLD', main: '#e8a812', dark: '#96690a', light: '#ffd35c' },
];
