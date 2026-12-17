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

---

# Third GSC batch — queries sorted by impressions + example URLs (2026-12-15)

## A. Queries sorted by impressions (28 days, top 25 shown)

| Query | Clicks | Impressions |
|---|---:|---:|
| pentaprompt | 1 | 81 |
| 我想让ai帮我检查我做的看板，我需要给他什么提示词 | 0 | 41 |
| pata prompt | 0 | 19 |
| how to write better ai prompts | 0 | 16 |
| category,keyword/prompt | 0 | 12 |
| on page seo prompt | 0 | 11 |
| prompt-driven seo | 0 | 11 |
| panda prompt | 1 | 10 |
| 精修产品提示词 | 0 | 10 |
| on page seo prompts | 0 | 9 |
| taylor swift latex | 0 | 8 |
| pandaprompt | 0 | 8 |
| akshay kumar matrix | 0 | 6 |
| seo prompts | 0 | 6 |
| seo prompt engineering | 0 | 6 |
| gojo vs sukuna ai animation | 0 | 5 |
| panprompts | 1 | 4 |
| 我想做一个记账本，他有以下功能…（长查询） | 0 | 4 |
| seo content prompt | 0 | 4 |
| panprompt | 2 | 3 |
| 搜索 提问 发消息 指南 | 0 | 3 |
| 预判用户下一步可能问什么并拟好回复 | 0 | 3 |
| pan prompt | 0 | 2 |
| taylor swift in latex | 0 | 2 |
| 土豆姐提示词 | 0 | 2 |

**Important data gap**: visible top-25 queries sum to only **286 impressions** (out of 27,800). The remaining ~27.5k impressions are not visible in these two screenshots — GSC either anonymises low-volume queries or they are on the next pages. Need the full export (CSV) or pages 2–3, and/or filter Performance by page `/zh/prompt/114` to see which queries drive its 4,663 weekly impressions.

Observations:
- **Brand**: `pentaprompt` + misspellings (`pata prompt`, `panda prompt`, `pandaprompt`, `panprompt`, `panprompts`, `pan prompt`) = ~129 impressions / ~7 clicks; brand demand exists, mostly for the homepage. Keep brand name consistent; do not keyword-stuff misspellings.
- **Chinese content gaps**: dashboard review prompt (41), product retouching prompt (10), bookkeeping app prompt (4), "search/ask/message guide" (3), "predict next user question and draft reply" (3), "土豆姐提示词" (2). These are small but concrete; the dashboard one is the largest single non-brand query.
- **SEO prompt cluster**: `category,keyword/prompt` (12), `on page seo prompt` (11), `prompt-driven seo` (11), `on page seo prompts` (9), `seo prompts` (6), `seo prompt engineering` (6), `seo content prompt` (4) = **59 impressions, 0 clicks**. Our `/guides/seo-prompts-that-convert` and prompt 9 exist but do not match "on page seo prompt"/"prompt-driven seo" wording or snippet.
- **Entertainment/imported queries**: `taylor swift latex` (8), `taylor swift in latex` (2), `akshay kumar matrix` (6), `gojo vs sukuna ai animation` (5) = 21 impressions, 0 clicks; these are imported/noindex long-tail pages and should drop after recrawl.
- `how to write better ai prompts` (16 impressions, 0 clicks) matches `/guides/how-to-write-better-ai-prompts`; need its average position (not in screenshot) to separate ranking from CTR.

## B. Duplicate canonical sample URLs (9 shown)

`/prompt/1768753839747692`, `/prompt/1768754097419600`, `/prompt/1768753726477550`, `/prompt/1768753928513750`, `/prompt/1768753756161877`, `/prompt/1768753907786602`, `/prompt/1768754127973529`, `/prompt/1768753711747579`, `/prompt/74` — all last crawled 2026-11-13 → 2026-11-23 (before Dec 14–15 changes).

Current status of these 9:
- 7 are now **noindex** (1768753726477550, 1768753839747692, 1768753756161877, 1768754097419600, 1768753928513750, 1768753907786602, 1768753711747579);
- `/prompt/74` is imported VIDEO → noindex via `source_link`;
- only `/prompt/1768754127973529` is a flagship page; it was thin when crawled in November and received 700+ words of editorial + hreflang/canonical on Dec 15.
So the 810 duplicates are historical: mostly imported/thin pages crawled before noindex/editorial. They should drop after recrawl. If the flagship `1768754127973529` still shows "Google chose different canonical" after recrawl, run URL Inspection and tell us Google's selected canonical.

