#!/usr/bin/env node
/**
 * Polish awkward de-identified titles: fix capitalization and known replacement grammar.
 *   node scripts/polish-prompt-titles.mjs           # dry run
 *   node scripts/polish-prompt-titles.mjs --apply
 */
import fs from 'fs';
import path from 'path';
import pg from 'pg';
import dotenv from 'dotenv';

const ROOT = '/Users/lxx/coding/PromptMaster';
dotenv.config({ path: path.join(ROOT, '.env') });
const APPLY = process.argv.includes('--apply');

const MAP = {
    'an anime action series show for kids in the style of a kids rescue-team cartoon': 'Animated action-rescue series for kids',
    'a supernatural action anime Fight Club': 'A supernatural action anime fight club',
    'a pirate captain Coding on a pirate ship': 'A pirate captain coding on a pirate ship',
    'a wizarding-school hero vs a dark wizard Fight Scene': 'A wizarding-school hero vs a dark wizard fight scene',
    'a ninja hero coding intensely and throwing a laptop': 'A ninja hero coding intensely and throwing a laptop',
    'two anime-inspired heroes Fight on the Sunny': 'Two anime-inspired fighters on a sunlit pirate deck',
    'two rival action heroes Fighting a Robot': 'Two rival action heroes fighting a robot',
    'two rival action heroes Fight Scene': 'Two rival action heroes fight scene',
    'two rival action heroes Fight Scene Prompt': 'Two rival action heroes fight scene prompt',
    'an anime action series Moro Arc Anime': 'An anime action series: cosmic sorcerer arc',
    'a wizarding-school story Final Battle Scene': 'A wizarding-school final battle scene',
    'Sun Wukong vs. a martial-arts hero: Cross-Style Dimensional Battle': 'Sun Wukong vs a martial-arts hero: cross-style dimensional battle',
    'a pirate adventure Inspired Video Prompt: Loki Saves Hostages': 'A pirate adventure video prompt: a trickster saves hostages',
    'a cosmic villain Apologizes to a spider-themed superhero Prompt': 'A cosmic villain apologizes to a spider-themed superhero',
    'a ninja hero and a pirate captain Fighting Scene Prompt': 'A ninja hero and a pirate captain fighting scene',
    'a rival warrior a powered-up form 100 vs Base a martial-arts hero Prompt': 'A powered-up rival warrior vs a martial-arts hero',
    'Live Action an anime action series Battle Prompt': 'Live-action anime battle prompt',
    'a political figure vs a pop legend AI Dance Battle': 'A fictional tycoon vs a pop legend AI dance battle',
    'a pop legend vs a historical dictator Face-off': 'A pop legend vs a historical dictator face-off',
    'a magical-girl anime Dialogue Scene': 'A magical-girl anime dialogue scene',
    'a demon-hunting anime Live-Action Blockbuster Video Prompt': 'A demon-hunting anime live-action blockbuster video prompt',
    'a spider-themed superhero vs. Octopus Man Fight Scene Prompt': 'A spider-themed superhero vs a tentacled villain fight scene',
    'a robot-cat anime and a spider-themed superhero Fighting': 'A robot-cat anime and a spider-themed superhero fighting',
    'a retro supernatural series Party Unleashing Superpowers': 'A retro supernatural series party unleashing superpowers',
    'a pirate captain in Netflix Style Fighting Imu and a pirate villain': 'A pirate captain in a streaming-series style fighting a shadow ruler and a pirate villain',
    'a fantasy adventure game - a fantasy kingdom Dawn Cinematic Prompt': 'A fantasy adventure game kingdom at dawn',
    'a fantasy adventure game - Temple Awakening Cinematic Prompt': 'A fantasy adventure game temple awakening',
    'a spider-themed superhero Pregnancy in superhero universe': 'A spider-themed superhero pregnancy in a superhero universe',
    'a crude animated comedy Gang Pizza Party Prompt': 'A crude animated comedy gang pizza party',
    'a pirate adventure vs a caped superhero Crossover Battle': 'A pirate adventure vs a caped superhero crossover battle',
    'a sci-fi western anime Action Sequence Prompt in superhero universe/superhero Style': 'Sci-fi western action sequence in a superhero style',
    'a supernatural teacher vs Sukuna Cinematic Battle Prompt': 'A supernatural teacher vs a demon cinematic battle',
    'a giant monster-Sized Orange Cat in Chongqing': 'A giant-monster-sized orange cat in Chongqing',
    'a giant monster Attacking Jakarta Prompt': 'A giant monster attacking Jakarta',
    'a martial-arts hero Punching a Buy Button and Going a powered-up form': 'A martial-arts hero punching a buy button and powering up',
    'Live Action DBZ Battle Prompt': 'Live-action anime battle prompt',
    'Anime Scene of an original traveler': 'Anime scene of an original traveler',
    'Anime Scene of Lumine from Genshin Impact': 'Anime scene of an original traveler',
    'Arcane Style Monster Chase': 'Stylized animation monster chase',
    "The Flash Director's Prompt": "A super-speed hero director's prompt",
    'Anya Forger Close-up Monologue': 'Anime child close-up monologue',
    'Akshay Kumar as Neo in The Matrix': 'An Indian actor in a cyberpunk simulation',
    'The Office Episode Prompt: Mogging, Jestermaxxing, and Foids': 'Workplace mockumentary episode prompt: office slang and awkward tension',
    'a fictional tech billionaire as The Amazing Bulk on a fictional podcast': 'A fictional tech billionaire as a comic-book monster hero on a fictional podcast',
    'Sun Wukong vs. Son a martial-arts hero: Cross-Style Dimensional Battle': 'Sun Wukong vs a martial-arts hero: cross-style dimensional battle',
    'a supernatural teacher vs. Sukuna Animation with Seedance 2': 'A supernatural teacher vs. a demon animation with Seedance 2',
    'a supernatural teacher vs Sukuna Cinematic Battle Prompt': 'A supernatural teacher vs a demon cinematic battle',
    'a supernatural teacher vs Sukuna Animation with Seedance 2': 'A supernatural teacher vs a demon animation with Seedance 2',
    'stylized animation style Monster Chase': 'Stylized animation monster chase',
    "a super-speed hero Director's Prompt": "A super-speed hero director's prompt",
    'a pirate adventure Inspired Video Prompt: a trickster Saves Hostages': 'A pirate adventure video prompt: a trickster saves hostages',
    'Anime Scene of an original traveler from a fantasy adventure game': 'Anime scene of an original traveler in a fantasy world',
    'a workplace mockumentary episode Prompt: Mogging, Jestermaxxing, and Foids': 'Workplace mockumentary episode prompt: office slang and awkward tension',
    'an anime child character Close-up Monologue': 'Anime child close-up monologue',
    'a fictional tech billionaire as a comic-book monster hero on a fictional podcast': 'A fictional tech billionaire as a comic-book monster hero on a podcast',
    'an Indian actor as Neo in a cyberpunk simulation': 'An Indian actor as a hacker in a cyberpunk simulation',
    'Cinematic Baby Dragon and Potter in Volcanic Cave': 'Cinematic baby dragon and a young wizard in a volcanic cave',
};

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
const rows = (await pool.query('SELECT id, title_en FROM prompts ORDER BY id ASC')).rows;
const changes = [];
for (const row of rows) {
    let title = String(row.title_en || '').trim();
    if (MAP[title]) title = MAP[title];
    else if (title && /^[a-z]/.test(title)) title = title.charAt(0).toUpperCase() + title.slice(1);
    title = title.replace(/\s+/g, ' ').trim();
    if (title && title !== row.title_en) changes.push({ id: String(row.id), before: row.title_en, after: title });
}
console.log(`title changes: ${changes.length}`);
changes.slice(0, 20).forEach((c) => console.log(`  ${c.id} | ${c.before} -> ${c.after}`));

if (!APPLY) {
    console.log('dry run: nothing written. Re-run with --apply.');
    await pool.end();
    process.exit(0);
}
if (changes.length) {
    const backup = `/tmp/prompt-title-polish-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    fs.writeFileSync(backup, JSON.stringify(changes, null, 1));
    console.log('backup:', backup);
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        for (const change of changes) {
            await client.query('UPDATE prompts SET title_en = $1 WHERE id = $2', [change.after, change.id]);
        }
        await client.query('COMMIT');
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}
await pool.end();
console.log(`updated ${changes.length} titles`);
