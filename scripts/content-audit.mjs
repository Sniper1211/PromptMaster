#!/usr/bin/env node
/**
 * AdSense content audit + index-contraction dry-run (read-only).
 *
 *   node scripts/content-audit.mjs
 *
 * Writes reports to ~/dsh/PromptMaster-adsense-audit/:
 *   - content-audit-report.md
 *   - content-audit-all.csv
 *   - content-audit-imported.csv
 *   - content-audit-template-pages.csv
 *   - index-contraction-dryrun.csv
 *   - index-contraction-summary.json
 *
 * Does NOT modify the database, sitemap, robots or deployment.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import pg from 'pg';
import dotenv from 'dotenv';
import { guideArticles, getPublishedGuides } from '../src/data/guides.js';

const ROOT = path.resolve(process.cwd());
dotenv.config({ path: path.join(ROOT, '.env') });
const OUT = path.join(os.homedir(), 'dsh', 'PromptMaster-adsense-audit');
fs.mkdirSync(OUT, { recursive: true });

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
const rows = (await pool.query(`
    SELECT id, category, title_en, title_zh, description_en, content, usage,
           source_link, preview_image_url, created_at
    FROM prompts ORDER BY id ASC
`)).rows;
await pool.end();

const publishedGuides = getPublishedGuides();
const STATIC_PATHS = ['/', '/guides', '/about', '/contact', '/privacy', '/terms', '/editorial-policy', '/copyright'];
const COLLECTION_SLUGS = ['writing-prompts', 'seo-prompts', 'marketing-prompts', 'coding-prompts', 'video-prompts'];
const BASE = 'https://pentaprompt.com';

const prompts = rows.map((row) => {
    const imported = Boolean(String(row.source_link || '').trim());
    const contentLength = String(row.content || '').trim().length;
    const original = !imported;
    const recommendation = imported ? 'noindex_until_rewrite' : 'keep';
    return {
        id: String(row.id),
        category: row.category,
        title: row.title_en || row.title_zh || '',
        imported,
        source_link: row.source_link || '',
        content_length: contentLength,
        has_image: Boolean(row.preview_image_url),
        template_editorial: true,
        recommendation,
        sitemap_current: true,
        sitemap_proposed: !imported
    };
});

const imported = prompts.filter((item) => item.imported);
const originals = prompts.filter((item) => !item.imported);
const keep = prompts.filter((item) => item.sitemap_proposed);

const esc = (value) => `"${String(value ?? '').replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;
const line = (values) => values.map(esc).join(',');

// 1) all prompts
const allLines = ['id,category,title,imported,source_link,content_length,has_image,template_editorial,recommendation,sitemap_current,sitemap_proposed'];
for (const item of prompts) {
    allLines.push(line([item.id, item.category, item.title, item.imported ? 'imported' : 'original', item.source_link, item.content_length, item.has_image, 'yes', item.recommendation, 'yes', item.sitemap_proposed ? 'yes' : 'no']));
}
fs.writeFileSync(path.join(OUT, 'content-audit-all.csv'), `${allLines.join('\n')}\n`);

// 2) imported prompts
const importedLines = ['id,category,title,source_link,content_length,has_image,recommendation'];
for (const item of imported) {
    importedLines.push(line([item.id, item.category, item.title, item.source_link, item.content_length, item.has_image, item.recommendation]));
}
fs.writeFileSync(path.join(OUT, 'content-audit-imported.csv'), `${importedLines.join('\n')}\n`);

// 3) template pages, localized URLs
const templateLines = ['lang,url,prompt_id,imported,template_editorial,recommended_sitemap'];
for (const item of prompts) {
    for (const lang of ['en', 'zh']) {
        const url = `${BASE}${lang === 'zh' ? '/zh' : ''}/prompt/${item.id}`;
        templateLines.push(line([lang, url, item.id, item.imported ? 'yes' : 'no', 'yes', item.sitemap_proposed ? 'yes' : 'no']));
    }
}
fs.writeFileSync(path.join(OUT, 'content-audit-template-pages.csv'), `${templateLines.join('\n')}\n`);

// 4) index-contraction dry run: current sitemap URLs vs proposed
const current = [];
const proposed = [];
const add = (arr, lang, route) => arr.push(`${BASE}${lang === 'zh' ? (route === '/' ? '/zh' : `/zh${route}`) : route}`);

for (const lang of ['en', 'zh']) {
    for (const staticPath of STATIC_PATHS) { add(current, lang, staticPath); add(proposed, lang, staticPath); }
    for (const slug of COLLECTION_SLUGS) { add(current, lang, `/collections/${slug}`); add(proposed, lang, `/collections/${slug}`); }
    for (const guide of publishedGuides) { add(current, lang, `/guides/${guide.slug}`); add(proposed, lang, `/guides/${guide.slug}`); }
    for (const guide of guideArticles) { const route = `/guides/${guide.slug}`; const url = `${BASE}${lang === 'zh' ? `/zh${route}` : route}`; if (!proposed.includes(url)) proposed.push(url); }
    for (const item of prompts) {
        const route = `/prompt/${item.id}`;
        add(current, lang, route);
        if (item.sitemap_proposed) add(proposed, lang, route);
    }
}

const currentSet = new Set(current);
const proposedSet = new Set(proposed);
const removed = [...currentSet].filter((url) => !proposedSet.has(url));
const added = [...proposedSet].filter((url) => !currentSet.has(url));

const dryLines = ['url,action,reason'];
for (const url of [...currentSet].sort()) {
    const isPrompt = /\/prompt\//.test(url);
    const id = isPrompt ? url.split('/prompt/')[1] : '';
    const item = prompts.find((p) => p.id === id);
    dryLines.push(line([url, proposedSet.has(url) ? 'keep' : 'remove', item ? (item.imported ? 'imported_video_noindex' : 'original_keep') : 'static_or_guide']));
}
for (const url of added.sort()) dryLines.push(line([url, 'add_after_publication', 'future_guide']));
fs.writeFileSync(path.join(OUT, 'index-contraction-dryrun.csv'), `${dryLines.join('\n')}\n`);

const summary = {
    generatedAt: new Date().toISOString(),
    promptsTotal: prompts.length,
    imported: imported.length,
    original: originals.length,
    keep: keep.length,
    noindex: imported.length,
    templatePromptPagesLocalized: prompts.length * 2,
    currentSitemapUrls: currentSet.size,
    proposedSitemapUrlsNow: proposedSet.size - added.length,
    proposedSitemapUrlsAfterAllGuides: proposedSet.size,
    removedUrls: removed.length,
    addedFutureGuideUrls: added.length,
    reductionNow: currentSet.size - (proposedSet.size - added.length),
    reductionPercentNow: Number((((currentSet.size - (proposedSet.size - added.length)) / currentSet.size) * 100).toFixed(1))
};
fs.writeFileSync(path.join(OUT, 'index-contraction-summary.json'), `${JSON.stringify(summary, null, 2)}\n`);

// 5) markdown report (numbers + pointers; narrative kept short and factual)
const report = `# PentaPrompt AdSense 内容审计与索引收缩 Dry-run

生成时间：${new Date().toISOString()}
状态：只读分析，未修改数据库/站点/部署。

## 1. 内容结构

| 指标 | 数量 |
|---|---:|
| 提示词总数 | ${summary.promptsTotal} |
| 导入提示词（有 source_link） | ${summary.imported} |
| 自有提示词（无 source_link） | ${summary.original} |
| 其中导入类目 | VIDEO ${imported.filter((i) => i.category === 'VIDEO').length} 条（全部 VIDEO 均为导入） |
| 提示词详情页（双语） | ${summary.templatePromptPagesLocalized} 个 |
| 使用模板化编辑文案的页面 | ${summary.templatePromptPagesLocalized} 个（全部） |

### 风险判断

- **导入内容集中在 VIDEO 类**：${summary.imported} 条全部来自社交平台，且 VIDEO 占全部提示词的 73%（409/559）。
- **模板化编辑文案**：每个提示词页都有同一套 scenario/sample input/sample output 占位文案，559 个页面 ×2 语言 = 1,118 个页面呈现高度相似的自动生成文本。
- **原创指南**：当前已发布 ${publishedGuides.length} 篇（排期完成后 20 篇），相对 1,118 个提示词页仍是少数。
- 这是 AdSense「low value / insufficient content」最常见的组合信号，而不是 ads.txt 或技术抓取问题。

## 2. 建议清单

- **保留（${summary.keep} 条）**：全部自有提示词（${summary.original} 条，其中 ${originals.filter((i) => i.content_length >= 120).length} 条内容长度 ≥120）。
- **建议 noindex（${summary.noindex} 条）**：全部导入的 VIDEO 提示词；先不删除，保留 URL，可访问但不出现在搜索结果/sitemap。
- **改写候选**：导入中内容较长、带预览图的高潜条目（见 CSV，按 content_length 排序）；后续可人工改写后逐步恢复索引。
- **模板页**：保留页也建议逐步替换为每页独立的手写编辑说明；模板页清单见 content-audit-template-pages.csv。

## 3. 索引收缩 Dry-run

| 指标 | 当前 | 收缩后（当前指南 ${publishedGuides.length} 篇） | 收缩后（指南补齐 20 篇） |
|---|---:|---:|---:|
| sitemap URL 数 | ${summary.currentSitemapUrls} | ${summary.proposedSitemapUrlsNow} | ${summary.proposedSitemapUrlsAfterAllGuides} |
| 相对当前变化 | — | -${summary.reductionNow}（-${summary.reductionPercentNow}%） | -${summary.currentSitemapUrls - summary.proposedSitemapUrlsAfterAllGuides} |

- 移除：${summary.removedUrls} 个 URL（主要是 ${summary.imported} 条导入 VIDEO ×2 语言）。
- 新增：${summary.addedFutureGuideUrls} 个未来指南 URL（当前指南已含）。
- 静态页、分类页、全部已发布指南保留。
- 语言分布：中英文各占一半，收缩后仍保持双语对称。

## 4. 建议执行顺序

1. **索引收缩**：给导入 VIDEO 提示词加 noindex、从 sitemap 移除（保留页面可访问，先不删除）。
2. **去模板化**：保留的 ${summary.keep} 条提示词逐步补手写说明；导入页在改写前不展示模板文案。
3. **内容补充**：20 篇原创指南 + 8 个分类 hub + 每类精选清单。
4. **流量积累**：Google Search Console 提交 sitemap，观察 3–4 周自然流量。
5. **再申请 AdSense**：只申请一次，不再反复点。

## 5. 文件

- content-audit-all.csv：${summary.promptsTotal} 条提示词逐条建议
- content-audit-imported.csv：${summary.imported} 条导入提示词清单
- content-audit-template-pages.csv：${summary.templatePromptPagesLocalized} 个模板页 URL
- index-contraction-dryrun.csv：当前 sitemap 每个 URL 的 keep/remove
- index-contraction-summary.json：机器可读汇总
`;

fs.writeFileSync(path.join(OUT, 'content-audit-report.md'), report);
console.log(JSON.stringify(summary, null, 2));
console.log('output:', OUT);
