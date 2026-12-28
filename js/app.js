/* ==========================================================================
   GRIND SEASON — interactions, accounts, language, events, boot
   ========================================================================== */

'use strict';

const ui = {
  filter: 'open',
  editingId: null,
  editDraft: { title: '', priority: 'medium', tags: '' },
  newIds: new Set(),
  lastDayKey: dateKey(),
  tierQueue: [],
  tierPhase: 'idle',
  tierTimer: null,
  captureErrorTimer: null,
  announceTimer: null,
  skipConfirmFocus: false,

  /* Auth gate state */
  gateOpen: false,
  gateStep: 'loading', // loading | email | sent | confirm | error
  gateLoading: { titleKey: 'auth.loading.session.title', textKey: 'auth.loading.session.text' },
  gateError: null, // { titleKey, textKey, retry, signOut, back }
  authBusy: false,
  authBusyAction: null, // send | resend | confirm | signout
  emailErrorKey: null,
  confirmErrorKey: null,
  sentErrorKey: null,
  resendTimer: null,
  pendingEmail: '',
  pendingSentAt: 0,
  link: null, // { href } while an email-link sign-in is being resolved
  bootToken: 0,
  authReady: false,
  unsubscribeAuth: null,
  pendingSignOutToast: false,

  /* Board + sync state */
  boardGeneration: 0,
  syncErrorKey: null,
  legacy: null, // { legacy, account } while the import offer is open
  importBusy: false,
  legacyImported: false,
};

const RESEND_COOLDOWN_MS = 45 * 1000;
const LEGACY_OFFER_KEY = 'grind-season:legacyOfferDone';

/* ---------- Small UI helpers ---------- */

function focusCapture(options = { preventScroll: true }) {
  if (ui.gateOpen) return;
  if (els.captureInput) els.captureInput.focus(options);
}

function announce(message) {
  window.clearTimeout(ui.announceTimer);
  els.announcer.textContent = '';
  ui.announceTimer = window.setTimeout(() => {
    els.announcer.textContent = message;
  }, 40);
}

function listSeparator() {
  return currentLang === 'fa' ? '، ' : ', ';
}

function getTaskEls() {
  return Array.from(els.taskList.querySelectorAll('.task'));
}

function findTaskEl(id) {
  return getTaskEls().find((el) => el.dataset.id === id) || null;
}

function focusAfterRemoval(preferredIndex, sameId = null) {
  if (sameId) {
    const sameCheck = findTaskEl(sameId)?.querySelector('.task-check');
    if (sameCheck) {
      sameCheck.focus({ preventScroll: true });
      return;
    }
  }
  const checks = Array.from(els.taskList.querySelectorAll('.task:not(.is-completing) .task-check'));
  if (checks.length) {
    const index = Math.max(0, Math.min(preferredIndex, checks.length - 1));
    checks[index].focus({ preventScroll: true });
  } else {
    focusCapture({ preventScroll: true });
  }
}

function showToast(messageHtml, options = {}) {
  const { icon = 'i-check', actionLabel = null, onAction = null, duration = 4800 } = options;

  while (els.toastStack.children.length >= 3) {
    els.toastStack.firstElementChild.remove();
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#${icon}"></use></svg><span class="toast-msg">${messageHtml}</span>${actionLabel ? `<button type="button" class="toast-action">${escapeHtml(actionLabel)}</button>` : ''}`;
  els.toastStack.appendChild(toast);

  let timer = null;
  const dismiss = () => {
    window.clearTimeout(timer);
    if (!toast.isConnected || toast.classList.contains('is-leaving')) return;
    toast.classList.add('is-leaving');
    window.setTimeout(() => toast.remove(), 220);
  };
  const arm = (ms) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(dismiss, ms);
  };

  arm(duration);
  toast.addEventListener('mouseenter', () => window.clearTimeout(timer));
  toast.addEventListener('mouseleave', () => arm(2200));

  const actionBtn = toast.querySelector('.toast-action');
  if (actionBtn) {
    actionBtn.addEventListener('click', () => {
      dismiss();
      if (typeof onAction === 'function') onAction();
    });
  }
  return toast;
}

function closeAllToasts() {
  els.toastStack.innerHTML = '';
}

function openModal(dialog) {
  if (!dialog || dialog.open) return;
  setThemeMenu(false);
  if (window.Motion) Motion.wipe();
  dialog.showModal();
  document.body.classList.add('no-scroll');
}

function closeModal(dialog) {
  if (dialog && dialog.open) dialog.close();
}

/* ---------- Top-bar theme switch ---------- */

function setThemeMenu(open, options = {}) {
  if (!els.themeMenu || !els.themeToggle) return;
  const shouldOpen = Boolean(open);
  els.themeMenu.hidden = !shouldOpen;
  els.themeSwitch.classList.toggle('is-open', shouldOpen);
  els.themeToggle.setAttribute('aria-expanded', String(shouldOpen));
  if (!shouldOpen) return;
  if (options.focus) {
    const current = els.themeMenuOptions.querySelector('.theme-choice.is-active');
    const target = current || els.themeMenuOptions.querySelector('.theme-choice');
    if (target) window.setTimeout(() => target.focus({ preventScroll: true }), 0);
  }
}

function chooseTheme(themeId, options = {}) {
  if (!isThemeId(themeId)) return;
  const result = equipTheme(themeId);
  if (!result.ok) return;
  const changed = document.documentElement.dataset.theme !== result.theme.id;
  renderAll();
  setThemeMenu(false);
  if (changed) {
    if (window.Motion) Motion.themeShift(themeName(result.theme));
    GameAudio.play('add');
    announce(t('toast.themeEquipped', { name: themeName(result.theme) }));
  }
  if (options.focusToggle && els.themeToggle) els.themeToggle.focus({ preventScroll: true });
  if (options.focusAuth) {
    const target = document.querySelector(`#authThemeOptions [data-theme-id="${result.theme.id}"]`);
    if (target) target.focus({ preventScroll: true });
  }
}

/* ---------- Quick capture ---------- */

const mobilePlaceholder = window.matchMedia('(max-width: 560px)');

function syncCapturePlaceholder() {
  els.captureInput.placeholder = mobilePlaceholder.matches
    ? t('capture.placeholderMobile')
    : t('capture.placeholder');
}

function previewIconFor(priorityId) {
  if (priorityId === 'high') return '#i-crown';
  if (priorityId === 'low') return '#i-flag';
  return '#i-target';
}

function updatePreview() {
  const raw = els.captureInput.value;
  if (!raw.trim()) {
    els.captureHints.hidden = false;
    els.capturePreview.hidden = true;
    return;
  }

  const parsed = parseQuickAdd(raw);
  const priority = PRIORITIES[parsed.priority];

  els.captureHints.hidden = true;
  els.capturePreview.hidden = false;
  els.previewTitle.textContent = parsed.title || t('capture.previewUntitled');
  els.previewTitle.style.color = parsed.title ? '' : 'var(--dim)';
  els.previewPriority.className = `chip chip--priority p-${priority.id}`;
  const use = els.previewPriority.querySelector('use');
  if (use) use.setAttribute('href', previewIconFor(priority.id));
  els.previewPriorityText.textContent = priorityLabel(priority.id).toUpperCase();
  els.previewTags.innerHTML = parsed.tags.map((tag) => `<span class="chip chip--tag" dir="ltr">#${escapeHtml(tag)}</span>`).join('');
  els.previewXp.textContent = `+${toLocaleDigits(priority.xp)} XP`;
}

function showCaptureError(message) {
  els.captureBar.classList.remove('is-error');
  // Force a reflow so the shake animation can replay.
  void els.captureBar.offsetWidth;
  els.captureBar.classList.add('is-error');
  window.clearTimeout(ui.captureErrorTimer);
  ui.captureErrorTimer = window.setTimeout(() => els.captureBar.classList.remove('is-error'), 650);
  GameAudio.play('error');
  announce(message);
  focusCapture({ preventScroll: true });
}

function insertToken(rawToken) {
  const input = els.captureInput;
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? start;
  let token = rawToken;

  const before = input.value.slice(0, start);
  const after = input.value.slice(end);
  if (before && !/\s$/.test(before)) token = ` ${token}`;
  if (after && !/^\s/.test(after)) token = `${token} `;

  input.value = before + token + after;
  const cursor = before.length + token.length;
  input.focus({ preventScroll: true });
  input.setSelectionRange(cursor, cursor);
  updatePreview();
}

