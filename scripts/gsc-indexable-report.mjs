#!/usr/bin/env node
/**
 * Split a GSC Pages CSV export into "currently indexable (in sitemap)" vs legacy/noindex pages,
 * so clicks can be judged on the indexable set instead of old imported/legacy pages.
 *
 * Usage:
 *   node scripts/gsc-indexable-report.mjs [--dir <export folder>] [--csv 网页.csv] [--sitemap public/sitemap.xml]
 */
import fs from 'fs';
import os from 'os';
import path from 'path';

const ROOT = '/Users/lxx/coding/PromptMaster';
const argv = process.argv.slice(2);
const getArg = (name, fallback) => {
    const index = argv.indexOf(`--${name}`);
    return index >= 0 && argv[index + 1] ? argv[index + 1] : fallback;
};

let dir = getArg('dir', '');
if (!dir) {
    const downloads = path.join(os.homedir(), 'Downloads');
    const candidates = fs.existsSync(downloads)
        ? fs.readdirSync(downloads).filter((name) => name.startsWith('pentaprompt.com-Performance-on-Search-')).sort()
        : [];
    dir = candidates.length ? path.join(downloads, candidates[candidates.length - 1]) : '';
}
const csvPath = getArg('csv', '') || (dir ? path.join(dir, '网页.csv') : '');
const sitemapPath = path.resolve(ROOT, getArg('sitemap', 'public/sitemap.xml'));
if (!csvPath || !fs.existsSync(csvPath)) { console.error('找不到 GSC 网页 CSV，请用 --csv 或 --dir 指定'); process.exit(1); }

function parseCsv(text) {
    const rows = []; let row = []; let field = ''; let quoted = false;
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (quoted) {
            if (ch === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false; }
            else field += ch;
        } else if (ch === '"') quoted = true;
        else if (ch === ',') { row.push(field); field = ''; }
        else if (ch === '\n') { row.push(field); field = ''; rows.push(row); row = []; }
        else if (ch !== '\r') field += ch;
    }
    if (field.length || row.length) { row.push(field); rows.push(row); }
    const [headers, ...data] = rows.filter((r) => r.length > 1 || (r[0] || '').trim());
    return data.map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i] ?? ''])));
}
const num = (value) => { const n = Number(String(value).replace(/[%,]/g, '')); return Number.isFinite(n) ? n : 0; };
const normalizeUrl = (value) => {
    try {
        const url = new URL(String(value).trim());
        const pathname = url.pathname.replace(/\/+$/, '') || '/';
        return { host: url.hostname.toLowerCase(), path: pathname, query: url.search, normalized: `https://${url.hostname.toLowerCase()}${pathname}` };
    } catch { return null; }
};

const sitemap = fs.readFileSync(sitemapPath, 'utf8');
const sitemapUrls = new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => {
    const parsed = normalizeUrl(m[1]);
    return parsed ? parsed.normalized : null;
}).filter(Boolean));

const rows = parseCsv(fs.readFileSync(csvPath, 'utf8')).map((row) => {
    const url = String(row['排名靠前的网页'] || '').trim();
    const parsed = normalizeUrl(url);
    const hasQuery = Boolean(parsed?.query);
    const isWww = parsed?.host === 'www.pentaprompt.com';
    const inSitemap = parsed && !hasQuery && !isWww && sitemapUrls.has(parsed.normalized);
    return {
        url,
        clicks: num(row['点击次数']),
        impressions: num(row['展示']),
        ctr: row['点击率'] || '',
        position: row['排名'] || '',
        inSitemap,
        reason: inSitemap ? 'indexable' : isWww ? 'www/redirect' : hasQuery ? 'legacy query URL' : 'not in sitemap (noindex/legacy)'
    };
});

const sum = (list, key) => list.reduce((acc, item) => acc + item[key], 0);
const indexable = rows.filter((row) => row.inSitemap);
const legacy = rows.filter((row) => !row.inSitemap);
const sitemapSeen = new Set(indexable.map((row) => normalizeUrl(row.url)?.normalized));
const missing = [...sitemapUrls].filter((url) => !sitemapSeen.has(url));

