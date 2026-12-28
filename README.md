# GRIND SEASON

**NO ZERO DAYS.** A to-do list that plays like a game season pass.

Your quest log is front and center with an always-ready capture box: type what's on your mind, hit **Enter**, and get back to work. Every cleared quest pays XP, builds your streak, advances daily quests, and pushes you up a 12-tier season pass that unlocks 12 titles. Four themes — **Grind**, **Bone**, **Ember** and **Frost** — are free for everyone and switch from the top bar, the sign-in gate, the 404 page or the Loadout locker.

The interface is **“The Grind”**: a hard-edged, mostly monochrome machine built from 1 px hairlines, angular notches, condensed uppercase display type and mono labels, with a live Canvas 2D line field behind every page and mechanical motion that stays out of your way. See [The Grind — visual system](#the-grind--visual-system).

Sign-in is a one-time **email link** (no password, no phone number, no codes to type). Each account gets a private board in **Cloud Firestore**, so your quests, XP, streak and loadout follow you across devices. No build step, no bundler, no secrets in the repo.

**Live:** https://sam8500-h.github.io/grind-season/

---

## One-time setup (Firebase Console)

This working tree and the deployed site run on a live Firebase project: `js/firebase-config.js` holds its public web config (not secret) and the owner-only rules are live. The steps below are the reference for wiring a **fresh project or fork**, whose `js/firebase-config.js` starts from `PASTE_YOUR_…` placeholders — in that state the sign-in screen shows **“Firebase isn't configured yet”**.

1. **Create a Firebase project** at <https://console.firebase.google.com/> (Google Analytics is optional; it is not used by this app).
2. **Add a Web app**: Project settings (gear) → **Your apps** → **Web** (`</>`). Give it a nickname and register it. Copy the `firebaseConfig` object it shows.
3. **Paste the config** into **`js/firebase-config.js`**, replacing the `PASTE_YOUR_…` values:
   ```js
   const FIREBASE_CONFIG = {
     apiKey: 'AIza…',
     authDomain: 'your-project-id.firebaseapp.com',
     projectId: 'your-project-id',
     storageBucket: 'your-project-id.appspot.com',
     messagingSenderId: '1234567890',
     appId: '1:1234567890:web:abcdef123456',
   };
   ```
   These values are **public client identifiers**, not secrets — anyone can read them from any Firebase web app. Never put a service-account JSON key, Admin SDK credentials, or a private API key in this repo. Access is enforced by Firebase Authentication and the Firestore rules, not by hiding this config.
4. **Enable Email-link sign-in**: Authentication → **Get started** → **Sign-in method** → **Email/Password** → enable it, then enable **Email link (passwordless sign-in)** underneath it and save. (The email-link option lives inside the Email/Password provider; the app never uses passwords.)
5. **Authorized domains** (this is what allows the GitHub Pages redirect back to the app): Authentication → **Settings** → **Authorized domains** → **Add domain** → `sam8500-h.github.io`. Firebase adds `…firebaseapp.com` and `…web.app` by default, and older projects include `localhost`; projects created after **28 April 2025** do not. The app sends `https://sam8500-h.github.io/grind-season/` as the link's continue URL; the domain part must be in this list or sending fails with `auth/unauthorized-continue-uri` (the app shows “This page address isn't allowed…”). For local testing against the real project, also add `localhost` and open `http://localhost:8765/` (not `127.0.0.1`).
6. **Email template (optional)**: Authentication → **Templates** → **Email link sign-in** — you can change the sender name, subject or template language here. Leave **Customize action URL** alone: that setting is for hosting your own action-handler page, and this app relies on Firebase's default handler redirecting to the continue URL above.
7. **Create Cloud Firestore**: Firestore Database → **Create database** → **Production mode** (never test mode) → choose a location → Create. If it offers to create a default database, accept.
8. **Publish the security rules**: Firestore Database → **Rules** → replace everything with the contents of **`firestore.rules`** → **Publish**. The rules are owner-only: a signed-in user can read/write `users/{theirUid}` and `users/{theirUid}/todos/{todoId}`, and every other path and every signed-out request is denied. With the Firebase CLI installed you can instead run `firebase deploy --only firestore:rules --project <your-project-id>` from this folder.
9. **Quotas**: on the free **Spark** plan, email-link sign-in is limited to **5 emails per day**; on **Blaze** (and with Identity Platform enabled if the console asks) the limit is **25,000/day**. Five is enough to try it, not to use it daily, so plan on Blaze for real use. Firestore's free daily quota (50k reads / 20k writes) is far more than this app needs. Quotas change — check the current Firebase limits/pricing pages before relying on numbers.
10. **Commit and push** `js/firebase-config.js` and `firestore.rules` (already done for this project), and let GitHub Pages publish `main`.

