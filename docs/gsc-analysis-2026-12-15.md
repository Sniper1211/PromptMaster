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