## C. Redirect sample URLs (10 shown, 778 total)

- Mostly legacy `?lng=en` / `?lng=zh` query URLs (`/prompt/34?lng=en`, `/prompt/7?lng=en`, `/privacy?lng=en`, `/prompt/118?lng=en`, `/prompt/1768753892087323?lng=zh`, etc.), plus `www.pentaprompt.com/prompt/...`.
- `www` URLs are 308 → non-www; the old `www` sitemap (420 URLs) should be removed from GSC.
- Cross-language `?lng=zh` now 301 → `/zh/*`; `?lng=en` on non-zh paths remains 200 with client-side normalization (Vercel preserves query strings on config redirects and trailing `?` does not strip them; we tested and removed a self-looping rule). These legacy URLs are crawled as "page with redirect" by Google due client normalization; they should fall out after recrawl.

## D. Soft 404 sample URLs (10 of 13)

- `/zh/prompt/414`, `/zh/prompt/501`, `/prompt/414`, `/prompt/501`: all now return 200 and exist in DB (imported VIDEO, noindex); GSC crawled them Nov 17–19 when they were missing/thin.
- `www.pentaprompt.com/favicon.ico` and `pentaprompt.com/favicon.ico`: **fixed** — added `public/favicon.ico` (16/32/48 px); production now 200 `image/vnd.microsoft.icon`.
- `/blog/how-to-write-blog-posts-with-pentaprompt/...`: old blog URL; added 301 for `/blog/:path*` → `/guides` (and `/zh/blog/:path*` → `/zh/guides`).

## E. Crawled – currently not indexed sample URLs (10 of 123)

`/zh/prompt/1768753810480226` (now flagship w/ editorial), `/zh/prompt/8` (flagship), `/prompt/33?lng=zh` (legacy/noindex), `/zh/prompt/12` (noindex), `/zh/guides/organizing-prompt-library` (expanded to 1500+), `/prompt/1768754057764426` (noindex), `/prompt/458` (noindex), `/prompt/1768754029304318` (noindex), `www.pentaprompt.com/?search=Commercial` (legacy), `/prompt/525` (noindex). Most were crawled Dec 6–13 before the new editorial/expansions; expect improvement after recrawl.

## F. Next steps

1. In GSC Sitemaps, **delete the www sitemap** (`https://www.pentaprompt.com/sitemap.xml`); keep non-www only.
2. Export Performance → Queries CSV for 28 days (contains position) or screenshot pages 2–3; and filter by `/zh/prompt/114` to see its queries.
3. For the remaining flagship duplicate example, inspect `https://pentaprompt.com/prompt/1768754127973529` → "Google 选择的规范网页" after recrawl.
4. Content opportunities (can do next): Chinese dashboard-review prompt/guide; on-page SEO prompt guide/section; product retouching prompt; support "predict next question" prompt; brand spelling FAQ. Do not reapply AdSense until traffic/CTR data improves.

---

# Fourth analysis — full CSV export (2026-12-15)

Files parsed from `/Users/lxx/Downloads/pentaprompt.com-Performance-on-Search-2026-12-15/`: `查询数.csv` (74 rows), `网页.csv` (331 rows), `国家_地区.csv` (190), `设备.csv`, `图表.csv`, `过滤器.csv`.

Filter: web/text search, past 28 days (Nov 15 – Dec 12).

## A. Impressions are almost entirely two noindexed video pages

| Page | Clicks | Impressions | CTR | Avg position | Current state |
|---|---:|---:|---:|---:|---|
| `/zh/prompt/160` | 0 | **19,057** | 0% | 5.35 | imported VIDEO, noindex |
| `/zh/prompt/114` | 0 | **7,161** | 0% | 4.59 | imported VIDEO, noindex |
| `/` | 9 | 199 | 4.52% | 6.25 | index |
| `/zh/prompt/368` | 0 | 134 | 0% | 6.05 | imported VIDEO, noindex |
| `/guides/seo-prompts-that-convert` | 0 | 84 | 0% | 59 | index |
| `/prompt/515` | 3 | 65 | 4.62% | 6.32 | imported VIDEO, noindex |
| `/about` | 0 | 65 | 0% | 3.03 | index |
| `/prompt/168` | 14 | 54 | 25.93% | 6.98 | imported VIDEO, noindex |
| `/prompt/253?lng=zh` | 0 | 50 | 0% | 6.28 | legacy/imported, noindex |
| `/guides` | 0 | 49 | 0% | 12.76 | index |

