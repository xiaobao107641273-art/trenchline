// render.js — HUD (end, hammer, score always on screen), aim line with
// predicted curl, sweepers with brooms, scoreboard settlement panel.
import { BRAND, TWIST, NUMBERS, TEAMS, ENDS, STONES_PER_TEAM, HOUSE, HACK } from './config.js';
import { drawSheet } from './sheet.js';
import { drawStone } from './stones.js';
import { shotStone } from './scoring.js';

export function draw(ctx, g) {
  drawSheet(ctx);
  g.trenches.draw(ctx);
  const shot = shotStone(g.stones);
  for (const s of g.stones) drawStone(ctx, s, shot && s.id === shot.id && g.phase !== 'aim');
  if (g.phase === 'aim' && g.turn === 0) drawAim(ctx, g);
  if (g.moving) drawSweepers(ctx, g.moving, g.sweeping);
  drawHud(ctx, g);
  if (g.phase === 'end-over' || g.phase === 'match-over') drawScoreboard(ctx, g);
}
function drawAim(ctx, g) {
  // predicted path with curl, dotted
  let x = HACK.x, y = HACK.y;
  let vx = Math.cos(g.aimAngle) * g.power, vy = Math.sin(g.aimAngle) * g.power;
  ctx.fillStyle = 'rgba(217,54,54,.85)';
  for (let i = 0; i < 90; i++) {
    const sp = Math.hypot(vx, vy); if (sp < 30) break;
    const curl = g.spin * 26 * Math.min(1, 160 / Math.max(sp, 40));
    vx += (-vy / sp) * curl * 0.06; vy += (vx / sp) * curl * 0.06;
    const ns = Math.max(0, sp - 74 * 0.06); vx *= ns / sp; vy *= ns / sp;
    x += vx * 0.06; y += vy * 0.06;
    if (i % 3 === 0) { ctx.beginPath(); ctx.arc(x, y, 4.5 - i * 0.025, 0, 7); ctx.fill(); }
  }
  ctx.strokeStyle = '#d93636'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, 19, 0, 7); ctx.stroke();
  drawStone(ctx, { x: HACK.x, y: HACK.y, team: 0, angle: 0, live: true }, true);
}
function drawSweepers(ctx, s, active) {
  for (const side of [-1, 1]) {
    const x = s.x + 26, y = s.y + side * 34, t = TEAMS[s.team];
    ctx.fillStyle = 'rgba(20,50,70,.3)';
    ctx.beginPath(); ctx.ellipse(x + 3, y + 16, 13, 5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = t.main; ctx.beginPath(); ctx.roundRect(x - 9, y - 12, 18, 26, 7); ctx.fill();
    ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(x, y - 19, 8, 0, 7); ctx.fill();
    ctx.fillStyle = t.dark; ctx.beginPath(); ctx.arc(x, y - 22, 8, Math.PI, 0); ctx.fill();
    const sway = active ? Math.sin(performance.now() / 55 + side) * 9 : 0;
    ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 4, y + 2); ctx.lineTo(s.x + 14 + sway, s.y + side * 12); ctx.stroke();
    ctx.strokeStyle = '#e8c85a'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(s.x + 8 + sway, s.y + side * 12); ctx.lineTo(s.x + 22 + sway, s.y + side * 12); ctx.stroke();
  }
  if (active) {
    ctx.font = '900 21px system-ui'; ctx.textAlign = 'center';
    ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(14,42,58,.8)'; ctx.lineWidth = 4;
    ctx.strokeText('SWEEPING — DIGGING THE TRENCH', s.x + 6, s.y - 74);
    ctx.fillText('SWEEPING — DIGGING THE TRENCH', s.x + 6, s.y - 74);
  }
}
export function drawHud(ctx, g) {
  ctx.fillStyle = 'rgba(10,32,46,.92)'; ctx.fillRect(0, 0, 1280, 108);
  ctx.textAlign = 'left';
  ctx.font = '900 44px system-ui'; ctx.fillStyle = '#fff';
  ctx.fillText(BRAND, 28, 50);
  ctx.font = 'italic 700 20px system-ui'; ctx.fillStyle = '#ffd35c';
  ctx.fillText(TWIST, 30, 82);
  ctx.font = '600 15px system-ui'; ctx.fillStyle = '#9fc6da';
  ctx.fillText(NUMBERS, 30, 102);
  // end / hammer / score block, always visible
  const bx = 806;
  ctx.fillStyle = 'rgba(255,255,255,.08)';
  ctx.beginPath(); ctx.roundRect(bx, 12, 446, 86, 12); ctx.fill();
  ctx.font = '800 19px system-ui'; ctx.fillStyle = '#9fc6da'; ctx.textAlign = 'left';
  ctx.fillText(`END ${g.end} / ${ENDS}`, bx + 18, 40);
  ctx.fillStyle = TEAMS[g.hammer].light;
  ctx.fillText(`🔨 HAMMER: ${TEAMS[g.hammer].name}`, bx + 150, 40);
  ctx.font = '900 34px system-ui';
  ctx.fillStyle = TEAMS[0].light; ctx.fillText(`RED ${g.score[0]}`, bx + 18, 84);
  ctx.fillStyle = '#fff'; ctx.fillText('—', bx + 168, 84);
  ctx.fillStyle = TEAMS[1].light; ctx.fillText(`${g.score[1]} GOLD`, bx + 206, 84);
  // stones remaining pips
  for (let team = 0; team < 2; team++)
    for (let i = 0; i < STONES_PER_TEAM; i++) {
      ctx.fillStyle = i < STONES_PER_TEAM - g.thrown[team] ? TEAMS[team].main : 'rgba(255,255,255,.18)';
      ctx.beginPath(); ctx.arc(bx + 356 + i * 15, 30 + team * 22, 6, 0, 7); ctx.fill();
    }
  // bottom bar: message + power/curl meters
  ctx.fillStyle = 'rgba(10,32,46,.92)'; ctx.fillRect(0, 648, 1280, 72);
  ctx.textAlign = 'left'; ctx.font = '700 21px system-ui'; ctx.fillStyle = '#fff';
  ctx.fillText(g.message, 28, 682);
  ctx.font = '600 15px system-ui'; ctx.fillStyle = '#9fc6da';
  ctx.fillText('Mouse aim · wheel/↑↓ weight · A/D curl · click/Space throw · hold to sweep & dig · R restart', 28, 706);
  if (g.phase === 'aim' && g.turn === 0) {
    meter(ctx, 900, 664, 150, (g.power - 240) / 420, '#d93636', 'WEIGHT');
    meter(ctx, 1080, 664, 150, (g.spin + 1) / 2, '#2e6fb7', g.spin < 0 ? 'CURL ◀' : 'CURL ▶');
  }
}
function meter(ctx, x, y, w, f, col, label) {
  ctx.font = '800 13px system-ui'; ctx.fillStyle = '#9fc6da'; ctx.textAlign = 'left';
  ctx.fillText(label, x, y - 4);
  ctx.fillStyle = 'rgba(255,255,255,.15)';
  ctx.beginPath(); ctx.roundRect(x, y + 2, w, 13, 6); ctx.fill();
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.roundRect(x, y + 2, w * Math.max(0, Math.min(1, f)), 13, 6); ctx.fill();
}
function drawScoreboard(ctx, g) {
  ctx.fillStyle = 'rgba(8,26,38,.78)'; ctx.fillRect(0, 108, 1280, 540);
  const x = 340, y = 178, w = 600, h = 368;
  ctx.fillStyle = '#f4fbff'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#2e6fb7'; ctx.lineWidth = 4; ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = '#173a4d';
  ctx.font = '900 36px system-ui';
  const r = g.lastResult;
  ctx.fillText(g.phase === 'match-over'
    ? (g.score[0] === g.score[1] ? 'MATCH DRAWN' : `${g.score[0] > g.score[1] ? 'RED' : 'GOLD'} WINS THE MATCH`)
    : (r.team < 0 ? `END ${g.end} BLANKED` : `${TEAMS[r.team].name} SCORES ${r.points}`), 640, y + 58);
  ctx.font = '700 19px system-ui'; ctx.fillStyle = '#4a6b7d';
  ctx.fillText(r.team < 0 ? 'No stone in the house. Hammer stays.' :
    `${r.points} stone${r.points > 1 ? 's' : ''} closer than the best ${TEAMS[1 - r.team].name} stone. Hammer passes.`, 640, y + 90);
  // per-end table
  ctx.font = '800 20px system-ui';
  const cols = [470, 640, 810];
  ctx.fillStyle = '#173a4d'; ctx.fillText('END', cols[0], y + 140);
  ctx.fillStyle = TEAMS[0].main; ctx.fillText('RED', cols[1], y + 140);
  ctx.fillStyle = TEAMS[1].dark; ctx.fillText('GOLD', cols[2], y + 140);
  g.endScores.forEach((s, i) => {
    ctx.fillStyle = '#173a4d'; ctx.font = '700 20px system-ui';
    ctx.fillText(String(i + 1), cols[0], y + 176 + i * 34);
    ctx.fillText(String(s[0]), cols[1], y + 176 + i * 34);
    ctx.fillText(String(s[1]), cols[2], y + 176 + i * 34);
  });
  ctx.font = '900 30px system-ui'; ctx.fillStyle = '#173a4d';
  ctx.fillText(`TOTAL  RED ${g.score[0]} — ${g.score[1]} GOLD`, 640, y + h - 24);
}
export { HOUSE };
