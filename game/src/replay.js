// replay.js — ghost trail of the last thrown stone: every slide leaves
// a fading dotted replay line, so a trench capture can be read back
// against the path the stone meant to take.
export class GhostTrail {
  constructor() { this.pts = []; }
  reset() { this.pts = []; }
  record(x, y) {
    const last = this.pts[this.pts.length - 1];
    if (!last || Math.hypot(x - last[0], y - last[1]) > 14) this.pts.push([x, y]);
    if (this.pts.length > 90) this.pts.shift();
  }
  draw(ctx) {
    this.pts.forEach(([x, y], i) => {
      ctx.fillStyle = `rgba(255,255,255,${0.14 + 0.5 * i / Math.max(1, this.pts.length)})`;
      ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill();
    });
  }
}
