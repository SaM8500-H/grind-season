/* ==========================================================================
   GRIND SEASON — DOM references + rendering
   ========================================================================== */

'use strict';

const els = {
  app: document.getElementById('app'),
  topbar: document.getElementById('topbar'),
  themeSwitch: document.getElementById('themeSwitch'),
  themeToggle: document.getElementById('themeToggle'),
  themeToggleName: document.getElementById('themeToggleName'),
  themeDot: document.getElementById('themeDot'),
  themeMenu: document.getElementById('themeMenu'),
  themeMenuOptions: document.getElementById('themeMenuOptions'),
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
  playerHandle: document.getElementById('playerHandle'),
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

  /* Account / language chrome */
  accountBtn: document.getElementById('accountBtn'),
  accountAvatar: document.getElementById('accountAvatar'),
  accountName: document.getElementById('accountName'),
  signOutBtn: document.getElementById('signOutBtn'),
  accountModal: document.getElementById('accountModal'),
  accountAvatarLg: document.getElementById('accountAvatarLg'),
  accountUsername: document.getElementById('accountUsername'),
  accountEmail: document.getElementById('accountEmail'),
  accountSince: document.getElementById('accountSince'),
  accountLogoutBtn: document.getElementById('accountLogoutBtn'),
  accountCloseBtn: document.getElementById('accountCloseBtn'),
  langToggle: document.getElementById('langToggle'),
  langToggleLabel: document.getElementById('langToggleLabel'),
  langBtns: Array.from(document.querySelectorAll('[data-set-lang]')),

  /* Sync banner + optional legacy import */
  syncBanner: document.getElementById('syncBanner'),
  syncBannerText: document.getElementById('syncBannerText'),
  syncRetryBtn: document.getElementById('syncRetryBtn'),
  importModal: document.getElementById('importModal'),
  importSummary: document.getElementById('importSummary'),
  importConfirmBtn: document.getElementById('importConfirmBtn'),

  /* Auth gate */
  authGate: document.getElementById('authGate'),
  authLoadingStep: document.getElementById('authLoadingStep'),
  authLoadingTitle: document.getElementById('authLoadingTitle'),
  authLoadingText: document.getElementById('authLoadingText'),
  emailForm: document.getElementById('emailForm'),
  emailInput: document.getElementById('emailInput'),
  emailHint: document.getElementById('emailHint'),
  emailError: document.getElementById('emailError'),
  emailSubmit: document.getElementById('emailSubmit'),
  sentStep: document.getElementById('sentStep'),
  sentText: document.getElementById('sentText'),
  sentError: document.getElementById('sentError'),
  resendBtn: document.getElementById('resendBtn'),
  changeEmailBtn: document.getElementById('changeEmailBtn'),
  confirmForm: document.getElementById('confirmForm'),
  confirmEmail: document.getElementById('confirmEmail'),
  confirmError: document.getElementById('confirmError'),
  confirmSubmit: document.getElementById('confirmSubmit'),
  confirmCancel: document.getElementById('confirmCancel'),
  gateErrorStep: document.getElementById('gateErrorStep'),
  gateErrorTitle: document.getElementById('gateErrorTitle'),
  gateErrorText: document.getElementById('gateErrorText'),
  gateRetryBtn: document.getElementById('gateRetryBtn'),
  gateSignOutBtn: document.getElementById('gateSignOutBtn'),
  gateBackBtn: document.getElementById('gateBackBtn'),
};

const MONTHS_SHORT = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const WEEKDAYS_LONG = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const WEEKDAYS_SHORT = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const RING_CIRCUMFERENCE = 2 * Math.PI * 52;

function truncate(text, max = 48) {
  const value = String(text || '');
  return value.length > max ? `${value.slice(0, max - 1).trimEnd()}…` : value;
}

/* ---------- Localized dates ---------- */

