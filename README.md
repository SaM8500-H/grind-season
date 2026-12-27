# GRIND SEASON

**NO ZERO DAYS.** A to-do list that plays like a game season pass.

Your quest log is front and center with an always-ready capture box: type what's on your mind, hit **Enter**, and get back to work. Every cleared quest pays XP, builds your streak, advances daily quests, and pushes you up a 12-tier season pass that unlocks new themes and titles.

Sign-in is a one-time **email link** (no password, no phone number, no codes to type). Each account gets a private board in **Cloud Firestore**, so your quests, XP, streak and loadout follow you across devices. No build step, no bundler, no secrets in the repo.

**Live:** https://sam8500-h.github.io/grind-season/

---

## One-time setup (Firebase Console)

The app ships with placeholder Firebase settings, so out of the box the sign-in screen shows **“Firebase isn't configured yet”**. Do these steps once — they are the only parts that cannot be done from the repo:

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
10. **Commit and push** `js/firebase-config.js` and `firestore.rules`, and let GitHub Pages publish `main`. (Nothing in the working tree is pushed yet.)

> **Do not commit**: service-account keys (`*-firebase-adminsdk-*.json`), `.env` files with admin credentials, or any private key. `.firebaserc` / `firebase.json` only contain a project id / emulator ports and are safe.

### What needs deploying

| Asset | Where |
| --- | --- |
| App files (`index.html`, `css/`, `js/`, `assets/`, `favicon.svg`) | GitHub Pages, `main` branch, repo root |
| `js/firebase-config.js` (with your real config) | GitHub Pages (public, client-side) |
| `firestore.rules` | Firebase Console → Firestore → Rules (or `firebase deploy --only firestore:rules`) |
| `firebase.json` | Optional: only describes the rules file + local emulator ports |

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
- **Tier-up celebration** — Crossing a tier threshold fires a full-screen overlay with confetti, sound, and a summary of what you just unlocked. Multiple tier-ups in one clear queue up one after another.
- **Season cycle** — A season lasts 30 days. When it ends, the next day starts a new season automatically: XP and equipped loot reset to Tier 1, daily quests refresh, and the season number ticks up. Your tasks, streak, best streak, and lifetime clears carry over.
- **Sound** — Synthesised in the browser (no audio files). Toggle it from the HUD speaker button or **Menu**; the choice syncs with your account settings.
- **Reduced motion** — Respects `prefers-reduced-motion`: no confetti, no floating XP, overlay closes without a wait.
- **Language** — English and Persian (فارسی, RTL) from the gate or the HUD globe button; the choice is stored locally.

### Season pass rewards

Eight themes and seven titles recolor the whole interface; themes recolor and titles show on your player card. Anything you unlock stays re-equippable from **Loadout**. Crossing a tier auto-equips the new item for the tier; if a tier grants two things (Tier 12) both apply.

| Tier | XP | Reward |
| --- | --- | --- |
| 01 | 0 | Title **Rookie** · Theme **Volt** |
| 02 | 150 | Theme **Afterburner** |
| 03 | 300 | Title **Warm-Up Warrior** |
| 04 | 450 | Theme **Ultraviolet** |
| 05 | 600 | Title **Streak Builder** · Theme **Bloodmoon** |
| 06 | 750 | Theme **Cryo** |
| 07 | 900 | Title **Deep Focus** |
| 08 | 1,050 | Theme **Rose Metal** |
| 09 | 1,200 | Title **Boss Slayer** |
| 10 | 1,350 | Theme **Gold Rush** |
| 11 | 1,500 | Title **Unstoppable** |
| 12 | 1,650 | Title **Mythic** · Theme **Toxic** |

---

## Managing quests

- **Quest log filters** — `Open`, `Done`, `All`, plus open/done counts. `Clear done` removes completed quests and can be undone from the toast.
- **Complete / reopen** — Click the square checkbox. Reopening returns the quest to the list; clearing it again pays no extra XP or daily credit.
- **Edit** — Pencil button (or hover the row): change title, priority, and tags inline. `Enter` saves, `Esc` cancels.
- **Delete** — Trash button; removable items are restorable from the undo toast.
- **Empty lobby** — When nothing is open, the list shows a shortcut to add a quest or view cleared ones.
- **Reset Season** — In **Menu → Reset Season**, with a confirmation step. It starts a fresh season on your account (XP to 0, loot back to Volt/Rookie, quests and stats cleared) and increments the season number.

All user text is escaped before rendering; corrupt or hand-edited cloud data is sanitized on load (invalid quest ids/titles/priorities dropped or defaulted, tags capped at 4, unknown or still-locked loadout items fall back to defaults, quest count capped at 500).

---

## Verification

Last verified in this working tree:

