/* ==========================================================================
   GRIND SEASON — DOM references + rendering
   ========================================================================== */

'use strict';

const els = {
  app: document.getElementById('app'),
  headerClock: document.getElementById('headerClock'),
  soundToggle: document.getElementById('soundToggle'),
  soundLabel: document.getElementById('soundLabel'),
  menuBtn: document.getElementById('menuBtn'),
  brandHome: document.getElementById('brandHome'),
  seasonNumber: document.getElementById('seasonNumber'),
  eyebrowDate: document.getElementById('eyebrowDate'),
  dateDay: document.getElementById('dateDay'),
  dateWeekday: document.getElementById('dateWeekday'),
  dateMonth: document.getElementById('dateMonth'),
  captureForm: document.getElementById('captureForm'),
  captureInput: document.getElementById('captureInput'),
  captureBar: document.getElementById('captureBar'),
  addBtn: document.getElementById('addBtn'),
  captureHints: document.getElementById('captureHints'),
  capturePreview: document.getElementById('capturePreview'),
  previewTitle: document.getElementById('previewTitle'),
  previewPriority: document.getElementById('previewPriority'),
  previewPriorityText: document.getElementById('previewPriorityText'),
  previewTags: document.getElementById('previewTags'),
  previewXp: document.getElementById('previewXp'),
  tokenBtns: Array.from(document.querySelectorAll('.token')),
  logCount: document.getElementById('logCount'),
  countOpen: document.getElementById('countOpen'),
  countDone: document.getElementById('countDone'),
  countAll: document.getElementById('countAll'),
  clearDone: document.getElementById('clearDone'),
  filterBtns: Array.from(document.querySelectorAll('.filter')),
  taskList: document.getElementById('taskList'),
  emptyState: document.getElementById('emptyState'),
  openLocker: document.getElementById('openLocker'),
  tierRingWrap: document.getElementById('tierRingWrap'),
  tierRingFill: document.getElementById('tierRingFill'),
  tierCap: document.getElementById('tierCap'),
  tierNumber: document.getElementById('tierNumber'),
  playerTitle: document.getElementById('playerTitle'),
  xpNow: document.getElementById('xpNow'),
  xpGoal: document.getElementById('xpGoal'),
  xpNext: document.getElementById('xpNext'),
  xpBar: document.getElementById('xpBar'),
  xpBarFill: document.getElementById('xpBarFill'),
  streakStat: document.getElementById('streakStat'),
  streakCount: document.getElementById('streakCount'),
  bestStreak: document.getElementById('bestStreak'),
  totalDone: document.getElementById('totalDone'),
  weekSummary: document.getElementById('weekSummary'),
  weekDays: document.getElementById('weekDays'),
  resetTimer: document.getElementById('resetTimer'),
  dailyList: document.getElementById('dailyList'),
  passXp: document.getElementById('passXp'),
  passXpMax: document.getElementById('passXpMax'),
  daysLeft: document.getElementById('daysLeft'),
  passTrack: document.getElementById('passTrack'),
  tierUpOverlay: document.getElementById('tierUpOverlay'),
  tierUpKicker: document.getElementById('tierUpKicker'),
  tierUpNumber: document.getElementById('tierUpNumber'),
  tierUpHeadline: document.getElementById('tierUpHeadline'),
  tierUpSub: document.getElementById('tierUpSub'),
  tierUpReward: document.getElementById('tierUpReward'),
  tierUpClose: document.getElementById('tierUpClose'),
  toastStack: document.getElementById('toastStack'),
  lockerModal: document.getElementById('lockerModal'),
  titleOptions: document.getElementById('titleOptions'),
  themeOptions: document.getElementById('themeOptions'),
  titleCount: document.getElementById('titleCount'),
  themeCount: document.getElementById('themeCount'),
  menuModal: document.getElementById('menuModal'),
  soundSwitch: document.getElementById('soundSwitch'),
  resetBtn: document.getElementById('resetBtn'),
  confirmModal: document.getElementById('confirmModal'),
  confirmReset: document.getElementById('confirmReset'),
  announcer: document.getElementById('announcer'),
  modals: Array.from(document.querySelectorAll('dialog.modal')),
};

