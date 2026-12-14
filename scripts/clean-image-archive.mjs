#!/usr/bin/env node
/**
 * Safely prune ~/pm-images-archive after images have been published.
 *
 *   node scripts/clean-image-archive.mjs            # dry run, keep files newer than 7 days
 *   node scripts/clean-image-archive.mjs --days 30  # dry run with 30-day retention
 *   node scripts/clean-image-archive.mjs --apply    # delete eligible files
 *
 * A file is eligible only when:
 *   - its filename is <promptId>.<ext>
 *   - the prompt still exists in the database
 *   - prompts.preview_image_url is non-empty (published)
 *   - its mtime is older than --days (default 7)
 *
 * Files with no DB row, unpublished prompts, non-image files and recent files are kept.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import pg from 'pg';
import dotenv from 'dotenv';

const ROOT = '/Users/lxx/coding/PromptMaster';
dotenv.config({ path: path.join(ROOT, '.env') });
const ARCHIVE = path.join(os.homedir(), 'pm-images-archive');
const argv = process.argv.slice(2);
const APPLY = argv.includes('--apply');
const getArg = (name, fallback) => {
    const index = argv.indexOf(`--${name}`);
    return index >= 0 && argv[index + 1] ? argv[index + 1] : fallback;
};
const DAYS = Math.max(0, Number(getArg('days', '7')));
const cutoff = Date.now() - DAYS * 24 * 3600 * 1000;

if (!fs.existsSync(ARCHIVE)) {
    console.log(`archive folder not found: ${ARCHIVE}`);
    console.log('nothing to clean.');
    process.exit(0);
}

const files = fs.readdirSync(ARCHIVE)
    .filter((name) => /\.(jpe?g|png|webp|avif)$/i.test(name))
    .map((name) => ({ name, id: name.replace(/\.[^.]+$/, ''), mtime: fs.statSync(path.join(ARCHIVE, name)).mtimeMs }));

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
const rows = (await pool.query('SELECT id, preview_image_url FROM prompts WHERE id = ANY($1::text[])', [files.map((file) => file.id)])).rows;
await pool.end();
const byId = new Map(rows.map((row) => [String(row.id), row.preview_image_url || '']));

const eligible = [];
const keep = [];
for (const file of files) {
    const url = byId.get(file.id);
    if (url === undefined) keep.push({ ...file, reason: 'no database row' });
    else if (!url) keep.push({ ...file, reason: 'prompt has no published image' });
    else if (file.mtime > cutoff) keep.push({ ...file, reason: `newer than ${DAYS} days` });
    else eligible.push({ ...file, url });
}

const bytes = eligible.reduce((sum, file) => sum + fs.statSync(path.join(ARCHIVE, file.name)).size, 0);
console.log(`archive: ${ARCHIVE}`);
console.log(`files: ${files.length} | eligible: ${eligible.length} | keep: ${keep.length} | eligible size: ${(bytes / 1024 / 1024).toFixed(1)} MB`);
if (eligible.length) {
    console.log('\nwill delete:');
    for (const file of eligible.slice(0, 20)) console.log(`  ${file.name} (${new Date(file.mtime).toISOString().slice(0, 10)})`);
    if (eligible.length > 20) console.log(`  ... and ${eligible.length - 20} more`);
}
const reasons = keep.reduce((acc, file) => { acc[file.reason] = (acc[file.reason] || 0) + 1; return acc; }, {});
if (Object.keys(reasons).length) console.log('\nkeep reasons:', reasons);

if (!APPLY) {
    console.log('\ndry run: nothing deleted. Re-run with --apply to delete eligible files.');
    process.exit(0);
}
let deleted = 0;
for (const file of eligible) {
    fs.unlinkSync(path.join(ARCHIVE, file.name));
    deleted++;
}
console.log(`\ndeleted ${deleted} files (${(bytes / 1024 / 1024).toFixed(1)} MB).`);
