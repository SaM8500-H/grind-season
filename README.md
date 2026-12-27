# GRIND SEASON

**NO ZERO DAYS.** A to-do list that plays like a game season pass.

Your quest log is front and center with an always-ready capture box: type what's on your mind, hit **Enter**, and get back to work. Every cleared quest pays XP, builds your streak, advances daily quests, and pushes you up a 12-tier season pass that unlocks new themes and titles.

No accounts, no backend, no build step. Everything lives in your browser.

**Live:** https://sam8500-h.github.io/grind-season/

---

## Run it

Double-click **`index.html`** — that's it. Everything is local and the fonts are embedded in CSS, so it works offline even straight from disk (`file://`), where browsers normally block external font files.

Prefer a local server?

```powershell
python -m http.server 8765 --bind 127.0.0.1
# then open http://127.0.0.1:8765/
```

Tested in current Chrome; uses standard ES2020, CSS custom properties, `<dialog>`, and the Web Audio API.

---

## Quick capture

The capture box at the top of the page is focused on load and stays focused after each add. You can either use the **POWER TAGS** buttons or type tokens directly in your text:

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
- **Sound** — Synthesised in the browser (no audio files). Toggle it from the HUD speaker button or **Menu**; the choice is remembered.
- **Reduced motion** — Respects `prefers-reduced-motion`: no confetti, no floating XP, overlay closes without a wait.

### Season pass rewards

Themes recolor the whole interface; titles show on your player card. Anything you unlock stays re-equippable from **Loadout**. Crossing a tier auto-equips the new item for the tier; if a tier grants two things (Tier 12) both apply.

| Tier | XP | Reward |
| --- | --- | --- |
| 01 | 0 | Title **Rookie** · Theme **Volt** |
| 02 | 150 | Theme **Afterburner** |
| 03 | 300 | Title **Warm-Up Warrior** |
| 04 | 450 | Theme **Ultraviolet** |
| 05 | 600 | Title **Streak Builder** |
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

---

## Data & privacy

Everything is stored under the `localStorage` key **`grind-season:v1`** on this device. Nothing is uploaded, and there is no analytics or third-party request. Loading is defensive: corrupt or hand-edited data is sanitized, unknown or still-locked loadout items fall back to defaults, and all user text is escaped before rendering.

- **Reset Season** — In **Menu → Reset Season**, with a confirmation step. It starts a fresh season (XP to 0, loot back to Volt/Rookie, tasks and stats cleared) and increments the season number.
- **Clearing site data** in your browser also wipes progress; there is no cloud backup.

---

## Accessibility

- Semantic landmarks, labelled controls, visible focus rings, and a polite live region (`#announcer`) for quest/tier/daily events.
- Dialogs use native `<dialog>` with focus trapping, `Esc` to close, and backdrop click to dismiss; the tier-up overlay makes the app inert while open.
- On touch devices row actions stay visible and hit targets are enlarged (42 px HUD buttons, 38 px row actions, 36 px filters, and an expanded touch area around the checkbox).
- Layout adapts from wide desktops down to 320 px phones; the season pass becomes a horizontally scrollable track centered on your current tier.

---

## Project layout

```
index.html            markup, SVG icon sprite, dialogs, overlay
css/
  fonts.css           Anton, Space Grotesk, JetBrains Mono embedded as base64 WOFF2
  base.css            tokens, background, top bar, footer
  capture.css         quick capture, preview, filters, task rows, edit form
  side.css            player card, stats, weekly activity, daily quests, pass
  overlays.css        toasts, dialogs, loadout options, tier-up overlay
  responsive.css      breakpoints, touch targets, reduced motion
js/
  config.js           constants, rewards, parsing, date helpers, sanitization, tier math
  effects.js          Web Audio synth, XP floats, confetti canvas
  store.js            state, persistence, day/season rollover, all game actions
  render.js           DOM references and render functions
  app.js              events, capture/editor logic, overlay queue, clock, init
assets/fonts/         source WOFF2 files for the embedded fonts
favicon.svg           app icon
```

Fonts are self-hosted and licensed under the SIL Open Font License (Anton, Space Grotesk, JetBrains Mono). `css/fonts.css` holds the base64 copies the page actually loads, so the app never needs a network request; if you swap a file in `assets/fonts/`, re-embed it there.
