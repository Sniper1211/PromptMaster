#!/usr/bin/env node
/**
 * Import expanded short prompts.
 *
 *   node scripts/import-short-expansions.mjs           # dry run
 *   node scripts/import-short-expansions.mjs --apply
 */
import fs from 'fs';
import path from 'path';
import pg from 'pg';
import dotenv from 'dotenv';

const ROOT = '/Users/lxx/coding/PromptMaster';
dotenv.config({ path: path.join(ROOT, '.env') });
const APPLY = process.argv.includes('--apply');
const DIR = '/tmp/pq-short';
const batches = [1, 2];
const hasCjk = (value) => /[\u4e00-\u9fff]/.test(value || '');
const updates = [];
const errors = [];

for (const n of batches) {
    const input = JSON.parse(fs.readFileSync(`${DIR}/input-${n}.json`, 'utf8'));
    const outputPath = `${DIR}/out-${n}.json`;
    if (!fs.existsSync(outputPath)) { errors.push(`batch ${n}: missing output`); continue; }
    const output = JSON.parse(fs.readFileSync(outputPath, 'utf8'));
    const byId = new Map(output.map((item) => [String(item.id), item]));
    if (output.length !== input.length) errors.push(`batch ${n}: expected ${input.length}, got ${output.length}`);
    for (const row of input) {
        const item = byId.get(String(row.id));
        if (!item) { errors.push(`${row.id}: missing`); continue; }
        const english = String(item.english_content || '').trim();
        const chinese = String(item.chinese_content || '').trim();
        if (english.length < 500) { errors.push(`${row.id}: English too short (${english.length})`); continue; }
        if (hasCjk(english)) { errors.push(`${row.id}: English contains CJK`); continue; }
        if (!hasCjk(chinese) || chinese.length < 120) { errors.push(`${row.id}: Chinese invalid/short (${chinese.length})`); continue; }
        if (english === String(row.content || '').trim()) { errors.push(`${row.id}: English unchanged`); continue; }
        updates.push({ id: String(row.id), english, chinese });
    }
}

console.log(`validated ${updates.length} expansions; ${errors.length} error(s)`);
if (errors.length) {
    console.error(errors.slice(0, 20).join('\n'));
    process.exit(1);
}

if (!APPLY) {
    console.log('dry run: nothing written. Re-run with --apply to update the database.');
    process.exit(0);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
const ids = updates.map((item) => item.id);
const rows = (await pool.query('SELECT id, content, chinese_content FROM prompts WHERE id = ANY($1::text[])', [ids])).rows;
const backupPath = `/tmp/prompt-short-expansion-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
fs.writeFileSync(backupPath, JSON.stringify(rows, null, 1));
console.log('backup:', backupPath);

const client = await pool.connect();
let updated = 0;
try {
    await client.query('BEGIN');
    for (const item of updates) {
        const res = await client.query('UPDATE prompts SET content = $1, chinese_content = $2 WHERE id = $3', [item.english, item.chinese, item.id]);
        updated += res.rowCount;
    }
    await client.query('COMMIT');
} catch (error) {
    await client.query('ROLLBACK');
    throw error;
} finally {
    client.release();
    await pool.end();
}
console.log(`updated ${updated} prompts`);
