# RO Card Album

Static vanilla TypeScript app (Vite) that browses Ragnarök Online cards. Read [PLAN.md](./PLAN.md) for milestones and settled decisions, and [GLOSSARY.md](./GLOSSARY.md) for vocabulary. Use glossary terms (Card, Card Class, Socket Position, Suffix, Art, Source Monster, Card Album, Source, Locale) in code and UI; avoid the listed "Avoid" terms.

## Commands

- `npm run dev` — Vite dev server
- `npm run data` — rebuild `src/data/` from the raw JSON in `Python Scripts/` (then read `src/data/report.json`)
- `npm run art` — rebuild `src/assets/card/webp/` from the BMPs (needs Python + Pillow); run after adding Art
- `npm run build` — typecheck + production build to `dist/` (Firebase Hosting serves it)
- `npm run lint` / `npm run format:check` / `npm run typecheck` / `npm test` — all run in CI

## Layout

- `src/model/` — pure logic (filters, sorting, data types); unit-tested with Vitest (`*.test.ts` beside the source)
- `src/data/` — generated app data (cards, monsters, albums, maps, locales); never edit by hand
- `src/ui/` — DOM and the `<ro-card>` custom element
- `src/assets/` — game assets (committed on purpose; `card/original/*.bmp` is the Art source of truth)
- `Python Scripts/` — offline data refresh tool (Divine Pride + kRO GRF); not ported to TS

## Rules

- TypeScript `strict`; no frameworks.
- One milestone per branch/PR, small commits.
- Angular app lives on `main` until parity; do not port code blindly, use it as a design/CSS reference.
- Log an ADR in `docs/adr/` only for hard-to-reverse, surprising decisions.