function intlFormat(lang, options, date) {
  const locale = lang === 'fa' ? 'fa-IR-u-ca-persian' : 'en-US';
  try {
    return toLocaleDigits(new Intl.DateTimeFormat(locale, options).format(date));
  } catch (err) {
    const fallbackLocale = lang === 'fa' ? 'fa-IR' : 'en-US';
    return toLocaleDigits(new Intl.DateTimeFormat(fallbackLocale, options).format(date));
  }
}

function getDateParts(now = new Date()) {
  if (currentLang === 'fa') {
    const weekday = intlFormat('fa', { weekday: 'long' }, now);
    const day = intlFormat('fa', { day: 'numeric' }, now);
    const month = intlFormat('fa', { month: 'long' }, now);
    const year = intlFormat('fa', { year: 'numeric' }, now);
    return {
      day,
      weekdayLong: weekday,
      weekdayShort: weekday,
      monthYear: `${month} · ${year}`,
      eyebrow: `${weekday} · ${day} ${month}`,
    };
  }
  return {
    day: String(now.getDate()),
    weekdayLong: WEEKDAYS_LONG[now.getDay()],
    weekdayShort: WEEKDAYS_SHORT[now.getDay()],
    monthYear: `${MONTHS_SHORT[now.getMonth()]} · ${now.getFullYear()}`,
    eyebrow: `${WEEKDAYS_SHORT[now.getDay()]} · ${MONTHS_SHORT[now.getMonth()]} ${now.getDate()}`,
  };
}

function formatMonthDay(dayKeyValue) {
  const date = parseDateKey(dayKeyValue);
  if (currentLang === 'fa') {
    return intlFormat('fa', { day: 'numeric', month: 'short' }, date);
  }
  return `${MONTHS_SHORT[date.getMonth()]} ${date.getDate()}`;
}