const MONTHS_SHORT = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const WEEKDAYS_LONG = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const WEEKDAYS_SHORT = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const RING_CIRCUMFERENCE = 2 * Math.PI * 52;

function truncate(text, max = 48) {
  const value = String(text || '');
  return value.length > max ? `${value.slice(0, max - 1).trimEnd()}…` : value;
}

function formatMonthDay(dayKeyValue) {
  const date = parseDateKey(dayKeyValue);
  return `${MONTHS_SHORT[date.getMonth()]} ${date.getDate()}`;
}

function setTheme(themeId) {
  const theme = getTheme(themeId);
  const root = document.documentElement.style;
  root.setProperty('--accent', theme.accent);
  root.setProperty('--accent-rgb', theme.rgb);
  root.setProperty('--accent-ink', theme.ink);
}

/* ---------- Header + clock ---------- */

function renderHeaderAndDates(now = new Date()) {
  const season = getSeasonInfo();
  els.seasonNumber.textContent = season.seasonLabel;
  els.dateDay.textContent = String(now.getDate());
  els.dateWeekday.textContent = WEEKDAYS_LONG[now.getDay()];
  els.dateMonth.textContent = `${MONTHS_SHORT[now.getMonth()]} · ${now.getFullYear()}`;
  els.eyebrowDate.textContent = `${WEEKDAYS_SHORT[now.getDay()]} · ${MONTHS_SHORT[now.getMonth()]} ${now.getDate()}`;
}

