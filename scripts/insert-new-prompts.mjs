#!/usr/bin/env node
/**
 * Insert the GSC-driven original prompt pages into the database and merge their editorials.
 * Idempotent: upserts by fixed IDs. Also marks prompt 168 with __index (rewritten flagship video page).
 */
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import pg from 'pg';

const ROOT = '/Users/lxx/coding/PromptMaster';
dotenv.config({ path: path.join(ROOT, '.env') });
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });

const batches = ['new-prompts-batch-1.json', 'new-prompts-batch-2.json'];
const items = [];
for (const file of batches) {
    const full = path.join(ROOT, 'local/content', file);
    if (!fs.existsSync(full)) { console.error('missing', file); continue; }
    const data = JSON.parse(fs.readFileSync(full, 'utf8'));
    items.push(...(data.items || []));
}
if (!items.length) { console.error('no new prompt items found'); process.exit(1); }

const client = await pool.connect();
try {
    await client.query('BEGIN');
    for (const item of items) {
        const id = String(item.id);
        const tags = (item.tags || []).filter((tag) => tag !== '__noindex' && tag !== '__index');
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
                preview_image_url = EXCLUDED.preview_image_url, prompt_type = EXCLUDED.prompt_type
        `, [
            id, item.title_zh || '', item.title_en || '', item.description_zh || '', item.description_en || '',
            item.category || 'BUSINESS', JSON.stringify(tags), item.content || '', item.chinese_content || '',
            item.expected_output || '', item.usage || '', item.preview_image_url || '', item.prompt_type || 'text'
        ]);
        console.log('upserted prompt', id, '|', item.title_en);
    }
    // 168 + 492: rewritten imported video prompts, keep source attribution, allow indexing via __index
    for (const id of ['168', '492']) {
        const row = (await client.query('SELECT tags FROM prompts WHERE id = $1', [id])).rows[0];
        if (!row) throw new Error(`prompt ${id} not found`);
        const tags = [...new Set([...(Array.isArray(row.tags) ? row.tags : []).map(String).filter((t) => t !== '__noindex'), '__index'])];
        await client.query('UPDATE prompts SET tags = $1::jsonb WHERE id = $2', [JSON.stringify(tags), id]);
        console.log(`${id} tags ->`, tags.join(','));
    }
    await client.query('COMMIT');

    // Merge editorials into src/data/promptEditorials.json
    const editorialPath = path.join(ROOT, 'src/data/promptEditorials.json');
    const current = JSON.parse(fs.readFileSync(editorialPath, 'utf8'));
    const map = new Map((current.items || []).map((entry) => [String(entry.id), entry]));
    for (const item of items) {
        if (item.editorial?.en?.sections && item.editorial?.zh?.sections) {
            map.set(String(item.id), { id: String(item.id), en: item.editorial.en, zh: item.editorial.zh });
        }
    }
    for (const file of ['editorial-168.json', 'editorial-492.json']) {
        const full = path.join(ROOT, 'local/content', file);
        if (!fs.existsSync(full)) continue;
        const extra = JSON.parse(fs.readFileSync(full, 'utf8'));
        for (const entry of extra.items || []) map.set(String(entry.id), entry);
    }
    const order = JSON.parse(fs.readFileSync(path.join(ROOT, 'local/content/flagship-input.json'), 'utf8')).ids.map(String);
    const sorted = [...map.values()].sort((a, b) => {
        const ia = order.indexOf(String(a.id));
        const ib = order.indexOf(String(b.id));
        return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
    });
    fs.writeFileSync(editorialPath, JSON.stringify({ items: sorted }, null, 2) + '\n');
    console.log('editorials:', sorted.length, sorted.map((e) => e.id).join(','));
} catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('FAILED:', error.message);
    process.exitCode = 1;
} finally {
    client.release();
    await pool.end();
}
