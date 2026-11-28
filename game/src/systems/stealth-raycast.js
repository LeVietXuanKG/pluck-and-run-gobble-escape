// 2D raycast line-of-sight occlusion against solid obstacles (counters, cornrows, fences, wagons).

export function segmentIntersectsAABB(x1, y1, x2, y2, minX, minY, maxX, maxY) {
  const dx = x2 - x1, dy = y2 - y1; let t0 = 0, t1 = 1;
  for (const [p, d, lo, hi] of [[x1, dx, minX, maxX], [y1, dy, minY, maxY]]) {
    if (Math.abs(d) < 1e-8) { if (p < lo || p > hi) return null; }
    else { let a = (lo - p) / d, b = (hi - p) / d; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return null; }
  }
  return t0 >= 0 && t0 <= 1 ? t0 : null;
}

export function castVisionRay(ox, oy, ang, range, obstacles) {
  const ex = ox + Math.cos(ang) * range, ey = oy + Math.sin(ang) * range; let best = 1;
  for (const ob of obstacles) {
    const hw = ob.w * 0.5 - 2, hh = ob.h * 0.5 - 2; if (hw <= 0 || hh <= 0) continue;
    const t = segmentIntersectsAABB(ox, oy, ex, ey, ob.x - hw, ob.y - hh, ob.x + hw, ob.y + hh);
    if (t !== null && t < best) best = t;
  }
  return { x: ox + Math.cos(ang) * range * best, y: oy + Math.sin(ang) * range * best, t: best, hit: best < 0.999 };
}

export function hasClearLineOfSight(x1, y1, x2, y2, obstacles) {
  for (const ob of obstacles) {
    const hw = ob.w * 0.5 - 3, hh = ob.h * 0.5 - 3; if (hw <= 0 || hh <= 0) continue;
    const t = segmentIntersectsAABB(x1, y1, x2, y2, ob.x - hw, ob.y - hh, ob.x + hw, ob.y + hh);
    if (t !== null && t > 0.02 && t < 0.98) return false;
  }
  return true;
}

export function computeVisionPolygon(ox, oy, ang, spread, range, obstacles, rays = 34) {
  const pts = []; for (let i = 0; i <= rays; i++) pts.push(castVisionRay(ox, oy, ang - spread + (i / rays) * spread * 2, range, obstacles)); return pts;
}
