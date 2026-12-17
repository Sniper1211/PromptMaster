# PentaPrompt AdSense 整改计划（2026-12）

状态：P0、P1、P2 及第二至第五轮（旧指南扩写、示例图、GSC 驱动指南/提示词、168+492 旗舰视频页、首页/分类 hub/提示词→指南内链、月度/每日候选机制、GSC 可索引点击报告）已完成并部署；P3 待重抓后的 GSC 数据与再审。用户已授权自主推进，不提前重复申请 AdSense。

## P0 — 信任页与风险控制（完成）

- 6 个政策/信息页改由 prerender 输出全文，React 与静态 HTML 共用同一份数据：
  - `src/data/legalContent.json` 供隐私政策、条款、编辑政策、版权页共同使用。
  - About/Contact 使用 `src/locales/{en,zh}.json` 同一份文案。
  - 无 JS 文本长度（本地构建）：privacy 3455、terms 3168、editorial 2619、copyright 2226、about 1935、contact 1110 字符；Contact 含真实 `mailto:` 邮箱。
- About 明确写清：独立编辑维护、为什么做、内容三类来源（原创指南/公开来源导入并标注/编辑抽查的 AI 辅助翻译）。
- Cloudflare Email Address Obfuscation 已关闭，生产 Contact 页无 JS 可直接读到 `busivaa+pentaprompt@gmail.com`。
- 风险提示词机制：保留标签 `__noindex`（前端隐藏）→ PromptDetailPage `noindex`、prerender robots、sitemap 三处统一识别。
- 已 noindex 14 条风险提示词：10、11、12、18，7 条 Profile/Avatar 镜面自拍/人像，3 条泳装/身体参考图。
- 结果：sitemap 428 → 400 URL；prompt URL 306 → 278；107/111/120/128 等导入视频原本已 noindex。
- 不整目录 noindex `/zh`；后续按逐页质量门禁处理。

## P1 — 30–50 个旗舰提示词加厚

目标：40 条旗舰页，英文编辑内容 ≥550–700 词/页，含原 prompt 后总英文 ≥800 词；其余薄页 noindex；可索引薄页占比 <20%。

旗舰清单（40 条，ID）：
`1,2,3,4,5,6,7,8,9,14,16,17,19,26,34,40,1768754234466155,1768754234466156,1768754234466157,1797224101056,1797224101057,1797224402442,1768753792611459,1768753810480226,1768753813700719,1768753816708416,1768753834423213,1768753876419715,1768753942769179,1768753953011829,1768754003597312,17687540091283,1768754045995485,1768754057764426,1768754069650841,1768754086132197,176875409197683,1768754103498539,1768754127973529,1768754133847257`

编辑内容结构（写入 `src/data/promptEditorials.json`，React 与 prerender 共用）：
1. Why this prompt works（它解决什么具体问题、结构为什么这样写）
2. How to use it（3–5 步真步骤，先填什么、后填什么）
3. Parameters to tune（可调参数/镜头/光线/风格/模型差异）
4. Common failure modes（失败表现、原因、如何改）
5. Before/after rewrites（给出改写前后示例，而非虚构测试数据）
6. Checklist / FAQ（可选，短）

生成方式：5 个 subagent 批次 × 8 条；每条英文 600–700 词 + 中文 440–560 字；随后脚本验收词数、字段完整、无重复；不虚构实测指标。

全量结果（40 条）：页面 article 英文总词数 805–1361，全部 ≥800；编辑内容英文 640–693 词/条，中文 477–557 字/条。

可索引收敛：153 条自有提示词中，14 条风险页 + 99 条非旗舰薄页共 113 条加 `__noindex`；可索引提示词 = 40 条旗舰，全部通过 800 词门槛。sitemap 428 → 202 URL（prompt 80、guides 80、hub 16、collection 10、static 16）。

风险清理：prompt 8 的“知名人物剪影 + 不得拒绝生成”、prompt 40 的“名人画像 + 不得拒绝生成”已改为“原创形象、不模仿真实人物/名人/版权角色”。

