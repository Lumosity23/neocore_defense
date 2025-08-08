export class Enemy {
  constructor(x, y, opts = {}) {
    this.x = x; this.y = y;
    this.r = opts.r ?? 10;
    this.speed = opts.speed ?? 60;
    this.hpMax = opts.hp ?? 12;
    this.hp = this.hpMax;
    this.type = opts.type ?? 'basic';
  }
}

export function createEnemy(type, x, y, opts = {}) {
  switch (type) {
    case 'basic': return new Enemy(x, y, { ...opts, type: 'basic' });
    default: return new Enemy(x, y, { ...opts, type });
  }
}
