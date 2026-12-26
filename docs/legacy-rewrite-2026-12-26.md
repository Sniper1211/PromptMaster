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

## Update — Seedream 5.0 Flash retry (2026-12-26 13:45)

- User reported activating Seedream 5.0 Flash. Listed Ark models: `doubao-seedream-5-0-flash-260915` is Published.
- Tried `--model doubao-seedream-5-0-flash-260915` twice (30s apart): **403 AccessDenied** ("The request failed because you do not have access to the requested resource"), NOT 429. Alias `doubao-seedream-5-0-flash` → 404 InvalidEndpointOrModel.NotFound.
- Current `ARK_API_KEY` account from the earlier 429 message: **2101920480**; `.env` ARK_IMAGE_MODEL is still `doubao-seedream-4-0-20260415` (left unchanged).
- Need user to confirm: 5.0 Flash activated on the **same account (2101920480)**, **same project**, **cn-beijing region**, and the API key belongs to that project. After access is fixed, regenerate 5 photoreal covers (259/515/262/319/523) and replace the typographic fallback.
- Local typographic covers remain in `local/legacy-covers-2026-12-26/` (259.jpg, 515.jpg, 262.jpg, 319.jpg, 523.jpg, contact-sheet.jpg); currently live on the 5 rewritten pages.
- Weekly auto-publish on 2026-12-28 needs a working cover path: fix 5.0 Flash access, or accept local typographic fallback / reused covers.

## Update — Seedream 5.0 Flash access fixed; now 429 Safe Experience limit (2026-12-26 14:05)

- User fixed access. `doubao-seedream-5-0-flash-260915` now returns 400 only for `sequential_image_generation` (parameter unsupported by 5.0 Flash); patched `scripts/generate-seedream-image.mjs` to omit that parameter for Flash models.
- Retried: **429 SetLimitExceeded** — account 2101920480 reached the set usage limit for `doubao-seedream-5-0-flash`; message says the model service is paused and asks to adjust/close "Safe Experience Mode" in Model Activation.
- `.env` ARK_IMAGE_MODEL switched to `doubao-seedream-5-0-flash-260915` (was 4.0).
- No image generated yet; typographic covers remain live. After quota is adjusted, generate 5 photoreal covers (259/515/262/319/523), review, replace and verify.

## Update — Seedream 5.0 Flash covers generated & replaced (2026-12-26 20:06)

- After access/quota fix: direct REST with `doubao-seedream-5-0-flash-260915` succeeded for all 5 covers (259/515/262/319/523), 2K 16:9, `watermark=false`, 0.5–0.7 MB jpg.
- Local: `local/seedream5-covers/<id>.jpg`, `contact-sheet.jpg`; metadata JSON alongside.
- Ark CLI note: `arkcli resources list --modality image` shows only endpoint `ep-20261212222448-54mkx` (seedream-4-0-ep). `arkcli +gen --model doubao-seedream-5-0-flash-260915` is rejected on platform profile because it requires an ep-* endpoint; no 5.0 Flash endpoint exists. Generation therefore used the direct model-ID REST path after confirming model supports 2K / not sequential generation.
- Replaced live covers via `publish-generated-images --apply --replace --dir local/seedream5-covers`: 5/5 uploaded, production og:image verified, commit `38644a7`.