- `/zh/prompt/160` + `/zh/prompt/114` = **26,218 / 28,035 = 93.5%** of all page impressions, with **0 clicks**.
- Excluding these two: ~1,817 impressions / 36 clicks ≈ **2.0% CTR** (still includes other noindex/legacy pages).
- The query CSV sums to only **5 clicks / 339 impressions** (74 rows) — GSC is hiding/anonymising most queries (page CSV has 28,035 impressions). Do not diagnose query mix from the query table alone; page CSV is authoritative for the impression denominator.
- Devices: desktop 12 clicks / 25,323 impressions (0.05% CTR, pos 5.49); mobile 24 / 2,511 (0.96% CTR, pos 6.79); tablet 0/14. The desktop denominator is inflated by the two video pages.
- Countries: India 15/612 (2.45%), US 6/2,215 (0.27%), Pakistan 3/403 (0.74%), China 2/106 (1.89%).

## B. Click concentration and noindex tradeoff

- `/prompt/168` (South Indian Movie Scene Prompt, imported VIDEO, noindex) delivered **14 clicks / 54 impressions (25.93% CTR)** — 39% of all clicks. It will drop after recrawl.
- `/prompt/515` (Gojo vs Sukuna, imported VIDEO, noindex) 3 clicks / 65; `/prompt/107` 1 click; several `?lng=` legacy pages 1 click each.
- Homepage: 9 clicks / 199 (4.52%). Indexable flagship/guides earned **0 clicks** in the 28-day window; guide pages rank poorly:
  - seo-prompts-that-convert: pos 59 (84 imp)
  - prompt-engineering-workflow: pos 41.55 (33 imp)
  - how-to-write-better-ai-prompts: pos 56.92 (26 imp; query pos 67.75)
  - reference-image-prompting: pos 22.44 (9 imp)
- Consequence: after the noindex/recrawl, total clicks may fall first (168/515/legacy pages removed); this is expected. The real work is making flagship + guides rank (internal links, depth, time).

## C. Query opportunities (with average positions from CSV)

| Query | Clicks | Impressions | Avg position | Comment |
|---|---:|---:|---:|---|
| pentaprompt | 1 | 81 | 2.04 | brand |
| 我想让ai帮我检查我做的看板，我需要给他什么提示词 | 0 | 41 | 7.41 | **Chinese content gap; no DB page matches 看板** |
| pata prompt | 0 | 19 | 6.00 | brand misspelling |
| how to write better ai prompts | 0 | 16 | **67.75** | guide exists but not ranking |
| category,keyword/prompt | 0 | 12 | **63.67** | SEO prompt cluster; low rank |
| on page seo prompt | 0 | 11 | **51.36** | low rank |
| prompt-driven seo | 0 | 11 | **75.00** | low rank |
| 精修产品提示词 | 0 | 10 | **2.30** | ranking well but no matching content; 0 CTR |
| on page seo prompts | 0 | 9 | 49.56 | low rank |
| taylor swift latex | 0 | 8 | 9.00 | imported/noindex long-tail |
| seo prompts | 0 | 6 | 49.00 | low rank |
| seo prompt engineering | 0 | 6 | 67.67 | low rank |
| gojo vs sukuna ai animation | 0 | 5 | 6.40 | imported video/noindex |
| 我想做一个记账本… | 0 | 4 | 9.00 | Chinese gap; no DB match 记账 |
| 预判用户下一步可能问什么并拟好回复 | 0 | 3 | 9.33 | Chinese gap; no DB match 预判 |
| 土豆姐提示词 | 0 | 2 | 6.50 | niche creator |

## D. Checks for `/prompt/1768754127973529` (Solarpunk product page)

