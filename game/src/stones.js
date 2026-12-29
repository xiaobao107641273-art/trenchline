// stones.js — stone physics: slide, curl from handle spin, friction,
// elastic take-outs, hog-line and out-of-play removal.
import { SHEET, HOUSE, STONE_R, TEAMS } from './config.js';

let nextId = 1;
export function makeStone(team, x, y) {
  return { id: nextId++, team, x, y, vx: 0, vy: 0, spin: 0, angle: 0, live: true, thrown: false, inTrench: -1 };
}
export const speed = s => Math.hypot(s.vx, s.vy);

export function stepStones(stones, trenches, sweepingId, now, dt) {
  for (const s of stones) {
    if (!s.live || speed(s) < 4) { if (s.live) { s.vx = 0; s.vy = 0; } continue; }
    const sp = speed(s);
    // curl: spin bends the line, stronger as the stone slows
    const curl = s.spin * 26 * Math.min(1, 160 / Math.max(sp, 40));
    s.vx += (-s.vy / sp) * curl * dt; s.vy += (s.vx / sp) * curl * dt;
    trenches.capture(s, now);
    const swept = s.id === sweepingId;
    const fric = swept ? 26 : 74; // sweeping keeps the stone running
    const ns = Math.max(0, speed(s) - fric * dt);
    if (speed(s) > 0) { s.vx *= ns / speed(s); s.vy *= ns / speed(s); }
    s.x += s.vx * dt; s.y += s.vy * dt;
    s.angle += s.spin * dt * 2.2;
    if (swept) trenches.carve(s.x, s.y, s.vx, s.vy, s.team, s.id, now);
    if (s.x > SHEET.x + SHEET.w - 6 || s.y < SHEET.y + 4 || s.y > SHEET.y + SHEET.h - 4 || s.x < SHEET.x - 30)
      s.live = false;
  }
  // elastic collisions (equal mass): take-outs swap the normal component
  for (let i = 0; i < stones.length; i++) for (let j = i + 1; j < stones.length; j++) {
    const a = stones[i], b = stones[j];
    if (!a.live || !b.live) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d === 0 || d >= STONE_R * 2) continue;
    const nx = dx / d, ny = dy / d, push = (STONE_R * 2 - d) / 2;
    a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
    const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (rel < 0) {
      const imp = -rel * 0.94;
      a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny;
      a.spin *= 0.6; b.spin = a.spin;
    }
  }
}
export function drawStone(ctx, s, highlight) {
  if (!s.live) return;
  const t = TEAMS[s.team];
  ctx.fillStyle = 'rgba(20,50,70,.35)';
  ctx.beginPath(); ctx.ellipse(s.x + 4, s.y + 6, STONE_R, STONE_R * 0.82, 0, 0, 7); ctx.fill();
  const g = ctx.createRadialGradient(s.x - 6, s.y - 7, 3, s.x, s.y, STONE_R + 2);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#c9d6de'); g.addColorStop(1, '#7e97a6');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R, 0, 7); ctx.fill();
  ctx.strokeStyle = '#546b7a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = t.main; ctx.beginPath(); ctx.arc(s.x, s.y, 11.5, 0, 7); ctx.fill();
  ctx.fillStyle = t.dark; ctx.beginPath(); ctx.arc(s.x, s.y, 11.5, Math.PI * 0.15, Math.PI * 0.85); ctx.fill();
  // handle, rotated by spin so curl reads on screen
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.angle);
  ctx.strokeStyle = t.light; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, 7); ctx.fill();
  ctx.restore();
  if (highlight) {
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R + 6, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  }
}
export const distToButton = s => Math.hypot(s.x - HOUSE.x, s.y - HOUSE.y);
