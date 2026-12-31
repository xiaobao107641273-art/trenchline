// camera.js — broadcast camera: full sheet while aiming, then a smooth
// push-in that follows the stone into the house so sweepers, trench
// capture and the button fight read at hero size, not postage size.
export function cameraFor(g) {
  if (g.camera) return g.camera;
  if (g.moving && g.moving.x > 620) {
    const t = Math.min(1, (g.moving.x - 620) / 260);
    return { cx: 640 + t * 150, cy: 372, scale: 1 + t * 0.34 };
  }
  return { cx: 640, cy: 372, scale: 1 };
}
export function applyCamera(ctx, cam) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 108, 1280, 540); ctx.clip();
  ctx.translate(640, 378);
  ctx.scale(cam.scale, cam.scale);
  ctx.translate(-cam.cx, -cam.cy);
}
export function worldToScreen(cam, x, y) {
  return [640 + (x - cam.cx) * cam.scale, 378 + (y - cam.cy) * cam.scale];
}
