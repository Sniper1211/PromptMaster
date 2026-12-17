/**
 * Local "publish drafts" review page: insert approved Prompt Lab drafts into the database.
 * Images are deliberately left empty so the new prompts appear in /studio for cover generation.
 * Mounted by scripts/tracker-server.mjs.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import dotenv from 'dotenv';
import pg from 'pg';

const json = (res, status, payload) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(payload));
};

const readBody = async (req) => {
    let raw = '';
    for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 200_000) throw new Error('body too large');
    }
    return raw ? JSON.parse(raw) : {};
};

export const createDraftsPublisher = ({ root, token, authorized }) => {
    dotenv.config({ path: path.join(root, '.env') });
    const itemsPath = path.join(root, 'local/prompt-lab/publish.json');
    const statePath = path.join(root, 'local/prompt-lab/state.json');
    const htmlPath = path.join(root, 'scripts/publish-drafts.html');
    const pmImages = path.join(os.homedir(), 'pm-images');
    let pool = null;

    const getPool = () => {
        if (!pool) pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
        return pool;
    };
    const readItems = () => fs.existsSync(itemsPath) ? JSON.parse(fs.readFileSync(itemsPath, 'utf8')) : [];
    const readState = () => { try { return JSON.parse(fs.readFileSync(statePath, 'utf8')); } catch { return {}; } };
    const writeState = (state) => fs.writeFileSync(statePath, JSON.stringify(state, null, 2));

    const list = async () => {
        const items = readItems();
        const state = readState();
        const titles = items.flatMap((item) => [item.title, item.titleZh]).filter(Boolean);
        const existing = titles.length
            ? (await getPool().query('SELECT id, title_en, title_zh FROM prompts WHERE title_en = ANY($1::text[]) OR title_zh = ANY($1::text[])', [titles])).rows
            : [];
        const byTitle = new Map();
        for (const row of existing) {
            if (row.title_en) byTitle.set(row.title_en, row.id);
            if (row.title_zh) byTitle.set(row.title_zh, row.id);
        }
        return items.map((item) => ({
            ...item,
            status: state[item.id]?.status || 'pending',
            insertedId: state[item.id]?.insertedId || byTitle.get(item.title) || byTitle.get(item.titleZh) || null,
            previewUrl: `/api/publish/preview?draftId=${encodeURIComponent(item.id)}&token=${token}`
        }));
    };

    const copyExistingImage = (draftId, insertedId) => {
        const draft = readItems().find((item) => item.id === draftId);
        if (!draft?.image) return null;
        const source = path.resolve(root, draft.image);
        if (!source.startsWith(path.join(root, 'local') + path.sep) || !fs.existsSync(source)) return null;
        const ext = path.extname(source).toLowerCase();
        fs.mkdirSync(pmImages, { recursive: true });
        const target = path.join(pmImages, `${insertedId}${ext}`);
        if (fs.existsSync(target)) return path.basename(target);
        fs.copyFileSync(source, target);
        return path.basename(target);
    };

    const handle = async (req, res, url) => {
        const pathname = url.pathname;
        if (req.method === 'GET' && pathname === '/publish-drafts') {
            if (!fs.existsSync(htmlPath)) { json(res, 500, { error: 'publish page missing' }); return true; }
            const html = fs.readFileSync(htmlPath, 'utf8').replace('</head>', `<meta name="pp-token" content="${token}" /></head>`);
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' });
            res.end(html);
            return true;
        }
        if (req.method === 'GET' && pathname === '/api/publish/drafts') {
            if (!authorized(req)) { json(res, 401, { error: 'Unauthorized' }); return true; }
            try { json(res, 200, { items: await list() }); }
            catch (error) { json(res, 500, { error: error.message }); }
            return true;
        }
        if (req.method === 'GET' && pathname === '/api/publish/preview') {
            if (url.searchParams.get('token') !== token) { json(res, 403, { error: 'Forbidden' }); return true; }
            const draftId = url.searchParams.get('draftId') || '';
            const item = readItems().find((entry) => entry.id === draftId);
            if (!item?.image) { json(res, 404, { error: 'no image' }); return true; }
            const file = path.resolve(root, item.image);
            const allowed = file.startsWith(path.join(root, 'local') + path.sep);
            if (!allowed || !fs.existsSync(file)) { json(res, 404, { error: 'not found' }); return true; }
            const ext = path.extname(file).toLowerCase();
            const type = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
            res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
            fs.createReadStream(file).pipe(res);
            return true;
        }
        if (req.method === 'POST' && pathname === '/api/publish/mark') {
            if (!authorized(req)) { json(res, 401, { error: 'Unauthorized' }); return true; }
            try {
                const body = await readBody(req);
                const state = readState();
                state[body.draftId] = { ...(state[body.draftId] || {}), status: body.approved ? 'approved' : 'rejected', updatedAt: new Date().toISOString() };
                writeState(state);
                json(res, 200, { draftId: body.draftId, status: state[body.draftId].status });
            } catch (error) { json(res, 500, { error: error.message }); }
            return true;
        }
        if (req.method === 'POST' && pathname === '/api/publish/attach') {
            if (!authorized(req)) { json(res, 401, { error: 'Unauthorized' }); return true; }
            try {
                const body = await readBody(req);
                const state = readState();
                const attached = [];
                for (const draftId of Array.isArray(body.ids) ? body.ids.map(String) : []) {
                    const entry = state[draftId];
                    if (!entry?.insertedId) continue;
                    const name = copyExistingImage(draftId, entry.insertedId);
                    if (name) attached.push({ draftId, id: entry.insertedId, file: name });
                }
                json(res, 200, { attached });
            } catch (error) { json(res, 500, { error: error.message }); }
            return true;
        }
        if (req.method === 'POST' && pathname === '/api/publish/insert') {
            if (!authorized(req)) { json(res, 401, { error: 'Unauthorized' }); return true; }
            const client = await getPool().connect();
            try {
                const body = await readBody(req);
                const ids = Array.isArray(body.ids) ? body.ids.map(String) : [];
                const allItems = readItems();
                const selected = ids.map((id) => allItems.find((item) => item.id === id)).filter(Boolean);
                if (!selected.length) { json(res, 400, { error: 'no drafts selected' }); return true; }
                await client.query('BEGIN');
                const inserted = [];
                const skipped = [];
                let nextId = Date.now();
                for (const item of selected) {
                    const existing = await client.query(
                        'SELECT id FROM prompts WHERE title_en = $1 OR title_zh = $1 LIMIT 1',
                        [item.title || item.titleZh]
                    );
                    if (existing.rows[0]) {
                        skipped.push({ draftId: item.id, id: existing.rows[0].id, title: item.title });
                        continue;
                    }
                    let id = String(nextId++);
                    while ((await client.query('SELECT 1 FROM prompts WHERE id = $1', [id])).rowCount) id = String(nextId++);
                    await client.query(`
                        INSERT INTO prompts (
                            id, created_at, title_zh, title_en, description_zh, description_en,
                            category, tags, content, chinese_content, expected_output, usage,
                            preview_image_url, base_count, real_copy_count, prompt_type, source_link, author_name
                        ) VALUES ($1, NOW(), $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11, $12, 0, 0, $13, NULL, 'PentaPrompt')
                    `, [
                        id,
                        item.titleZh || '',
                        item.title || '',
                        item.description_zh || '',
                        item.description_en || '',
                        item.category || 'PHOTOGRAPHY',
                        JSON.stringify(Array.isArray(item.tags) ? item.tags : []),
                        item.content || '',
                        item.chinese_content || '',
                        item.expected_output || '',
                        item.usage || '',
                        item.previewImageUrl || null,
                        item.prompt_type || 'text'
                    ]);
                    inserted.push({ draftId: item.id, id, title: item.title });
                    if (body.attachExisting) {
                        const file = copyExistingImage(item.id, id);
                        if (file) inserted[inserted.length - 1].file = file;
                    }
                }
                await client.query('COMMIT');
                const state = readState();
                for (const entry of inserted) {
                    const draft = selected.find((item) => item.id === entry.draftId);
                    state[entry.draftId] = { status: 'inserted', insertedId: entry.id, title: draft?.title, updatedAt: new Date().toISOString() };
                }
                for (const entry of skipped) {
                    state[entry.draftId] = { ...(state[entry.draftId] || {}), status: 'inserted', insertedId: entry.id, updatedAt: new Date().toISOString() };
                }
                writeState(state);

                // Merge editorial content for inserted drafts (so new pages are not thin/indexable without editorial).
                const editorialPath = path.join(root, 'src/data/promptEditorials.json');
                const flagshipPath = path.join(root, 'local/content/flagship-input.json');
                let editorialMerged = false;
                if (fs.existsSync(editorialPath) && fs.existsSync(flagshipPath)) {
                    const editorial = JSON.parse(fs.readFileSync(editorialPath, 'utf8'));
                    const flagship = JSON.parse(fs.readFileSync(flagshipPath, 'utf8'));
                    const map = new Map((editorial.items || []).map((entry) => [String(entry.id), entry]));
                    let changed = false;
                    for (const entry of [...inserted, ...skipped]) {
                        const draft = selected.find((item) => item.id === entry.draftId);
                        if (draft?.editorial?.en?.sections && draft?.editorial?.zh?.sections) {
                            map.set(String(entry.id), { id: String(entry.id), en: draft.editorial.en, zh: draft.editorial.zh });
                            if (!flagship.ids.includes(String(entry.id))) flagship.ids.push(String(entry.id));
                            changed = true;
                        }
                    }
                    if (changed) {
                        const order = flagship.ids.map(String);
                        const sorted = [...map.values()].sort((a, b) => {
                            const ia = order.indexOf(String(a.id)); const ib = order.indexOf(String(b.id));
                            return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
                        });
                        fs.writeFileSync(editorialPath, JSON.stringify({ items: sorted }, null, 2) + '\n');
                        fs.writeFileSync(flagshipPath, JSON.stringify(flagship, null, 2) + '\n');
                        editorialMerged = true;
                    }
                }
                json(res, 200, { inserted, skipped, editorialMerged, needsDeploy: true, studioUrl: '/studio' });
            } catch (error) {
                await client.query('ROLLBACK').catch(() => {});
                json(res, 500, { error: error.message });
            } finally {
                client.release();
            }
            return true;
        }
        return false;
    };

    return { handle, close: () => pool?.end() };
};
