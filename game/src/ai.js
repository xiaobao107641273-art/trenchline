// ai.js — GOLD skip: draws to the button, takes out RED shot stone when
// it sits in the house, guards when ahead. Aims around RED glass lanes.
import { HOUSE, HACK } from './config.js';
import { distToButton } from './stones.js';

// GOLD skip personalities: patient when ahead (guards, soft draws),
// desperate when behind (take-outs, harder weight, more curl).
export const SKIP_PERSONALITIES = {
  patient: { power: 0.98, curl: 0.55, sweep: 0.55 },
  balanced: { power: 1.0, curl: 0.75, sweep: 0.72 },
  desperate: { power: 1.07, curl: 1.0, sweep: 0.92 },
};
export function personalityFor(scoreDiff) {
  return scoreDiff > 1 ? SKIP_PERSONALITIES.patient
    : scoreDiff < -1 ? SKIP_PERSONALITIES.desperate : SKIP_PERSONALITIES.balanced;
}
export function planThrow(stones, trenches, stonesLeft, scoreDiff) {
  const persona = personalityFor(scoreDiff);
  const reds = stones.filter(s => s.live && s.team === 0 && distToButton(s) < 175)
    .sort((a, b) => distToButton(a) - distToButton(b));
  const golds = stones.filter(s => s.live && s.team === 1 && distToButton(s) < 175);
  let tx = HOUSE.x, ty = HOUSE.y, kind = 'draw';
  if (reds.length && (!golds.length || distToButton(reds[0]) < distToButton(golds[0]))) {
    if (distToButton(reds[0]) < 95 && stonesLeft > 1) { tx = reds[0].x; ty = reds[0].y; kind = 'take-out'; }
    else { tx = HOUSE.x + 26; ty = HOUSE.y + (reds[0].y > HOUSE.y ? -34 : 34); kind = 'draw'; }
  } else if (golds.length && scoreDiff > 0) {
    tx = HOUSE.x - 205; ty = HOUSE.y + (golds[0].y > HOUSE.y ? 26 : -26); kind = 'guard';
  }
  // steer the aim point away from RED polished lanes crossing the draw
  for (const s of trenches.segs) {
    if (s.team !== 0) continue;
    const mx = (s.x1 + s.x2) / 2, my = (s.y1 + s.y2) / 2;
    if (mx > 560 && mx < HOUSE.x && Math.abs(my - ty) < 60) ty += my > ty ? -46 : 46;
  }
  const dx = tx - HACK.x, dy = ty - HACK.y, dist = Math.hypot(dx, dy);
  const err = (Math.random() - 0.5) * 0.016;
  const angle = Math.atan2(dy, dx) + err;
  // friction 74 px/s^2: v = sqrt(2*a*d), take-outs hit harder
  let power = Math.sqrt(2 * 74 * dist) * (kind === 'take-out' ? 1.34 : kind === 'guard' ? 0.94 : 1.015);
  power *= persona.power * (1 + (Math.random() - 0.5) * 0.035);
  return { angle, power, spin: (Math.random() < 0.5 ? -1 : 1) * persona.curl * (0.6 + Math.random() * 0.4), kind, sweep: Math.random() < persona.sweep };
}
