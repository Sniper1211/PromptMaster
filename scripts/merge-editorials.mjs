#!/usr/bin/env node
/**
 * Merge validated editorial batch files into src/data/promptEditorials.json.
 * Usage: node scripts/merge-editorials.mjs local/content/editorial-batch-1.json local/content/editorial-batch-3.json
 */
import fs from 'fs';
import path from 'path';

const ROOT = '/Users/lxx/coding/PromptMaster';
const input = JSON.parse(fs.readFileSync(path.join(ROOT, 'local/content/flagship-input.json'), 'utf8'));
const order = new Map(input.ids.map((id, index) => [String(id), index]));
const target = path.join(ROOT, 'src/data/promptEditorials.json');
const current = JSON.parse(fs.readFileSync(target, 'utf8'));
const map = new Map((current.items || []).map((item) => [String(item.id), item]));

const countEn = (item) => {
    let text = '';
    for (const section of [...(item.en?.sections || []), ...(item.zh?.sections || [])]) {
        if (section.heading) text += section.heading + ' ';
        for (const key of ['paragraphs', 'steps', 'bullets']) {
            for (const value of section[key] || []) text += value + ' ';
        }
    }
    return text;
};
const zhChars = (text) => (String(text).match(/[\u4e00-\u9fff]/g) || []).length;

const files = process.argv.slice(2);
if (!files.length) {
    console.error('pass one or more editorial batch JSON files');
    process.exit(1);
}
let added = 0;
let rejected = 0;
for (const file of files) {
    const abs = path.isAbsolute(file) ? file : path.join(ROOT, file);
    if (!fs.existsSync(abs)) { console.error('missing', file); continue; }
    const batch = JSON.parse(fs.readFileSync(abs, 'utf8'));
    for (const item of batch.items || []) {
        const id = String(item.id);
        if (!order.has(id)) { console.error('unknown id', id, 'in', file); rejected++; continue; }
        if (!Array.isArray(item.en?.sections) || item.en.sections.length !== 5 || !Array.isArray(item.zh?.sections) || item.zh.sections.length !== 5) {
            console.error('bad sections', id, 'in', file); rejected++; continue;
        }
        const enText = countEn({ en: item.en });
        const enWords = (enText.match(/[A-Za-z][A-Za-z'-]*/g) || []).length;
        const zhText = item.zh.sections.map((section) => [section.heading, ...(section.paragraphs || []), ...(section.steps || []), ...(section.bullets || [])].filter(Boolean).join(' ')).join(' ');
        const zhCount = zhChars(zhText);
        if (enWords < 560 || zhCount < 400) {
            console.error('too short', id, enWords, zhCount, 'in', file); rejected++; continue;
        }
        map.set(id, item);
        added++;
        console.log(`merged ${id}: EN ${enWords} words, ZH ${zhCount} chars`);
    }
}
const items = [...map.values()].sort((a, b) => (order.get(String(a.id)) ?? 999) - (order.get(String(b.id)) ?? 999));
fs.writeFileSync(target, JSON.stringify({ items }, null, 2) + '\n');
console.log(`\ntotal editorials: ${items.length}/40 (added/updated ${added}, rejected ${rejected})`);
