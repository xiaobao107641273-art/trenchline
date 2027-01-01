// GLASSLANE — the lane you polish is the lane their stone can't leave.
// Sweeping is real curling physics: brooms warm and polish the pebble
// into a slick glass lane. Here the lane stays polished all end, so a
// later stone that touches it loses its grip and slides along the lane
// instead of curling to the button. The trailing team polishes a
// defensive lane in front of the house; the leader's next draw gets
// caught by the ice the loser left behind. The loser reshapes the ice.
// Real counts, shown on the cover and reconciled here:
// 4 ends, 12 stones an end (6 a team), 4 house rings, 2,400 ice
// pebbles, 3 polish depths, 18 degrees of lane capture.
export const BRAND = 'GLASSLANE';
export const TWIST = "the lane you polish is the lane their stone can't leave";
export const NUMBERS = '4 ends · 12 stones an end · 4 house rings · 2,400 ice pebbles · 3 polish depths · 18° lane capture';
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
