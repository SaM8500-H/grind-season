/* ==========================================================================
   GRIND SEASON — motion engine
   Mechanical, snappy UI motion: scroll reveals, hairline draws, stat
   count-ups, diagonal wipes, sticky header state, hero parallax and the
   desktop crosshair cursor with a faint spark trail.
   Animates transform / opacity / clip-path only; fully disabled under
   prefers-reduced-motion.
   ========================================================================== */

'use strict';

const Motion = (() => {
  const state = {
    reduced: false,
    initialized: false,
    boardStarted: false,
    revealObserver: null,
    revealTargets: [],
    wipeTimer: 0,
    shiftTimer: 0,
    scrollRaf: 0,
    countUps: [],
    cursor: {
      enabled: false,
      visible: false,
      el: null,
      trail: null,
      sparks: 0,
      lastSparkAt: 0,
      lastX: 0,
      lastY: 0,
    },
    media: {},
  };

  const REVEAL_SELECTORS = ['.capture', '.log', '.player-card', '.quests-card', '.pass-card', '.footer'];
  const RULE_HOSTS = ['.capture', '.log', '.player-card', '.quests-card', '.pass-card'];
  const COUNT_TARGETS = ['#streakCount', '#bestStreak', '#totalDone', '#passXp'];
  const HOT_SELECTOR = 'a, button, input, select, textarea, label, summary, [role="button"], [role="checkbox"], [role="option"], [role="switch"], .task, .theme-choice, .auth-theme-btn';

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  /* ---------- Wipe transition ---------- */

  function wipe() {
    if (state.reduced) return;
    const layer = document.getElementById('wipeLayer');
    if (!layer) return;
    layer.classList.remove('is-wiping');
    // Force a reflow so the animation restarts on rapid-fire switches.
    void layer.offsetWidth;
    layer.classList.add('is-wiping');
    window.clearTimeout(state.wipeTimer);
    state.wipeTimer = window.setTimeout(() => layer.classList.remove('is-wiping'), 640);
  }

  /* ---------- Theme shift (signature theme-change transition) ---------- */

  function themeShift(label) {
    if (state.reduced) return;
    const layer = document.getElementById('themeShiftLayer');
    if (!layer) return;
    const name = String(label || '').trim();
    const word = document.getElementById('themeShiftWord');
    const tag = document.getElementById('themeShiftTag');
    if (word) word.textContent = name;
    if (tag) tag.textContent = name ? `THEME // ${name.toUpperCase()}` : 'THEME // SHIFT';

    layer.classList.remove('is-active');
    try {
      if (layer.matches(':popover-open')) layer.hidePopover();
    } catch (err) { /* popover API unavailable — class alone drives the layer */ }
    // Force a reflow so every blade animation restarts on rapid-fire switches.
    void layer.offsetWidth;
    layer.classList.add('is-active');
    try {
      if (typeof layer.showPopover === 'function' && !layer.matches(':popover-open')) layer.showPopover();
    } catch (err) { /* fixed-position fallback */ }

    window.clearTimeout(state.shiftTimer);
    state.shiftTimer = window.setTimeout(() => {
      layer.classList.remove('is-active');
      try {
        if (layer.matches(':popover-open')) layer.hidePopover();
      } catch (err) { /* ignore */ }
    }, 900);
  }

  function themeShiftStop() {
    const layer = document.getElementById('themeShiftLayer');
    window.clearTimeout(state.shiftTimer);
    if (!layer) return;
    layer.classList.remove('is-active');
    try {
      if (layer.matches(':popover-open')) layer.hidePopover();
    } catch (err) { /* ignore */ }
  }

  /* ---------- Scroll reveals + hairline draws ---------- */

  function prepareRuleHosts(root = document) {
    root.querySelectorAll(RULE_HOSTS.join(',')).forEach((host) => {
      if (host.querySelector(':scope > .rv-rule')) return;
      const rule = document.createElement('span');
      rule.className = 'rv-rule';
      rule.setAttribute('aria-hidden', 'true');
      host.insertBefore(rule, host.firstChild);
    });
  }

  function revealObserver() {
    if (state.revealObserver) return state.revealObserver;
    if (typeof IntersectionObserver !== 'function') return null;
    state.revealObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        state.revealObserver.unobserve(entry.target);
      }
    }, { rootMargin: '0px', threshold: 0.04 });
    return state.revealObserver;
  }

  function observeReveals(root, options = {}) {
    if (state.reduced) return;
    const observer = revealObserver();
    const nodes = [];
    REVEAL_SELECTORS.forEach((selector) => {
      root.querySelectorAll(selector).forEach((el) => {
        if (!nodes.includes(el)) nodes.push(el);
      });
    });
    const stagger = options.stagger !== false;
    const viewportH = window.innerHeight || 800;
    nodes.forEach((el, index) => {
      if (el.classList.contains('rv') || el.classList.contains('is-in')) return;
      const rect = el.getBoundingClientRect();
      if (stagger) el.style.setProperty('--rv-delay', String(Math.min(index, 6) * 60));
      if (rect.top < viewportH * 0.94 && rect.bottom > 0) {
        // Already on screen: reveal on the next frame so the stagger still reads.
        el.classList.add('rv');
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => el.classList.add('is-in'));
        });
        state.revealTargets.push(el);
      } else {
        el.classList.add('rv');
        if (observer) observer.observe(el);
        else el.classList.add('is-in');
        state.revealTargets.push(el);
      }
    });
  }

  /* ---------- Number count-up ---------- */

  function cancelCountUps() {
    state.countUps.forEach((item) => window.cancelAnimationFrame(item.raf));
    state.countUps = [];
  }

  function countUp(el) {
    if (!el || state.reduced) return;
    const originalText = el.textContent;
    const ascii = (typeof toAsciiDigits === 'function' ? toAsciiDigits(originalText) : originalText).replace(/[^\d.-]/g, '');
    const target = Number(ascii);
    if (!Number.isFinite(target) || target <= 0 || target > 999999) return;

    const duration = 520;
    const format = (value) => {
      const base = typeof formatNumber === 'function' ? formatNumber(value) : String(value);
      return typeof toLocaleDigits === 'function' ? toLocaleDigits(base) : base;
    };

    const item = { raf: 0, el, start: 0, lastSet: originalText, done: false };
    state.countUps.push(item);

    const step = (now) => {
      if (item.done) return;
      // If something else updated the number while we were animating, yield immediately.
      if (el.textContent !== item.lastSet) {
        item.done = true;
        return;
      }
      if (!item.start) item.start = now;
      const progress = clamp((now - item.start) / duration, 0, 1);
      if (progress >= 1) {
        el.textContent = originalText;
        item.lastSet = originalText;
        item.done = true;
        return;
      }
      const value = Math.round(target * easeOut(progress));
      const next = format(value);
      el.textContent = next;
      item.lastSet = next;
      item.raf = window.requestAnimationFrame(step);
    };
    item.raf = window.requestAnimationFrame(step);
  }

  function startCountUps() {
    cancelCountUps();
    COUNT_TARGETS.forEach((selector) => countUp(document.querySelector(selector)));
  }

  /* ---------- Hero parallax + sticky header ---------- */

  function applyScroll() {
    state.scrollRaf = 0;
    const y = window.scrollY || window.pageYOffset || 0;
    const topbar = document.getElementById('topbar');
    if (topbar) topbar.classList.toggle('is-scrolled', y > 10);
    if (state.reduced) return;
    const tile = document.querySelector('.date-tile');
    if (tile) {
      const shift = clamp(y * 0.06, 0, 26);
      tile.style.setProperty('--par', `${shift.toFixed(1)}px`);
    }
    // Safety net: once the page is scrolled to the very bottom, nothing that
    // sits in the trailing gutter may stay hidden (the footer in particular).
    const doc = document.documentElement;
    if (window.innerHeight + y >= doc.scrollHeight - 4) {
      document.querySelectorAll('.rv:not(.is-in)').forEach((el) => {
        el.classList.add('is-in');
        if (state.revealObserver) state.revealObserver.unobserve(el);
      });
    }
  }

  function onScroll() {
    if (state.scrollRaf) return;
    state.scrollRaf = window.requestAnimationFrame(applyScroll);
  }

  /* ---------- Crosshair cursor + spark trail ---------- */

  function spawnCursorSpark(x, y) {
    const cursor = state.cursor;
    if (!cursor.trail || cursor.sparks >= 14) return;
    const spark = document.createElement('span');
    spark.className = 'cursor-spark';
    const dx = (Math.random() * 18 - 9).toFixed(1);
    const dy = (Math.random() * 18 - 9).toFixed(1);
    spark.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    spark.style.setProperty('--dx', `${dx}px`);
    spark.style.setProperty('--dy', `${dy}px`);
    spark.style.setProperty('--sz', `${Math.random() < 0.3 ? 3 : 2}px`);
    cursor.trail.appendChild(spark);
    cursor.sparks += 1;
    window.setTimeout(() => {
      if (spark.isConnected) spark.remove();
      cursor.sparks = Math.max(0, cursor.sparks - 1);
    }, 560);
  }

  function canUseCursor() {
    return !state.reduced && Boolean(state.media.fine && state.media.fine.matches);
  }

  function disableCursor() {
    const cursor = state.cursor;
    cursor.visible = false;
    if (cursor.el) cursor.el.classList.remove('is-visible', 'is-hot');
    document.documentElement.classList.remove('has-cursor');
  }

  function onPointerMove(event) {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    if (!canUseCursor()) return;
    const cursor = state.cursor;
    if (!cursor.el) return;

    if (!cursor.enabled) {
      cursor.enabled = true;
      cursor.trail = cursor.trail || document.getElementById('cursorTrail');
    }

    const x = event.clientX;
    const y = event.clientY;
    if (!cursor.visible) {
      cursor.visible = true;
      cursor.el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      cursor.el.classList.add('is-visible');
      document.documentElement.classList.add('has-cursor');
    } else {
      cursor.el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }

    const target = event.target;
    const hot = Boolean(target && target.closest && target.closest(HOT_SELECTOR));
    cursor.el.classList.toggle('is-hot', hot);

    const now = performance.now();
    const moved = Math.hypot(x - cursor.lastX, y - cursor.lastY);
    if (moved > 3 && now - cursor.lastSparkAt > 38) {
      cursor.lastSparkAt = now;
      spawnCursorSpark(x, y);
    }
    cursor.lastX = x;
    cursor.lastY = y;
  }

  function initCursor() {
    state.cursor.el = document.getElementById('cursor');
    if (!state.cursor.el) return;

    if (!document.getElementById('cursorTrail')) {
      const trail = document.createElement('div');
      trail.id = 'cursorTrail';
      trail.className = 'cursor-trail';
      trail.setAttribute('aria-hidden', 'true');
      document.body.appendChild(trail);
    }
    state.cursor.trail = document.getElementById('cursorTrail');

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'touch') disableCursor();
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', disableCursor);
    window.addEventListener('blur', disableCursor);
  }

  /* ---------- Board lifecycle ---------- */

  function prepareBoardDom() {
    prepareRuleHosts(document);
  }

  function startBoard() {
    state.boardStarted = true;
    prepareBoardDom();
    window.requestAnimationFrame(() => {
      observeReveals(document, { stagger: true });
    });
    startCountUps();
    applyScroll();
  }

  /* ---------- Boot ---------- */

  function markReady() {
    document.body.classList.add('is-ready');
    document.body.classList.remove('is-booting');
  }

  function setReduced(reduced) {
    state.reduced = reduced;
    document.documentElement.classList.toggle('reduce-motion', reduced);
    if (reduced) {
      disableCursor();
      cancelCountUps();
      wipeLayerStop();
      themeShiftStop();
      document.querySelectorAll('.rv').forEach((el) => el.classList.add('is-in'));
    }
  }

  function wipeLayerStop() {
    const layer = document.getElementById('wipeLayer');
    if (layer) layer.classList.remove('is-wiping');
    window.clearTimeout(state.wipeTimer);
  }

  function init() {
    if (state.initialized) return;
    state.initialized = true;

    state.media.reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    state.media.fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    state.reduced = state.media.reduce.matches;
    document.documentElement.classList.toggle('reduce-motion', state.reduced);

    if (typeof state.media.reduce.addEventListener === 'function') {
      state.media.reduce.addEventListener('change', (event) => setReduced(event.matches));
    }
    if (typeof state.media.fine.addEventListener === 'function') {
      state.media.fine.addEventListener('change', () => {
        if (!canUseCursor()) disableCursor();
      });
    }

    prepareRuleHosts(document);
    initCursor();
    applyScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Reveal the load choreography after the first frame paints.
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(markReady);
    });
  }

  return {
    init,
    wipe,
    themeShift,
    startBoard,
    onScroll,
    get isReduced() { return state.reduced; },
    stats() {
      const shiftLayer = document.getElementById('themeShiftLayer');
      return {
        reduced: state.reduced,
        initialized: state.initialized,
        boardStarted: state.boardStarted,
        revealTargets: state.revealTargets.length,
        cursorEnabled: state.cursor.enabled,
        cursorVisible: state.cursor.visible,
        themeShiftActive: Boolean(shiftLayer && shiftLayer.classList.contains('is-active')),
      };
    },
  };
})();

/* Expose on window for the boot sequence in js/app.js. */
window.Motion = Motion;
