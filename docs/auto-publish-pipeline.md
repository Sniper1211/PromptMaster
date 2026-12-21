# PentaPrompt 每周自动发布流水线（2026-12-21 起）

**节奏**：每周一 08:30（Asia/Shanghai），每次 3 条。定时任务 id `schedule-79c4753b-01c9-449d-8daa-f2ede950220d`（PentaPrompt 每周提示词候选筛选）。

## 一次运行做什么

1. `node scripts/daily-prompt-picks.mjs --count 3` 取本周 3 条候选（仅灵感，不照搬）。
2. 原创改写 3 篇双语提示词（EN 320–450 词 / ZH 250–380 字）+ 5 段编辑解读（EN 500–850 / ZH 380–650）+ 简介/usage/expected_output；`source_link` 为空。
3. 给每篇配 3 张 Seedream 16:9 封面（`generate-seedream-image.mjs --confirm`），保存为 `~/pm-images/<id>.jpg`。
4. 写批次 `local/content/auto-publish-<date>.json`（items + coverFile + guideSlugs）。
5. `node scripts/auto-publish-prompts.mjs local/content/auto-publish-<date>.json --deploy`：
   - 校验字段/字数/5 段标题/重复标题/指南容量；
   - DB upsert（`source_link = NULL`，author PentaPrompt）；
   - 合并 `promptEditorials.json`、`flagship-input.json`；
   - 给关联指南追加 promptLinks（≤6 条），重编译 guides；
   - `publish-generated-images --apply --no-deploy` 上传封面到 R2、更新 `preview_image_url`；
   - `npm run build` + `verify:adsense`；
   - 提交 + `git push origin main`（Vercel 部署）；
   - 轮询线上 sitemap + 3 个页面（200 / index / editorial），写 `local/reports/auto-publish-<date>.json`。

## 安全闸门

- 任何校验、构建、验收失败：**在 git commit/push 前中止**；不静默重试、不跳过验收。
- 已验证的幂等：重复跑同一批次会 upsert 同一 ID，已设置封面会跳过上传，指南链接已存在会跳过。
- 数据库连接瞬时中断：`compile-guide-examples` 重试一次。
- 若候选不合格或数量不足：不要凑数，停下并汇报；不要发布 noindex/导入内容。
- 每次新页面：source_link NULL；中英双语；≥800 EN 词；有编辑解读；链到 1–2 篇相关指南（指南反链）。

## 明确没有自动化的部分

- **GSC「请求编入索引」**：Google 没有公开 API；浏览器自动化可做但脆弱且受配额限制。sitemap 会自动更新（270），Google 会自行发现；需要时可手动/由我用浏览器点。
- **人工内容审核**：目前由生成代理自检 + 自动字数/结构校验 + 封面人工目检（我）；没有你的逐篇审核。如要恢复人工确认，改定时任务提问为“先出草稿，不发布”。
- **封面成本**：Seedream 生图按平台计费，3 张/周；若想零成本，可改为复用同分类现有封面（需改 draft 的 coverFile/preview_image_url）。
- **失败后的 DB 回滚**：脚本在 commit 前失败时可能已写 DB/上传封面；按 `local/reports/` 与批次 IDs 手工修复或重跑（幂等）。没有自动回滚。
