# GSC & AdSense Review — 2026-12-15

Source: user-provided screenshots (AdSense application page + Google Search Console overview, 7-day performance, top pages). Data window: 2026-12-06 → 2026-12-12 (unless noted). GSC data predates the 2026-12-14/15 content and noindex deployment.

## 1. AdSense rejection

Screenshot says: application needs "稍作调整" before approval; "内容不足或质量欠佳之类的问题很常见" — generic low-value-content language. No specific policy violation, no missing privacy policy, no ads.txt issue.

Conclusion: the P0–P2 work (SSR policy pages, 40 flagship pages ≥800 words, 60 guides, thin-page noindex) targets the stated reason. Do **not** resubmit yet; wait for GSC to recrawl and accumulate natural clicks.

## 2. GSC observed data

- 7-day performance (Dec 6–12): **7 clicks, 5,249 impressions, CTR 0.1%, average position 5.5**.
- Overview (Sep 13–Dec 12): **55 total web search clicks**; weekly clicks 0–4 for most of the period.
- Top pages (7 days):

| Page | Clicks | Impressions | Current status after 2026-12-15 |
|---|---:|---:|---|
| `/` | 4 | 84 | index |
| `/prompt/168` | 2 | 11 | imported VIDEO, noindex |
| `/prompt/292?lng=zh` | 1 | 1 | imported VIDEO, noindex |
| `/zh/prompt/114` | 0 | **4,663** | imported VIDEO, noindex |
| `/zh/prompt/368` | 0 | 62 | imported VIDEO, noindex |
| `/prompt/253?lng=zh` | 0 | 50 | imported VIDEO, noindex |
| `/about` | 0 | 37 | index |
| `/guides` | 0 | 28 | index |
| `/guides/seo-prompts-that-convert` | 0 | 18 | index |
| `/guides/how-to-write-better-ai-prompts` | 0 | 17 | index |

- `/zh/prompt/114` ("Viral Sketch Comedy Video Prompt: The Car Wash Twist") alone = 4,663 / 5,249 = **89%** of impressions with 0 clicks. It is an imported VIDEO prompt (`source_link` present), already noindex.
- Excluding `/zh/prompt/114`, the rest ≈ 586 impressions / 7 clicks ≈ **1.2% CTR** (still low but no longer 0.1%).
- 0 clicks from flagship prompt pages and guides in this 7-day window. Organic click base is still tiny; weekly 7 clicks is far below the advisor's "weekly dozens of clicks" threshold.
- 157 rows appeared in the Pages table; many historical imported/legacy URLs; expect impressions to fall as noindex recrawls.

## 3. Actions taken from GSC data

1. Confirmed GSC top pages are imported VIDEO prompts that are already noindexed (not flagship); no need to delete them. They should drop out after recrawl.
2. Added cross-language 301 redirects for legacy `?lng=` query URLs in `vercel.json`:
   - EN path + `?lng=zh` → `/zh/*`; `/` + `?lng=zh` → `/zh`
   - `/zh/*` + `?lng=en` → `/*`; `/zh` + `?lng=en` → `/`
   - Vercel preserves query strings, so same-language self-redirect rules were removed to avoid loops; those URLs still normalize client-side.
   - Verified: `/prompt/292?lng=zh` → 301 → `/zh/prompt/292?lng=zh` (200, one hop); root and reverse cases also 200 after one hop, no redirect loop.
3. Do not react to the CTR percentage until 2–4 weeks after the Dec 15 deployment; the current denominator is dominated by a noindexed video page.

## 4. Next GSC inputs requested from user

1. **效果 → 查询数** (Queries): last 28 days or 3 months, sorted by impressions; top 20 queries with clicks/impressions/position.
2. **编制索引 → 网页** (Pages): indexed vs not indexed counts and reason breakdown (Crawled – currently not indexed, Discovered – currently not indexed, Excluded by noindex, etc.).
3. **站点地图** (Sitemaps): submitted/read status and indexed count; last read time.
4. **效果 → 3 个月 / 28 天** view, by page; optionally country/device.
5. 核心网页指标 (Core Web Vitals) if available.

## 5. What to expect

- Dec 6–12 GSC data reflects the old state. The 40 flagship pages, 60 guides and 113 noindex tags deployed Dec 14–15 will take days to weeks to recrawl.
- Recheck after 2–4 weeks: impressions may drop (noindexed imports removed), but indexed-page quality and CTR should improve; only then decide whether to submit AdSense once.

---

# Second GSC batch — 28 days, queries, indexing, sitemaps

Screenshots provided 2026-12-15 ~03:00 (+08). GSC "last updated 4.5h ago"; indexing data last updated 2026-12-11.

## A. Performance — 28 days (Nov 15 → Dec 12)

- **36 clicks, 27,800 impressions, CTR 0.1%, average position 5.6.**
- Daily impressions peaked around 4,000–4,500/day in late November and fell to ~1,000–1,500/day by Dec 12; clicks 0–5/day.
- 7-day window (Dec 6–12) was 7 clicks / 5,249 impressions, so the click rate is consistently low (~1.3 clicks/day).

## B. Queries (sorted by clicks; 74 rows)

| Query | Clicks | Impressions |
|---|---:|---:|
| panprompt | 2 | 3 |
| pentaprompt | 1 | 81 |
| panda prompt | 1 | 10 |
| panprompts | 1 | 4 |
| 我想让ai帮我检查我做的看板，我需要给他什么提示词 | 0 | 41 |
| pata prompt | 0 | 19 |
| how to write better ai prompts | 0 | 16 |
| category,keyword/prompt | 0 | 12 |
| on page seo prompt | 0 | 11 |
| prompt-driven seo | 0 | 11 |

