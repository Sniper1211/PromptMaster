/**
 * Build-time SEO prerender.
 *
 * The app is a client-side SPA; social crawlers and non-JS crawlers only see the
 * shell from index.html. This script writes per-route HTML files (English at the
 * root, Chinese under /zh) that contain the correct <title>, description,
 * canonical, hreflang, Open Graph, Twitter and JSON-LD tags.
 *
 * A tiny inline script removes the prerendered tags right before React mounts, so
 * react-helmet-async stays the single source of head tags for JS-enabled clients
 * (and crawlers that execute JS see the same values, not duplicates).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';
import dotenv from 'dotenv';
import { getPublishedGuides, getGuidesForPrompt, guidesBySlug, isGuidePublished, featuredGuideSlugs, getRelatedGuides } from '../src/data/guides.js';
import { categoryEditorial, categoryEditorialFallback, categoryTitle } from '../src/data/categoryEditorial.js';
import { categoryHubs } from '../src/data/categoryHubs.js';
import { guideExamples } from '../src/data/guideExamples.js';
import { hubGuides } from '../src/data/hubGuides.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const BASE_URL = 'https://pentaprompt.com';
const DEFAULT_IMAGE = `${BASE_URL}/og-image.jpg`;
const DIST = path.resolve(__dirname, '../dist');

const locales = {
    en: JSON.parse(fs.readFileSync(path.resolve(__dirname, '../src/locales/en.json'), 'utf8')),
    zh: JSON.parse(fs.readFileSync(path.resolve(__dirname, '../src/locales/zh.json'), 'utf8'))
};

// Guides index copy lives in GuidesPage.tsx (not in the locale files); keep these in sync.
const GUIDES_COPY = {
    en: {
        title: 'AI Prompt Guides | PentaPrompt',
        description:
            'Practical guides on prompt writing, SEO, commercial visuals, and team workflows—frameworks, examples, and checklists for more reliable outputs.'
    },
    zh: {
        title: 'AI Prompt 指南 | PentaPrompt',
        description:
            '围绕提示词写作、SEO、商业视觉与团队工作流的实战指南，提供写法框架、示例与清单，帮助你获得更稳定的结果。'
    }
};

const COLLECTIONS = [
    { slug: 'writing-prompts', key: 'writing' },
    { slug: 'seo-prompts', key: 'seo' },
    { slug: 'marketing-prompts', key: 'marketing' },
    { slug: 'coding-prompts', key: 'coding' },
    { slug: 'video-prompts', key: 'video' }
];

const esc = (value) =>
    String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

const absoluteImage = (image) => {
    if (!image) return DEFAULT_IMAGE;
    if (/^https?:\/\//i.test(image)) return image;
    return `${BASE_URL}${image.startsWith('/') ? '' : '/'}${image}`;
};

const localized = (lang, value) => (lang === 'zh' ? value.zh : value.en) || '';

const hrefFor = (lang, path) => (lang === 'zh' ? (path === '/' ? '/zh' : `/zh${path}`) : path);

const promptTitle = (row, lang) =>
    lang === 'zh' ? row.title_zh || row.title_en || '' : row.title_en || row.title_zh || '';

const promptDescription = (row, lang) =>
    lang === 'zh' ? row.description_zh || row.description_en || '' : row.description_en || row.description_zh || '';

const promptContent = (row, lang) =>
    (lang === 'zh' ? row.chinese_content || row.content : row.content) || '';

const categoryLabel = (category, lang) => {
    const entry = categoryTitle[category];
    return entry ? localized(lang, entry) : category || '';
};

const categoryContext = (category, lang) => {
    const entry = categoryEditorial[category];
    return entry ? localized(lang, entry) : localized(lang, categoryEditorialFallback);
};

const bodyShell = (inner) =>
    `<div style="max-width:980px;margin:0 auto;padding:28px 20px;font-family:system-ui,-apple-system,'Segoe UI','PingFang SC',sans-serif;line-height:1.7;color:#111827;background:#fff">${inner}</div>`;

const renderPromptBody = (row, lang, allPrompts) => {
    const zh = lang === 'zh';
    const title = promptTitle(row, lang);
    const description = promptDescription(row, lang);
    const content = promptContent(row, lang);
    const rawContent = row.content || '';
    const chinese = row.chinese_content || '';
    const usage = row.usage || '';
    const source = row.source_link || '';
    const noindexTag = Array.isArray(row.tags) && row.tags.some((tag) => String(tag || '').trim() === '__noindex');
    const related = allPrompts
        .filter((item) => String(item.id) !== String(row.id) && item.category === row.category)
        .slice(0, 6);
    const promptGuides = getGuidesForPrompt(row.id).slice(0, 8);
    return bodyShell(`
<nav style="font-size:13px;color:#6b7280;margin-bottom:18px">
  <a href="${hrefFor(lang, '/')}" style="color:#111827;text-decoration:none">${zh ? '首页' : 'Home'}</a> /
  <a href="${hrefFor(lang, '/')}?category=${encodeURIComponent(row.category || '')}" style="color:#111827;text-decoration:none">${esc(categoryLabel(row.category, lang))}</a>
</nav>
<article>
  <h1 style="font-size:30px;line-height:1.3;margin:0 0 12px">${esc(title)}</h1>
  <p style="font-size:16px;color:#374151;margin:0 0 20px">${esc(description)}</p>
  <h2 style="font-size:20px;margin:24px 0 8px">${zh ? '提示词' : 'Prompt'}</h2>
  <pre style="white-space:pre-wrap;background:#f8fafc;border:1px solid #e5e7eb;padding:16px;border-radius:8px;font-size:14px;overflow:auto">${esc(content)}</pre>
  ${chinese && chinese !== rawContent ? `<h2 style="font-size:20px;margin:24px 0 8px">${zh ? '中文对照' : 'Chinese version'}</h2><pre style="white-space:pre-wrap;background:#fffbeb;border:1px solid #fde68a;padding:16px;border-radius:8px;font-size:14px;overflow:auto">${esc(chinese)}</pre>` : ''}
  ${usage ? `<h2 style="font-size:20px;margin:24px 0 8px">${zh ? '使用建议' : 'How to use'}</h2><pre style="white-space:pre-wrap;background:#f8fafc;border:1px solid #e5e7eb;padding:16px;border-radius:8px;font-size:14px;overflow:auto">${esc(usage)}</pre>` : ''}
  ${(() => {
    const ed = editorialFor(row.id)?.[lang];
    if (!ed || !Array.isArray(ed.sections) || !ed.sections.length) return '';
    const blocks = ed.sections.map((section) => `<section style="margin:18px 0"><h3 style="font-size:18px;margin:0 0 8px">${esc(section.heading)}</h3>${(section.paragraphs || []).map((p) => `<p style="font-size:16px;color:#374151;line-height:1.8;margin:8px 0">${esc(p)}</p>`).join('')}${(section.steps || []).length ? `<ol style="padding-left:22px;color:#374151;line-height:1.8">${section.steps.map((step) => `<li style="margin:6px 0">${esc(step)}</li>`).join('')}</ol>` : ''}${(section.bullets || []).length ? `<ul style="padding-left:22px;color:#374151;line-height:1.8">${section.bullets.map((bullet) => `<li style="margin:6px 0">${esc(bullet)}</li>`).join('')}</ul>` : ''}</section>`).join('');
    return `<section style="margin:28px 0"><h2 style="font-size:22px;margin:0 0 8px">${zh ? '编辑解读' : 'Editorial notes'}</h2>${blocks}</section>`;
  })()}
  <h2 style="font-size:20px;margin:24px 0 8px">${zh ? '关于这个分类' : 'About this category'}</h2>
  <p style="font-size:15px;color:#374151">${esc(categoryContext(row.category, lang))}</p>
  ${source ? `<p style="font-size:13px;color:#6b7280;margin-top:20px">${zh ? '来源' : 'Source'}: <a href="${esc(source)}" rel="noreferrer nofollow">${esc(source)}</a></p>` : ''}
</article>
${promptGuides.length ? `<section style="margin-top:28px"><h2 style="font-size:20px">${zh ? '使用这条提示词的指南' : 'Guides using this prompt'}</h2><ul style="padding-left:20px">${promptGuides.map((guide) => `<li style="margin:8px 0"><a href="${hrefFor(lang, `/guides/${guide.slug}`)}">${esc(localized(lang, guide.title))}</a></li>`).join('')}</ul></section>` : ''}
${related.length ? `<section style="margin-top:28px"><h2 style="font-size:20px">${zh ? '相关提示词' : 'Related prompts'}</h2><ul style="padding-left:20px">${related.map((item) => `<li style="margin:8px 0"><a href="${hrefFor(lang, `/prompt/${item.id}`)}">${esc(promptTitle(item, lang))}</a><div style="font-size:13px;color:#6b7280">${esc(promptDescription(item, lang))}</div></li>`).join('')}</ul></section>` : ''}
<footer style="margin-top:32px;padding-top:16px;border-top:1px solid #e5e7eb;font-size:13px;color:#6b7280">
  <a href="${hrefFor(lang, '/')}" style="color:#111827">${zh ? '浏览全部提示词' : 'Browse all prompts'}</a> ·
  <a href="${hrefFor(lang, '/guides')}" style="color:#111827">${zh ? '提示词指南' : 'Guides'}</a> ·
  <a href="${hrefFor(lang, '/about')}" style="color:#111827">${zh ? '关于' : 'About'}</a>
</footer>
`);
};

const renderListBody = (title, description, rows, lang, guideSlugs = null) => {
    const zh = lang === 'zh';
    const guideList = (guideSlugs || []).map((slug) => guidesBySlug[slug]).filter((guide) => guide && isGuidePublished(guide));
    return bodyShell(`
<nav style="font-size:13px;color:#6b7280;margin-bottom:18px"><a href="${hrefFor(lang, '/')}" style="color:#111827;text-decoration:none">${zh ? '首页' : 'Home'}</a></nav>
<h1 style="font-size:30px;line-height:1.3;margin:0 0 12px">${esc(title)}</h1>
<p style="font-size:16px;color:#374151;margin:0 0 22px">${esc(description)}</p>
<h2 style="font-size:20px;margin:24px 0 10px">${zh ? '精选提示词' : 'Selected prompts'}</h2>
<ul style="padding-left:20px">${rows.map((row) => `<li style="margin:10px 0"><a href="${hrefFor(lang, `/prompt/${row.id}`)}" style="color:#0f766e">${esc(promptTitle(row, lang))}</a><div style="font-size:13px;color:#6b7280">${esc(promptDescription(row, lang))}</div></li>`).join('')}</ul>
${guideList.length ? `<h2 style="font-size:20px;margin:28px 0 10px">${zh ? '精选指南' : 'Featured guides'}</h2><ul style="padding-left:20px">${guideList.map((guide) => `<li style="margin:10px 0"><a href="${hrefFor(lang, `/guides/${guide.slug}`)}" style="color:#0f766e">${esc(localized(lang, guide.title))}</a><div style="font-size:13px;color:#6b7280">${esc(localized(lang, guide.description))}</div></li>`).join('')}</ul>` : ''}
<footer style="margin-top:32px;padding-top:16px;border-top:1px solid #e5e7eb;font-size:13px;color:#6b7280">
  <a href="${hrefFor(lang, '/')}" style="color:#111827">${zh ? '浏览全部提示词' : 'Browse all prompts'}</a> ·
  <a href="${hrefFor(lang, '/guides')}" style="color:#111827">${zh ? '提示词指南' : 'Guides'}</a>
</footer>
`);
};

const renderGuidesBody = (lang) => {
    const zh = lang === 'zh';
    const items = getPublishedGuides().map((guide) => `<li style="margin:12px 0"><a href="${hrefFor(lang, `/guides/${guide.slug}`)}" style="font-size:17px;color:#0f766e;text-decoration:none">${esc(localized(lang, guide.title))}</a><div style="font-size:14px;color:#4b5563;margin-top:4px">${esc(localized(lang, guide.description))}</div></li>`).join('');
    return bodyShell(`<h1 style="font-size:30px">${esc(lang === 'zh' ? 'AI 提示词指南' : 'AI Prompt Guides')}</h1><p style="font-size:16px;color:#374151">${esc(GUIDES_COPY[lang].description)}</p><ul style="padding-left:20px">${items}</ul>`);
};

const renderGuideArticleBody = (guide, lang) => {
    const paragraph = (node) => `<p style="font-size:16px;color:#374151;line-height:1.8;margin:12px 0">${esc(localized(lang, node))}</p>`;
    const intro = (guide.intro || []).map(paragraph).join('');
    const takeaways = (guide.takeaways || []).map((item) => `<li style="margin:6px 0">${esc(localized(lang, item))}</li>`).join('');
    const sections = (guide.sections || []).map((section) => `<section style="margin:24px 0"><h2 style="font-size:21px">${esc(localized(lang, section.heading))}</h2>${(section.paragraphs || []).map(paragraph).join('')}${(section.bullets || []).length ? `<ul style="padding-left:20px">${section.bullets.map((bullet) => `<li style="margin:6px 0">${esc(localized(lang, bullet))}</li>`).join('')}</ul>` : ''}</section>`).join('');
    const examples = guideExamples[guide.slug] || [];
    const examplesHtml = examples.length
        ? `<section style="margin:24px 0"><h2 style="font-size:21px">${lang === 'zh' ? '示例输出' : 'Example outputs'}</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px">${examples.map((example) => `<figure style="margin:0;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden"><img src="${esc(example.image)}" alt="${esc(localized(lang, example.alt))}" loading="lazy" style="width:100%;aspect-ratio:4/3;object-fit:cover;display:block"><figcaption style="padding:10px 12px;font-size:14px"><a href="${hrefFor(lang, `/prompt/${example.promptId}`)}" style="color:#0f766e;font-weight:600">${esc(localized(lang, example.title))}</a></figcaption></figure>`).join('')}</div></section>`
        : '';
    const promptLinks = (guide.promptLinks || []).length
        ? `<section style="margin:24px 0"><h2 style="font-size:21px">${lang === 'zh' ? '文中用到的提示词' : 'Prompts used in this guide'}</h2><ul style="padding-left:20px">${guide.promptLinks.map((item) => `<li style="margin:8px 0"><a href="${hrefFor(lang, `/prompt/${item.id}`)}" style="color:#0f766e">${esc(localized(lang, item.title))}</a></li>`).join('')}</ul></section>`
        : '';
    const relatedGuides = getRelatedGuides(guide, 4);
    const relatedHtml = relatedGuides.length
        ? `<section style="margin:24px 0"><h2 style="font-size:21px">${lang === 'zh' ? '继续阅读' : 'Continue reading'}</h2><ul style="padding-left:20px">${relatedGuides.map((item) => `<li style="margin:8px 0"><a href="${hrefFor(lang, `/guides/${item.slug}`)}" style="color:#0f766e">${esc(localized(lang, item.title))}</a><div style="font-size:13px;color:#6b7280">${esc(localized(lang, item.description))}</div></li>`).join('')}</ul></section>`
        : '';
    return bodyShell(`<nav style="font-size:13px;color:#6b7280;margin-bottom:18px"><a href="${hrefFor(lang, '/')}" style="color:#111827;text-decoration:none">${lang === 'zh' ? '首页' : 'Home'}</a> / <a href="${hrefFor(lang, '/guides')}" style="color:#111827;text-decoration:none">${lang === 'zh' ? '指南' : 'Guides'}</a></nav><article><p style="font-size:12px;text-transform:uppercase;letter-spacing:.16em;color:#6b7280">${esc(localized(lang, guide.kicker))}</p><h1 style="font-size:30px;line-height:1.3">${esc(localized(lang, guide.title))}</h1><p style="font-size:17px;color:#4b5563">${esc(localized(lang, guide.description))}</p>${intro}<h2 style="font-size:21px;margin-top:24px">${lang === 'zh' ? '关键要点' : 'Key takeaways'}</h2><ul style="padding-left:20px">${takeaways}</ul>${sections}${examplesHtml}${promptLinks}${relatedHtml}</article>`);
};

const LEGAL_CONTENT = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, '../src/data/legalContent.json'), 'utf8')
);
const PROMPT_EDITORIALS = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, '../src/data/promptEditorials.json'), 'utf8')
);
const editorialFor = (id) => (PROMPT_EDITORIALS.items || []).find((item) => String(item.id) === String(id));
const CONTACT_EMAIL = 'busivaa+pentaprompt@gmail.com';
const STATIC_LEGAL_KEYS = {
    '/privacy': 'privacy',
    '/terms': 'terms',
    '/editorial-policy': 'editorial',
    '/copyright': 'copyright'
};

const renderStaticBody = (page, lang, copy) => {
    const zh = lang === 'zh';
    const A = locales[lang].about || {};
    const C = locales[lang].contact || {};
    let inner = '';

    if (page.path === '/about') {
        const cards = A.cards || {};
        const how = A.howWeWork || {};
        inner = `
<h1 style="font-size:30px;line-height:1.3;margin:0 0 12px">${esc(A.title || copy.title)}</h1>
<p style="font-size:16px;color:#374151;line-height:1.8">${esc(A.intro || '')}</p>
${Object.values(cards).map((card) => `<section style="margin:22px 0"><h2 style="font-size:20px">${esc(card.title)}</h2><p style="font-size:16px;color:#374151;line-height:1.8">${esc(card.desc)}</p></section>`).join('')}
<h2 style="font-size:22px;margin-top:28px">${esc(how.title || '')}</h2>
${[how.p1, how.p2, how.p3].filter(Boolean).map((p) => `<p style="font-size:16px;color:#374151;line-height:1.8">${esc(p)}</p>`).join('')}
<section style="margin:28px 0"><h2 style="font-size:20px">${esc((A.contactBlock || {}).title || '')}</h2><p style="font-size:16px;color:#374151">${esc((A.contactBlock || {}).desc || '')}</p><p><a href="mailto:${CONTACT_EMAIL}" style="color:#0f766e;font-weight:700">${CONTACT_EMAIL}</a></p></section>`;
    } else if (page.path === '/contact') {
        const cards = C.cards || {};
        const best = C.bestWay || {};
        inner = `
<h1 style="font-size:30px;line-height:1.3;margin:0 0 12px">${esc(C.title || copy.title)}</h1>
<p style="font-size:16px;color:#374151;line-height:1.8">${esc(C.intro || '')}</p>
<section style="margin:22px 0"><h2 style="font-size:20px">${esc((cards.email || {}).title || 'Email')}</h2><p><a href="mailto:${CONTACT_EMAIL}" style="color:#0f766e;font-weight:700">${CONTACT_EMAIL}</a></p></section>
${[['response', cards.response], ['scope', cards.scope]].filter(([, card]) => card).map(([, card]) => `<section style="margin:22px 0"><h2 style="font-size:20px">${esc(card.title)}</h2><p style="font-size:16px;color:#374151;line-height:1.8">${esc(card.desc)}</p></section>`).join('')}
<h2 style="font-size:22px;margin-top:28px">${esc(best.title || '')}</h2>
${[best.p1, best.p2, best.p3].filter(Boolean).map((p) => `<p style="font-size:16px;color:#374151;line-height:1.8">${esc(p)}</p>`).join('')}`;
    } else {
        const key = STATIC_LEGAL_KEYS[page.path];
        const sections = key ? LEGAL_CONTENT[key]?.[lang] || [] : [];
        inner = sections.map((section) => `
<section style="margin:24px 0"><h2 style="font-size:21px">${esc(section.title)}</h2>${(section.paragraphs || []).map((p) => `<p style="font-size:16px;color:#374151;line-height:1.8">${esc(p)}</p>`).join('')}</section>`).join('');
        inner = `
<h1 style="font-size:30px;line-height:1.3;margin:0 0 12px">${esc(copy.title)}</h1>
<p style="font-size:16px;color:#374151;line-height:1.8;margin:0 0 20px">${esc(copy.description)}</p>
${inner}
<p style="font-size:15px;color:#374151;margin-top:24px">${zh ? '联系邮箱：' : 'Contact email: '}<a href="mailto:${CONTACT_EMAIL}" style="color:#0f766e;font-weight:700">${CONTACT_EMAIL}</a></p>`;
    }

    return bodyShell(`
<nav style="font-size:13px;color:#6b7280;margin-bottom:18px"><a href="${hrefFor(lang, '/')}" style="color:#111827;text-decoration:none">${zh ? '首页' : 'Home'}</a> / ${esc(copy.title)}</nav>
<main>${inner}</main>
<footer style="margin-top:32px;padding-top:16px;border-top:1px solid #e5e7eb;font-size:13px;color:#6b7280">
  <a href="${hrefFor(lang, '/')}" style="color:#111827">${zh ? '返回提示词库' : 'Back to the prompt library'}</a> ·
  <a href="${hrefFor(lang, '/about')}" style="color:#111827">${zh ? '关于' : 'About'}</a> ·
  <a href="${hrefFor(lang, '/contact')}" style="color:#111827">${zh ? '联系' : 'Contact'}</a>
</footer>`);
};

const renderHubBody = (hub, lang, allPrompts) => {
    const zh = lang === 'zh';
    const relatedHubGuides = (hubGuides[hub.slug] || []).map((slug) => guidesBySlug[slug]).filter((guide) => guide && isGuidePublished(guide));
    const title = localized(lang, hub.title);
    const description = localized(lang, hub.description);
    const related = allPrompts
        .filter((row) => !row.source_link && String(row.category) === String(hub.category))
        .slice(0, 20);
    return bodyShell(`
<nav style="font-size:13px;color:#6b7280;margin-bottom:18px"><a href="${hrefFor(lang, '/')}" style="color:#111827;text-decoration:none">${zh ? '首页' : 'Home'}</a> / ${esc(title)}</nav>
<h1 style="font-size:30px;line-height:1.3;margin:0 0 12px">${esc(title)}</h1>
<p style="font-size:16px;color:#374151;margin:0 0 22px">${esc(description)}</p>
${(hub.intro || []).map((paragraph) => `<p style="font-size:16px;color:#374151;line-height:1.8;margin:12px 0">${esc(localized(lang, paragraph))}</p>`).join('')}
${(hub.sections || []).map((section) => `<section style="margin:24px 0"><h2 style="font-size:21px">${esc(localized(lang, section.heading))}</h2>${(section.paragraphs || []).map((paragraph) => `<p style="font-size:16px;color:#374151;line-height:1.8;margin:12px 0">${esc(localized(lang, paragraph))}</p>`).join('')}${(section.bullets || []).length ? `<ul style="padding-left:20px">${section.bullets.map((bullet) => `<li style="margin:6px 0">${esc(localized(lang, bullet))}</li>`).join('')}</ul>` : ''}</section>`).join('')}
${relatedHubGuides.length ? `<section style="margin:28px 0"><h2 style="font-size:21px">${zh ? '相关指南' : 'Related guides'}</h2><ul style="padding-left:20px">${relatedHubGuides.map((guide) => `<li style="margin:8px 0"><a href="${hrefFor(lang, `/guides/${guide.slug}`)}" style="color:#111827;font-weight:600">${esc(localized(lang, guide.title))}</a><div style="font-size:13px;color:#6b7280">${esc(localized(lang, guide.description))}</div></li>`).join('')}</ul></section>` : ''}
${related.length ? `<h2 style="font-size:21px;margin-top:28px">${zh ? '精选提示词' : 'Selected prompts'}</h2><ul style="padding-left:20px">${related.map((row) => `<li style="margin:8px 0"><a href="${hrefFor(lang, `/prompt/${row.id}`)}">${esc(promptTitle(row, lang))}</a><div style="font-size:13px;color:#6b7280">${esc(promptDescription(row, lang))}</div></li>`).join('')}</ul>` : ''}
<footer style="margin-top:32px;padding-top:16px;border-top:1px solid #e5e7eb;font-size:13px;color:#6b7280"><a href="${hrefFor(lang, '/')}" style="color:#111827">${zh ? '浏览全部提示词' : 'Browse all prompts'}</a> · <a href="${hrefFor(lang, '/guides')}" style="color:#111827">${zh ? '阅读指南' : 'Read guides'}</a></footer>
`);
};

const urlsFor = (routePath) => {
    const enUrl = `${BASE_URL}${routePath === '/' ? '' : routePath}`;
    const zhUrl = `${BASE_URL}${routePath === '/' ? '/zh' : `/zh${routePath}`}`;
    return { enUrl, zhUrl };
};

function buildMeta(lang, meta) {
    const { enUrl, zhUrl } = urlsFor(meta.path);
    const canonical = lang === 'zh' ? zhUrl : enUrl;
    const image = absoluteImage(meta.image);
    const ogLocale = lang === 'zh' ? 'zh_CN' : 'en_US';
    const altLocale = lang === 'zh' ? 'en_US' : 'zh_CN';

    const schemas = [
        {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'PentaPrompt',
            url: BASE_URL,
            logo: `${BASE_URL}/logo.png`
        },
        ...(meta.schemas || [])
    ];

    const tags = [
        `<title data-prerender="1">${esc(meta.title)}</title>`,
        `<meta data-prerender="1" name="description" content="${esc(meta.description)}">`,
        `<meta data-prerender="1" name="robots" content="${esc(meta.robots || 'index, follow, max-image-preview:large')}">`,
        `<link data-prerender="1" rel="canonical" href="${canonical}">`,
        `<link data-prerender="1" rel="alternate" hreflang="en" href="${enUrl}">`,
        `<link data-prerender="1" rel="alternate" hreflang="zh" href="${zhUrl}">`,
        `<link data-prerender="1" rel="alternate" hreflang="x-default" href="${enUrl}">`,
        `<meta data-prerender="1" property="og:type" content="${meta.type || 'website'}">`,
        `<meta data-prerender="1" property="og:site_name" content="PentaPrompt">`,
        `<meta data-prerender="1" property="og:title" content="${esc(meta.title)}">`,
        `<meta data-prerender="1" property="og:description" content="${esc(meta.description)}">`,
        `<meta data-prerender="1" property="og:image" content="${esc(image)}">`,
        `<meta data-prerender="1" property="og:url" content="${canonical}">`,
        `<meta data-prerender="1" property="og:locale" content="${ogLocale}">`,
        `<meta data-prerender="1" property="og:locale:alternate" content="${altLocale}">`,
        `<meta data-prerender="1" name="twitter:card" content="summary_large_image">`,
        `<meta data-prerender="1" name="twitter:title" content="${esc(meta.title)}">`,
        `<meta data-prerender="1" name="twitter:description" content="${esc(meta.description)}">`,
        `<meta data-prerender="1" name="twitter:image" content="${esc(image)}">`,
        ...schemas.map(
            (schema) =>
                `<script data-prerender="1" type="application/ld+json">${JSON.stringify(schema)}</script>`
        )
    ];
    return tags.join('\n    ');
}

function writePage(routePath, lang, meta) {
    const html = meta.html;
    const dir = lang === 'zh' ? path.join(DIST, 'zh') : DIST;
    const relative =
        routePath === '/' ? 'index.html' : path.join(routePath.replace(/^\//, ''), 'index.html');
    const outPath = path.join(dir, relative);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html);
}

function renderHtml(lang, meta) {
    let html = this.template;
    html = html.replace('<html lang="en">', `<html lang="${lang}">`);
    html = html.replace('</head>', `    ${buildMeta(lang, meta)}\n  </head>`);
    if (meta.body) {
        html = html.replace('<div id="root"></div>', `<div id="root">${meta.body}</div>`);
    }
    // Remove prerendered head tags before React mounts (JS-enabled clients get
    // identical tags from react-helmet-async). Non-JS crawlers never run this.
    html = html.replace(
        '</body>',
        `    <script>document.querySelectorAll('head [data-prerender]').forEach(function(el){el.remove();});</script>\n  </body>`
    );
    return html;
}

async function main() {
    const templatePath = path.join(DIST, 'index.html');
    if (!fs.existsSync(templatePath)) {
        console.error('[prerender] dist/index.html not found — run vite build first.');
        process.exit(1);
    }
    const template = fs.readFileSync(templatePath, 'utf8');

    // SPA-only shell for non-indexable routes (admin) and unknown URLs served by the
    // catch-all rewrite. It has no canonical/OG tags and explicitly asks not to index.
    const noindexShell = template.replace(
        '</head>',
        '    <meta name="robots" content="noindex, nofollow">\n  </head>'
    );
    fs.writeFileSync(path.join(DIST, 'app.html'), noindexShell);

    const { Pool } = pg;
    const pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    let prompts = [];
    try {
        const res = await pool.query(
            'SELECT id, title_en, title_zh, description_en, description_zh, content, chinese_content, usage, expected_output, prompt_type, preview_image_url, category, tags, author_name, source_link, created_at FROM prompts ORDER BY id ASC'
        );
        prompts = res.rows;
    } catch (error) {
        console.error('[prerender] FATAL: could not load prompts from database:', error.message);
        await pool.end();
        process.exit(1);
    }
    await pool.end();

    const all = [];
    for (const lang of ['en', 'zh']) {
        const L = locales[lang];
        const pages = [];

        // Static pages
        const staticPages = [
            { path: '/', key: 'library' },
            { path: '/about', key: 'about' },
            { path: '/contact', key: 'contact' },
            { path: '/privacy', key: 'privacyPolicy' },
            { path: '/terms', key: 'termsOfService' },
            { path: '/editorial-policy', key: 'editorialPolicy' },
            { path: '/copyright', key: 'copyright' }
        ];
        for (const page of staticPages) {
            const seo = L.seo?.[page.key] || {};
            const staticCopy = { title: seo.title || 'PentaPrompt', description: seo.description || '' };
            const staticBody = page.path === '/'
                ? renderListBody(staticCopy.title, staticCopy.description, prompts.slice(0, 30), lang, featuredGuideSlugs)
                : renderStaticBody(page, lang, staticCopy);
            pages.push({
                path: page.path,
                title: seo.title || 'PentaPrompt',
                description: seo.description || '',
                type: 'website',
                body: staticBody
            });
        }

        // Guides index
        pages.push({
            path: '/guides',
            title: GUIDES_COPY[lang].title,
            description: GUIDES_COPY[lang].description,
            type: 'website',
            body: renderGuidesBody(lang)
        });

        // Guide articles
        for (const guide of getPublishedGuides()) {
            pages.push({
                path: `/guides/${guide.slug}`,
                title: `${guide.title[lang]} | PentaPrompt`,
                description: guide.description[lang],
                type: 'article',
                body: renderGuideArticleBody(guide, lang),
                schemas: [
                    {
                        '@context': 'https://schema.org',
                        '@type': 'Article',
                        headline: guide.title[lang],
                        description: guide.description[lang],
                        mainEntityOfPage: `${BASE_URL}${lang === 'zh' ? '/zh' : ''}/guides/${guide.slug}`,
                        publisher: { '@type': 'Organization', name: 'PentaPrompt' }
                    }
                ]
            });
        }

        // Collections
        for (const collection of COLLECTIONS) {
            const seo = L.seo?.collections?.[collection.key] || {};
            pages.push({
                path: `/collections/${collection.slug}`,
                title: seo.title || `Prompt Collections | PentaPrompt`,
                description: seo.description || '',
                type: 'website',
                body: renderListBody(
                    seo.title || 'Prompt Collections',
                    seo.description || '',
                    prompts.filter((row) => {
                        if (collection.key === 'video') return (row.prompt_type || 'text') === 'video';
                        const map = { writing: 'WRITING', seo: 'SEO', marketing: 'MARKETING', coding: 'CODING', video: 'VIDEO' };
                        return row.category === map[collection.key];
                    }).slice(0, 40),
                    lang
                ),
                schemas: [
                    {
                        '@context': 'https://schema.org',
                        '@type': 'CollectionPage',
                        name: seo.title || collection.slug,
                        description: seo.description || ''
                    }
                ]
            });
        }


        // Category hubs
        for (const hub of categoryHubs) {
            pages.push({
                path: `/categories/${hub.slug}`,
                title: `${localized(lang, hub.title)} | PentaPrompt`,
                description: localized(lang, hub.description),
                type: 'article',
                body: renderHubBody(hub, lang, prompts),
                schemas: [
                    {
                        '@context': 'https://schema.org',
                        '@type': 'CollectionPage',
                        name: localized(lang, hub.title),
                        description: localized(lang, hub.description)
                    }
                ]
            });
        }

        // Prompt detail pages
        for (const row of prompts) {
            const title = lang === 'zh' ? row.title_zh || row.title_en : row.title_en || row.title_zh;
            const description =
                lang === 'zh' ? row.description_zh || row.description_en : row.description_en || row.description_zh;
            const keywords = (() => {
                try {
                    const parsed = JSON.parse(row.tags || '[]');
                    return Array.isArray(parsed) ? parsed.join(', ') : '';
                } catch {
                    return '';
                }
            })();
            pages.push({
                path: `/prompt/${row.id}`,
                title: `${title} - PentaPrompt`,
                description: description || '',
                image: row.preview_image_url || undefined,
                type: 'article',
                robots: ((row.source_link && !(Array.isArray(row.tags) && row.tags.some((tag) => String(tag || '').trim() === '__index'))) || (Array.isArray(row.tags) && row.tags.some((tag) => String(tag || '').trim() === '__noindex'))) ? 'noindex, follow' : 'index, follow, max-image-preview:large',
                body: renderPromptBody(row, lang, prompts),
                schemas: [
                    {
                        '@context': 'https://schema.org',
                        '@type': 'CreativeWork',
                        name: title,
                        headline: title,
                        description: description || '',
                        genre: row.category,
                        keywords,
                        datePublished: row.created_at ? new Date(row.created_at).toISOString().slice(0, 10) : undefined,
                        author: row.author_name
                            ? { '@type': 'Person', name: row.author_name }
                            : { '@type': 'Organization', name: 'PentaPrompt' },
                        url: `${BASE_URL}${lang === 'zh' ? '/zh' : ''}/prompt/${row.id}`
                    }
                ]
            });
        }

        for (const page of pages) {
            const meta = { ...page };
            meta.html = renderHtml.call({ template }, lang, page);
            writePage(page.path, lang, meta);
            all.push(lang === 'zh' ? `zh:${page.path}` : page.path);
        }
    }

    console.log(`[prerender] wrote ${all.length} localized HTML pages (en + zh)`);
}

main().catch((error) => {
    console.error('[prerender] failed:', error);
    process.exit(1);
});
