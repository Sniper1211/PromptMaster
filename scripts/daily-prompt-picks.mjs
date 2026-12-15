#!/usr/bin/env node
/**
 * Daily prompt candidate shortlist (read-only against the library/DB; no publishing).
 * Picks a few unseen safe candidates from the latest discovery pool, with category rotation,
 * and stores picks so the same candidate is not reported twice.
 *
 * Usage: node scripts/daily-prompt-picks.mjs [--count 3]
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';

const OUT = path.join(os.homedir(), 'dsh/PromptMaster-prompt-candidates');
const argv = process.argv.slice(2);
const getArg = (name, fallback) => {
    const index = argv.indexOf(`--${name}`);
    return index >= 0 && argv[index + 1] ? argv[index + 1] : fallback;
};
const count = Math.max(1, Math.min(8, Number(getArg('count', '3')) || 3));
const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(new Date());

const poolPath = fs.existsSync(path.join(OUT, 'pool.csv'))
    ? path.join(OUT, 'pool.csv')
    : path.join(OUT, 'latest.csv');
const statePath = path.join(OUT, 'daily-picks-state.json');
const mdPath = path.join(OUT, `daily-picks-${date}.md`);
const jsonPath = path.join(OUT, `daily-picks-${date}.json`);

if (!fs.existsSync(poolPath)) {
    console.error(`未找到候选池：${poolPath}。请先运行 scripts/discover-prompts.mjs（月度发现任务）。`);
    process.exit(1);
}

// Minimal CSV parser supporting quoted fields, escaped quotes and newlines inside quotes.
function parseCsv(text) {
    const rows = [];
    let row = [];
    let field = '';
    let quoted = false;
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (quoted) {
            if (ch === '"') {
                if (text[i + 1] === '"') { field += '"'; i++; }
                else quoted = false;
            } else field += ch;
        } else if (ch === '"') quoted = true;
        else if (ch === ',') { row.push(field); field = ''; }
        else if (ch === '\n') { row.push(field); field = ''; rows.push(row); row = []; }
        else if (ch !== '\r') field += ch;
    }
    if (field.length || row.length) { row.push(field); rows.push(row); }
    const [headers, ...data] = rows.filter((r) => r.length > 1 || (r[0] || '').trim());
    return data.map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i] ?? ''])));
}

const keyOf = (item) => crypto.createHash('sha1').update(`${item.source_url}|${item.title}`).digest('hex').slice(0, 16);
const pool = parseCsv(fs.readFileSync(poolPath, 'utf8'))
    .filter((item) => item.dedupe === 'new' && !item.risk_flags)
    .filter((item) => item.title && item.source_url);

let state = { seen: {}, days: {} };
try { state = { ...state, ...JSON.parse(fs.readFileSync(statePath, 'utf8')) }; } catch { /* first run */ }
state.seen ||= {};
state.days ||= {};

const byKey = new Map(pool.map((item) => [keyOf(item), item]));
let picks;
let reused = false;
if (Array.isArray(state.days[date]) && state.days[date].length) {
    picks = state.days[date].map((key) => byKey.get(key)).filter(Boolean);
    reused = true;
} else {
    const unseen = pool.filter((item) => !state.seen[keyOf(item)]);
    const byCategory = new Map();
    for (const item of unseen) {
        if (!byCategory.has(item.suggested_category)) byCategory.set(item.suggested_category, []);
        byCategory.get(item.suggested_category).push(item);
    }
    const categories = [...byCategory.keys()].sort();
    const dayNumber = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86400000);
    const start = categories.length ? dayNumber % categories.length : 0;
    picks = [];
    const used = new Set();
    // Round-robin across categories for variety, highest score first within each category.
    const maxRounds = Math.max(1, count);
    for (let round = 0; round < maxRounds && picks.length < count; round++) {
        for (let offset = 0; offset < categories.length && picks.length < count; offset++) {
            const category = categories[(start + offset) % categories.length];
            const list = byCategory.get(category).filter((item) => !used.has(keyOf(item)));
            if (list.length) {
                const pick = [...list].sort((a, b) => Number(b.score) - Number(a.score))[0];
                used.add(keyOf(pick));
                picks.push(pick);
            }
        }
    }
    if (picks.length < count) {
        for (const item of unseen.sort((a, b) => Number(b.score) - Number(a.score))) {
            if (picks.length >= count) break;
            if (!used.has(keyOf(item))) { used.add(keyOf(item)); picks.push(item); }
        }
    }
    for (const item of picks) state.seen[keyOf(item)] = date;
    state.days[date] = picks.map(keyOf);
}

const remaining = pool.filter((item) => !state.seen[keyOf(item)]).length;
const lines = [
    `# PentaPrompt 每日提示词候选 — ${date}`,
    '',
    `候选池：${pool.length} 条；今天挑选 ${picks.length} 条；未筛剩余：${remaining} 条${reused ? '（今日已选过，复用当天结果）' : ''}。`,
    '',
    '> 这些只是灵感候选，**不是可发布内容**。最终入库的提示词必须是原创改写（`source_link` 为空），不要照搬原文、不要引用 noindex/导入内容；配原创示例图并人工审核。',
    ''
];
picks.forEach((item, index) => {
    const snippet = String(item.raw_text || '').replace(/\s+/g, ' ').slice(0, 260);
    lines.push(`## ${index + 1}. ${item.title}`);
    lines.push(`- 分类：${item.suggested_category}`);
    lines.push(`- 来源：${item.source_type}${item.source ? `（${item.source}）` : ''}`);
    lines.push(`- 链接：${item.source_url}`);
    lines.push(`- 分数：${item.score}`);
    lines.push(`- 原文摘要：${snippet}${String(item.raw_text || '').length > 260 ? '…' : ''}`);
    lines.push('');
});
if (!picks.length) {
    lines.push('候选池已经筛完（没有未使用的新候选）。可以等下一次月度发现任务补充，或接入新的候选来源。');
}
fs.writeFileSync(mdPath, `${lines.join('\n')}\n`);
fs.writeFileSync(jsonPath, JSON.stringify({ date, poolSize: pool.length, remaining, reused, picks }, null, 2) + '\n');
fs.writeFileSync(statePath, JSON.stringify(state, null, 2) + '\n');

console.log(`daily picks ${date}: ${picks.length} picked, ${remaining} remaining in pool (${poolPath})`);
console.log(`md: ${mdPath}`);
for (const [index, item] of picks.entries()) {
    console.log(`${index + 1}. [${item.suggested_category}] ${item.title} — ${item.source_url}`);
}
if (!picks.length) console.log('POOL_EXHAUSTED: no unseen safe candidates; wait for monthly discovery or add sources.');