function updateClock(now = new Date()) {
  els.headerClock.textContent = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;

  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  let secondsLeft = Math.max(0, Math.floor((nextMidnight.getTime() - now.getTime()) / 1000));
  secondsLeft = Math.min(86399, secondsLeft);
  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;
  els.resetTimer.textContent = `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
}

/* ---------- Player card ---------- */

function renderPlayerCard() {
  const progress = getTierProgress(state.totalXp);
  const tier = progress.tier;
  const streakInfo = getStreakInfo();
  const title = getTitle(state.settings.titleId);

  els.tierNumber.textContent = pad2(tier);
  els.tierCap.textContent = progress.isMax ? 'MAX TIER' : 'TIER';
  els.tierRingWrap.classList.toggle('is-max', progress.isMax);

  const circumference = RING_CIRCUMFERENCE;
  els.tierRingFill.style.strokeDasharray = String(circumference);
  els.tierRingFill.style.strokeDashoffset = String(circumference * (1 - progress.percent / 100));
  els.tierRingFill.style.opacity = progress.percent > 0 ? '1' : '0';
  els.tierRingWrap.setAttribute(
    'aria-label',
    progress.isMax
      ? `Tier ${tier} of ${MAX_TIER}. Max tier reached.`
      : `Tier ${tier} of ${MAX_TIER}. ${Math.round(progress.percent)} percent to tier ${tier + 1}.`
  );

  els.playerTitle.textContent = title.name.toUpperCase();

  if (progress.isMax) {
    els.xpNow.textContent = formatNumber(Math.min(state.totalXp, MAX_PASS_XP));
    els.xpGoal.textContent = formatNumber(MAX_PASS_XP);
    els.xpNext.textContent = 'MAX TIER REACHED';
    els.xpBarFill.style.width = '100%';
    els.xpBar.setAttribute('aria-valuemin', '0');
    els.xpBar.setAttribute('aria-valuemax', '1');
    els.xpBar.setAttribute('aria-valuenow', '1');
    els.xpBar.setAttribute('aria-valuetext', 'Max tier reached');
  } else {
    els.xpNow.textContent = formatNumber(progress.xpInTier);
    els.xpGoal.textContent = String(XP_PER_TIER);
    els.xpNext.textContent = `${progress.remaining} XP TO TIER ${pad2(tier + 1)}`;
    els.xpBarFill.style.width = `${progress.percent}%`;
    els.xpBar.setAttribute('aria-valuemin', '0');
    els.xpBar.setAttribute('aria-valuemax', String(XP_PER_TIER));
    els.xpBar.setAttribute('aria-valuenow', String(progress.xpInTier));
    els.xpBar.setAttribute('aria-valuetext', `${progress.xpInTier} of ${XP_PER_TIER} XP to tier ${tier + 1}`);
  }

  els.streakCount.textContent = String(streakInfo.count);
  els.bestStreak.textContent = String(Math.max(state.stats.bestStreak || 0, streakInfo.count));
  els.totalDone.textContent = formatNumber(state.stats.completed);

  els.streakStat.classList.remove('is-active', 'is-risk', 'is-cold');
  els.streakStat.classList.add(`is-${streakInfo.state}`);
  if (streakInfo.state === 'active') {
    els.streakStat.title = 'Streak locked in for today. Keep showing up.';
  } else if (streakInfo.state === 'risk') {
    els.streakStat.title = 'Clear one quest today to keep your streak alive.';
  } else {
    els.streakStat.title = 'Clear a quest to start a streak.';
  }

  const week = getWeekData();
  els.weekSummary.textContent = `${week.total} CLEAR${week.total === 1 ? '' : 'S'}`;
  els.weekDays.innerHTML = week.days
    .map((day) => {
      const classes = ['week-day'];
      if (day.isToday) classes.push('is-today');
      if (day.isFuture) classes.push('is-future');
      if (day.count > 0) classes.push('has-clears');
      const marker = day.count > 0 ? (day.count > 9 ? '9+' : String(day.count)) : '';
      return `<div class="${classes.join(' ')}" role="img" aria-label="${day.fullName}${day.isToday ? ' (today)' : ''}: ${day.count} ${day.count === 1 ? 'clear' : 'clears'}" title="${day.fullName}: ${day.count} ${day.count === 1 ? 'clear' : 'clears'}">
        <span class="week-day-label" aria-hidden="true">${day.label}</span>
        <span class="week-marker" aria-hidden="true">${marker}</span>
      </div>`;
    })
    .join('');
}

/* ---------- Daily quests ---------- */

function renderDailyQuests(claimIds = []) {
  const claimSet = new Set(claimIds);
  els.dailyList.innerHTML = DAILY_QUESTS.map((quest) => {
    const progress = getDailyProgress(quest);
    const done = progress.done;
    const icon = done ? 'i-check' : quest.icon;
    const classes = ['quest'];
    if (done) classes.push('is-done');
    if (claimSet.has(quest.id)) classes.push('is-claiming');
    const reward = done
      ? '<svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg>CLAIMED'
      : `+${quest.xp} XP`;

    return `<div class="${classes.join(' ')}" data-quest-id="${quest.id}">
      <span class="quest-icon" aria-hidden="true"><svg class="icon"><use href="#${icon}"></use></svg></span>
      <div class="quest-info">
        <div class="quest-name">${escapeHtml(quest.name)}</div>
        <div class="quest-desc">${escapeHtml(quest.desc)}</div>
        <div class="quest-progress">
          <div class="qbar" role="progressbar" aria-label="${escapeHtml(quest.name)} progress" aria-valuemin="0" aria-valuemax="${quest.target}" aria-valuenow="${progress.value}">
            <div class="qbar-fill" style="width:${progress.percent}%"></div>
          </div>
          <span class="qcount">${progress.value}/${progress.target}</span>
        </div>
      </div>
      <span class="quest-reward">${reward}</span>
    </div>`;
  }).join('');
}

/* ---------- Season pass ---------- */

function scrollPassToCurrent(smooth = false) {
  const track = els.passTrack;
  const current = track.querySelector('.pass-node.is-current');
  if (!current) return;

  window.requestAnimationFrame(() => {
    if (track.scrollWidth <= track.clientWidth + 4) return;
    const trackRect = track.getBoundingClientRect();
    const nodeRect = current.getBoundingClientRect();
    const targetLeft = track.scrollLeft + (nodeRect.left - trackRect.left) - (trackRect.width - nodeRect.width) / 2;
    const maxLeft = track.scrollWidth - track.clientWidth;
    track.scrollTo({
      left: Math.max(0, Math.min(maxLeft, targetLeft)),
      behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto',
    });
  });
}

function renderPass(options = {}) {
  const season = getSeasonInfo();
  const tier = getTier(state.totalXp);

  els.passXp.textContent = formatNumber(Math.min(state.totalXp, MAX_PASS_XP));
  els.passXpMax.textContent = formatNumber(MAX_PASS_XP);
  els.daysLeft.textContent = season.daysLeft === 0
    ? 'FINAL DAY'
    : `${season.daysLeft} DAY${season.daysLeft === 1 ? '' : 'S'} LEFT`;

  const nodes = [];
  for (let nodeTier = 1; nodeTier <= MAX_TIER; nodeTier += 1) {
    const reward = TIER_REWARDS[nodeTier];
    const unlocked = nodeTier <= tier;
    const equipped = unlocked && isRewardEquipped(reward);
    const current = nodeTier === tier;
    const required = formatNumber((nodeTier - 1) * XP_PER_TIER);

    let status;
    if (!unlocked) status = `${required} XP`;
    else if (equipped) status = 'EQUIPPED';
    else if (nodeTier === 1) status = 'STARTER';
    else status = 'UNLOCKED';

    const classes = ['pass-node'];
    if (unlocked) classes.push('is-unlocked');
    if (current) classes.push('is-current');
    if (equipped) classes.push('is-equipped');

    const ariaStatus = !unlocked
      ? `Locked. Unlocks at ${required} XP.`
      : equipped
        ? 'Unlocked and equipped.'
        : 'Unlocked.';
    const ariaLabel = `Tier ${nodeTier}: ${reward.name}, ${reward.kind.toLowerCase()}. ${ariaStatus}`;

    nodes.push(`<div class="${classes.join(' ')}" role="listitem" data-tier="${nodeTier}" aria-label="${escapeHtml(ariaLabel)}">
      <span class="pass-icon" aria-hidden="true"><svg class="icon"><use href="#${reward.icon}"></use></svg></span>
      <span class="pass-tier" aria-hidden="true">TIER ${pad2(nodeTier)}</span>
      <span class="pass-reward" aria-hidden="true">${escapeHtml(reward.name)}</span>
      <span class="pass-kind" aria-hidden="true">${status}</span>
    </div>`);
  }
  els.passTrack.innerHTML = nodes.join('');

  if (options.scroll) scrollPassToCurrent(Boolean(options.smooth));
}

/* ---------- Log header ---------- */

function renderLogHeader() {
  const counts = getTaskCounts();
  els.countOpen.textContent = pad2(counts.open);
  els.countDone.textContent = pad2(counts.done);
  els.countAll.textContent = pad2(counts.all);

  for (const btn of els.filterBtns) {
    const active = btn.dataset.filter === ui.filter;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  }

  if (ui.filter === 'open') els.logCount.textContent = `${pad2(counts.open)} OPEN`;
  else if (ui.filter === 'done') els.logCount.textContent = `${pad2(counts.done)} CLEARED`;
  else els.logCount.textContent = `${pad2(counts.all)} TOTAL`;

  els.clearDone.disabled = counts.done === 0;
  els.clearDone.setAttribute(
    'aria-label',
    counts.done ? `Clear ${counts.done} completed quest${counts.done === 1 ? '' : 's'}` : 'Clear completed quests'
  );
}

/* ---------- Task log ---------- */

function editFormHTML(task) {
  const draft = ui.editDraft;
  const priorityId = PRIORITIES[draft.priority] ? draft.priority : task.priority;
  const priority = PRIORITIES[priorityId];
  const formLabel = priorityId === 'high' ? 'BOSS' : priorityId === 'medium' ? 'MAIN' : 'SIDE';

  const priorityButtons = PRIORITY_ORDER.map((id) => {
    const item = PRIORITIES[id];
    const label = id === 'high' ? 'BOSS' : id === 'medium' ? 'MAIN' : 'SIDE';
    const active = draft.priority === id;
    return `<button type="button" class="edit-priority p-${id}${active ? ' is-active' : ''}" data-edit-priority="${id}" aria-pressed="${active}">${item.token} ${label} +${item.xp}</button>`;
  }).join('');

  return `<li class="task p-${priorityId} task--editing${task.completed ? ' is-done' : ''}" data-id="${task.id}">
    <form class="edit-form" novalidate>
      <div>
        <label class="edit-label" for="editTitle-${task.id}">EDIT QUEST · ${formLabel}</label>
        <input class="edit-title" id="editTitle-${task.id}" name="title" type="text" maxlength="${MAX_TITLE_LENGTH}" value="${escapeHtml(draft.title)}" autocomplete="off" spellcheck="true">
      </div>
      <div class="edit-row">
        <div class="edit-priorities" role="group" aria-label="Quest priority">${priorityButtons}</div>
        <input class="edit-tags" name="tags" type="text" maxlength="100" value="${escapeHtml(draft.tags)}" placeholder="#tag #tag" autocomplete="off" spellcheck="false" aria-label="Tags, up to ${MAX_TAGS}">
        <div class="edit-actions">
          <button type="button" class="cancel-btn" data-edit-cancel>Cancel</button>
          <button type="submit" class="save-btn">Save</button>
        </div>
      </div>
    </form>
  </li>`;
}

function taskItemHTML(task, index, today) {
  if (ui.editingId === task.id) return editFormHTML(task);

  const priority = PRIORITIES[task.priority] || PRIORITIES.medium;
  const shortTitle = truncate(task.title, 52);
  const carried = !task.completed && task.createdDay < today;
  const clearedLabel = task.completed
    ? (task.completedAt && dateKey(new Date(task.completedAt)) === today ? 'CLEARED TODAY' : `CLEARED ${task.completedAt ? formatMonthDay(dateKey(new Date(task.completedAt))) : ''}`.trim())
    : '';

  const classes = ['task', `p-${task.priority}`];
  if (task.completed) classes.push('is-done');
  if (ui.newIds.has(task.id)) classes.push('is-new');

  const priorityIcon = priority.icon
    ? `<svg class="icon" aria-hidden="true"><use href="#${priority.icon}"></use></svg>`
    : '';

  const tagChips = task.tags.map((tag) => `<span class="chip chip--tag">#${escapeHtml(tag)}</span>`).join('');
  const carriedChip = carried
    ? `<span class="chip chip--carried" title="Captured ${formatMonthDay(task.createdDay)} — still in your queue"><svg class="icon" aria-hidden="true"><use href="#i-undo"></use></svg>CARRIED</span>`
    : '';
  const clearedChip = task.completed
    ? `<span class="chip chip--cleared"><svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg>${escapeHtml(clearedLabel)}</span>`
    : '';

  const checkLabel = `${task.completed ? 'Mark as not complete' : 'Mark as complete'}: ${shortTitle}`;
  const editLabel = `Edit quest: ${shortTitle}`;
  const deleteLabel = `Delete quest: ${shortTitle}`;
  const xpTitle = task.completed && task.rewarded ? 'XP already banked' : `Clear this quest to earn ${priority.xp} XP`;

  return `<li class="${classes.join(' ')}" data-id="${task.id}">
    <span class="task-index" aria-hidden="true">${pad2(index + 1)}</span>
    <button type="button" class="task-check" role="checkbox" aria-checked="${task.completed}" aria-label="${escapeHtml(checkLabel)}" data-action="toggle" title="${task.completed ? 'Reopen quest' : 'Clear quest'}">
      <svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg>
    </button>
    <div class="task-body">
      <div class="task-title">${escapeHtml(task.title)}</div>
      <div class="task-meta">
        <span class="chip chip--priority p-${task.priority}">${priorityIcon}${escapeHtml(priority.label.toUpperCase())}</span>
        ${tagChips}
        ${carriedChip}
        ${clearedChip}
      </div>
    </div>
    <div class="task-side">
      <span class="xp-chip" title="${escapeHtml(xpTitle)}">+${priority.xp} XP</span>
      <div class="task-actions">
        <button type="button" class="row-btn" data-action="edit" aria-label="${escapeHtml(editLabel)}" title="Edit quest"><svg class="icon" aria-hidden="true"><use href="#i-pencil"></use></svg></button>
        <button type="button" class="row-btn row-btn--delete" data-action="delete" aria-label="${escapeHtml(deleteLabel)}" title="Delete quest"><svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg></button>
      </div>
    </div>
  </li>`;
}

