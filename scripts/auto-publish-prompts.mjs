#!/usr/bin/env node
/**
 * End-to-end automatic publish for original PentaPrompt prompts.
 *
 *   node scripts/auto-publish-prompts.mjs local/content/auto-publish-<date>.json --deploy
 *     [--cover-dir <folder>] [--skip-covers] [--no-deploy]
 *
 * Steps: validate drafts → upsert DB (source_link NULL) → merge editorials/flagship list
 * → append prompt links to guides → compile guides → import/generate covers (existing
 * publish pipeline) → build → verify:adsense → commit/push → wait for production → verify.
 *
 * Draft JSON:
 * { "date": "2026-12-21", "items": [{
 *     "id": "1797862556411", "title_en": "...", "title_zh": "...",
 *     "description_en": "...", "description_zh": "...", "category": "VIDEO",
 *     "tags": ["..."], "content": "...", "chinese_content": "...",
 *     "usage": "...", "expected_output": "...", "prompt_type": "text",
 *     "preview_image_url": "", "guideSlugs": ["evaluating-ai-output"],
 *     "editorial": { "en": {"sections": [...]}, "zh": {"sections": [...]} },
 *     "coverFile": "/Users/lxx/pm-images/<id>.jpg"
 * }]}
 *
 * Safety: every validation/build/verify failure aborts BEFORE git commit/push.
 * DB writes already made stay visible to the operator for recovery; the script prints
 * exactly which step failed and does not retry silently.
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
const hasFlag = (name) => argv.includes(`--${name}`);
const getArg = (name, fallback = '') => {
    const index = argv.indexOf(`--${name}`);
    return index >= 0 && argv[index + 1] ? argv[index + 1] : fallback;
};
const DEPLOY = !hasFlag('--no-deploy');
const SKIP_COVERS = hasFlag('--skip-covers');
const COVER_DIR = getArg('--cover-dir', '');

if (!draftPath) {
    console.error('Usage: node scripts/auto-publish-prompts.mjs <draft.json> [--deploy|--no-deploy] [--cover-dir <dir>] [--skip-covers]');
    process.exit(2);
}

const rootPath = (relative) => path.join(ROOT, relative);
const readJson = (relative) => JSON.parse(fs.readFileSync(rootPath(relative), 'utf8'));
const writeJson = (relative, value) => fs.writeFileSync(rootPath(relative), JSON.stringify(value, null, 2) + '\n');
const run = (command, args, options = {}) => {
    console.log(`\n$ ${command} ${args.join(' ')}`);
    return execFileSync(command, args, { cwd: ROOT, stdio: 'inherit', ...options });
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const countEn = (text) => (String(text || '').match(/[A-Za-z][A-Za-z'-]*/g) || []).length;
const countZh = (text) => (String(text || '').match(/[\u4e00-\u9fff]/g) || []).length;
const fail = (message) => {
    console.error(`\n✖ ABORT: ${message}`);
    process.exitCode = 1;
    throw new Error(message);
};

const EN_HEADINGS = ['Why this prompt works', 'How to use it', 'Parameters to tune', 'Common failure modes', 'Before/after rewrites'];
const ZH_HEADINGS = ['为什么这样写', '使用步骤', '可调参数', '常见失败与修正', '改写前后对比'];
const ALLOWED_CATEGORIES = new Set(['BUSINESS', 'CODING', 'WRITING', 'COMMERCIAL', 'PHOTOGRAPHY', 'VIDEO', 'ART', 'FUN', 'LEARNING', 'SEO', 'MARKETING']);

const draft = JSON.parse(fs.readFileSync(path.resolve(draftPath), 'utf8'));
const items = Array.isArray(draft.items) ? draft.items : [];
const runDate = draft.date || new Date().toISOString().slice(0, 10);
const errors = [];