const report = {
    generatedAt: new Date().toISOString(),
    csv: csvPath,
    sitemap: sitemapPath,
    sitemapUrls: sitemapUrls.size,
    totals: { rows: rows.length, clicks: sum(rows, 'clicks'), impressions: sum(rows, 'impressions') },
    indexable: {
        pages: indexable.length,
        clicks: sum(indexable, 'clicks'),
        impressions: sum(indexable, 'impressions'),
        ctr: sum(indexable, 'impressions') ? `${((sum(indexable, 'clicks') / sum(indexable, 'impressions')) * 100).toFixed(2)}%` : 'n/a',
        top: [...indexable].sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, 20)
    },
    legacy: {
        pages: legacy.length,
        clicks: sum(legacy, 'clicks'),
        impressions: sum(legacy, 'impressions'),
        top: [...legacy].sort((a, b) => b.impressions - a.impressions).slice(0, 15)
    },
    sitemapPagesWithoutImpressions: missing.length
};

const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(new Date());
const outDir = path.join(os.homedir(), 'dsh/PromptMaster-prompt-candidates');
fs.mkdirSync(outDir, { recursive: true });
const mdPath = path.join(outDir, `gsc-indexable-report-${date}.md`);
const lines = [
    `# GSC 可索引页 vs 历史页 — ${date}`,
    '',
    `CSV：${csvPath}`,
    `Sitemap：${sitemapUrls.size} 个 URL`,
    '',
    '## 总览',
    '',
    '| 指标 | 全部 | 可索引（在 sitemap） | 历史/不可索引 |',
    '|---|---:|---:|---:|',
    `| 页面数 | ${report.totals.rows} | ${report.indexable.pages} | ${report.legacy.pages} |`,
    `| 点击 | ${report.totals.clicks} | **${report.indexable.clicks}** | ${report.legacy.clicks} |`,
    `| 展示 | ${report.totals.impressions} | **${report.indexable.impressions}** | ${report.legacy.impressions} |`,
    `| CTR | — | ${report.indexable.ctr} | — |`,
    '',
    `Sitemap 中尚无展示的 URL：${missing.length} 个（正常，新页面还没曝光或未被抓取）。`,
    '',
    '## 可索引页面（按点击，前 20）',
    '',
    '| 点击 | 展示 | 排名 | URL |',
    '|---:|---:|---:|---|',
    ...report.indexable.top.map((r) => `| ${r.clicks} | ${r.impressions} | ${r.position} | ${r.url} |`),
    '',
    '## 历史/不可索引页面（按展示，前 15）',
    '',
    '| 点击 | 展示 | 原因 | URL |',
    '|---:|---:|---|---|',
    ...report.legacy.top.map((r) => `| ${r.clicks} | ${r.impressions} | ${r.reason} | ${r.url} |`),
    ''
];
fs.writeFileSync(mdPath, lines.join('\n'));
fs.writeFileSync(path.join(outDir, `gsc-indexable-report-${date}.json`), JSON.stringify(report, null, 2) + '\n');

console.log(`GSC report: ${mdPath}`);
console.log(`All: ${report.totals.clicks} clicks / ${report.totals.impressions} impressions (${report.totals.rows} pages)`);
console.log(`Indexable (in sitemap): ${report.indexable.clicks} clicks / ${report.indexable.impressions} impressions (${report.indexable.pages} pages) CTR ${report.indexable.ctr}`);
console.log(`Legacy/noindex: ${report.legacy.clicks} clicks / ${report.legacy.impressions} impressions (${report.legacy.pages} pages)`);
console.log(`Sitemap URLs: ${sitemapUrls.size}; without impressions: ${missing.length}`);
for (const row of report.indexable.top.slice(0, 8)) console.log(`  [indexable] ${row.clicks}c/${row.impressions}i ${row.url}`);
for (const row of report.legacy.top.slice(0, 5)) console.log(`  [legacy] ${row.clicks}c/${row.impressions}i ${row.reason} ${row.url}`);
