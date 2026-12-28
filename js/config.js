/* ==========================================================================
   GRIND SEASON — config, static content, pure helpers
   ========================================================================== */

'use strict';

/* Legacy single-board key (pre-Firebase). Read-only: used only for the optional
   one-time import offer after signing in on a device that still has old data. */
const STORAGE_KEY = 'grind-season:v1';

/* Schema version written to Firestore. */
const CLOUD_SCHEMA = 2;

/* Visual theme preference. Stored locally so the head boot script can apply it
   before first paint, and mirrored into the signed-in board's settings.themeId. */
const THEME_STORAGE_KEY = 'grind-season:theme';
const DEFAULT_THEME = 'grind';

const SEASON_DAYS = 30;
const XP_PER_TIER = 150;
const MAX_TIER = 12;
const MAX_PASS_XP = XP_PER_TIER * (MAX_TIER - 1); // 1,650 XP reaches tier 12
const DAY_MS = 86400000;
const MAX_TAGS = 4;
const MAX_TITLE_LENGTH = 180;

/* Display labels live in i18n.js — ids and values live here. */
const PRIORITIES = {
  high: { id: 'high', xp: 50, token: '!1', icon: 'i-crown' },
  medium: { id: 'medium', xp: 30, token: '!2', icon: null },
  low: { id: 'low', xp: 15, token: '!3', icon: null },
};
const PRIORITY_ORDER = ['high', 'medium', 'low'];

/* Themes are a free visual preference (never tier-gated). Each entry carries the
   raw palette needed for theme pickers, the <meta name="theme-color"> value and
   confetti; the rendered UI itself is driven by CSS tokens in css/themes.css. */
const THEMES = [
  {
    id: 'grind', bg: '#050505', surface: '#0B0B0B', accent: '#FFFFFF', ink: '#050505',
    muted: '#ADADAD', text: '#F5F5F5', particle: '#EFEFEF',
  },
  {
    id: 'bone', bg: '#EDE8DC', surface: '#E4DDCF', accent: '#111111', ink: '#F3EFE5',
    muted: '#544E43', text: '#121212', particle: '#171512',
  },
  {
    id: 'ember', bg: '#060404', surface: '#0E0A09', accent: '#BB2E26', ink: '#FFF1EC',
    muted: '#A9998F', text: '#E6DDD6', particle: '#E48A76',
  },
  {
    id: 'frost', bg: '#04060A', surface: '#080D16', accent: '#627FA9', ink: '#030712',
    muted: '#93A3BA', text: '#E4EAF5', particle: '#9CB0CC',
  },
];

const TITLES = [
  { id: 'rookie', tier: 1 },
  { id: 'grinder', tier: 2 },
  { id: 'warmup', tier: 3 },
  { id: 'machine', tier: 4 },
  { id: 'streak', tier: 5 },
  { id: 'relentless', tier: 6 },
  { id: 'focus', tier: 7 },
  { id: 'iron', tier: 8 },
  { id: 'boss', tier: 9 },
  { id: 'apex', tier: 10 },
  { id: 'unstoppable', tier: 11 },
  { id: 'mythic', tier: 12 },
];

/* Every tier pays out a title. Themes are free and never overwrite your choice. */
const TIER_REWARDS = {
  1: { title: 'rookie', icon: 'i-flag', kind: 'starter' },
  2: { title: 'grinder', icon: 'i-target', kind: 'title' },
  3: { title: 'warmup', icon: 'i-award', kind: 'title' },
  4: { title: 'machine', icon: 'i-sliders', kind: 'title' },
  5: { title: 'streak', icon: 'i-flame', kind: 'title' },
  6: { title: 'relentless', icon: 'i-refresh', kind: 'title' },
  7: { title: 'focus', icon: 'i-target', kind: 'title' },
  8: { title: 'iron', icon: 'i-corner', kind: 'title' },
  9: { title: 'boss', icon: 'i-crown', kind: 'title' },
  10: { title: 'apex', icon: 'i-spark', kind: 'title' },
  11: { title: 'unstoppable', icon: 'i-award', kind: 'title' },
  12: { title: 'mythic', icon: 'i-crown', kind: 'title' },
};

