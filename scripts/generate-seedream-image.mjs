#!/usr/bin/env node
/**
 * Seedream (Volcengine Ark) image generation helper.
 *
 *   node scripts/generate-seedream-image.mjs \
 *     --prompt-file local/prompts/c16.txt \
 *     --out local/generated/c16-sample.png \
 *     --aspect 4:3 \
 *     --confirm
 *
 * Without --confirm it only prints the request (dry run) and never spends credits.
 *
 * Required in .env (never commit):
 *   ARK_API_KEY=...
 *   ARK_IMAGE_MODEL=doubao-seedream-5-0-pro-260628   (or your enabled endpoint/model ID)
 * Optional:
 *   ARK_BASE_URL=https://ark.cn-beijing.volces.com/api/v3
 *   ARK_IMAGE_SIZE=2K        (or an explicit size such as 2304x1728)
 */
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

const ROOT = '/Users/lxx/coding/PromptMaster';
dotenv.config({ path: path.join(ROOT, '.env') });

const argv = process.argv.slice(2);
const getArg = (name, fallback = '') => {
    const index = argv.indexOf(`--${name}`);
    return index >= 0 && argv[index + 1] ? argv[index + 1] : fallback;
};
const hasFlag = (name) => argv.includes(`--${name}`);

const promptFile = getArg('prompt-file');
const prompt = promptFile ? fs.readFileSync(path.resolve(ROOT, promptFile), 'utf8').trim() : getArg('prompt');
const aspect = getArg('aspect', '16:9');
const model = getArg('model', process.env.ARK_IMAGE_MODEL || '');
const apiKey = process.env.ARK_API_KEY || '';
const baseUrl = (process.env.ARK_BASE_URL || 'https://ark.cn-beijing.volces.com/api/v3').replace(/\/$/, '');
const explicitSize = getArg('size', process.env.ARK_IMAGE_SIZE || '');
const size = explicitSize || '2K';
const out = getArg('out', path.join(ROOT, 'local/generated', `seedream-${Date.now()}.png`));
const confirm = hasFlag('confirm');

if (!prompt) {
    console.error('Missing --prompt or --prompt-file');
    process.exit(2);
}
if (!apiKey) {
    console.error([
        'ARK_API_KEY is not configured.',
        'Add it to /Users/lxx/coding/PromptMaster/.env (never commit it):',
        '  ARK_API_KEY=your_key',
        '  ARK_IMAGE_MODEL=doubao-seedream-5-0-pro-260628',
        'Then re-run with --confirm to actually generate an image.'
    ].join('\n'));
    process.exit(2);
}
if (!model) {
    console.error('Missing ARK_IMAGE_MODEL. Set it in .env, or pass --model.');
    process.exit(2);
}

const aspectHint = `\n\nOutput aspect ratio: ${aspect}.`;
// Seedream 5.0 Flash rejects sequential_image_generation (unknown param); older families accept it.
const supportsSequential = !/seedream-5-0-flash/i.test(model);
const buildBody = (useSize) => ({
    model,
    prompt: prompt.includes('aspect ratio') ? prompt : `${prompt}${aspectHint}`,
    size: useSize,
    response_format: 'url',
    watermark: false,
    ...(supportsSequential ? { sequential_image_generation: 'disabled' } : {})
});

const requestPreview = {
    url: `${baseUrl}/images/generations`,
    model,
    aspect,
    size,
    promptLength: prompt.length,
    output: out,
    note: 'Dry run. Add --confirm to call the API.'
};

if (!confirm) {
    console.log(JSON.stringify(requestPreview, null, 2));
    process.exit(0);
}

const call = async (body) => {
    const res = await fetch(`${baseUrl}/images/generations`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(180000)
    });
    const text = await res.text();
    let json;
    try { json = JSON.parse(text); } catch { json = null; }
    if (!res.ok) {
        const message = json?.error?.message || json?.message || text.slice(0, 500);
        const error = new Error(`Ark ${res.status}: ${message}`);
        error.status = res.status;
        error.json = json;
        throw error;
    }
    return json;
};

let response;
try {
    response = await call(buildBody(size));
} catch (error) {
    // Seedream model families accept different `size` forms; fall back to a resolution tier once.
    if (error.status === 400 && size !== '2K') {
        console.warn(`size ${size} was rejected; retrying with 2K + aspect hint (${aspect}).`);
        response = await call(buildBody('2K'));
    } else {
        throw error;
    }
}

const item = response?.data?.[0];
if (!item) {
    console.error('Unexpected response:', JSON.stringify(response).slice(0, 1000));
    process.exit(1);
}

let buffer;
if (item.b64_json) {
    buffer = Buffer.from(item.b64_json, 'base64');
} else if (item.url) {
    const imageRes = await fetch(item.url, { signal: AbortSignal.timeout(120000) });
    if (!imageRes.ok) throw new Error(`Could not download generated image: ${imageRes.status}`);
    buffer = Buffer.from(await imageRes.arrayBuffer());
} else {
    console.error('Response has neither url nor b64_json:', JSON.stringify(item).slice(0, 1000));
    process.exit(1);
}

fs.mkdirSync(path.dirname(path.resolve(ROOT, out)), { recursive: true });
const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8;
const isPng = buffer.subarray(1, 4).toString() === 'PNG';
const finalOut = /\.(png|jpe?g)$/i.test(out)
    ? out.replace(/\.(png|jpe?g)$/i, isJpeg ? '.jpg' : isPng ? '.png' : '.bin')
    : out;
fs.writeFileSync(path.resolve(ROOT, finalOut), buffer);
const metaPath = path.resolve(ROOT, finalOut).replace(/\.[^.]+$/, '.json');
fs.writeFileSync(metaPath, JSON.stringify({
    generatedAt: new Date().toISOString(),
    model,
    aspect,
    size,
    prompt,
    request_size: size,
    response_usage: response?.usage || null
}, null, 2));
console.log(`saved ${finalOut} (${buffer.length} bytes)`);
console.log(`meta  ${metaPath}`);