function processEvents(events, options = {}) {
  if (!events || !events.length) return;
  const hasTier = events.some((event) => event.type === 'tierUp');
  let questSoundPlayed = false;

  for (const event of events) {
    if (event.type === 'xp') {
      if (options.taskRect) {
        spawnXpFloat(
          options.taskRect.left + options.taskRect.width / 2,
          options.taskRect.top,
          `+${toLocaleDigits(event.xp)} XP`
        );
      }
    } else if (event.type === 'quest') {
      const questEl = els.dailyList.querySelector(`[data-quest-id="${event.quest.id}"]`);
      if (questEl) {
        const rect = questEl.getBoundingClientRect();
        const edge = document.documentElement.dir === 'rtl' ? rect.left + 30 : rect.right - 30;
        spawnXpFloat(edge, rect.top + 18, `+${toLocaleDigits(event.xp)} XP`, { variant: 'quest' });
      }
      showToast(t('daily.clearedToast', {
        name: escapeHtml(dailyName(event.quest)),
        xp: toLocaleDigits(event.xp),
      }), { icon: 'i-spark', duration: 4600 });
      if (options.playQuestSound !== false && !hasTier && !questSoundPlayed) {
        GameAudio.play('quest');
        questSoundPlayed = true;
      }
    } else if (event.type === 'tierUp') {
      queueTierUp(event.tier, event.reward);
    }
  }
}

function questSuffix(questNames) {
  if (!questNames.length) return '';
  return t('quest.suffix', { names: questNames.join(listSeparator()) });
}

function handleAdd() {
  const raw = els.captureInput.value;
  const parsed = parseQuickAdd(raw);
  if (!parsed.title) {
    showCaptureError(raw.trim() ? t('add.errEmptyTitle') : t('add.errEmpty'));
    return;
  }

  const result = addQuest(raw);
  if (!result.ok) {
    showCaptureError(t('add.errFailed'));
    return;
  }

  els.captureInput.value = '';
  updatePreview();
  ui.newIds.add(result.task.id);
  ui.editingId = null;
  if (ui.filter === 'done') ui.filter = 'open';

  const events = result.events || [];
  const claimIds = events.filter((event) => event.type === 'quest').map((event) => event.quest.id);
  const hasQuest = claimIds.length > 0;
  const hasTier = events.some((event) => event.type === 'tierUp');

  setTheme(state.settings.themeId);
  renderPlayerCard();
  renderDailyQuests(claimIds);
  renderPass({ scroll: hasTier, smooth: hasTier });
  renderLogHeader();
  renderTasks();
  focusCapture({ preventScroll: true });

  if (!hasQuest) GameAudio.play('add');
  processEvents(events, { playQuestSound: !hasTier });

  const questNames = events.filter((event) => event.type === 'quest').map((event) => dailyName(event.quest));
  const message = t('add.announce', {
    title: result.task.title,
    xp: toLocaleDigits(PRIORITIES[result.task.priority].xp),
  }) + questSuffix(questNames);
  announce(message);
}

/* ---------- Task actions ---------- */

function handleToggle(id, li, checkBtn, viaKeyboard) {
  if (!li || li.classList.contains('is-completing')) return;
  const task = state.tasks.find((item) => item.id === id);
  if (!task) return;

  const index = Math.max(0, getTaskEls().indexOf(li));
  const filterAtAction = ui.filter;

  if (!task.completed) {
    const rect = checkBtn.getBoundingClientRect();
    const wasRewarded = task.rewarded;
    const result = completeTask(id);
    if (!result.ok) return;

    li.classList.add('is-completing');
    checkBtn.setAttribute('aria-checked', 'true');
    li.querySelectorAll('.task-actions button').forEach((btn) => { btn.disabled = true; });

    const events = result.events || [];
    const claimIds = events.filter((event) => event.type === 'quest').map((event) => event.quest.id);
    const hasQuest = claimIds.length > 0;
    const hasTier = events.some((event) => event.type === 'tierUp');

    setTheme(state.settings.themeId);
    renderPlayerCard();
    renderDailyQuests(claimIds);
    renderPass({ scroll: hasTier, smooth: hasTier });
    renderLogHeader();

    if (!hasQuest) GameAudio.play('complete');
    processEvents(events, { taskRect: rect, playQuestSound: !hasTier });

    const xpGained = events.filter((event) => event.type === 'xp').reduce((sum, event) => sum + event.xp, 0);
    const questNames = events.filter((event) => event.type === 'quest').map((event) => dailyName(event.quest));
    if (!wasRewarded) {
      let message = t('toggle.announce', { title: task.title });
      if (xpGained) message += t('toggle.xp', { xp: toLocaleDigits(xpGained) });
      message += questSuffix(questNames);
      announce(message);
    } else {
      announce(t('toggle.again', { title: task.title }));
    }

    window.setTimeout(() => {
      renderTasks();
      renderLogHeader();
      if (ui.filter === filterAtAction) {
        if (filterAtAction === 'all') focusAfterRemoval(index, id);
        else if (viaKeyboard) focusAfterRemoval(index, null);
      }
    }, 440);
    return;
  }

  const result = uncompleteTask(id);
  if (!result.ok) return;

  setTheme(state.settings.themeId);
  renderPlayerCard();
  renderDailyQuests();
  renderPass({ scroll: false });
  renderLogHeader();
  renderTasks();
  GameAudio.play('undo');
  announce(t('reopen.announce', { title: task.title }));

  if (ui.filter === 'all') focusAfterRemoval(index, id);
  else if (viaKeyboard) focusAfterRemoval(index, null);
}

function handleEdit(id) {
  const task = state.tasks.find((item) => item.id === id);
  if (!task) return;
  ui.editingId = id;
  ui.editDraft = {
    title: task.title,
    priority: task.priority,
    tags: task.tags.map((tag) => `#${tag}`).join(' '),
  };
  renderTasks();
}

function cancelEdit(returnFocus = true) {
  const id = ui.editingId;
  if (!id) return;
  ui.editingId = null;
  renderTasks();
  if (!returnFocus) return;
  const editBtn = findTaskEl(id)?.querySelector('[data-action="edit"]');
  if (editBtn) editBtn.focus({ preventScroll: true });
  else focusCapture({ preventScroll: true });
  announce(t('edit.cancelled'));
}

function saveEdit(form) {
  const li = form.closest('.task');
  const id = li?.dataset.id;
  if (!id) return;

  const titleInput = form.querySelector('.edit-title');
  const tagsInput = form.querySelector('.edit-tags');
  const title = titleInput ? titleInput.value : ui.editDraft.title;
  const rawTags = tagsInput ? tagsInput.value : ui.editDraft.tags;
  const result = updateTask(id, { title, priority: ui.editDraft.priority, tags: parseTagsInput(rawTags) });

  if (!result.ok) {
    if (titleInput) {
      titleInput.classList.add('is-invalid');
      titleInput.focus({ preventScroll: true });
      titleInput.select();
    }
    GameAudio.play('error');
    announce(t('edit.invalid'));
    return;
  }

  ui.editingId = null;
  renderLogHeader();
  renderTasks();
  GameAudio.play('save');
  announce(t('edit.updated', { title: result.task.title }));

  const editBtn = findTaskEl(id)?.querySelector('[data-action="edit"]');
  if (editBtn) editBtn.focus({ preventScroll: true });
  else focusCapture({ preventScroll: true });
}

function handleDelete(id, viaKeyboard) {
  const li = findTaskEl(id);
  const index = li ? Math.max(0, getTaskEls().indexOf(li)) : 0;
  const result = deleteTask(id);
  if (!result.ok) return;

  if (ui.editingId === id) ui.editingId = null;
  renderLogHeader();
  renderTasks();
  GameAudio.play('delete');
  if (viaKeyboard) focusAfterRemoval(index, null);
  announce(t('delete.announce', { title: result.task.title }));

  showToast(t('delete.toast', { title: escapeHtml(truncate(result.task.title, 42)) }), {
    icon: 'i-trash',
    actionLabel: t('undo'),
    duration: 6500,
    onAction: () => {
      restoreTasks([{ task: result.task, index: result.index }]);
      renderLogHeader();
      renderTasks();
      GameAudio.play('undo');
      announce(t('delete.restored', { title: result.task.title }));
      const check = findTaskEl(result.task.id)?.querySelector('.task-check');
      if (check) check.focus({ preventScroll: true });
      else focusCapture({ preventScroll: true });
    },
  });
}