> **Do not commit**: service-account keys (`*-firebase-adminsdk-*.json`), `.env` files with admin credentials, or any private key. `.firebaserc` / `firebase.json` only contain a project id / emulator ports and are safe.

### What needs deploying

| Asset | Where |
| --- | --- |
| App files (`index.html`, `404.html`, `css/`, `js/`, `assets/`, `favicon.svg`, `site.webmanifest`, `.nojekyll`) | GitHub Pages, `main` branch, repo root |
| `js/firebase-config.js` (with your real config) | GitHub Pages (public, client-side) |
| `firestore.rules` | Firebase Console → Firestore → Rules (or `firebase deploy --only firestore:rules`) |
| `firebase.json` | Optional: only describes the rules file + local emulator ports |

GitHub Pages serves `404.html` automatically for any missing path on the site. All asset links inside it are resolved at runtime to `/grind-season/` (or `/` when the repo is served from a custom domain / user site root), so the page still works from deep dead links such as `/grind-season/old/route`.

---

## Run it locally

Sign-in needs an **http(s) origin** — opening `index.html` from disk (`file://`) is detected and explained on the gate, because email links cannot be completed there.

```powershell
python -m http.server 8765 --bind 127.0.0.1
# then open http://localhost:8765/  (use localhost, not 127.0.0.1, if you sign in against the real Firebase project)
```

Without a real Firebase config the gate stops at “Firebase isn't configured yet” (and the SDK is not loaded). With a config pasted in, email-link sign-in works on `http://localhost:8765/` as long as `localhost` is listed in **Authorized domains**; the app automatically uses the local origin as its continue URL when it is served from `localhost` / `127.0.0.1`, and `https://sam8500-h.github.io/grind-season/` everywhere else.

`firebase.json` in this folder describes only the Firestore rules file and emulator ports, so `firebase emulators:start --only firestore` can be used to test the rules locally. No Firebase CLI is required to run the app.

---

## The Grind — visual system

### The four themes

Every theme is free, never tier-gated and switchable at any time. Each one is a complete token set, not a tint: surfaces, hairlines, text, particles, accent, glow, vignette and canvas strength all change together.

| Theme | `data-theme` | Character | Base | Surface | Accent | Particle | Menu description |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Grind** | `grind` | Hard black, white signal, machine-noir (default) | `#050505` | `#0B0B0B` | `#FFFFFF` | `#EFEFEF` | `NOIR / DEFAULT` |
| **Bone** | `bone` | Warm off-white paper stock, black ink, print-like | `#EDE8DC` | `#E4DDCF` | `#111111` | `#171512` | `PAPER / INK` |
| **Ember** | `ember` | Dark warm charcoal with a saturated oxblood-red signal, heated-red labels and warm ash ink | `#060404` | `#0E0A09` | `#BB2E26` | `#E48A76` | `CRIMSON / HEAT` |
| **Frost** | `frost` | Cold blue-black steel with a pale deep steel-blue signal — the opposite of Ember | `#04060A` | `#080D16` | `#627FA9` | `#9CB0CC` | `COBALT / COLD` |

Ember and Frost are both tuned **dark rather than neon**, in different ways. Ember is a rich, saturated oxblood red (`#BB2E26`, HSL ≈ 3° / 66% / 44%) used for fills, borders, canvas blades and large display accents, paired with a lighter heated-ember text role (`--accent-text: #DF685B`) for small labels, links, chips and menu states so they clear WCAG AA (≥ 4.5:1) on every Ember surface. Text on deep-red fills uses warm-white `--accent-ink` (`#FFF1EC`, 5.4:1 on `#BB2E26`). Frost keeps its muted, pale deep steel-blue (`#627FA9`) signal and cool steel-blue surfaces. Both keep muted hairlines and particles that sit behind the content instead of glowing over it. Persian descriptions are localized (`مشکی / پیش‌فرض`, `کاغذ / جوهر`, `سرخ / گرما`, `آبی / سرما`).

All colour is token-driven. `css/themes.css` holds the token sets (`--bg`, `--surface-*`, `--text`, `--muted`, `--dim`, `--line-rgb`, `--hair*`, `--accent`, `--accent-rgb`, `--accent-text`, `--accent-ink`, `--particle-rgb`, `--glow`, `--danger`, `--grain-opacity`, `--vignette`, `--vignette-glow`, `--canvas-strength`, `--canvas-spark-rate`), the swatch previews and a few theme-specific chrome touches (signal-dot treatment, offset shadows on Bone, hover glow on Ember/Frost). `--accent` is the fill/border/large-display colour; `--accent-text` is the small-text-on-dark-surfaces role — it aliases `--accent` in Grind, Bone and Frost, and Ember overrides it with its lighter heated red. `THEMES` in `js/config.js` mirrors only the flat swatch palette used by pickers, `meta[name="theme-color"]` and confetti.

