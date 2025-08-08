import { resolvePlayerVsSolids } from '../physics.js';

export class PlayerSystem {
  constructor(scene) { this.scene = scene; }
  update(dt) {
    const p = this.scene.player;
    const v = { x: 0, y: 0 };
    if (p.input.up) v.y -= 1;
    if (p.input.down) v.y += 1;
    if (p.input.left) v.x -= 1;
    if (p.input.right) v.x += 1;
    const len = Math.hypot(v.x, v.y) || 1;
    p.pos.x += (v.x / len) * p.speed * dt;
    p.pos.y += (v.y / len) * p.speed * dt;
    resolvePlayerVsSolids(p, this.scene.world.solids());
  }
  render(ctx) {
    const p = this.scene.player;
    if (!this._sprites) {
      this._sprites = {
        front: Object.assign(new Image(), { src: 'assets/hero_front.svg' }),
        back: Object.assign(new Image(), { src: 'assets/hero_back.svg' }),
        side: Object.assign(new Image(), { src: 'assets/hero_side.svg' }),
      };
    }
    const dirX = (p.input.right?1:0) - (p.input.left?1:0);
    const dirY = (p.input.down?1:0) - (p.input.up?1:0);
    let img = this._sprites.front;
    if (Math.abs(dirX) > Math.abs(dirY)) img = this._sprites.side; else if (dirY < 0) img = this._sprites.back; else img = this._sprites.front;

    const sizeX = p.size.w, sizeY = p.size.h;
    if (img && img.complete) {
      ctx.save();
      ctx.translate(p.pos.x, p.pos.y);
      if (img === this._sprites.side && dirX < 0) ctx.scale(-1, 1);
      ctx.beginPath();
      ctx.rect(-sizeX/2, -sizeY/2, sizeX, sizeY);
      ctx.clip();
      ctx.drawImage(img, -sizeX/2, -sizeY/2, sizeX, sizeY);
      ctx.restore();
    } else {
      ctx.save();
      ctx.fillStyle = '#c8d8ff';
      ctx.beginPath();
      ctx.rect(p.pos.x - sizeX/2, p.pos.y - sizeY/2, sizeX, sizeY);
      ctx.fill();
      ctx.restore();
    }
  }
}