## P2 — Guides 扩到 60 篇（低成本方案）

现状：40 篇，全部 <1500 词（中位 789，最高 929）。

低成本策略（不重写全部、不做 80 篇）：
1. **新增 20 篇 1500+ 词英文深度指南**，选题从现有 prompt 集群、已有指南和用户搜索意图里挑；每篇固定结构：问题/场景、prompt 拆解、参数、步骤、失败案例、示例、FAQ、3–5 个站内 prompt 链接。
2. **扩写现有最重要的 20 篇**：补 600–800 词案例/变体/排错/FAQ，达到 1500+ 词；保留原 URL，不改 slug。（20 新 + 20 扩 = 40 篇 deep，旧薄 guide 剩 20 篇；可索引 URL 约 242，薄页 URL 40，占 16.5% <20%）
3. **英文优先**：先把英文 60 篇做厚；中文版逐篇补或只补重点，避免双语同时翻倍拖慢。
4. **素材复用**：使用现有 prompt 封面和站内示例；只为缺少示例图的指南按批用 Seedream 补图，控制成本。
5. **批量生产 + 验收**：5 个 subagent 批次，每批 4 篇；脚本验收每篇 ≥1500 词、3–5 个 `/prompt/` 内链、唯一 title/description、无重复段落；人工抽检后入库。
6. 目标：60 篇（20 新 + 10 扩 + 原有 30 保持）；若效果良好再考虑 80 篇。

已接入：`scripts/compile-guides.mjs`（新指南编译+词数/内链/ID 校验）、`scripts/compile-guide-expansions.mjs`（旧指南扩写合并，校验 baseline+extra ≥1550 词）。

实际结果（第六轮后）：63 篇 guides 全部 ≥1500 英文词（min 1509, max 1760），每篇 3–6 个 prompt 内链；可索引提示词 48 条（40 旗舰 + 168 + 492 + 5 个 GSC 驱动提示词 + Commentariat 行业新闻观点专栏），全部 ≥800 英文词；新指南 1582–2005 词（article 口径），扩写后 1605–1718 词。sitemap 242 URL：prompt 80、guides 120、hub 16、collection 10、static 16。

薄页占比：**0/264 = 0%**。

工作量：约 20 篇新指南（33k 词）+ 20 篇扩写（18k 词）+ 5 篇 top-up，8 个并行批次；比“60–80 篇全新 + 全部 1500 词”省一半以上。

## P3 — 复审前验收

- 无 JS 抓取 6 个政策页全部可读；Contact 真实邮箱可见。
- 40 条旗舰 prompt 页英文总词数 ≥800；其余 prompt noindex；sitemap 只含 indexable。
- guides ≥60 篇且每篇 ≥1500 英文词，每篇 3–5 个 prompt 内链。
- GSC：提交 sitemap、查看自然点击与收录；等 4 周以上，不反复申请。
- 待用户提供：最新 AdSense 拒信原文、GSC 数据/截图。

## 第四轮（2026-12-15 傍晚，提示词页面 + 168）

- 新增 5 个原创提示词页（均 `source_link` 为空、index、sitemap）：
  - `1797300000001` AI 看板审查提示词（1235 词）
  - `1797300000002` 精修产品提示词（1258 词）
  - `1797300000003` On-Page SEO 提示词（1309 词）
  - `1797300000004` 共享记账本应用提示词（1244 词）
  - `1797300000005` 客服预判下一问回复提示词（1284 词）
- `/prompt/168` 保留 14 点击/54 展示的导入视频页，新增原创编辑内容（689 EN 词 + 558 中文字），用 `__index` 覆盖 `source_link` 的 noindex；保留来源署名；`video-continuity-mistakes` 链接到 168。
- 新指南 `ai-dashboard-review-prompts` / `product-retouching-prompts` / `on-page-seo-prompts` 分别链接新提示词；新提示词页反向链接对应指南。
- sitemap 260 URL（prompt 92、guides 126、hub 16、collection 10、static 16）；verify:adsense 26/26。
- 候选任务：每周发现改为每月一次（每月 1 日 09:00）；新增每日 08:30 候选筛选（`scripts/daily-prompt-picks.mjs`，候选池 684 条，3 条/天轮换，状态去重，不自动入库）。