function handleClearDone(viaKeyboard) {
  const result = clearDone();
  if (!result.ok) return;

  ui.editingId = null;
  renderLogHeader();
  renderTasks();
  GameAudio.play('delete');
  if (viaKeyboard) focusAfterRemoval(0, null);

  const count = result.removed.length;
  announce(tp('clear.announce', count, { count: toLocaleDigits(count) }));

  showToast(tp('clear.toast', count, { count: toLocaleDigits(count) }), {
    icon: 'i-trash',
    actionLabel: t('undo'),
    duration: 6500,
    onAction: () => {
      restoreTasks(result.removed);
      renderLogHeader();
      renderTasks();
      GameAudio.play('undo');
      announce(t('clear.restored'));
      const firstCheck = els.taskList.querySelector('.task-check');
      if (firstCheck) firstCheck.focus({ preventScroll: true });
      else focusCapture({ preventScroll: true });
    },
  });
}

function setFilter(filter) {
  if (!['open', 'done', 'all'].includes(filter) || ui.filter === filter) return;
  ui.filter = filter;
  ui.editingId = null;
  if (window.Motion) Motion.wipe();
  renderLogHeader();
  renderTasks();
  announce(t(`filter.announce.${filter}`));
}

/* ---------- Tier-up overlay ---------- */

function fillTierOverlay(tier, reward) {
  const season = getSeasonInfo();
  const title = reward.title ? getTitle(reward.title) : null;
  const theme = reward.theme ? getTheme(reward.theme) : null;

  els.tierUpKicker.textContent = t('tierUp.kicker', { season: toLocaleDigits(season.seasonLabel) });
  els.tierUpNumber.textContent = padNum(tier);
  els.tierUpHeadline.textContent = (title ? titleName(title) : themeName(theme)).toUpperCase();

  let sub;
  if (title && theme) {
    sub = t('tierUp.sub.both', { title: titleName(title), theme: themeName(theme) });
  } else if (title) {
    sub = t('tierUp.sub.title');
  } else {
    sub = t('tierUp.sub.theme');
  }
  els.tierUpSub.textContent = sub;

  const parts = [];
  if (title) parts.push(t('tierUp.rewardTitle', { name: titleName(title).toUpperCase() }));
  if (theme) parts.push(t('tierUp.rewardTheme', { name: themeName(theme).toUpperCase() }));
  els.tierUpReward.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#${reward.icon}"></use></svg><span>${escapeHtml(parts.join('   +   '))}</span>`;
}

function queueTierUp(tier, reward) {
  if (!reward) return;
  ui.tierQueue.push({ tier, reward });
  if (ui.tierPhase === 'idle') showNextTierUp();
}

function showNextTierUp() {
  const next = ui.tierQueue.shift();
  if (!next) {
    ui.tierPhase = 'idle';
    return;
  }

  fillTierOverlay(next.tier, next.reward);
  // Themes are never changed by a tier-up; only the newly earned title applies.
  setTheme(state.settings.themeId);

  ui.tierPhase = 'visible';
  els.tierUpOverlay.hidden = false;
  els.app.inert = true;
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => els.tierUpOverlay.classList.add('is-open'));
  });

  window.clearTimeout(ui.tierTimer);
  ui.tierTimer = window.setTimeout(finishTierUp, 5200);

  GameAudio.play('tier');
  const activeTheme = getTheme(state.settings.themeId);
  Confetti.burst([activeTheme.accent, activeTheme.text, activeTheme.particle, activeTheme.muted], 170);

  try {
    els.tierUpClose.focus({ preventScroll: true });
  } catch (err) {
    // Focus is best-effort here; the overlay is still visible and clickable.
  }
}

function finishTierUp() {
  if (ui.tierPhase !== 'visible') return;
  ui.tierPhase = 'closing';
  window.clearTimeout(ui.tierTimer);
  els.tierUpOverlay.classList.remove('is-open');

  const wait = prefersReducedMotion() ? 0 : 240;
  window.setTimeout(() => {
    els.tierUpOverlay.hidden = true;
    if (ui.tierQueue.length) {
      ui.tierPhase = 'idle';
      showNextTierUp();
      return;
    }
    ui.tierPhase = 'idle';
    els.app.inert = false;
    setTheme(state.settings.themeId);
    if (!document.querySelector('dialog[open]')) focusCapture({ preventScroll: true });
  }, wait);
}

function closeTierOverlayNow() {
  window.clearTimeout(ui.tierTimer);
  ui.tierQueue = [];
  ui.tierPhase = 'idle';
  els.tierUpOverlay.classList.remove('is-open');
  els.tierUpOverlay.hidden = true;
  els.app.inert = false;
}

/* ---------- Locker, settings, reset ---------- */

function toggleSound() {
  const enabled = setSoundEnabled(!state.settings.sound);
  renderSoundControls();
  if (enabled) GameAudio.play('on');
  announce(t(enabled ? 'sound.enabledAnnounce' : 'sound.disabledAnnounce'));
}

function performReset() {
  ui.skipConfirmFocus = true;
  closeModal(els.confirmModal);

  closeTierOverlayNow();

  resetSeason();
  ui.filter = 'open';
  ui.editingId = null;
  ui.newIds.clear();

  renderAll();
  closeAllToasts();
  showToast(t('reset.toast', { season: padNum(state.seasonNumber) }), { icon: 'i-spark', duration: 5200 });
  GameAudio.play('delete');
  announce(t('reset.announce', { season: padNum(state.seasonNumber) }));
  window.setTimeout(() => focusCapture({ preventScroll: true }), 30);
}

/* ---------- Clock, midnight rollover ---------- */

function tick() {
  if (!activeAccount || ui.gateOpen) return;
  const now = new Date();
  const today = dateKey(now);

  if (today !== ui.lastDayKey) {
    ui.lastDayKey = today;
    const info = ensureCurrentDay();
    ui.editingId = null;
    renderAll();

    if (info.seasonRolled) {
      showToast(t('reset.toastPass', { season: padNum(state.seasonNumber) }), { icon: 'i-spark', duration: 6200 });
      announce(t('reset.announceRolled', { season: padNum(state.seasonNumber) }));
    } else {
      showToast(t('newday.toast'), { icon: 'i-spark', duration: 4600 });
      announce(t('newday.announce'));
    }
  }

  updateClock(now);
}

/* ==========================================================================
   AUTH — Firebase email-link sign-in, gate states, sign-out
   ========================================================================== */

function isolateLtr(value) {
  return `\u2066${value}\u2069`;
}

/* ---------- Gate rendering ---------- */

function setBusyButton(button, idleKey, busyKey, busy) {
  if (!button) return;
  const key = busy ? busyKey : idleKey;
  button.disabled = busy;
  button.dataset.i18n = key;
  const label = t(key);
  if (button.textContent !== label) button.textContent = label;
}

function clearGateErrors() {
  ui.emailErrorKey = null;
  ui.confirmErrorKey = null;
  ui.sentErrorKey = null;
  for (const errorEl of [els.emailError, els.confirmError, els.sentError]) {
    if (!errorEl) continue;
    errorEl.hidden = true;
    errorEl.textContent = '';
  }
  if (els.emailInput) els.emailInput.classList.remove('is-invalid');
  if (els.confirmEmail) els.confirmEmail.classList.remove('is-invalid');
}

function showGateFieldError(which, key) {
  const errorEl = which === 'confirm' ? els.confirmError : which === 'sent' ? els.sentError : els.emailError;
  if (which === 'confirm') ui.confirmErrorKey = key;
  else if (which === 'sent') ui.sentErrorKey = key;
  else ui.emailErrorKey = key;

  if (errorEl) {
    errorEl.textContent = t(key);
    errorEl.hidden = false;
  }
  const input = which === 'confirm' ? els.confirmEmail : which === 'email' ? els.emailInput : null;
  if (input) {
    input.classList.add('is-invalid');
    input.focus({ preventScroll: true });
  }
}

function resendSecondsLeft() {
  if (!ui.pendingSentAt) return 0;
  return Math.max(0, Math.ceil((ui.pendingSentAt + RESEND_COOLDOWN_MS - Date.now()) / 1000));
}

