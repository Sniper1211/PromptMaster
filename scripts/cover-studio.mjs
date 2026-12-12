/**
 * Local Seedream cover studio.
 *
 * Mounted by scripts/tracker-server.mjs. It serves /studio and a few local API routes.
 * Generated candidates live in ~/pm-images/pending/; approved files are copied to
 * ~/pm-images/<id>.<ext>, which the existing publish:covers workflow already imports.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import dotenv from 'dotenv';
import pg from 'pg';

const PM_IMAGES = path.join(os.homedir(), 'pm-images');
const PENDING_DIR = path.join(PM_IMAGES, 'pending');
const HTML_PATH = 'scripts/cover-studio.html';
const MAX_PROMPT_CHARS = 1800;
const MAX_BATCH = 5;

const TEMPLATES = {
    CODING: 'A dark editorial tech cover image representing a coding prompt titled "{title}". Show an abstract code editor, terminal or debugging motif, graphite and teal palette, soft screen glow, clean composition, no readable text, no logos.',
    WRITING: 'A warm editorial desk cover image representing a writing prompt titled "{title}". Show layered paper, a pen and soft window light, ink and cream palette, clean negative space, no readable text, no logos.',
    MARKETING: 'A bold editorial marketing cover image representing a campaign prompt titled "{title}". Abstract audience, message or channel motifs, confident composition, clean shapes, no readable text, no logos.',
    BUSINESS: 'A minimal business editorial cover image representing a strategy prompt titled "{title}". Abstract charts, meeting table or decision motifs, muted palette, calm premium mood, no readable text, no logos.',
    LEARNING: 'A calm educational editorial cover image representing a learning prompt titled "{title}". Books, notes and warm desk light, clean composition, no readable text, no logos.',
    GENERAL: 'A premium editorial cover image representing an AI prompt titled "{title}". Clean abstract composition, soft studio light, restrained palette, no readable text, no logos.'
};

const VISUAL_CATEGORIES = new Set(['PHOTOGRAPHY', 'VIDEO', 'COMMERCIAL', 'ART']);

const json = (res, status, payload) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(payload));
};

const readJsonBody = async (req) => {
    let raw = '';
    for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 200_000) throw new Error('body too large');
    }
    if (!raw) return {};
    return JSON.parse(raw);
};

const safeTitle = (value) => String(value || '')
    .replace(/["\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);

const buildPrompt = (row) => {
    const title = safeTitle(row.title_en || row.title_zh || '');
    const content = String(row.content || '').trim();
    const category = String(row.category || 'GENERAL').toUpperCase();
    const visual = VISUAL_CATEGORIES.has(category);
    const selfContained = visual
        && content
        && !content.startsWith('{')
        && !/\b(reference image|uploaded image|image 1|input image|attached image)\b/i.test(content)
        && content.length > 80;
    const base = selfContained
        ? content.slice(0, 1200)
        : (TEMPLATES[category] || TEMPLATES.GENERAL).replace('{title}', title || category.toLowerCase());
    return `${base}\n\n16:9 horizontal cover image, high quality, no readable text, no logos, no watermark, no extra props.`;
};

const findLatest = (dir, id) => {
    if (!fs.existsSync(dir)) return null;
    const files = fs.readdirSync(dir)
        .filter((name) => name.startsWith(`${id}-`) && /\.(jpe?g|png|webp)$/i.test(name))
        .map((name) => ({ name, mtime: fs.statSync(path.join(dir, name)).mtimeMs }))
        .sort((a, b) => b.mtime - a.mtime);
    return files[0]?.name || null;
};

const findApproved = (id) => {
    for (const ext of ['jpg', 'jpeg', 'png', 'webp']) {
        const p = path.join(PM_IMAGES, `${id}.${ext}`);
        if (fs.existsSync(p)) return `${id}.${ext}`;
    }
    return null;
};

const generate = async (prompt) => {
    const apiKey = process.env.ARK_API_KEY || '';
    const model = process.env.ARK_IMAGE_MODEL || 'doubao-seedream-4-0-20260415';
    const baseUrl = (process.env.ARK_BASE_URL || 'https://ark.cn-beijing.volces.com/api/v3').replace(/\/$/, '');
    if (!apiKey) throw new Error('ARK_API_KEY not configured in .env');
    const response = await fetch(`${baseUrl}/images/generations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
            model,
            prompt,
            size: process.env.ARK_IMAGE_SIZE || '2K',
            response_format: 'url',
            watermark: false,
            sequential_image_generation: 'disabled'
        }),
        signal: AbortSignal.timeout(180_000)
    });
    const text = await response.text();
    let payload = null;
    try { payload = JSON.parse(text); } catch { /* ignore */ }
    if (!response.ok) {
        throw new Error(payload?.error?.message || `Ark ${response.status}: ${text.slice(0, 300)}`);
    }
    const item = payload?.data?.[0];
    if (!item?.url && !item?.b64_json) throw new Error('Ark response has no image');
    let buffer;
    if (item.b64_json) buffer = Buffer.from(item.b64_json, 'base64');
    else {
        const image = await fetch(item.url, { signal: AbortSignal.timeout(120_000) });
        if (!image.ok) throw new Error(`image download failed: ${image.status}`);
        buffer = Buffer.from(await image.arrayBuffer());
    }
    const jpeg = buffer[0] === 0xff && buffer[1] === 0xd8;
    const png = buffer.subarray(1, 4).toString() === 'PNG';
    return { buffer, ext: jpeg ? 'jpg' : png ? 'png' : 'webp' };
};

