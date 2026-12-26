# PentaPrompt GSC review — 2026-12-26

Source: Google Search Console in Chrome (read-only), export zip `~/Downloads/pentaprompt.com-Performance-on-Search-2026-12-26.zip` (7d) and `...(1).zip` (28d).
Saved CSVs: `docs/gsc-queries-7day-2026-12-26.csv`, `docs/gsc-pages-7day-2026-12-26.csv`, `docs/gsc-queries-28day-2026-12-26.csv`, `docs/gsc-pages-28day-2026-12-26.csv`; indexable split in `docs/gsc-indexable-report-2026-12-26.md`.

## 1. Headline trends

| Period | Clicks | Impressions | CTR | Avg position | Notes |
|---|---:|---:|---:|---:|---|
| 7d: Dec 18–24, 2026 | **25** | **1,290** | **1.9%** | 9.2 | GSC overview |
| 7d: Dec 9–15, 2026 | 8 | 2,727 | 0.3% | 7.1 | previous snapshot |
| 28d: Nov 27–Dec 24, 2026 | **57** | **10,100** | **0.6%** | 6.8 | GSC overview |
| 28d: Nov 18–Dec 15, 2026 | 36 | 28,035 | 0.1% | ~5.6 | previous snapshot |

- 7d clicks ×3.1 (8 → 25), CTR 0.3% → 1.9%, while impressions fell 53% because legacy noindex pages left the index.
- 28d clicks +58% (36 → 57), CTR 0.1% → 0.6%, impressions −64% (28,035 → 10,100).
- 7d page CSV: 25 clicks / 1,662 impressions (229 URLs). **Indexable pages: 11 clicks / 1,321 impressions (113 pages, CTR 0.83%)**; legacy/noindex: **14 clicks / 341 impressions (116 pages)**. Previous 7d: indexable 4 / 427, legacy 4 / 2,400.
- 28d page CSV: 57 / 10,762; indexable **32 clicks / 2,317** (138 pages, CTR 1.38%), legacy 25 / 8,445.
- `/zh/prompt/114` (2,050 impressions in the previous 7d) is **absent from the 7d page export**; it remains in the 28d export (7,161 impressions) from earlier days. `/zh/prompt/368` and `/prompt/253?lng=zh` are also absent from 7d. This is the expected result of the noindex cleanup.

## 2. Indexing report (GSC, last updated 2026/12/21)

