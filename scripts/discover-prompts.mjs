#!/usr/bin/env node
/**
 * Prompt discovery (read-only). Finds candidate prompt ideas from public sources,
 * de-duplicates against the current database and writes a review queue CSV.
 *
 *   node scripts/discover-prompts.mjs
 *
 * Sources: GitHub repositories/READMEs, Hacker News Algolia, Google News RSS,
 * optional Reddit (often blocked; failures are reported but do not fail the run).
 * It never writes to the database or publishes anything.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import pg from 'pg';
import dotenv from 'dotenv';

const ROOT = '/Users/lxx/coding/PromptMaster';
dotenv.config({ path: path.join(ROOT, '.env') });
const OUT = path.join(os.homedir(), 'dsh', 'PromptMaster-prompt-candidates');
fs.mkdirSync(OUT, { recursive: true });
const TODAY = new Date().toISOString().slice(0, 10);
const UA = 'PentaPromptDiscovery/1.0 (content research; contact: hello@pentaprompt.com)';

const CATEGORY_RULES = [
    ['VIDEO', /\b(video|sora|veo|kling|runway|seedance|shot|camera movement|storyboard|cinemagraph)\b/i],
    ['PHOTOGRAPHY', /\b(photo|portrait|lighting|midjourney|flux|stable diffusion|image prompt|lens|render|nano banana)\b/i],
    ['CODING', /\b(code|coding|function|api|debug|sql|python|javascript|typescript|regex)\b/i],
    ['SEO', /\b(seo|keyword|search intent|serp|meta description|content brief)\b/i],
    ['MARKETING', /\b(marketing|campaign|ad copy|audience|funnel|brand voice)\b/i],
    ['COMMERCIAL', /\b(product|ecommerce|commercial|packshot|advertising)\b/i],
    ['ART', /\b(illustration|poster|collage|art direction|typography|visual style)\b/i],
    ['BUSINESS', /\b(strategy|decision|memo|business plan|market analysis)\b/i],
    ['LEARNING', /\b(lesson|teach|explain|study|curriculum)\b/i],
    ['WRITING', /\b(write|writing|article|email|copy|blog|tone|story)\b/i]
];

const RISK_RULES = [
    ['ip_risk', /\b(dragon ball|naruto|one piece|harry potter|zelda|pokemon|marvel|disney|pixar|spider-man|batman|superman|star wars|lego|the nun|south park|stranger things|sailor moon|demon slayer|jujutsu|transformers|game of thrones|minecraft|fortnite|barbie)\b/i],
    ['people_risk', /\b(michael jackson|trump|hitler|elon musk|taylor swift|ronaldo|messi|akshay kumar)\b/i],
    ['nsfw_risk', /\b(nsfw|nude|naked|explicit|sexual|porn)\b/i]
];

const classify = (text) => {
    for (const [category, re] of CATEGORY_RULES) if (re.test(text)) return category;
    return 'PHOTOGRAPHY';
};
const risks = (text) => RISK_RULES.filter(([, re]) => re.test(text)).map(([name]) => name);
const normalize = (text) => String(text || '')
    .toLowerCase()
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, '');
const sha = (text) => crypto.createHash('sha1').update(text).digest('hex');
const decode = (text) => String(text || '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/<!\[CDATA\[|\]\]>/g, '');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const fetchText = async (url, { timeout = 20000 } = {}) => {
    const res = await fetch(url, {
        headers: { 'User-Agent': UA, Accept: 'application/json,text/plain,text/html,application/rss+xml' },
        signal: AbortSignal.timeout(timeout)
    });
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    return await res.text();
};

// ---- existing database fingerprints ----
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
const existing = (await pool.query('SELECT id, title_en, title_zh, content, source_link FROM prompts')).rows;
await pool.end();
const existingHashes = new Set();
const existingTitleHashes = new Set();
const existingSourceUrls = new Set();
for (const row of existing) {
    if (row.content) {
        const normalized = normalize(row.content);
        if (normalized) {
            existingHashes.add(sha(normalized));
            existingHashes.add(sha(normalized.slice(0, 300)));
        }
    }
    for (const title of [row.title_en, row.title_zh]) {
        const normalized = normalize(title);
        if (normalized) existingTitleHashes.add(sha(normalized));
    }
    if (row.source_link) existingSourceUrls.add(row.source_link);
}

const candidates = [];
const errors = [];


const PROMPT_BAD = /(git clone|npm install|pip install|docker run|<a href|badge|mcpServers|build status|@article|sponsor|contributing|license|table of contents|getting started|roadmap|requirements|readme|github\.com\/|https?:\/\/|^\s*#{1,6}\s|^\s*\!\[|^\s*\[!)/im;
const PROMPT_START = /^(you are|act as|i want you|your task|write|create|generate|design|compose|imagine|a photo|an image|prompt:|system prompt|role:|task:)/i;
const PROMPT_LABEL = /(^|\n)\s*(prompt|instruction|task)\s*[:：]/i;
const isPromptLike = (text) => {
    const value = String(text || "").trim();
    if (value.length < 80 || value.length > 1500) return false;
    if (PROMPT_BAD.test(value)) return false;
    const firstLine = value.split(/\n/).find((line) => line.trim()) || '';
    if (!PROMPT_START.test(firstLine.trim()) && !PROMPT_LABEL.test(value)) return false;
    const words = value.split(/\s+/).length;
    if (words < 8 && (value.match(/[\u4e00-\u9fff]/g) || []).length < 20) return false;
    return true;
};

const parseCsvRows = (text) => {
    const rows = [];
    let row = [], field = "", quoted = false;
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (quoted) {
            if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
            else if (ch === '"') quoted = false;
            else field += ch;
        } else if (ch === '"') quoted = true;
        else if (ch === ',') { row.push(field); field = ""; }
        else if (ch === '\n') { row.push(field); if (row.some((v) => v.trim())) rows.push(row); row = []; field = ""; }
        else field += ch;
    }
    row.push(field);
    if (row.some((v) => v.trim())) rows.push(row);
    return rows;
};

const addCandidate = (item) => {
    const text = String(item.raw_text || '').trim();
    if (text.length < 60 || text.length > 4000) return;
    if (item.source_type === 'github_prompt' && !isPromptLike(text)) return;
    const normalized = normalize(text);
    if (!normalized) return;
    const titleNormalized = normalize(item.title);
    const dup = existingHashes.has(sha(normalized.slice(0, 300))) || (titleNormalized && existingTitleHashes.has(sha(titleNormalized)));
    candidates.push({
        ...item,
        raw_text: text.slice(0, 2000),
        suggested_category: classify(item.title + ' ' + text),
        risk_flags: risks(item.title + ' ' + text).join('|'),
        dedupe: dup ? 'existing' : 'new',
        score: Number(item.score || 0),
        collected_at: new Date().toISOString()
    });
};

// ---- Known curated prompt CSV ----
try {
    const csv = await fetchText('https://raw.githubusercontent.com/f/awesome-chatgpt-prompts/main/prompts.csv');
    const parsed = parseCsvRows(csv);
    const header = parsed[0].map((h) => h.toLowerCase());
    const actIndex = header.indexOf('act');
    const promptIndex = header.indexOf('prompt');
    for (const row of parsed.slice(1)) {
        const act = actIndex >= 0 ? row[actIndex] : row[0];
        const prompt = promptIndex >= 0 ? row[promptIndex] : row[1];
        if (!act || !prompt) continue;
        addCandidate({
            source_type: 'curated_prompt',
            source: 'github:f/awesome-chatgpt-prompts',
            source_url: 'https://github.com/f/awesome-chatgpt-prompts',
            title: act.slice(0, 120),
            raw_text: prompt,
            score: 80
        });
    }
} catch (error) {
    errors.push('curated csv: ' + error.message);
}

// ---- GitHub ----
const GH_QUERIES = ['awesome prompts', 'midjourney prompts', 'prompt engineering', 'flux prompts', 'ai prompts'];
const seenRepos = new Set();
for (const query of GH_QUERIES) {
    try {
        const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=5`;
        const data = JSON.parse(await fetchText(url));
        for (const repo of data.items || []) {
            if (seenRepos.has(repo.full_name)) continue;
            seenRepos.add(repo.full_name);
            const stars = repo.stargazers_count || 0;
            const branch = repo.default_branch || 'main';
            let readme = '';
            for (const name of ['README.md', 'readme.md', 'README.MD']) {
                try {
                    readme = await fetchText(`https://raw.githubusercontent.com/${repo.full_name}/${branch}/${name}`);
                    break;
                } catch { /* try next */ }
            }
            if (!readme) continue;
            const blocks = [];
            const fenceRe = /```[a-zA-Z0-9_-]*\n([\s\S]*?)```/g;
            let match;
            while ((match = fenceRe.exec(readme))) {
                const block = match[1].trim();
                if (block.length >= 60 && block.length <= 1500) blocks.push(block);
            }
            // Prompt-like paragraphs/lines outside fenced blocks
            const plain = readme.replace(/```[\s\S]*?```/g, '\n');
            for (const line of plain.split(/\n+/)) {
                const trimmed = line.replace(/^[-*>\d.\s]+/, '').trim();
                if (trimmed.length >= 80 && trimmed.length <= 600 && /prompt|image|portrait|video|photograph/i.test(trimmed)) blocks.push(trimmed);
            }
            for (const block of blocks.slice(0, 10)) {
                addCandidate({
                    source_type: 'github_prompt',
                    source: `github:${repo.full_name}`,
                    source_url: repo.html_url,
                    title: `${repo.name}: ${block.replace(/\s+/g, ' ').slice(0, 70)}`,
                    raw_text: block,
                    score: 55 + Math.log10(Math.max(stars, 1)) * 2
                });
            }
        }
        await sleep(500);
    } catch (error) {
        errors.push(`github ${query}: ${error.message}`);
    }
}

