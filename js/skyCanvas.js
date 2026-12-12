/**
 * Interactive 25 September Night Sky Observatory Canvas.
 * Renders twinkling autumn stars, Jiya's 9-star clickable constellation,
 * floating paper lanterns with wishes, fireworks on sky click, and meteor showers.
 */

import { CONSTELLATION_STARS } from './content.js';

const CONSTELLATION_EDGES = [
  [0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [2, 7], [7, 8],
];

export class SkyObservatoryCanvas {
  constructor(canvas, { onStarSelect, onSkyTap }) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.onStarSelect = onStarSelect;
    this.onSkyTap = onSkyTap;

    this.width = 960;
    this.height = 460;
    this.discovered = new Set();
    this.activeStarId = null;
    this.hoveredStarId = null;

    this.bgStars = [];
    this.lanterns = [];
    this.fireworks = [];
    this.meteors = [];
    this.isVisible = true;
    this.rafId = null;
    this.time = 0;

    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (this.canvas) {
      this.initBgStars();
      this.resize();
      this.bindEvents();
      this.observeVisibility();
      this.renderFrame(0);
      if (!this.reducedMotion) {
        this.startLoop();
      }
    }
  }

  initBgStars() {
    this.bgStars = Array.from({ length: 110 }, (_, idx) => ({
      x: ((idx * 97 + 13) % 1000) / 1000,
      y: ((idx * 53 + 29) % 850) / 1000,
      r: 0.6 + (idx % 4) * 0.42,
      phase: idx * 0.7,
      speed: 0.015 + (idx % 5) * 0.006,
    }));
  }

  setDiscoveredStars(ids, activeId = null) {
    this.discovered = new Set(ids);
    if (activeId !== null) this.activeStarId = activeId;
    if (this.reducedMotion) this.renderFrame(this.time);
  }

  seedLanterns(lanternRecords) {
    this.lanterns = lanternRecords.slice(0, 8).map((item, idx) => ({
      text: item.text,
      x: 0.14 + ((idx * 0.19) % 0.74),
      y: 0.35 + ((idx * 0.13) % 0.55),
      vy: 0.00022 + (idx % 3) * 0.00007,
      swayPhase: idx * 1.4,
      scale: 0.78 + (idx % 3) * 0.14,
    }));
    if (this.reducedMotion) this.renderFrame(this.time);
  }

  releaseLantern(text) {
    this.lanterns.push({
      text,
      x: 0.22 + Math.random() * 0.56,
      y: 0.96,
      vy: 0.00042,
      swayPhase: Math.random() * Math.PI * 2,
      scale: 1.05,
    });
    if (this.lanterns.length > 16) {
      this.lanterns.shift();
    }
    if (this.reducedMotion) this.renderFrame(this.time);
  }

  launchMeteorShower() {
    for (let i = 0; i < 6; i++) {
      this.meteors.push({
        x: this.width * (0.15 + Math.random() * 0.7),
        y: this.height * (0.04 + Math.random() * 0.25),
        vx: 6 + Math.random() * 4,
        vy: 2.5 + Math.random() * 2,
        life: 1,
        delay: i * 14,
      });
    }
  }

  spawnFirework(px, py) {
    const colors = ['#F5C469', '#F28B82', '#FCE7B2', '#E5989B'];
    for (let i = 0; i < 36; i++) {
      const a = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.2;
      const spd = 1.2 + Math.random() * 3.4;
      this.fireworks.push({
        x: px,
        y: py,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        alpha: 1,
        color: colors[i % colors.length],
        r: 1.4 + Math.random() * 1.8,
      });
    }
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, Math.floor(rect.width || 960));
    this.height = Math.max(360, Math.floor(rect.height || 460));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    if (this.ctx) {
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    this.renderFrame(this.time);
  }

  getHitStar(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    let closest = null;
    let bestDist = 30;
    for (const star of CONSTELLATION_STARS) {
      const sx = star.x * this.width;
      const sy = star.y * this.height;
      const d = Math.hypot(x - sx, y - sy);
      if (d < bestDist) {
        bestDist = d;
        closest = star;
      }
    }
    return { star: closest, x, y };
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());

    this.canvas.addEventListener('mousemove', (e) => {
      const { star } = this.getHitStar(e.clientX, e.clientY);
      this.hoveredStarId = star ? star.id : null;
      this.canvas.style.cursor = star ? 'pointer' : 'crosshair';
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.hoveredStarId = null;
    });

    this.canvas.addEventListener('click', (e) => {
      const { star, x, y } = this.getHitStar(e.clientX, e.clientY);
      if (star) {
        this.activeStarId = star.id;
        this.discovered.add(star.id);
        this.spawnFirework(star.x * this.width, star.y * this.height);
        if (this.onStarSelect) this.onStarSelect(star.id);
      } else {
        this.spawnFirework(x, y);
        if (this.onSkyTap) this.onSkyTap();
      }
      if (this.reducedMotion) this.renderFrame(this.time);
    });
  }

  observeVisibility() {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        this.isVisible = Boolean(entry && entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(this.canvas);
  }

  startLoop() {
    if (this.rafId !== null) return;
    const step = () => {
      if (this.isVisible) {
        this.time += 1;
        this.renderFrame(this.time);
      }
      this.rafId = window.requestAnimationFrame(step);
    };
    this.rafId = window.requestAnimationFrame(step);
  }

  renderFrame(t) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // 1. Deep September night sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, '#090D1A');
    skyGrad.addColorStop(0.6, '#121933');
    skyGrad.addColorStop(1, '#261D2E');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Subtle horizon autumn glow
    const horizon = ctx.createRadialGradient(w * 0.5, h * 1.05, 10, w * 0.5, h * 1.05, w * 0.65);
    horizon.addColorStop(0, 'rgba(217, 155, 56, 0.20)');
    horizon.addColorStop(1, 'rgba(217, 155, 56, 0)');
    ctx.fillStyle = horizon;
    ctx.fillRect(0, 0, w, h);

    // 3. Crescent moon in top right
    const moonX = w * 0.88;
    const moonY = h * 0.16;
    ctx.save();
    ctx.beginPath();
    ctx.arc(moonX, moonY, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#F7E7CE';
    ctx.shadowColor = 'rgba(247, 231, 206, 0.55)';
    ctx.shadowBlur = 18;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(moonX + 7, moonY - 4, 15.5, 0, Math.PI * 2);
    ctx.fillStyle = '#0D1325';
    ctx.fill();
    ctx.restore();

    // 4. Twinkling background stars
    for (const s of this.bgStars) {
      const twinkle = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(248, 241, 228, ${twinkle.toFixed(2)})`;
      ctx.fill();
    }

    // 5. Constellation connecting lines
    ctx.save();
    for (const [aIdx, bIdx] of CONSTELLATION_EDGES) {
      const a = CONSTELLATION_STARS[aIdx];
      const b = CONSTELLATION_STARS[bIdx];
      const bothLit = this.discovered.has(a.id) && this.discovered.has(b.id);
      ctx.beginPath();
      ctx.moveTo(a.x * w, a.y * h);
      ctx.lineTo(b.x * w, b.y * h);
      ctx.strokeStyle = bothLit
        ? 'rgba(232, 184, 109, 0.72)'
        : 'rgba(248, 241, 228, 0.16)';
      ctx.lineWidth = bothLit ? 1.8 : 1;
      ctx.setLineDash(bothLit ? [] : [4, 6]);
      ctx.stroke();
    }
    ctx.restore();

    // 6. Constellation stars
    for (const star of CONSTELLATION_STARS) {
      const sx = star.x * w;
      const sy = star.y * h;
      const isLit = this.discovered.has(star.id);
      const isActive = this.activeStarId === star.id || this.hoveredStarId === star.id;
      const pulse = 1 + 0.18 * Math.sin(t * 0.05 + star.id);

      // Halo
      const haloR = (isActive ? 22 : isLit ? 16 : 12) * pulse;
      const halo = ctx.createRadialGradient(sx, sy, 1, sx, sy, haloR);
      halo.addColorStop(0, isLit ? 'rgba(245, 196, 105, 0.65)' : 'rgba(255, 244, 214, 0.35)');
      halo.addColorStop(1, 'rgba(245, 196, 105, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sx, sy, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Core star
      ctx.beginPath();
      ctx.arc(sx, sy, isActive ? 5.2 : isLit ? 4.4 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = isLit ? '#FFE29E' : '#F8F4EC';
      ctx.fill();

      // Subtle star index label
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillStyle = isLit ? 'rgba(255, 226, 158, 0.92)' : 'rgba(248, 241, 228, 0.55)';
      ctx.fillText(`0${star.id + 1}`, sx + 10, sy + 4);
    }

    // 7. Floating paper lanterns
    for (const lantern of this.lanterns) {
      if (!this.reducedMotion) {
        lantern.y -= lantern.vy;
        if (lantern.y < -0.14) {
          lantern.y = 1.08;
          lantern.x = 0.14 + Math.random() * 0.72;
        }
      }
      const lx = lantern.x * w + Math.sin(t * 0.015 + lantern.swayPhase) * 14;
      const ly = lantern.y * h;
      const sc = lantern.scale;

      // Warm lantern glow
      const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 36 * sc);
      glow.addColorStop(0, 'rgba(255, 196, 92, 0.55)');
      glow.addColorStop(1, 'rgba(255, 196, 92, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, 36 * sc, 0, Math.PI * 2);
      ctx.fill();

      // Paper lantern body
      ctx.save();
      ctx.translate(lx, ly);
      ctx.scale(sc, sc);
      ctx.beginPath();
      ctx.roundRect(-10, -14, 20, 26, [8, 8, 4, 4]);
      const lGrad = ctx.createLinearGradient(0, -14, 0, 12);
      lGrad.addColorStop(0, '#E37E45');
      lGrad.addColorStop(0.55, '#F6B85C');
      lGrad.addColorStop(1, '#FFF1C9');
      ctx.fillStyle = lGrad;
      ctx.fill();

      // Inner flame core
      ctx.beginPath();
      ctx.arc(0, 7, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF9E6';
      ctx.fill();
      ctx.restore();
    }

    // 8. Shooting meteors
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      if (m.delay > 0) {
        m.delay -= 1;
        continue;
      }
      m.x += m.vx;
      m.y += m.vy;
      m.life -= 0.022;
      if (m.life <= 0) {
        this.meteors.splice(i, 1);
        continue;
      }
      ctx.save();
      const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 10, m.y - m.vy * 10);
      grad.addColorStop(0, `rgba(255, 240, 200, ${m.life})`);
      grad.addColorStop(1, 'rgba(255, 240, 200, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * 10, m.y - m.vy * 10);
      ctx.stroke();
      ctx.restore();
    }

    // 9. Interactive fireworks bursts
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const f = this.fireworks[i];
      f.x += f.vx;
      f.y += f.vy;
      f.vy += 0.03;
      f.vx *= 0.98;
      f.vy *= 0.98;
      f.alpha -= 0.02;
      if (f.alpha <= 0) {
        this.fireworks.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.alpha);
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = f.color;
      ctx.fill();
      ctx.restore();
    }
  }
}
