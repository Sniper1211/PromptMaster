# PentaPrompt AdSense Readiness Verification (2026-12-15, second pass)

Command: `npm run verify:adsense` → **29/29 checks passed (0 failed)**.

## Local build audit (dist/ + public/sitemap.xml)

| Check | Result |
|---|---|
| Policy pages no-JS full text | privacy 3453, terms 3164, editorial 2617, copyright 2218, about 1933, contact 1108 chars |
| Privacy AdSense/cookie disclosure | present |
| Contact email visible | `mailto:busivaa+pentaprompt@gmail.com` present |
| About who/why/source | present |
| Flagship editorials | 60/60 (40 flagship + 168 + 492 + 5 GSC-driven prompts + Commentariat + 6 auto-published + 6 rewritten legacy video prompts) |
| Flagship pages ≥800 EN words | 60/60, min 805 |
| Risky/non-flagship samples noindex | 10, 11, 12, 18, 13 all noindex |
| `/zh` not blanket noindex | `/zh/prompt/34` = index |
| Sitemap | 288 URLs: prompts 120, guides 126 |
| Guides index | 63 unique links |
| Deep guides ≥1500 EN words | **63/63**, min 1509, max 1760 |
| Guides with 3–5 prompt links | 63/63 (min 3) |
| Legacy thin guides | 0 |
| All guide pages indexable | 0 non-index |
| Thin URL share | 0/288 = 0.0% (<20%) |
| Guide example images | 126 figures across 63 guides (2 each, reused covers, no new generation) |

## Production spot checks (https://pentaprompt.com)

- `/privacy` no-JS 3455 chars; `/contact` contains `mailto:busivaa+pentaprompt@gmail.com`.
- `/prompt/34` = index, 805 words; `/zh/prompt/34` = index; `/prompt/13` & `/prompt/10` = noindex.
- `/guides` lists 63 guides; sitemap 248 URLs.
- Guide examples live on `/guides/*` (2 `<figure>` each, external cover images 200).
- Legacy `?lng=` cross-language 301s live: `/prompt/292?lng=zh` → `/zh/prompt/292?lng=zh` (200, one hop); `/?lng=zh` → `/zh?lng=zh` (200, one hop); `/zh/prompt/34?lng=en` → `/prompt/34?lng=en` (200). No redirect loop.
- ads.txt 200 (59 bytes); robots.txt 200 with AdsBot/Mediapartners Allow.

## Ninth sprint (2026-12-28): weekly auto-publish #2

- Ran weekly auto-publish; 3 original bilingual prompts published (commit `6f961f4`):
  - `1798417858060` Hip-Hop Verse Writing Prompt: Story, Rhyme and Performance (FUN; 1,377 EN words; guides prompt-engineering-workflow, art-direction-prompts).
  - `1798417858061` Lyrics-to-Melody Composer Prompt: Chords, Form and Hook (ART; 1,302 EN words; guides prompt-iteration-debugging, evaluating-ai-output).
  - `1798417858062` SaaS Landing Page Builder Prompt: Copy, Structure and CTAs (BUSINESS; 1,342 EN words; guides saas-landing-page-copy-prompts, marketing-campaign-angles).
- Original candidates were generic role prompts with misclassified categories (Rapper→MARKETING, Composer→PHOTOGRAPHY, SaaS→SEO); rewritten into concrete task prompts and re-categorized. `source_link` NULL; 5-section EN/ZH editorial; 3 new Seedream 5.0 Flash 16:9 covers; 6 guide prompt links; sitemap 288 (prompt 120); flagships 60; verify 29/29.
- Fixed auto-publish prompt-link scanner to read `guides` arrays (guides-batch files), enabling saas-landing-page-copy-prompts/marketing-campaign-angles backlinks.
- GSC request indexing not automated; sitemap updated.

## Eighth sprint (2026-12-26): rewrite 6 legacy video prompts + near-page-one guide targeting

- Rewrote and indexed: 319 John Wick Style Action Scene, 259 Live-Action Anime Battle, 515 Supernatural Teacher vs Demon, 463 ASCII Art Prompt, 523 Epic Cinematic Ninja Fight Scene, 262 Grok Imagine Image-to-Video. All now `index`, with 5-section bilingual editorial, source_link attribution kept, 2 guide links each; EN pages 1,224–1,415 words; sitemap 282, prompt URLs 114, editorials/flagship 57.
- Covers: Seedream returned 429 (account usage limit); did not reuse legacy IP covers. Five original typographic covers generated locally with Pillow and uploaded replacing old covers (259/515/262/319/523); 463 kept its abstract line-art cover. No new Seedream cost.
- Near-page-one targeting: `seo-content-brief-prompts` title/desc now lead with “What Prompts Create Strong SEO Briefs?”, new H2 + FAQ with exact phrase, homepage featured (8); `product-retouching-prompts` zh description + FAQ “精修产品提示词怎么写？”, `ai-dashboard-review-prompts` exact full Chinese query in FAQ + added FAQ. 
- GSC: requested indexing for 1797862556412 (Mock Interview; discovered); 168 still awaiting recrawl (last crawl 12/13, noindex snapshot); 1797300000003 now indexed.
- Commits: `ac164e8` (rewrites + near-page targeting + covers); verify:adsense 29/29 after changes.

