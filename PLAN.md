# RO Card Album — Rebuild Plan

Rebuild of the existing Angular 18 card viewer as a static vanilla TypeScript app. Vocabulary is defined in [GLOSSARY.md](./GLOSSARY.md).

## 1. Goals and non-goals

**Goals**

- Browse every card (1,292 today) as a grid; filter and search instantly.
- Card detail: effect, Socket Position, Class, Suffix, Sources (Source Monsters with maps/spawns, Card Albums), links to external databases.
- Consistent card design: Art cropped by the card mask, framed per Card Class.
- Locales: English base, pt-BR first, others later.
- Static site on Firebase Hosting. No backend.

**Non-goals (for now)**

- Accounts, collection tracking, prices.
- Per-Server card availability or drop rates (Locale only).
- Frameworks (Angular/React/Vue).

## 2. What already exists (reused, not rebuilt)

| Asset                        | Where                                                    | Notes                                                                                                         |
| ---------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Data pipeline                | `Python Scripts/`                                        | Divine Pride API + page scrape + kRO GRF extraction. Becomes an offline "refresh data" tool, not ported to TS |
| Card data                    | `Python Scripts/card_data.json`                          | 1,292 cards: name, description, class, socket position, suffix, element, sources                              |
| Monster / map / element data | `monster_data.json`, `map_data.json`, `element_map.json` |                                                                                                               |
| Art                          | `src/assets/card/{original,webp,webp-2x}`                | BMP originals, derived WebP, and 2x upscaled WebP                                                             |
| Card design                  | `src/assets/icons/card_mask*.png`, `bg_*.png`            | Backgrounds for 9 classes                                                                                     |
| Hosting                      | `firebase.json`, `.firebaserc`, `.github/`               | Site `rocardalbum`                                                                                            |
| Angular app                  | `src/app/`                                               | Reference for design and CSS until the new app reaches parity                                                 |

## 3. Stack decisions