function formatFullDate(timestamp) {
  const date = new Date(timestamp || Date.now());
  if (currentLang === 'fa') {
    const day = intlFormat('fa', { day: 'numeric' }, date);
    const month = intlFormat('fa', { month: 'long' }, date);
    const year = intlFormat('fa', { year: 'numeric' }, date);
    return `${day} ${month} ${year}`;
  }
  return `${MONTHS_SHORT[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function setTheme(themeId) {
  const theme = getTheme(themeId);
  const root = document.documentElement;
  const changed = root.dataset.theme !== theme.id;
  root.dataset.theme = theme.id;

  // Persist for the pre-paint boot script and for signed-out screens.
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme.id);
  } catch (err) {
    // Storage can be blocked; the theme still applies for this tab.
  }

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme.bg);

  if (changed) {
    window.dispatchEvent(new CustomEvent('grind:themechange', { detail: { id: theme.id, theme } }));
  }
}

/* ---------- Header + clock ---------- */

function renderHeaderAndDates(now = new Date()) {
  const season = getSeasonInfo();
  const parts = getDateParts(now);
  els.seasonNumber.textContent = toLocaleDigits(season.seasonLabel);
  els.dateDay.textContent = parts.day;
  els.dateWeekday.textContent = parts.weekdayLong;
  els.dateMonth.textContent = parts.monthYear;
  els.eyebrowDate.textContent = parts.eyebrow;
}

function updateClock(now = new Date()) {
  const time = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;
  els.headerClock.textContent = toLocaleDigits(time);

  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  let secondsLeft = Math.max(0, Math.floor((nextMidnight.getTime() - now.getTime()) / 1000));
  secondsLeft = Math.min(86399, secondsLeft);
  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;
  els.resetTimer.textContent = toLocaleDigits(`${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`);
}

/* ---------- Player card ---------- */

function renderPlayerCard() {
  const progress = getTierProgress(state.totalXp);
  const tier = progress.tier;
  const streakInfo = getStreakInfo();
  const title = getTitle(state.settings.titleId);

  els.tierNumber.textContent = padNum(tier);
  els.tierCap.textContent = progress.isMax ? t('player.maxTier') : t('player.tier');
  els.tierRingWrap.classList.toggle('is-max', progress.isMax);

  const circumference = RING_CIRCUMFERENCE;
  els.tierRingFill.style.strokeDasharray = String(circumference);
  els.tierRingFill.style.strokeDashoffset = String(circumference * (1 - progress.percent / 100));
  els.tierRingFill.style.opacity = progress.percent > 0 ? '1' : '0';
  els.tierRingWrap.setAttribute(
    'aria-label',
    progress.isMax
      ? t('player.tierAriaMax', { tier: toLocaleDigits(tier), max: toLocaleDigits(MAX_TIER) })
      : t('player.tierAria', {
        tier: toLocaleDigits(tier),
        max: toLocaleDigits(MAX_TIER),
        percent: toLocaleDigits(Math.round(progress.percent)),
        next: toLocaleDigits(tier + 1),
      })
  );

  els.playerTitle.textContent = titleName(title).toUpperCase();

  if (progress.isMax) {
    els.xpNow.textContent = formatNumber(Math.min(state.totalXp, MAX_PASS_XP));
    els.xpGoal.textContent = formatNumber(MAX_PASS_XP);
    els.xpNext.textContent = t('player.maxReached');
    els.xpBarFill.style.width = '100%';
    els.xpBar.setAttribute('aria-valuemin', '0');
    els.xpBar.setAttribute('aria-valuemax', '1');
    els.xpBar.setAttribute('aria-valuenow', '1');
    els.xpBar.setAttribute('aria-valuetext', t('player.xpBarTextMax'));
  } else {
    els.xpNow.textContent = formatNumber(progress.xpInTier);
    els.xpGoal.textContent = formatNumber(XP_PER_TIER);
    els.xpNext.textContent = t('player.xpNext', { remaining: toLocaleDigits(progress.remaining), next: padNum(tier + 1) });
    els.xpBarFill.style.width = `${progress.percent}%`;
    els.xpBar.setAttribute('aria-valuemin', '0');
    els.xpBar.setAttribute('aria-valuemax', String(XP_PER_TIER));
    els.xpBar.setAttribute('aria-valuenow', String(progress.xpInTier));
    els.xpBar.setAttribute('aria-valuetext', t('player.xpBarText', {
      now: toLocaleDigits(progress.xpInTier),
      goal: toLocaleDigits(XP_PER_TIER),
      next: toLocaleDigits(tier + 1),
    }));
  }

  els.streakCount.textContent = toLocaleDigits(streakInfo.count);
  els.bestStreak.textContent = toLocaleDigits(Math.max(state.stats.bestStreak || 0, streakInfo.count));
  els.totalDone.textContent = formatNumber(state.stats.completed);

  els.streakStat.classList.remove('is-active', 'is-risk', 'is-cold');
  els.streakStat.classList.add(`is-${streakInfo.state}`);
  if (streakInfo.state === 'active') {
    els.streakStat.title = t('player.streakTitleActive');
  } else if (streakInfo.state === 'risk') {
    els.streakStat.title = t('player.streakTitleRisk');
  } else {
    els.streakStat.title = t('player.streakTitleCold');
  }

  const week = getWeekData();
  els.weekSummary.textContent = tp('player.weekSummary', week.total, { count: toLocaleDigits(week.total) });
  els.weekDays.innerHTML = week.days
    .map((day) => {
      const classes = ['week-day'];
      if (day.isToday) classes.push('is-today');
      if (day.isFuture) classes.push('is-future');
      if (day.count > 0) classes.push('has-clears');
      const marker = day.count > 0 ? toLocaleDigits(day.count > 9 ? '9+' : String(day.count)) : '';
      const dayLabel = tp(day.isToday ? 'week.dayAriaToday' : 'week.dayAria', day.count, {
        day: day.fullName,
        count: toLocaleDigits(day.count),
      });
      return `<div class="${classes.join(' ')}" role="img" aria-label="${escapeHtml(dayLabel)}" title="${escapeHtml(dayLabel)}">
        <span class="week-day-label" aria-hidden="true">${escapeHtml(day.label)}</span>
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
      ? `<svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg>${escapeHtml(t('daily.claimed'))}`
      : `+${toLocaleDigits(quest.xp)} XP`;
    const name = dailyName(quest);
    const desc = dailyDesc(quest);

    return `<div class="${classes.join(' ')}" data-quest-id="${quest.id}">
      <span class="quest-icon" aria-hidden="true"><svg class="icon"><use href="#${icon}"></use></svg></span>
      <div class="quest-info">
        <div class="quest-name">${escapeHtml(name)}</div>
        <div class="quest-desc">${escapeHtml(desc)}</div>
        <div class="quest-progress">
          <div class="qbar" role="progressbar" aria-label="${escapeHtml(t('daily.progressAria', { name }))}" aria-valuemin="0" aria-valuemax="${quest.target}" aria-valuenow="${progress.value}">
            <div class="qbar-fill" style="width:${progress.percent}%"></div>
          </div>
          <span class="qcount">${toLocaleDigits(progress.value)}/${toLocaleDigits(progress.target)}</span>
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
    const max = track.scrollWidth - track.clientWidth;
    const rtl = window.getComputedStyle(track).direction === 'rtl';
    const target = track.scrollLeft + (nodeRect.left - trackRect.left) - (trackRect.width - nodeRect.width) / 2;
    // RTL scroll coordinates run from -max (start/right) to 0 (end/left) in modern browsers.
    const clamped = rtl ? Math.max(-max, Math.min(0, target)) : Math.max(0, Math.min(max, target));
    track.scrollTo({
      left: clamped,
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
    ? t('pass.finalDay')
    : tp('pass.daysLeft', season.daysLeft, { count: toLocaleDigits(season.daysLeft) });

  const nodes = [];
  for (let nodeTier = 1; nodeTier <= MAX_TIER; nodeTier += 1) {
    const reward = TIER_REWARDS[nodeTier];
    const unlocked = nodeTier <= tier;
    const equipped = unlocked && isRewardEquipped(reward);
    const current = nodeTier === tier;
    const required = formatNumber((nodeTier - 1) * XP_PER_TIER);
    const name = rewardName(reward);
    const kind = rewardKind(reward);

    let status;
    if (!unlocked) status = `${required} XP`;
    else if (equipped) status = t('pass.status.equipped');
    else if (nodeTier === 1) status = t('pass.status.starter');
    else status = t('pass.status.unlocked');

    const classes = ['pass-node'];
    if (unlocked) classes.push('is-unlocked');
    if (current) classes.push('is-current');
    if (equipped) classes.push('is-equipped');

    const ariaStatus = !unlocked
      ? t('pass.aria.locked', { xp: required })
      : equipped
        ? t('pass.aria.equipped')
        : t('pass.aria.unlocked');
    const ariaLabel = t('pass.aria.label', {
      tier: toLocaleDigits(nodeTier),
      name,
      kind,
      status: ariaStatus,
    });

    nodes.push(`<div class="${classes.join(' ')}" role="listitem" data-tier="${nodeTier}" style="--i:${nodeTier - 1}" aria-label="${escapeHtml(ariaLabel)}">
      <span class="pass-icon" aria-hidden="true"><svg class="icon"><use href="#${reward.icon}"></use></svg></span>
      <span class="pass-tier" aria-hidden="true">${escapeHtml(t('pass.tier', { tier: padNum(nodeTier) }))}</span>
      <span class="pass-reward" aria-hidden="true">${escapeHtml(name)}</span>
      <span class="pass-kind" aria-hidden="true">${escapeHtml(status)}</span>
    </div>`);
  }
  els.passTrack.innerHTML = nodes.join('');

  if (options.scroll) scrollPassToCurrent(Boolean(options.smooth));
}

/* ---------- Log header ---------- */

function renderLogHeader() {
  const counts = getTaskCounts();
  els.countOpen.textContent = padNum(counts.open);
  els.countDone.textContent = padNum(counts.done);
  els.countAll.textContent = padNum(counts.all);

  for (const btn of els.filterBtns) {
    const active = btn.dataset.filter === ui.filter;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  }

  if (ui.filter === 'open') els.logCount.textContent = t('log.count.open', { count: padNum(counts.open) });
  else if (ui.filter === 'done') els.logCount.textContent = t('log.count.done', { count: padNum(counts.done) });
  else els.logCount.textContent = t('log.count.all', { count: padNum(counts.all) });

  els.clearDone.disabled = counts.done === 0;
  els.clearDone.setAttribute(
    'aria-label',
    counts.done ? tp('log.clearAriaCount', counts.done, { count: toLocaleDigits(counts.done) }) : t('log.clearAria')
  );
}

/* ---------- Task log ---------- */

function editFormHTML(task) {
  const draft = ui.editDraft;
  const priorityId = PRIORITIES[draft.priority] ? draft.priority : task.priority;
  const formLabel = priorityShort(priorityId).toUpperCase();

  const priorityButtons = PRIORITY_ORDER.map((id) => {
    const item = PRIORITIES[id];
    const label = priorityShort(id).toUpperCase();
    const active = draft.priority === id;
    return `<button type="button" class="edit-priority p-${id}${active ? ' is-active' : ''}" data-edit-priority="${id}" aria-pressed="${active}">${item.token} ${escapeHtml(label)} +${toLocaleDigits(item.xp)}</button>`;
  }).join('');

  return `<li class="task p-${priorityId} task--editing${task.completed ? ' is-done' : ''}" data-id="${task.id}">
    <form class="edit-form" novalidate>
      <div>
        <label class="edit-label" for="editTitle-${task.id}">${escapeHtml(t('task.editLabel', { priority: formLabel }))}</label>
        <input class="edit-title" id="editTitle-${task.id}" name="title" type="text" dir="auto" maxlength="${MAX_TITLE_LENGTH}" value="${escapeHtml(draft.title)}" autocomplete="off" spellcheck="true">
      </div>
      <div class="edit-row">
        <div class="edit-priorities" role="group" aria-label="${escapeHtml(t('task.priorityAria'))}">${priorityButtons}</div>
        <input class="edit-tags" name="tags" type="text" dir="auto" maxlength="100" value="${escapeHtml(draft.tags)}" placeholder="${escapeHtml(t('task.tagsPlaceholder'))}" autocomplete="off" spellcheck="false" aria-label="${escapeHtml(t('task.tagsAria', { max: toLocaleDigits(MAX_TAGS) }))}">
        <div class="edit-actions">
          <button type="button" class="cancel-btn" data-edit-cancel>${escapeHtml(t('task.cancel'))}</button>
          <button type="submit" class="save-btn">${escapeHtml(t('task.save'))}</button>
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
  let clearedLabel = '';
  if (task.completed) {
    if (task.completedAt && dateKey(new Date(task.completedAt)) === today) clearedLabel = t('task.clearedToday');
    else if (task.completedAt) clearedLabel = t('task.clearedOn', { date: formatMonthDay(dateKey(new Date(task.completedAt))) });
    else clearedLabel = t('task.clearedToday');
  }

  const classes = ['task', `p-${task.priority}`];
  if (task.completed) classes.push('is-done');
  if (ui.newIds.has(task.id)) classes.push('is-new');

  const priorityIcon = priority.icon
    ? `<svg class="icon" aria-hidden="true"><use href="#${priority.icon}"></use></svg>`
    : '';

  const tagChips = task.tags.map((tag) => `<span class="chip chip--tag" dir="ltr">#${escapeHtml(tag)}</span>`).join('');
  const carriedChip = carried
    ? `<span class="chip chip--carried" title="${escapeHtml(t('task.carriedTitle', { date: formatMonthDay(task.createdDay) }))}"><svg class="icon" aria-hidden="true"><use href="#i-undo"></use></svg>${escapeHtml(t('task.carried'))}</span>`
    : '';
  const clearedChip = task.completed
    ? `<span class="chip chip--cleared"><svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg>${escapeHtml(clearedLabel)}</span>`
    : '';

  const checkLabel = task.completed
    ? t('task.markUndone', { title: shortTitle })
    : t('task.markDone', { title: shortTitle });
  const editLabel = t('task.editAria', { title: shortTitle });
  const deleteLabel = t('task.deleteAria', { title: shortTitle });
  const xpTitle = task.completed && task.rewarded
    ? t('task.xpBanked')
    : t('task.xpPrompt', { xp: toLocaleDigits(priority.xp) });

  return `<li class="${classes.join(' ')}" data-id="${task.id}" style="--i:${index}">
    <span class="task-index" aria-hidden="true">${padNum(index + 1)}</span>
    <button type="button" class="task-check" role="checkbox" aria-checked="${task.completed}" aria-label="${escapeHtml(checkLabel)}" data-action="toggle" title="${escapeHtml(task.completed ? t('task.toggleTitleDone') : t('task.toggleTitleOpen'))}">
      <svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg>
    </button>
    <div class="task-body">
      <div class="task-title" dir="auto">${escapeHtml(task.title)}</div>
      <div class="task-meta">
        <span class="chip chip--priority p-${task.priority}">${priorityIcon}${escapeHtml(priorityLabel(task.priority).toUpperCase())}</span>
        ${tagChips}
        ${carriedChip}
        ${clearedChip}
      </div>
    </div>
    <div class="task-side">
      <span class="xp-chip" title="${escapeHtml(xpTitle)}">+${toLocaleDigits(priority.xp)} XP</span>
      <div class="task-actions">
        <button type="button" class="row-btn" data-action="edit" aria-label="${escapeHtml(editLabel)}" title="${escapeHtml(t('task.editTitle'))}"><svg class="icon" aria-hidden="true"><use href="#i-pencil"></use></svg></button>
        <button type="button" class="row-btn row-btn--delete" data-action="delete" aria-label="${escapeHtml(deleteLabel)}" title="${escapeHtml(t('task.deleteTitle'))}"><svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg></button>
      </div>
    </div>
  </li>`;
}

function emptyStateHTML() {
  const counts = getTaskCounts();
  const arrow = '<svg class="icon flip-rtl" aria-hidden="true"><use href="#i-arrow"></use></svg>';

  if (ui.filter === 'done') {
    return `<div class="empty">
      <span class="empty-icon" aria-hidden="true"><svg class="icon"><use href="#i-flag"></use></svg></span>
      <h3>${escapeHtml(t('empty.done.title'))}</h3>
      <p>${escapeHtml(t('empty.done.body'))}</p>
      <button type="button" class="empty-btn" data-empty-action="show-open">${escapeHtml(t('empty.done.btn'))} ${arrow}</button>
    </div>`;
  }

  if (ui.filter === 'open' && counts.done > 0) {
    return `<div class="empty">
      <span class="empty-icon" aria-hidden="true"><svg class="icon"><use href="#i-flag"></use></svg></span>
      <h3>${escapeHtml(t('empty.open.title'))}</h3>
      <p>${escapeHtml(t('empty.open.body'))}</p>
      <button type="button" class="empty-btn" data-empty-action="focus-capture">${escapeHtml(t('empty.open.btn'))} ${arrow}</button>
    </div>`;
  }

  return `<div class="empty">
    <span class="empty-icon" aria-hidden="true"><svg class="icon"><use href="#i-gamepad"></use></svg></span>
    <h3>${escapeHtml(t('empty.first.title'))}</h3>
    <p>${t('empty.first.bodyHtml')}</p>
    <button type="button" class="empty-btn" data-empty-action="focus-capture">${escapeHtml(t('empty.first.btn'))} ${arrow}</button>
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
  if (titleId === 'grinder') return 'i-target';
  if (titleId === 'machine') return 'i-sliders';
  if (titleId === 'relentless') return 'i-refresh';
  if (titleId === 'iron') return 'i-corner';
  if (titleId === 'apex') return 'i-spark';
  if (titleId === 'boss' || titleId === 'mythic') return 'i-crown';
  return 'i-award';
}

function lockerMeta(tierValue, isUnlocked, isEquipped) {
  if (!isUnlocked) return t('locker.meta.locked', { tier: padNum(tierValue) });
  if (isEquipped) return t('locker.meta.equipped');
  return tierValue === 1 ? t('locker.meta.starter') : t('locker.meta.tier', { tier: padNum(tierValue) });
}

function themeChoiceStyle(theme) {
  return `--sw-bg:${theme.bg};--sw-surface:${theme.surface};--sw-accent:${theme.accent};--sw-text:${theme.text};--sw-muted:${theme.muted}`;
}

function themeSwatchHTML(theme) {
  return `<span class="theme-swatch" aria-hidden="true" style="${themeChoiceStyle(theme)}">
    <span class="swatch-line swatch-line--a"></span>
    <span class="swatch-line swatch-line--b"></span>
    <span class="swatch-line swatch-line--d"></span>
    <span class="swatch-line swatch-line--c"></span>
    <span class="swatch-block"></span>
  </span>`;
}

function renderThemeControls() {
  if (!els.themeToggle || !els.themeMenuOptions) return;
  const current = getTheme(state.settings.themeId);
  const name = themeName(current);

  if (els.themeToggleName) els.themeToggleName.textContent = name.toUpperCase();
  if (els.themeDot) els.themeDot.setAttribute('style', themeChoiceStyle(current));
  if (els.themeToggle) {
    const label = t('theme.switchAria', { name });
    els.themeToggle.setAttribute('aria-label', label);
    els.themeToggle.title = label;
  }

  els.themeMenuOptions.innerHTML = THEMES.map((theme) => {
    const active = theme.id === current.id;
    const desc = t(`theme.${theme.id}.desc`);
    return `<button type="button" class="theme-choice${active ? ' is-active' : ''}" role="option" aria-selected="${active}" data-theme-id="${theme.id}" style="${themeChoiceStyle(theme)}">
      ${themeSwatchHTML(theme)}
      <span class="theme-choice-text">
        <span class="theme-choice-name">${escapeHtml(themeName(theme))}</span>
        <span class="theme-choice-desc">${escapeHtml(desc)}</span>
      </span>
      <svg class="option-check theme-choice-check" aria-hidden="true"><use href="#i-check"></use></svg>
    </button>`;
  }).join('');

  // The signed-out gate carries its own compact theme chips so visitors can try themes.
  const authThemes = document.getElementById('authThemeOptions');
  if (authThemes) {
    authThemes.innerHTML = THEMES.map((theme) => {
      const active = theme.id === current.id;
      const label = themeName(theme);
      return `<button type="button" class="auth-theme-btn${active ? ' is-active' : ''}" data-theme-id="${theme.id}" aria-pressed="${active}" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}" style="${themeChoiceStyle(theme)}"><span class="auth-theme-chip" aria-hidden="true"></span></button>`;
    }).join('');
  }
}