### How theme switching works

- **Top bar** — `#themeToggle` opens the `#themeMenu` listbox with a five-line swatch and description per theme. Click/Enter/Space opens; `ArrowUp`/`ArrowDown` from the closed toggle open the menu on the current theme; inside, `ArrowUp`/`ArrowDown` cycle, `Home`/`End` jump, `Enter`/`Space` selects, `Tab` or `Escape` closes (Escape returns focus to the toggle) and clicking outside closes.
- **Sign-in gate / 404 page** — the four `#authThemeOptions .auth-theme-btn` chips (and `.auth-theme-btn` chips on `404.html`) switch instantly and persist even while signed out.
- **Loadout locker** — the player card's **Loadout** button (`#openLocker`) opens `#lockerModal`, where all four `.theme-option` buttons are always unlocked; the 12 `.title-option` buttons are the tier rewards.
- **Persistence** — the choice is stored under `localStorage['grind-season:theme']`. When signed in, it is also mirrored into the board's `settings.themeId` (and synced through Firestore); out-of-date or legacy theme ids in saved boards/state are sanitized to `grind`. First-time visitors get `grind`.
- **No flash** — an inline boot script in the `<head>` of `index.html` and `404.html` reads `grind-season:theme` before first paint, sets `html[data-theme]`, `color-scheme` and `<meta name="theme-color">`, and only then loads the stylesheets. Reloads never replay the transition and never paint the wrong background.
- **Never hijacked** — tier-ups, equipping titles, daily/season rollover and resetting the season leave the chosen theme untouched.

`chooseTheme(id)` calls `equipTheme(id)` (or `setTheme(id)` while signed out in locked areas), then re-renders. `setTheme()` in `js/render.js` updates `html[data-theme]`, persists, updates the `theme-color` meta and dispatches `grind:themechange` on `document` when the theme actually changed.

### Theme-change animation

Changing theme is a designed moment rather than a repaint: `Motion.themeShift(name)` (`js/motion.js`) fills and plays `#themeShiftLayer` — a `popover="manual"` element promoted to the browser top layer (so it also covers open `<dialog>` modals) — for about 900 ms:

- five accent scan blades (`tsBlade`) slash across the viewport;
- a horizontal scanner (`tsScan`) sweeps a tinted/hairline band;
- the theme name (`.ts-word`) wipes in with a clip-path; under RTL it plays the mirrored `tsWordRtl` keyframes;
- the mono tag (`THEME // EMBER`, localized in Persian) snaps in underneath.

At the same moment, `grind:themechange` makes the background canvas fire a full-field recalibration pulse (~1.15 s wave) plus a new sweep pass, so the line field visibly re-forms in the new palette. Rapid clicks cancel and restart cleanly. Under `prefers-reduced-motion: reduce` the overlay is `display: none`, the pulse does not run, the canvas repaints its static frame, and the new theme simply appears.

### Background line field

`js/background.js` draws a fixed, full-viewport Canvas 2D layer (`#grindCanvas`) behind all content; `.grind-grain` and `.grind-vignette` add a fine film grain and corner-glowing vignette on top of the canvas (both decorative and `aria-hidden`).

- **Composition (desktop)** — 6 fan presets (42/38/34/30/30/26 lines = 200 fan lines, with every ~5th line plus the core drawn as accent “blades”), 10 loose beams and 19 loose scratches, 12 hatch clusters of 5–8 lines, and 118 drifting dust motes. Lines are crisp 1 px (hairline, non-integer widths avoided), drawn in two passes so tinted structure sits underneath and accent/hot blades sit on top.
- **Mobile** — density scales to 0.42×: 5 fans (74 fan lines), 13 loose lines, 6 hatch clusters and 48 dust motes, which keeps phones fast while still visibly dense.
- **Animation** — the fans slowly shear and breathe around fixed anchor points, beams drift, hatch clusters oscillate, dust floats, and periodic sweep heads run across the field trailing sparks. On a fine pointer, lines within ~200 px of the cursor brighten toward the accent colour and nearby loose lines bend slightly toward it.
- **Performance** — DPR is capped at 2 and further reduced when needed to stay within a 9,000,000-pixel backing-store budget (`MAX_CANVAS_PIXELS`); the loop pauses when the tab is hidden and resumes on return; under `prefers-reduced-motion: reduce` it renders a single static frame from the same composition and never starts the animation loop.
- **Palette** — colours come from the active theme's `--line-rgb`, `--accent-rgb`, `--particle-rgb`, `--canvas-strength` and `--canvas-spark-rate` tokens. It never draws logo/brand artwork or external imagery.
- **Debug hook** — `window.GrindBackground.stats()` reports counts, DPR, size, running state, clock, sweep/pulse flags (used by the verification suite).