const DAILY_QUESTS = [
  { id: 'add3', target: 3, xp: 20, icon: 'i-plus', counter: 'created' },
  { id: 'complete3', target: 3, xp: 45, icon: 'i-check', counter: 'completed' },
  { id: 'boss', target: 1, xp: 40, icon: 'i-crown', counter: 'boss' },
];

/* ---------- Localized labels for config items ---------- */

function themeName(theme) {
  const item = typeof theme === 'string' ? getTheme(theme) : theme;
  return t(`theme.${item.id}`);
}

function titleName(title) {
  const item = typeof title === 'string' ? getTitle(title) : title;
  return t(`title.${item.id}`);
}

function priorityLabel(priorityId) {
  return t(`priority.${PRIORITIES[priorityId] ? priorityId : 'medium'}.label`);
}

function priorityShort(priorityId) {
  return t(`priority.${PRIORITIES[priorityId] ? priorityId : 'medium'}.short`);
}

function dailyName(quest) {
  return t(`daily.${quest.id}.name`);
}

function dailyDesc(quest) {
  return t(`daily.${quest.id}.desc`);
}

/** Display name of a tier reward: its title if it has one, otherwise its theme. */
function rewardName(reward) {
  if (reward.title) return titleName(reward.title);
  if (reward.theme) return themeName(reward.theme);
  return '';
}

function rewardKind(reward) {
  return t(`kind.${reward.kind || 'theme'}`);
}

/* ---------- Small utilities ---------- */

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function pad2(num) {
  return String(num).padStart(2, '0');
}

/** Zero-padded number with localized digits (for display). */
function padNum(num) {
  return toLocaleDigits(pad2(num));
}