function renderLocker() {
  const tier = getTier(state.totalXp);
  const unlockedTitleCount = TITLES.filter((title) => title.tier <= tier).length;
  const unlockedThemeCount = THEMES.length;

  els.titleCount.textContent = t('locker.unlockedCount', {
    unlocked: toLocaleDigits(unlockedTitleCount),
    total: toLocaleDigits(TITLES.length),
  });
  els.themeCount.textContent = t('locker.unlockedCount', {
    unlocked: toLocaleDigits(unlockedThemeCount),
    total: toLocaleDigits(THEMES.length),
  });

  els.titleOptions.innerHTML = TITLES.map((title) => {
    const unlocked = title.tier <= tier;
    const equipped = state.settings.titleId === title.id;
    const name = titleName(title);
    const meta = lockerMeta(title.tier, unlocked, equipped);
    const icon = unlocked ? titleIconName(title.id) : 'i-lock';
    const classes = ['title-option'];
    if (equipped) classes.push('is-equipped');
    const aria = unlocked ? '' : ` aria-label="${escapeHtml(t('locker.titleLockedAria', { name, tier: toLocaleDigits(title.tier) }))}"`;
    return `<button type="button" class="${classes.join(' ')}" data-title-id="${title.id}" aria-pressed="${equipped}"${unlocked ? '' : ' disabled'}${aria}>
      <span class="option-icon" aria-hidden="true"><svg class="icon"><use href="#${icon}"></use></svg></span>
      <span class="option-text">
        <span class="option-name">${escapeHtml(name)}</span>
        <span class="option-meta">${escapeHtml(meta)}</span>
      </span>
      <svg class="option-check" aria-hidden="true"><use href="#i-check"></use></svg>
    </button>`;
  }).join('');

  els.themeOptions.innerHTML = THEMES.map((theme) => {
    const equipped = state.settings.themeId === theme.id;
    const name = themeName(theme);
    const classes = ['theme-option'];
    if (equipped) classes.push('is-equipped');
    return `<button type="button" class="${classes.join(' ')}" data-theme-id="${theme.id}" aria-pressed="${equipped}" style="${themeChoiceStyle(theme)}">
      ${themeSwatchHTML(theme)}
      <span class="option-text">
        <span class="option-name">${escapeHtml(name)}</span>
        <span class="option-meta">${escapeHtml(t(`theme.${theme.id}.desc`))}</span>
      </span>
      <svg class="option-check" aria-hidden="true"><use href="#i-check"></use></svg>
    </button>`;
  }).join('');
}