- **Mocked-Firebase Playwright suites** (real app code running in headless Chrome against a routed mock of the exact pinned SDK modules `firebase-app.js`, `firebase-auth.js`, `firebase-firestore.js`, plus a mock Firestore that enforces owner-only access):
  - Gate: unconfigured config, `file://`, loading states, empty/invalid email, normalisation, sent step, 45 s resend cooldown, resend failure, send failures (network / rate limit / provider not enabled), error→code mapping, every EN/FA string, keyboard focus, no password/phone/PIN inputs.
  - Links: same-device auto sign-in, cross-device confirm step, wrong-email inline mismatch (code not consumed), expired/used/unknown links, retry after network failure, mismatched remembered email, URL parameter stripping, used link while signed in → cancel returns to the board.
  - Board: profile + todo document shapes, ordering, XP/streak/daily sync, delete, reload persistence, account modal, external sign-out, sign-out failure.
  - Errors: 800 ms loading state, fatal initial snapshot errors (`permission-denied` / `unavailable` / `unauthenticated`) with retry and sign-out, todo/meta write failures → banner → retry, dropped listener → banner → retry without data loss.
  - Isolation: two accounts in one browser, separate documents, cross-account read/write/delete/list rejected, account switch restores only the right board.
  - Legacy import: offer only on empty cloud boards, summary, dismiss, one-time marking, import contents/XP/season, untouched local data, skipped for non-empty boards.
  - Language/layout: FA + RTL on the gate and in the app, no horizontal overflow at 1440 / 768 / 390 / 320 px, screenshots reviewed for gate, sent, error, sync banner, import modal, account modal.
- **Real Firestore emulator** with the checked-in `firestore.rules`: unauthenticated requests denied; owner reads/writes/creates/deletes on `users/{uid}` and `users/{uid}/todos/{todoId}` allowed; another signed-in user denied on every read, list, create, update and delete of someone else's tree; arbitrary paths denied; bare `users/{uid}/todos` and non-`todos` subcollections denied.
- **Not yet verified live**: real Firebase email delivery and a click-through on `https://sam8500-h.github.io/grind-season/` need the real web config from the Console steps above (no Firebase project exists for this repo yet), and nothing has been pushed to GitHub from this working tree yet.

---

## Accessibility

- Semantic landmarks, labelled controls, visible focus rings, and polite/alert live regions for quest, tier, daily and sync events.
- The gate is a real step machine with focus moved to the relevant input or action button on every state change; the app shell is `inert` while the gate is up.
- Dialogs use native `<dialog>` with focus trapping, `Esc` to close, and backdrop click to dismiss; the tier-up overlay makes the app inert while open.
- On touch devices row actions stay visible and hit targets are enlarged (42 px HUD buttons, 38 px row actions, 36 px filters, and an expanded touch area around the checkbox).
- Layout adapts from wide desktops down to 320 px phones; the season pass becomes a horizontally scrollable track centered on your current tier.
- RTL uses logical properties (`css/rtl.css`), Persian digits, and LTR isolation for emails inside RTL text.

---

## Project layout

```
index.html            markup, SVG icon sprite, auth gate, dialogs, overlay
firestore.rules       owner-only Cloud Firestore security rules (publish in Console)
firebase.json         rules file + local emulator ports (no secrets)
css/
  fonts.css           Anton, Space Grotesk, JetBrains Mono + Vazirmatn/Lalezar (Persian) embedded as base64 WOFF2
  base.css            tokens, background, top bar, footer
  capture.css         quick capture, preview, filters, task rows, edit form
  side.css            player card, stats, weekly activity, daily quests, pass
  overlays.css        toasts, dialogs, loadout options, tier-up overlay
  account.css         auth gate, sync banner, import/account modals, lang pills
  themes.css          the 8 color themes (incl. Bloodmoon)
  rtl.css             right-to-left layout for Persian
  responsive.css      breakpoints, touch targets, reduced motion
js/
  i18n.js             EN + FA strings, plural rules, digits, RTL helpers
  config.js           constants, rewards, parsing, date helpers, sanitization, cloud serializers
  firebase-config.js  public Firebase web config (paste here) + pinned SDK version + app URL
  cloud.js            Firebase SDK adapter: modular v9+ API via dynamic import(); auth, Firestore, error mapping
  sync.js             CloudSync: snapshot merge, pending overlay, diff writes, retry
  effects.js          Web Audio synth, XP floats, confetti canvas
  store.js            in-memory state, cloud board load, day/season rollover, all game actions
  render.js           DOM references and render functions
  app.js              auth gate state machine, board lifecycle, legacy import, events, clock, init
assets/fonts/         source WOFF2 files for the embedded fonts
favicon.svg           app icon
```

Fonts are self-hosted and licensed under the SIL Open Font License (Anton, Space Grotesk, JetBrains Mono, Vazirmatn, Lalezar). `css/fonts.css` holds the base64 copies the page actually loads; if you swap a file in `assets/fonts/`, re-embed it there. The only network requests the page makes are the three pinned Firebase SDK modules from `www.gstatic.com`.