## Seventh sprint (2026-12-21): first end-to-end automatic weekly publish

- Cadence changed: daily 3 → **weekly 3** (Monday 08:30 Asia/Shanghai; next 2026-12-28). Monthly discovery text aligned.
- 3 original prompts auto-published from the 2026-12-21 candidates (IDs, covers, editorial, guides, build, verify, deploy):
  - `1797862556411` YouTube Transcript Analyst: Structure, Claims & Retention (VIDEO; 1,279 EN words; guides: evaluating-ai-output, prompt-engineering-workflow).
  - `1797862556412` Mock Interview Coach Prompt: Role-Specific Questions & Scorecard (BUSINESS; 1,256 EN words; guides: writing-prompts-audience-tone, how-to-write-better-ai-prompts).
  - `1797862556413` Vintage Botanical Illustration Prompt Generator (ART; 1,374 EN words; guides: image-prompt-anatomy, midjourney-prompt-structure).
- 3 new Seedream 16:9 covers generated + uploaded to R2; 3 prompt insertions with source_link NULL; 3 editorials merged (51 total); 6 guide prompt links added; sitemap 270 (prompt 102).
- New pipeline `scripts/auto-publish-prompts.mjs` (npm `publish:auto`): validate → DB upsert → editorial/flagship → guide links → compile → cover import/upload → build → verify:adsense → commit/push → production poll. Stops before commit on any validation/build/verify failure.
- Failure found + fixed: compile-guide-expansions capped prompt links at 5 while verify allows 3–6 (3 guides got rejected to thin); cap aligned to 6. compile-guide-examples hit a transient DB disconnect; retried once successfully; script now retries once.
- Final commit `7d6f28e` (after syncing the YouTube final wording; first 153b7bb). verify:adsense 29/29; sitemap 270.

## Sixth sprint (2026-12-17/18): Commentariat prompt, 7-day GSC review, related-guide relevance

- New prompt `/prompt/1797520906937` (Industry News Opinion Column Prompt; WRITING) inserted via local publish-drafts, editorial merged; 1,335 EN words, indexable, in sitemap, linked from `writing-prompts-audience-tone`; sitemap 264, prompt URLs 96; flagship/editorials 48.
- 7-day GSC (Dec 9–15): 8 clicks / 2,827 impressions; indexable pages 4 clicks / 427 impressions, legacy/noindex 4/2,400; `/zh/prompt/114` alone 2,050 impressions (72.5%, 0 clicks). Visible query rows only 2 clicks / 141 impressions (GSC anonymises). See `docs/gsc-indexable-report-2026-12-18.md` and `docs/gsc-queries-7day-2026-12-18.csv`.
- Related guides: new `getRelatedGuides()` scores shared prompt links, collection and category; guide pages now prerender 4 relevant guide links (no JS needed), and `GuideArticlePage` uses the same helper.
- `/guides/reference-image-prompting` optimised for its 7-day position-12 opportunity: title `Reference Image Prompts: Keep Style & Composition Consistent` (60 chars), description 153 chars; added to homepage featured (now 7) and photography hub (now 5 guides); 4 static related-guide links + prompt 16 backlink remain.

## Fifth sprint (2026-12-16): internal links, 492 rewrite, GSC audit tooling

