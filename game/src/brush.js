// brush.js — ice memory. Sweeping polishes a glass lane into the
// pebble; lanes persist for the whole end at 3 polish depths. A stone
// touching a lane loses grip and is captured along it (up to 18
// degrees of deflection), whoever polished it.
import { TEAMS, TRENCH_DEPTHS, DEFLECT_DEG } from './config.js';

export class Trenches {
  constructor() { this.segs = []; }
  carve(x, y, dx, dy, team, stoneId, now) {
    const last = this.segs[this.segs.length - 1];
    if (last && last.stoneId === stoneId && Math.hypot(x - last.x2, y - last.y2) < 16) {
      last.depth = Math.min(TRENCH_DEPTHS, last.depth + 0.34); return;
    }
    const m = Math.hypot(dx, dy) || 1;
    this.segs.push({ x1: x - dx / m * 15, y1: y - dy / m * 15, x2: x + dx / m * 15, y2: y + dy / m * 15, team, stoneId, born: now, depth: 1 });
  }
  // Capture: blend the stone's heading toward the groove it is crossing.
  capture(stone, now) {
    let best = null, bd = 20;
    for (const s of this.segs) {
      if (s.stoneId === stone.id && now - s.born < 1.4) continue;
      const d = distToSeg(stone.x, stone.y, s);
      if (d < bd) { bd = d; best = s; }
    }
    if (!best) return null;
    const sp = Math.hypot(stone.vx, stone.vy); if (sp < 12) return null;
    let gx = best.x2 - best.x1, gy = best.y2 - best.y1;
    const gm = Math.hypot(gx, gy) || 1; gx /= gm; gy /= gm;
    if (gx * stone.vx + gy * stone.vy < 0) { gx = -gx; gy = -gy; }
    const k = 0.028 * best.depth; // deeper polish, harder capture
    let nx = stone.vx / sp * (1 - k) + gx * k, ny = stone.vy / sp * (1 - k) + gy * k;
    const nm = Math.hypot(nx, ny) || 1;
    const boost = 1 + 0.0016 * best.depth; // glass lane runs faster
    stone.vx = nx / nm * sp * boost; stone.vy = ny / nm * sp * boost;
    stone.inTrench = best.team;
    return best;
  }
  draw(ctx) {
    // A polished glass lane, not a pipe: a wide translucent ribbon of
    // melted pebble with a bright sheen streak down its middle and a
    // faint team tint at the edges marking who polished it. Deeper
    // polish = wider, glossier, harder to leave.
    for (const s of this.segs) {
      const t = TEAMS[s.team];
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.30 + s.depth * 0.07;
      ctx.strokeStyle = '#1d9fd8'; ctx.lineWidth = 20 + s.depth * 7;
      seg(ctx, s);
      ctx.globalAlpha = 0.36 + s.depth * 0.07;
      ctx.strokeStyle = '#6fd2ff'; ctx.lineWidth = 11 + s.depth * 4;
      seg(ctx, s);
      ctx.globalAlpha = 0.75;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
      seg(ctx, s, -3.5); // sheen streak, offset like light on glass
      ctx.globalAlpha = 0.7; ctx.strokeStyle = t.main; ctx.lineWidth = 2;
      seg(ctx, s, -10 - s.depth * 3.4); seg(ctx, s, 10 + s.depth * 3.4);
      ctx.globalAlpha = 1;
      // melt sparkles frozen along the lane edge
      const dx = s.x2 - s.x1, dy = s.y2 - s.y1, m = Math.hypot(dx, dy) || 1;
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      for (let i = 0; i < 3; i++) {
        const f = (i + 0.5) / 3, side = i % 2 ? 1 : -1;
        const cx = s.x1 + dx * f - dy / m * side * (12 + s.depth * 3);
        const cy = s.y1 + dy * f + dx / m * side * (12 + s.depth * 3);
        ctx.beginPath(); ctx.arc(cx, cy, 1.6 + (i % 2), 0, 7); ctx.fill();
      }
    }
  }
}
function seg(ctx, s, off = 0) {
  const dx = s.x2 - s.x1, dy = s.y2 - s.y1, m = Math.hypot(dx, dy) || 1;
  const px = -dy / m * off, py = dx / m * off;
  ctx.beginPath(); ctx.moveTo(s.x1 + px, s.y1 + py); ctx.lineTo(s.x2 + px, s.y2 + py); ctx.stroke();
}
export function distToSeg(x, y, s) {
  const dx = s.x2 - s.x1, dy = s.y2 - s.y1, L2 = dx * dx + dy * dy || 1;
  let t = ((x - s.x1) * dx + (y - s.y1) * dy) / L2; t = Math.max(0, Math.min(1, t));
  return Math.hypot(x - (s.x1 + t * dx), y - (s.y1 + t * dy));
}
export { DEFLECT_DEG };
