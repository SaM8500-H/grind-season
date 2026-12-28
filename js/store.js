/* ==========================================================================
   GRIND SEASON — game state, persistence, and action logic
   ========================================================================== */

'use strict';

let state = makeDefaultState();
let activeAccount = null;

/* ---------- Cloud board lifecycle ---------- */

/** Switches the store to a signed-in Firebase user. */
function activateAccount(account) {
  activeAccount = account || null;
  state = makeDefaultState();
}

/** Drops the in-memory board (used on sign-out). Firestore keeps the data. */
function deactivateAccount() {
  activeAccount = null;
  state = makeDefaultState();
}

/** Loads a prepared in-memory board (used by tests/tools); no Firestore I/O. */
function hydrateState(raw) {
  state = sanitizeState(raw || makeDefaultState());
  return state;
}

/**
 * Replaces the in-memory board with a snapshot from Firestore. Called before
 * CloudSync.begin() on first load, and from mergeRemoteMeta/Todos afterwards.
 * Does not save: the caller decides whether day rollover or repair needs a write.
 */
function loadRemoteBoard(meta, todos) {
  state = sanitizeState({
    ...(meta && typeof meta === 'object' ? meta : {}),
    tasks: Array.isArray(todos) ? todos : [],
  });
  return state;
}

/** Applies a remote profile snapshot while keeping the current task list. */
function applyRemoteMeta(meta) {
  state = sanitizeState({
    ...(meta && typeof meta === 'object' ? meta : {}),
    tasks: state.tasks,
  });
  return state;
}

/** Applies a remote/merged task snapshot. */
function applyRemoteTodos(todos) {
  state.tasks = sanitizeTaskList(todos);
  return state;
}

/**
 * Persists the current state through CloudSync. CloudSync diffs against what
 * Firestore already has and writes only changed todo docs / the profile doc.
 */
function saveState() {
  if (!activeAccount) return;
  if (typeof CloudSync !== 'undefined' && CloudSync.isActive()) {
    CloudSync.saveState(state);
  }
}

function pruneActivity(today) {
  for (const key of Object.keys(state.stats.activity)) {
    const age = daysBetween(key, today);
    if (age < -1 || age > 45) delete state.stats.activity[key];
  }
}

/**
 * Handles midnight rollover, 30-day season rollover, and repairs any
 * impossible equipped items. Mutates state and saves when something changed.
 */
function ensureCurrentDay() {
  const today = dateKey();
  const result = { changed: false, newDay: false, seasonRolled: false, previousSeason: state.seasonNumber };
  const elapsed = daysBetween(state.seasonStart, today);

  if (elapsed >= SEASON_DAYS) {
    result.previousSeason = state.seasonNumber;
    state.seasonNumber += 1;
    state.seasonStart = today;
    state.totalXp = 0;
    // Themes are a free display preference, so a new season keeps the current one.
    state.settings.themeId = getTheme(state.settings.themeId).id;
    state.settings.titleId = 'rookie';
    state.daily = makeDaily(today);
    pruneActivity(today);
    result.seasonRolled = true;
    result.changed = true;
  }

  if (state.daily.date !== today) {
    state.daily = makeDaily(today);
    pruneActivity(today);
    result.newDay = true;
    result.changed = true;
  }

  const tier = getTier(state.totalXp);
  const themeOk = isThemeId(state.settings.themeId);
  const titleOk = TITLES.some((title) => title.id === state.settings.titleId && title.tier <= tier);
  if (!themeOk) {
    state.settings.themeId = DEFAULT_THEME;
    result.changed = true;
  }
  if (!titleOk) {
    state.settings.titleId = 'rookie';
    result.changed = true;
  }

  if (result.changed) saveState();
  return result;
}

/* ---------- Derived info ---------- */

function getSeasonInfo() {
  const elapsed = Math.max(0, daysBetween(state.seasonStart, dateKey()));
  const dayNumber = Math.max(1, Math.min(SEASON_DAYS, elapsed + 1));
  return {
    seasonNumber: state.seasonNumber,
    seasonLabel: pad2(state.seasonNumber),
    dayNumber,
    daysLeft: Math.max(0, SEASON_DAYS - dayNumber),
  };
}

function getStreakInfo() {
  const today = dateKey();
  const last = state.stats.lastGrindDate;
  const streak = Math.max(0, state.stats.streak);
  if (last === today) return { count: streak, state: streak > 0 ? 'active' : 'cold' };
  if (last && daysBetween(last, today) === 1 && streak > 0) return { count: streak, state: 'risk' };
  return { count: 0, state: 'cold' };
}