// ---- Hacker News (article leads) ----
for (const query of ['midjourney prompt', 'AI prompt engineering', 'prompt library', 'image prompt']) {
    try {
        const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=8`;
        const data = JSON.parse(await fetchText(url));
        for (const hit of data.hits || []) {
            if (!hit.title) continue;
            addCandidate({
                source_type: 'article_lead',
                source: 'hackernews',
                source_url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
                title: hit.title,
                raw_text: [hit.title, hit.story_text || '', hit.url || ''].filter(Boolean).join('\n'),
                score: 35 + Math.log10(Math.max(Number(hit.points) || 1, 1)) * 3
            });
        }
        await sleep(500);
    } catch (error) {
        errors.push(`hn ${query}: ${error.message}`);
    }
}

// ---- Google News RSS (article leads) ----
for (const query of ['AI prompt engineering', 'midjourney prompt', 'AI prompt library']) {
    try {
        const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;
        const xml = await fetchText(url);
        const itemRe = /<item>([\s\S]*?)<\/item>/g;
        let match;
        let count = 0;
        while ((match = itemRe.exec(xml)) && count < 8) {
            const item = match[1];
            const title = decode((item.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '').trim();
            const link = decode((item.match(/<link>([\s\S]*?)<\/link>/) || [])[1] || '').trim();
            const pubDate = decode((item.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1] || '').trim();
            if (!title) continue;
            addCandidate({
                source_type: 'article_lead',
                source: 'google_news',
                source_url: link,
                title,
                raw_text: [title, pubDate, link].filter(Boolean).join('\n'),
                score: 30
            });
            count++;
        }
        await sleep(500);
    } catch (error) {
        errors.push(`google_news ${query}: ${error.message}`);
    }
}

// ---- Reddit (optional: often 403 from this network; don't fail the run) ----
for (const sub of ['StableDiffusion', 'midjourney', 'PromptEngineering']) {
    try {
        const url = `https://www.reddit.com/r/${sub}/top.json?t=week&limit=10`;
        const data = JSON.parse(await fetchText(url));
        for (const child of data.data?.children || []) {
            const post = child.data;
            if (!post) continue;
            const text = [post.title, post.selftext].filter(Boolean).join('\n');
            if (text.length < 80) continue;
            addCandidate({
                source_type: 'reddit_post',
                source: `reddit:r/${sub}`,
                source_url: `https://www.reddit.com${post.permalink || ''}`,
                title: post.title || '',
                raw_text: text,
                score: Math.log10((post.ups || 0) + (post.num_comments || 0) * 2 + 1) * 10
            });
        }
        await sleep(1000);
    } catch (error) {
        errors.push(`reddit ${sub}: ${error.message}`);
    }
}

