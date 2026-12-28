/* ==========================================================================
   GRIND SEASON — signature background
   A machined line field that never sits still: dense razor-sharp hairline
   fans, bright accent blades, loose diagonal beams and wire scratches,
   tight hatch clusters, steel dust, grinding sparks, a periodic spark
   sweep and a recalibration wave on every theme change.
   Canvas 2D only, DPR capped at 2 (with a pixel budget for 4K), pauses
   when hidden, static under prefers-reduced-motion.
   ========================================================================== */

'use strict';

const GrindBackground = (() => {
  const LINE_COLORS = {
    line: '255,255,255',
    particle: '240,240,240',
    accent: '255,255,255',
    fade: 1,
    sparkRate: 1,
  };

  const MAX_CANVAS_PIXELS = 9000000;
  const PULSE_DURATION = 1150;

  const state = {
    canvas: null,
    ctx: null,
    w: 0,
    h: 0,
    dpr: 1,
    mobile: false,
    reduced: false,
    raf: 0,
    running: false,
    lastTime: 0,
    clock: 0,
    scrollTarget: 0,
    scroll: 0,
    palette: { ...LINE_COLORS },
    fans: [],
    loose: [],
    hatches: [],
    dust: [],
    sparks: [],
    sweep: null,
    pulseEvent: null,
    nextSweepAt: 1600,
    nextSparkAt: 900,
    intro: { active: true, start: 0, duration: 820 },
    pointer: { x: -9999, y: -9999, active: false },
    built: false,
    initialized: false,
    resizeTimer: 0,
  };

  const rand = (min, max) => min + Math.random() * (max - min);
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const TAU = Math.PI * 2;

  /* ---------- Palette ---------- */

  function refreshPalette() {
    try {
      const cs = window.getComputedStyle(document.documentElement);
      const read = (name, fallback) => {
        const value = cs.getPropertyValue(name).trim();
        return value || fallback;
      };
      state.palette.line = read('--line-rgb', '255,255,255');
      state.palette.particle = read('--particle-rgb', '240,240,240');
      state.palette.accent = read('--accent-rgb', '255,255,255');
      const strength = parseFloat(read('--canvas-strength', '1'));
      state.palette.fade = Number.isFinite(strength) ? strength : 1;
      const sparkRate = parseFloat(read('--canvas-spark-rate', '1'));
      state.palette.sparkRate = Number.isFinite(sparkRate) ? clamp(sparkRate, 0.45, 1.6) : 1;
    } catch (err) {
      state.palette = { ...LINE_COLORS };
    }
  }

  /* ---------- Topology ---------- */

  /* Big sweeping fans radiating from off-screen pivots. Each fan is a clean
     comb of hairlines; every fifth line is a brighter accent blade. */
  function fanPresets() {
    return [
      { x: 1.08, y: 0.05, base: 2.72, spread: 1.02, count: 42, max: 1.5, speed: 0.34, phase: 0.4, par: 0.03, open: 0.07 },
      { x: -0.08, y: 0.42, base: 0.12, spread: 0.94, count: 38, max: 1.34, speed: 0.28, phase: 2.1, par: 0.045, open: 0.065 },
      { x: 0.1, y: 1.12, base: -1.06, spread: 0.74, count: 34, max: 1.28, speed: 0.32, phase: 4.0, par: 0.04, open: 0.06 },
      { x: 0.84, y: -0.08, base: 1.98, spread: 0.62, count: 30, max: 1.34, speed: 0.26, phase: 5.2, par: 0.05, open: 0.07 },
      { x: 1.06, y: 1.08, base: -2.42, spread: 0.68, count: 30, max: 1.36, speed: 0.3, phase: 1.3, par: 0.06, open: 0.065 },
      { x: 1.1, y: 0.68, base: 3.02, spread: 0.52, count: 26, max: 1.38, speed: 0.38, phase: 3.3, par: 0.07, open: 0.075 },
    ];
  }

  function pulsePosition(xNorm, yNorm) {
    return clamp(xNorm * 0.45 + (1 - yNorm) * 0.55, 0, 1);
  }

  function buildLines() {
    const mobile = state.mobile;
    const density = mobile ? 0.42 : 1;
    const presets = fanPresets().slice(0, mobile ? 5 : 6);

    /* 1. Fans */
    state.fans = presets.map((preset, fi) => {
      const count = Math.max(10, Math.round(preset.count * density));
      const lines = [];
      const coreIndex = (count - 1) / 2;
      const bladeShift = fi * 2 + 1;
      for (let i = 0; i < count; i += 1) {
        const t = count > 1 ? i / (count - 1) : 0.5;
        const core = 1 - Math.abs(t - 0.5) * 2;
        const blade = ((i + bladeShift) % 5 === 0) || Math.abs(i - coreIndex) < 0.6;
        const offset = (t - 0.5) * preset.spread + rand(-0.008, 0.008);
        lines.push({
          offset,
          blade,
          alpha: blade
            ? rand(0.34, 0.52) * (0.9 + 0.16 * core)
            : rand(0.08, 0.2) * (0.86 + 0.24 * Math.sin(i * 2.1 + preset.phase)),
          length: blade ? rand(0.76, 1) : rand(0.58, 0.98),
          extendSpeed: rand(0.45, 1.05),
          extendPhase: i * 0.34 + rand(0, 0.9),
          extendDepth: rand(0.055, 0.115),
          swayPhase: rand(0, TAU),
          swaySpeed: rand(0.22, 0.46),
          order: i / Math.max(1, count - 1),
          pulsePos: pulsePosition(
            clamp(preset.x + Math.cos(preset.base + offset) * 0.32, 0, 1),
            clamp(preset.y + Math.sin(preset.base + offset) * 0.32, 0, 1)
          ),
        });
      }
      return { ...preset, count, lines, diag: Math.hypot(state.w, state.h) };
    });

    /* 2. Loose diagonals: long structural beams + shorter wire scratches. */
    const beamCount = mobile ? 4 : 10;
    const scratchCount = mobile ? 9 : 19;
    const beamAngles = [-0.86, -0.58, 0.6, 0.88, -1.1, 1.12, -0.64, 0.5, 0.96, -0.48];
    const scratchAngles = [-1.04, -0.82, -0.6, -0.44, 0.48, 0.72, 0.98, 1.16];
    state.loose = [];

    for (let i = 0; i < beamCount; i += 1) {
      const hot = i % 5 === 0;
      const angle = beamAngles[i % beamAngles.length] + rand(-0.035, 0.035);
      state.loose.push({
        kind: 'beam',
        x: rand(0.1, 0.9),
        y: rand(0.08, 0.92),
        angle,
        length: rand(0.95, 1.48),
        alpha: hot ? rand(0.3, 0.42) : rand(0.12, 0.22),
        hot,
        drift: rand(0.16, 0.3),
        driftAmp: rand(22, 38),
        slideSpeed: rand(0.28, 0.5),
        slideAmp: rand(22, 44),
        speed: rand(0.35, 0.7),
        phase: rand(0, TAU),
        par: rand(0.03, 0.075),
        bend: rand(-0.008, 0.008),
        bendDir: Math.random() < 0.5 ? -1 : 1,
        pulsePos: 0,
      });
    }

    for (let i = 0; i < scratchCount; i += 1) {
      const hot = i % 5 === 1;
      const angle = pick(scratchAngles) + rand(-0.08, 0.08);
      state.loose.push({
        kind: 'scratch',
        x: rand(0.03, 0.97),
        y: rand(0.04, 0.96),
        angle,
        length: hot ? rand(0.3, 0.62) : rand(0.18, 0.5),
        alpha: hot ? rand(0.3, 0.44) : rand(0.07, 0.18),
        hot,
        drift: rand(0.18, 0.34),
        driftAmp: rand(14, 26),
        slideSpeed: rand(0.25, 0.5),
        slideAmp: rand(13, 28),
        speed: rand(0.4, 0.9),
        phase: rand(0, TAU),
        par: rand(0.04, 0.09),
        bend: rand(-0.014, 0.014),
        bendDir: Math.random() < 0.5 ? -1 : 1,
        pulsePos: 0,
      });
    }
    state.loose.forEach((l) => {
      l.pulsePos = pulsePosition(l.x, l.y);
    });

    /* 3. Machined hatch clusters: tight parallel cuts that slide as a unit. */
    const clusterCount = mobile ? 6 : 12;
    const hatchAngles = [-1.04, -0.82, -0.6, 0.5, 0.74, 0.98, 1.16];
    state.hatches = [];
    for (let c = 0; c < clusterCount; c += 1) {
      const baseAngle = pick(hatchAngles) + rand(-0.05, 0.05);
      const count = 5 + Math.floor(Math.random() * 4);
      const gap = rand(5, 8.5) * (mobile ? 0.85 : 1);
      const x = rand(0.06, 0.94);
      const y = rand(0.08, 0.92);
      const length = rand(0.055, 0.145) * (mobile ? 0.84 : 1);
      const speed = rand(0.3, 0.58);
      const phase = rand(0, TAU);
      const drift = rand(0.16, 0.3);
      const slideSpeed = rand(0.24, 0.46);
      const slideAmp = rand(9, 20) * (mobile ? 0.8 : 1);
      const par = rand(0.04, 0.08);
      const alphaBase = rand(0.11, 0.22);
      const hotIndex = Math.floor(count / 2);
      const pos = pulsePosition(x, y);
      for (let j = 0; j < count; j += 1) {
        state.hatches.push({
          x,
          y,
          angle: baseAngle,
          length,
          alpha: alphaBase * rand(0.78, 1.14),
          hot: j === hotIndex,
          hotAlpha: rand(0.32, 0.46),
          offset: (j - (count - 1) / 2) * gap + rand(-1.1, 1.1),
          j,
          speed,
          phase: phase + j * 0.28,
          drift,
          driftAmp: rand(5, 9),
          slideSpeed,
          slideAmp,
          par,
          bendDir: j % 2 === 0 ? 1 : -1,
          pulsePos: pos,
        });
      }
    }

    /* 4. Steel dust seeded across the viewport. */
    const dustCount = mobile ? 48 : 118;
    state.dust = [];
    for (let i = 0; i < dustCount; i += 1) {
      const depth = rand(0.25, 1);
      state.dust.push({
        x: rand(0, state.w),
        y: rand(0, state.h),
        vx: rand(-0.12, 0.18) * depth * 60,
        vy: -rand(0.08, 0.34) * depth * 60,
        size: rand(0.55, 2.1) * (0.65 + depth * 0.45),
        alpha: rand(0.12, 0.5) * (0.55 + depth * 0.55),
        depth,
        phase: rand(0, TAU),
        twinkle: rand(0.4, 1.5),
      });
    }

    state.sparks = [];
    state.sweep = null;
    state.built = true;
  }

  /* ---------- Sizing / lifecycle ---------- */

  function resize() {
    const canvas = state.canvas;
    if (!canvas) return;
    const w = Math.max(320, window.innerWidth);
    const h = Math.max(320, window.innerHeight);
    const rawDpr = Math.min(2, window.devicePixelRatio || 1);
    // Keep the backing store under ~9 MP so 4K displays stay at 60fps.
    const budgetDpr = Math.sqrt(MAX_CANVAS_PIXELS / (w * h));
    state.dpr = Math.max(1, Math.min(rawDpr, budgetDpr));
    state.w = w;
    state.h = h;
    state.mobile = w < 760;
    canvas.width = Math.floor(w * state.dpr);
    canvas.height = Math.floor(h * state.dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    if (state.ctx) state.ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    buildLines();
    if (state.reduced) {
      drawFrame(0);
    }
  }

  function startLoop() {
    if (state.running || state.reduced || document.hidden) return;
    state.running = true;
    state.lastTime = 0;
    state.raf = window.requestAnimationFrame(frame);
  }

  function stopLoop() {
    state.running = false;
    if (state.raf) {
      window.cancelAnimationFrame(state.raf);
      state.raf = 0;
    }
  }

  function frame(now) {
    if (!state.running) return;
    if (!state.lastTime) state.lastTime = now;
    const dt = Math.min(0.05, Math.max(0.001, (now - state.lastTime) / 1000));
    state.lastTime = now;
    state.clock += dt * 1000;

    if (state.intro.active) {
      if (!state.intro.start) state.intro.start = state.clock;
      if (state.clock - state.intro.start >= state.intro.duration) {
        state.intro.active = false;
      }
    }
    if (state.pulseEvent && state.clock - state.pulseEvent.start >= state.pulseEvent.duration) {
      state.pulseEvent = null;
    }

    state.scroll += (state.scrollTarget - state.scroll) * Math.min(1, dt * 6.5);
    updateSweep(dt);
    updateSparks(dt);
    updateDust(dt);
    drawFrame();

    state.raf = window.requestAnimationFrame(frame);
  }

  /* ---------- Motion helpers ---------- */

  function updateDust(dt) {
    const w = state.w;
    const h = state.h;
    for (const p of state.dust) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y < -12) {
        p.y = h + rand(4, 24);
        p.x = rand(0, w);
      }
      if (p.x < -12) p.x = w + 10;
      else if (p.x > w + 12) p.x = -10;
    }
  }

  function spawnSpark(x, y, angle, speedMin = 150, speedMax = 470) {
    if (state.sparks.length > 72) return;
    const speed = rand(speedMin, speedMax);
    const life = rand(0.32, 0.82);
    const a = angle + rand(-0.16, 0.16);
    state.sparks.push({
      x,
      y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      life,
      maxLife: life,
      width: Math.random() < 0.35 ? 1.4 : 1,
    });
  }

  function spawnAmbientSpark() {
    if (!state.fans.length) return;
    const fan = state.fans[Math.floor(Math.random() * state.fans.length)];
    const line = fan.lines[Math.floor(Math.random() * fan.lines.length)];
    const apex = fanPoint(fan, fan.base);
    const angle = fan.base + line.offset;
    const dist = fan.diag * fan.max * line.length * rand(0.25, 0.82);
    const x = apex.x + Math.cos(angle) * dist;
    const y = apex.y + Math.sin(angle) * dist;
    spawnSpark(x, y, angle + rand(-0.2, 0.2), 170, 420);
  }

  function updateSparks(dt) {
    for (let i = state.sparks.length - 1; i >= 0; i -= 1) {
      const s = state.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        state.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= Math.pow(0.965, dt * 60);
      s.vy = s.vy * Math.pow(0.965, dt * 60) + 34 * dt;
    }
  }

  function updateSweep() {
    if (state.sweep) {
      const elapsed = state.clock - state.sweep.start;
      const total = state.sweep.duration * 1.22;
      const fan = state.fans[state.sweep.fanIndex];
      if (!fan || elapsed >= total) {
        state.sweep = null;
        state.nextSweepAt = state.clock + rand(2600, 4800);
        return;
      }
      const wave = clamp((elapsed / state.sweep.duration) * 1.1, 0, 1.1);
      const orderIndex = clamp(Math.round(wave * (state.sweep.order.length - 1)), 0, state.sweep.order.length - 1);
      const lineIndex = state.sweep.order[orderIndex];
      const line = fan.lines[lineIndex];
      if (line && wave <= 1.02) {
        const apex = fanPoint(fan, fan.base);
        const angle = fan.base + line.offset;
        const dirX = Math.cos(angle);
        const dirY = Math.sin(angle);
        const dist = fan.diag * fan.max * line.length * clamp(wave, 0, 1);
        const hx = apex.x + dirX * dist;
        const hy = apex.y + dirY * dist;
        state.sweep.head = { x: hx, y: hy, angle };
        if (elapsed - (state.sweep.lastSpawnAt || 0) > 30) {
          state.sweep.lastSpawnAt = elapsed;
          spawnSpark(hx, hy, angle + rand(-0.14, 0.14), 220, 540);
        }
      }
      return;
    }

    if (state.clock >= state.nextSweepAt && state.clock > 1100) {
      startSweep();
      return;
    }
    if (state.clock >= state.nextSparkAt) {
      state.nextSparkAt = state.clock + rand(240, 640) * state.palette.sparkRate;
      spawnAmbientSpark();
    }
  }

  function startSweep() {
    if (!state.fans.length) return;
    const fanIndex = Math.floor(Math.random() * state.fans.length);
    const fan = state.fans[fanIndex];
    const order = fan.lines.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    state.sweep = {
      fanIndex,
      order,
      start: state.clock,
      duration: rand(560, 720),
      lastSpawnAt: 0,
      head: null,
    };
  }

  /* Recalibration wave fired on theme changes: one bright diagonal front
     races through the whole field and launches a spark sweep. */
  function pulse() {
    if (!state.initialized) return;
    if (state.reduced) {
      refreshPalette();
      drawFrame();
      return;
    }
    refreshPalette();
    state.pulseEvent = { start: state.clock, duration: PULSE_DURATION };
    if (state.fans.length) {
      startSweep();
      state.nextSweepAt = state.clock + rand(3200, 5200);
    }
    for (let i = 0; i < 5; i += 1) spawnAmbientSpark();
  }

  /* ---------- Geometry ---------- */

  function fanPoint(fan) {
    const parallax = state.scroll * fan.par;
    return {
      x: fan.x * state.w - parallax * 0.35,
      y: fan.y * state.h - parallax,
    };
  }

  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (!lenSq) return Math.hypot(px - x1, py - y1);
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
    return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
  }

  /* ---------- Rendering ---------- */

  function introProgress() {
    if (!state.intro.active) return 1;
    return clamp((state.clock - state.intro.start) / state.intro.duration, 0, 1);
  }

  function drawLooseLayer(ctx, env, hotPass) {
    const { t, w, h, palette, fade, pointer, introActive, intro, pulse } = env;
    const looseScroll = state.scroll * 0.055;
    for (let i = 0; i < state.loose.length; i += 1) {
      const l = state.loose[i];
      if (Boolean(l.hot) !== hotPass) continue;

      const orderPos = i / state.loose.length;
      let reveal = 1;
      if (introActive) {
        reveal = clamp((intro * 1.25 - orderPos * 0.42) / 0.58, 0, 1);
        if (reveal <= 0) continue;
      }
      const along = clamp(0.87 + 0.13 * Math.sin(t * l.speed + l.phase), 0.8, 1);
      const slide = Math.sin(t * l.slideSpeed + l.phase * 1.7) * l.slideAmp;
      let bendNear = 0;
      if (pointer.active) {
        const px = l.x * w + Math.sin(t * l.drift + l.phase) * l.driftAmp;
        const py = l.y * h - state.scroll * l.par - looseScroll * 0.2;
        bendNear = clamp(1 - Math.hypot(pointer.x - px, pointer.y - py) / 250, 0, 1);
      }
      const theta = l.angle
        + Math.sin(t * l.speed * 0.16 + l.phase) * 0.035
        + l.bend * Math.sin(t * l.drift + l.phase)
        + bendNear * bendNear * 0.075 * l.bendDir;
      const cx = l.x * w + Math.sin(t * l.drift + l.phase) * l.driftAmp + Math.cos(theta) * slide;
      const cy = l.y * h - state.scroll * l.par - looseScroll * 0.2
        + Math.cos(t * l.drift * 0.85 + l.phase) * l.driftAmp * 0.6 + Math.sin(theta) * slide;
      const half = Math.min(w, h) * l.length * along * 0.5 * reveal;
      const dx = Math.cos(theta) * half;
      const dy = Math.sin(theta) * half;
      const x1 = cx - dx;
      const y1 = cy - dy;
      const x2 = cx + dx;
      const y2 = cy + dy;

      let near = 0;
      if (pointer.active) {
        near = clamp(1 - distToSegment(pointer.x, pointer.y, x1, y1, x2, y2) / 200, 0, 1);
      }
      let pulseBoost = 0;
      if (pulse) {
        pulseBoost = clamp(1 - Math.abs(pulse.front - l.pulsePos) / 0.2, 0, 1) * 0.55;
      }
      const alpha = clamp(
        (l.alpha + near * 0.38 + pulseBoost + (introActive ? (1 - intro) * 0.16 : 0)) * fade,
        0,
        0.96
      );
      if (alpha < 0.008) continue;

      const pureAccent = l.hot || near > 0.03 || introActive || pulseBoost > 0.02;
      ctx.beginPath();
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${pureAccent ? palette.accent : palette.line},${alpha})`;
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      if (introActive && reveal < 1) {
        ctx.fillStyle = `rgba(${palette.accent},0.85)`;
        ctx.fillRect(x2 - 1, y2 - 1, 2, 2);
      }
    }
  }

  function drawHatchLayer(ctx, env, hotPass) {
    const { t, w, h, palette, fade, pointer, introActive, intro, pulse } = env;
    for (let i = 0; i < state.hatches.length; i += 1) {
      const c = state.hatches[i];
      if (Boolean(c.hot) !== hotPass) continue;

      let reveal = 1;
      if (introActive) {
        const orderPos = i / state.hatches.length;
        reveal = clamp((intro * 1.35 - orderPos * 0.3) / 0.7, 0, 1);
        if (reveal <= 0) continue;
      }
      const along = 0.84 + 0.16 * Math.sin(t * c.speed + c.phase);
      const th = c.angle + Math.sin(t * 0.1 + c.phase * 0.25) * 0.025;
      const nx = -Math.sin(th);
      const ny = Math.cos(th);
      const slide = Math.sin(t * c.slideSpeed + c.phase * 0.6) * c.slideAmp;
      const cx = c.x * w + nx * c.offset + Math.cos(th) * slide + Math.sin(t * c.drift + c.phase) * c.driftAmp;
      const cy = c.y * h + ny * c.offset - state.scroll * c.par + Math.sin(th) * slide
        + Math.cos(t * c.drift * 0.85 + c.phase) * c.driftAmp * 0.6;

      let bendNear = 0;
      if (pointer.active) {
        bendNear = clamp(1 - Math.hypot(pointer.x - cx, pointer.y - cy) / 190, 0, 1);
      }
      const theta = th + bendNear * bendNear * 0.05 * c.bendDir;
      const half = Math.min(w, h) * c.length * along * 0.5 * reveal;
      const dx = Math.cos(theta) * half;
      const dy = Math.sin(theta) * half;
      const x1 = cx - dx;
      const y1 = cy - dy;
      const x2 = cx + dx;
      const y2 = cy + dy;

      let near = 0;
      if (pointer.active) {
        near = clamp(1 - distToSegment(pointer.x, pointer.y, x1, y1, x2, y2) / 150, 0, 1);
      }
      let pulseBoost = 0;
      if (pulse) {
        pulseBoost = clamp(1 - Math.abs(pulse.front - c.pulsePos) / 0.2, 0, 1) * 0.55;
      }
      const base = c.hot ? c.hotAlpha : c.alpha;
      const alpha = clamp((base + near * 0.36 + pulseBoost) * fade, 0, 0.94);
      if (alpha < 0.01) continue;

      ctx.beginPath();
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${c.hot || near > 0.05 || pulseBoost > 0.02 ? palette.accent : palette.line},${alpha})`;
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }

  function drawFanLayer(ctx, env, hotPass) {
    const { t, h, palette, fade, pointer, introActive, intro, pulse, nowSweep } = env;
    for (let fi = 0; fi < state.fans.length; fi += 1) {
      const fan = state.fans[fi];
      const apex = fanPoint(fan);
      const sweepWave = nowSweep && nowSweep.fanIndex === fi
        ? clamp(((state.clock - nowSweep.start) / nowSweep.duration) * 1.1, 0, 1.1)
        : -10;
      const sweepOrder = nowSweep && nowSweep.fanIndex === fi ? nowSweep.order : null;

      // Visible, mechanical motion: fan sway + fan opening/closing like a folding rule.
      const sway = Math.sin(t * fan.speed + fan.phase) * 0.05
        + Math.sin(t * fan.speed * 0.43 + fan.phase * 1.9) * 0.02;
      const openClose = 1 + fan.open * Math.sin(t * fan.speed * 0.62 + fan.phase * 0.7);

      // Pointer gently tugs the fan a fraction of a degree toward the cursor.
      let pointerPull = 0;
      if (pointer.active) {
        const toPointer = Math.atan2(pointer.y - apex.y, pointer.x - apex.x);
        let diff = toPointer - fan.base;
        while (diff > Math.PI) diff -= TAU;
        while (diff < -Math.PI) diff += TAU;
        diff = clamp(diff, -fan.spread * 0.7, fan.spread * 0.7);
        pointerPull = diff * 0.05;
      }
      const fanSwing = sway + pointerPull;
      const fanReveal = introActive ? clamp(intro * 1.35, 0, 1) : 1;

      for (let li = 0; li < fan.lines.length; li += 1) {
        const line = fan.lines[li];
        if (Boolean(line.blade) !== hotPass) continue;

        const angle = fan.base + line.offset * openClose + fanSwing;
        const extend = clamp(
          1 - line.extendDepth + Math.sin(t * line.extendSpeed + line.extendPhase) * line.extendDepth,
          0.82,
          1.08
        );
        const fullLen = fan.diag * fan.max * line.length * extend;
        let reveal = fanReveal;
        if (introActive) {
          reveal = clamp((intro * 1.35 - line.order * 0.36) / 0.64, 0, 1);
          if (reveal <= 0) continue;
        }
        const len = fullLen * reveal;
        const cs = Math.cos(angle);
        const sn = Math.sin(angle);
        const x1 = apex.x;
        const y1 = apex.y;
        const x2 = apex.x + cs * len;
        const y2 = apex.y + sn * len;

        let near = 0;
        if (pointer.active) {
          near = clamp(1 - distToSegment(pointer.x, pointer.y, x1, y1, x2, y2) / 170, 0, 1);
        }

        let boost = 0;
        if (sweepOrder) {
          const pos = (sweepOrder.indexOf(li) + 0.5) / fan.lines.length;
          const delta = Math.abs(pos - sweepWave);
          boost = clamp(1 - delta / 0.12, 0, 1);
          if (boost > 0) boost *= 0.85 + 0.15 * Math.sin(t * 42 + li);
        }

        let pulseBoost = 0;
        if (pulse) {
          const tipX = clamp(x2 / state.w, 0, 1);
          const tipY = clamp(y2 / h, 0, 1);
          const tipPos = pulsePosition(tipX, tipY);
          pulseBoost = clamp(1 - Math.abs(pulse.front - tipPos) / 0.22, 0, 1) * 0.55;
        }

        const alpha = clamp((line.alpha + near * 0.42 + boost * 0.52 + pulseBoost) * fade, 0, 0.98);
        // Accent blades stay pure accent; regular lines heat up near the pointer / sweep / pulse.
        const pureAccent = hotPass || boost > 0.02 || pulseBoost > 0.02 || near > 0.04;
        ctx.beginPath();
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(${pureAccent ? palette.accent : palette.line},${alpha})`;
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        if (introActive && reveal < 1) {
          ctx.fillStyle = `rgba(${palette.accent},0.9)`;
          ctx.fillRect(x2 - 1.2, y2 - 1.2, 2.4, 2.4);
        }
      }
    }
  }

  function drawFrame() {
    const ctx = state.ctx;
    if (!ctx) return;
    const w = state.w;
    const h = state.h;
    const t = state.clock / 1000;
    const palette = state.palette;
    const fade = palette.fade;
    const pointer = state.pointer;
    const intro = introProgress();
    const introActive = state.intro.active && state.clock > 0;

    let pulse = null;
    if (state.pulseEvent && !state.reduced) {
      const pt = clamp((state.clock - state.pulseEvent.start) / state.pulseEvent.duration, 0, 1);
      if (pt < 1) pulse = { t: pt, front: -0.18 + pt * 1.36 };
    }
    const env = {
      t, w, h, palette, fade, pointer, intro, introActive, pulse,
      nowSweep: state.sweep,
    };

    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'miter';

    /* Pass 1 — structural hairlines (tinted line colour, restrained alpha). */
    drawLooseLayer(ctx, env, false);
    drawHatchLayer(ctx, env, false);
    drawFanLayer(ctx, env, false);

    /* Pass 2 — accent blades and heated lines sit on top, so the field reads sharp. */
    drawLooseLayer(ctx, env, true);
    drawHatchLayer(ctx, env, true);
    drawFanLayer(ctx, env, true);

    /* Sweep head: a bright pin of light racing along a fan. */
    const nowSweep = state.sweep;
    if (nowSweep && nowSweep.head && state.clock - nowSweep.start < nowSweep.duration * 1.04) {
      const head = nowSweep.head;
      const life = 1 - clamp((state.clock - nowSweep.start) / (nowSweep.duration * 1.06), 0, 1);
      const pulseLight = 0.65 + 0.35 * Math.sin(state.clock * 0.05);
      ctx.beginPath();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = `rgba(${palette.accent},${0.9 * life})`;
      ctx.moveTo(head.x - Math.cos(head.angle) * 42, head.y - Math.sin(head.angle) * 42);
      ctx.lineTo(head.x, head.y);
      ctx.stroke();
      ctx.fillStyle = `rgba(${palette.accent},${Math.min(1, 0.95 * life * pulseLight)})`;
      ctx.beginPath();
      ctx.arc(head.x, head.y, 1.9, 0, TAU);
      ctx.fill();
    }

    /* Grinding sparks: fast, tiny, short fading trails. */
    for (let i = 0; i < state.sparks.length; i += 1) {
      const s = state.sparks[i];
      const a = clamp((s.life / s.maxLife) * 0.95, 0, 1);
      const trail = 0.05;
      ctx.beginPath();
      ctx.lineWidth = s.width;
      ctx.strokeStyle = `rgba(${palette.particle},${a})`;
      ctx.moveTo(s.x - s.vx * trail, s.y - s.vy * trail);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
      ctx.fillStyle = `rgba(${palette.accent},${a})`;
      ctx.fillRect(s.x - 0.8, s.y - 0.8, 1.6, 1.6);
    }

    /* Steel dust — fine specks with depth, drifting upward. */
    for (let i = 0; i < state.dust.length; i += 1) {
      const p = state.dust[i];
      const twinkle = 0.72 + 0.28 * Math.sin(t * p.twinkle + p.phase);
      const alpha = clamp(p.alpha * twinkle * fade, 0, 1);
      if (alpha < 0.015) continue;
      ctx.fillStyle = `rgba(${palette.particle},${alpha})`;
      if (p.size < 1.05) {
        ctx.fillRect(p.x, p.y, 1, 1);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.55, 0, TAU);
        ctx.fill();
      }
    }
  }

  /* ---------- Events ---------- */

  function onPointerMove(event) {
    if (event.pointerType === 'touch') {
      state.pointer.active = false;
      return;
    }
    state.pointer.x = event.clientX;
    state.pointer.y = event.clientY;
    state.pointer.active = true;
  }

  function onPointerLeave() {
    state.pointer.active = false;
  }

  function onScroll() {
    state.scrollTarget = window.scrollY || window.pageYOffset || 0;
    if (state.reduced) drawFrame();
  }

  function onVisibility() {
    if (document.hidden) {
      stopLoop();
    } else if (!state.reduced) {
      startLoop();
    }
  }

  function onResize() {
    window.clearTimeout(state.resizeTimer);
    state.resizeTimer = window.setTimeout(() => {
      resize();
    }, 140);
  }

  function setReduced(reduced) {
    state.reduced = reduced;
    if (reduced) {
      stopLoop();
      state.intro.active = false;
      state.sweep = null;
      state.sparks = [];
      state.pulseEvent = null;
      drawFrame();
    } else {
      state.intro.active = true;
      state.intro.start = 0;
      state.clock = 0;
      state.lastTime = 0;
      startLoop();
    }
  }

  function init() {
    if (state.initialized) return;
    state.canvas = document.getElementById('grindCanvas');
    if (!state.canvas) return;
    state.ctx = state.canvas.getContext('2d', { alpha: true });
    if (!state.ctx) return;
    state.initialized = true;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    state.reduced = motionQuery.matches;
    refreshPalette();
    resize();
    state.scrollTarget = window.scrollY || 0;
    state.scroll = state.scrollTarget;

    if (state.reduced) {
      state.intro.active = false;
      drawFrame();
    } else {
      startLoop();
    }

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('grind:themechange', () => {
      pulse();
    });
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', (event) => setReduced(event.matches));
    }
  }

  function stats() {
    const fanLines = state.fans.reduce((sum, fan) => sum + fan.lines.length, 0);
    return {
      initialized: state.initialized,
      mode: state.reduced ? 'static' : 'animated',
      dpr: state.dpr,
      fans: state.fans.length,
      fanLines,
      loose: state.loose.length,
      hatches: state.hatches.length,
      totalLines: fanLines + state.loose.length + state.hatches.length,
      dust: state.dust.length,
      sparks: state.sparks.length,
      sweepActive: Boolean(state.sweep),
      pulseActive: Boolean(state.pulseEvent),
      introActive: state.intro.active,
      running: state.running,
      clock: state.clock,
      w: state.w,
      h: state.h,
    };
  }

  return {
    init,
    stats,
    pulse,
    refreshPalette,
    get isReduced() { return state.reduced; },
  };
})();

/* Expose on window for the boot sequence in js/app.js and 404.html. */
window.GrindBackground = GrindBackground;