/* ---------- Account + language chrome ---------- */

function renderAccountUi() {
  const account = activeAccount;
  const handle = account ? accountHandle(account) : '@player';
  const email = account ? account.email : '';
  const firstLetter = email ? Array.from(email)[0].toUpperCase() : '?';

  els.accountName.textContent = handle;
  els.accountAvatar.textContent = firstLetter;
  els.accountBtn.setAttribute('aria-label', t('account.buttonAria', { name: email || handle }));
  els.accountBtn.title = t('account.buttonTitle');
  els.playerHandle.textContent = handle;

  if (els.accountAvatarLg) els.accountAvatarLg.textContent = firstLetter;
  if (els.accountUsername) els.accountUsername.textContent = handle;
  if (els.accountEmail) els.accountEmail.textContent = email;
  if (els.accountSince) {
    els.accountSince.textContent = account ? t('accountModal.since', { date: formatFullDate(account.createdAt) }) : '';
  }
}

function renderLanguageControls() {
  const isFa = currentLang === 'fa';
  if (els.langToggleLabel) els.langToggleLabel.textContent = isFa ? t('lang.enShort') : t('lang.faShort');
  if (els.langToggle) {
    const label = isFa ? t('lang.switchToEn') : t('lang.switchToFa');
    els.langToggle.setAttribute('aria-label', label);
    els.langToggle.title = label;
  }
  for (const btn of els.langBtns) {
    const active = btn.dataset.setLang === currentLang;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  }
}

/* ---------- Full render ---------- */

function renderSoundControls() {
  const enabled = Boolean(state.settings.sound);
  GameAudio.enabled = enabled;
  els.soundToggle.classList.toggle('is-muted', !enabled);
  els.soundToggle.setAttribute('aria-pressed', String(enabled));
  els.soundToggle.title = enabled ? t('sound.mute') : t('sound.unmute');
  els.soundLabel.textContent = enabled ? t('sound.on') : t('sound.off');
  els.soundSwitch.setAttribute('aria-checked', String(enabled));
}

function renderAll() {
  setTheme(state.settings.themeId);
  renderHeaderAndDates();
  renderPlayerCard();
  renderDailyQuests();
  renderPass({ scroll: true, smooth: false });
  renderLogHeader();
  renderTasks();
  renderSoundControls();
  renderLanguageControls();
  renderThemeControls();
  renderAccountUi();
  updateClock();
}