### Mechanical motion

`js/motion.js` (`window.Motion`) runs all page motion on transform, opacity and clip-path only, with snappy 150–400 ms mechanical easing and 40–80 ms stagger:

- **Load** — a quick line sweep, logo mark line-draw and hero reveal sequence; gate and board both hand off from `is-booting` to `is-ready`.
- **Scroll** — `IntersectionObserver` reveals on `.capture`, `.log`, `.player-card`, `.quests-card`, `.pass-card` and `.footer` with stagger; hairline rules draw in; the date tile gets subtle parallax and the top bar switches to its scrolled state. If the viewport reaches the bottom of the page, any remaining reveal targets are flushed in so the footer can never stay hidden.
- **Stats** — count-ups run on `#streakCount`, `#bestStreak`, `#totalDone` and `#passXp` when they come into view (never on live `#xpNow` / `#tierNumber`).
- **UI feedback** — snap-fill buttons, underline draws, hover scan on panels/cards/rows, nav brackets, diagonal wipes for modals and tabs, and a desktop crosshair cursor with a short spark trail.
- **Reduced motion** — with `prefers-reduced-motion: reduce`, reveals are not armed (everything is visible immediately), count-ups jump straight to their totals, parallax/cursor/spark effects are disabled, confetti/XP floats are skipped, and theme changes are instant.

### Brand and logo

The identity is a single-colour original **G** mark — a square, razor-notched monogram cut from straight strokes — paired with the `GRIND // SEASON` wordmark. There are no old bolt assets left. One geometry feeds every surface:

| Asset | Use |
| --- | --- |
| `assets/logo-mark.svg` | Light-ink G mark (header/footer inline SVG mirrors this geometry; hover redraws it with a sharp snap) |
| `assets/logo-mark-ink.svg` | Dark-ink G mark for light surfaces (Bone, light contexts) |
| `assets/logo-wordmark.svg` | Standalone `GRIND // SEASON` wordmark |
| `assets/logo-lockup.svg` | Mark + wordmark lockup |
| `favicon.svg` | Root SVG favicon (legible at 16 px) |
| `assets/favicon-32.png` | PNG favicon fallback, 32×32 |
| `assets/apple-touch-icon.png` | Apple touch icon, 180×180 |
| `assets/icon-192.png`, `assets/icon-512.png` | PWA icons referenced by `site.webmanifest` (512 also maskable) |
| `assets/og-image.png` | 1200×630 Open Graph / Twitter card |

`index.html` wires the favicon, apple-touch icon, manifest, Open Graph and Twitter meta tags; the loading state uses the mark and a line sweep. `site.webmanifest` names the app “GRIND SEASON — No Zero Days” with Grind's `#050505` background/theme colours.

### 404 page

`404.html` is a full member of the system, used automatically by GitHub Pages for any missing route. It carries its own pre-paint theme boot, loads the shared fonts and CSS (`base.css`, `themes.css`, `account.css`, `rtl.css`), resolves the site base at runtime for deep links, and runs the same line-field background via `js/background.js`. It shows the `ERR // 404` chip, a huge outlined `404` visual, “ZERO PAGE FOUND.” copy, a **BACK TO THE BOARD** button, four theme chips with the same blade-shutter transition and background pulse, and EN/فارسی language pills with localized `<title>`, headings and button labels. It is marked `noindex`. Under reduced motion the shift overlay is hidden and the background is static.

---

## Sign-in flow (email link)

Enabled by Firebase Authentication via the modular JS SDK **v13.5.1**, pinned in `js/firebase-config.js` and loaded with dynamic `import()` from the official CDN (`https://www.gstatic.com/firebasejs/13.5.1/`). No bundler, no build step.

