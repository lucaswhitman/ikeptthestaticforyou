// Generates the site's recorded voices and ambient sounds with ElevenLabs, once, into site/audio/.
// The key is read from your environment and never written anywhere:
//   ELEVENLABS_API_KEY=... node tools/voices.mjs           (skips clips that already exist)
//   ELEVENLABS_API_KEY=... node tools/voices.mjs --force   (regenerates everything)
// Edit the lists below and rerun to add more. Places fall back to the browser's own voice for any clip missing here.
import { writeFile, readFile, readdir, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const KEY = process.env.ELEVENLABS_API_KEY;
if (!KEY) { console.error('set ELEVENLABS_API_KEY first'); process.exit(1) }
const OUT = new URL('../site/audio/', import.meta.url), FORCE = process.argv.includes('--force');
const API = 'https://api.elevenlabs.io/v1';

// who speaks: first premade voice name found in your account wins
const CAST = {
  mother: ['Matilda', 'Grace', 'Dorothy', 'Sarah', 'Rachel'],
  announcer: ['Daniel', 'George', 'Brian', 'Adam'],
  driver: ['Brian', 'Bill', 'George', 'Adam'],
  passenger: ['Sarah', 'Lily', 'Alice', 'Rachel'],
  low: ['Callum', 'Clyde', 'Adam'],
  eye: ['River', 'Charlotte', 'Lily', 'Alice'],
};
// [file, who, text, stability] — lower stability = more emotional, less even
const LINES = [
  ['kitchen_voicemail', 'mother', 'Hi sweetheart. It\u2019s just me. ... I was thinking about you. Call me back when you can, okay? ... I love you.', .35],
  ['waiting_called', 'announcer', 'Now serving... number one. Please proceed to the window.', .8],
  ['drive_0', 'passenger', '(whispering) Are they asleep?', .4],
  ['drive_1', 'driver', '(quietly) Yeah. Finally.', .4],
  ['drive_2', 'passenger', '(softly) We\u2019ll be home soon.', .4],
  ['drive_3', 'driver', '(quietly) Do you remember when we used to drive all night?', .35],
  ['drive_4', 'passenger', '(whispering) Don\u2019t wake them.', .4],
  ['radio_notsupposed', 'low', 'You are not supposed to be here.', .3],
];
// the eye: every answer it can give, read straight out of site/places/oracle.js so the two never drift
{
  const src = await readFile(new URL('../site/places/oracle.js', import.meta.url), 'utf8');
  const A = eval(src.match(/const A = (\[.*?\]);/)[1]), PL = eval('(' + src.match(/const PL = (\{.*?\});/)[1] + ')');
  A.forEach((a, i) => a.includes('{p}')
    ? Object.entries(PL).forEach(([p, k]) => LINES.push([`oracle_${i}_${k}`, 'eye', a.replace('{p}', p), .3]))
    : LINES.push([`oracle_${i}`, 'eye', a, .3]));
}
// [file, prompt, seconds] — ambient beds, played on loop under each place's own synthesis
const SFX = [
  ['drive_rain', 'rain on a car roof at night, tires on wet highway, muffled interior, steady, seamless loop', 20],
  ['pool_room', 'empty indoor swimming pool at night, water lapping against tile, slow drips, fluorescent hum, echo, seamless loop', 20],
  ['kitchen_room', 'quiet kitchen in the evening, refrigerator hum, faint clock ticking, distant television in another room, seamless loop', 20],
  ['attic_wind', 'wind outside an old wooden attic at night, occasional creaks of beams, very quiet, seamless loop', 20],
  ['waiting_room', 'empty waiting room, fluorescent light buzz, air vent, distant muffled phone ringing once, seamless loop', 20],
];

const post = async (path, body) => {
  const r = await fetch(API + path, { method: 'POST', headers: { 'xi-api-key': KEY, 'content-type': 'application/json', accept: 'audio/mpeg' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${path}: ${r.status} ${(await r.text()).slice(0, 200)}`);
  return Buffer.from(await r.arrayBuffer());
};
await mkdir(OUT, { recursive: true });
const todo = name => FORCE || !existsSync(new URL(name + '.mp3', OUT));

const vr = await fetch(API + '/voices', { headers: { 'xi-api-key': KEY } });
if (!vr.ok) { console.error('could not list voices:', vr.status, (await vr.text()).slice(0, 200)); process.exit(1) }
const voices = (await vr.json()).voices || [];
const cast = Object.fromEntries(Object.entries(CAST).map(([role, names]) => {
  const v = names.map(n => voices.find(v => v.name.toLowerCase().startsWith(n.toLowerCase()))).find(Boolean) || voices[0];
  console.log(`${role.padEnd(10)} -> ${v?.name}`); return [role, v?.voice_id];
}));

let failed = 0;
for (const [file, who, text, stability] of LINES) {
  if (!todo(file)) { console.log('have', file); continue }
  try {
    await writeFile(new URL(file + '.mp3', OUT), await post(`/text-to-speech/${cast[who]}?output_format=mp3_44100_128`, { text, model_id: 'eleven_multilingual_v2', voice_settings: { stability, similarity_boost: .75, style: .3 } }));
    console.log('made', file);
  } catch (e) { failed++; console.error('FAILED', e.message) }
}
for (const [file, text, seconds] of SFX) {
  if (!todo(file)) { console.log('have', file); continue }
  try { await writeFile(new URL(file + '.mp3', OUT), await post('/sound-generation', { text, duration_seconds: seconds, prompt_influence: .5 })); console.log('made', file) }
  catch (e) { failed++; console.error('FAILED', e.message) }
}
const have = (await readdir(OUT)).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)).sort();
await writeFile(new URL('index.json', OUT), JSON.stringify(have));
console.log(`\n${have.length} clips listed in site/audio/index.json${failed ? `, ${failed} failed` : ''}`);
