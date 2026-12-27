/* ==========================================================================
   GRIND SEASON — interactions, events, boot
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
};

/* ---------- Small UI helpers ---------- */

function focusCapture(options = { preventScroll: true }) {
  if (els.captureInput) els.captureInput.focus(options);
}

function announce(message) {
  window.clearTimeout(ui.announceTimer);
  els.announcer.textContent = '';
  ui.announceTimer = window.setTimeout(() => {
    els.announcer.textContent = message;
  }, 40);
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
  dialog.showModal();
  document.body.classList.add('no-scroll');
}

function closeModal(dialog) {
  if (dialog && dialog.open) dialog.close();
}

/* ---------- Quick capture ---------- */

const mobilePlaceholder = window.matchMedia('(max-width: 560px)');

function syncCapturePlaceholder() {
  els.captureInput.placeholder = mobilePlaceholder.matches
    ? "What's the move?"
    : "What's the move? Type it and hit Enter…";
}

function previewIconFor(priorityId) {
  if (priorityId === 'high') return '#i-crown';
  if (priorityId === 'low') return '#i-flag';
  return '#i-bolt';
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
  els.previewTitle.textContent = parsed.title || 'Name your quest…';
  els.previewTitle.style.color = parsed.title ? '' : 'var(--dim)';
  els.previewPriority.className = `chip chip--priority p-${priority.id}`;
  const use = els.previewPriority.querySelector('use');
  if (use) use.setAttribute('href', previewIconFor(priority.id));
  els.previewPriorityText.textContent = priority.label.toUpperCase();
  els.previewTags.innerHTML = parsed.tags.map((tag) => `<span class="chip chip--tag">#${escapeHtml(tag)}</span>`).join('');
  els.previewXp.textContent = `+${priority.xp} XP`;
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
        spawnXpFloat(options.taskRect.left + options.taskRect.width / 2, options.taskRect.top, `+${event.xp} XP`);
      }
    } else if (event.type === 'quest') {
      const questEl = els.dailyList.querySelector(`[data-quest-id="${event.quest.id}"]`);
      if (questEl) {
        const rect = questEl.getBoundingClientRect();
        spawnXpFloat(rect.right - 30, rect.top + 18, `+${event.xp} XP`, { variant: 'quest' });
      }
      showToast(`Daily quest cleared: <strong>${escapeHtml(event.quest.name)}</strong> · +${event.xp} XP`, { icon: 'i-spark', duration: 4600 });
      if (options.playQuestSound !== false && !hasTier && !questSoundPlayed) {
        GameAudio.play('quest');
        questSoundPlayed = true;
      }
    } else if (event.type === 'tierUp') {
      queueTierUp(event.tier, event.reward);
    }
  }
}

