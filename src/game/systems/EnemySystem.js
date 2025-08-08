export class EnemySystem {
  constructor(scene) { this.scene = scene; }
  nearestTarget(e) {
    let best = null; let bestD = Infinity;
    const candidates = [];
    for (const b of this.scene.buildings) { const a = b.aabb(); const cx = a.x + a.w/2, cy = a.y + a.h/2; candidates.push({ x: cx, y: cy, type:'building', ref: b }); }
    candidates.push({ x: this.scene.player.pos.x, y: this.scene.player.pos.y, type:'player' });
    for (const c of candidates) {
      const dx = c.x - e.x, dy = c.y - e.y; const d = Math.hypot(dx, dy);
      if (d < bestD) { bestD = d; best = { dx, dy, d, tx: c.x, ty: c.y, type: c.type, ref: c.ref }; }
    }
    return best;
  }
  update(dt) {
    const core = this.scene.core;
    const coreR = core.radius;
    for (const e of this.scene.enemies) {
      if (!e.state) { e.state = 'chase'; e.attackCd = 0; }
      e.attackCd -= dt;
      const toCoreX = core.pos.x - e.x, toCoreY = core.pos.y - e.y;
      const distCore = Math.hypot(toCoreX, toCoreY) || 1;
      if (distCore < coreR + e.r) {
        const nX = toCoreX / distCore, nY = toCoreY / distCore;
        const push = (coreR + e.r + 1) - distCore;
        e.x -= nX * push; e.y -= nY * push;
      }

      if (e.state === 'chase') {
        const t = this.nearestTarget(e);
        if (!t) continue;
        
        const dx = t.tx - e.x;
        const dy = t.ty - e.y;
        const d = Math.hypot(dx, dy) || 1;
        const sp = (e.speed * 0.6);
        const attackRange = 22 + (e.r||10);
        const optimalRange = attackRange * 0.95; // 95% of attack range
        
        // Move only if beyond optimal range
        if (d > optimalRange) {
          e.x += (dx/d) * sp * dt;
          e.y += (dy/d) * sp * dt;
        }
        
        if (d <= attackRange && e.attackCd <= 0) {
          e.state = 'prepareDash';
          e.dash = { 
            targetX: t.tx, 
            targetY: t.ty, 
            backX: e.x, 
            backY: e.y, 
            t: 0,
            originalDist: d // Store initial distance
          };
        }
      } else if (e.state === 'prepareDash') {
        e.dash.t += dt;
        if (e.dash.t >= 0.08) { e.state = 'dashing'; e.dash.t = 0; }
      } else if (e.state === 'dashing') {
        e.dash.t += dt;
        const dirX = e.dash.targetX - e.x, dirY = e.dash.targetY - e.y; const d = Math.hypot(dirX, dirY)||1;
        const dashSp = 600; e.x += (dirX/d) * dashSp * dt; e.y += (dirY/d) * dashSp * dt;
        if (e.dash.t >= 0.08) { e.state = 'return'; e.dash.t = 0; 
          if (Math.hypot(this.scene.player.pos.x - e.x, this.scene.player.pos.y - e.y) < 28) {
            // damage player later when player has hp logic
          }
          for (const b of this.scene.buildings) {
            const a = b.aabb(); if (e.x >= a.x && e.x <= a.x+a.w && e.y >= a.y && e.y <= a.y+a.h) {
              // building damage hook here
            }
          }
          e.attackCd = 0.9;
        }
      } else if (e.state === 'return') {
        e.dash.t += dt; const backSp = 800;
        const dirX = e.dash.backX - e.x, dirY = e.dash.backY - e.y; const d = Math.hypot(dirX, dirY)||1;
        
        // Calculate target return position based on original distance
        const currentDist = Math.hypot(e.x - e.dash.targetX, e.y - e.dash.targetY);
        const targetDist = (e.dash.originalDist * 0.95) || 22; // 95% of original distance
        
        if (currentDist <= targetDist) {
          // Reached optimal distance
          e.x = e.dash.backX;
          e.y = e.dash.backY;
          e.state = 'chase';
        } else {
          // Continue moving back
          e.x += (dirX/d) * backSp * dt;
          e.y += (dirY/d) * backSp * dt;
          
          // Snap if very close
          if (Math.hypot(e.dash.backX - e.x, e.dash.backY - e.y) < 4) {
            e.state = 'chase';
          }
        }
      }
    }
    this.scene.enemies = this.scene.enemies.filter(e => e.hp > 0);
  }
  render(ctx) {
    for (const e of this.scene.enemies) {
      ctx.save();
      ctx.fillStyle = '#ff4466';
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI*2);
      ctx.fill();
      const ratio = Math.max(0, Math.min(1, e.hp / e.hpMax));
      const barW = 24, barH = 3;
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(e.x - barW/2, e.y - e.r - 10, barW, barH);
      ctx.fillStyle = '#44dd88';
      ctx.fillRect(e.x - barW/2, e.y - e.r - 10, barW * ratio, barH);
      ctx.restore();
    }
  }
}
