import { Vec2 } from '../../util/Vec2.js';

export class Player {
  constructor(x = 0, y = 0, opts = {}) {
    this.pos = new Vec2(x, y);
    this.size = { w: opts.w ?? 21, h: opts.h ?? 32 };
    this.speed = opts.speed ?? 180;
    this.input = { up:false, down:false, left:false, right:false };
    this.hpMax = opts.hpMax ?? 100;
    this.hp = this.hpMax;
  }
}
