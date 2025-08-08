let _id = 1;
export function newId() { return _id++; }

export class Entity {
  constructor(kind, x, y, options={}) {
    this.id = newId();
    this.kind = kind;
    this.x = x; this.y = y;
    this.w = options.w ?? 32; this.h = options.h ?? 32;
    this.level = options.level ?? 1;
    this.upgrades = options.upgrades ?? {};
    this.skin = options.skin ?? null;
    this.solid = options.solid ?? (kind !== 'effect');
  }
  aabb() { return { x: this.x - this.w/2, y: this.y - this.h/2, w: this.w, h: this.h }; }
}

export class World {
  constructor() { this.entities = new Map(); }
  add(ent) { this.entities.set(ent.id, ent); return ent; }
  remove(id) { this.entities.delete(id); }
  byKind(kind) { return [...this.entities.values()].filter(e => e.kind === kind); }
  solids() { return [...this.entities.values()].filter(e => e.solid); }
}
