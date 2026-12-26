#!/usr/bin/env node
/**
 * Rewrite legacy imported prompts (existing IDs) into indexable flagship pages.
 *
 *   node scripts/rewrite-legacy-prompts.mjs local/content/legacy-rewrite-batch.json --deploy
 *
 * Keeps source_link attribution, preserves preview_image_url, replaces title/description/content/
 * usage/expected_output/tags, adds __index, merges editorial & flagship list, appends guide prompt
 * links, rebuilds, verifies and deploys. Stops before commit on validation/build/verify failure.
 */
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import dotenv from 'dotenv';
import pg from 'pg';

const ROOT = '/Users/lxx/coding/PromptMaster';
dotenv.config({ path: path.join(ROOT, '.env') });
process.chdir(ROOT);

const argv = process.argv.slice(2);
const draftPath = argv.find((arg) => !arg.startsWith('--'));
const DEPLOY = !argv.includes('--no-deploy');
if (!draftPath) { console.error('Usage: node scripts/rewrite-legacy-prompts.mjs <draft.json> [--no-deploy]'); process.exit(2); }
const rootPath = (rel) => path.join(ROOT, rel);
const readJson = (rel) => JSON.parse(fs.readFileSync(rootPath(rel), 'utf8'));
const writeJson = (rel, data) => fs.writeFileSync(rootPath(rel), JSON.stringify(data, null, 2) + '\n');
const run = (cmd, args) => { console.log(`\n$ ${cmd} ${args.join(' ')}`); return execFileSync(cmd, args, { cwd: ROOT, stdio: 'inherit' }); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const countEn = (text) => (String(text || '').match(/[A-Za-z][A-Za-z'-]*/g) || []).length;
const countZh = (text) => (String(text || '').match(/[\u4e00-\u9fff]/g) || []).length;
const fail = (message) => { console.error(`\n✖ ABORT: ${message}`); throw new Error(message); };
const EN_HEADINGS = ['Why this prompt works', 'How to use it', 'Parameters to tune', 'Common failure modes', 'Before/after rewrites'];
const ZH_HEADINGS = ['为什么这样写', '使用步骤', '可调参数', '常见失败与修正', '改写前后对比'];
const ALLOWED_CATEGORIES = new Set(['BUSINESS', 'CODING', 'WRITING', 'COMMERCIAL', 'PHOTOGRAPHY', 'VIDEO', 'ART', 'FUN', 'LEARNING', 'SEO', 'MARKETING']);

const draft = JSON.parse(fs.readFileSync(path.resolve(draftPath), 'utf8'));
const items = Array.isArray(draft.items) ? draft.items : [];
const runDate = draft.date || new Date().toISOString().slice(0, 10);
const errors = [];
const seenIds = new Set();
for (const [index, item] of items.entries()) {
    const label = `item[${index}] ${item.id || '(no id)'}`;
    if (!/^[0-9]{1,32}$/.test(String(item.id || ''))) errors.push(`${label}: id must be numeric`);
    if (seenIds.has(String(item.id))) errors.push(`${label}: duplicate id`);
    seenIds.add(String(item.id));
    if (!item.title_en || countEn(item.title_en) < 3) errors.push(`${label}: title_en missing`);
    if (!item.title_zh || countZh(item.title_zh) < 2) errors.push(`${label}: title_zh missing`);
    if (!ALLOWED_CATEGORIES.has(item.category)) errors.push(`${label}: bad category ${item.category}`);
    if (!Array.isArray(item.tags) || !item.tags.length) errors.push(`${label}: tags required`);
    if (!item.usage || !item.expected_output) errors.push(`${label}: usage/expected_output required`);
    const enWords = countEn(item.content); const zhChars = countZh(item.chinese_content);
    if (enWords < 300 || enWords > 480) errors.push(`${label}: content EN ${enWords} outside 300–480`);
    if (zhChars < 220 || zhChars > 420) errors.push(`${label}: chinese_content Han ${zhChars} outside 220–420`);
    if (!Array.isArray(item.guideSlugs) || !item.guideSlugs.length) errors.push(`${label}: guideSlugs required`);
    for (const lang of ['en', 'zh']) {
        const sections = item.editorial?.[lang]?.sections;
        if (!Array.isArray(sections) || sections.length !== 5) { errors.push(`${label}: editorial.${lang} needs 5 sections`); continue; }
        const headings = sections.map((s) => s.heading);
        if (JSON.stringify(headings) !== JSON.stringify(lang === 'en' ? EN_HEADINGS : ZH_HEADINGS)) errors.push(`${label}: editorial.${lang} headings mismatch`);
    }
    const edEn = (item.editorial?.en?.sections || []).map((s) => [s.heading, ...(s.paragraphs || []), ...(s.steps || []), ...(s.bullets || [])].join(' ')).join(' ');
    const edZh = (item.editorial?.zh?.sections || []).map((s) => [s.heading, ...(s.paragraphs || []), ...(s.steps || []), ...(s.bullets || [])].join(' ')).join(' ');
    const edEnWords = countEn(edEn); const edZhChars = countZh(edZh);
    if (edEnWords < 500 || edEnWords > 850) errors.push(`${label}: editorial EN ${edEnWords} outside 500–850`);
    if (edZhChars < 380 || edZhChars > 650) errors.push(`${label}: editorial ZH ${edZhChars} outside 380–650`);
    const totalEn = enWords + edEnWords + countEn(item.usage) + countEn(item.expected_output) + countEn(item.description_en);
    if (totalEn < 900) errors.push(`${label}: total EN ${totalEn} < 900`);
}

const guideFiles = fs.readdirSync(rootPath('local/content')).filter((f) => /^(guide-expansion-batch-\d+|guides-batch-\d+)\.json$/.test(f));
const guideSources = new Map();
for (const file of guideFiles) {
    const data = readJson(`local/content/${file}`);
    for (const guide of data.items || data.guides || []) {
        if (!guideSources.has(guide.slug)) guideSources.set(guide.slug, []);
        guideSources.get(guide.slug).push({ file, guide, data, inItems: Array.isArray(data.items) });
    }
}
for (const item of items) {
    for (const slug of item.guideSlugs || []) {
        const sources = guideSources.get(slug) || [];
        if (!sources.length) { errors.push(`guide not found: ${slug}`); continue; }
        const withLinks = sources.find((s) => Array.isArray(s.guide.promptLinks));
        if (!withLinks) { errors.push(`guide ${slug} has no promptLinks`); continue; }
        if (!withLinks.guide.promptLinks.some((l) => String(l.id) === String(item.id)) && withLinks.guide.promptLinks.length >= 6) errors.push(`guide ${slug} full (6 links)`);
    }
}
if (errors.length) { console.error('Validation errors:\n- ' + errors.join('\n- ')); process.exit(1); }

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
const client = await pool.connect();
try {
    const categories = (await client.query('SELECT DISTINCT category FROM prompts')).rows.map((r) => r.category);
    for (const item of items) {
        if (!categories.includes(item.category)) fail(`category not in DB: ${item.category}`);
        const row = (await client.query('SELECT id, title_en, source_link, preview_image_url FROM prompts WHERE id = $1', [String(item.id)])).rows[0];
        if (!row) fail(`prompt ${item.id} not found in DB`);
        if (item.source_link && row.source_link !== item.source_link) fail(`source_link mismatch for ${item.id}`);
        if (!row.source_link) fail(`prompt ${item.id} has no source_link — legacy rewrite expects one`);
        const dup = await client.query('SELECT id FROM prompts WHERE lower(title_en) = lower($1) AND id <> $2 LIMIT 1', [item.title_en, String(item.id)]);
        if (dup.rows[0]) fail(`duplicate title_en: ${item.title_en} (existing ${dup.rows[0].id})`);
    }
    console.log(`Validation OK: ${items.length} legacy prompts: ${items.map((i) => i.id).join(', ')}`);

    // DB update; merge tags; add __index; keep source_link/preview_image_url untouched.
    await client.query('BEGIN');
    for (const item of items) {
        const row = (await client.query('SELECT tags FROM prompts WHERE id = $1', [String(item.id)])).rows[0];
        const existingTags = Array.isArray(row.tags) ? row.tags.map(String) : [];
        const tags = [...new Set([...existingTags, ...(item.tags || []).map(String)].filter((t) => t !== '__noindex' && t !== '__index'))];
        tags.push('__index');
        await client.query(`
            UPDATE prompts SET title_en=$2, title_zh=$3, description_en=$4, description_zh=$5,
                category=$6, tags=$7::jsonb, content=$8, chinese_content=$9,
                expected_output=$10, usage=$11, prompt_type=$12
            WHERE id=$1
        `, [String(item.id), item.title_en, item.title_zh, item.description_en, item.description_zh, item.category, JSON.stringify(tags), item.content, item.chinese_content, item.expected_output, item.usage, item.prompt_type || 'video']);
        console.log(`updated prompt ${item.id} | tags ${tags.join(',')}`);
    }
    await client.query('COMMIT');

    // Editorials + flagship list.
    const editorial = readJson('src/data/promptEditorials.json');
    const map = new Map((editorial.items || []).map((entry) => [String(entry.id), entry]));
    for (const item of items) map.set(String(item.id), { id: String(item.id), en: item.editorial.en, zh: item.editorial.zh });
    const flagship = readJson('local/content/flagship-input.json');
    for (const item of items) if (!flagship.ids.includes(String(item.id))) flagship.ids.push(String(item.id));
    const order = flagship.ids.map(String);
    const sorted = [...map.values()].sort((a, b) => {
        const ia = order.indexOf(String(a.id)); const ib = order.indexOf(String(b.id));
        return (ia < 0 ? 9999 : ia) - (ib < 0 ? 9999 : ib);
    });
    writeJson('src/data/promptEditorials.json', { items: sorted });
    writeJson('local/content/flagship-input.json', flagship);
    console.log(`editorials=${sorted.length}, flagship=${flagship.ids.length}`);

    // Guide prompt links.
    const changedSources = new Map();
    for (const item of items) {
        for (const slug of item.guideSlugs) {
            const source = guideSources.get(slug).find((s) => Array.isArray(s.guide.promptLinks));
            if (!source) fail(`guide ${slug} promptLinks source vanished`);
            if (source.guide.promptLinks.some((l) => String(l.id) === String(item.id))) continue;
            source.guide.promptLinks.push({ id: String(item.id), title: { en: item.title_en, zh: item.title_zh } });
            changedSources.set(source.file, source.data);
            console.log(`guide ${slug} += prompt ${item.id} (now ${source.guide.promptLinks.length})`);
        }
    }
    for (const [file, data] of changedSources) writeJson(`local/content/${file}`, data);

    run('node', ['scripts/compile-guide-expansions.mjs']);
    run('node', ['scripts/compile-guides.mjs']);
    try {
        run('node', ['scripts/compile-guide-examples.mjs']);
    } catch (error) {
        console.log('compile-guide-examples failed once; retrying after 2s…');
        await sleep(2000);
        run('node', ['scripts/compile-guide-examples.mjs']);
    }

    run('npm', ['run', 'build']);
    run('node', ['scripts/verify-adsense-readiness.mjs']);

    const sitemap = fs.readFileSync(rootPath('public/sitemap.xml'), 'utf8');
    for (const item of items) {
        for (const prefix of ['', 'zh/']) {
            const htmlPath = rootPath(`dist/${prefix}prompt/${item.id}/index.html`);
            if (!fs.existsSync(htmlPath)) fail(`missing built page ${htmlPath}`);
            const html = fs.readFileSync(htmlPath, 'utf8');
            if (!/name="robots"[^>]*content="index, follow/.test(html)) fail(`${prefix}prompt/${item.id} not indexable`);
            if (!html.includes(prefix ? '编辑解读' : 'Editorial notes')) fail(`${prefix}prompt/${item.id} missing editorial`);
            if (!sitemap.includes(`https://pentaprompt.com/${prefix}prompt/${item.id}<`)) fail(`sitemap missing ${prefix}prompt/${item.id}`);
            if (item.source_link && !html.includes('x.com/')) fail(`${prefix}prompt/${item.id} missing source attribution`);
            const guidePrefix = prefix ? '/zh' : '';
            for (const slug of item.guideSlugs) {
                if (!html.includes(`href="${guidePrefix}/guides/${slug}"`)) fail(`${prefix}prompt/${item.id} missing guide link ${slug}`);
            }
        }
        console.log(`local page OK ${item.id}: indexable, editorial, source attribution, guide links, in sitemap`);
    }
    console.log('BUILD + VERIFY PASSED — ready to commit');

    let commitHash = '';
    if (DEPLOY) {
        run('git', ['add', '-A']);
        const status = execFileSync('git', ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' }).trim();
        if (status) {
            const message = `content: rewrite ${items.length} legacy video prompts as indexable pages (${runDate})\n\n${items.map((i) => `${i.id} — ${i.title_en}`).join('\n')}\n\n+ near-page-one guide targeting`;
            run('git', ['commit', '-m', message]);
            commitHash = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
            run('git', ['push', 'origin', 'main']);
            console.log(`pushed main (${commitHash})`);
        } else console.log('git tree clean — nothing to commit');

        const base = 'https://pentaprompt.com';
        const deadline = Date.now() + 360000;
        let live = false;
        while (Date.now() < deadline) {
            try {
                const sm = await fetch(`${base}/sitemap.xml`, { signal: AbortSignal.timeout(20000) }).then((r) => r.text());
                const okSitemap = items.every((i) => sm.includes(`https://pentaprompt.com/prompt/${i.id}<`) && sm.includes(`https://pentaprompt.com/zh/prompt/${i.id}<`));
                let okPages = true;
                for (const i of items) {
                    const res = await fetch(`${base}/prompt/${i.id}`, { signal: AbortSignal.timeout(20000) });
                    if (res.status !== 200) { okPages = false; break; }
                    const html = await res.text();
                    if (!/name="robots"[^>]*content="index, follow/.test(html) || !html.includes('Editorial notes')) { okPages = false; break; }
                }
                console.log(`deploy poll ${new Date().toISOString()}: sitemap=${okSitemap} pages=${okPages}`);
                if (okSitemap && okPages) { live = true; break; }
            } catch (error) { console.log('deploy poll error:', error.message); }
            await sleep(10000);
        }
        if (!live) fail('production did not show all rewritten pages/sitemap within 6 minutes');
        console.log('PRODUCTION VERIFIED LIVE');
    }

    const report = { date: runDate, commit: commitHash, deployed: DEPLOY, items: items.map((i) => ({ id: String(i.id), title_en: i.title_en, category: i.category, guideSlugs: i.guideSlugs })), finishedAt: new Date().toISOString() };
    fs.mkdirSync(rootPath('local/reports'), { recursive: true });
    fs.writeFileSync(rootPath(`local/reports/legacy-rewrite-${runDate}.json`), JSON.stringify(report, null, 2) + '\n');
    console.log('\nLEGACY REWRITE COMPLETE', JSON.stringify(report));
} catch (error) {
    console.error('\nABORTED:', error.message);
    process.exitCode = 1;
} finally {
    client.release();
    await pool.end();
}