- `/prompt/492` (Warrior's Maniacal Transformation into a Villain, imported video, matches 24h query `maniacal transformation`): rewritten as indexable flagship video page with 689-word editorial (EN 962 words total, ZH editorial 558+ Han chars), `__index` override, source attribution; linked with `cinematic-storyboard-grid-prompts` (6 prompt links).
- Internal links (prerendered, no-JS visible): homepage featured guides 6 (how-to, on-page SEO, dashboard, product retouch, SEO conversion, prompt engineering workflow); each of 8 category hubs links 4 related guides; home + 8 hubs now pass static links to guides.
- `how-to-write-better-ai-prompts` gained an H2/FAQ targeting `how to structure prompts for better AI outputs` (1,724 EN words) and remains homepage-featured.
- Added `npm run gsc:report` (`scripts/gsc-indexable-report.mjs`): splits a GSC Pages CSV into in-sitemap (indexable) vs legacy/noindex pages and computes indexable clicks/impressions/CTR.
  - Baseline from 2026-12-15 28-day export against current sitemap: indexable pages = homepage 9 clicks + `/prompt/168` 14 clicks = **23 clicks / 253 impressions**; legacy/noindex pages = 13 clicks / 27,782 impressions; guides/new prompts = 0 clicks in that window (recrawl pending).
- Submission: sitemap 262 (prompts 94, guides 126, hubs 16, collections 10, static 16); verify 29/29.

## Fourth sprint (2026-12-15 afternoon): query-driven prompt pages + 168 rewrite

- New original prompt pages (all indexable, `source_link` null):
  - `1797300000001` AI Dashboard Review Prompt — 1,235 EN words; links to `ai-dashboard-review-prompts`; preview reuses prompt 4 cover.
  - `1797300000002` Product Retouching Prompt for E-commerce Packshots — 1,258 EN words; links to `product-retouching-prompts`.
  - `1797300000003` On-Page SEO Prompt — 1,309 EN words; links to `on-page-seo-prompts`.
  - `1797300000004` Shared Family Bookkeeping App Prompt — 1,244 EN words; links to `coding-prompts-spec-first`.
  - `1797300000005` Support Reply Prompt: Predict the Next Question — 1,284 EN words; links to `customer-support-reply-prompts`.
- Prompt 168 (`South Indian Movie Scene Prompt`): rewritten as an indexable flagship video page with original editorial (EN 962 words total, incl. 689-word editorial; ZH editorial 558 Han chars), keeping source attribution. Added reserved `__index` tag override for `source_link` imports; `__index` hidden from UI; sitemap includes 168; guide `video-continuity-mistakes` links to 168.
- Guide prompt links updated: dashboard 5, retouch 6, on-page SEO 6; prompt→guide links automatically show the new prompt pages.
- Sitemap: 260 URLs (prompts 92, guides 126, hubs 16, collections 10, static 16).
- Candidate workflow: weekly discovery merged to monthly (1st 09:00); new daily shortlist task 08:30 runs `scripts/daily-prompt-picks.mjs`; discovery now exports `pool.csv` (684 safe candidates) and daily picks rotate 3/day with a state file (no repeats).

## Third content sprint (2026-12-15 afternoon)

- Added 3 query-targeted guides (GSC-driven):
  - `ai-dashboard-review-prompts` — targets Chinese dashboard-review query (41 impressions, position 7.41); 1,828 EN words, 1,188 ZH chars, 7 sections, 4 prompt links.
  - `product-retouching-prompts` — targets `精修产品提示词` (10 impressions, position 2.30, 0 clicks); 1,777 EN words, 1,178 ZH chars, 8 sections, 5 prompt links.
  - `on-page-seo-prompts` — targets on-page SEO cluster (59 impressions, positions 49–75); 1,860 EN words, 1,187 ZH chars, 7 sections, 5 prompt links.
- Every guide has 2 example images (126 total across 63 guides) + 3–5 prompt links.
- Added **prompt → guide** internal links on prompt detail pages and prerender: `getGuidesForPrompt` prioritises the 23 new guides and shows up to 8 relevant guides. Example: prompt 9 now links to dashboard + on-page SEO guides; prompt 1768754003597312 links to product-retouching; prompt 4 links to dashboard guide.
- Sitemap: 248 URLs (prompts 80, guides 126, hubs 16, collections 10, static 16); thin URL share 0%.

## Second-wave changes (2026-12-15)

- Expanded remaining 20 legacy guides: all 60 guides now ≥1500 English words (article body min 1509, max 1760); each 3–5 prompt links.
- Added 2 example images per guide using existing prompt covers (120 total; no new image generation).
- GSC analysis recorded in `docs/gsc-analysis-2026-12-15.md`: top GSC pages are imported VIDEO prompts already noindex; `/zh/prompt/114` = 4,663 impressions / 0 clicks (89% of impressions); legacy `?lng=zh` cross-language 301s added and loop bug fixed.
- AdSense rejection screenshot reviewed: generic "content insufficient / low quality", no specific policy violation; no resubmission.

## Known gaps / pending external inputs

1. No new inline screenshots generated beyond reused prompt covers; guide examples are existing library covers linked back to prompt pages.
2. GSC data (Dec 6–12) predates the Dec 14–15 deploy; recheck in 2–4 weeks.
3. Still need from user: GSC Queries tab, Pages indexing report, Sitemap status, 28-day/3-month views.
4. AdSense not resubmitted; wait for recrawl + natural clicks.
