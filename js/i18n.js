/* ==========================================================================
   GRIND SEASON — i18n (English + Persian) and RTL handling
   ========================================================================== */

'use strict';

const LANG_KEY = 'grind-season:lang';
const SUPPORTED_LANGS = ['en', 'fa'];
const RTL_LANGS = ['fa'];

/* Week strips: Monday-first for English, Saturday-first for Persian. */
const WEEK_START = { en: 1, fa: 6 };
const WEEK_LABELS = {
  en: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
  fa: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'],
};
const WEEK_FULL = {
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  fa: ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'],
};

const I18N = {
  en: {
    'meta.title': 'Grind Season — No Zero Days',
    'meta.description': 'Grind Season — a todo list with battle-pass energy. Capture quests fast, clear them, earn XP, keep your streak alive, and climb the season tiers.',

    'lang.label': 'Language',
    'lang.switchToFa': 'Switch language to Persian',
    'lang.switchToEn': 'Switch language to English',
    'lang.enShort': 'EN',
    'lang.faShort': 'فارسی',
    'lang.changed': 'Language switched to English.',

    'brand.aria': 'Grind Season — jump to quick capture',
    'topbar.statusAria': 'Season status',
    'topbar.season': 'SEASON',
    'topbar.live': 'LIVE',
    'sound.toggle': 'Toggle sound effects',
    'sound.on': 'SFX ON',
    'sound.off': 'SFX OFF',
    'sound.mute': 'Mute sound effects',
    'sound.unmute': 'Unmute sound effects',
    'sound.enabledAnnounce': 'Sound effects on.',
    'sound.disabledAnnounce': 'Sound effects off.',
    'menu.button': 'MENU',
    'menu.openAria': 'Open field manual and settings',
    'menu.titleAttr': 'Field manual & settings',
    'account.buttonAria': 'Account: {name} — switch account or log out',
    'account.buttonTitle': 'Account & switching',

    'intro.eyebrow': "TODAY'S GRIND",
    'intro.titleHtml': `TODAY'S <span class="h1-accent">GRIND</span><span class="h1-dot">.</span>`,
    'intro.subHtml': `Dump it out of your head. Clear it. Level up. <span class="no-zero">No zero days.</span>`,

    'capture.label': 'QUICK CAPTURE',
    'capture.kbdHintHtml': `<kbd>/</kbd> TO FOCUS <span class="kbd-dot">·</span> <kbd>ENTER</kbd> TO ADD`,
    'capture.placeholder': "What's the move? Type it and hit Enter…",
    'capture.placeholderMobile': "What's the move?",
    'capture.inputAria': 'New quest',
    'capture.add': 'ADD QUEST',
    'capture.addAria': 'Add quest',
    'capture.hintsLabel': 'POWER TAGS',
    'capture.tokenBossHtml': '<b>!1</b> Boss <em>+50</em>',
    'capture.tokenBossTitle': 'Boss Quest — worth 50 XP',
    'capture.tokenMainHtml': '<b>!2</b> Main <em>+30</em>',
    'capture.tokenMainTitle': 'Main Quest — worth 30 XP',
    'capture.tokenSideHtml': '<b>!3</b> Side <em>+15</em>',
    'capture.tokenSideTitle': 'Side Quest — worth 15 XP',
    'capture.tokenTagHtml': '<b>#</b> tag',
    'capture.tokenTagTitle': 'Add a tag',
    'capture.hintHtml': `Press <kbd>/</kbd> anytime to capture`,
    'capture.previewKicker': 'NEW QUEST',
    'capture.previewUntitled': 'Name your quest…',

    'priority.high.label': 'Boss Quest',
    'priority.high.short': 'Boss',
    'priority.medium.label': 'Main Quest',
    'priority.medium.short': 'Main',
    'priority.low.label': 'Side Quest',
    'priority.low.short': 'Side',

    'log.title': 'QUEST LOG',
    'log.filtersAria': 'Filter quests',
    'log.filter.open': 'OPEN',
    'log.filter.done': 'DONE',
    'log.filter.all': 'ALL',
    'log.clear': 'CLEAR DONE',
    'log.clearAria': 'Clear completed quests',
    'log.clearTitle': 'Remove completed quests from the log',
    'log.clearAriaCount.one': 'Clear {count} completed quest',
    'log.clearAriaCount.other': 'Clear {count} completed quests',
    'log.count.open': '{count} OPEN',
    'log.count.done': '{count} CLEARED',
    'log.count.all': '{count} TOTAL',

    'side.aria': 'Player progress',
    'player.label': 'PLAYER CARD',
    'player.loadout': 'LOADOUT',
    'player.queue': 'SOLO QUEUE',
    'player.tier': 'TIER',
    'player.maxTier': 'MAX TIER',
    'player.tierAriaMax': 'Tier {tier} of {max}. Max tier reached.',
    'player.tierAria': 'Tier {tier} of {max}. {percent} percent to tier {next}.',
    'player.xpNext': '{remaining} XP TO TIER {next}',
    'player.maxReached': 'MAX TIER REACHED',
    'player.xpBarAria': 'Progress to next tier',
    'player.xpBarText': '{now} of {goal} XP to tier {next}',
    'player.xpBarTextMax': 'Max tier reached',
    'player.streak': 'STREAK',
    'player.best': 'BEST',
    'player.cleared': 'CLEARED',
    'player.days': 'DAYS',
    'player.allTime': 'ALL-TIME',
    'player.week': 'THIS WEEK',
    'player.weekSummary.one': '{count} CLEAR',
    'player.weekSummary.other': '{count} CLEARS',
    'player.streakTitleActive': 'Streak locked in for today. Keep showing up.',
    'player.streakTitleRisk': 'Clear one quest today to keep your streak alive.',
    'player.streakTitleCold': 'Clear a quest to start a streak.',
    'week.dayAria.one': '{day}: {count} clear',
    'week.dayAria.other': '{day}: {count} clears',
    'week.dayAriaToday.one': '{day} (today): {count} clear',
    'week.dayAriaToday.other': '{day} (today): {count} clears',

    'daily.label': 'DAILY QUESTS',
    'daily.resetsIn': 'RESETS IN',
    'daily.note': 'Auto-claimed the second you complete them. Fresh set at midnight.',
    'daily.add3.name': 'Warm-up',
    'daily.add3.desc': 'Add 3 quests to the board',
    'daily.complete3.name': 'Triple Threat',
    'daily.complete3.desc': 'Clear 3 quests',
    'daily.boss.name': 'Boss Slayer',
    'daily.boss.desc': 'Clear a Boss Quest',
    'daily.progressAria': '{name} progress',
    'daily.claimed': 'CLAIMED',
    'daily.clearedToast': 'Daily quest cleared: <strong>{name}</strong> · +{xp} XP',

    'pass.label': 'SEASON PASS',
    'pass.titleHtml': `30 DAYS. 12 TIERS. <span>NO ZERO DAYS.</span>`,
    'pass.xpLabel': 'SEASON XP',
    'pass.daysLeft.one': '{count} DAY LEFT',
    'pass.daysLeft.other': '{count} DAYS LEFT',
    'pass.finalDay': 'FINAL DAY',
    'pass.trackAria': 'Season pass tiers',
    'pass.tier': 'TIER {tier}',
    'pass.status.equipped': 'EQUIPPED',
    'pass.status.starter': 'STARTER',
    'pass.status.unlocked': 'UNLOCKED',
    'pass.aria.locked': 'Locked. Unlocks at {xp} XP.',
    'pass.aria.equipped': 'Unlocked and equipped.',
    'pass.aria.unlocked': 'Unlocked.',
    'pass.aria.label': 'Tier {tier}: {name}, {kind}. {status}',
    'kind.starter': 'STARTER',
    'kind.theme': 'THEME',
    'kind.title': 'TITLE',
    'kind.both': 'TITLE + THEME',

    'footer.midHtml': `<span class="footer-dot"></span> SAVED TO YOUR ACCOUNT <span class="footer-dot"></span> SYNCED ACROSS DEVICES`,
    'footer.tipHtml': `<kbd>/</kbd> CAPTURE <span class="footer-sep">·</span> <kbd>ESC</kbd> CLOSE`,

    'tierUp.kicker': '// TIER UP · SEASON {season}',
    'tierUp.sub.both': 'New title and theme unlocked and equipped: {title} title + {theme} theme.',
    'tierUp.sub.title': 'New title unlocked and equipped. Swap it anytime in your Loadout.',
    'tierUp.sub.theme': 'New theme unlocked and equipped. Swap it anytime in your Loadout.',
    'tierUp.rewardTitle': 'TITLE · {name}',
    'tierUp.rewardTheme': 'THEME · {name}',
    'tierUp.close': 'KEEP GRINDING',

    'locker.label': 'LOADOUT',
    'locker.title': 'FLEX YOUR GRIND.',
    'locker.sub': "Titles unlock as you climb the Season Pass. Themes are free — switch them anytime from the top bar.",
    'locker.closeAria': 'Close loadout',
    'locker.titles': 'TITLES',
    'locker.themes': 'THEMES',
    'locker.unlockedCount': '{unlocked} / {total} UNLOCKED',
    'locker.meta.locked': 'LOCKED · TIER {tier}',
    'locker.meta.equipped': 'EQUIPPED',
    'locker.meta.starter': 'STARTER',
    'locker.meta.tier': 'TIER {tier}',
    'locker.note': 'Every 150 XP climbs one tier.',
    'locker.done': 'LOCKED IN',
    'locker.titleLockedAria': '{name} — locked until tier {tier}',
    'locker.themeLockedAria': '{name} theme — locked until tier {tier}',
    'toast.titleEquipped': 'Title equipped: {name}.',
    'toast.themeEquipped': 'Theme equipped: {name}.',

    'title.rookie': 'Rookie',
    'title.grinder': 'Grinder',
    'title.warmup': 'Warm-Up Warrior',
    'title.machine': 'Machine',
    'title.streak': 'Streak Builder',
    'title.relentless': 'Relentless',
    'title.focus': 'Deep Focus',
    'title.iron': 'Iron Will',
    'title.boss': 'Boss Slayer',
    'title.apex': 'Apex',
    'title.unstoppable': 'Unstoppable',
    'title.mythic': 'Mythic',

    'manual.label': 'FIELD MANUAL',
    'manual.title': 'HOW TO GRIND.',
    'manual.closeAria': 'Close field manual',
    'manual.sub': 'A todo list with battle-pass energy. Capture fast, clear quests, stack XP, keep the streak alive.',
    'howto.1.title': 'QUICK CAPTURE',
    'howto.1.bodyHtml': `Type it, hit <kbd>Enter</kbd>, keep moving. The box stays focused so you can dump a whole brain-dump in seconds. Press <kbd>/</kbd> anywhere to jump back to it.`,
    'howto.1.tokensHtml': `<code>!1</code> Boss <code>!2</code> Main <code>!3</code> Side <code>#tag</code> to tag.`,
    'howto.2.title': 'STACK XP',
    'howto.2.bodyHtml': `Clearing a quest pays out: Boss <strong>+50</strong>, Main <strong>+30</strong>, Side <strong>+15</strong>. Daily quests auto-claim bonus XP on top. Every clear counts once.`,
    'howto.3.title': 'KEEP THE STREAK',
    'howto.3.bodyHtml': `Clear at least one quest each day to keep the flame alive. Miss a full day and the streak resets — but your best streak is saved forever.`,
    'howto.4.title': 'CLIMB THE PASS',
    'howto.4.bodyHtml': `Each tier takes <strong>150 XP</strong>. Hit a tier, unlock a new title, and it's equipped automatically. Swap titles in your Loadout and switch themes from the top bar.`,
    'settings.sound.title': 'Sound effects',
    'settings.sound.desc': 'Subtle blips for captures, clears and tier-ups.',
    'settings.language.title': 'Language',
    'settings.language.desc': 'Switch the whole interface between English and Persian.',
    'settings.language.aria': 'Interface language',
    'settings.reset.title': 'Start a new season',
    'settings.reset.desc': 'Wipes quests, XP, streak and unlocked loot on this account. No respawn.',
    'settings.reset.btn': 'RESET SEASON',
    'manual.footNote': 'Your quests, XP, streak and loadout sync to your private account through Firebase. Sign in with the same email on any device to pick up where you left off.',

    'confirm.label': 'POINT OF NO RETURN',
    'confirm.title': 'START A NEW SEASON?',
    'confirm.body': 'This wipes all quests, XP, your streak, daily progress and unlocked loot, then bumps you to a fresh season. There is no respawn.',
    'confirm.cancel': 'KEEP GRINDING',
    'confirm.wipe': 'WIPE & RESTART',

    'task.editLabel': 'EDIT QUEST · {priority}',
    'task.priorityAria': 'Quest priority',
    'task.tagsAria': 'Tags, up to {max}',
    'task.tagsPlaceholder': '#tag #tag',
    'task.cancel': 'Cancel',
    'task.save': 'Save',
    'task.clearedToday': 'CLEARED TODAY',
    'task.clearedOn': 'CLEARED {date}',
    'task.carried': 'CARRIED',
    'task.carriedTitle': 'Captured {date} — still in your queue',
    'task.markDone': 'Mark as complete: {title}',
    'task.markUndone': 'Mark as not complete: {title}',
    'task.toggleTitleDone': 'Reopen quest',
    'task.toggleTitleOpen': 'Clear quest',
    'task.xpBanked': 'XP already banked',
    'task.xpPrompt': 'Clear this quest to earn {xp} XP',
    'task.editAria': 'Edit quest: {title}',
    'task.editTitle': 'Edit quest',
    'task.deleteAria': 'Delete quest: {title}',
    'task.deleteTitle': 'Delete quest',

    'empty.done.title': 'NO WINS LOGGED YET.',
    'empty.done.body': 'Check off a quest and it lands here. Your future self says thanks.',
    'empty.done.btn': 'BACK TO OPEN QUESTS',
    'empty.open.title': 'ALL CLEAR. GG.',
    'empty.open.body': 'No open quests. The board is yours — add the next thing on your mind, or peek at your wins.',
    'empty.open.btn': 'ADD A QUEST',
    'empty.first.title': 'EMPTY LOBBY.',
    'empty.first.bodyHtml': `Your first quest is one line away. Type it in the box above and hit <kbd>Enter</kbd>. Try <strong>Finish the landing page #work !1</strong>.`,
    'empty.first.btn': 'CAPTURE A QUEST',

    'add.errEmptyTitle': "Give your quest a name — tags alone won't cut it.",
    'add.errEmpty': 'Type a quest first, then hit Enter.',
    'add.errFailed': 'Could not add that quest. Try once more.',
    'add.announce': 'Quest added: {title}. {xp} XP up for grabs.',
    'quest.suffix': ' Daily quest cleared: {names}.',
    'toggle.announce': 'Quest cleared: {title}.',
    'toggle.xp': ' +{xp} XP.',
    'toggle.again': 'Quest cleared again: {title}.',
    'reopen.announce': 'Quest reopened: {title}. XP stays banked.',
    'edit.cancelled': 'Edit cancelled.',
    'edit.invalid': 'A quest needs a name. Add a title before saving.',
    'edit.updated': 'Quest updated: {title}.',
    'delete.announce': 'Quest deleted: {title}. Undo is available in the notification.',
    'delete.toast': 'Quest deleted: <strong>{title}</strong>',
    'delete.restored': 'Quest restored: {title}.',
    'clear.announce.one': '{count} finished quest cleared from the log. Undo is available in the notification.',
    'clear.announce.other': '{count} finished quests cleared from the log. Undo is available in the notification.',
    'clear.toast.one': '{count} finished quest cleared from the log.',
    'clear.toast.other': '{count} finished quests cleared from the log.',
    'clear.restored': 'Finished quests restored to the log.',
    'filter.announce.open': 'Showing open quests.',
    'filter.announce.done': 'Showing completed quests.',
    'filter.announce.all': 'Showing all quests.',
    'undo': 'UNDO',
    'reset.toast': 'Season {season} is live. Fresh slate, same grind.',
    'reset.announce': 'Season {season} started. All progress reset.',
    'reset.toastPass': 'Season {season} is live. Fresh pass, same grind.',
    'reset.announceRolled': 'Season {season} has started. Daily quests refreshed.',
    'newday.toast': 'New day. Fresh daily quests are in.',
    'newday.announce': 'New day. Daily quests have been refreshed.',
    'storage.blocked': "Local saving is blocked in this browser, so progress won't survive a refresh.",
    'toast.welcome': 'Welcome, {name}! Your board is ready.',
    'toast.welcomeBack': 'Welcome back, {name}.',
    'toast.loggedOut': 'Signed out. Your progress stays saved to your account.',
    'toast.signOutFailed': "Couldn't sign out. Check your connection and try again.",

    'auth.cardAria': 'Email sign-in',
    'auth.hero.eyebrow': 'YOUR ACCOUNT',
    'auth.hero.titleHtml': `YOUR ACCOUNT.<br>YOUR <span class="h1-accent">GRIND</span><span class="h1-dot">.</span>`,
    'auth.hero.sub': 'Sign in with your email. We send a one-time link — no password — and your quests, XP, streak and rewards sync to your private cloud board.',
    'auth.hero.point1': 'Email-link sign-in: no password, no phone number, no codes to type.',
    'auth.hero.point2': 'Every account has its own private board — only you can read or write it.',
    'auth.hero.point3': 'Your progress follows you across devices when you open the link.',
    'auth.hero.note': 'Secured by Firebase Authentication and Cloud Firestore. Your board is stored in your account, not in this browser.',
    'auth.email.kicker': 'EMAIL SIGN-IN',
    'auth.email.title': 'Sign in to your grind',
    'auth.email.sub': "Enter your email and we'll send you a one-time sign-in link. No password, no phone number.",
    'auth.email.hint': 'New here or returning? Same door — the link signs you in and creates your account if needed.',
    'auth.email.submit': 'EMAIL ME A SIGN-IN LINK',
    'auth.email.busy': 'SENDING LINK…',
    'auth.field.email': 'Email',
    'auth.field.emailPlaceholder': 'you@example.com',
    'auth.sent.title': 'Check your inbox',
    'auth.sent.body': 'We sent a one-time sign-in link to {email}. Open it on this device or another one to finish signing in.',
    'auth.sent.tip1': "The link works once and expires after a while. Check spam if you don't see it.",
    'auth.sent.tip2': "Opened it on another device or browser? We'll ask you to confirm the email there.",
    'auth.sent.change': 'USE A DIFFERENT EMAIL',
    'auth.sent.resend': 'RESEND LINK',
    'auth.sent.resendIn': 'RESEND IN {seconds}S',
    'auth.sent.sending': 'SENDING…',
    'auth.sent.resent': 'New link sent. Only the newest link works.',
    'auth.confirm.title': 'Confirm your email',
    'auth.confirm.sub': 'This sign-in link was opened on a different device or browser. Enter the email address that received the link to finish signing in.',
    'auth.confirm.hint': 'Use the exact address the link was sent to.',
    'auth.confirm.submit': 'FINISH SIGN-IN',
    'auth.confirm.busy': 'SIGNING IN…',
    'auth.confirm.cancel': 'CANCEL SIGN-IN',
    'auth.footer': 'Your board is private to your account and syncs across devices. We never ask for a password.',
    'auth.loading.session.title': 'Checking your session…',
    'auth.loading.session.text': 'One moment.',
    'auth.loading.link.title': 'Signing you in…',
    'auth.loading.link.text': 'Verifying your one-time sign-in link.',
    'auth.loading.board.title': 'Loading your board…',
    'auth.loading.board.text': 'Syncing your quests, XP and streak from the cloud.',
    'auth.error.email': 'Enter a valid email address (like you@example.com).',
    'auth.error.linkEmail': "That email doesn't match this link. Use the exact address that received it.",
    'auth.error.sendFailed': "Couldn't send the link right now. Check your connection and try again.",
    'auth.error.rateLimitedPlain': 'Too many requests. Wait a minute and try again.',
    'auth.error.generic.title': 'Something went wrong',
    'auth.error.generic.body': 'Check your connection and try again.',
    'auth.error.linkInvalid.title': 'This link is invalid or expired',
    'auth.error.linkInvalid.body': 'Sign-in links work once and expire. Request a fresh link and use the newest email.',
    'auth.error.linkEmail.title': "That email doesn't match this link",
    'auth.error.linkEmail.body': 'Enter the exact email address that received the sign-in link, or request a new link.',
    'auth.error.disabled.title': 'This account is disabled',
    'auth.error.disabled.body': 'Contact the project owner if you think this is a mistake.',
    'auth.error.rateLimited.title': 'Slow down for a minute',
    'auth.error.rateLimited.body': 'Too many requests. Wait a little, then try again.',
    'auth.error.network.title': 'Network problem',
    'auth.error.network.body': "Couldn't reach Firebase. Check your connection and try again.",
    'auth.error.continueUri.title': "This address isn't authorized",
    'auth.error.continueUri.body': 'Add the domain under Authentication → Settings → Authorized domains, and allow this action URL in Email templates.',
    'auth.error.notEnabled.title': 'Email-link sign-in is turned off',
    'auth.error.notEnabled.body': 'In Firebase Console → Authentication → Sign-in method, enable Email/Password and then Email link (passwordless sign-in).',
    'auth.error.configMissing.title': "Firebase isn't configured yet",
    'auth.error.configMissing.body': 'Paste your Firebase web config into js/firebase-config.js (see README.md), then reload this page.',
    'auth.error.fileProtocol.title': 'Open the site over http(s)',
    'auth.error.fileProtocol.body': "Email-link sign-in can't run from a file:// page. Serve this folder over http(s) or use the GitHub Pages URL.",
    'auth.error.sdkLoad.title': "Couldn't load Firebase",
    'auth.error.sdkLoad.body': 'The Firebase SDK failed to load from the CDN. Check your connection, then try again.',
    'auth.error.configInvalid.title': 'Firebase rejected this project config',
    'auth.error.configInvalid.body': 'Double-check the values in js/firebase-config.js against Project settings → Your apps.',
    'auth.error.missing.title': 'Request a new sign-in link',
    'auth.error.missing.body': 'This link has no pending sign-in. Enter your email to get a fresh one.',
    'auth.error.signOut.title': "Couldn't sign out",
    'auth.error.signOut.body': 'Check your connection and try again.',
    'auth.error.retry': 'TRY AGAIN',
    'auth.error.back': 'BACK TO SIGN-IN',

    'board.error.title': "Couldn't load your board",
    'board.error.permission': 'Firestore refused access to this board. Publish the owner-only rules from firestore.rules, then try again.',
    'board.error.auth': 'Your session expired. Sign out and sign in again.',
    'board.error.network': "Couldn't reach Firestore. Check your connection and try again.",
    'board.error.generic': "Firestore didn't answer. Try again in a moment.",

    'sync.retry': 'RETRY',
    'sync.error.heading': 'Not synced:',
    'sync.error.permission': "you don't have access to this board. If you just updated the rules, publish them again.",
    'sync.error.auth': 'your session expired. Sign out and sign in again.',
    'sync.error.network': "couldn't reach the cloud. Changes are kept here until the retry succeeds.",
    'sync.error.unavailable': 'the cloud database is unavailable right now. Try again in a moment.',
    'sync.error.quota': 'the daily cloud write limit was reached. Try again tomorrow.',
    'sync.error.generic': "couldn't save your latest change. Try again.",

    'legacy.label': 'LOCAL BOARD FOUND',
    'legacy.title': 'BRING YOUR OLD GRIND?',
    'legacy.closeAria': 'Close import offer',
    'legacy.sub': "This device still has a board from the local-only version of Grind Season. It isn't uploaded automatically — import it into this signed-in account if it's yours.",
    'legacy.note': 'Imports quests, XP, streak, dailies and loadout. Your cloud board stays untouched until you confirm.',
    'legacy.skip': 'NOT NOW',
    'legacy.import': 'IMPORT TO THIS ACCOUNT',
    'legacy.importing': 'IMPORTING…',
    'legacy.summary.one': '{count} quest · {xp} XP',
    'legacy.summary.other': '{count} quests · {xp} XP',
    'legacy.toast.one': 'Imported {count} quest and {xp} XP into this account.',
    'legacy.toast.other': 'Imported {count} quests and {xp} XP into this account.',

    'account.buttonAria': 'Account: {name} — details or sign out',
    'account.buttonTitle': 'Account & sync',
    'account.signOut': 'SIGN OUT',

    'accountModal.label': 'ACCOUNT',
    'accountModal.title': 'YOUR ACCOUNT.',
    'accountModal.closeAria': 'Close account',
    'accountModal.since': 'Member since {date}',
    'accountModal.note': "You're signed in with a one-time email link. Your quests, XP, streak and loadout sync to this account through Firebase, so the same email brings them back on any device.",
    'accountModal.emailLabel': 'Email',
    'accountModal.logout': 'SIGN OUT',
    'accountModal.done': 'DONE',

    'theme.label': 'THEME',
    'theme.switchAria': 'Change theme — current: {name}',
    'theme.menuAria': 'Choose a theme',
    'theme.menuHint': 'FREE · SWITCH ANYTIME',
    'theme.grind': 'Grind',
    'theme.grind.desc': 'NOIR / DEFAULT',
    'theme.bone': 'Bone',
    'theme.bone.desc': 'PAPER / INK',
    'theme.ember': 'Ember',
    'theme.ember.desc': 'CRIMSON / HEAT',
    'theme.frost': 'Frost',
    'theme.frost.desc': 'COBALT / COLD',

  },

  fa: {
    'meta.title': 'گرایند سیزن — روز صفر نداریم',
    'meta.description': 'گرایند سیزن — یه لیست کارها با انرژی پاس نبرد. سریع مأموریت ثبت کن، انجامشون بده، XP بگیر، استریک رو زنده نگه دار و از تیرهای فصل بالا برو.',

    'lang.label': 'زبان',
    'lang.switchToFa': 'تغییر زبان به فارسی',
    'lang.switchToEn': 'تغییر زبان به انگلیسی',
    'lang.enShort': 'EN',
    'lang.faShort': 'فارسی',
    'lang.changed': 'زبان به فارسی تغییر کرد.',

    'brand.aria': 'گرایند سیزن — پرش به ثبت سریع',
    'topbar.statusAria': 'وضعیت فصل',
    'topbar.season': 'فصل',
    'topbar.live': 'فعال',
    'sound.toggle': 'روشن و خاموش کردن افکت‌های صوتی',
    'sound.on': 'صدا روشن',
    'sound.off': 'صدا خاموش',
    'sound.mute': 'بی‌صدا کردن افکت‌های صوتی',
    'sound.unmute': 'روشن کردن افکت‌های صوتی',
    'sound.enabledAnnounce': 'افکت‌های صوتی روشن شد.',
    'sound.disabledAnnounce': 'افکت‌های صوتی خاموش شد.',
    'menu.button': 'منو',
    'menu.openAria': 'باز کردن راهنمای میدان و تنظیمات',
    'menu.titleAttr': 'راهنمای میدان و تنظیمات',
    'account.buttonAria': 'اکانت: {name} — تعویض اکانت یا خروج',
    'account.buttonTitle': 'اکانت و تعویض',

    'intro.eyebrow': 'گرایند امروز',
    'intro.titleHtml': `گرایندِ <span class="h1-accent">امروز</span><span class="h1-dot">.</span>`,
    'intro.subHtml': `از ذهنت بریز بیرون. انجامش بده. لول آپ کن. <span class="no-zero">روز صفر نداریم.</span>`,

    'capture.label': 'ثبت سریع',
    'capture.kbdHintHtml': `<kbd>/</kbd> برای فوکوس <span class="kbd-dot">·</span> <kbd>Enter</kbd> برای افزودن`,
    'capture.placeholder': 'برنامه چیه؟ بنویسش و Enter بزن…',
    'capture.placeholderMobile': 'برنامه چیه؟',
    'capture.inputAria': 'مأموریت جدید',
    'capture.add': 'افزودن مأموریت',
    'capture.addAria': 'افزودن مأموریت',
    'capture.hintsLabel': 'تگ‌های قدرت',
    'capture.tokenBossHtml': '<b>!1</b> باس <em>+۵۰</em>',
    'capture.tokenBossTitle': 'مأموریت باس — ۵۰ XP',
    'capture.tokenMainHtml': '<b>!2</b> اصلی <em>+۳۰</em>',
    'capture.tokenMainTitle': 'مأموریت اصلی — ۳۰ XP',
    'capture.tokenSideHtml': '<b>!3</b> فرعی <em>+۱۵</em>',
    'capture.tokenSideTitle': 'مأموریت فرعی — ۱۵ XP',
    'capture.tokenTagHtml': '<b>#</b> تگ',
    'capture.tokenTagTitle': 'افزودن تگ',
    'capture.hintHtml': `هر وقت خواستی <kbd>/</kbd> بزن و ثبت کن`,
    'capture.previewKicker': 'مأموریت جدید',
    'capture.previewUntitled': 'اسم مأموریتت رو بنویس…',

    'priority.high.label': 'مأموریت باس',
    'priority.high.short': 'باس',
    'priority.medium.label': 'مأموریت اصلی',
    'priority.medium.short': 'اصلی',
    'priority.low.label': 'مأموریت فرعی',
    'priority.low.short': 'فرعی',

    'log.title': 'مأموریت‌ها',
    'log.filtersAria': 'فیلتر مأموریت‌ها',
    'log.filter.open': 'باز',
    'log.filter.done': 'انجام‌شده',
    'log.filter.all': 'همه',
    'log.clear': 'پاک‌کردن انجام‌شده‌ها',
    'log.clearAria': 'پاک کردن مأموریت‌های انجام‌شده',
    'log.clearTitle': 'حذف مأموریت‌های انجام‌شده از لیست',
    'log.clearAriaCount.one': 'پاک کردن {count} مأموریت انجام‌شده',
    'log.clearAriaCount.other': 'پاک کردن {count} مأموریت انجام‌شده',
    'log.count.open': '{count} باز',
    'log.count.done': '{count} انجام‌شده',
    'log.count.all': '{count} کل',

    'side.aria': 'پیشرفت بازیکن',
    'player.label': 'کارت بازیکن',
    'player.loadout': 'تجهیزات',
    'player.queue': 'صف تک‌نفره',
    'player.tier': 'تیر',
    'player.maxTier': 'حداکثر تیر',
    'player.tierAriaMax': 'تیر {tier} از {max}. به حداکثر تیر رسیدی.',
    'player.tierAria': 'تیر {tier} از {max}. {percent} درصد تا تیر {next}.',
    'player.xpNext': '{remaining} XP تا تیر {next}',
    'player.maxReached': 'به حداکثر تیر رسیدی',
    'player.xpBarAria': 'پیشرفت تا تیر بعد',
    'player.xpBarText': '{now} از {goal} XP تا تیر {next}',
    'player.xpBarTextMax': 'به حداکثر تیر رسیدی',
    'player.streak': 'استریک',
    'player.best': 'رکورد',
    'player.cleared': 'انجام‌شده',
    'player.days': 'روز',
    'player.allTime': 'کل',
    'player.week': 'این هفته',
    'player.weekSummary.one': '{count} انجام‌شده',
    'player.weekSummary.other': '{count} انجام‌شده',
    'player.streakTitleActive': 'استریک امروز ثبت شد. ادامه بده.',
    'player.streakTitleRisk': 'امروز یه مأموریت انجام بده تا استریکت زنده بمونه.',
    'player.streakTitleCold': 'یه مأموریت انجام بده تا استریک شروع بشه.',
    'week.dayAria.one': '{day}: {count} انجام‌شده',
    'week.dayAria.other': '{day}: {count} انجام‌شده',
    'week.dayAriaToday.one': '{day} (امروز): {count} انجام‌شده',
    'week.dayAriaToday.other': '{day} (امروز): {count} انجام‌شده',

    'daily.label': 'مأموریت‌های روزانه',
    'daily.resetsIn': 'ریست تا',
    'daily.note': 'به محض کامل‌کردن، خودکار دریافت می‌شن. هر شب نیمه‌شب یه ست جدید.',
    'daily.add3.name': 'گرم‌کردن',
    'daily.add3.desc': '۳ مأموریت به برد اضافه کن',
    'daily.complete3.name': 'سه‌تایی',
    'daily.complete3.desc': '۳ مأموریت انجام بده',
    'daily.boss.name': 'باس‌کش',
    'daily.boss.desc': 'یه مأموریت باس انجام بده',
    'daily.progressAria': 'پیشرفت {name}',
    'daily.claimed': 'دریافت شد',
    'daily.clearedToast': 'مأموریت روزانه کامل شد: <strong>{name}</strong> · +{xp} XP',

    'pass.label': 'پاس فصل',
    'pass.titleHtml': `۳۰ روز. ۱۲ تیر. <span>روز صفر نداریم.</span>`,
    'pass.xpLabel': 'XP فصل',
    'pass.daysLeft.one': '{count} روز مانده',
    'pass.daysLeft.other': '{count} روز مانده',
    'pass.finalDay': 'آخرین روز',
    'pass.trackAria': 'تیرهای پاس فصل',
    'pass.tier': 'تیر {tier}',
    'pass.status.equipped': 'مجهز',
    'pass.status.starter': 'شروع',
    'pass.status.unlocked': 'باز شد',
    'pass.aria.locked': 'قفل. باز شدن در {xp} XP.',
    'pass.aria.equipped': 'باز و مجهز.',
    'pass.aria.unlocked': 'باز شد.',
    'pass.aria.label': 'تیر {tier}: {name}، {kind}. {status}',
    'kind.starter': 'شروع',
    'kind.theme': 'تم',
    'kind.title': 'عنوان',
    'kind.both': 'عنوان + تم',

    'footer.midHtml': `<span class="footer-dot"></span> ذخیره در اکانت شما <span class="footer-dot"></span> همگام روی همه دستگاه‌ها`,
    'footer.tipHtml': `<kbd>/</kbd> ثبت سریع <span class="footer-sep">·</span> <kbd>Esc</kbd> بستن`,

    'tierUp.kicker': '// تیر جدید · فصل {season}',
    'tierUp.sub.both': 'عنوان و تم جدید باز و مجهز شدن: عنوان {title} + تم {theme}.',
    'tierUp.sub.title': 'عنوان جدید باز و مجهز شد. هر وقت خواستی از بخش تجهیزات عوضش کن.',
    'tierUp.sub.theme': 'تم جدید باز و مجهز شد. هر وقت خواستی از بخش تجهیزات عوضش کن.',
    'tierUp.rewardTitle': 'عنوان · {name}',
    'tierUp.rewardTheme': 'تم · {name}',
    'tierUp.close': 'ادامه بده',

    'locker.label': 'تجهیزات',
    'locker.title': 'گرایندت رو به رخ بکش.',
    'locker.sub': 'عنوان‌ها با بالا رفتن توی پاس فصل باز می‌شن. تم‌ها رایگانن — هر وقت خواستی از نوار بالا عوضشون کن.',
    'locker.closeAria': 'بستن تجهیزات',
    'locker.titles': 'عنوان‌ها',
    'locker.themes': 'تم‌ها',
    'locker.unlockedCount': '{unlocked} از {total} باز شده',
    'locker.meta.locked': 'قفل · تیر {tier}',
    'locker.meta.equipped': 'مجهز',
    'locker.meta.starter': 'شروع',
    'locker.meta.tier': 'تیر {tier}',
    'locker.note': 'هر ۱۵۰ XP یه تیر بالاتر می‌ری.',
    'locker.done': 'قفل شد',
    'locker.titleLockedAria': '{name} — تا تیر {tier} قفله',
    'locker.themeLockedAria': 'تم {name} — تا تیر {tier} قفله',
    'toast.titleEquipped': 'عنوان مجهز شد: {name}.',
    'toast.themeEquipped': 'تم مجهز شد: {name}.',

    'title.rookie': 'تازه‌کار',
    'title.grinder': 'گرایندر',
    'title.warmup': 'جنگجوی گرم‌کردن',
    'title.machine': 'ماشین',
    'title.streak': 'استریک‌ساز',
    'title.relentless': 'بی‌وقفه',
    'title.focus': 'تمرکز عمیق',
    'title.iron': 'اراده آهنین',
    'title.boss': 'باس‌کش',
    'title.apex': 'اوج',
    'title.unstoppable': 'توقف‌ناپذیر',
    'title.mythic': 'اسطوره‌ای',

    'manual.label': 'راهنمای میدان',
    'manual.title': 'چطور گرایند کنیم.',
    'manual.closeAria': 'بستن راهنما',
    'manual.sub': 'یه لیست کارها با انرژی پاس نبرد. سریع ثبت کن، مأموریت‌ها رو انجام بده، XP جمع کن و استریک رو زنده نگه دار.',
    'howto.1.title': 'ثبت سریع',
    'howto.1.bodyHtml': `بنویس، <kbd>Enter</kbd> بزن، برو سراغ بعدی. باکس فوکوسش رو نگه می‌داره تا توی چند ثانیه هر چی توی ذهنته بریزی بیرون. هر جا <kbd>/</kbd> بزنی برمی‌گردی سراغش.`,
    'howto.1.tokensHtml': `<code>!1</code> باس <code>!2</code> اصلی <code>!3</code> فرعی · <code>#tag</code> برای تگ.`,
    'howto.2.title': 'جمع‌کردن XP',
    'howto.2.bodyHtml': `انجام دادن هر مأموریت XP می‌ده: باس <strong>+۵۰</strong>، اصلی <strong>+۳۰</strong>، فرعی <strong>+۱۵</strong>. مأموریت‌های روزانه هم خودکار XP جایزه می‌دن. هر مأموریت فقط یه بار امتیاز داره.`,
    'howto.3.title': 'استریک رو زنده نگه دار',
    'howto.3.bodyHtml': `هر روز حداقل یه مأموریت انجام بده تا شعله روشن بمونه. یه روز کامل رو از دست بدی استریک ریست می‌شه — ولی بهترین رکوردت همیشه ذخیره می‌مونه.`,
    'howto.4.title': 'بالا رفتن از پاس',
    'howto.4.bodyHtml': `هر تیر <strong>۱۵۰ XP</strong> می‌خواد. به هر تیر برسی، یه عنوان جدید باز می‌شه و خودکار مجهز می‌شه. عنوان‌ها رو توی تجهیزات عوض کن و تم رو از نوار بالا.`,
    'settings.sound.title': 'افکت‌های صوتی',
    'settings.sound.desc': 'صداهای کوتاه برای ثبت، انجام و تیر جدید.',
    'settings.language.title': 'زبان',
    'settings.language.desc': 'کل رابط کاربری رو بین انگلیسی و فارسی عوض کن.',
    'settings.language.aria': 'زبان رابط کاربری',
    'settings.reset.title': 'شروع فصل جدید',
    'settings.reset.desc': 'مأموریت‌ها، XP، استریک و جایزه‌های این اکانت رو پاک می‌کنه. برگشتی در کار نیست.',
    'settings.reset.btn': 'ریست فصل',
    'manual.footNote': 'مأموریت‌ها، XP، استریک و تجهیزاتت از طریق Firebase با اکانت خصوصی‌ت همگام می‌شن. با همون ایمیل روی هر دستگاهی وارد شو تا از همون‌جا ادامه بدی.',

    'confirm.label': 'نقطه بی‌بازگشت',
    'confirm.title': 'فصل جدید شروع بشه؟',
    'confirm.body': 'این کار همه مأموریت‌ها، XP، استریک، پیشرفت روزانه و جایزه‌های بازشده رو پاک می‌کنه و یه فصل تازه شروع می‌شه. برگشتی در کار نیست.',
    'confirm.cancel': 'ادامه بده',
    'confirm.wipe': 'پاک کن و از نو',

    'task.editLabel': 'ویرایش مأموریت · {priority}',
    'task.priorityAria': 'اولویت مأموریت',
    'task.tagsAria': 'تگ‌ها، حداکثر {max} تا',
    'task.tagsPlaceholder': '#tag #tag',
    'task.cancel': 'انصراف',
    'task.save': 'ذخیره',
    'task.clearedToday': 'امروز انجام شد',
    'task.clearedOn': 'انجام‌شده {date}',
    'task.carried': 'جامانده',
    'task.carriedTitle': 'ثبت‌شده در {date} — هنوز توی لیسته',
    'task.markDone': 'علامت زدن به‌عنوان انجام‌شده: {title}',
    'task.markUndone': 'برگرداندن به انجام‌نشده: {title}',
    'task.toggleTitleDone': 'بازگشایی مأموریت',
    'task.toggleTitleOpen': 'انجام مأموریت',
    'task.xpBanked': 'XP قبلاً حساب شده',
    'task.xpPrompt': 'این مأموریت رو انجام بده تا {xp} XP بگیری',
    'task.editAria': 'ویرایش مأموریت: {title}',
    'task.editTitle': 'ویرایش مأموریت',
    'task.deleteAria': 'حذف مأموریت: {title}',
    'task.deleteTitle': 'حذف مأموریت',

    'empty.done.title': 'هنوز هیچ بردی ثبت نشده.',
    'empty.done.body': 'یه مأموریت رو تیک بزن تا بیاد اینجا. خودِ آینده‌ت ازت تشکر می‌کنه.',
    'empty.done.btn': 'برگشت به مأموریت‌های باز',
    'empty.open.title': 'همه تموم. GG.',
    'empty.open.body': 'هیچ مأموریت بازی نمونده. برد مال توئه — مورد بعدی که توی ذهنته اضافه کن یا یه نگاه به بردهات بنداز.',
    'empty.open.btn': 'افزودن مأموریت',
    'empty.first.title': 'لابی خالیه.',
    'empty.first.bodyHtml': `اولین مأموریتت فقط یه خط فاصله داره. بالا توی باکس بنویسش و <kbd>Enter</kbd> بزن. مثلاً <strong>صفحه اصلی رو تموم کن #کار !1</strong>.`,
    'empty.first.btn': 'ثبت یه مأموریت',

    'add.errEmptyTitle': 'یه اسم برای مأموریتت بذار — فقط تگ کافی نیست.',
    'add.errEmpty': 'اول یه مأموریت بنویس، بعد Enter بزن.',
    'add.errFailed': 'اضافه کردن مأموریت نشد. یه بار دیگه امتحان کن.',
    'add.announce': 'مأموریت اضافه شد: {title}. {xp} XP در انتظارته.',
    'quest.suffix': ' مأموریت روزانه کامل شد: {names}.',
    'toggle.announce': 'مأموریت انجام شد: {title}.',
    'toggle.xp': ' +{xp} XP.',
    'toggle.again': 'مأموریت دوباره انجام شد: {title}.',
    'reopen.announce': 'مأموریت دوباره باز شد: {title}. XP همون‌جا می‌مونه.',
    'edit.cancelled': 'ویرایش لغو شد.',
    'edit.invalid': 'مأموریت باید اسم داشته باشه. قبل از ذخیره یه عنوان بنویس.',
    'edit.updated': 'مأموریت به‌روز شد: {title}.',
    'delete.announce': 'مأموریت حذف شد: {title}. می‌تونی از اعلان برش گردونی.',
    'delete.toast': 'مأموریت حذف شد: <strong>{title}</strong>',
    'delete.restored': 'مأموریت برگشت: {title}.',
    'clear.announce.one': '{count} مأموریت انجام‌شده از لیست پاک شد. می‌تونی از اعلان برش گردونی.',
    'clear.announce.other': '{count} مأموریت انجام‌شده از لیست پاک شد. می‌تونی از اعلان برش گردونی.',
    'clear.toast.one': '{count} مأموریت انجام‌شده از لیست پاک شد.',
    'clear.toast.other': '{count} مأموریت انجام‌شده از لیست پاک شد.',
    'clear.restored': 'مأموریت‌های انجام‌شده برگشتن به لیست.',
    'filter.announce.open': 'نمایش مأموریت‌های باز.',
    'filter.announce.done': 'نمایش مأموریت‌های انجام‌شده.',
    'filter.announce.all': 'نمایش همه مأموریت‌ها.',
    'undo': 'برگردون',
    'reset.toast': 'فصل {season} شروع شد. صفحه سفید، همون گرایند.',
    'reset.announce': 'فصل {season} شروع شد. همه پیشرفت ریست شد.',
    'reset.toastPass': 'فصل {season} شروع شد. پاس تازه، همون گرایند.',
    'reset.announceRolled': 'فصل {season} شروع شد. مأموریت‌های روزانه تازه شدن.',
    'newday.toast': 'روز جدید. مأموریت‌های روزانه تازه رسیدن.',
    'newday.announce': 'روز جدید. مأموریت‌های روزانه ریست شدن.',
    'storage.blocked': 'ذخیره‌سازی محلی توی این مرورگر مسدوده؛ پس پیشرفت بعد از رفرش از بین می‌ره.',
    'toast.welcome': 'خوش اومدی {name}! بردت آماده‌ست.',
    'toast.welcomeBack': 'خوش برگشتی {name}.',
    'toast.loggedOut': 'خارج شدی. پیشرفتت توی اکانتت محفوظ می‌مونه.',
    'toast.signOutFailed': 'خروج انجام نشد. اتصالت رو چک کن و دوباره امتحان کن.',

    'auth.cardAria': 'ورود با ایمیل',
    'auth.hero.eyebrow': 'اکانت شما',
    'auth.hero.titleHtml': `اکانتِ خودت.<br><span class="h1-accent">گرایندِ</span> خودت<span class="h1-dot">.</span>`,
    'auth.hero.sub': 'با ایمیلت وارد شو. یه لینک یک‌بارمصرف برات می‌فرستیم — بدون رمز عبور — و مأموریت‌ها، XP، استریک و جایزه‌هات روی برد ابری خصوصی خودت همگام می‌شن.',
    'auth.hero.point1': 'ورود با لینک ایمیل: بدون رمز عبور، بدون شماره موبایل، بدون کد زدن.',
    'auth.hero.point2': 'هر اکانت برد خصوصی خودش رو داره — فقط خودت می‌تونی بخونیش یا توش بنویسی.',
    'auth.hero.point3': 'وقتی لینک رو باز کنی، پیشرفتت روی همه دستگاه‌ها همراهته.',
    'auth.hero.note': 'با Firebase Authentication و Cloud Firestore امن شده. بردت توی اکانتت ذخیره می‌شه، نه توی این مرورگر.',
    'auth.email.kicker': 'ورود با ایمیل',
    'auth.email.title': 'وارد گرایندت شو',
    'auth.email.sub': 'ایمیلت رو وارد کن تا یه لینک ورود یک‌بارمصرف برات بفرستیم. بدون رمز عبور، بدون شماره موبایل.',
    'auth.email.hint': 'تازه اومدی یا قبلاً بودی؟ از همین در: لینک هم واردت می‌کنه و هم اگه لازم باشه اکانتت رو می‌سازه.',
    'auth.email.submit': 'برام لینک ورود بفرست',
    'auth.email.busy': 'در حال ارسال لینک…',
    'auth.field.email': 'ایمیل',
    'auth.field.emailPlaceholder': 'you@example.com',
    'auth.sent.title': 'ایمیلت رو چک کن',
    'auth.sent.body': 'یه لینک ورود یک‌بارمصرف به {email} فرستادیم. برای تکمیل ورود بازش کن — روی همین دستگاه یا یه دستگاه دیگه.',
    'auth.sent.tip1': 'لینک فقط یه بار کار می‌کنه و بعد از مدتی منقضی می‌شه. اگه ندیدیش، پوشه اسپم رو چک کن.',
    'auth.sent.tip2': 'اگه روی دستگاه یا مرورگر دیگه‌ای بازش کردی، ازت می‌خوایم ایمیل رو همون‌جا تأیید کنی.',
    'auth.sent.change': 'استفاده از یه ایمیل دیگه',
    'auth.sent.resend': 'ارسال دوباره لینک',
    'auth.sent.resendIn': 'ارسال دوباره تا {seconds} ثانیه',
    'auth.sent.sending': 'در حال ارسال…',
    'auth.sent.resent': 'لینک جدید فرستاده شد. فقط جدیدترین لینک کار می‌کنه.',
    'auth.confirm.title': 'ایمیلت رو تأیید کن',
    'auth.confirm.sub': 'این لینک ورود روی دستگاه یا مرورگر دیگه‌ای باز شده. برای تکمیل ورود، همون ایمیلی رو وارد کن که لینک بهش فرستاده شده بود.',
    'auth.confirm.hint': 'دقیقاً همون آدرسی رو بنویس که لینک بهش رسیده.',
    'auth.confirm.submit': 'تکمیل ورود',
    'auth.confirm.busy': 'در حال ورود…',
    'auth.confirm.cancel': 'لغو ورود',
    'auth.footer': 'بردت خصوصی و مخصوص اکانت خودته و روی دستگاه‌ها همگام می‌شه. ما هیچ‌وقت رمز عبور نمی‌خوایم.',
    'auth.loading.session.title': 'در حال بررسی نشست…',
    'auth.loading.session.text': 'یه لحظه صبر کن.',
    'auth.loading.link.title': 'در حال ورودت…',
    'auth.loading.link.text': 'داریم لینک ورود یک‌بارمصرفت رو بررسی می‌کنیم.',
    'auth.loading.board.title': 'در حال بارگذاری بردت…',
    'auth.loading.board.text': 'مأموریت‌ها، XP و استریکت از ابر همگام می‌شن.',
    'auth.error.email': 'یه ایمیل معتبر وارد کن (مثل you@example.com).',
    'auth.error.linkEmail': 'این ایمیل با این لینک جور نیست. دقیقاً همون آدرسی رو بنویس که لینک بهش رسیده بود.',
    'auth.error.sendFailed': 'الان نتونستیم لینک رو بفرستیم. اتصالت رو چک کن و دوباره امتحان کن.',
    'auth.error.rateLimitedPlain': 'درخواست‌ها زیاد شدن. یه دقیقه صبر کن و دوباره امتحان کن.',
    'auth.error.generic.title': 'یه چیزی خراب شد',
    'auth.error.generic.body': 'اتصالت رو چک کن و دوباره امتحان کن.',
    'auth.error.linkInvalid.title': 'این لینک نامعتبر یا منقضی شده',
    'auth.error.linkInvalid.body': 'لینک‌های ورود فقط یه بار کار می‌کنن و منقضی می‌شن. یه لینک تازه بگیر و از جدیدترین ایمیل استفاده کن.',
    'auth.error.linkEmail.title': 'این ایمیل با این لینک جور نیست',
    'auth.error.linkEmail.body': 'دقیقاً همون ایمیل آدرسی رو وارد کن که لینک ورود بهش رسیده بود، یا یه لینک تازه بگیر.',
    'auth.error.disabled.title': 'این اکانت غیرفعال شده',
    'auth.error.disabled.body': 'اگه فکر می‌کنی اشتباهه، با مدیر پروژه تماس بگیر.',
    'auth.error.rateLimited.title': 'یه دقیقه آروم‌تر',
    'auth.error.rateLimited.body': 'درخواست‌ها زیاد شدن. یه کم صبر کن و دوباره امتحان کن.',
    'auth.error.network.title': 'مشکل شبکه',
    'auth.error.network.body': 'به Firebase نرسیدیم. اتصالت رو چک کن و دوباره امتحان کن.',
    'auth.error.continueUri.title': 'این آدرس مجاز نیست',
    'auth.error.continueUri.body': 'دامنه رو توی Authentication → Settings → Authorized domains اضافه کن و آدرس اکشن رو هم توی Email templates مجاز کن.',
    'auth.error.notEnabled.title': 'ورود با لینک ایمیل خاموشه',
    'auth.error.notEnabled.body': 'توی Firebase Console → Authentication → Sign-in method اول Email/Password و بعد Email link (passwordless sign-in) رو فعال کن.',
    'auth.error.configMissing.title': 'Firebase هنوز تنظیم نشده',
    'auth.error.configMissing.body': 'کانفیگ وب Firebase رو توی js/firebase-config.js بذار (راهنما توی README.md) و بعد این صفحه رو ریلود کن.',
    'auth.error.fileProtocol.title': 'سایت رو با http(s) باز کن',
    'auth.error.fileProtocol.body': 'ورود با لینک ایمیل از صفحه file:// کار نمی‌کنه. این پوشه رو با http(s) سرو کن یا از آدرس GitHub Pages استفاده کن.',
    'auth.error.sdkLoad.title': 'Firebase بارگذاری نشد',
    'auth.error.sdkLoad.body': 'SDK فایربیس از CDN لود نشد. اتصالت رو چک کن و دوباره امتحان کن.',
    'auth.error.configInvalid.title': 'Firebase این کانفیگ پروژه رو قبول نکرد',
    'auth.error.configInvalid.body': 'مقدارهای js/firebase-config.js رو با Project settings → Your apps دوباره چک کن.',
    'auth.error.missing.title': 'یه لینک ورود تازه بگیر',
    'auth.error.missing.body': 'این لینک ورود در انتظاری نداره. ایمیلت رو وارد کن تا یه لینک تازه بگیری.',
    'auth.error.signOut.title': 'خروج انجام نشد',
    'auth.error.signOut.body': 'اتصالت رو چک کن و دوباره امتحان کن.',
    'auth.error.retry': 'دوباره امتحان کن',
    'auth.error.back': 'بازگشت به ورود',

    'board.error.title': 'بردت بارگذاری نشد',
    'board.error.permission': 'Firestore دسترسی به این برد رو رد کرد. قوانین مالکانه firestore.rules رو منتشر کن و دوباره امتحان کن.',
    'board.error.auth': 'نشستت منقضی شده. خارج شو و دوباره وارد شو.',
    'board.error.network': 'به Firestore نرسیدیم. اتصالت رو چک کن و دوباره امتحان کن.',
    'board.error.generic': 'Firestore جواب نداد. یه لحظه دیگه امتحان کن.',

    'sync.retry': 'تلاش دوباره',
    'sync.error.heading': 'همگام نشد:',
    'sync.error.permission': 'به این برد دسترسی نداری. اگه قوانین رو تازه عوض کردی، دوباره منتشرشون کن.',
    'sync.error.auth': 'نشستت منقضی شده. خارج شو و دوباره وارد شو.',
    'sync.error.network': 'به ابر نرسیدیم. تغییرات تا موفق شدن تلاش بعدی همین‌جا می‌مونن.',
    'sync.error.unavailable': 'پایگاه داده ابری الان در دسترس نیست. یه لحظه دیگه امتحان کن.',
    'sync.error.quota': 'سقف نوشتن روزانه ابری پر شد. فردا دوباره امتحان کن.',
    'sync.error.generic': 'آخرین تغییرت ذخیره نشد. دوباره امتحان کن.',

    'legacy.label': 'برد محلی پیدا شد',
    'legacy.title': 'گرایند قدیمیت رو بیار؟',
    'legacy.closeAria': 'بستن پیشنهاد انتقال',
    'legacy.sub': 'این دستگاه هنوز یه برد از نسخه فقط-محلی گرایند سیزن داره. خودکار آپلود نمی‌شه — اگه مال خودته، به این اکانتِ واردشده منتقلش کن.',
    'legacy.note': 'مأموریت‌ها، XP، استریک، مأموریت‌های روزانه و تجهیزات رو منتقل می‌کنه. تا وقتی تأیید نکنی، برد ابریت دست نمی‌خوره.',
    'legacy.skip': 'فعلاً نه',
    'legacy.import': 'انتقال به این اکانت',
    'legacy.importing': 'در حال انتقال…',
    'legacy.summary.one': '{count} مأموریت · {xp} XP',
    'legacy.summary.other': '{count} مأموریت · {xp} XP',
    'legacy.toast.one': '{count} مأموریت و {xp} XP به این اکانت منتقل شد.',
    'legacy.toast.other': '{count} مأموریت و {xp} XP به این اکانت منتقل شد.',

    'account.buttonAria': 'اکانت: {name} — جزئیات یا خروج',
    'account.buttonTitle': 'اکانت و همگام‌سازی',
    'account.signOut': 'خروج',

    'theme.label': 'تم',
    'theme.switchAria': 'تغییر تم — فعلی: {name}',
    'theme.menuAria': 'انتخاب تم',
    'theme.menuHint': 'رایگان · هر وقت خواستی عوضش کن',
    'theme.grind': 'گریند',
    'theme.grind.desc': 'مشکی / پیش‌فرض',
    'theme.bone': 'بون',
    'theme.bone.desc': 'کاغذ / جوهر',
    'theme.ember': 'امبر',
    'theme.ember.desc': 'سرخ / گرما',
    'theme.frost': 'فراست',
    'theme.frost.desc': 'آبی / سرما',

    'accountModal.label': 'اکانت',
    'accountModal.title': 'اکانت شما.',
    'accountModal.closeAria': 'بستن اکانت',
    'accountModal.since': 'عضو از {date}',
    'accountModal.note': 'با لینک یک‌بارمصرف ایمیل وارد شدی. مأموریت‌ها، XP، استریک و تجهیزاتت از طریق Firebase با این اکانت همگام می‌شن، برای همین با همون ایمیل روی هر دستگاهی برمی‌گردن.',
    'accountModal.emailLabel': 'ایمیل',
    'accountModal.logout': 'خروج',
    'accountModal.done': 'بستن',

  },
};