function renderResendButton() {
  if (!els.resendBtn) return;
  const seconds = resendSecondsLeft();
  const sending = ui.authBusy && ui.authBusyAction === 'resend';
  const label = sending
    ? t('auth.sent.sending')
    : seconds > 0
      ? t('auth.sent.resendIn', { seconds: toLocaleDigits(seconds) })
      : t('auth.sent.resend');
  if (els.resendBtn.textContent !== label) els.resendBtn.textContent = label;
  els.resendBtn.disabled = sending || seconds > 0 || ui.authBusy;
  els.resendBtn.classList.toggle('is-cooling', seconds > 0 && !sending);
}

function renderGate() {
  const step = ui.gateStep;
  els.authLoadingStep.hidden = step !== 'loading';
  els.emailForm.hidden = step !== 'email';
  els.sentStep.hidden = step !== 'sent';
  els.confirmForm.hidden = step !== 'confirm';
  els.gateErrorStep.hidden = step !== 'error';
  els.authGate.dataset.step = step;

  if (step === 'loading') {
    els.authLoadingTitle.textContent = t(ui.gateLoading.titleKey);
    els.authLoadingText.textContent = t(ui.gateLoading.textKey);
  } else if (step === 'sent') {
    els.sentText.textContent = t('auth.sent.body', { email: isolateLtr(ui.pendingEmail) });
  } else if (step === 'error') {
    const info = ui.gateError || {
      titleKey: 'auth.error.generic.title',
      textKey: 'auth.error.generic.body',
      retry: 'boot',
      signOut: false,
      back: false,
    };
    els.gateErrorTitle.textContent = t(info.titleKey);
    els.gateErrorText.textContent = t(info.textKey);
    els.gateRetryBtn.hidden = !info.retry;
    els.gateSignOutBtn.hidden = !info.signOut;
    els.gateBackBtn.hidden = !info.back;
  }

  if (ui.emailErrorKey && els.emailError) els.emailError.textContent = t(ui.emailErrorKey);
  if (ui.confirmErrorKey && els.confirmError) els.confirmError.textContent = t(ui.confirmErrorKey);
  if (ui.sentErrorKey && els.sentError) els.sentError.textContent = t(ui.sentErrorKey);

  setBusyButton(els.emailSubmit, 'auth.email.submit', 'auth.email.busy', ui.authBusy && ui.authBusyAction === 'send');
  setBusyButton(els.confirmSubmit, 'auth.confirm.submit', 'auth.confirm.busy', ui.authBusy && ui.authBusyAction === 'confirm');
  renderResendButton();

  if (els.changeEmailBtn) els.changeEmailBtn.disabled = Boolean(ui.authBusy);
  if (els.confirmCancel) els.confirmCancel.disabled = Boolean(ui.authBusy);
  if (els.gateRetryBtn) els.gateRetryBtn.disabled = Boolean(ui.authBusy);
  if (els.gateSignOutBtn) els.gateSignOutBtn.disabled = Boolean(ui.authBusy);
  if (els.gateBackBtn) els.gateBackBtn.disabled = Boolean(ui.authBusy);
}

function focusGateControl() {
  if (!ui.gateOpen) return;
  const step = ui.gateStep;
  let target = null;
  if (step === 'email') target = els.emailInput;
  else if (step === 'confirm') target = ui.confirmErrorKey ? null : els.confirmEmail;
  else if (step === 'sent') target = els.sentStep;
  else if (step === 'error') {
    const info = ui.gateError || {};
    target = info.retry ? els.gateRetryBtn : info.signOut ? els.gateSignOutBtn : info.back ? els.gateBackBtn : els.gateErrorStep;
  }
  if (!target || target.hidden) return;
  try {
    target.focus({ preventScroll: true });
  } catch (err) {
    // Focusing is best-effort.
  }
}

function focusGateSoon(step) {
  window.setTimeout(() => {
    if (ui.gateOpen && ui.gateStep === step) focusGateControl();
  }, 40);
}

function openGate() {
  if (ui.gateOpen) return;
  closeAllToasts();
  setThemeMenu(false);
  for (const dialog of els.modals) closeModal(dialog);
  document.body.classList.remove('no-scroll', 'has-board', 'is-board');
  ui.gateOpen = true;
  document.body.classList.add('auth-active');
  els.authGate.hidden = false;
  els.app.inert = true;
  renderThemeControls();
}

function hideAuthGate() {
  ui.gateOpen = false;
  ui.gateError = null;
  stopResendTimer();
  clearGateErrors();
  if (els.authGate) els.authGate.hidden = true;
  document.body.classList.remove('auth-active');
  document.body.classList.add('has-board', 'is-board');
  if (els.app) els.app.inert = false;
}

function showGateLoading(titleKey, textKey) {
  openGate();
  ui.gateLoading = { titleKey, textKey };
  ui.gateStep = 'loading';
  renderGate();
}

function showGateEmail(options = {}) {
  const { prefill = null, focus = true } = options;
  openGate();
  stopResendTimer();
  clearGateErrors();
  ui.gateError = null;
  if (prefill !== null) els.emailInput.value = prefill;
  ui.gateStep = 'email';
  renderGate();
  renderLanguageControls();
  if (focus) focusGateSoon('email');
}

function showGateConfirm(options = {}) {
  const { email = null } = options;
  openGate();
  clearGateErrors();
  ui.gateError = null;
  if (email !== null) els.confirmEmail.value = email;
  ui.gateStep = 'confirm';
  renderGate();
  renderLanguageControls();
  focusGateSoon('confirm');
}

function showGateError(config) {
  openGate();
  stopResendTimer();
  ui.gateError = {
    titleKey: config.titleKey || 'auth.error.generic.title',
    textKey: config.textKey || 'auth.error.generic.body',
    retry: config.retry || null,
    signOut: Boolean(config.signOut),
    back: Boolean(config.back),
  };
  ui.gateStep = 'error';
  renderGate();
  renderLanguageControls();
  focusGateSoon('error');
}

/* ---------- Resend cooldown ---------- */

function stopResendTimer() {
  if (ui.resendTimer) {
    window.clearInterval(ui.resendTimer);
    ui.resendTimer = null;
  }
}

function startResendTimer() {
  stopResendTimer();
  ui.resendTimer = window.setInterval(() => {
    if (!ui.gateOpen || ui.gateStep !== 'sent') {
      stopResendTimer();
      return;
    }
    renderResendButton();
  }, 500);
}

/* ---------- Email-link sign-in flow ---------- */

function detachAuthListener() {
  if (!ui.unsubscribeAuth) return;
  try {
    ui.unsubscribeAuth();
  } catch (err) {
    // Listener teardown is best-effort.
  }
  ui.unsubscribeAuth = null;
}

/** Clears every bit of transient gate/auth state and stops board listeners. */
function resetGateAuthState() {
  ui.boardGeneration += 1;
  CloudSync.close();
  deactivateAccount();
  closeTierOverlayNow();
  detachAuthListener();
  ui.bootToken += 1;
  ui.booted = false;
  ui.authReady = false;
  ui.link = null;
  stopResendTimer();
  clearGateErrors();
  ui.gateError = null;
  ui.authBusy = false;
  ui.authBusyAction = null;
  ui.signOutBusy = false;
  ui.pendingEmail = '';
  ui.pendingSentAt = 0;
  ui.pendingSignOutToast = false;
  ui.syncErrorKey = null;
  renderSyncBanner();
}

function bootErrorConfig(error) {
  const key = Cloud.errorKey(error, 'auth');
  const code = Cloud.errorCode(error);
  const retry = code === 'config/missing' || code === 'config/file-protocol' ? null : 'boot';
  return { titleKey: `${key}.title`, textKey: `${key}.body`, retry, signOut: false, back: false };
}