function formatNumber(num) {
  const locale = currentLang === 'fa' ? 'fa-IR' : 'en-US';
  try {
    return Number(num || 0).toLocaleString(locale);
  } catch (err) {
    return Number(num || 0).toLocaleString('en-US');
  }
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function parseDateKey(key) {
  const parts = String(key || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return new Date();
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function isDateKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function shiftDay(key, amount) {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + amount);
  return dateKey(date);
}

function daysBetween(fromKey, toKey) {
  const from = parseDateKey(fromKey);
  const to = parseDateKey(toKey);
  const utcFrom = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const utcTo = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((utcTo - utcFrom) / DAY_MS);
}

function getTheme(id) {
  return THEMES.find((theme) => theme.id === id) || THEMES[0];
}

/** True only for the four current theme ids (legacy ids like 'volt' are not). */
function isThemeId(id) {
  return THEMES.some((theme) => theme.id === id);
}

function getTitle(id) {
  return TITLES.find((title) => title.id === id) || TITLES[0];
}

function getTier(totalXp) {
  return Math.min(MAX_TIER, Math.floor(Math.max(0, totalXp) / XP_PER_TIER) + 1);
}

function getTierProgress(totalXp) {
  const tier = getTier(totalXp);
  if (tier >= MAX_TIER) {
    return { tier, xpInTier: Math.max(0, totalXp - MAX_PASS_XP), goal: 0, remaining: 0, percent: 100, isMax: true };
  }
  const xpInTier = Math.max(0, totalXp) - (tier - 1) * XP_PER_TIER;
  const remaining = Math.max(0, XP_PER_TIER - xpInTier);
  return {
    tier,
    xpInTier,
    goal: XP_PER_TIER,
    remaining,
    percent: Math.min(100, (xpInTier / XP_PER_TIER) * 100),
    isMax: false,
  };
}

/* ---------- Tag + quick-add parsing ---------- */

function cleanTag(raw) {
  return String(raw || '')
    .replace(/^#+/, '')
    .replace(/[^\p{L}\p{N}_-]/gu, '')
    .slice(0, 20)
    .toLowerCase();
}

function addTag(tags, raw) {
  const tag = cleanTag(raw);
  if (!tag || tags.length >= MAX_TAGS || tags.includes(tag)) return;
  tags.push(tag);
}

function parseQuickAdd(raw) {
  const source = String(raw || '');
  let priority = null;
  let title = source;

  title = title.replace(/(^|\s)!(1|2|3|hi|high|boss|med|medium|main|lo|low|side)(?=\s|$)/gi, (match, lead, token) => {
    const key = token.toLowerCase();
    if (key === '1' || key === 'hi' || key === 'high' || key === 'boss') priority = 'high';
    else if (key === '2' || key === 'med' || key === 'medium' || key === 'main') priority = 'medium';
    else priority = 'low';
    return lead;
  });

  const tags = [];
  title = title.replace(/(^|\s)#([\p{L}\p{N}_-]{1,24})(?=\s|$)/gu, (match, lead, tag) => {
    addTag(tags, tag);
    return lead;
  });

  title = title.replace(/\s+/g, ' ').trim().slice(0, MAX_TITLE_LENGTH);
  return { title, priority: priority || 'medium', tags };
}

function parseTagsInput(raw) {
  const tags = [];
  const parts = String(raw || '').split(/[\s,]+/);
  for (const part of parts) {
    if (part) addTag(tags, part);
  }
  return tags;
}

/* ---------- State ---------- */

function makeDaily(date) {
  return { date, created: 0, completed: 0, boss: 0 };
}

function makeDefaultState(seasonNumber = 1) {
  return {
    version: 1,
    seasonNumber,
    seasonStart: dateKey(),
    totalXp: 0,
    tasks: [],
    stats: {
      streak: 0,
      bestStreak: 0,
      lastGrindDate: null,
      completed: 0,
      activity: {},
    },
    daily: makeDaily(dateKey()),
    settings: {
      sound: true,
      themeId: DEFAULT_THEME,
      titleId: 'rookie',
    },
  };
}

function isValidTaskId(value) {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{1,120}$/.test(value);
}

/**
 * Normalizes any list of task-like objects (local, legacy or Firestore) into
 * clean, stably ordered tasks. Order is ascending `order`, then newest first.
 */
function sanitizeTaskList(rawTasks) {
  const seenIds = new Set();
  const list = [];
  const input = Array.isArray(rawTasks) ? rawTasks : [];

  for (let index = 0; index < input.length; index += 1) {
    const task = input[index];
    if (!task || typeof task !== 'object') continue;
    if (typeof task.title !== 'string' || !task.title.trim()) continue;
    if (list.length >= 500) break;

    let id = isValidTaskId(task.id) ? task.id : uid();
    while (seenIds.has(id)) id = uid();
    seenIds.add(id);

    const createdAt = Number.isFinite(Number(task.createdAt)) ? Number(task.createdAt) : Date.now();
    const tags = [];
    if (Array.isArray(task.tags)) {
      for (const rawTag of task.tags) {
        addTag(tags, rawTag);
        if (tags.length >= MAX_TAGS) break;
      }
    }
    const completed = task.completed === true;
    const rawOrder = Number(task.order);
    list.push({
      id,
      title: String(task.title).trim().slice(0, MAX_TITLE_LENGTH),
      priority: PRIORITIES[task.priority] ? task.priority : 'medium',
      tags,
      createdAt,
      createdDay: isDateKey(task.createdDay) ? task.createdDay : dateKey(new Date(createdAt)),
      completed,
      completedAt: completed && Number.isFinite(Number(task.completedAt)) ? Number(task.completedAt) : null,
      rewarded: completed || task.rewarded === true,
      isNew: false,
      order: Number.isFinite(rawOrder) ? rawOrder : index,
    });
  }

  list.sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    if (b.createdAt !== a.createdAt) return b.createdAt - a.createdAt;
    return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0);
  });
  return list;
}