Totals: **946 indexed** (was 1,199 on Dec 11), **2,520 not indexed** (was 2,321; GSC top count; the 9 reason rows below sum to 2,516 — a 4-row discrepancy in GSC's own display).

| Reason (not indexed) | Dec 11 | Dec 21 | Δ |
|---|---:|---:|---:|
| Duplicate, user-selected canonical not chosen | 810 | 809 | −1 |
| Page with redirect | 778 | 762 | −16 |
| Excluded by noindex | 166 | **658** | **+492** |
| Alternate page with proper canonical | 86 | 130 | +44 |
| Soft 404 | 13 | 15 | +2 |
| Not found (404) | — | 2 | new |
| Crawled – not indexed | 123 | 115 | −8 |
| Duplicate, Google chose different canonical | 9 | 5 | −4 |
| Redirect error | 0 | 0 | 0 |
| Discovered – not indexed | 336 | **20** | **−316** |
| **Total** | **2,321** | **2,516** (header 2,520) | +195 |

Reading: indexed count falling from 1,199 toward the intended set (sitemap 270) is expected; noindex exclusion rising is the old thin/imported URLs being recrawled and correctly excluded; "discovered – not indexed" collapsed 336 → 20, so the sitemap is being processed. Indexed 946 is still far above 270 — cleanup is in progress, not finished. Recheck after the next index report update (watch the "last updated" date).

## 3. URL inspection (read in GSC, Dec 26)

| URL | Status |
|---|---|
| `/prompt/1797862556411` (YouTube Transcript Analyst, auto-published 12/21) | **Indexed** |
| `/prompt/1797862556413` (Vintage Botanical Illustration, auto-published 12/21) | **Indexed** |
| `/prompt/1797862556412` (Mock Interview Coach, auto-published 12/21) | **Discovered – not indexed** |
| `/prompt/1797300000003` (On-Page SEO Prompt) | **Indexed** (was discovered on Dec 16) |
| `/prompt/168` | **Not indexed — excluded by noindex**; last crawl **2026-12-13 13:50:35**; request already submitted ("再次提交请求"); live page is now `index, follow` and in sitemap (verified by curl) — Google has not recrawled since the Dec 15 rewrite |
| `/prompt/492` | Indexed; 7d 9 impressions, 28d 31 impressions / 1 click; query `maniacal transformation` 7d 7 impressions (pos 5.86) |

## 4. 7-day queries (visible rows; sorted by impressions)

92 query rows visible, summing only 6 clicks / 383 impressions (GSC anonymises the rest; coverage improved from 141/2,727 last time).

| Query | Imp | Clicks | Pos |
|---|---:|---:|---:|
| pentaprompt | 139 | 0 | 1.83 |
| 精修产品提示词 | 19 | 0 | 13.95 |
| datenanalyse prompts | 18 | 0 | 58.17 |
| 我想让ai帮我检查我做的看板，我需要给他什么提示词 | 16 | 0 | 11.75 |
| what prompts create strong seo briefs? | 11 | 0 | 7.45 |
| panprompts | 8 | 4 | 2.75 |
| panoramic character | 8 | 0 | 6.5 |
| ascii art prompt | 7 | 0 | 5.86 |
| maniacal transformation | 7 | 0 | 5.86 |
| pan prompt | 7 | 0 | 6.29 |
| how to write better ai prompts | 7 | 0 | 7.86 |
| photography p | 7 | 0 | 9.14 |
| prompt-driven seo | 7 | 0 | 54 |
| create an exploded food infographic | 6 | 0 | 9.33 |
| pow photography | 5 | 0 | 61.4 |
| on page seo prompt | 4 | 0 | 21.25 |
| on page seo prompts | 4 | 0 | 22.75 |
| prompt response | 4 | 0 | 52.75 |
| prompt storage | 4 | 0 | 63.75 |
| seo content prompt | 2 | 0 | 29 |

Notable: `how to write better ai prompts` **61.83 → 7.86** (also 1d 7i; 28d 23i pos 48.65); `on page seo prompt` 54.75 → 21.25; `on page seo prompts` 44.5 → 22.75; `seo content prompt` 43.4 → 29; `prompt-driven seo` 72.5 → 54; `maniacal transformation` 2i → 7i at pos 5.86; brand `pentaprompt` 14.71 → **1.83** with 139 impressions (0 clicks). `datenanalyse prompts` 18i but pos 58 still.

## 5. 7-day pages (top)

| Page | Imp | Clicks | Pos |
|---|---:|---:|---:|
| `/` | 130 | 4 | 3.01 |
| `/prompt/319` (John Wick style action, imported, noindex) | 31 | 4 | 3.97 |
| `/prompt/259` (Live-action anime battle, imported, noindex) | 32 | 3 | 6.53 |
| `/guides/image-aspect-ratio-composition` | 53 | 1 | 6.6 |
| `/zh/guides/product-retouching-prompts` | 19 | 1 | 16.47 |
| `/zh/guides/ai-image-copyright-likeness` | 10 | 1 | 5.9 |
| `/zh/guides/professional-headshot-business-photo-prompts` | 9 | 1 | 6.33 |
| `/guides/video-prompt-timeline` | 5 | 1 | 7.4 |
| `/guides/python-data-cleaning-prompt-playbook` | 3 | 1 | 5 |
| `/zh/guides/color-grading-prompts` | 3 | 1 | 12 |
| `/about` | 124 | 0 | 1.01 |
| `/terms` | 112 | 0 | 2.78 |
| `/guides` | 80 | 0 | 6.78 |
| `/categories/writing` | 52 | 0 | 8.77 |
| `/zh/guides/first-last-frame-continuity` | 47 | 0 | 4.96 |
| `/guides/ai-image-copyright-likeness` | 41 | 0 | 7.15 |
| `/categories/photography` | 32 | 0 | 21.25 |
| `/guides/seo-prompts-that-convert` | 29 | 0 | 26.79 |
| `/guides/how-to-write-better-ai-prompts` | 19 | 0 | 12.05 |
| `/zh/guides/ai-dashboard-review-prompts` | 10 | 0 | 8.7 |
| `/guides/on-page-seo-prompts` | 9 | 0 | 20.11 |
| `/guides/ai-dashboard-review-prompts` | 3 | 0 | 1.67 |

New auto-published prompts have **0 impressions so far** (published Dec 21; window ends Dec 24) — expected; 2 are indexed.

## 6. Read / next actions

1. **Positive**: clicks and CTR are up sharply; indexable pages now lead impressions and clicks; old noindex 114 is out of the 7d data; internal-link changes correlate with large position gains for the how-to/SEO cluster.
2. **168**: live page is fine and request was submitted, but Google's last crawl is still Dec 13 (old noindex). No technical fix left; wait 1–2 weeks and recheck. Do not keep resubmitting.
3. **Mock Interview prompt 1797862556412**: discovered; request indexing once (or wait).
4. **Next content opportunity — legacy video prompts still getting clicks**: `/prompt/319` (4c, 31i), `/prompt/259` (3c, 32i), `/prompt/463` (ASCII art, 1c, 16i), `/prompt/523` (1c, 11i), `/prompt/262` (Grok Imagine, 1c, 7i), `/prompt/515` (1c, www 1c) are imported and noindex but still get clicks. Rewriting the top 2–3 as original editorial flagship pages (same approach as 168/492) could capture existing demand; or leave them noindex and accept losing clicks after deindex.
5. Near-page-one watchlist: `精修产品提示词` (19i pos 13.95), `看板` (16i pos 11.75), `what prompts create strong seo briefs?` (11i pos 7.45), `photography p` (7i pos 9.14), `panoramic character` (8i pos 6.5), `ascii art prompt` (7i pos 5.86). `pentaprompt` at pos 1.83 with 0 clicks suggests brand result is shown but not clicked (or AI overview); not a content problem.
6. Index report still shows 946 indexed and 658 noindex; continue monitoring; next update may include the Dec 21 auto-published pages.


## 7. Actions taken after this review (same day)

- GSC: clicked **请求编入索引** for `/prompt/1797862556412` (Mock Interview); GSC now shows 已请求编入索引.
- Rewrote 6 legacy video prompts with clicks into indexable flagship pages (commit `ac164e8`): 319, 259, 515, 463, 523, 262. All `index`, sitemap 282, 57 flagships; see ADS verification report.
- Replacement covers: Seedream 429 usage limit; generated five original typographic covers locally (Pillow) and replaced 259/515/262/319/523 covers; 463 cover kept.
- Near-page-one: `seo-content-brief-prompts` retitled “What Prompts Create Strong SEO Briefs? A Prompt Workflow”, added exact-phrase H2/FAQ and homepage featured; product-retouching & AI-dashboard got exact-phrase FAQs/descriptions.