/** Initializes the Firebase SDK, then routes to a pending link, a session, or the gate. */
async function bootAuth() {
  resetGateAuthState();
  const token = ui.bootToken;
  showGateLoading('auth.loading.session.title', 'auth.loading.session.text');
  renderLanguageControls();

  try {
    await Cloud.init();
  } catch (error) {
    if (token !== ui.bootToken) return;
    showGateError(bootErrorConfig(error));
    return;
  }
  if (token !== ui.bootToken) return;

  Cloud.setLanguage(currentLang);
  const href = window.location.href;

  if (Cloud.isEmailLink(href)) {
    // The link flow owns routing until it succeeds, fails, or is cancelled.
    ui.authReady = true;
    ui.unsubscribeAuth = Cloud.onAuthStateChanged((user) => {
      if (token === ui.bootToken) handleAuthState(user);
    });
    ui.booted = true;
    startEmailLink(href);
    return;
  }

  ui.authReady = false;
  ui.unsubscribeAuth = Cloud.onAuthStateChanged((user) => {
    if (token !== ui.bootToken) return;
    if (!ui.authReady) {
      ui.authReady = true;
      if (ui.link) return;
      const account = user ? Cloud.toAccount(user) : null;
      if (account) openBoard(account);
      else showGateEmail();
      return;
    }
    handleAuthState(user);
  });
  ui.booted = true;
}

/**
 * Persistent auth listener. The initial post-boot callback is handled by
 * bootAuth; this only deals with later changes (sign-out in another tab,
 * account switch, token refresh).
 */
function handleAuthState(user) {
  if (ui.link) return;

  if (user) {
    const account = Cloud.toAccount(user);
    if (!account) return;
    if (activeAccount && activeAccount.uid === account.uid) {
      if (!ui.gateOpen) return;
      if (ui.gateStep === 'loading' || ui.gateStep === 'error') return;
    }
    openBoard(account);
    return;
  }

  if (!activeAccount && ui.gateOpen) {
    // Signed-out callback while the gate is already up. Nothing to tear down
    // for the email/sent/confirm steps or a link error that is being shown.
    // Only a stale board-error state (its session has ended) falls back to
    // the email form.
    const info = ui.gateError || {};
    if (ui.gateStep === 'error' && (info.retry === 'board' || info.retry === 'signout')) {
      signedOutToGate();
    }
    return;
  }
  signedOutToGate();
}

function startEmailLink(href) {
  ui.link = { href };
  const stored = Cloud.getStoredEmail();

  if (!stored) {
    // Different device/browser: ask for the email that received the link.
    showGateConfirm({ email: '' });
    return;
  }

  showGateLoading('auth.loading.link.title', 'auth.loading.link.text');
  completeEmailLink(stored, href);
}

async function completeEmailLink(email, href) {
  if (!ui.link || ui.link.href !== href) return;
  try {
    const result = await Cloud.completeSignInLink(email, href);
    if (!ui.link || ui.link.href !== href) return;
    finishEmailLink(result);
  } catch (error) {
    if (!ui.link || ui.link.href !== href) return;
    const key = Cloud.errorKey(error, 'auth');

    if (key === 'auth.error.linkEmail') {
      // Remembered email doesn't match this link (shared browser, newer link
      // requested elsewhere). Ask for the address that actually received it.
      showGateConfirm({ email: '' });
      showGateFieldError('confirm', 'auth.error.linkEmail');
      return;
    }

    const retryable = key === 'auth.error.network' || key === 'auth.error.generic' || key === 'auth.error.sdkLoad';
    if (!retryable) {
      ui.link = null;
      Cloud.stripAuthParams();
    }
    showGateError({
      titleKey: `${key}.title`,
      textKey: `${key}.body`,
      retry: retryable ? 'link' : null,
      signOut: false,
      back: true,
    });
  }
}

function finishEmailLink(result) {
  const account = result && result.user ? Cloud.toAccount(result.user) : null;
  if (!account) {
    ui.link = null;
    Cloud.stripAuthParams();
    showGateError({
      titleKey: 'auth.error.generic.title',
      textKey: 'auth.error.generic.body',
      retry: 'boot',
      signOut: false,
      back: false,
    });
    return;
  }

  ui.link = null;
  Cloud.stripAuthParams();
  Cloud.clearStoredEmail();
  ui.pendingEmail = '';
  ui.pendingSentAt = 0;
  stopResendTimer();
  clearGateErrors();
  openBoard(account, { welcome: result.isNewUser ? 'signup' : 'login' });
}

/** Returns from the confirm/cancel/error gate states to the email form. */
function handleGateBack() {
  if (ui.authBusy || ui.signOutBusy) return;
  stopResendTimer();
  if (ui.link) {
    ui.link = null;
    Cloud.stripAuthParams();
  }
  clearGateErrors();
  ui.gateError = null;

  const current = Cloud.getCurrentUser();
  if (current) {
    const account = Cloud.toAccount(current);
    if (account) {
      openBoard(account);
      return;
    }
  }
  showGateEmail({ prefill: ui.pendingEmail || els.emailInput.value.trim() });
}

async function handleEmailSubmit() {
  if (ui.authBusy) return;
  clearGateErrors();

  const email = Cloud.normalizeEmail(els.emailInput.value);
  if (!Cloud.isValidEmail(email)) {
    showGateFieldError('email', 'auth.error.email');
    return;
  }

  ui.authBusy = true;
  ui.authBusyAction = 'send';
  renderGate();

  try {
    await Cloud.sendSignInLink(email);
  } catch (error) {
    ui.authBusy = false;
    ui.authBusyAction = null;
    renderGate();
    const key = Cloud.errorKey(error, 'auth');
    showGateError({
      titleKey: `${key}.title`,
      textKey: `${key}.body`,
      retry: key === 'auth.error.rateLimited' ? null : 'email',
      signOut: false,
      back: key === 'auth.error.rateLimited',
    });
    return;
  }

  ui.authBusy = false;
  ui.authBusyAction = null;
  ui.pendingEmail = email;
  ui.pendingSentAt = Date.now();
  clearGateErrors();
  ui.gateError = null;
  els.emailInput.value = email;
  ui.gateStep = 'sent';
  renderGate();
  startResendTimer();
  focusGateSoon('sent');
}

async function handleResend() {
  if (ui.authBusy) return;
  const email = ui.pendingEmail;
  if (!Cloud.isValidEmail(email)) {
    showGateEmail({ prefill: '' });
    return;
  }
  if (resendSecondsLeft() > 0) return;

  clearGateErrors();
  ui.authBusy = true;
  ui.authBusyAction = 'resend';
  renderGate();

  try {
    await Cloud.sendSignInLink(email);
  } catch (error) {
    ui.authBusy = false;
    ui.authBusyAction = null;
    renderGate();
    const key = Cloud.errorKey(error, 'auth');
    showGateFieldError('sent', key === 'auth.error.rateLimited' ? 'auth.error.rateLimitedPlain' : 'auth.error.sendFailed');
    return;
  }

  ui.authBusy = false;
  ui.authBusyAction = null;
  ui.pendingSentAt = Date.now();
  renderGate();
  startResendTimer();
  announce(t('auth.sent.resent'));
  focusGateSoon('sent');
}

function handleChangeEmail() {
  if (ui.authBusy) return;
  stopResendTimer();
  ui.pendingEmail = '';
  ui.pendingSentAt = 0;
  clearGateErrors();
  showGateEmail({ prefill: els.emailInput.value.trim() });
}

async function handleConfirmSubmit() {
  if (ui.authBusy) return;
  clearGateErrors();

  const href = ui.link && ui.link.href;
  if (!href) {
    showGateError({
      titleKey: 'auth.error.missing.title',
      textKey: 'auth.error.missing.body',
      retry: 'boot',
      signOut: false,
      back: false,
    });
    return;
  }

  const email = Cloud.normalizeEmail(els.confirmEmail.value);
  if (!Cloud.isValidEmail(email)) {
    showGateFieldError('confirm', 'auth.error.email');
    return;
  }

  ui.authBusy = true;
  ui.authBusyAction = 'confirm';
  ui.confirmErrorKey = null;
  if (els.confirmError) els.confirmError.hidden = true;
  els.confirmEmail.classList.remove('is-invalid');
  renderGate();

  try {
    const result = await Cloud.completeSignInLink(email, href);
    if (!ui.link || ui.link.href !== href) return;
    ui.authBusy = false;
    ui.authBusyAction = null;
    finishEmailLink(result);
  } catch (error) {
    if (!ui.link || ui.link.href !== href) return;
    ui.authBusy = false;
    ui.authBusyAction = null;
    const key = Cloud.errorKey(error, 'auth');

    if (key === 'auth.error.linkEmail') {
      renderGate();
      showGateFieldError('confirm', 'auth.error.linkEmail');
      return;
    }

    const retryable = key === 'auth.error.network' || key === 'auth.error.generic' || key === 'auth.error.sdkLoad';
    if (!retryable) {
      ui.link = null;
      Cloud.stripAuthParams();
    }
    showGateError({
      titleKey: `${key}.title`,
      textKey: `${key}.body`,
      retry: retryable ? 'confirm' : null,
      signOut: false,
      back: true,
    });
  }
}