function getWeekData() {
  const today = dateKey();
  const todayDate = parseDateKey(today);
  const lang = getLanguage();
  const startDay = WEEK_START[lang] ?? 1;
  const offset = (todayDate.getDay() - startDay + 7) % 7; // 0 = first day of the week
  const labels = WEEK_LABELS[lang] || WEEK_LABELS.en;
  const fullNames = WEEK_FULL[lang] || WEEK_FULL.en;
  const days = [];
  let total = 0;

  for (let i = 0; i < 7; i += 1) {
    const key = shiftDay(today, i - offset);
    const count = Math.max(0, state.stats.activity[key] || 0);
    total += i <= offset ? count : 0;
    days.push({
      key,
      label: labels[i],
      fullName: fullNames[i],
      count,
      isToday: i === offset,
      isFuture: i > offset,
    });
  }
  return { days, total };
}

function getDailyProgress(quest) {
  const value = Math.max(0, Math.floor(Number(state.daily[quest.counter]) || 0));
  const capped = Math.min(value, quest.target);
  return {
    value: capped,
    target: quest.target,
    percent: Math.round((capped / quest.target) * 100),
    done: value >= quest.target,
  };
}

function isRewardUnlocked(reward, tier = getTier(state.totalXp)) {
  const titleOk = !reward.title || reward.title === 'rookie' || TITLES.some((title) => title.id === reward.title && title.tier <= tier);
  const themeOk = !reward.theme || isThemeId(reward.theme);
  return titleOk && themeOk;
}

function isRewardEquipped(reward) {
  const titleEquipped = reward.title ? state.settings.titleId === reward.title : true;
  const themeEquipped = reward.theme ? state.settings.themeId === reward.theme : true;
  return titleEquipped && themeEquipped;
}

/* Themes are a free visual preference, available from tier 1 in the top bar. */
function isThemeUnlocked(theme) {
  return Boolean(theme) && isThemeId(theme.id);
}

function isTitleUnlocked(title) {
  return title.tier <= getTier(state.totalXp);
}

function getFilteredTasks(filter) {
  if (filter === 'done') {
    return state.tasks.filter((task) => task.completed).sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
  }
  if (filter === 'open') return state.tasks.filter((task) => !task.completed);
  return state.tasks.slice();
}

function getTaskCounts() {
  let done = 0;
  for (const task of state.tasks) if (task.completed) done += 1;
  return { open: state.tasks.length - done, done, all: state.tasks.length };
}

/* ---------- XP / quests / streak ---------- */

function awardXp(amount) {
  const beforeTier = getTier(state.totalXp);
  state.totalXp = Math.max(0, state.totalXp + amount);
  const afterTier = getTier(state.totalXp);
  const tierUps = [];

  for (let tier = beforeTier + 1; tier <= afterTier; tier += 1) {
    const reward = TIER_REWARDS[tier];
    if (!reward) continue;
    // New titles are equipped automatically so the reward lands with a bang.
    // Themes are a free display preference and are never overwritten by a tier-up.
    if (reward.title) state.settings.titleId = reward.title;
    tierUps.push({ tier, reward });
  }

  return tierUps;
}

function registerGrindDay(today) {
  const last = state.stats.lastGrindDate;
  if (last === today) {
    if (state.stats.streak < 1) state.stats.streak = 1;
  } else if (last && daysBetween(last, today) === 1) {
    state.stats.streak = Math.max(1, state.stats.streak) + 1;
    state.stats.lastGrindDate = today;
  } else {
    state.stats.streak = 1;
    state.stats.lastGrindDate = today;
  }
  state.stats.bestStreak = Math.max(state.stats.bestStreak || 0, state.stats.streak);
}

function awardDailyQuest(questId) {
  const quest = DAILY_QUESTS.find((item) => item.id === questId);
  if (!quest) return [];
  const tierUps = awardXp(quest.xp);
  const events = [{ type: 'quest', quest, xp: quest.xp }];
  for (const tierUp of tierUps) events.push({ type: 'tierUp', ...tierUp });
  return events;
}

function checkCounterQuests(counter) {
  let events = [];
  for (const quest of DAILY_QUESTS) {
    if (quest.counter !== counter) continue;
    if (state.daily[counter] === quest.target) {
      events = events.concat(awardDailyQuest(quest.id));
    }
  }
  return events;
}

/* ---------- Actions ---------- */