/* ---------- Language state ---------- */

function detectInitialLanguage() {
  try {
    const stored = window.localStorage.getItem(LANG_KEY);
    if (SUPPORTED_LANGS.includes(stored)) return stored;
  } catch (err) {
    // Storage can be blocked; fall back to the browser language.
  }
  const nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
  return String(nav).toLowerCase().startsWith('fa') ? 'fa' : 'en';
}

let currentLang = detectInitialLanguage();

function getLanguage() {
  return currentLang;
}

function isRtlLang(lang = currentLang) {
  return RTL_LANGS.includes(lang);
}

function interpolate(value, vars) {
  if (!vars) return value;
  return String(value).replace(/\{(\w+)\}/g, (match, name) => (
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match
  ));
}

function lookup(lang, key) {
  const table = I18N[lang];
  return table && Object.prototype.hasOwnProperty.call(table, key) ? table[key] : undefined;
}

/** Translate a key with optional {placeholder} vars. Falls back to English, then the key. */
function t(key, vars) {
  let value = lookup(currentLang, key);
  if (value === undefined) value = lookup('en', key);
  if (value === undefined) return key;
  return interpolate(value, vars);
}

/** Plural-aware translation: looks up key.one / key.other in the current language first. */
function tp(key, count, vars = {}) {
  const suffix = Number(count) === 1 ? 'one' : 'other';
  const candidates = [`${key}.${suffix}`, `${key}.other`, key];
  let value;
  for (const lang of [currentLang, 'en']) {
    for (const candidate of candidates) {
      value = lookup(lang, candidate);
      if (value !== undefined) break;
    }
    if (value !== undefined) break;
  }
  if (value === undefined) return key;
  return interpolate(value, { count, ...vars });
}