function handleGateRetry() {
  if (ui.authBusy || ui.signOutBusy) return;
  const info = ui.gateError;
  if (!info || !info.retry) return;

  if (info.retry === 'email') {
    showGateEmail({ prefill: ui.pendingEmail || els.emailInput.value.trim() });
  } else if (info.retry === 'confirm') {
    openGate();
    ui.gateError = null;
    ui.gateStep = 'confirm';
    renderGate();
    handleConfirmSubmit();
  } else if (info.retry === 'link') {
    const href = ui.link && ui.link.href;
    if (href) startEmailLink(href);
    else bootAuth();
  } else if (info.retry === 'board') {
    retryBoard();
  } else if (info.retry === 'signout') {
    handleSignOut({ toast: false });
  } else {
    bootAuth();
  }
}

/* ---------- Sign-out ---------- */

async function handleSignOut(options = {}) {
  if (ui.signOutBusy || ui.authBusy) return;
  const fromGate = ui.gateOpen;
  ui.signOutBusy = true;
  if (fromGate) {
    ui.authBusy = true;
    ui.authBusyAction = 'signout';
    renderGate();
  } else {
    ui.pendingSignOutToast = Boolean(options.toast);
    if (els.signOutBtn) els.signOutBtn.disabled = true;
    if (els.accountLogoutBtn) els.accountLogoutBtn.disabled = true;
  }

  try {
    await Cloud.signOutUser();
  } catch (error) {
    ui.pendingSignOutToast = false;
    ui.signOutBusy = false;
    if (fromGate) {
      ui.authBusy = false;
      ui.authBusyAction = null;
      showGateError({
        titleKey: 'auth.error.signOut.title',
        textKey: 'auth.error.signOut.body',
        retry: 'signout',
        signOut: true,
        back: false,
      });
    } else {
      if (els.signOutBtn) els.signOutBtn.disabled = false;
      if (els.accountLogoutBtn) els.accountLogoutBtn.disabled = false;
      showToast(t('toast.signOutFailed'), { icon: 'i-flag', duration: 5200 });
      announce(t('toast.signOutFailed'));
    }
    return;
  }

  ui.signOutBusy = false;
  if (fromGate) {
    ui.authBusy = false;
    ui.authBusyAction = null;
    if (ui.gateStep === 'error') renderGate();
  } else {
    if (els.signOutBtn) els.signOutBtn.disabled = false;
    if (els.accountLogoutBtn) els.accountLogoutBtn.disabled = false;
  }
}

/** Shows the gate after the auth listener reports a signed-out state. */
function signedOutToGate() {
  const showToastAfter = ui.pendingSignOutToast;
  ui.boardGeneration += 1;
  CloudSync.close();
  deactivateAccount();
  closeTierOverlayNow();
  closeAllToasts();
  ui.filter = 'open';
  ui.editingId = null;
  ui.newIds.clear();
  els.captureInput.value = '';
  updatePreview();
  ui.syncErrorKey = null;
  ui.syncPending = 0;

  ui.link = null;
  ui.pendingEmail = '';
  ui.pendingSentAt = 0;
  stopResendTimer();
  clearGateErrors();
  ui.gateError = null;
  ui.authBusy = false;
  ui.authBusyAction = null;
  ui.signOutBusy = false;
  ui.pendingSignOutToast = false;

  showGateEmail({ prefill: '', focus: true });
  if (showToastAfter) {
    showToast(t('toast.loggedOut'), { icon: 'i-check', duration: 4400 });
    announce(t('toast.loggedOut'));
  }
}

function openAccountModal() {
  if (!activeAccount) return;
  renderAccountUi();
  openModal(els.accountModal);
}

/* ==========================================================================
   CLOUD BOARD — Firestore load / live updates / sync banner / legacy import
   ========================================================================== */

function resetBoardUi() {
  closeAllToasts();
  ui.filter = 'open';
  ui.editingId = null;
  ui.newIds.clear();
  closeTierOverlayNow();
  setThemeMenu(false);
  els.captureInput.value = '';
  if (els.lockerModal && els.lockerModal.open) closeModal(els.lockerModal);
  updatePreview();
}

function renderSyncBanner() {
  if (!els.syncBanner) return;
  const show = !ui.gateOpen && Boolean(activeAccount) && Boolean(ui.syncErrorKey);
  els.syncBanner.hidden = !show;
  if (!show) return;
  els.syncBannerText.textContent = `${t('sync.error.heading')} ${t(ui.syncErrorKey)}`;
}

function boardErrorKey(error) {
  const code = Cloud.errorCode(error);
  if (code === 'permission-denied') return 'board.error.permission';
  if (code === 'unauthenticated') return 'board.error.auth';
  if (code === 'unavailable' || code === 'deadline-exceeded' || code === 'cancelled' || code === 'network-request-failed') {
    return 'board.error.network';
  }
  return 'board.error.generic';
}

function showBoardError(error) {
  const textKey = boardErrorKey(error);
  showGateError({
    titleKey: 'board.error.title',
    textKey,
    retry: textKey === 'board.error.auth' ? null : 'board',
    signOut: true,
    back: false,
  });
}

function retryBoard() {
  if (!activeAccount) {
    bootAuth();
    return;
  }
  showGateLoading('auth.loading.board.title', 'auth.loading.board.text');
  CloudSync.retryInitial();
}

/** Opens (or replaces) the live Firestore board for a signed-in account. */
function openBoard(account, options = {}) {
  ui.boardGeneration += 1;
  const generation = ui.boardGeneration;
  const boardOptions = { ...options };
  if (typeof boardOptions.welcome !== 'string') boardOptions.welcome = null;

  resetBoardUi();
  activateAccount(account);
  ui.lastDayKey = dateKey();
  ui.syncErrorKey = null;
  ui.syncPending = 0;
  ui.legacy = null;
  ui.legacyImported = false;
  ui.importBusy = false;

  showGateLoading('auth.loading.board.title', 'auth.loading.board.text');

  CloudSync.open(account.uid, {
    onBoardReady(payload) {
      if (generation !== ui.boardGeneration) return;
      boardReady(account, payload, boardOptions);
    },
    onMeta(meta) {
      if (generation !== ui.boardGeneration || ui.gateOpen || !meta) return;
      applyRemoteMeta(meta);
      renderAll();
    },
    onTodos(todos) {
      if (generation !== ui.boardGeneration || ui.gateOpen) return;
      applyRemoteTodos(todos);
      renderAll();
    },
    onFatal(error) {
      if (generation !== ui.boardGeneration) return;
      showBoardError(error);
    },
    onStatus(status) {
      if (generation !== ui.boardGeneration) return;
      ui.syncPending = status ? status.pending : 0;
      ui.syncErrorKey = status && status.error ? Cloud.errorKey(status.error, 'sync') : null;
      renderSyncBanner();
    },
  });
}

function boardReady(account, payload, options) {
  const wasEmpty = !payload.metaExists && (!payload.todos || payload.todos.length === 0);

  loadRemoteBoard(payload.meta, payload.todos);
  // Day / season rollover is applied against the cloud board before CloudSync
  // becomes active (saveState inside is a no-op); begin() then writes the diff.
  const info = ensureCurrentDay();
  CloudSync.begin(state, { metaDirty: !payload.metaExists });

  hideAuthGate();
  resetBoardUi();
  ui.lastDayKey = dateKey();
  renderAll();
  renderSyncBanner();
  if (window.Motion) Motion.startBoard();

  const name = escapeHtml(accountHandle(account));
  if (options.imported) {
    // handled by handleImportConfirm
  } else if (options.welcome === 'signup') {
    showToast(t('toast.welcome', { name }), { icon: 'i-spark', duration: 4800 });
  } else if (options.welcome === 'login') {
    showToast(t('toast.welcomeBack', { name }), { icon: 'i-check', duration: 4200 });
  }

  if (info.seasonRolled) {
    showToast(t('reset.toastPass', { season: padNum(state.seasonNumber) }), { icon: 'i-spark', duration: 6200 });
    announce(t('reset.announceRolled', { season: padNum(state.seasonNumber) }));
  } else if (info.newDay && !wasEmpty) {
    showToast(t('newday.toast'), { icon: 'i-spark', duration: 4800 });
    announce(t('newday.announce'));
  }

  maybeOfferLegacyImport(account);
  window.setTimeout(() => focusCapture({ preventScroll: true }), 50);
}

