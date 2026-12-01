# RO Card Album

A browsable album of every Ragnarök Online card: search and filter the Album, then open a card to see its effect, Socket Position, and where to get it (Source Monsters with spawn maps, Card Albums). Available in English and Brazilian Portuguese, with a light and a dark theme. A settings panel in the sidebar controls Card sizes, which Card layers show, upscaled Art, and the 3D tilt or glow on the detail Card. Settings are stored on the device only.

Fan-made and non-commercial. See [Credits and legal](#credits-and-legal).

## Run it

```
npm install
npm run dev
```

| Command                                                | What it does                                                           |
| ------------------------------------------------------ | ---------------------------------------------------------------------- |
| `npm run dev`                                          | Vite dev server. `/lab.html` shows the card design prototype.          |
| `npm run build`                                        | Typecheck, then build to `dist/` (what Firebase Hosting serves).       |
| `npm run lint` / `format:check` / `typecheck` / `test` | The same checks CI runs.                                               |
| `npm run data`                                         | Rebuild `src/data/` from the raw JSON in `Python Scripts/`.            |
| `npm run art`                                          | Rebuild `src/assets/card/webp/` from the BMPs (needs Python + Pillow). |

The app is plain TypeScript (`strict`) with Vite and no framework. Read [PLAN.md](./PLAN.md) for the milestones and decisions, and [GLOSSARY.md](./GLOSSARY.md) for the vocabulary (Card, Card Class, Socket Position, Source, Locale, and so on).

## How it is organized

- `src/model/`: pure logic (filtering, sorting, URL state, formatting, translations), unit-tested with Vitest.
- `src/ui/`: the DOM, including the `<ro-card>` custom element.
- `src/data/`: generated app data. Never edit by hand; run `npm run data`.
- `src/assets/`: game assets. `card/original/*.bmp` is the Art source of truth; the app shows the WebP files derived from it (`card/webp`, plus `card/webp-2x` for upscaled Art).
- `Python Scripts/`: the offline data refresh tool (Divine Pride and the kRO client files). It is not part of the build.

## Refreshing the data

1. Run the scripts in `Python Scripts/` to update the raw JSON.
2. `npm run data`, then read `src/data/report.json` for anything the normalizer could not fix.
3. New card Art: add the BMP to `src/assets/card/original/`, run `npm run art`.
4. `npm test` fails if a card is missing its Art, WebP or a map image.

## Deploying

Hosting is Firebase Hosting (project `ro-card-album`, site `rocardalbum`), serving `dist/`.

- Pushes to `main` run lint, typecheck, tests and a build, then deploy to the live channel.
- Pull requests get a preview channel.
- The deploy needs the repository secret `FIREBASE_SERVICE_ACCOUNT_RO_CARD_ALBUM`.
- The app uses hash routes (`#/card/4001`), so no server rewrite is needed: an unknown path is a real 404.
- Assets under `/assets/` are cached for a year (their file names are hashed); HTML is always revalidated.

To deploy by hand: `npx firebase-tools deploy --only hosting`.

## Credits and legal

This is an unofficial fan project. It is not affiliated with, endorsed by, or sponsored by Gravity Co., Ltd., or any Ragnarök Online publisher or operator.

- **Ragnarök Online** and its characters, card illustrations, icons, sprites and map images are the property of their owners (Ragnarök Online © Gravity Co., Ltd. and Lee Myoungjin). They appear here for fan, non-commercial, informational use only. The card Art comes from the Korean client.
- **Card, monster, drop and map data** comes from [Divine Pride](https://www.divine-pride.net/), a community database. Thank you to the people who maintain it. Every card page links back to it.
- The source code of this app is provided as is, with no warranty.

If you are a rights holder and want something removed, please open an issue and it will be taken down.