// ---------------------------------------------------------------- 1. validation
if (!items.length) errors.push('draft.items is empty');
if (items.length > 5) errors.push(`too many items (${items.length}); expected 1–5`);
const seenIds = new Set();
const seenTitles = new Set();
for (const [index, item] of items.entries()) {
    const label = `item[${index}] ${item.id || '(no id)'}`;
    if (!/^[0-9]{1,32}$/.test(String(item.id || ''))) errors.push(`${label}: id must be numeric`);
    if (seenIds.has(String(item.id))) errors.push(`${label}: duplicate id`);
    if (item.id) seenIds.add(String(item.id));
    if (!item.title_en || countEn(item.title_en) < 3) errors.push(`${label}: missing title_en`);
    if (!item.title_zh || countZh(item.title_zh) < 2) errors.push(`${label}: missing title_zh`);
    const titleKey = String(item.title_en || '').trim().toLowerCase();
    if (seenTitles.has(titleKey)) errors.push(`${label}: duplicate title_en`);
    seenTitles.add(titleKey);
    if (!ALLOWED_CATEGORIES.has(item.category)) errors.push(`${label}: category must be one of ${[...ALLOWED_CATEGORIES].join(', ')}`);
    if (!Array.isArray(item.tags) || !item.tags.length) errors.push(`${label}: tags required`);
    if ((item.tags || []).some((tag) => String(tag).includes('noindex'))) errors.push(`${label}: tags must not contain noindex/__noindex`);
    const enWords = countEn(item.content);
    const zhChars = countZh(item.chinese_content);
    if (enWords < 300 || enWords > 480) errors.push(`${label}: content EN words ${enWords} outside 300–480`);
    if (zhChars < 220 || zhChars > 420) errors.push(`${label}: chinese_content Han chars ${zhChars} outside 220–420`);
    if (!item.usage || !item.expected_output) errors.push(`${label}: usage and expected_output required`);
    if (!Array.isArray(item.guideSlugs) || !item.guideSlugs.length) errors.push(`${label}: guideSlugs required`);
    for (const lang of ['en', 'zh']) {
        const sections = item.editorial?.[lang]?.sections;
        if (!Array.isArray(sections) || sections.length !== 5) { errors.push(`${label}: editorial.${lang}.sections must have 5 sections`); continue; }
        const headings = sections.map((section) => section.heading);
        const expected = lang === 'en' ? EN_HEADINGS : ZH_HEADINGS;
        if (JSON.stringify(headings) !== JSON.stringify(expected)) errors.push(`${label}: editorial.${lang} headings mismatch: ${JSON.stringify(headings)}`);
        if (sections.some((section) => !section || typeof section !== 'object')) errors.push(`${label}: editorial.${lang} section malformed`);
    }
    const edEn = item.editorial?.en?.sections || [];
    const edZh = item.editorial?.zh?.sections || [];
    const edEnText = edEn.map((s) => [s.heading, ...(s.paragraphs || []), ...(s.steps || []), ...(s.bullets || [])].join(' ')).join(' ');
    const edZhText = edZh.map((s) => [s.heading, ...(s.paragraphs || []), ...(s.steps || []), ...(s.bullets || [])].join(' ')).join(' ');
    const edEnWords = countEn(edEnText);
    const edZhChars = countZh(edZhText);
    if (edEnWords < 500 || edEnWords > 850) errors.push(`${label}: editorial EN words ${edEnWords} outside 500–850`);
    if (edZhChars < 380 || edZhChars > 650) errors.push(`${label}: editorial ZH Han ${edZhChars} outside 380–650`);
    const totalEn = enWords + edEnWords + countEn(item.usage) + countEn(item.expected_output) + countEn(item.description_en);
    if (totalEn < 900) errors.push(`${label}: total page EN words ${totalEn} below 900`);
    if (!SKIP_COVERS && !item.coverFile && !item.preview_image_url) errors.push(`${label}: needs coverFile or preview_image_url (or pass --skip-covers)`);
    for (const slug of item.guideSlugs || []) {
        if (!fs.existsSync(rootPath(`local/content`))) errors.push(`${label}: local content missing`);
    }
}

// guide slug + prompt link capacity checks (before touching DB)
const guideFiles = fs.readdirSync(rootPath('local/content')).filter((file) => /^(guide-expansion-batch-\d+|guides-batch-\d+)\.json$/.test(file));
const guideSources = new Map();
for (const file of guideFiles) {
    const data = readJson(`local/content/${file}`);
    for (const guide of data.items || data.guides || []) {
        if (!guideSources.has(guide.slug)) guideSources.set(guide.slug, []);
        guideSources.get(guide.slug).push({ file, guide, data });
    }
}
for (const item of items) {
    for (const slug of item.guideSlugs || []) {
        const sources = guideSources.get(slug) || [];
        if (!sources.length) { errors.push(`guide slug not found in content batches: ${slug}`); continue; }
        const withLinks = sources.find((source) => Array.isArray(source.guide.promptLinks));
        if (!withLinks) { errors.push(`guide ${slug} has no promptLinks array in a content batch`); continue; }
        const already = withLinks.guide.promptLinks.some((link) => String(link.id) === String(item.id));
        if (!already && withLinks.guide.promptLinks.length >= 6) errors.push(`guide ${slug} already has 6 prompt links; cannot add ${item.id}`);
    }
}

