// Shared 2D Canvas drawing primitives, polygon/segment helpers & gradients.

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

export function poly(c, pts, fill = null, stroke = null, lw = 2) {
  c.beginPath(); c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}

export function seg(c, pts, stroke, lw = 2) {
  c.strokeStyle = stroke; c.lineWidth = lw; c.beginPath();
  for (let i = 0; i < pts.length; i += 4) { c.moveTo(pts[i], pts[i + 1]); c.lineTo(pts[i + 2], pts[i + 3]); }
  c.stroke();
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

export function drawPumpkin(ctx, x, y, r, withVine = true) {
  if (withVine) oval(ctx, x + 2, y + r * 0.72, r * 1.15, r * 0.45, 0, 'rgba(0,0,0,0.24)');
  oval(ctx, x, y, r * 1.16, r * 0.88, 0, rGrad(ctx, x - r * 0.3, y - r * 0.3, 2, x, y, r * 1.3, [[0, '#ffa93b'], [0.55, '#eb6b1c'], [1, '#a83d0d']]), '#7d2c08', 1.5);
  oval(ctx, x, y, r * 0.56, r * 0.85, 0, null, 'rgba(132,46,10,0.54)', 1.5);
  if (withVine) {
    ctx.strokeStyle = '#4f7d28'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 2, y - r * 0.85); ctx.quadraticCurveTo(x + 11, y - r * 1.25, x + 15, y - r * 0.7); ctx.stroke();
    poly(ctx, [x - 3, y - r * 0.78, x + 3, y - r * 0.78, x + 5, y - r * 1.25, x - 2, y - r * 1.2], '#486e25');
  } else { ctx.fillStyle = '#486e25'; ctx.fillRect(x - 2, y - r * 1.15, 4, r * 0.45); }
}

export function drawPillTag(ctx, x, y, text, bg, fg) {
  ctx.save(); ctx.font = '900 12.5px Consolas, monospace';
  const w = ctx.measureText(text).width + 22;
  ctx.shadowColor = 'rgba(0,0,0,0.46)'; ctx.shadowBlur = 9; ctx.shadowOffsetY = 3;
  rrect(ctx, x - w * 0.5, y - 13, w, 26, 13, bg);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.fillText(text, x, y + 4.5);
  ctx.restore();
}
