export function aabbIntersect(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function resolvePlayerVsSolids(player, solids, ignoreFn) {
  const HALF_X = (player.size?.w ?? 32) / 2;
  const HALF_Y = (player.size?.h ?? 32) / 2;
  const p = { x: player.pos.x - HALF_X, y: player.pos.y - HALF_Y, w: HALF_X*2, h: HALF_Y*2 };
  for (const s of solids) {
    if (ignoreFn && ignoreFn(s)) continue;
    const b = s.aabb();
    if (!aabbIntersect(p, b)) continue;
    const dx1 = (b.x + b.w) - p.x;
    const dx2 = (p.x + p.w) - b.x;
    const dy1 = (b.y + b.h) - p.y;
    const dy2 = (p.y + p.h) - b.y;
    const penX = Math.min(dx1, dx2);
    const penY = Math.min(dy1, dy2);
    if (penX < penY) {
      if (dx1 < dx2) player.pos.x = b.x + b.w + HALF_X; else player.pos.x = b.x - HALF_X;
    } else {
      if (dy1 < dy2) player.pos.y = b.y + b.h + HALF_Y; else player.pos.y = b.y - HALF_Y;
    }
    p.x = player.pos.x - HALF_X; p.y = player.pos.y - HALF_Y;
  }
}