/* ---------- Digits / numbers ---------- */

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/** Convert ASCII (and Arabic-Indic) digits to Persian digits when the UI is Persian. */
function toLocaleDigits(value) {
  const str = String(value);
  if (currentLang !== 'fa') return str;
  return str
    .replace(/[0-9]/g, (d) => PERSIAN_DIGITS[Number(d)])
    .replace(/[٠-٩]/g, (d) => PERSIAN_DIGITS[ARABIC_DIGITS.indexOf(d)]);
}

/** Convert Persian/Arabic-Indic digits back to ASCII digits (for parsing input). */
function toAsciiDigits(value) {
  return String(value == null ? '' : value)
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)));
}

/* ---------- Static DOM translation ---------- */

function applyTranslations(root = document) {
  const html = document.documentElement;
  html.lang = currentLang;
  html.dir = isRtlLang() ? 'rtl' : 'ltr';
  document.title = t('meta.title');

  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', t('meta.description'));

  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const index = pair.indexOf(':');
      if (index === -1) return;
      const attr = pair.slice(0, index).trim();
      const key = pair.slice(index + 1).trim();
      if (attr && key) el.setAttribute(attr, t(key));
    });
  });
}

/** Switch the active language, persist it and re-translate the static DOM. */
function setLanguage(lang) {
  if (!SUPPORTED_LANGS.includes(lang)) return false;
  currentLang = lang;
  try {
    window.localStorage.setItem(LANG_KEY, lang);
  } catch (err) {
    // Language still applies for this session even if storage is blocked.
  }
  applyTranslations();
  return true;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => applyTranslations());
} else {
  applyTranslations();
}