/* ---------- Optional one-time import of the old local-only board ---------- */

/** True once this browser has dismissed or completed the one-time import offer. */
function legacyOfferDone() {
  try {
    return window.localStorage.getItem(LEGACY_OFFER_KEY) === '1';
  } catch (err) {
    return false;
  }
}

function markLegacyOfferDone() {
  try {
    window.localStorage.setItem(LEGACY_OFFER_KEY, '1');
  } catch (err) {
    // Local storage is optional; the board itself is already safe in Firestore.
  }
}

/** Reads the pre-Firebase local board (read-only). Returns null when absent/empty. */
function legacySnapshot() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const clean = sanitizeState(parsed);
    const hasData = clean.tasks.length > 0 || clean.totalXp > 0 || clean.stats.completed > 0 || clean.stats.streak > 0;
    return hasData ? clean : null;
  } catch (err) {
    return null;
  }
}

function renderLegacyOffer() {
  if (!ui.legacy || !els.importSummary) return;
  const legacy = ui.legacy.legacy;
  els.importSummary.textContent = tp('legacy.summary', legacy.tasks.length, {
    count: toLocaleDigits(legacy.tasks.length),
    xp: formatNumber(legacy.totalXp),
  });
}

function isBoardEmpty() {
  return state.tasks.length === 0
    && state.totalXp === 0
    && state.stats.completed === 0
    && state.stats.streak === 0;
}

function maybeOfferLegacyImport(account) {
  if (ui.legacy || legacyOfferDone() || !isBoardEmpty()) return;
  const legacy = legacySnapshot();
  if (!legacy) return;
  ui.legacy = { legacy, account };
  ui.legacyImported = false;
  renderLegacyOffer();
  openModal(els.importModal);
}

function handleImportClosed() {
  ui.importBusy = false;
  ui.legacy = null;
  if (!ui.legacyImported) markLegacyOfferDone();
  ui.legacyImported = false;
  const btn = els.importConfirmBtn;
  if (btn) {
    btn.disabled = false;
    btn.dataset.i18n = 'legacy.import';
    const label = btn.querySelector('span');
    if (label) label.textContent = t('legacy.import');
  }
  window.setTimeout(() => {
    if (!document.querySelector('dialog[open]') && activeAccount) focusCapture({ preventScroll: true });
  }, 30);
}

function handleImportConfirm() {
  if (ui.importBusy || !ui.legacy) return;
  const { legacy, account } = ui.legacy;
  if (!activeAccount || activeAccount.uid !== account.uid || !CloudSync.isActive() || ui.gateOpen) {
    closeModal(els.importModal);
    return;
  }

  const legacyCount = legacy.tasks.length;
  const legacyXp = legacy.totalXp;

  ui.importBusy = true;
  els.importConfirmBtn.disabled = true;
  els.importConfirmBtn.dataset.i18n = 'legacy.importing';
  const label = els.importConfirmBtn.querySelector('span');
  if (label) label.textContent = t('legacy.importing');

  // The legacy board joins this account's current season (so an old
  // seasonStart can't trigger an immediate rollover and wipe the import).
  state = sanitizeState({
    ...legacy,
    seasonNumber: state.seasonNumber,
    seasonStart: state.seasonStart,
    tasks: legacy.tasks,
  });
  ensureCurrentDay();
  saveState();
  ensureCurrentDay(); // no-op unless the legacy daily belonged to another day

  // One-time offer: remember it on this browser so deleting everything later
  // (or a fresh sign-in) never nags about the same old local board again.
  markLegacyOfferDone();
  ui.legacyImported = true;
  resetBoardUi();
  renderAll();
  renderSyncBanner();
  closeModal(els.importModal);

  const message = tp('legacy.toast', legacyCount, {
    count: toLocaleDigits(legacyCount),
    xp: formatNumber(legacyXp),
  });
  showToast(message, { icon: 'i-spark', duration: 6200 });
  announce(message);
}

/* ==========================================================================
   LANGUAGE
   ========================================================================== */

/** Re-renders every dynamic surface after the language (or dir) changed. */
function refreshUiForLanguage() {
  syncCapturePlaceholder();
  updatePreview();
  Cloud.setLanguage(currentLang);

  if (ui.gateOpen) {
    renderGate();
    renderLanguageControls();
    return;
  }

  if (!activeAccount) return;
  renderAll();
  renderSyncBanner();
  renderLegacyOffer();
  if (els.lockerModal.open) renderLocker();
  if (els.accountModal.open) renderAccountUi();
}

function handleLanguageChange(lang) {
  if (!SUPPORTED_LANGS.includes(lang) || lang === currentLang) return;
  setLanguage(lang);
  refreshUiForLanguage();
  if (ui.gateOpen) announce(t('lang.changed'));
}

/* ==========================================================================
   EVENTS
   ========================================================================== */

function bindAuthEvents() {
  els.emailForm.addEventListener('submit', (event) => {
    event.preventDefault();
    handleEmailSubmit();
  });
  els.confirmForm.addEventListener('submit', (event) => {
    event.preventDefault();
    handleConfirmSubmit();
  });
  els.resendBtn.addEventListener('click', handleResend);
  els.changeEmailBtn.addEventListener('click', handleChangeEmail);
  els.confirmCancel.addEventListener('click', handleGateBack);
  els.gateRetryBtn.addEventListener('click', handleGateRetry);
  els.gateBackBtn.addEventListener('click', handleGateBack);
  els.gateSignOutBtn.addEventListener('click', () => handleSignOut({ toast: false }));

  const bindClearOnInput = (input, which) => {
    if (!input) return;
    input.addEventListener('input', () => {
      input.classList.remove('is-invalid');
      const errorEl = which === 'confirm' ? els.confirmError : els.emailError;
      if (which === 'confirm') ui.confirmErrorKey = null;
      else ui.emailErrorKey = null;
      if (errorEl) {
        errorEl.hidden = true;
        errorEl.textContent = '';
      }
    });
  };
  bindClearOnInput(els.emailInput, 'email');
  bindClearOnInput(els.confirmEmail, 'confirm');

  els.langBtns.forEach((btn) => {
    btn.addEventListener('click', () => handleLanguageChange(btn.dataset.setLang));
  });
  els.langToggle.addEventListener('click', () => {
    handleLanguageChange(currentLang === 'fa' ? 'en' : 'fa');
  });

  els.accountBtn.addEventListener('click', openAccountModal);
  els.signOutBtn.addEventListener('click', () => handleSignOut({ toast: true }));
  els.accountLogoutBtn.addEventListener('click', () => {
    closeModal(els.accountModal);
    handleSignOut({ toast: true });
  });

  els.syncRetryBtn.addEventListener('click', () => {
    CloudSync.retry();
  });
  els.importConfirmBtn.addEventListener('click', handleImportConfirm);
}