// Dedupe within candidates by normalized first 300 chars
const seen = new Set();
const unique = [];
for (const item of candidates.sort((a, b) => b.score - a.score)) {
    const key = sha(normalize(item.raw_text).slice(0, 300));
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
}

const safe = unique.filter((item) => item.dedupe === 'new' && !item.risk_flags);
const byCategory = {};
for (const item of safe) (byCategory[item.suggested_category] ||= []).push(item);
const balanced = [];
for (const items of Object.values(byCategory)) balanced.push(...items.slice(0, 20));
const fresh = balanced.sort((a, b) => b.score - a.score).slice(0, 100);
// Larger safe pool for the daily shortlist rotation (top 80 per category).
const poolBalanced = [];
for (const items of Object.values(byCategory)) poolBalanced.push(...items.slice(0, 80));
const safePool = poolBalanced.sort((a, b) => b.score - a.score);
const needsReview = unique.filter((item) => item.dedupe === 'new' && item.risk_flags).slice(0, 50);
const existingHits = unique.filter((item) => item.dedupe === 'existing').length;

const esc = (value) => `"${String(value ?? '').replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;
const headers = ['source_type', 'source', 'title', 'source_url', 'suggested_category', 'score', 'risk_flags', 'dedupe', 'raw_text'];
const rows = [...fresh, ...needsReview];
const lines = [headers.join(',')];
for (const item of rows) {
    lines.push([item.source_type, item.source, item.title, item.source_url, item.suggested_category, item.score.toFixed(1), item.risk_flags, item.dedupe, item.raw_text].map(esc).join(','));
}
fs.writeFileSync(path.join(OUT, `candidates-${TODAY}.csv`), `${lines.join('\n')}\n`);
fs.writeFileSync(path.join(OUT, 'latest.csv'), `${lines.join('\n')}\n`);
const poolLines = [headers.join(',')];
for (const item of safePool) {
    poolLines.push([item.source_type, item.source, item.title, item.source_url, item.suggested_category, item.score.toFixed(1), item.risk_flags, item.dedupe, item.raw_text].map(esc).join(','));
}
fs.writeFileSync(path.join(OUT, 'pool.csv'), `${poolLines.join('\n')}\n`);

const bySource = {};
for (const item of unique) bySource[item.source_type] = (bySource[item.source_type] || 0) + 1;
const summary = {
    generatedAt: new Date().toISOString(),
    sources: bySource,
    totalCandidates: unique.length,
    fresh: fresh.length,
    pool: safePool.length,
    needsReview: needsReview.length,
    existingHits,
    errors,
    topCategories: Object.entries(fresh.reduce((acc, item) => {
        acc[item.suggested_category] = (acc[item.suggested_category] || 0) + 1;
        return acc;
    }, {})).sort((a, b) => b[1] - a[1]),
    outputCsv: path.join(OUT, `candidates-${TODAY}.csv`)
};
fs.writeFileSync(path.join(OUT, 'run-summary.json'), `${JSON.stringify(summary, null, 2)}\n`);

const md = [
    '# PentaPrompt 提示词候选清单',
    '',
    `生成时间：${summary.generatedAt}`,
    '',
    '## 汇总',
    '',
    `- 抓取候选：${summary.totalCandidates}`,
    `- 可直接评审：${summary.fresh}`,
    `- 带风险标记需人工判断：${summary.needsReview}`,
    `- 与现有库重复：${summary.existingHits}`,
    `- 来源：${JSON.stringify(bySource)}`,
    ...(errors.length ? ['', '## 抓取错误', '', ...errors.map((e) => `- ${e}`)] : []),
    '',
    '## 评分最高的候选',
    '',
    ...fresh.slice(0, 15).map((item, index) => `${index + 1}. [${item.title}](${item.source_url}) — ${item.suggested_category} · ${item.source_type} · score ${item.score.toFixed(1)}`),
    '',
    '## 风险标记候选',
    '',
    ...needsReview.slice(0, 10).map((item) => `- ${item.title} — ${item.risk_flags} — ${item.source_url}`),
    '',
    '> 说明：这些是候选，不是可发布内容。发布前必须改写、测试、配原创示例并人工复核。'
];
fs.writeFileSync(path.join(OUT, 'latest.md'), `${md.join('\n')}\n`);
console.log(JSON.stringify(summary, null, 2));
console.log('output:', OUT);