| Area        | Choice                                                         |
| ----------- | -------------------------------------------------------------- |
| Language    | TypeScript, `strict: true`                                     |
| Build/dev   | Vite (vanilla-ts)                                              |
| UI          | Plain DOM + `<ro-card>` custom element + CSS custom properties |
| Data        | Committed JSON, validated with zod at build time               |
| Tests       | Vitest for logic, a few Playwright smoke tests                 |
| Lint/format | ESLint + Prettier                                              |
| Hosting     | Firebase Hosting (output path changes to Vite's `dist`)        |

Work happens on a new branch. Angular stays on `main` until parity. Game assets stay committed (they are the product); the project is fan-made and non-commercial, with credits in the README. Unused assets get pruned.

## 4. Data and Locales

- `cards.json`: language-neutral. id, aegisName, class, socketPosition, suffix, element, sources, dateAdded, art.
- `locales/<lang>.json`: `{ id → { name, description } }`, loaded on demand. `en` is the base, `pt-BR` first.
- UI strings in a separate dictionary. Locale chosen by `?lang=` and remembered in localStorage.
- Monsters and maps are also language-neutral JSON with their own locale files.

```ts
type CardClass =
  | 'normal'
  | 'mvp'
  | 'boss'
  | 'sealed'
  | 'essence'
  | 'book'
  | 'event'
  | 'collab'
  | 'old'
  | 'enhanced'
  | 'morocc';

interface Card {
  id: number;
  aegisName: string;
  class: CardClass;
  socketPosition: string;
  suffix?: string;
  element?: { name: string; level: number };
  sources: Source[];
  dateAdded: string;
}
type Source =
  { kind: 'monster'; monsterId: number } | { kind: 'item'; itemId: number; chance: number }; // Card Album
```

**Known data gaps (to settle in M1)**

- `book` cards (9) have untranslated Korean names, and `old` cards are ordinary-looking cards. Neither class has a background (only 9 of 11 classes do). Both get a normal frame with a badge for now.
- No monster drop rate appears in `monster_data.json` or `card_data.json`. Rates need to come from the Divine Pride monster API or page scrape. If unavailable, the "Dropped by" list ships without rates.
- Current text language comes from default API calls (no language/server header), and appears to be English.

## 5. Card design

- Layers: class background → masked Art → title → Socket Position badge → effect text.
- Reuse existing `card_mask*.png` and `bg_*.png`. Add CSS/SVG elements only where the rasters fall short at large sizes.
- `<ro-card card-id size="sm|lg">` shared by grid and detail.
- Deliverable: `/lab.html` rendering ~12 diverse cards (one per class where possible) at 3 sizes.

## 6. Milestones

**M0 — Foundation**: new branch, strip Angular, scaffold Vite + TS strict, ESLint, Prettier, Vitest, CI (lint, typecheck, test), `CLAUDE.md`, Firebase config updated.

**M1 — Data audit and Locales**

- Spike: fetch 20 cards with the pt-BR language header from Divine Pride. Confirm names and descriptions are usable.
- Write the zod schema and a normalizer from `card_data.json` to `cards.json` + `locales/en.json`. Add `pt-BR`.
- Tests: counts, no missing names, all Source Monster ids resolve, every card has Art.
- Done when: `npm run data` yields validated, typed JSON.

**M2 — Card design prototype**: `<ro-card>` and the lab page. Done when 12 sample cards look consistent at 3 sizes.

**M3 — Album**: lazy or virtualized grid; filters (text, Card Class, Socket Position, element); sorting; URL-synced state; keyboard navigation. Pure filter logic in `model/`, unit-tested.

**M4 — Card detail**: route `#/card/4001`; large card, properties, "Dropped by" (Source Monsters with maps and spawns), "Found in" (Card Albums), external links; Source Monster page with a reverse index.

**M5 — Polish**: responsive, dark mode, accessibility, image optimization, language switcher, asset pruning.

**M6 — Ship**: Firebase deploy workflow on the new build, SPA rewrite check, README with credits and legal note.

## 7. Working agreement

- One milestone per branch/PR; small commits.
- Data shape first, then UI; prototype risky parts (Locale spike, masking).
- Decisions are logged in `docs/adr/` only when hard to reverse and surprising.

## 8. Settled decisions

1. Rewrite in vanilla TS + Vite on a new branch, porting existing CSS.
2. Keep Divine Pride + kRO data. Python scripts remain as an offline refresh tool.
3. Locales, not Servers: English base, pt-BR first, more later.
4. Reuse existing masks and class backgrounds.
5. Firebase Hosting.
6. Keep committing game assets; prune unused ones.
7. Sources are monsters and Card Albums.

## 9. Filters and sorting (settled)

- **Filters:** text search (name and effect, in the active Locale); Card Class; Socket Position; Source Monster element; Source Monster (pick one monster, see all its cards); Source kind (dropped by a monster / found in a Card Album); suffix; "has effect keyword" chips (for example Crit, ATK, MaxHP) derived from effect text where reliable.
- **Sorting:** id (default); name; date added (newest first); Card Class.
- **Deferred:** filtering by map, stat ranges, and anything needing parsed effect numbers.
- All state lives in the URL query string, so views are shareable.

## 10. Assets (settled)

- **Card Art:** `src/assets/card/original/*.bmp` is the source of truth (1,308 files, 198 MB). `card/webp` (derived) and `card/webp-2x` (Real-ESRGAN 2x upscales, shown when the "upscaled Art" settings are on) are committed. `card/jpg` and `card/upscale` (2.5 GB of Real-ESRGAN tooling) are gitignored; `npm run art` builds `webp-2x` from the latter when present.
- **Sprites** (`sprites/monster`) and **items** (`items`) are used by the old app and kept for Source Monsters and Card Albums.
- **Maps** (72 MB): kept. Card detail shows where a Source Monster spawns, using the map images.
- **Risk:** the grid loading BMPs at about 150 KB each is heavy. Lazy-load them. If the grid is slow, derive small WebP thumbnails at build time and keep the BMPs as the source (not committed).

## 11. Detail view (settled)

A route (`#/card/4001`), not a modal.

## 12. Still open

Nothing blocking. Grilling is complete.

## 13. Handoff: start here in a new session

1. Read this file and [GLOSSARY.md](./GLOSSARY.md); use the glossary terms in code and UI.
2. Run `git config --global --add safe.directory D:/GitHub/ro-card-viewer` if git reports "dubious ownership".
3. Untrack the gitignored assets: `git rm -r --cached src/assets/card/jpg src/assets/card/upscale` (the gitignore only affects untracked files).
4. Start M0 on a new branch (for example `rebuild/vite-ts`). Do not delete Angular code on `main`.
5. In M1, begin with the pt-BR spike (20 cards) and look for monster drop rates before designing "Dropped by".
6. `.gitignore` already ignores `Python Scripts/`, so the data pipeline and `card_data.json` are not in version control. Decide in M1 whether to commit the scripts and the source JSON (recommended, since the data is the product), and back them up first.