Observations:

1. **Brand impressions exist, including misspellings** (`panprompt`, `panprompts`, `panda prompt`, `pata prompt`, `pentaprompt` = 5 clicks / 117 impressions). Do not keyword-stuff misspellings; keep brand name clearly "PentaPrompt" in title/footer/schema.
2. **Chinese content gap**: "我想让ai帮我检查我做的看板，我需要给他什么提示词" — 41 impressions, 0 clicks; no dedicated page for AI dashboard / BI review prompts. This is a concrete content opportunity (Chinese-first guide/prompt: audit a dashboard, data quality, chart choice, metric definitions, review checklist).
3. **SEO prompt cluster**: "on page seo prompt" (11), "prompt-driven seo" (11), "category,keyword/prompt" (12) — existing `/guides/seo-prompts-that-convert` and prompt 9 are relevant; follow-up: query-position data (not shown), title/snippet alignment and internal links.
4. **"how to write better ai prompts"** (16 impressions, 0 clicks): existing guide `/guides/how-to-write-better-ai-prompts` matches the intent; query position is needed (not visible in screenshot) to know whether this is rank or CTR.
5. The screenshot is sorted by **clicks**; the queries accounting for the remaining ~27k impressions are not visible. Need a view/export sorted by impressions.

## C. Indexing report (last updated 2026-12-11, before Dec 14–15 changes)

- **Indexed: 1,199 pages. Not indexed: 2,321 pages.**
- Not-indexed reasons:

| Reason | Pages |
|---|---:|
| Duplicate, Google chose different canonical than user (重复网页，Google 选择的规范网页与用户指定的不同) | 810 |
| Page with redirect (网页会自动重定向) | 778 |
| Excluded by noindex (被 noindex 标记排除) | 166 |
| Alternate page with proper canonical (备用网页，有适当的规范标记) | 86 |
| Soft 404 | 13 |
| Crawled – currently not indexed (已抓取 – 尚未编入索引) | 123 |
| Duplicate, Google chose different canonical than user (second row) | 9 |
| Redirect error | 0 |
| Discovered – currently not indexed (已发现 – 尚未编入索引) | 336 |

- Sum of not-indexed reasons = 810 + 778 + 166 + 86 + 13 + 123 + 9 + 0 + 336 = **2,321**.
- 1,199 indexed is far above the current sitemap (428 at Dec 10 read; now 242): it includes historical/legacy/imported URLs. The count should decline as noindex and redirects are recrawled; **do not treat a falling indexed count as regression** while the indexed set converges toward the 242 intended URLs.

## D. Sitemaps

| Sitemap | Submitted | Last read | Status | Discovered |
|---|---|---|---|---:|
| `https://pentaprompt.com/sitemap.xml` | 2026-12-10 | 2026-12-14 | 成功 | 428 |
| `https://www.pentaprompt.com/sitemap.xml` | 2026-02-02 | 2026-12-11 | 成功 | 420 |

- `www.pentaprompt.com` **308-redirects to `pentaprompt.com`** (verified with curl on `/` and guide pages).
- Therefore all ~420 URLs from the old `www` sitemap are "page with redirect" — a large part of the 778 redirect count. The old `www` sitemap is stale and should be removed from GSC; keep only the non-www sitemap.
- Non-www sitemap was read Dec 14 while it still had 428 URLs; it now has 242 (40 prompts ×2 + 60 guides ×2 + hubs/collections/static). Expect the next read to show 242.

## E. Interpretation and next actions

1. **Remove the `www.pentaprompt.com/sitemap.xml` entry in GSC Sitemaps**; keep `https://pentaprompt.com/sitemap.xml` only.
2. **778 redirects** = mostly www sitemap (420) + old legacy URLs (`/prompts`, `/discover`, old prompt redirect, `?lng=`); 301/308s are in place; no action beyond removing the www sitemap.
3. **166 noindex** = imported/risk pages; our Dec 14–15 changes add 113 more noindex; this number should rise, which is intended.
4. **810 duplicate + 86 alternate canonical**: current templates have self-referencing canonical + correct en/zh/x-default hreflang (verified on `/prompt/34`, `/zh/prompt/34`, guide pages). Likely old URL variants; need GSC sample URLs from the "重复网页" reason to find any remaining pattern.
5. **336 discovered – currently not indexed + 123 crawled – not indexed**: crawl/quality backlog; the 60 guides + 40 flagship pages need internal links and time; recheck after recrawl. 13 soft 404s need sample URLs (likely removed prompt/legacy pages).
6. **Traffic is still too small** for AdSense reapplication: 36 clicks/28 days; wait 2–4 weeks after recrawl and reassess CTR/click on flagship + guide pages.

### Requested next GSC inputs

- Sitemaps: delete the `www` sitemap; screenshot the sitemap page after the next read.
- Indexing → click **"重复网页，Google 选择的规范网页与用户指定的不同"** (810) → screenshot first 10 sample URLs; same for **"网页会自动重定向"** (778), **"软 404"** (13), **"已抓取 – 尚未编入索引"** (123).
- Performance → Queries → sort by **展示次数** (impressions) descending; screenshot top 20 with clicks/impressions/CTR/position, or export CSV.
