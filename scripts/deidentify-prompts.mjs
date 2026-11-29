#!/usr/bin/env node
/**
 * De-identify copyrighted characters / brands / real people in prompt content.
 *
 *   node scripts/deidentify-prompts.mjs           # dry run + report
 *   node scripts/deidentify-prompts.mjs --apply   # backup + update database
 *
 * Replaces names with generic descriptions while keeping the prompt usable. Applies to
 * title/description/content/chinese_content/usage/expected_output. Read-only by default.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import pg from 'pg';
import dotenv from 'dotenv';

const ROOT = path.resolve(process.cwd());
dotenv.config({ path: path.join(ROOT, '.env') });
const WORKSPACE = fs.existsSync(path.join(os.homedir(), 'dsh')) ? path.join(os.homedir(), 'dsh') : os.homedir();
const REPORT = path.join(WORKSPACE, 'PromptMaster-IP清洗报告.csv');
const APPLY = process.argv.includes('--apply');

const EN_RULES = [
    [/\b3d\s+pixar[- ]style\b/gi, '3D-animated style'],
    [/\blego miniature\b/gi, 'toy-brick miniature'],
    [/\bthousand sunny\b/gi, 'a pirate ship'],
    [/\bgorillaz\b/gi, 'a virtual band'],
    [/\bharry potter vs voldemort\b/gi, 'a wizarding-school hero vs a dark wizard'],
    [/\bluffy and goku\b/gi, 'two anime-inspired heroes'],
    [/\bmarvel cinematic universe\b/gi, 'a superhero universe'],
    [/\bdisney pixar\b/gi, '3D animation'],
    [/\bdoraemon and spiderman\b/gi, 'a robot-cat anime and a spider-themed superhero'],
    [/\bdoraemon\b/gi, 'a robot-cat anime'],
    [/\bspiderman\b/gi, 'a spider-themed superhero'],
    [/\bdbz\b/gi, 'an anime action series'],
    [/\bsukuna\b/gi, 'a demon'],
    [/\bblackbeard\b/gi, 'a pirate villain'],
    [/\btrump\b/gi, 'a political figure'],
    [/\bson goku\b/gi, 'a martial-arts hero'],
    [/\bsuper saiyan\b/gi, 'a powered-up form'],
    [/\bgodzilla-sized\b/gi, 'giant-monster-sized'],
    [/\bgojo vs sukuna\b/gi, 'two supernatural fighters'],
    [/\btrigun\b/gi, 'a sci-fi western anime'],
    [/\bgenshin impact\b/gi, 'a fantasy adventure game'],
    [/\blumine\b/gi, 'an original traveler'],
    [/\barcane style\b/gi, 'stylized animation style'],
    [/\bthe flash\b/gi, 'a super-speed hero'],
    [/\banya forger\b/gi, 'an anime child character'],
    [/\bthe matrix\b/gi, 'a cyberpunk simulation'],
    [/\bakshay kumar\b/gi, 'an Indian actor'],
    [/\bthe amazing bulk\b/gi, 'a comic-book monster hero'],
    [/\bthe office episode\b/gi, 'a workplace mockumentary episode'],
    [/\bloki\b/gi, 'a trickster'],
    [/\bdragon ball(?:\s+super)?\b/gi, 'an anime action series'],
    [/\bnaruto\b/gi, 'a ninja hero'],
    [/\bone piece\b/gi, 'a pirate adventure'],
    [/\bluffy\b/gi, 'a pirate captain'],
    [/\bharry potter\b/gi, 'a wizarding-school story'],
    [/\bvoldemort\b/gi, 'a dark wizard'],
    [/\bzelda(?::?\s*breath of the wild)?\b/gi, 'a fantasy adventure game'],
    [/\bhyrule\b/gi, 'a fantasy kingdom'],
    [/\bpokemon\b/gi, 'a creature-collection game'],
    [/\bspider-man\b/gi, 'a spider-themed superhero'],
    [/\bsuperman\b/gi, 'a caped superhero'],
    [/\bbatman\b/gi, 'a masked vigilante'],
    [/\bthanos\b/gi, 'a cosmic villain'],
    [/\boptimus prime\b/gi, 'a transforming robot'],
    [/\btransformers\b/gi, 'transforming robots'],
    [/\bgodzilla\b/gi, 'a giant monster'],
    [/\blego\b/gi, 'toy-brick'],
    [/\bthe nun\b/gi, 'a gothic horror character'],
    [/\bconjuring\b/gi, 'gothic horror'],
    [/\bpixar\b/gi, '3D-animated'],
    [/\bdisney\b/gi, 'classic-animation'],
    [/\bmarvel\b/gi, 'superhero'],
    [/\bmcu\b/gi, 'superhero universe'],
    [/\bsouth park\b/gi, 'a crude animated comedy'],
    [/\bstranger things\b/gi, 'a retro supernatural series'],
    [/\bsailor moon\b/gi, 'a magical-girl anime'],
    [/\bdemon slayer\b/gi, 'a demon-hunting anime'],
    [/\bjujutsu kaisen\b/gi, 'a supernatural action anime'],
    [/\bpaw patrol\b/gi, 'a kids rescue-team cartoon'],
    [/\bmickey mouse\b/gi, 'a cartoon mouse'],
    [/\belsa\b/gi, 'an ice-magic queen'],
    [/\bmichael jackson\b/gi, 'a pop legend'],
    [/\bhitler\b/gi, 'a historical dictator'],
    [/\blam ching-ying\b/gi, 'a veteran actor'],
    [/\bsaitama\b/gi, 'a superhero'],
    [/\bgenos\b/gi, 'a cyborg hero'],
    [/\bgojo\b/gi, 'a supernatural teacher'],
    [/\bgyutaro\b/gi, 'a demon'],
    [/\bgoku\b/gi, 'a martial-arts hero'],
    [/\bvegeta\b/gi, 'a rival warrior']
];

const ZH_RULES = [
    [/哆啦A梦|哆啦a梦/g, '机器猫动漫'],
    [/七龙珠/g, '动漫动作系列'],
    [/宿傩/g, '恶魔'],
    [/黑胡子/g, '海盗反派'],
    [/特朗普/g, '政治人物'],
    [/超级赛亚人/g, '强化形态'],
    [/原神/g, '奇幻冒险游戏'],
    [/闪电侠/g, '超速英雄'],
    [/阿尼亚/g, '动漫小孩'],
    [/黑客帝国/g, '赛博朋克模拟'],
    [/阿克谢[·•]?库玛尔/g, '印度演员'],
    [/洛基/g, '诡计之神'],
    [/龙珠/g, '动漫动作系列'],
    [/火影忍者/g, '忍者动漫'],
    [/鸣人/g, '忍者主角'],
    [/海贼王/g, '海盗冒险'],
    [/路飞/g, '海盗船长'],
    [/哈利[·•]?波特/g, '魔法学校故事'],
    [/伏地魔/g, '黑巫师'],
    [/塞尔达(?:传说)?/g, '奇幻冒险游戏'],
    [/宝可梦|神奇宝贝/g, '精灵收集游戏'],
    [/蜘蛛侠/g, '蜘蛛主题超级英雄'],
    [/超人/g, '披风超级英雄'],
    [/蝙蝠侠/g, '蒙面义警'],
    [/灭霸/g, '宇宙反派'],
    [/擎天柱|变形金刚/g, '变形机器人'],
    [/哥斯拉/g, '巨型怪兽'],
    [/乐高/g, '积木'],
    [/《修女》|“修女”/g, '哥特恐怖角色'],
    [/招魂/g, '哥特恐怖'],
    [/皮克斯/g, '3D 动画'],
    [/迪士尼/g, '经典动画'],
    [/漫威/g, '超级英雄宇宙'],
    [/南方公园/g, '粗俗动画喜剧'],
    [/怪奇物语/g, '复古超自然剧集'],
    [/美少女战士/g, '魔法少女动漫'],
    [/鬼灭之刃/g, '猎鬼动漫'],
    [/咒术回战/g, '超自然动作动漫'],
    [/汪汪队/g, '儿童救援动画'],
    [/米老鼠/g, '卡通老鼠'],
    [/冰雪奇缘/g, '冰雪动画'],
    [/艾莎/g, '冰雪魔法女王'],
    [/迈克尔[·•]?杰克逊/g, '流行乐传奇'],
    [/希特勒/g, '历史独裁者'],
    [/林正英/g, '资深演员']
];

const FIELDS = ['title_en', 'title_zh', 'description_en', 'description_zh', 'content', 'chinese_content', 'usage', 'expected_output'];
const sanitize = (value) => {
    if (typeof value !== 'string' || !value) return value;
    let text = value;
    for (const [pattern, replacement] of EN_RULES) text = text.replace(pattern, replacement);
    for (const [pattern, replacement] of ZH_RULES) text = text.replace(pattern, replacement);
    return text;
};

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
const rows = (await pool.query(`SELECT id, ${FIELDS.join(', ')} FROM prompts ORDER BY id ASC`)).rows;
await pool.end();

const items = [];
for (const row of rows) {
    const changes = {};
    for (const field of FIELDS) {
        if (!row[field]) continue;
        const next = sanitize(row[field]);
        if (next !== row[field]) changes[field] = next;
    }
    if (!Object.keys(changes).length) continue;
    items.push({
        id: String(row.id),
        title: row.title_en || row.title_zh || '',
        fields: Object.keys(changes),
        before_title: row.title_en || '',
        after_title: changes.title_en || row.title_en || '',
        before_content: String(row.content || '').replace(/\s+/g, ' ').slice(0, 160),
        after_content: String(changes.content || row.content || '').replace(/\s+/g, ' ').slice(0, 160),
        row,
        changes
    });
}

const esc = (value) => `"${String(value ?? '').replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;
const lines = ['id,title,fields_changed,title_before,title_after,content_before,content_after'];
for (const item of items) {
    lines.push([item.id, item.title, item.fields.join('|'), item.before_title, item.after_title, item.before_content, item.after_content].map(esc).join(','));
}
fs.writeFileSync(REPORT, `${lines.join('\n')}\n`);
console.log(`affected prompts: ${items.length}`);
console.log('report:', REPORT);
items.slice(0, 12).forEach((item) => console.log(`  ${item.id} | ${item.title} -> ${item.after_title} | fields: ${item.fields.join(',')}`));

if (!APPLY) {
    console.log('dry run: nothing written. Re-run with --apply to update the database.');
    process.exit(0);
}

if (!items.length) {
    console.log('nothing to update');
    process.exit(0);
}

const backupPath = `/tmp/prompt-deidentify-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
fs.writeFileSync(backupPath, JSON.stringify(items.map((item) => item.row), null, 1));
console.log('backup:', backupPath);

const pool2 = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
const client = await pool2.connect();
let updated = 0;
try {
    await client.query('BEGIN');
    for (const item of items) {
        const fields = Object.keys(item.changes);
        const values = fields.map((field) => item.changes[field]);
        const sets = fields.map((field, index) => `${field} = $${index + 1}`);
        values.push(item.id);
        await client.query(`UPDATE prompts SET ${sets.join(', ')} WHERE id = $${fields.length + 1}`, values);
        updated++;
    }
    await client.query('COMMIT');
} catch (error) {
    await client.query('ROLLBACK');
    throw error;
} finally {
    client.release();
    await pool2.end();
}
console.log(`updated ${updated} prompts`);
console.log('deploy needed for prerendered pages.');