function sanitizeState(raw) {
  const base = makeDefaultState(Number.isInteger(raw?.seasonNumber) && raw.seasonNumber > 0 ? raw.seasonNumber : 1);
  if (!raw || typeof raw !== 'object') return base;

  base.seasonStart = isDateKey(raw.seasonStart) ? raw.seasonStart : base.seasonStart;
  base.totalXp = Math.max(0, Math.min(1000000, Number.isFinite(Number(raw.totalXp)) ? Math.floor(Number(raw.totalXp)) : 0));
  base.tasks = sanitizeTaskList(raw.tasks);

  const stats = raw.stats && typeof raw.stats === 'object' ? raw.stats : {};
  base.stats.streak = Math.max(0, Math.floor(Number(stats.streak) || 0));
  base.stats.bestStreak = Math.max(base.stats.streak, Math.floor(Number(stats.bestStreak) || 0));
  base.stats.lastGrindDate = isDateKey(stats.lastGrindDate) ? stats.lastGrindDate : null;
  base.stats.completed = Math.max(0, Math.floor(Number(stats.completed) || 0));
  if (stats.activity && typeof stats.activity === 'object') {
    for (const [key, value] of Object.entries(stats.activity)) {
      if (isDateKey(key)) base.stats.activity[key] = Math.max(0, Math.floor(Number(value) || 0));
    }
  }

  const daily = raw.daily && typeof raw.daily === 'object' ? raw.daily : {};
  base.daily = {
    date: isDateKey(daily.date) ? daily.date : dateKey(),
    created: Math.max(0, Math.floor(Number(daily.created) || 0)),
    completed: Math.max(0, Math.floor(Number(daily.completed) || 0)),
    boss: Math.max(0, Math.floor(Number(daily.boss) || 0)),
  };

  const settings = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
  base.settings.sound = settings.sound !== false;

  const tier = getTier(base.totalXp);
  // Themes are free: keep any current theme, map legacy ids (volt, bloodmoon, …) to Grind.
  base.settings.themeId = isThemeId(settings.themeId) ? settings.themeId : DEFAULT_THEME;
  const titleUnlocked = TITLES.some((title) => title.id === settings.titleId && title.tier <= tier);
  base.settings.titleId = titleUnlocked ? settings.titleId : 'rookie';

  return base;
}

/* ---------- Firestore payloads ---------- */

/** Canonical `users/{uid}/todos/{todoId}` document body. Keep keys fixed for easy diffing. */
function serializeTaskForCloud(task) {
  return {
    title: String(task.title || '').trim().slice(0, MAX_TITLE_LENGTH),
    priority: PRIORITIES[task.priority] ? task.priority : 'medium',
    tags: Array.isArray(task.tags) ? task.tags.slice(0, MAX_TAGS) : [],
    createdAt: Number.isFinite(Number(task.createdAt)) ? Number(task.createdAt) : Date.now(),
    createdDay: isDateKey(task.createdDay) ? task.createdDay : dateKey(),
    completed: task.completed === true,
    completedAt: task.completed === true && Number.isFinite(Number(task.completedAt)) ? Number(task.completedAt) : null,
    rewarded: task.completed === true || task.rewarded === true,
    order: Number.isFinite(Number(task.order)) ? Number(task.order) : 0,
  };
}

/** Canonical `users/{uid}` profile/progress document body. */
function serializeMetaForCloud(source) {
  const clean = sanitizeState({ ...(source || {}), tasks: [] });
  const activity = {};
  for (const key of Object.keys(clean.stats.activity).sort()) {
    activity[key] = clean.stats.activity[key];
  }
  return {
    schema: CLOUD_SCHEMA,
    seasonNumber: clean.seasonNumber,
    seasonStart: clean.seasonStart,
    totalXp: clean.totalXp,
    stats: {
      streak: clean.stats.streak,
      bestStreak: clean.stats.bestStreak,
      lastGrindDate: clean.stats.lastGrindDate,
      completed: clean.stats.completed,
      activity,
    },
    daily: {
      date: clean.daily.date,
      created: clean.daily.created,
      completed: clean.daily.completed,
      boss: clean.daily.boss,
    },
    settings: {
      sound: clean.settings.sound,
      themeId: clean.settings.themeId,
      titleId: clean.settings.titleId,
    },
  };
}

/** Gamer-style handle derived from the signed-in email (display only). */
function accountHandle(account) {
  const email = account && account.email ? String(account.email) : '';
  const at = email.indexOf('@');
  const local = at > 0 ? email.slice(0, at) : email;
  return local ? `@${local}` : '@player';
}
