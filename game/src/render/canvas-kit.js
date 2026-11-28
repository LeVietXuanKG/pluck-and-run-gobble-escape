// Shared 2D Canvas drawing primitives & gradient helpers for storybook autumn rendering.

export const TAU = Math.PI * 2;

export function dot(c, x, y, r, fill, stroke, lw = 1.6) {
  c.beginPath(); c.arc(x, y, r, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}

export function oval(c, x, y, rx, ry, rot = 0, fill = null, stroke = null, lw = 1.6) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}

export function rrect(c, x, y, w, h, rad, fill = null, stroke = null, lw = 2) {
  c.beginPath(); c.roundRect(x, y, w, h, rad);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}

export function lGrad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [t, k] of stops) g.addColorStop(t, k);
  return g;
}

export const vGrad = (c, y0, y1, stops) => lGrad(c, 0, y0, 0, y1, stops);

export function rGrad(c, x0, y0, r0, x1, y1, r1, stops) {
  const g = c.createRadialGradient(x0, y0, r0, x1, y1, r1);
  for (const [t, k] of stops) g.addColorStop(t, k);
  return g;
}

export function drawPillTag(ctx, x, y, text, bg, fg) {
  ctx.save();
  ctx.font = '900 12.5px Consolas, monospace';
  const w = ctx.measureText(text).width + 22;
  ctx.shadowColor = 'rgba(0,0,0,0.46)'; ctx.shadowBlur = 9; ctx.shadowOffsetY = 3;
  rrect(ctx, x - w * 0.5, y - 13, w, 26, 13, bg);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.fillText(text, x, y + 4.5);
  ctx.restore();
}
