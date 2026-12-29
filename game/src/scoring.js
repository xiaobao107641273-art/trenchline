// scoring.js — an end scores for the team holding shot stone: one point
// per stone closer to the button than the opponent's best.
import { HOUSE } from './config.js';
import { distToButton } from './stones.js';

export function scoreEnd(stones) {
  const inHouse = stones.filter(s => s.live && distToButton(s) <= HOUSE.rings[0] + 17)
    .sort((a, b) => distToButton(a) - distToButton(b));
  if (!inHouse.length) return { team: -1, points: 0, shot: null, counted: [] };
  const team = inHouse[0].team;
  const counted = [];
  for (const s of inHouse) { if (s.team !== team) break; counted.push(s); }
  return { team, points: counted.length, shot: inHouse[0], counted };
}
export function shotStone(stones) {
  const live = stones.filter(s => s.live).sort((a, b) => distToButton(a) - distToButton(b));
  return live[0] || null;
}