Current production checks:
- EN: 200; `robots=index, follow, max-image-preview:large`; canonical self; hreflang en/zh/x-default; article 1,103 EN words; in sitemap.
- ZH: 200; index; canonical self; hreflang same set; in sitemap; Chinese article content present.
- It was crawled 2026-11-16 as a thin page (before editorial); sample duplicate URL is historical. No page change needed now.

What to check in GSC (URL Inspection, not just "page opens"):
1. Run URL Inspection on **both** `https://pentaprompt.com/prompt/1768754127973529` and `/zh/prompt/1768754127973529`.
2. Under "索引" check **Google-selected canonical** vs **user-declared canonical**; both should be the page itself. If Google chose the other language or a legacy URL, screenshot it.
3. Check "上次抓取时间": if still before 2026-12-15, click **请求编入索引** once, then wait.
4. Live test: confirm "已允许编入索引" and canonical self (matches our checks).
5. Wait 2–4 weeks; only if Google still picks a different canonical after recrawl should we investigate duplicate content further.

## E. Recommended next actions

1. User: remove old `www.pentaprompt.com/sitemap.xml` from GSC (if not already); no need to resubmit sitemap repeatedly.
2. User: URL Inspection on the two Solarpunk URLs; optionally filter Performance by `/zh/prompt/160` and `/zh/prompt/114` to see if queries appear (likely hidden).
3. Agent (next content sprint, on confirmation): Chinese "AI 看板审查" guide + prompt (41 imp, pos 7.4), "精修产品提示词" page (pos 2.3, 0 CTR, no matching content), on-page SEO / prompt-driven SEO guide (positions 49–75), and internal links from prompt pages to guides to lift guides out of positions 40–75.
4. Consider whether to rewrite `/prompt/168` into a proper flagship video page to preserve its 14 clicks/54 impressions, or accept losing a thin imported page; do not do this just to chase clicks — only if editorial quality can be added.

---

# Fifth update — URL Inspection (2026-12-15 morning)

User actions:
- Deleted `https://www.pentaprompt.com/sitemap.xml` from GSC Sitemaps.
- EN `https://pentaprompt.com/prompt/1768754127973529`: not yet indexed; user clicked Request Indexing (once).
- ZH `https://pentaprompt.com/zh/prompt/1768754127973529`: indexed.

ZH URL Inspection screenshot:
- "网址已收录到 Google"; indexed.
- 发现: 站点地图 = **临时处理错误**; 引荐来源网页 = `https://www.pentaprompt.com/sitemap.xml` → the ZH page was discovered via the stale www sitemap (which 308-redirects), explaining the error and much of the redirect/duplicate backlog.
- 抓取: last crawl 2026-12-14 08:11:25; Googlebot smartphone; allowed; fetch success; indexable.
- 规范: user-declared canonical = `https://pentaprompt.com/zh/prompt/1768754127973529`; Google-selected canonical = **所检查的网址** → self-canonical, no conflict on ZH.

Interpretation:
- Deleting the www sitemap was correct; the only sitemap should be non-www (now 242 URLs; EN + ZH flagship URLs included).
- ZH page is healthy (indexed, self-canonical, hreflang, in sitemap, 1,786 Chinese chars).
- EN page is technically correct (200, index, self-canonical, hreflang, in sitemap, 1,103 EN words, linked from splash guide) and was crawled Nov 16 as a thin page; it appeared in the "duplicate canonical" sample. Request Indexing was clicked; wait 1–2 weeks for recrawl.
- Do not request indexing repeatedly. Next check: EN URL Inspection "发现/抓取/索引" details, especially Google-selected canonical; and non-www sitemap last-read count should update from 428 to 242. If EN remains excluded after recrawl, screenshot the exact status/reason and Google-selected canonical.
- Expected: removing the www sitemap + non-www 242 sitemap + cross-language 301s should reduce "page with redirect" (www 420 + legacy), "duplicate" (historical imported/thin) and discovery errors; indexed count will fall toward the 242 intended URLs.

## Production checks at this update
- `www.pentaprompt.com/sitemap.xml` → 308 to `https://pentaprompt.com/sitemap.xml`.
- Non-www sitemap includes both `/prompt/1768754127973529` and `/zh/prompt/1768754127973529`.

---

# Sixth update — user actions + content sprint (2026-12-15 afternoon)