function emptyStateHTML() {
  const counts = getTaskCounts();
  const arrow = '<svg class="icon" aria-hidden="true"><use href="#i-arrow"></use></svg>';

  if (ui.filter === 'done') {
    return `<div class="empty">
      <span class="empty-icon" aria-hidden="true"><svg class="icon"><use href="#i-flag"></use></svg></span>
      <h3>NO WINS LOGGED YET.</h3>
      <p>Check off a quest and it lands here. Your future self says thanks.</p>
      <button type="button" class="empty-btn" data-empty-action="show-open">BACK TO OPEN QUESTS ${arrow}</button>
    </div>`;
  }

  if (ui.filter === 'open' && counts.done > 0) {
    return `<div class="empty">
      <span class="empty-icon" aria-hidden="true"><svg class="icon"><use href="#i-flag"></use></svg></span>
      <h3>ALL CLEAR. GG.</h3>
      <p>No open quests. The board is yours — add the next thing on your mind, or peek at your wins.</p>
      <button type="button" class="empty-btn" data-empty-action="focus-capture">ADD A QUEST ${arrow}</button>
    </div>`;
  }

  return `<div class="empty">
    <span class="empty-icon" aria-hidden="true"><svg class="icon"><use href="#i-gamepad"></use></svg></span>
    <h3>EMPTY LOBBY.</h3>
    <p>Your first quest is one line away. Type it in the box above and hit <kbd>Enter</kbd>. Try <strong>Finish the landing page #work !1</strong>.</p>
    <button type="button" class="empty-btn" data-empty-action="focus-capture">CAPTURE A QUEST ${arrow}</button>
  </div>`;
}

