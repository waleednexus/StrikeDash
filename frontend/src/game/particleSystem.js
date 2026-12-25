/**
 * Small, low-contrast dust and impact accents for the runner.
 */
export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.rings = [];
  }

  emit(x, y, count, color, options = {}) {
    const {
      minVx = -120,
      maxVx = -20,
      minVy = -110,
      maxVy = 20,
      minSize = 1.8,
      maxSize = 4,
      life = 0.42,
    } = options;

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y,
        vx: minVx + Math.random() * (maxVx - minVx),
        vy: minVy + Math.random() * (maxVy - minVy),
        size: minSize + Math.random() * (maxSize - minSize),
        life,
        maxLife: life,
        color,
      });
    }
  }

  emitRing(x, y, color = "#E32636") {
    this.rings.push({
      x,
      y,
      radius: 4,
      maxRadius: 28,
      life: 0.24,
      maxLife: 0.24,
      color,
    });
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 280 * dt;
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      const progress = 1 - Math.max(0, r.life / r.maxLife);
      r.radius = 4 + (r.maxRadius - 4) * progress;
      if (r.life <= 0) {
        this.rings.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    ctx.save();
    for (const r of this.rings) {
      const alpha = Math.max(0, r.life / r.maxLife) * 0.7;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  clear() {
    this.particles = [];
    this.rings = [];
  }
}