// DB-dependent validations
if (errors.length) { console.error('Validation errors:\n- ' + errors.join('\n- ')); process.exit(1); }

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
const client = await pool.connect();
try {
    const categories = (await client.query('SELECT DISTINCT category FROM prompts')).rows.map((row) => row.category);
    console.log('\nDB categories:', categories.join(', '));
    for (const item of items) {
        if (!categories.includes(item.category)) fail(`category not present in DB: ${item.category}`);
        const dup = await client.query('SELECT id, title_en FROM prompts WHERE lower(title_en) = lower($1) AND id <> $2 LIMIT 1', [item.title_en, String(item.id)]);
        if (dup.rows[0]) fail(`duplicate title_en in DB: ${item.title_en} (existing ${dup.rows[0].id})`);
    }
    console.log(`Validation OK: ${items.length} item(s), IDs ${items.map((item) => item.id).join(', ')}`);

    // ---------------------------------------------------------------- 2. DB upsert
    await client.query('BEGIN');
    for (const item of items) {
        const tags = [...new Set((item.tags || []).map(String))];
        await client.query(`
            INSERT INTO prompts (
                id, created_at, title_zh, title_en, description_zh, description_en,
                category, tags, content, chinese_content, expected_output, usage,
                preview_image_url, base_count, real_copy_count, prompt_type, source_link, author_name
            ) VALUES ($1, NOW(), $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11, $12, 0, 0, $13, NULL, 'PentaPrompt')
            ON CONFLICT (id) DO UPDATE SET
                title_zh = EXCLUDED.title_zh, title_en = EXCLUDED.title_en,
                description_zh = EXCLUDED.description_zh, description_en = EXCLUDED.description_en,
                category = EXCLUDED.category, tags = EXCLUDED.tags,
                content = EXCLUDED.content, chinese_content = EXCLUDED.chinese_content,
                expected_output = EXCLUDED.expected_output, usage = EXCLUDED.usage,
                preview_image_url = COALESCE(EXCLUDED.preview_image_url, prompts.preview_image_url),
                prompt_type = EXCLUDED.prompt_type
        `, [
            String(item.id), item.title_zh, item.title_en, item.description_zh, item.description_en,
            item.category, JSON.stringify(tags), item.content, item.chinese_content,
            item.expected_output, item.usage, item.preview_image_url || null, item.prompt_type || 'text'
        ]);
        console.log(`upserted prompt ${item.id} | ${item.title_en}`);
    }
    await client.query('COMMIT');

    // ---------------------------------------------------------------- 3. editorials + flagship list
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

    // ---------------------------------------------------------------- 4. guide prompt links
    const changedSources = new Map();
    for (const item of items) {
        for (const slug of item.guideSlugs) {
            const source = guideSources.get(slug).find((entry) => Array.isArray(entry.guide.promptLinks));
            if (!source) fail(`guide ${slug} promptLinks source vanished`);
            if (source.guide.promptLinks.some((link) => String(link.id) === String(item.id))) continue;
            source.guide.promptLinks.push({ id: String(item.id), title: { en: item.title_en, zh: item.title_zh } });
            changedSources.set(source.file, source.data);
            console.log(`guide ${slug} += prompt ${item.id} (now ${source.guide.promptLinks.length})`);
        }
    }
    for (const [file, data] of changedSources) writeJson(`local/content/${file}`, data);
    run('node', ['scripts/compile-guide-expansions.mjs']);
    run('node', ['scripts/compile-guides.mjs']);
    // compile-guide-examples opens its own DB pool; retry once on a transient DB disconnect.
    try {
        run('node', ['scripts/compile-guide-examples.mjs']);
    } catch (error) {
        console.log('compile-guide-examples failed once; retrying after 2s…');
        await sleep(2000);
        run('node', ['scripts/compile-guide-examples.mjs']);
    }

    // ---------------------------------------------------------------- 5. covers (generate → import → upload → DB)
    if (!SKIP_COVERS) {
        const batchesDir = path.join(ROOT, 'local', `auto-covers-${runDate}`);
        fs.rmSync(batchesDir, { recursive: true, force: true });
        fs.mkdirSync(batchesDir, { recursive: true });
        let coverCount = 0;
        for (const item of items) {
            const source = item.coverFile ? path.resolve(item.coverFile) : '';
            if (source && fs.existsSync(source)) {
                fs.copyFileSync(source, path.join(batchesDir, `${item.id}${path.extname(source).toLowerCase()}`));
                coverCount++;
            }
        }
        if (coverCount !== items.length) fail(`cover files missing: ${coverCount}/${items.length} found`);
        const existingCovers = new Set((await client.query('SELECT id FROM prompts WHERE id = ANY($1::text[]) AND preview_image_url IS NOT NULL', [items.map((item) => String(item.id))])).rows.map((row) => String(row.id)));
        if (existingCovers.size === items.length) console.log('all preview images already set — skipping cover upload');
        else run('node', ['scripts/publish-generated-images.mjs', '--apply', '--no-deploy', '--skip-verify', '--dir', batchesDir]);
        for (const item of items) {
            const row = (await client.query('SELECT preview_image_url FROM prompts WHERE id = $1', [String(item.id)])).rows[0];
            if (!row?.preview_image_url) fail(`cover upload did not set preview_image_url for ${item.id}`);
            console.log(`cover OK ${item.id} -> ${row.preview_image_url}`);
        }
    }

    // ---------------------------------------------------------------- 6. build + verify
    run('npm', ['run', 'build']);
    run('node', ['scripts/verify-adsense-readiness.mjs']);

    // local checks: every new page exists, is indexable, has editorial + guide link, and is in sitemap
    const sitemap = fs.readFileSync(rootPath('public/sitemap.xml'), 'utf8');
    for (const item of items) {
        for (const prefix of ['', 'zh/']) {
            const htmlPath = rootPath(`dist/${prefix}prompt/${item.id}/index.html`);
            if (!fs.existsSync(htmlPath)) fail(`missing built page ${htmlPath}`);
            const html = fs.readFileSync(htmlPath, 'utf8');
            if (!/name="robots"[^>]*content="index, follow/.test(html)) fail(`page ${prefix}prompt/${item.id} is not indexable`);
            if (!html.includes(prefix ? '编辑解读' : 'Editorial notes')) fail(`page ${prefix}prompt/${item.id} missing editorial block`);
            const guidePrefix = prefix ? '/zh' : '';
            for (const slug of item.guideSlugs) {
                if (!html.includes(`href="${guidePrefix}/guides/${slug}"`)) fail(`page ${prefix}prompt/${item.id} missing guide link ${slug}`);
            }
            if (!sitemap.includes(`https://pentaprompt.com/${prefix}prompt/${item.id}<`)) fail(`sitemap missing ${prefix}prompt/${item.id}`);
        }
        console.log(`local page OK ${item.id}: indexable, editorial, ${item.guideSlugs.length} guide link(s), in sitemap`);
    }
    console.log('BUILD + VERIFY PASSED — ready to commit');

    // ---------------------------------------------------------------- 7. commit + deploy + production verify
    let commitHash = '';
    if (DEPLOY) {
        run('git', ['add', '-A']);
        const status = execFileSync('git', ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' }).trim();
        if (status) {
            const message = `content: auto-publish ${items.length} weekly prompt(s) (${runDate})\n\n${items.map((item) => `${item.id} — ${item.title_en}`).join('\n')}`;
            run('git', ['commit', '-m', message]);
            commitHash = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
            run('git', ['push', 'origin', 'main']);
            console.log(`pushed main (${commitHash})`);
        } else {
            console.log('git tree clean — nothing to commit');
        }

        const base = 'https://pentaprompt.com';
        const deadline = Date.now() + 360000;
        let live = false;
        while (Date.now() < deadline) {
            try {
                const sm = await fetch(`${base}/sitemap.xml`, { signal: AbortSignal.timeout(20000) }).then((res) => res.text());
                const okSitemap = items.every((item) => sm.includes(`https://pentaprompt.com/prompt/${item.id}<`) && sm.includes(`https://pentaprompt.com/zh/prompt/${item.id}<`));
                let okPages = true;
                for (const item of items) {
                    const res = await fetch(`${base}/prompt/${item.id}`, { signal: AbortSignal.timeout(20000) });
                    if (res.status !== 200) { okPages = false; break; }
                    const html = await res.text();
                    if (!/name="robots"[^>]*content="index, follow/.test(html) || !html.includes('Editorial notes')) { okPages = false; break; }
                }
                console.log(`deploy poll ${new Date().toISOString()}: sitemap=${okSitemap} pages=${okPages}`);
                if (okSitemap && okPages) { live = true; break; }
            } catch (error) { console.log('deploy poll error:', error.message); }
            await sleep(10000);
        }
        if (!live) fail('production did not show all new pages/sitemap within 6 minutes');
        console.log('PRODUCTION VERIFIED LIVE');
    }

    const report = {
        date: runDate,
        commit: commitHash,
        items: items.map((item) => ({ id: String(item.id), title_en: item.title_en, title_zh: item.title_zh, category: item.category, guideSlugs: item.guideSlugs })),
        deployed: DEPLOY,
        finishedAt: new Date().toISOString()
    };
    fs.mkdirSync(rootPath('local/reports'), { recursive: true });
    fs.writeFileSync(rootPath(`local/reports/auto-publish-${runDate}.json`), JSON.stringify(report, null, 2) + '\n');
    console.log('\nAUTO-PUBLISH COMPLETE', JSON.stringify(report));
} catch (error) {
    console.error('\nABORTED:', error.message);
    process.exitCode = 1;
} finally {
    client.release();
    await pool.end();
}