function renderEmptyState() {
  els.taskList.innerHTML = '';
  els.emptyState.innerHTML = emptyStateHTML();
}

function focusEditTitle() {
  const input = els.taskList.querySelector('.edit-title');
  if (!input) return;
  input.focus({ preventScroll: true });
  const length = input.value.length;
  try {
    input.setSelectionRange(length, length);
  } catch (err) {
    // Some input types don't support selection; focusing is enough.
  }
}

function renderTasks() {
  const visible = getFilteredTasks(ui.filter);

  if (ui.editingId && !visible.some((task) => task.id === ui.editingId)) {
    ui.editingId = null;
  }

  if (!visible.length) {
    ui.newIds.clear();
    renderEmptyState();
    return;
  }

  const today = dateKey();
  els.emptyState.innerHTML = '';
  els.taskList.innerHTML = visible.map((task, index) => taskItemHTML(task, index, today)).join('');
  ui.newIds.clear();

  if (ui.editingId) focusEditTitle();
}

/* ---------- Loadout dialog ---------- */

function titleIconName(titleId) {
  if (titleId === 'rookie') return 'i-flag';
  if (titleId === 'boss' || titleId === 'mythic') return 'i-crown';
  return 'i-award';
}

function renderLocker() {
  const tier = getTier(state.totalXp);
  const unlockedTitleCount = TITLES.filter((title) => title.tier <= tier).length;
  const unlockedThemeCount = THEMES.filter((theme) => theme.tier <= tier).length;

  els.titleCount.textContent = `${unlockedTitleCount} / ${TITLES.length} UNLOCKED`;
  els.themeCount.textContent = `${unlockedThemeCount} / ${THEMES.length} UNLOCKED`;

  els.titleOptions.innerHTML = TITLES.map((title) => {
    const unlocked = title.tier <= tier;
    const equipped = state.settings.titleId === title.id;
    let meta;
    if (!unlocked) meta = `LOCKED · TIER ${pad2(title.tier)}`;
    else if (equipped) meta = 'EQUIPPED';
    else meta = title.tier === 1 ? 'STARTER' : `TIER ${pad2(title.tier)}`;
    const icon = unlocked ? titleIconName(title.id) : 'i-lock';
    const classes = ['title-option'];
    if (equipped) classes.push('is-equipped');
    const aria = unlocked ? '' : ` aria-label="${escapeHtml(title.name)} — locked until tier ${title.tier}"`;
    return `<button type="button" class="${classes.join(' ')}" data-title-id="${title.id}" aria-pressed="${equipped}"${unlocked ? '' : ' disabled'}${aria}>
      <span class="option-icon" aria-hidden="true"><svg class="icon"><use href="#${icon}"></use></svg></span>
      <span class="option-text">
        <span class="option-name">${escapeHtml(title.name)}</span>
        <span class="option-meta">${meta}</span>
      </span>
      <svg class="option-check" aria-hidden="true"><use href="#i-check"></use></svg>
    </button>`;
  }).join('');

  els.themeOptions.innerHTML = THEMES.map((theme) => {
    const unlocked = theme.tier <= tier;
    const equipped = state.settings.themeId === theme.id;
    let meta;
    if (!unlocked) meta = `LOCKED · TIER ${pad2(theme.tier)}`;
    else if (equipped) meta = 'EQUIPPED';
    else meta = theme.tier === 1 ? 'STARTER' : `TIER ${pad2(theme.tier)}`;
    const classes = ['theme-option'];
    if (equipped) classes.push('is-equipped');
    const icon = unlocked ? 'i-bolt' : 'i-lock';
    const aria = unlocked ? '' : ` aria-label="${escapeHtml(theme.name)} theme — locked until tier ${theme.tier}"`;
    return `<button type="button" class="${classes.join(' ')}" data-theme-id="${theme.id}" aria-pressed="${equipped}"${unlocked ? '' : ' disabled'}${aria} style="--swatch:${theme.accent};--swatch-ink:${theme.ink}">
      <span class="theme-swatch" aria-hidden="true"><svg class="icon ${unlocked ? 'icon--fill' : ''}"><use href="#${icon}"></use></svg></span>
      <span class="option-text">
        <span class="option-name">${escapeHtml(theme.name)}</span>
        <span class="option-meta">${meta}</span>
      </span>
      <svg class="option-check" aria-hidden="true"><use href="#i-check"></use></svg>
    </button>`;
  }).join('');
}

/* ---------- Full render ---------- */

function renderSoundControls() {
  const enabled = Boolean(state.settings.sound);
  GameAudio.enabled = enabled;
  els.soundToggle.classList.toggle('is-muted', !enabled);
  els.soundToggle.setAttribute('aria-pressed', String(enabled));
  els.soundToggle.title = enabled ? 'Mute sound effects' : 'Unmute sound effects';
  els.soundLabel.textContent = enabled ? 'SFX ON' : 'SFX OFF';
  els.soundSwitch.setAttribute('aria-checked', String(enabled));
}

function renderAll(options = {}) {
  setTheme(state.settings.themeId);
  renderHeaderAndDates();
  renderPlayerCard();
  renderDailyQuests();
  renderPass({ scroll: true, smooth: false });
  renderLogHeader();
  renderTasks();
  renderSoundControls();
  updateClock();
}
