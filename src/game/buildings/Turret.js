import { BaseBuilding } from './BaseBuilding.js';

export class Turret extends BaseBuilding {
  constructor(x, y, opts={}) {
    super('turret', x, y, opts);
    this.range = opts.range ?? 260;
    this.cooldown = opts.cooldown ?? 0.6;
    this.cool = 0;
    this.projectiles = [];
    this.sprite = new Image();
    this.sprite.src = 'assets/turret.svg';
    this.angle = 0;
  }
  acquireTarget(scene) {
    const tx = this.x, ty = this.y;
    let best = null; let bestD = Infinity;
    for (const e of scene.enemies) {
      const dx = e.x - tx, dy = e.y - ty;
      const d = Math.hypot(dx, dy);
      if (d <= this.range && d < bestD) { bestD = d; best = { x: e.x, y: e.y, dx, dy, d, ref: e }; }
    }
    return best;
  }
  update(dt, scene) {
    const t = this.acquireTarget(scene);
    if (t) this.angle = Math.atan2(t.dy, t.dx);
    this.cool -= dt;
    if (this.cool <= 0 && t) {
      const speed = 520;
      const r = this.w * 0.5;
      const cos = Math.cos(this.angle);
      const sin = Math.sin(this.angle);
      const spawnX = this.x + cos * r;
      const spawnY = this.y + sin * r;
      scene.projectiles.push({ x: spawnX, y: spawnY, angle: this.angle, speed, life: 1.2, color: 'rgba(0,255,220,0.9)', sourceId: this.id, damage: 5, homingTargetId: t?.ref?._id });
      this.cool = this.cooldown;
    }
  }
  render(ctx, scene) {
    const sz = this.w;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle + Math.PI/2);
    if (this.sprite && this.sprite.complete) ctx.drawImage(this.sprite, -sz/2, -sz/2, sz, sz);
    else { ctx.fillStyle = '#ff5ea8'; ctx.fillRect(-sz/2, -sz/2, sz, sz); }
    ctx.restore();
  }
}
