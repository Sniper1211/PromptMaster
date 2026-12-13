/**
 * Local Prompt Lab: run drafted prompts through Ark text models and compare outputs.
 * Mounted by scripts/tracker-server.mjs. No database writes, no publishing.
 */
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

const MAX_CHARS = 20000;
const MODELS = [
    { id: process.env.ARK_TEXT_MODEL || 'ep-m-20261213212230-xvcpz', label: 'DeepSeek V4.1 Flash 经济版' }
];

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

const fillTemplate = (template, fixtures) => Object.entries(fixtures).reduce(
    (text, [key, value]) => text.split(`[${key}]`).join(String(value)),
    String(template || '')
);

export const createPromptLab = ({ root, token, authorized }) => {
    dotenv.config({ path: path.join(root, '.env') });
    const draftsPath = path.join(root, 'local/prompt-lab/drafts.json');
    const resultsPath = path.join(root, 'local/prompt-lab/results.json');
    const statePath = path.join(root, 'local/prompt-lab/state.json');
    const htmlPath = path.join(root, 'scripts/prompt-lab.html');

    const readDrafts = () => {
        if (!fs.existsSync(draftsPath)) return [];
        return JSON.parse(fs.readFileSync(draftsPath, 'utf8'));
    };
    const readResults = () => {
        try { return JSON.parse(fs.readFileSync(resultsPath, 'utf8')); } catch { return []; }
    };
    const writeResults = (results) => {
        fs.mkdirSync(path.dirname(resultsPath), { recursive: true });
        fs.writeFileSync(resultsPath, JSON.stringify(results, null, 2));
    };
    const readState = () => {
        try { return JSON.parse(fs.readFileSync(statePath, 'utf8')); } catch { return {}; }
    };
    const writeState = (state) => {
        fs.mkdirSync(path.dirname(statePath), { recursive: true });
        fs.writeFileSync(statePath, JSON.stringify(state, null, 2));
    };

    const runModel = async (model, prompt) => {
        const apiKey = process.env.ARK_API_KEY || '';
        const baseUrl = (process.env.ARK_BASE_URL || 'https://ark.cn-beijing.volces.com/api/v3').replace(/\/$/, '');
        if (!apiKey) throw new Error('ARK_API_KEY not configured in .env');
        const started = Date.now();
        const response = await fetch(`${baseUrl}/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
            body: JSON.stringify({
                model,
                messages: [{ role: 'user', content: prompt.slice(0, MAX_CHARS) }],
                temperature: 0.2,
                max_tokens: 3000,
                thinking: { type: 'disabled' }
            }),
            signal: AbortSignal.timeout(180_000)
        });
        const text = await response.text();
        let payload = null;
        try { payload = JSON.parse(text); } catch { /* ignore */ }
        if (!response.ok) throw new Error(payload?.error?.message || `Ark ${response.status}: ${text.slice(0, 300)}`);
        const content = payload?.choices?.[0]?.message?.content;
        if (!content) throw new Error('empty model response');
        return {
            content,
            latencyMs: Date.now() - started,
            usage: payload.usage || null,
            model
        };
    };

    const handle = async (req, res, url) => {
        const pathname = url.pathname;
        if (req.method === 'GET' && pathname === '/lab') {
            if (!fs.existsSync(htmlPath)) { json(res, 500, { error: 'prompt lab html missing' }); return true; }
            const html = fs.readFileSync(htmlPath, 'utf8').replace('</head>', `<meta name="pp-token" content="${token}" /></head>`);
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' });
            res.end(html);
            return true;
        }
        if (req.method === 'GET' && pathname === '/api/lab/drafts') {
            if (!authorized(req)) { json(res, 401, { error: 'Unauthorized' }); return true; }
            const state = readState();
            const items = readDrafts().map((draft) => ({
                ...draft,
                testPrompt: fillTemplate(draft.prompt, draft.fixtures || {}),
                results: readResults().filter((item) => item.draftId === draft.id).slice(0, 4),
                status: state[draft.id]?.status || 'pending'
            }));
            json(res, 200, { items, models: MODELS });
            return true;
        }
        if (req.method === 'POST' && pathname === '/api/lab/run') {
            if (!authorized(req)) { json(res, 401, { error: 'Unauthorized' }); return true; }
            try {
                const body = await readBody(req);
                const draft = readDrafts().find((item) => item.id === body.draftId);
                if (!draft) { json(res, 404, { error: 'draft not found' }); return true; }
                const model = MODELS.find((item) => item.id === body.model);
                if (!model) { json(res, 400, { error: 'unsupported model' }); return true; }
                const prompt = String(body.prompt || fillTemplate(draft.prompt, draft.fixtures || '')).slice(0, MAX_CHARS);
                const result = await runModel(model.id, prompt);
                const results = readResults().filter((item) => !(item.draftId === draft.id && item.model === model.id));
                results.unshift({ draftId: draft.id, model: model.id, modelLabel: model.label, prompt, content: result.content, latencyMs: result.latencyMs, usage: result.usage, generatedAt: new Date().toISOString() });
                writeResults(results.slice(0, 30));
                json(res, 200, { ...result, modelLabel: model.label, prompt });
            } catch (error) {
                json(res, 500, { error: error.message });
            }
            return true;
        }
        if (req.method === 'POST' && pathname === '/api/lab/mark') {
            if (!authorized(req)) { json(res, 401, { error: 'Unauthorized' }); return true; }
            try {
                const body = await readBody(req);
                const draftId = String(body.draftId || '');
                if (!readDrafts().some((item) => item.id === draftId)) { json(res, 404, { error: 'draft not found' }); return true; }
                const state = readState();
                state[draftId] = { status: body.approved ? 'approved' : 'rejected', updatedAt: new Date().toISOString() };
                writeState(state);
                json(res, 200, { draftId, status: state[draftId].status });
            } catch (error) {
                json(res, 500, { error: error.message });
            }
            return true;
        }
        return false;
    };

    return { handle };
};