function addQuest(raw) {
  const parsed = parseQuickAdd(raw);
  if (!parsed.title) return { ok: false, reason: 'empty', events: [] };

  let order = 0;
  if (state.tasks.length) {
    let lowest = Infinity;
    for (const item of state.tasks) {
      if (Number.isFinite(Number(item.order))) lowest = Math.min(lowest, Number(item.order));
    }
    order = Number.isFinite(lowest) ? lowest - 1 : -1;
  }

  const task = {
    id: uid(),
    title: parsed.title,
    priority: parsed.priority,
    tags: parsed.tags,
    createdAt: Date.now(),
    createdDay: dateKey(),
    completed: false,
    completedAt: null,
    rewarded: false,
    isNew: true,
    order,
  };
  state.tasks.unshift(task);
  state.daily.created += 1;

  const events = checkCounterQuests('created');
  saveState();
  return { ok: true, task, events };
}

function completeTask(id) {
  const task = state.tasks.find((item) => item.id === id);
  if (!task || task.completed) return { ok: false, events: [] };

  task.completed = true;
  task.completedAt = Date.now();
  const events = [];

  if (!task.rewarded) {
    task.rewarded = true;
    const today = dateKey();
    state.stats.completed += 1;
    state.stats.activity[today] = (state.stats.activity[today] || 0) + 1;
    registerGrindDay(today);
    state.daily.completed += 1;
    if (task.priority === 'high') state.daily.boss += 1;

    const xp = PRIORITIES[task.priority].xp;
    const tierUps = awardXp(xp);
    events.push({ type: 'xp', target: 'task', taskId: task.id, xp });
    for (const tierUp of tierUps) events.push({ type: 'tierUp', ...tierUp });

    if (state.daily.completed === 3) events.push(...awardDailyQuest('complete3'));
    if (task.priority === 'high' && state.daily.boss === 1) events.push(...awardDailyQuest('boss'));
  }

  saveState();
  return { ok: true, task, events };
}

function uncompleteTask(id) {
  const task = state.tasks.find((item) => item.id === id);
  if (!task || !task.completed) return { ok: false, events: [] };
  task.completed = false;
  task.completedAt = null;
  saveState();
  return { ok: true, task, events: [] };
}

function deleteTask(id) {
  const index = state.tasks.findIndex((item) => item.id === id);
  if (index === -1) return { ok: false, events: [] };
  const [task] = state.tasks.splice(index, 1);
  saveState();
  return { ok: true, task, index, events: [] };
}

function restoreTasks(entries) {
  const ordered = entries.slice().sort((a, b) => a.index - b.index);
  for (const entry of ordered) {
    const index = Math.max(0, Math.min(state.tasks.length, entry.index));
    const before = state.tasks[index - 1];
    const after = state.tasks[index];
    let order;
    if (before && after) order = (Number(before.order) + Number(after.order)) / 2;
    else if (after) order = Number(after.order) - 1;
    else if (before) order = Number(before.order) + 1;
    else order = 0;
    const task = { ...entry.task, isNew: false, order };
    state.tasks.splice(index, 0, task);
  }
  saveState();
}

function clearDone() {
  const removed = [];
  state.tasks.forEach((task, index) => {
    if (task.completed) removed.push({ task, index });
  });
  if (!removed.length) return { ok: false, removed: [], events: [] };
  state.tasks = state.tasks.filter((task) => !task.completed);
  saveState();
  return { ok: true, removed, events: [] };
}

function updateTask(id, updates) {
  const task = state.tasks.find((item) => item.id === id);
  if (!task) return { ok: false, events: [] };
  const title = String(updates.title || '').replace(/\s+/g, ' ').trim().slice(0, MAX_TITLE_LENGTH);
  if (!title) return { ok: false, reason: 'empty', events: [] };

  task.title = title;
  task.priority = PRIORITIES[updates.priority] ? updates.priority : task.priority;
  task.tags = (Array.isArray(updates.tags) ? updates.tags : task.tags).slice(0, MAX_TAGS);
  task.isNew = false;
  saveState();
  return { ok: true, task, events: [] };
}

function setSoundEnabled(enabled) {
  state.settings.sound = Boolean(enabled);
  saveState();
  return state.settings.sound;
}

function equipTheme(themeId) {
  if (!isThemeId(themeId)) return { ok: false };
  const theme = getTheme(themeId);
  state.settings.themeId = theme.id;
  saveState();
  return { ok: true, theme };
}

function equipTitle(titleId) {
  const title = getTitle(titleId);
  if (!isTitleUnlocked(title)) return { ok: false };
  state.settings.titleId = title.id;
  saveState();
  return { ok: true, title };
}

function resetSeason() {
  const nextNumber = (state.seasonNumber || 1) + 1;
  const keepTheme = getTheme(state.settings.themeId).id;
  state = makeDefaultState(nextNumber);
  state.settings.themeId = keepTheme;
  ensureCurrentDay();
  saveState();
  return state;
}
