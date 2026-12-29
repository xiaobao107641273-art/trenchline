// sheet.js — the ice: pebble field, lines, house rings, hack.
import { SHEET, HOUSE, HACK, PEBBLES } from './config.js';

let seed = 20261228;
export function rand() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
export const pebbles = [];
for (let i = 0; i < PEBBLES; i++)
  pebbles.push({ x: SHEET.x + rand() * SHEET.w, y: SHEET.y + rand() * SHEET.h, r: 0.8 + rand() * 1.9, a: 0.05 + rand() * 0.16 });

let cached = null;
export function drawSheet(ctx) {
  if (cached) { ctx.drawImage(cached, 0, 0); return; }
  const off = document.createElement('canvas'); off.width = 1280; off.height = 720;
  drawSheetFresh(off.getContext('2d')); cached = off; ctx.drawImage(cached, 0, 0);
}
function drawSheetFresh(ctx) {
  const g = ctx.createLinearGradient(0, SHEET.y, 0, SHEET.y + SHEET.h);
  g.addColorStop(0, '#dceef7'); g.addColorStop(0.5, '#f4fbff'); g.addColorStop(1, '#cfe6f2');
  ctx.fillStyle = '#173a4d'; ctx.fillRect(0, 0, 1280, 720);
  // boards + crowd-dark surround with banners
  ctx.fillStyle = '#0e2a3a'; ctx.fillRect(0, 108, 1280, 540);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h, 18); ctx.fill();
  ctx.strokeStyle = '#7fb6cf'; ctx.lineWidth = 3; ctx.stroke();
  for (const p of pebbles) { ctx.fillStyle = `rgba(90,140,170,${p.a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
  // centre line, hog lines, tee line, back line
  ctx.strokeStyle = 'rgba(60,110,150,.55)'; ctx.lineWidth = 2;
  line(ctx, SHEET.x + 30, HOUSE.y, SHEET.x + SHEET.w - 30, HOUSE.y);
  for (const x of [330, 852]) { ctx.strokeStyle = 'rgba(200,60,60,.75)'; ctx.lineWidth = 5; line(ctx, x, SHEET.y + 8, x, SHEET.y + SHEET.h - 8); }
  ctx.strokeStyle = 'rgba(60,110,150,.7)'; ctx.lineWidth = 3;
  line(ctx, HOUSE.x, SHEET.y + 8, HOUSE.x, SHEET.y + SHEET.h - 8);
  line(ctx, HOUSE.x + 176, SHEET.y + 8, HOUSE.x + 176, SHEET.y + SHEET.h - 8);
  // house rings, outside in
  const cols = ['#2e6fb7', '#ffffff', '#d93636', '#ffffff'];
  HOUSE.rings.forEach((r, i) => {
    ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(30,70,100,.35)'; ctx.lineWidth = 2; ctx.stroke();
  });
  ctx.fillStyle = '#173a4d'; ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, 5, 0, 7); ctx.fill();
  // hack
  ctx.fillStyle = '#33424e'; ctx.fillRect(HACK.x - 26, HACK.y - 20, 12, 40);
  ctx.fillStyle = '#5a6d7a'; ctx.fillRect(HACK.x - 26, HACK.y - 20, 4, 40);
  label(ctx, 'HACK', HACK.x - 20, HACK.y + 44);
  label(ctx, 'HOG LINE', 330, SHEET.y + 26);
  label(ctx, 'HOUSE', HOUSE.x, HOUSE.y - 168);
}
function line(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function label(ctx, t, x, y) {
  ctx.font = '700 13px system-ui'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(23,58,77,.65)'; ctx.fillText(t, x, y);
}
