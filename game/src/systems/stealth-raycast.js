// 2D raycast line-of-sight occlusion against solid obstacles (butcher counters, barn stalls, fences, wagons).
// Produces both boolean visibility tests for FarmerAI and exact shadow-cast vision cone polygons for rendering.

export function segmentIntersectsAABB(x1, y1, x2, y2, minX, minY, maxX, maxY) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  let tMin = 0;
  let tMax = 1;

  if (Math.abs(dx) < 1e-8) {
    if (x1 < minX || x1 > maxX) return null;
  } else {
    const invD = 1 / dx;
    let t1 = (minX - x1) * invD;
    let t2 = (maxX - x1) * invD;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  if (Math.abs(dy) < 1e-8) {
    if (y1 < minY || y1 > maxY) return null;
  } else {
    const invD = 1 / dy;
    let t1 = (minY - y1) * invD;
    let t2 = (maxY - y1) * invD;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  return tMin >= 0 && tMin <= 1 ? tMin : null;
}

export function castVisionRay(originX, originY, angle, maxRange, obstacles) {
  const endX = originX + Math.cos(angle) * maxRange;
  const endY = originY + Math.sin(angle) * maxRange;
  let closestT = 1;

  for (const ob of obstacles) {
    const pad = 2;
    const hw = ob.w * 0.5 - pad;
    const hh = ob.h * 0.5 - pad;
    if (hw <= 0 || hh <= 0) continue;
    const t = segmentIntersectsAABB(
      originX,
      originY,
      endX,
      endY,
      ob.x - hw,
      ob.y - hh,
      ob.x + hw,
      ob.y + hh,
    );
    if (t !== null && t < closestT) {
      closestT = t;
    }
  }

  return {
    x: originX + Math.cos(angle) * maxRange * closestT,
    y: originY + Math.sin(angle) * maxRange * closestT,
    t: closestT,
    hit: closestT < 0.999,
  };
}

export function hasClearLineOfSight(x1, y1, x2, y2, obstacles) {
  for (const ob of obstacles) {
    const hw = ob.w * 0.5 - 3;
    const hh = ob.h * 0.5 - 3;
    if (hw <= 0 || hh <= 0) continue;
    const t = segmentIntersectsAABB(x1, y1, x2, y2, ob.x - hw, ob.y - hh, ob.x + hw, ob.y + hh);
    if (t !== null && t > 0.02 && t < 0.98) {
      return false;
    }
  }
  return true;
}

export function computeVisionPolygon(originX, originY, centerAngle, spread, range, obstacles, rayCount = 34) {
  const points = [];
  for (let i = 0; i <= rayCount; i++) {
    const frac = i / rayCount;
    const ang = centerAngle - spread + frac * spread * 2;
    points.push(castVisionRay(originX, originY, ang, range, obstacles));
  }
  return points;
}