export const createCoverStudio = ({ root, token, authorized }) => {
    fs.mkdirSync(PENDING_DIR, { recursive: true });
    dotenv.config({ path: path.join(root, '.env') });
    const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
    const ensurePool = async () => pool;

    const list = async () => {
        await ensurePool();
        const rows = (await pool.query(`
            SELECT id, title_en, title_zh, description_en, description_zh, category, prompt_type, content, preview_image_url
            FROM prompts
            WHERE preview_image_url IS NULL OR preview_image_url = ''
            ORDER BY category ASC, id ASC
        `)).rows;
        return rows.map((row) => {
            const approved = findApproved(row.id);
            const pending = findLatest(PENDING_DIR, row.id);
            return {
                id: row.id,
                title: safeTitle(row.title_en || row.title_zh),
                category: row.category,
                prompt: buildPrompt(row),
                status: approved ? 'approved' : pending ? 'pending' : 'missing',
                imageUrl: approved
                    ? `/api/covers/image?id=${encodeURIComponent(row.id)}&token=${token}`
                    : pending
                        ? `/api/covers/image?id=${encodeURIComponent(row.id)}&token=${token}&pending=1`
                        : null
            };
        });
    };

    const handle = async (req, res, url) => {
        const pathname = url.pathname;
        if (req.method === 'GET' && pathname === '/studio') {
            const htmlPath = path.join(root, HTML_PATH);
            if (!fs.existsSync(htmlPath)) {
                json(res, 500, { error: 'local/cover-studio.html missing' });
                return true;
            }
            const html = fs.readFileSync(htmlPath, 'utf8').replace('</head>', `<meta name="pp-token" content="${token}" /></head>`);
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' });
            res.end(html);
            return true;
        }
        if (req.method === 'GET' && pathname === '/api/covers/list') {
            if (!authorized(req)) { json(res, 401, { error: 'Unauthorized' }); return true; }
            try { json(res, 200, { items: await list(), maxBatch: MAX_BATCH }); }
            catch (error) { json(res, 500, { error: error.message }); }
            return true;
        }
        if (req.method === 'GET' && pathname === '/api/covers/image') {
            const id = url.searchParams.get('id') || '';
            if (!/^[A-Za-z0-9_-]+$/.test(id) || url.searchParams.get('token') !== token) {
                json(res, 403, { error: 'Forbidden' });
                return true;
            }
            const pending = url.searchParams.get('pending') === '1';
            const name = pending ? findLatest(PENDING_DIR, id) : findApproved(id);
            if (!name) { json(res, 404, { error: 'not found' }); return true; }
            const file = pending ? path.join(PENDING_DIR, name) : path.join(PM_IMAGES, name);
            const ext = path.extname(name).toLowerCase();
            const type = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
            res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
            fs.createReadStream(file).pipe(res);
            return true;
        }
        if (req.method === 'POST' && pathname === '/api/covers/generate') {
            if (!authorized(req)) { json(res, 401, { error: 'Unauthorized' }); return true; }
            try {
                await ensurePool();
                const body = await readJsonBody(req);
                const id = String(body.id || '');
                if (!/^[A-Za-z0-9_-]+$/.test(id)) { json(res, 400, { error: 'bad id' }); return true; }
                const row = (await pool.query('SELECT * FROM prompts WHERE id = $1', [id])).rows[0];
                if (!row) { json(res, 404, { error: 'prompt not found' }); return true; }
                const prompt = String(body.prompt || buildPrompt(row)).slice(0, MAX_PROMPT_CHARS);
                const { buffer, ext } = await generate(prompt);
                const file = path.join(PENDING_DIR, `${id}-${Date.now()}.${ext}`);
                fs.writeFileSync(file, buffer);
                json(res, 200, {
                    id,
                    prompt,
                    imageUrl: `/api/covers/image?id=${encodeURIComponent(id)}&token=${token}&pending=1`,
                    bytes: buffer.length
                });
            } catch (error) {
                json(res, 500, { error: error.message });
            }
            return true;
        }
        if (req.method === 'POST' && pathname === '/api/covers/approve') {
            if (!authorized(req)) { json(res, 401, { error: 'Unauthorized' }); return true; }
            try {
                const body = await readJsonBody(req);
                const id = String(body.id || '');
                if (!/^[A-Za-z0-9_-]+$/.test(id)) { json(res, 400, { error: 'bad id' }); return true; }
                const pending = findLatest(PENDING_DIR, id);
                if (!pending) { json(res, 404, { error: 'no pending image' }); return true; }
                const ext = path.extname(pending).toLowerCase();
                const target = path.join(PM_IMAGES, `${id}${ext}`);
                fs.copyFileSync(path.join(PENDING_DIR, pending), target);
                json(res, 200, { id, approved: path.basename(target) });
            } catch (error) {
                json(res, 500, { error: error.message });
            }
            return true;
        }
        if (req.method === 'POST' && pathname === '/api/covers/reject') {
            if (!authorized(req)) { json(res, 401, { error: 'Unauthorized' }); return true; }
            try {
                const body = await readJsonBody(req);
                const id = String(body.id || '');
                if (!/^[A-Za-z0-9_-]+$/.test(id)) { json(res, 400, { error: 'bad id' }); return true; }
                const pending = findLatest(PENDING_DIR, id);
                if (pending) fs.unlinkSync(path.join(PENDING_DIR, pending));
                json(res, 200, { id, rejected: true });
            } catch (error) {
                json(res, 500, { error: error.message });
            }
            return true;
        }
        return false;
    };

    return { handle, close: () => pool.end() };
};
