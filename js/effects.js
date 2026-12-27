/* ==========================================================================
   GRIND SEASON — synthesized sound, XP floaters, confetti
   ========================================================================== */

'use strict';

function prefersReducedMotion() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* ---------- Tiny Web Audio synth (no audio files) ---------- */

const GameAudio = {
  enabled: true,
  ctx: null,

  _context() {
    if (!this.enabled) return null;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtor();
      } catch (err) {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  },

  _tone(freq, options = {}) {
    const ctx = this._context();
    if (!ctx) return;
    const { at = 0, dur = 0.08, type = 'sine', gain = 0.035, slide = null } = options;
    const start = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slide), start + dur);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), start + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.04);
  },

  play(name) {
    if (!this.enabled) return;
    switch (name) {
      case 'add':
        this._tone(560, { type: 'triangle', dur: 0.055, gain: 0.028 });
        this._tone(760, { at: 0.045, type: 'triangle', dur: 0.075, gain: 0.025 });
        break;
      case 'complete':
        this._tone(660, { type: 'triangle', dur: 0.065, gain: 0.04 });
        this._tone(990, { at: 0.06, type: 'triangle', dur: 0.14, gain: 0.036 });
        this._tone(1320, { at: 0.115, type: 'sine', dur: 0.12, gain: 0.018 });
        break;
      case 'quest':
        this._tone(784, { type: 'triangle', dur: 0.1, gain: 0.03 });
        this._tone(1046.5, { at: 0.075, type: 'triangle', dur: 0.11, gain: 0.03 });
        this._tone(1318.5, { at: 0.15, type: 'triangle', dur: 0.18, gain: 0.028 });
        break;
      case 'tier':
        [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((freq, index) => {
          this._tone(freq, { at: index * 0.085, type: 'triangle', dur: 0.3, gain: 0.042 });
        });
        this._tone(130.81, { type: 'sine', dur: 0.5, gain: 0.05 });
        this._tone(130.81, { at: 0.085, type: 'triangle', dur: 0.45, gain: 0.022 });
        break;
      case 'delete':
        this._tone(250, { type: 'sawtooth', dur: 0.09, gain: 0.016, slide: 140 });
        break;
      case 'undo':
        this._tone(440, { type: 'triangle', dur: 0.06, gain: 0.024 });
        this._tone(587.33, { at: 0.055, type: 'triangle', dur: 0.09, gain: 0.024 });
        break;
      case 'save':
        this._tone(700, { type: 'triangle', dur: 0.06, gain: 0.026 });
        break;
      case 'error':
        this._tone(165, { type: 'sawtooth', dur: 0.11, gain: 0.02 });
        this._tone(130, { at: 0.07, type: 'sawtooth', dur: 0.12, gain: 0.018 });
        break;
      case 'on':
        this._tone(660, { type: 'triangle', dur: 0.07, gain: 0.028 });
        this._tone(880, { at: 0.06, type: 'triangle', dur: 0.1, gain: 0.026 });
        break;
      default:
        break;
    }
  },
};

/* ---------- Floating XP text ---------- */

function spawnXpFloat(x, y, text, options = {}) {
  if (prefersReducedMotion()) return;
  const layer = document.getElementById('fxLayer');
  if (!layer) return;
  const node = document.createElement('span');
  node.className = 'xp-float' + (options.variant === 'quest' ? ' xp-float--quest' : '');
  node.textContent = text;
  const padding = 54;
  node.style.left = `${Math.max(padding, Math.min(window.innerWidth - padding, x))}px`;
  node.style.top = `${Math.max(16, Math.min(window.innerHeight - 40, y))}px`;
  layer.appendChild(node);
  window.setTimeout(() => node.remove(), 1250);
}

/* ---------- Confetti ---------- */

const Confetti = {
  canvas: null,
  ctx: null,
  particles: [],
  raf: null,
  lastTime: 0,
  dpr: 1,

  init() {
    this.canvas = document.getElementById('confetti');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
  },

  resize() {
    if (!this.canvas || !this.ctx) return;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = Math.floor(w * this.dpr);
    this.canvas.height = Math.floor(h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  },

  burst(colors, count = 160) {
    if (!this.canvas || !this.ctx || prefersReducedMotion()) return;
    this.resize();
    const w = window.innerWidth;
    const h = window.innerHeight;
    const palette = colors && colors.length ? colors : ['#D7FF3F', '#F3F0E8', '#FF6547'];

    for (let i = 0; i < count; i += 1) {
      const isSide = i % 5 < 2;
      let x = w / 2 + (Math.random() - 0.5) * 180;
      let y = h * 0.42 + (Math.random() - 0.5) * 90;
      let angle = Math.random() * Math.PI * 2;
      let speed = 4 + Math.random() * 13;

      if (isSide) {
        const fromLeft = i % 2 === 0;
        x = fromLeft ? w * 0.07 : w * 0.93;
        y = h * 0.82;
        angle = fromLeft ? -Math.PI * (0.2 + Math.random() * 0.22) : -Math.PI * (0.58 + Math.random() * 0.22);
        speed = 13 + Math.random() * 11;
      }

      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (isSide ? 2 : 5),
        w: 5 + Math.random() * 6,
        h: 7 + Math.random() * 6,
        color: palette[Math.floor(Math.random() * palette.length)],
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.34,
        life: 95 + Math.random() * 65,
        maxLife: 160,
        circle: i % 7 === 0,
        wobble: Math.random() * Math.PI * 2,
      });
    }

    if (!this.raf) {
      this.lastTime = performance.now();
      this.raf = requestAnimationFrame((now) => this._frame(now));
    }
  },

  _frame(now) {
    const ctx = this.ctx;
    if (!ctx) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dt = Math.min(2.2, (now - this.lastTime) / 16.6667) || 1;
    this.lastTime = now;
    ctx.clearRect(0, 0, w, h);

    for (const p of this.particles) {
      p.vy += 0.2 * dt;
      p.vx *= Math.pow(0.991, dt);
      p.vy *= Math.pow(0.996, dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.wobble += 0.08 * dt;
      p.life -= dt;

      const alpha = Math.min(1, Math.max(0, p.life / 24));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(Math.cos(p.wobble) * 0.35 + 0.65, 1);
      ctx.fillStyle = p.color;
      if (p.circle) {
        ctx.beginPath();
        ctx.arc(0, 0, p.w * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }

    this.particles = this.particles.filter((p) => p.life > 0 && p.y < h + 40 && p.x > -60 && p.x < w + 60);

    if (this.particles.length) {
      this.raf = requestAnimationFrame((next) => this._frame(next));
    } else {
      this.raf = null;
      ctx.clearRect(0, 0, w, h);
    }
  },
};