function bindEvents() {
  // Brand → jump back to capture
  els.brandHome.addEventListener('click', (event) => {
    event.preventDefault();
    els.captureInput.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
    focusCapture({ preventScroll: true });
  });

  // Top-bar theme switch: click to open, arrow keys to browse, Esc/Tab/outside to close.
  els.themeToggle.addEventListener('click', () => {
    setThemeMenu(els.themeMenu.hidden);
  });
  els.themeToggle.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setThemeMenu(true, { focus: true });
    }
  });
  els.themeMenuOptions.addEventListener('click', (event) => {
    const btn = event.target.closest('.theme-choice');
    if (btn) chooseTheme(btn.dataset.themeId, { focusToggle: true });
  });
  els.themeMenuOptions.addEventListener('keydown', (event) => {
    const items = Array.from(els.themeMenuOptions.querySelectorAll('.theme-choice'));
    if (!items.length) return;
    const index = items.indexOf(document.activeElement);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const next = (index + step + items.length) % items.length;
      items[next].focus({ preventScroll: true });
    } else if (event.key === 'Home') {
      event.preventDefault();
      items[0].focus({ preventScroll: true });
    } else if (event.key === 'End') {
      event.preventDefault();
      items[items.length - 1].focus({ preventScroll: true });
    } else if (event.key === 'Tab') {
      setThemeMenu(false);
    }
  });
  els.themeMenu.addEventListener('focusout', (event) => {
    if (els.themeMenu.hidden) return;
    const next = event.relatedTarget;
    if (next && !els.themeSwitch.contains(next)) setThemeMenu(false);
  });
  const authThemes = document.getElementById('authThemeOptions');
  if (authThemes) {
    authThemes.addEventListener('click', (event) => {
      const btn = event.target.closest('.auth-theme-btn');
      if (btn) chooseTheme(btn.dataset.themeId, { focusAuth: true });
    });
  }
  document.addEventListener('pointerdown', (event) => {
    if (els.themeMenu.hidden) return;
    if (!els.themeSwitch.contains(event.target)) setThemeMenu(false);
  });

  // Capture
  els.captureForm.addEventListener('submit', (event) => {
    event.preventDefault();
    handleAdd();
  });
  els.captureInput.addEventListener('input', () => {
    els.captureBar.classList.remove('is-error');
    updatePreview();
  });
  els.captureInput.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (els.captureInput.value) {
      event.preventDefault();
      event.stopPropagation();
      els.captureInput.value = '';
      updatePreview();
    } else {
      els.captureInput.blur();
    }
  });
  els.tokenBtns.forEach((btn) => {
    btn.addEventListener('click', () => insertToken(btn.dataset.token || ''));
  });

  // Filters + clear done
  els.filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => setFilter(btn.dataset.filter));
  });
  els.clearDone.addEventListener('click', (event) => {
    if (els.clearDone.disabled) return;
    handleClearDone(event.detail === 0);
  });

  // Empty state buttons
  els.emptyState.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-empty-action]');
    if (!btn) return;
    if (btn.dataset.emptyAction === 'show-open') {
      setFilter('open');
      return;
    }
    if (btn.dataset.emptyAction === 'focus-capture') {
      els.captureInput.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
      focusCapture({ preventScroll: true });
    }
  });

  // Quest log delegation
  els.taskList.addEventListener('click', (event) => {
    const priorityBtn = event.target.closest('[data-edit-priority]');
    if (priorityBtn) {
      const newPriority = priorityBtn.dataset.editPriority;
      if (!PRIORITIES[newPriority]) return;
      ui.editDraft.priority = newPriority;
      const group = priorityBtn.closest('.edit-priorities');
      if (group) {
        group.querySelectorAll('[data-edit-priority]').forEach((btn) => {
          const active = btn === priorityBtn;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', String(active));
        });
      }
      const li = priorityBtn.closest('.task');
      if (li) {
        li.classList.remove('p-high', 'p-medium', 'p-low');
        li.classList.add(`p-${newPriority}`);
      }
      const label = priorityBtn.closest('.edit-form')?.querySelector('.edit-label');
      if (label) label.textContent = t('task.editLabel', { priority: priorityShort(newPriority).toUpperCase() });
      return;
    }

    const cancelBtn = event.target.closest('[data-edit-cancel]');
    if (cancelBtn) {
      event.preventDefault();
      cancelEdit(true);
      return;
    }

    const actionBtn = event.target.closest('[data-action]');
    if (!actionBtn) return;
    const li = actionBtn.closest('.task');
    if (!li) return;
    const id = li.dataset.id;
    const action = actionBtn.dataset.action;
    const viaKeyboard = event.detail === 0;

    if (action === 'toggle') handleToggle(id, li, actionBtn, viaKeyboard);
    else if (action === 'edit') handleEdit(id);
    else if (action === 'delete') handleDelete(id, viaKeyboard);
  });

  els.taskList.addEventListener('input', (event) => {
    const target = event.target;
    if (target.classList.contains('edit-title')) {
      ui.editDraft.title = target.value;
      target.classList.remove('is-invalid');
    } else if (target.classList.contains('edit-tags')) {
      ui.editDraft.tags = target.value;
    }
  });

  els.taskList.addEventListener('submit', (event) => {
    const form = event.target.closest('.edit-form');
    if (!form) return;
    event.preventDefault();
    saveEdit(form);
  });

  els.taskList.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && event.target.closest('.edit-form')) {
      event.preventDefault();
      event.stopPropagation();
      cancelEdit(true);
    }
  });

  els.taskList.addEventListener('dblclick', (event) => {
    const titleEl = event.target.closest('.task-title');
    if (!titleEl) return;
    const li = titleEl.closest('.task');
    if (!li || ui.editingId) return;
    handleEdit(li.dataset.id);
  });

  // Sound + menu
  els.soundToggle.addEventListener('click', toggleSound);
  els.soundSwitch.addEventListener('click', toggleSound);
  els.menuBtn.addEventListener('click', () => {
    renderSoundControls();
    renderLanguageControls();
    openModal(els.menuModal);
  });
  els.openLocker.addEventListener('click', () => {
    renderLocker();
    openModal(els.lockerModal);
  });

  // Loadout choices
  els.lockerModal.addEventListener('click', (event) => {
    const titleBtn = event.target.closest('.title-option');
    if (titleBtn && !titleBtn.disabled) {
      const result = equipTitle(titleBtn.dataset.titleId);
      if (result.ok) {
        renderAll();
        renderLocker();
        GameAudio.play('save');
        announce(t('toast.titleEquipped', { name: titleName(result.title) }));
        const refreshed = els.titleOptions.querySelector(`[data-title-id="${result.title.id}"]`);
        if (refreshed) refreshed.focus({ preventScroll: true });
      }
      return;
    }

    const themeBtn = event.target.closest('.theme-option');
    if (themeBtn) {
      const previous = document.documentElement.dataset.theme;
      const result = equipTheme(themeBtn.dataset.themeId);
      if (result.ok) {
        renderAll();
        renderLocker();
        if (previous !== result.theme.id) {
          if (window.Motion) Motion.themeShift(themeName(result.theme));
          GameAudio.play('add');
          announce(t('toast.themeEquipped', { name: themeName(result.theme) }));
        }
        const refreshed = els.themeOptions.querySelector(`[data-theme-id="${result.theme.id}"]`);
        if (refreshed) refreshed.focus({ preventScroll: true });
      }
    }
  });

  // Dialogs: close buttons, backdrop clicks, scroll lock
  els.modals.forEach((dialog) => {
    dialog.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(dialog));
    });
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeModal(dialog);
    });
    dialog.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]')) document.body.classList.remove('no-scroll');
      if (dialog === els.confirmModal && !ui.skipConfirmFocus) {
        window.setTimeout(() => {
          if (!document.querySelector('dialog[open]') && !ui.gateOpen) els.menuBtn.focus({ preventScroll: true });
        }, 0);
      }
      if (dialog === els.importModal) handleImportClosed();
      ui.skipConfirmFocus = false;
    });
  });

  els.resetBtn.addEventListener('click', () => {
    closeModal(els.menuModal);
    openModal(els.confirmModal);
  });
  els.confirmReset.addEventListener('click', performReset);

  // Tier-up overlay
  els.tierUpClose.addEventListener('click', finishTierUp);
  els.tierUpOverlay.addEventListener('click', (event) => {
    if (event.target === els.tierUpOverlay) finishTierUp();
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented) return;

    if (event.key === 'Escape' && !els.themeMenu.hidden) {
      event.preventDefault();
      setThemeMenu(false);
      els.themeToggle.focus({ preventScroll: true });
      return;
    }

    if (event.key === 'Escape' && ui.tierPhase === 'visible') {
      event.preventDefault();
      finishTierUp();
      return;
    }

    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      if (ui.gateOpen) return;
      const target = event.target;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (typing) return;
      if (document.querySelector('dialog[open]')) return;
      if (ui.tierPhase !== 'idle') return;
      event.preventDefault();
      focusCapture({ preventScroll: true });
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });

  bindAuthEvents();
}

/* ---------- Boot ---------- */

function init() {
  Confetti.init();
  if (window.GrindBackground) GrindBackground.init();
  if (window.Motion) Motion.init();
  syncCapturePlaceholder();
  if (typeof mobilePlaceholder.addEventListener === 'function') {
    mobilePlaceholder.addEventListener('change', syncCapturePlaceholder);
  }
  bindEvents();
  renderLanguageControls();
  bootAuth();
  window.setInterval(tick, 1000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