1. **Signed out** → the gate shows the **email form**. The app shell is hidden and `inert`; the only things visible are the brand panel, the language switch and the sign-in card.
2. **Send the link** → `sendSignInLinkToEmail(email, { url, handleCodeInApp: true })`, where `url` is the app's own address (see above). Firebase emails a link on its own `…firebaseapp.com` domain that, once clicked, lands on the app URL with one-time parameters such as `?mode=signin&oobCode=…&apiKey=…&lang=en&continueUrl=…`. The address is remembered in `localStorage` under `grind-season:emailForSignIn` **for this browser only**. The sent step shows a 45-second resend cooldown and “use a different email”.
3. **Open the link on the same device/browser** → the app detects the link with `isSignInWithEmailLink`, reads the remembered email and completes with `signInWithEmailLink`. No extra questions.
4. **Open the link on another device/browser** (or in a browser where the remembered email doesn't match) → the app asks you to **confirm the email that received the link** before calling `signInWithEmailLink`. The email is never taken from the URL; only the address you type, verified by Firebase, signs you in. A wrong address shows an inline “that email doesn't match this link” hint and does not consume the link.
5. **Success** → one-time link parameters (`mode`, `oobCode`, `apiKey`, `continueUrl`, `lang`, `tenantId`) are removed from the address bar with `history.replaceState`, the remembered email is cleared, and the Firestore board opens. New accounts get a welcome toast; returning accounts get a “welcome back” one.
6. **Failure** → invalid/expired/used links, network errors, too many requests, email-link sign-in not enabled, unauthorized continue URL, misconfigured API key, etc. each get a clear title + explanation on the gate. Retryable errors keep the link so **Try again** works; non-retryable ones clean the URL and offer **Cancel sign-in** (which returns to the email form, or to your existing board if you were already signed in).
7. **Sign out** → top-bar **Sign out** button, or the account chip → **Sign out**. The gate returns, the board is dropped from memory, and nothing is deleted from Firestore.

### States the gate handles

| State | What you see |
| --- | --- |
| Loading session | “Checking your session.” |
| Loading link | “Signing you in.” (verifying the one-time link) |
| Loading board | “Loading your board.” (waiting for the first Firestore snapshots) |
| Email form | Input + inline validation; empty/invalid addresses never call Firebase |
| Sent | Email shown, resend cooldown, resend, change email |
| Confirm email | Cross-device / mismatched-email confirmation |
| Error | Title + body + the actions that make sense (Try again / Sign out / Cancel sign-in) |

---

## Your data in Cloud Firestore

```
users/{uid}                      profile + progress (one document)
  schema: 2
  seasonNumber, seasonStart, totalXp
  stats: { streak, bestStreak, lastGrindDate, completed, activity: { 'YYYY-MM-DD': clears } }
  daily: { date, created, completed, boss }
  settings: { sound, themeId, titleId }
  updatedAt (server timestamp)

users/{uid}/todos/{todoId}       one document per quest
  title, priority ('high' | 'medium' | 'low'), tags [≤4]
  createdAt, createdDay, completed, completedAt, rewarded
  order (number; lower sorts first — new quests get the next lower value, restores sit between neighbours)
  updatedAt (server timestamp)
```

- The **board is never stored in `localStorage`**. On sign-in the app subscribes to `users/{uid}` and `users/{uid}/todos` with `onSnapshot`, merges local pending writes over incoming snapshots, and only then opens the board.
- **Writes are diffs** (`js/sync.js`): every action updates the in-memory state and `saveState()` sends only the todo documents that changed and/or the profile document. Profile writes are debounced by 280 ms; todo writes go out immediately. A brand-new board gets its `users/{uid}` document created on first sign-in.
- **Cross-device live updates**: if the same account changes in another tab/device, the new meta/todos snapshots are applied and the UI re-renders.
- **Failed writes stay pending**: the quest/task stays on screen and a banner appears under the header (“Not synced: …” + **Retry**). Retry re-sends the pending documents. If Firestore drops the live listeners after the board is open, the same banner appears and **Retry** re-subscribes without losing local quests.
- **Fatal board errors** (initial snapshots rejected with `permission-denied`, `unauthenticated`, `unavailable`, …) show the gate error with **Try again** and/or **Sign out**.
- **Midnight / 30-day season rollover** is applied against the loaded cloud board and written back through the same diff (daily reset, streak, season reset, loadout fallback).
- **Sign out / account switch** increments a board generation, closes listeners and drops in-memory state; late callbacks from an old account can never touch the new board.

### Security rules

`firestore.rules` is the whole access model:

```
match /users/{userId}            → allow read, write if request.auth.uid == userId
  match /todos/{todoId}          → allow read, write if request.auth.uid == userId
match /{document=**}             → allow read, write: if false
```

No test/open mode, no user enumeration, no cross-user reads or writes, no unauthenticated access. The rules file was exercised against the real Firestore emulator (see **Verification**).

### What lives in `localStorage`

| Key | Purpose |
| --- | --- |
| `grind-season:lang` | `en` / `fa` language choice |
| `grind-season:theme` | Active visual theme (`grind`, `bone`, `ember`, `frost`; default `grind`). Read by the pre-paint boot script so reloads never flash the wrong theme; mirrored into the signed-in board's `settings.themeId` |
| `grind-season:emailForSignIn` | Remembers which address asked for a link on this browser so same-device clicks don't ask again; cleared after a successful sign-in |
| `grind-season:legacyOfferDone` | Set when the one-time import offer for the old local board is dismissed or used |
| `grind-season:v1` | **Old, pre-Firebase local board.** Only ever read (never written) by the legacy import offer; see below |

### Old local boards (pre-Firebase)

The original browser-only version stored its board under `grind-season:v1`. It is **never uploaded automatically**. When you sign in and the cloud board is empty — and this browser still holds a non-empty `grind-season:v1` board — a one-time modal offers to import it into the signed-in account (quests, XP, streak, dailies, loadout; the import joins the account's current season). **Not now** / `Esc` leaves everything where it is and remembers that choice on this browser; the old data is untouched either way. Accounts with any existing cloud data are never offered the import. Old custom local accounts / sessions / email-code data from intermediate builds are not migrated.

---

## Quick capture

The capture box at the top of the page is focused when the board opens and stays focused after each add. You can either use the **POWER TAGS** buttons or type tokens directly in your text:

| Token | Meaning | Reward |
| --- | --- | --- |
| `!1` `!high` `!boss` | **Boss Quest** (high priority) | 50 XP |
| `!2` `!med` `!main` | **Main Quest** (default) | 30 XP |
| `!3` `!low` `!side` | **Side Quest** (low priority) | 15 XP |
| `#tag` | Tag (letters/numbers only, up to 4) | — |

Tokens are case-insensitive, must stand alone as words, and can appear anywhere in the line (`Ship the teaser #work !1`). If you use several priority tokens the last one wins. A live preview shows the parsed title, priority, tags, and XP before you commit. Clicking a token button inserts it once and leaves your text untouched.

### Keyboard

| Key | Action |
| --- | --- |
| `/` | Jump to quick capture from anywhere |
| `Enter` | Add the quest (in capture) / save (in editor) |
| `Esc` | Clear capture, close editor/dialog, dismiss a tier-up |

---

## How the game works

- **XP & tiers** — Each quest pays XP once, when you first clear it. Un-clearing and clearing again does not pay twice. 150 XP per tier, 12 tiers, 1,650 XP to max out.
- **Daily quests** — Three per day, auto-claimed the moment you cross the target:
  - **Warm-up** — add 3 quests · +20 XP
  - **Triple Threat** — clear 3 quests · +45 XP
  - **Boss Slayer** — clear a Boss Quest · +40 XP
  Daily counters reset at local midnight.
- **Streak** — Clear at least one quest today to keep it alive. If you haven't cleared anything yet today, yesterday's streak shows as **at risk**. Miss a full day and the streak restarts at 1; your best streak is kept forever.
- **Carried quests** — Open quests survive across days and get a `CARRIED` chip. Clear them on a later day and they still count toward today's streak and quests.
- **Tier-up celebration** — Crossing a tier threshold fires a full-screen overlay with confetti, sound, and a summary of the new title you just unlocked. Multiple tier-ups in one clear queue up one after another. A tier-up never changes your equipped theme.
- **Season cycle** — A season lasts 30 days. When it ends, the next day starts a new season automatically: XP and equipped title reset to Tier 1, daily quests refresh, and the season number ticks up. Your tasks, streak, best streak, lifetime clears and theme choice carry over.
- **Sound** — Synthesised in the browser (no audio files). Toggle it from the HUD speaker button or **Menu**; the choice syncs with your account settings.
- **Reduced motion** — Respects `prefers-reduced-motion`: the line field renders one static frame, reveals/count-ups/parallax/cursor effects are skipped, theme changes are instant, no confetti or floating XP, and overlay waits are removed.
- **Language** — English and Persian (فارسی, RTL) from the gate, the menu or the 404 page; the choice is stored locally. Persian switches display/body/mono fonts to Lalezar/Vazirmatn and mirrors layout, digits and the theme-shift animation.

### Season pass rewards

Every tier pays out one **title** (12 tiers, 12 titles), shown on your player card and chosen in **Loadout**. Themes are not rewards: all four themes (Grind, Bone, Ember, Frost) are free from the start. Crossing a tier auto-equips that tier's new title; anything unlocked stays re-equippable from **Loadout**.

| Tier | XP | Title reward |
| --- | --- | --- |
| 01 | 0 | **Rookie** (starter) |
| 02 | 150 | **Grinder** |
| 03 | 300 | **Warm-Up Warrior** |
| 04 | 450 | **Machine** |
| 05 | 600 | **Streak Builder** |
| 06 | 750 | **Relentless** |
| 07 | 900 | **Deep Focus** |
| 08 | 1,050 | **Iron Will** |
| 09 | 1,200 | **Boss Slayer** |
| 10 | 1,350 | **Apex** |
| 11 | 1,500 | **Unstoppable** |
| 12 | 1,650 | **Mythic** |

---

## Managing quests

- **Quest log filters** — `Open`, `Done`, `All`, plus open/done counts. `Clear done` removes completed quests and can be undone from the toast.
- **Complete / reopen** — Click the square checkbox. Reopening returns the quest to the list; clearing it again pays no extra XP or daily credit.
- **Edit** — Pencil button (or hover the row): change title, priority, and tags inline. `Enter` saves, `Esc` cancels.
- **Delete** — Trash button; removable items are restorable from the undo toast.
- **Empty lobby** — When nothing is open, the list shows a shortcut to add a quest or view cleared ones.
- **Reset Season** — In **Menu → Reset Season**, with a confirmation step. It starts a fresh season on your account (XP to 0, title back to Rookie, quests and stats cleared, current theme kept) and increments the season number.

All user text is escaped before rendering; corrupt or hand-edited cloud data is sanitized on load (invalid quest ids/titles/priorities dropped or defaulted, tags capped at 4, unknown or still-locked loadout items fall back to defaults, quest count capped at 500).

---

## Verification

Last verified in this working tree (headless Chrome via Playwright against `http://127.0.0.1:8765/`; Firebase SDK modules mocked with a routed, owner-checked mock Firestore):

- **Redesign suite — 351/351 checks, zero console, network or page errors.** Covers the auth gate and board on desktop (1440) and mobile (390 @2x, 360), all four themes and their tokens, top-bar listbox keyboard navigation, Loadout locker (4 free themes, 12 title-only rewards), the theme-shift overlay and canvas pulse, an Ember palette contrast audit (deep accent ≥ 3:1 as non-text UI on panel/row/surface-3, accent-text ≥ 4.5:1 on every dark surface, accent-ink ≥ 4.5:1 on fills), the approved Frost palette unchanged, signed-in and signed-out persistence, pre-paint restore with no flash, rapid theme switching, FA/RTL on gate/board/404/shift overlay, `prefers-reduced-motion`, tab-visibility pause, width sweep at 360 / 390 / 768 / 1024 / 1440 / 1920 / 3840 px with the 9 MP canvas pixel budget, and the 404 page (themes, FA, reduced motion).
- **Mocked-Firebase functional suites — 226/226 checks** (real app code running against a routed mock of the exact pinned SDK modules `firebase-app.js`, `firebase-auth.js`, `firebase-firestore.js`; the unconfigured-config cases route placeholder credentials so they never touch the live project):
  - Auth gate `test-fb-auth.mjs` — 83/83: unconfigured config, `file://`, loading states, empty/invalid email, normalisation, sent step, 45 s resend cooldown, resend failure, send failures (network / rate limit / provider not enabled), every error mapping, same-device and cross-device link sign-in, wrong-email inline mismatch, expired/used/unknown links, URL cleanup, EN/FA.
  - Board and sync `test-fb-board.mjs` — 121/121: profile + todo document shapes, ordering, XP/streak/daily sync, delete, reload persistence, account modal, external sign-out, sign-out failure, 800 ms loading state, fatal initial snapshot errors with retry/sign-out, write failures and dropped listeners with retry and no data loss, legacy local-board import (offer/dismiss/import/skip non-empty).
  - Account isolation `test-fb-isolation.mjs` — 22/22: two accounts in one browser, separate documents, cross-account read/write/delete/list rejected, account switch restores only the right board, external auth-state changes tear down the board cleanly.
- **Firestore rules** — exercised against the real Firestore emulator (30/30 checks): unauthenticated requests denied; owner reads/writes/creates/deletes on `users/{uid}` and `users/{uid}/todos/{todoId}` allowed; another signed-in user denied on every read, list, create, update and delete of someone else's tree; arbitrary paths and bare `todos` collection/subcollections denied.
- **Live email delivery** — sending and clicking a real Firebase email link is the one path the mocked suites cannot cover; it needs an inbox click on the deployed site.

---

## Accessibility

- Semantic landmarks (`header`, `main`, `aside`, `footer`, `dialog`), labelled controls, visible 2 px accent focus rings, and polite/alert live regions for quest, tier, daily and sync events.
- The top-bar theme switcher is an ARIA listbox: `Enter`/`Space`/`Arrow` keys open it, `ArrowUp`/`ArrowDown` cycle, `Home`/`End` jump, `Tab` or `Escape` closes (Escape returns focus to the toggle), and clicking outside closes it. Gate and 404 theme chips are toggle buttons with `aria-pressed`.
- The gate is a real step machine with focus moved to the relevant input or action button on every state change; the app shell is `inert` while the gate is up.
- Dialogs use native `<dialog>` with focus trapping, `Esc` to close, and backdrop click to dismiss; the tier-up overlay makes the app inert while open, and the theme-shift overlay uses a manual popover so it plays above open dialogs.
- Every theme is contrast-audited. Ember keeps its deep oxblood `--accent` for fills, borders, canvas blades and large display accents, and uses the lighter `--accent-text` (`#DF685B`, ≥ 5.3:1 on every dark surface) for small accent text; warm-white `--accent-ink` sits on deep-red fills at ≥ 5.4:1. Frost keeps its approved muted palette.
- On touch devices row actions stay visible and hit targets are enlarged (large HUD/theme buttons, 34 px gate theme chips, 38 px row actions, 36 px filters, and an expanded touch area around the checkbox).
- Layout adapts from 360 px phones up to 4K (360, 390, 768, 1024, 1440, 1920 and 3840 px are exercised with zero horizontal overflow); the season pass becomes a horizontally scrollable track centered on your current tier.
- `prefers-reduced-motion: reduce` disables the canvas loop (one static frame remains), reveals, count-ups, parallax, cursor/spark effects, the theme-shift overlay and pulse, and confetti; theme changes and layout still work.
- RTL uses logical properties (`css/rtl.css`), Persian digits, LTR isolation for emails inside RTL text, localized theme names and a mirrored `tsWordRtl` theme-shift animation; fonts switch to Lalezar/Vazirmatn while the brand wordmark stays Anton.

---

## Project layout

```
index.html            markup, SVG icon sprite, pre-paint theme boot, auth gate, dialogs, overlay
404.html              standalone themed 404 (own boot, theme chips, blade-shift overlay, FA/RTL)
site.webmanifest      PWA manifest (name, Grind colours, 192/512 icons)
favicon.svg           root SVG favicon (original G mark, legible at 16 px)
firestore.rules       owner-only Cloud Firestore security rules (publish in Console)
firebase.json         rules file + local emulator ports (no secrets)
css/
  fonts.css           Anton, Space Grotesk, JetBrains Mono + Vazirmatn/Lalezar (Persian) embedded as base64 WOFF2
  themes.css          4 theme token sets (Grind, Bone, Ember, Frost), derived hairline + accent-text tokens, swatches, theme chrome
  base.css            reset, shared controls/buttons, top bar + theme menu, crosshair cursor, theme-shift layer, background overlays, footer
  capture.css         hero, quick capture, preview, filters, task rows, edit form, empty state
  side.css            player card, stats, weekly activity, daily quests, season pass
  overlays.css        toasts, dialogs, loadout (titles + themes), tier-up overlay, confirm/switch controls
  account.css         auth gate, sync banner, import/account modals, language pills, theme chips
  rtl.css             right-to-left layout for Persian
  responsive.css      breakpoints, touch targets, reduced motion
js/
  i18n.js             EN + FA strings, plural rules, digits, RTL helpers
  config.js           constants, THEMES swatch palette, titles/tier rewards, parsing, date helpers, sanitization, cloud serializers
  firebase-config.js  public Firebase web config + pinned SDK version + app URL
  cloud.js            Firebase SDK adapter: modular v9+ API via dynamic import(); auth, Firestore, error mapping
  sync.js             CloudSync: snapshot merge, pending overlay, diff writes, retry
  effects.js          Web Audio synth, XP floats, confetti canvas
  background.js       Canvas 2D line-field engine (fans, beams, hatch, dust, sweeps, palette, pixel budget, static reduced-motion frame)
  motion.js           Motion engine (load/scroll reveals, count-ups, line draws, crosshair cursor, themeShift overlay, stats)
  store.js            in-memory state, cloud board load, day/season rollover, all game actions
  render.js           DOM references and render functions
  app.js              auth gate state machine, board lifecycle, theme switching, legacy import, events, clock, init
assets/
  logo-mark.svg, logo-mark-ink.svg, logo-wordmark.svg, logo-lockup.svg   original G mark + wordmark sources
  favicon-32.png, apple-touch-icon.png, icon-192.png, icon-512.png, og-image.png   raster icons / social card
  fonts/              source WOFF2 files for the embedded fonts
```

Fonts are self-hosted and licensed under the SIL Open Font License (Anton, Space Grotesk, JetBrains Mono, Vazirmatn, Lalezar). `css/fonts.css` holds the base64 copies the page actually loads; if you swap a file in `assets/fonts/`, re-embed it there. The only network requests the page makes are the three pinned Firebase SDK modules from `www.gstatic.com`.
