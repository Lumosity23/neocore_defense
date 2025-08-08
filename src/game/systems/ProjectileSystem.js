export class ProjectileSystem {
  constructor(scene) { this.scene = scene; }
  update(dt) {
    // Core turret auto-fire
    const core = this.scene.core;
    core.cool -= dt;
    if (core.cool <= 0) {
      let best = null; let bestD = Infinity;
      for (const e of this.scene.enemies) {
        const dx = e.x - core.pos.x, dy = e.y - core.pos.y;
        const d = Math.hypot(dx, dy);
        if (d <= (core.range||0) && d < bestD) { bestD = d; best = { dx, dy, d, ex: e.x, ey: e.y }; }
      }
      if (best) {
        const ang = Math.atan2(best.dy, best.dx);
        const r = this.scene.map.tile*2;
        const spawnX = core.pos.x + Math.cos(ang) * r;
        const spawnY = core.pos.y + Math.sin(ang) * r;
        this.scene.projectiles.push({ x: spawnX, y: spawnY, angle: ang, speed: 420, life: 0.6, color: 'rgba(0,200,255,0.9)', damage: 4 });
        core.cool = core.fireCooldown || 1.2;
      }
    }

    for (const p of this.scene.projectiles) {
      if (p.vx !== undefined && p.vy !== undefined) {
        p.x += p.vx * dt; p.y += p.vy * dt;
      } else if (p.angle !== undefined && p.speed !== undefined) {
        p.x += Math.cos(p.angle) * p.speed * dt;
        p.y += Math.sin(p.angle) * p.speed * dt;
      }
      p.life -= dt;
      for (const e of this.scene.enemies) {
        const dx = p.x - e.x, dy = p.y - e.y;
        const rad = e.r + 3;
        if (dx*dx + dy*dy <= rad*rad) { e.hp -= (p.damage || 3); p.life = 0; break; }
      }
    }
    this.scene.projectiles = this.scene.projectiles.filter(p => p.life > 0);
  }
  render(ctx) {
    for (const p of this.scene.projectiles) {
      const ang = p.angle !== undefined ? p.angle : Math.atan2(p.vy||0, p.vx||1);
      const dirX = Math.cos(ang), dirY = Math.sin(ang);
      const tail = 18;
      ctx.shadowBlur = 0;
      ctx.lineWidth = 2;
      ctx.strokeStyle = p.color || 'rgba(0,255,220,0.9)';
      ctx.fillStyle = p.color || 'rgba(0,255,220,0.9)';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - dirX*tail, p.y - dirY*tail);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI*2);
      ctx.fill();
    }
  }
}