- User deleted `www.pentaprompt.com/sitemap.xml` from GSC.
- EN `https://pentaprompt.com/prompt/1768754127973529`: not indexed; user clicked Request Indexing once.
- ZH `https://pentaprompt.com/zh/prompt/1768754127973529`: indexed; Google-selected canonical = self; crawled 2026-12-14 08:11; discovered via old www sitemap (临时处理错误). Deleting www sitemap was the correct fix; non-www sitemap (248 URLs now) contains both EN/ZH.
- Content sprint shipped:
  - `ai-dashboard-review-prompts` (targets 看板 query, pos 7.41, 41 imp; includes copyable CN/EN prompt template; 4 prompt links).
  - `product-retouching-prompts` (targets 精修产品提示词, pos 2.30, 10 imp; 5 prompt links; QA/label-preservation focus).
  - `on-page-seo-prompts` (targets on-page SEO cluster, 59 imp at positions 49–75; 5 prompt links; workflow + templates).
  - Guides now 63; sitemap 248; examples 126; all guides ≥1500 words; prompt→guide internal links added (new guides prioritised, max 8 per prompt).
- Pending/next:
  - Wait 1–2 weeks for EN flagship recrawl; check GSC URL Inspection and non-www sitemap read (should show 248).
  - Monitor whether `/prompt/168` (14 clicks/54 imp) should be rewritten as a flagship video page or left noindex.
  - Re-run GSC export after recrawl before deciding on AdSense reapplication.

---

# Seventh update — 2026-12-16 (24h queries, internal links, 492, GSC report tool)

## A. User-confirmed GSC state

- Non-www sitemap read **260** (before 492/new pages; now 262 after 492).
- `https://pentaprompt.com/prompt/1768754127973529` is now **indexed**.
- www sitemap deleted.
- User asked how to read indexing report and indexable clicks; see sections C/D and `npm run gsc:report`.

## B. 24h queries (user screenshot, sorted by impressions)

`datenanalyse prompts` · `panprompts` · `how to structure prompts for better ai outputs` · `panprompt` · `pentaprompt` · `maniacal transformation` · `panda prompt` · `on page seo prompts` · `how to write better ai prompts` · `seo content prompt`

Actions taken / assessment:

