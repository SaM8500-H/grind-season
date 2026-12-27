/* ==========================================================================
   GRIND SEASON — config, static content, pure helpers
   ========================================================================== */

'use strict';

const STORAGE_KEY = 'grind-season:v1';
const SEASON_DAYS = 30;
const XP_PER_TIER = 150;
const MAX_TIER = 12;
const MAX_PASS_XP = XP_PER_TIER * (MAX_TIER - 1); // 1,650 XP reaches tier 12
const DAY_MS = 86400000;
const MAX_TAGS = 4;
const MAX_TITLE_LENGTH = 180;

const PRIORITIES = {
  high: { id: 'high', label: 'Boss Quest', xp: 50, token: '!1', icon: 'i-crown' },
  medium: { id: 'medium', label: 'Main Quest', xp: 30, token: '!2', icon: null },
  low: { id: 'low', label: 'Side Quest', xp: 15, token: '!3', icon: null },
};
const PRIORITY_ORDER = ['high', 'medium', 'low'];

const THEMES = [
  { id: 'volt', name: 'Volt', tier: 1, accent: '#D7FF3F', rgb: '215, 255, 63', ink: '#0B0E04' },
  { id: 'afterburner', name: 'Afterburner', tier: 2, accent: '#FF7A1F', rgb: '255, 122, 31', ink: '#1A0B02' },
  { id: 'ultraviolet', name: 'Ultraviolet', tier: 4, accent: '#B18CFF', rgb: '177, 140, 255', ink: '#0B0618' },
  { id: 'cryo', name: 'Cryo', tier: 6, accent: '#45E6FF', rgb: '69, 230, 255', ink: '#02141A' },
  { id: 'rose', name: 'Rose Metal', tier: 8, accent: '#FF5D9E', rgb: '255, 93, 158', ink: '#1E0511' },
  { id: 'gold', name: 'Gold Rush', tier: 10, accent: '#FFC83D', rgb: '255, 200, 61', ink: '#1A1002' },
  { id: 'toxic', name: 'Toxic', tier: 12, accent: '#2CFF9A', rgb: '44, 255, 154', ink: '#02140B' },
];

const TITLES = [
  { id: 'rookie', name: 'Rookie', tier: 1 },
  { id: 'warmup', name: 'Warm-Up Warrior', tier: 3 },
  { id: 'streak', name: 'Streak Builder', tier: 5 },
  { id: 'focus', name: 'Deep Focus', tier: 7 },
  { id: 'boss', name: 'Boss Slayer', tier: 9 },
  { id: 'unstoppable', name: 'Unstoppable', tier: 11 },
  { id: 'mythic', name: 'Mythic', tier: 12 },
];

const TIER_REWARDS = {
  1: { title: 'rookie', theme: 'volt', icon: 'i-flag', kind: 'STARTER', name: 'ROOKIE' },
  2: { theme: 'afterburner', icon: 'i-flame', kind: 'THEME', name: 'AFTERBURNER' },
  3: { title: 'warmup', icon: 'i-award', kind: 'TITLE', name: 'WARM-UP WARRIOR' },
  4: { theme: 'ultraviolet', icon: 'i-palette', kind: 'THEME', name: 'ULTRAVIOLET' },
  5: { title: 'streak', icon: 'i-award', kind: 'TITLE', name: 'STREAK BUILDER' },
  6: { theme: 'cryo', icon: 'i-spark', kind: 'THEME', name: 'CRYO' },
  7: { title: 'focus', icon: 'i-award', kind: 'TITLE', name: 'DEEP FOCUS' },
  8: { theme: 'rose', icon: 'i-palette', kind: 'THEME', name: 'ROSE METAL' },
  9: { title: 'boss', icon: 'i-crown', kind: 'TITLE', name: 'BOSS SLAYER' },
  10: { theme: 'gold', icon: 'i-palette', kind: 'THEME', name: 'GOLD RUSH' },
  11: { title: 'unstoppable', icon: 'i-award', kind: 'TITLE', name: 'UNSTOPPABLE' },
  12: { theme: 'toxic', title: 'mythic', icon: 'i-crown', kind: 'TITLE + THEME', name: 'MYTHIC' },
};

const DAILY_QUESTS = [
  { id: 'add3', name: 'Warm-up', desc: 'Add 3 quests to the board', target: 3, xp: 20, icon: 'i-plus', counter: 'created' },
  { id: 'complete3', name: 'Triple Threat', desc: 'Clear 3 quests', target: 3, xp: 45, icon: 'i-check', counter: 'completed' },
  { id: 'boss', name: 'Boss Slayer', desc: 'Clear a Boss Quest', target: 1, xp: 40, icon: 'i-crown', counter: 'boss' },
];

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

function formatNumber(num) {
  return Number(num || 0).toLocaleString('en-US');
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
      themeId: 'volt',
      titleId: 'rookie',
    },
  };
}

function sanitizeState(raw) {
  const base = makeDefaultState(Number.isInteger(raw?.seasonNumber) && raw.seasonNumber > 0 ? raw.seasonNumber : 1);
  if (!raw || typeof raw !== 'object') return base;

  base.seasonStart = isDateKey(raw.seasonStart) ? raw.seasonStart : base.seasonStart;
  base.totalXp = Math.max(0, Math.min(1000000, Number.isFinite(Number(raw.totalXp)) ? Math.floor(Number(raw.totalXp)) : 0));

  const seenIds = new Set();
  const rawTasks = Array.isArray(raw.tasks) ? raw.tasks : [];
  base.tasks = rawTasks
    .filter((task) => task && typeof task === 'object' && typeof task.title === 'string' && task.title.trim())
    .slice(0, 500)
    .map((task) => {
      let id = typeof task.id === 'string' && task.id ? task.id : uid();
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
      return {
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
      };
    });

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
  const themeUnlocked = THEMES.some((theme) => theme.id === settings.themeId && theme.tier <= tier);
  const titleUnlocked = TITLES.some((title) => title.id === settings.titleId && title.tier <= tier);
  base.settings.themeId = themeUnlocked ? settings.themeId : 'volt';
  base.settings.titleId = titleUnlocked ? settings.titleId : 'rookie';

  return base;
}
