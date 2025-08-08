export class BaseBuilding {
  constructor(kind, x, y, opts = {}) {
    this.kind = kind;
    this.x = x; this.y = y;
    this.w = opts.w ?? 32; this.h = opts.h ?? 32;
    this.level = opts.level ?? 1;
    this.branch = opts.branch ?? null;
    this.solid = true;
    this.cool = 0;
    this.hp = opts.hp ?? 100;
    this.hpMax = opts.hpMax ?? 100;
    this.id = opts.id ?? 0;
  }
  center() { return { x: this.x, y: this.y }; }
  aabb() { return { x: this.x - this.w/2, y: this.y - this.h/2, w: this.w, h: this.h }; }
  update(dt, scene) {}
  render(ctx, scene) {}
}
