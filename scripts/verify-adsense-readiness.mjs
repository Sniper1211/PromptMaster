#!/usr/bin/env node
/**
 * Reproducible AdSense-readiness audit against the local production build (dist/ + sitemap).
 * Usage: node scripts/verify-adsense-readiness.mjs
 * Exits non-zero when a hard check fails.
 */
import fs from 'fs';
import path from 'path';
import { guideArticles } from '../src/data/guides.js';

const ROOT = '/Users/lxx/coding/PromptMaster';
const DIST = path.join(ROOT, 'dist');
const read = (file) => fs.readFileSync(file, 'utf8');
const strip = (html) => html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const wordsOf = (text) => (text.match(/[A-Za-z][A-Za-z'-]*/g) || []).length;
const robotsOf = (html) => (html.match(/name="robots"[^>]*content="([^"]+)"/) || [])[1] || 'missing';
const articleOf = (html) => (html.match(/<article>([\s\S]*?)<\/article>/) || [])[1] || html;
const page = (route) => read(path.join(DIST, route.replace(/^\//, ''), 'index.html'));

const checks = [];
const add = (name, pass, detail) => {
    checks.push({ name, pass: Boolean(pass), detail });
    console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}: ${detail}`);
};

// P0 — policy / trust pages
const pages = [
    ['privacy', '/privacy', 1000, 'adsense'],
    ['terms', '/terms', 1000, ''],
    ['editorial', '/editorial-policy', 1000, ''],
    ['copyright', '/copyright', 1000, ''],
    ['about', '/about', 900, 'independent editor'],
    ['contact', '/contact', 900, 'busivaa+pentaprompt@gmail.com']
];
for (const [name, route, min, needle] of pages) {
    const html = page(route);
    const text = strip(html);
    const charCount = text.length;
    const pass = charCount >= min && (!needle || text.includes(needle) || html.includes(needle));
    add(`P0 ${name} no-JS full text`, pass, `${charCount} chars, needle=${needle || 'n/a'}`);
}
{
    const privacy = page('/privacy');
    add('P0 privacy mentions AdSense/cookies', /AdSense/i.test(privacy) && /cookie/i.test(privacy), 'AdSense + cookie present');
    add('P0 contact email visible', page('/contact').includes('mailto:busivaa+pentaprompt@gmail.com'), 'mailto link present');
    add('P0 about explains who/why/source', /independent editor|independent, editor-run/i.test(page('/about')) && /content comes from three sources|来源/i.test(page('/about')), 'who/why/source copy present');
}

// P1 — flagship prompts
const flagship = JSON.parse(read(path.join(ROOT, 'local/content/flagship-input.json'))).ids.map(String);
const editorials = JSON.parse(read(path.join(ROOT, 'src/data/promptEditorials.json'))).items;
add('P1 editorials count', editorials.length === 40 && flagship.length === 40, `${editorials.length} editorials / ${flagship.length} flagship IDs`);
let minPromptWords = Infinity;
let promptIndexOk = 0;
for (const id of flagship) {
    const html = page(`/prompt/${id}`);
    const text = strip(articleOf(html));
    const words = wordsOf(text);
    minPromptWords = Math.min(minPromptWords, words);
    if (words >= 800) promptIndexOk++;
    if (!/^index/.test(robotsOf(html))) add(`P1 prompt/${id} robots`, false, robotsOf(html));
}
add('P1 40 flagship pages >=800 EN words', promptIndexOk === 40, `${promptIndexOk}/40, min=${minPromptWords}`);
{
    const risky = ['10', '11', '12', '18', '13'];
    const states = risky.map((id) => [id, robotsOf(page(`/prompt/${id}`))]);
    add('P1 risky/non-flagship samples noindex', states.every(([, r]) => /^noindex/.test(r)), states.map(([id, r]) => `${id}:${r.split(',')[0]}`).join(' '));
}
{
    const zh34 = robotsOf(page('/zh/prompt/34'));
    add('P0/P1 /zh not blanket noindex', /^index/.test(zh34), `/zh/prompt/34 robots=${zh34}`);
}

// P2 — guides
{
    const sitemap = read(path.join(ROOT, 'public/sitemap.xml'));
    const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    const promptLocs = locs.filter((u) => /\/prompt\//.test(u));
    const guideLocs = locs.filter((u) => /\/guides\//.test(u));
    add('P2 sitemap total 242', locs.length === 242, `${locs.length} URLs`);
    add('P1 sitemap prompt URLs 80', promptLocs.length === 80, `${promptLocs.length} prompt URLs`);
    add('P2 sitemap guide URLs 120', guideLocs.length === 120, `${guideLocs.length} guide URLs`);

    const guideLinks = [...page('/guides').matchAll(/href="\/guides\/([^"]+)"/g)].map((m) => m[1]);
    add('P2 guides index lists 60', new Set(guideLinks).size === 60, `${new Set(guideLinks).size} unique guide links`);
    add('P2 guideArticles count 60', guideArticles.length === 60, `${guideArticles.length} guides in data`);

    const deep = [];
    const thin = [];
    let badDeepLinks = 0;
    let badRobots = 0;
    for (const guide of guideArticles) {
        const html = page(`/guides/${guide.slug}`);
        const words = wordsOf(strip(articleOf(html)));
        const promptLinks = new Set([...articleOf(html).matchAll(/\/prompt\/(\d+)/g)].map((m) => m[1])).size;
        if (!/^index/.test(robotsOf(html))) badRobots++;
        if (words >= 1500) {
            deep.push({ slug: guide.slug, words, promptLinks });
            if (promptLinks < 3 || promptLinks > 5) badDeepLinks++;
        } else {
            thin.push({ slug: guide.slug, words, promptLinks });
        }
    }
    add('P2 60 guides: all 60 >=1500 EN words', deep.length === 60, `${deep.length} deep, min=${Math.min(...deep.map((d) => d.words))}, max=${Math.max(...deep.map((d) => d.words))}`);
    add('P2 all guides have 3-5 prompt links', badDeepLinks === 0, `${badDeepLinks} violations`);
    add('P2 no legacy thin guides remain', thin.length === 0, `${thin.length} guides (<1500)`);
    add('P2 all guide pages indexable', badRobots === 0, `${badRobots} non-index guides`);
    const thinUrls = thin.length * 2;
    const ratio = (thinUrls / locs.length) * 100;
    add('P2 thin URL share <20%', ratio < 20, `${thinUrls}/${locs.length} = ${ratio.toFixed(1)}%`);
    const guideExampleHtml = page('/guides/seo-content-brief-prompts');
    add('P2 guide example images (reuse covers)', (guideExampleHtml.match(/<figure/g) || []).length >= 2, `${(guideExampleHtml.match(/<figure/g) || []).length} figures on sample guide`);
}

// Summary
const failed = checks.filter((c) => !c.pass);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed; ${failed.length} failed.`);
if (failed.length) {
    console.error('FAILED:', failed.map((f) => f.name).join('; '));
    process.exit(1);
}