## 第三轮（2026-12-15 下午，GSC 查询驱动）

- 新指南：`ai-dashboard-review-prompts`（看板审查，中文查询 41 展示/排名 7.41）、`product-retouching-prompts`（精修产品，10 展示/排名 2.30）、`on-page-seo-prompts`（On-Page SEO 词簇，59 展示/排名 49–75）。
- 63 篇 guides 全部 ≥1500 词；示例图 126 张（复用现有封面）；sitemap 248 URL。
- prompt → guide 反链：`getGuidesForPrompt` 新指南优先、最多 8 篇；prompt 9/4/1768754003597312 等已链到新指南。
- 旧 www sitemap 已由用户删除；EN 旗舰页已点请求收录；ZH 旗舰页已收录且自指 canonical；详见 GSC 分析文档。

## 第二轮（2026-12-15，GSC 驱动）

- 20 篇旧指南扩写完成：60/60 guides ≥1500 词（article 口径 1509–1760）；每篇 3–5 个 prompt 内链。
- 60 篇 guides 各加 2 张示例图，共 120 张，全部复用现有提示词封面（无新生图成本）；React + prerender 均输出 `<figure>`。
- GSC 分析：7 天 7 点击 / 5,249 展示 / CTR 0.1% / 平均排名 5.5；`/zh/prompt/114` 单页 4,663 展示 0 点击（占 89%），114/160/168/292/253/368 均为已 noindex 的导入视频页；排除 114 后约 586 展示/7 点击。详见 `docs/gsc-analysis-2026-12-15.md`。
- 修复 `?lng=` 旧查询 URL：跨语言 301（EN+`lng=zh`→`/zh/*`；`/zh/*`+`lng=en`→`/*`）；Vercel 会保留原查询串，因此移除同语言自跳规则，复验无循环。
- AdSense 拒信为泛化“内容不足/质量欠佳”，无具体政策违规；不重新提交。

## P2 线上验收（2026-12-15）

- guides 索引页：60 个指南链接；sitemap 242 URL（prompts 80、guides 120、hubs 16、collections 10、static 16）。
- 线上抽检（article 英文词数 / prompt 内链 / robots）：
  - `ecommerce-product-photography-prompt-playbook`：1617 词，5 个内链，index；
  - `midjourney-prompt-structure`：1719 词，5 个内链，index；
  - `commercial-product-prompts`：1718 词，4 个内链，index；
  - `saas-landing-page-copy-prompts`：1570 词，5 个内链，index。
- 60 篇 guides 中 40 篇 ≥1500 词（20 新 + 20 扩写），20 篇旧短指南保留；薄页 URL 40/242 = **16.5%** <20%。
- 新指南中文为 900–1200 字精简适配；英文为完整正文。

## P3 — 复审前检查清单（未提交 AdSense）

已满足（有证据）：
- 无 JS 抓政策页：privacy 3455、terms 3168、editorial 2619、copyright 2226、about 1935、contact 1110 字符。
- Contact 真实邮箱可见（Cloudflare 邮箱混淆已关）。
- 可索引提示词 40 条，全部页面 ≥800 英文词（805–1361）；113 条薄/风险提示词 noindex 且不在 sitemap。
- 60 篇 guides，40 篇 ≥1500 词，薄页 URL 占比 16.5%。
- 未整目录 noindex `/zh`；`/zh/prompt/34` 等仍为 index；中英文 sitemap 成对。

待用户/外部：
- 最新 AdSense 拒信原文（政策中心/邮件）；
- GSC 收录、周点击数据（需用户提供或授权）；
- 20 篇旧短指南（630–1499 词）后续可继续扩写；
- 新指南尚无内嵌示例截图（当前用 prompt 内链 + 文字 before/after，无新增生图成本）；如需要可后续按批用 Seedream 补图；
- 满足条件后再提交一次 AdSense，不反复点击。
