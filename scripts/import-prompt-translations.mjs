#!/usr/bin/env node
/**
 * Import English translations for Chinese prompt bodies (content == chinese_content).
 *
 *   node scripts/import-prompt-translations.mjs           # dry run
 *   node scripts/import-prompt-translations.mjs --apply
 */
import fs from 'fs';
import path from 'path';
import pg from 'pg';
import dotenv from 'dotenv';

const ROOT = '/Users/lxx/coding/PromptMaster';
dotenv.config({ path: path.join(ROOT, '.env') });
const APPLY = process.argv.includes('--apply');
const DIR = '/tmp/pq-translate';
const batches = [1, 2, 3];

const hasCjk = (value) => /[\u4e00-\u9fff]/.test(value || '');
let total = 0;
const updates = [];
const errors = [];

for (const n of batches) {
    const input = JSON.parse(fs.readFileSync(`${DIR}/batch-${n}.json`, 'utf8'));
    const outputPath = `${DIR}/batch-${n}-out.json`;
    if (!fs.existsSync(outputPath)) {
        errors.push(`batch ${n}: missing output`);
        continue;
    }
    const output = JSON.parse(fs.readFileSync(outputPath, 'utf8'));
    const byId = new Map(output.map((item) => [String(item.id), item]));
    if (output.length !== input.length) errors.push(`batch ${n}: expected ${input.length}, got ${output.length}`);
    for (const row of input) {
        const item = byId.get(String(row.id));
        if (!item) { errors.push(`batch ${n}: missing id ${row.id}`); continue; }
        const english = String(item.english_content || '').trim();
        if (!english) { errors.push(`${row.id}: empty english_content`); continue; }
        if (english === String(row.content || '').trim()) { errors.push(`${row.id}: unchanged`); continue; }
        if (hasCjk(english)) { errors.push(`${row.id}: still contains Chinese`); continue; }
        if (english.length < 20) { errors.push(`${row.id}: too short (${english.length})`); continue; }
        updates.push({ id: String(row.id), english });
        total++;
    }
}

console.log(`validated ${total} translations; ${errors.length} error(s)`);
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
const backupPath = `/tmp/prompt-translation-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
fs.writeFileSync(backupPath, JSON.stringify(rows, null, 1));
console.log('backup:', backupPath);

const client = await pool.connect();
let updated = 0;
try {
    await client.query('BEGIN');
    for (const item of updates) {
        const res = await client.query('UPDATE prompts SET content = $1 WHERE id = $2', [item.english, item.id]);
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
