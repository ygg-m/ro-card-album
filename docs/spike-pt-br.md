# M1 spike: pt-BR Locale source (20 cards)

Run on 2026-11-29 against Divine Pride, sampling every ~65th card of `card_data.json`.

## Findings

1. **The item API has no pt-BR.** `Accept-Language` is honoured only as a language family: `en`, `pt`, `es`, `ja` all return English; unrecognised values (`en-US`, `pt-BR`, `pt_BR`, `pt-br`) and no header return **Korean**. The `server` query param changes nothing. The API cannot supply pt-BR.
2. **PLAN assumption corrected:** default API responses are Korean today, not English. `Python Scripts/2 - Process Cards.py` sends no header, so re-running it would overwrite English names/descriptions with Korean. Send `Accept-Language: en` explicitly before any refresh.
3. **The website pages are localized.** `GET /database/item/<id>` with `Accept-Language: pt-BR` returns the bRO name in `<h1>` (e.g. "Carta Poring") and a pt-BR effect block. 16 of 20 cards had a pt-BR name that differs from English; 1 (Crux) is untranslated; 2 (27129, 31000) are Japanese-only items with no English or pt-BR text.
4. **pt-BR names are official bRO names, not translations of the English ones** (Hylozoist → "Carta Poltergeist", Fillia → "Carta Quimera Fillia", Essence of Evil → "Essência de SOR 2"). Fine for the Locale, but names cannot be derived from English.
5. **Scrape needs work:** names come HTML-entity-encoded (`Bafom&#xE9;`), and the effect extractor (first blue `<span>` up to the dashed rule) returned nothing for 8 of 20 cards. Parse the "Main info" description block properly.
6. **Rate limit:** about 1 request per 2.5 s is tolerated; faster hits HTTP 429. Scraping all 1,292 cards once is roughly 55 minutes.

## Verdict

pt-BR is feasible via page scrape, with a Locale file per language and an explicit fallback to English for missing entries (Japanese-only and untranslated cards). Not yet checked: monster drop rates (see PLAN §13.5).
