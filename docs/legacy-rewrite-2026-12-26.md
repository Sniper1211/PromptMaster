# Legacy video prompt rewrites — 2026-12-26

Trigger: GSC 7d (Dec 18–24) still showed 14 of 25 clicks going to legacy/noindex imported video pages. Selected the 6 with clicks:

| ID | Title | EN words | Guides |
|---|---|---:|---|
| 319 | John Wick Style Action Scene Prompt | 1,356 | video-camera-movement-vocabulary; video-prompt-timeline |
| 259 | Live-Action Anime Battle Prompt: Cinematic Combat Sequence | 1,312 | video-continuity-mistakes; video-prompt-timeline |
| 515 | Supernatural Teacher vs Demon Animation Prompt (Seedance 2) | 1,224 | character-consistency-prompts; video-continuity-mistakes |
| 463 | ASCII Art Prompt: Turn Any Subject into Clean Monospaced Art | 1,335 | text-rendering-ai-images; chalkboard-whiteboard-explainer-art-prompts |
| 523 | Epic Cinematic Ninja Fight Scene | 1,415 | video-camera-movement-vocabulary; first-last-frame-continuity |
| 262 | Grok Imagine Image-to-Video Prompt: Handheld Fight Scene | 1,321 | image-to-video-vs-text-to-video; first-last-frame-continuity |

- Source attribution preserved (`source_link` from original imported prompt; `__index` override like 168/492).
- Each: original bilingual prompt + 5-section EN/ZH editorial; `verify:adsense` 29/29; sitemap 270 → **282**; flagships 51 → **57**.
- Covers: Seedream 429 usage limit (doubao-seedream-4-0). Instead of keeping legacy IP covers (259 Goku/Vegeta; 515 Gojo/Sukuna), generated 5 original typographic covers with Pillow (259/515/262/319/523) and uploaded replacing old ones; 463 kept its abstract cover.
- Commit `ac164e8`. Near-page-one guide changes were included in the same commit/total.
- GSC: requested indexing for 1797862556412; 168 still old crawl 12/13 noindex; 1797300000003 indexed.
- Script: `scripts/rewrite-legacy-prompts.mjs` (idempotent-ish: re-run same batching is safe for DB/editorial/guide links; asserts no duplicate titles).
