// main.js — GLASSLANE game loop and input. Mouse aims, wheel sets
// weight, A/D sets curl, click/Space throws, holding sweeps and polishes.
import { HACK, TEAMS } from './config.js';
import { Trenches } from './brush.js';
import { makeStone, stepStones, speed } from './stones.js';
import { Match } from './ends.js';
import { planThrow } from './ai.js';
import { draw } from './render.js';
import { applyShot } from './shots.js';
import { GhostTrail } from './replay.js';
import { captureLine, settleLine, throwLine } from './commentary.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const match = new Match();
const g = {
  stones: [], trenches: new Trenches(), aimAngle: 0, power: 455, spin: 0.6,
  moving: null, sweeping: false, aiTimer: 0, aiSweep: false, trail: new GhostTrail(), captured: false,
  get end() { return match.end; }, set end(v) { match.end = v; },
  get score() { return match.score; }, set score(v) { match.score = v; },
  get hammer() { return match.hammer; }, set hammer(v) { match.hammer = v; },
  get thrown() { return match.thrown; }, set thrown(v) { match.thrown = v; },
  get turn() { return match.turn; }, set turn(v) { match.turn = v; },
  get phase() { return match.phase; },
  set phase(v) { match.phase = v; },
  get message() { return match.message; }, set message(v) { match.message = v; },
  get endScores() { return match.endScores; }, set endScores(v) { match.endScores = v; },
  get lastResult() { return match.lastResult; }, set lastResult(v) { match.lastResult = v; },
};
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(g, Number(shot));
else { match.turn = 1; g.aiTimer = 1.2; match.message = 'GOLD throws first. Watch their lane — then polish yours.'; }

let mouseDown = false, spaceDown = false;
canvas.addEventListener('mousemove', e => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * 1280 / r.width, y = (e.clientY - r.top) * 720 / r.height;
  if (match.phase === 'aim' && match.turn === 0)
    g.aimAngle = Math.max(-0.22, Math.min(0.22, Math.atan2(y - HACK.y, Math.max(x - HACK.x, 60))));
});
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  g.power = Math.max(250, Math.min(640, g.power - Math.sign(e.deltaY) * 14));
}, { passive: false });
canvas.addEventListener('mousedown', () => { mouseDown = true; tryThrow(); });
addEventListener('mouseup', () => mouseDown = false);
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === ' ') { spaceDown = true; tryThrow(); e.preventDefault(); }
  if (k === 'a' || k === 'q') g.spin = Math.max(-1, g.spin - 0.15);
  if (k === 'd' || k === 'e') g.spin = Math.min(1, g.spin + 0.15);
  if (k === 'arrowup') g.power = Math.min(640, g.power + 12);
  if (k === 'arrowdown') g.power = Math.max(250, g.power - 12);
  if (k === 'r') location.reload();
  if ((k === 'n' || k === 'enter') && match.phase === 'end-over') startNextEnd();
});
addEventListener('keyup', e => { if (e.key === ' ') spaceDown = false; });
canvas.addEventListener('click', () => { if (match.phase === 'end-over') startNextEnd(); });

function tryThrow() {
  if (shot || match.phase !== 'aim' || match.turn !== 0) return;
  throwStone(0, g.aimAngle, g.power, g.spin);
}
function throwStone(team, angle, power, spin) {
  const s = makeStone(team, HACK.x, HACK.y);
  s.thrown = true; s.vx = Math.cos(angle) * power; s.vy = Math.sin(angle) * power; s.spin = spin;
  g.stones.push(s); g.moving = s; g.trail.reset(); g.captured = false; match.thrown[team]++; match.phase = 'sliding';
  match.message = throwLine(team, 'draw');
}
function startNextEnd() {
  match.nextEnd(); g.stones = []; g.trenches = new Trenches(); g.moving = null;
  if (match.turn === 1) g.aiTimer = 1.0;
}
let last = performance.now(), now = 0;
function frame(t) {
  const dt = Math.min(0.033, (t - last) / 1000); last = t; now += dt;
  if (!shot) update(dt);
  draw(ctx, g);
  requestAnimationFrame(frame);
}
function update(dt) {
  if (match.phase === 'aim' && match.turn === 1) {
    g.aiTimer -= dt;
    if (g.aiTimer <= 0) {
      const plan = planThrow(g.stones, g.trenches, match.stonesLeft, match.score[1] - match.score[0]);
      g.aiSweep = plan.sweep;
      throwStone(1, plan.angle, plan.power, plan.spin);
      match.message = `GOLD plays a ${plan.kind}.`;
    }
  }
  if (match.phase === 'sliding') {
    const anyMoving = g.stones.some(s => s.live && speed(s) >= 4);
    g.sweeping = !!(g.moving && speed(g.moving) >= 4 &&
      ((g.moving.team === 0 && (mouseDown || spaceDown)) || (g.moving.team === 1 && g.aiSweep)));
    stepStones(g.stones, g.trenches, g.sweeping ? g.moving.id : -1, now, dt);
    if (g.moving && g.moving.live) {
      g.trail.record(g.moving.x, g.moving.y);
      if (!g.captured && g.moving.inTrench >= 0 && g.moving.inTrench !== g.moving.team) {
        g.captured = true;
        match.message = captureLine(g.moving.team, g.moving.inTrench);
      }
    }
    if (!anyMoving && g.stones.every(s => !s.live || speed(s) < 4)) settle();
  } else g.sweeping = false;
}
function settle() {
  // hog-line rule: a stone that never crossed the far hog line is removed
  if (g.moving && g.moving.live && g.moving.x < 852) {
    g.moving.live = false;
    match.message = `${TEAMS[g.moving.team].name} stone hogged — removed.`;
  }
  g.moving = null;
  if (match.endDone) {
    const r = match.finishEnd(g.stones);
    match.message = settleLine(r, match.score, match.phase);
  } else {
    match.nextTurn(); match.phase = 'aim';
    if (match.turn === 1) { g.aiTimer = 0.9; match.message = 'GOLD to throw. Your glass lane is waiting for them.'; }
    else match.message = 'Your throw — draw, take out, or polish a slicker lane.';
  }
}
requestAnimationFrame(frame);