| Query | Assessment / action |
|---|---|
| `maniacal transformation` | Matches DB `/prompt/492` (Warrior's Maniacal Transformation into a Villain, imported video, noindex). **Rewritten as indexable flagship video page**: 689-word editorial (962 EN words total), `__index`, source attribution, linked with `cinematic-storyboard-grid-prompts`; sitemap includes 492. |
| `on page seo prompts` | New guide `/guides/on-page-seo-prompts` + prompt 1797300000003 exist; now linked from homepage featured + writing/commercial hubs + prompt pages; monitor indexing/ranking. |
| `how to write better ai prompts` / `how to structure prompts for better ai outputs` | Existing guide `/guides/how-to-write-better-ai-prompts`; added a dedicated H2/FAQ "How to structure prompts for better AI outputs" (~1,724 EN words total) and kept homepage featured. |
| `seo content prompt` | Covered by `/guides/seo-prompts-that-convert` + new on-page SEO guide; both homepage/hub linked. |
| `datenanalyse prompts` | German "data analysis prompts"; existing `/guides/data-analysis-prompts` (EN/ZH). Low priority to localize into German; monitor. |
| `panprompt`, `panprompts`, `pentaprompt`, `panda prompt` | Brand/misspelling searches → homepage; no content action needed. |

## C. Internal links shipped (2026-12-16)

- Homepage featured guides expanded from 3 → **6**, including new GSC-driven guides (dashboard, product retouching, on-page SEO); **prerendered** so links exist without JS.
- All 8 category hubs now show **4 related guides** each (client + prerender); e.g. `/categories/video` links `video-prompt-timeline`, `cinematic-storyboard-grid-prompts`, `video-continuity-mistakes`, `first-last-frame-continuity`.
- Prompt pages link to up to 8 guides using them (new guides prioritised); guides link to 3–6 prompts.
- How-to guide gained the "How to structure prompts for better AI outputs" section/FAQ.

## D. How to read indexable clicks (new tool)

`npm run gsc:report -- --dir "<GSC export folder>"` (or `--csv path/to/网页.csv`):

- Reads GSC `网页.csv` and `public/sitemap.xml`;
- Classifies each row: in sitemap = indexable; www/query/not-in-sitemap = legacy/noindex;
- Outputs total vs indexable vs legacy clicks/impressions/CTR + top lists; writes `~/dsh/PromptMaster-prompt-candidates/gsc-indexable-report-<date>.md`.

Baseline from the 2026-12-15 28-day export (against current sitemap 262): **indexable 23 clicks / 253 impressions** (homepage 9 + prompt/168 14); **legacy/noindex 13 clicks / 27,782 impressions**; guides and other flagship prompts had 0 clicks in that window. Re-export Pages CSV after recrawl and run the script to compare.

## E. Indexing report: how to read

GSC → 编制索引 → 网页. Baseline (last updated 2026-12-11): **1,199 indexed / 2,321 not indexed**, reasons: 810 duplicate (Google chose different canonical), 778 page with redirect, 166 noindex, 86 alternate canonical, 13 soft 404, 123 crawled-not-indexed, 9 duplicate, 336 discovered-not-indexed.

Expected after recrawl (check 2–4 weeks after 2026-12-15/16):

- Indexed count falls from 1,199 toward the intended set (currently 262 sitemap URLs);
- "Page with redirect" falls as www sitemap (420) and legacy URLs drop out;
- "Excluded by noindex" rises (113 noindex prompts + imports) — intended;
- "Duplicate / Google chose different canonical" falls as historical thin/imported pages are removed and 168/492/new pages have editorial + hreflang;
- "Crawled/Discovered – not indexed" should include fewer of our new flagship/guide pages over time;
- Soft 404 should drop after favicon + old blog 301 + existing prompt pages.

How: click each reason row to see sample URLs; compare counts to the baseline above; no need to chase every historical URL.


---

# Eighth update — 2026-12-18 (7-day GSC via Chrome, query-first review)

Accessed GSC in Chrome (read-only), 7 days Dec 9–15, query tab sorted by impressions desc; exported full zip to `~/Downloads/pentaprompt.com-Performance-on-Search-2026-12-18.zip`; CSVs kept at `docs/gsc-queries-7day-2026-12-18.csv` and `docs/gsc-indexable-report-2026-12-18.md`.

- 7-day overview: **8 clicks / 2,727 impressions**, CTR 0.3%, avg position 7.1. Pages CSV: 8 / 2,827 across 183 URLs. Query CSV: 41 rows but only **2 clicks / 141 impressions** — most queries are anonymised; directional only.
- Indexable split (current sitemap 264): **4 clicks / 427 impressions (57 pages, CTR 0.94%)**; legacy/noindex: **4 / 2,400 (126 pages)**; `/zh/prompt/114` = 2,050 impressions (72.5%, 0 clicks).
- Top visible queries: pentaprompt 45 (pos 14.71), how to write better ai prompts 12 (61.83), panprompts 7 (2.57, 2 clicks), datenanalyse prompts 7 (67.57), pata prompt 6 (10.33), pataprompt 5 (39.8), seo content prompt 5 (43.4), 记账本 long query 4 (pos 9), on page seo prompt 4 (54.75), 看板 query 3 (3.33), maniacal transformation 2 (6.0).
- Page-side: homepage 3 clicks / 83 impressions (7.99); 168 1/8; 492 9 impressions 0 clicks (7.11); guides with impressions: reference-image-prompting 27 (12.44, 0 clicks), seo-prompts-that-convert 24 (63.83), prompt-engineering-workflow 20 (36.4), how-to 18 (46.94), image-aspect-ratio-composition 16 (7.88), text-rendering 14 (7.86).
- Actions this round:
  - Related guides now topic-relevant (`getRelatedGuides`: shared prompt links 4x, same collection 2x, same category 1x; 4 links, prerendered for all 63 guides); previously fixed first 3.
  - `/guides/reference-image-prompting` (closest opportunity, pos 12.44) title → `Reference Image Prompts: Keep Style & Composition Consistent` (60 chars), description 153 chars; added to homepage featured (7) and photography hub (5); static related-guide links + prompts 16/14/26 retained.
  - Verdict on remaining queries: no new pages for now; wait for recrawl; `how-to`/SEO cluster need rankings/links; brand `pentaprompt` position 14.71 watch; German `datenanalyse` low priority; Chinese dashboard/ledger wait for new pages indexing.