function handleAdd() {
  const raw = els.captureInput.value;
  const parsed = parseQuickAdd(raw);
  if (!parsed.title) {
    showCaptureError(raw.trim() ? 'Give your quest a name — tags alone won’t cut it.' : 'Type a quest first, then hit Enter.');
    return;
  }

  const result = addQuest(raw);
  if (!result.ok) {
    showCaptureError('Could not add that quest. Try once more.');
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

  const questNames = events.filter((event) => event.type === 'quest').map((event) => event.quest.name);
  let message = `Quest added: ${result.task.title}. ${PRIORITIES[result.task.priority].xp} XP up for grabs.`;
  if (questNames.length) message += ` Daily quest cleared: ${questNames.join(', ')}.`;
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
    const questNames = events.filter((event) => event.type === 'quest').map((event) => event.quest.name);
    if (!wasRewarded) {
      let message = `Quest cleared: ${task.title}.`;
      if (xpGained) message += ` +${xpGained} XP.`;
      if (questNames.length) message += ` Daily quest cleared: ${questNames.join(', ')}.`;
      announce(message);
    } else {
      announce(`Quest cleared again: ${task.title}.`);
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
  announce(`Quest reopened: ${task.title}. XP stays banked.`);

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
  announce('Edit cancelled.');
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
    announce('A quest needs a name. Add a title before saving.');
    return;
  }

  ui.editingId = null;
  renderLogHeader();
  renderTasks();
  GameAudio.play('save');
  announce(`Quest updated: ${result.task.title}.`);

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
  announce(`Quest deleted: ${result.task.title}. Undo is available in the notification.`);

  showToast(`Quest deleted: <strong>${escapeHtml(truncate(result.task.title, 42))}</strong>`, {
    icon: 'i-trash',
    actionLabel: 'UNDO',
    duration: 6500,
    onAction: () => {
      restoreTasks([{ task: result.task, index: result.index }]);
      renderLogHeader();
      renderTasks();
      GameAudio.play('undo');
      announce(`Quest restored: ${result.task.title}.`);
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
  const noun = count === 1 ? 'quest' : 'quests';
  announce(`${count} finished ${noun} cleared from the log. Undo is available in the notification.`);

  showToast(`${count} finished ${noun} cleared from the log.`, {
    icon: 'i-trash',
    actionLabel: 'UNDO',
    duration: 6500,
    onAction: () => {
      restoreTasks(result.removed);
      renderLogHeader();
      renderTasks();
      GameAudio.play('undo');
      announce('Finished quests restored to the log.');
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
  renderLogHeader();
  renderTasks();
  const labels = { open: 'Showing open quests.', done: 'Showing completed quests.', all: 'Showing all quests.' };
  announce(labels[filter]);
}

/* ---------- Tier-up overlay ---------- */

function fillTierOverlay(tier, reward) {
  const season = getSeasonInfo();
  const title = reward.title ? getTitle(reward.title) : null;
  const theme = reward.theme ? getTheme(reward.theme) : null;

  els.tierUpKicker.textContent = `// TIER UP · SEASON ${season.seasonLabel}`;
  els.tierUpNumber.textContent = pad2(tier);
  els.tierUpHeadline.textContent = (title ? title.name : theme.name).toUpperCase();

  let sub;
  if (title && theme) {
    sub = `Grand prize: the ${title.name} title and ${theme.name} theme are unlocked — and equipped.`;
  } else if (title) {
    sub = 'New title unlocked and equipped. Swap it anytime in your Loadout.';
  } else {
    sub = 'New theme unlocked and equipped. Swap it anytime in your Loadout.';
  }
  els.tierUpSub.textContent = sub;

  const parts = [];
  if (title) parts.push(`TITLE · ${title.name.toUpperCase()}`);
  if (theme) parts.push(`THEME · ${theme.name.toUpperCase()}`);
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
  setTheme(next.reward.theme || state.settings.themeId);

  ui.tierPhase = 'visible';
  els.tierUpOverlay.hidden = false;
  els.app.inert = true;
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => els.tierUpOverlay.classList.add('is-open'));
  });

  window.clearTimeout(ui.tierTimer);
  ui.tierTimer = window.setTimeout(finishTierUp, 5200);

  GameAudio.play('tier');
  const themedAccent = getTheme(next.reward.theme || state.settings.themeId).accent;
  Confetti.burst([themedAccent, '#F3F0E8', '#FF6547', '#72CCFF'], 170);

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

/* ---------- Locker, settings, reset ---------- */

function toggleSound() {
  const enabled = setSoundEnabled(!state.settings.sound);
  renderSoundControls();
  if (enabled) GameAudio.play('on');
  announce(enabled ? 'Sound effects on.' : 'Sound effects off.');
}

function performReset() {
  ui.skipConfirmFocus = true;
  closeModal(els.confirmModal);

  window.clearTimeout(ui.tierTimer);
  ui.tierQueue = [];
  ui.tierPhase = 'idle';
  els.tierUpOverlay.classList.remove('is-open');
  els.tierUpOverlay.hidden = true;
  els.app.inert = false;

  resetSeason();
  ui.filter = 'open';
  ui.editingId = null;
  ui.newIds.clear();

  renderAll();
  closeAllToasts();
  showToast(`Season ${pad2(state.seasonNumber)} is live. Fresh slate, same grind.`, { icon: 'i-spark', duration: 5200 });
  GameAudio.play('delete');
  announce(`Season ${pad2(state.seasonNumber)} started. All progress reset.`);
  window.setTimeout(() => focusCapture({ preventScroll: true }), 30);
}

/* ---------- Clock, midnight rollover ---------- */

function tick() {
  const now = new Date();
  const today = dateKey(now);

  if (today !== ui.lastDayKey) {
    ui.lastDayKey = today;
    const info = ensureCurrentDay();
    ui.editingId = null;
    renderAll();

    if (info.seasonRolled) {
      showToast(`Season ${pad2(state.seasonNumber)} is live. Fresh pass, same grind.`, { icon: 'i-spark', duration: 6200 });
      announce(`Season ${pad2(state.seasonNumber)} has started. Daily quests refreshed.`);
    } else {
      showToast('New day. Fresh daily quests are in.', { icon: 'i-spark', duration: 4600 });
      announce('New day. Daily quests have been refreshed.');
    }
  }

  updateClock(now);
}

/* ---------- Event binding ---------- */

function bindEvents() {
  // Brand → jump back to capture
  els.brandHome.addEventListener('click', (event) => {
    event.preventDefault();
    els.captureInput.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
    focusCapture({ preventScroll: true });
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
      if (label) label.textContent = `EDIT QUEST · ${newPriority === 'high' ? 'BOSS' : newPriority === 'medium' ? 'MAIN' : 'SIDE'}`;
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
        announce(`Title equipped: ${result.title.name}.`);
        const refreshed = els.titleOptions.querySelector(`[data-title-id="${result.title.id}"]`);
        if (refreshed) refreshed.focus({ preventScroll: true });
      }
      return;
    }

    const themeBtn = event.target.closest('.theme-option');
    if (themeBtn && !themeBtn.disabled) {
      const result = equipTheme(themeBtn.dataset.themeId);
      if (result.ok) {
        renderAll();
        renderLocker();
        GameAudio.play('add');
        announce(`Theme equipped: ${result.theme.name}.`);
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
          if (!document.querySelector('dialog[open]')) els.menuBtn.focus({ preventScroll: true });
        }, 0);
      }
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

    if (event.key === 'Escape' && ui.tierPhase === 'visible') {
      event.preventDefault();
      finishTierUp();
      return;
    }

    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey) {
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
}

/* ---------- Boot ---------- */

function init() {
  Confetti.init();
  syncCapturePlaceholder();
  if (typeof mobilePlaceholder.addEventListener === 'function') {
    mobilePlaceholder.addEventListener('change', syncCapturePlaceholder);
  }
  bindEvents();

  const loadInfo = loadState();
  ui.lastDayKey = dateKey();

  renderAll();
  updateClock();

  if (!storageAvailable) {
    showToast('Local saving is blocked in this browser, so progress won’t survive a refresh.', { icon: 'i-flag', duration: 7000 });
  } else if (loadInfo.seasonRolled) {
    showToast(`Season ${pad2(state.seasonNumber)} is live. Fresh pass, same grind.`, { icon: 'i-spark', duration: 6200 });
  } else if (loadInfo.newDay && !loadInfo.isFirstRun) {
    showToast('New day. Fresh daily quests are in.', { icon: 'i-spark', duration: 4800 });
  }

  focusCapture({ preventScroll: true });
  window.setInterval(tick, 1000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
