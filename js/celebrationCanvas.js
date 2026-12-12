/**
 * Lightweight fullscreen celebration overlay canvas for golden confetti, rose petals,
 * and celebratory starbursts. Stops its animation loop automatically when idle.
 */

const PALETTE = ['#D99B38', '#B83B4A', '#E8B86D', '#F3D2C1', '#9F2B3E', '#F7E7CE'];

export class CelebrationCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.particles = [];
    this.rafId = null;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (this.canvas) {
      this.resize();
      window.addEventListener('resize', () => this.resize());
    }
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    if (this.ctx) {
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  launchBurst(originX = 0.5, originY = 0.55, count = 75) {
    if (!this.ctx || this.reducedMotion) return;
    const ox = this.width * originX;
    const oy = this.height * originY;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 2.8 + Math.random() * 6.5;
      const isPetal = Math.random() > 0.55;
      this.particles.push({
        x: ox + (Math.random() - 0.5) * 28,
        y: oy + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.2,
        gravity: isPetal ? 0.055 : 0.12,
        drag: isPetal ? 0.985 : 0.975,
        size: isPetal ? 6 + Math.random() * 5 : 4 + Math.random() * 5,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.14,
        alpha: 1,
        decay: isPetal ? 0.0055 + Math.random() * 0.004 : 0.009 + Math.random() * 0.006,
        shape: isPetal ? 'petal' : 'ribbon',
      });
    }
    this.startLoop();
  }

  launchPetalShower(count = 45) {
    if (!this.ctx || this.reducedMotion) return;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: -20 - Math.random() * 240,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 1.4 + Math.random() * 1.8,
        gravity: 0.012,
        drag: 0.995,
        size: 6 + Math.random() * 6,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.06,
        alpha: 0.95,
        decay: 0.0032 + Math.random() * 0.002,
        shape: 'petal',
      });
    }
    this.startLoop();
  }

  startLoop() {
    if (this.rafId !== null) return;
    const tick = () => {
      if (!this.ctx) return;
      this.ctx.clearRect(0, 0, this.width, this.height);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0 || p.y > this.height + 40) {
          this.particles.splice(i, 1);
          continue;
        }

        this.ctx.save();
        this.ctx.globalAlpha = Math.max(0, p.alpha);
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate(p.rotation);
        this.ctx.fillStyle = p.color;

        if (p.shape === 'petal') {
          this.ctx.beginPath();
          this.ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
          this.ctx.fill();
        } else {
          this.ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
        }
        this.ctx.restore();
      }

      if (this.particles.length > 0) {
        this.rafId = window.requestAnimationFrame(tick);
      } else {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.rafId = null;
      }
    };
    this.rafId = window.requestAnimationFrame(tick);
  }
}
