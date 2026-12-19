// Generates the site's recorded voices and ambient sounds with ElevenLabs, once, into site/audio/.
// The key is read from your environment and never written anywhere:
//   ELEVENLABS_API_KEY=... node tools/voices.mjs           (skips clips that already exist)
//   ELEVENLABS_API_KEY=... node tools/voices.mjs --force   (regenerates everything)
//   ELEVENLABS_API_KEY=... node tools/voices.mjs --redo drive_0,drive_1   (regenerates just those; * works too)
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
  driver: ['Chris', 'Eric', 'Will', 'Brian'],
  passenger: ['Jessica', 'Sarah', 'Lily'],
  low: ['Callum', 'Clyde', 'Adam'],
  eye: ['River', 'Charlotte', 'Lily', 'Alice'],
  caller: ['Lily', 'Charlotte', 'River', 'Alice'],
  busy: ['Laura', 'Sarah', 'Jessica', 'Matilda'],
};
// [file, who, text, stability] — lower stability = more emotional, less even
const LINES = [
  ['kitchen_voicemail', 'mother', 'Hi sweetheart. It\u2019s just me. ... I was thinking about you. Call me back when you can, okay? ... I love you.', .35],
  ['waiting_called', 'announcer', 'Now serving... number one. Please proceed to the window.', .8],
  // [bracketed] directions are acted, not read, by the v3 model (used for any line that has them)
  ['drive_0', 'passenger', '[whispers] Are they asleep?', 0],
  ['drive_1', 'driver', '[whispers] [sighs] Yeah. Finally.', 0],
  ['drive_2', 'passenger', '[whispers] We\u2019ll be home soon.', 0],
  ['drive_3', 'driver', '[whispers] Do you remember... when we used to drive all night?', 0],
  ['drive_4', 'passenger', '[whispers] Shh. Don\u2019t wake them.', 0],
  ['radio_notsupposed', 'low', 'You are not supposed to be here.', .3],
  ['fort_dinner', 'mother', '[calling from another room] Dinner! ... [softer] Come eat, sweetheart, it\u2019s getting cold.', .5],
  ['platform_pass', 'announcer', 'The next train does not stop at this station. Please stand well back from the platform edge.', .7],
  ['payphone_0', 'caller', '[whispers] Oh. You picked up.', 0],
  ['payphone_1', 'caller', '[whispers] I didn\u2019t think anyone still answered these.', 0],
  ['payphone_2', 'caller', '[quietly] I\u2019ve been calling this number every night. [pause] You\u2019re the first one who answered.', 0],
  ['payphone_3', 'caller', '[whispers] I\u2019m on the other side of the field. [pause] Can you see my light?', 0],
  ['payphone_4', 'caller', '[whispers] Don\u2019t hang up yet. Just... stay on the line a while.', 0],
  ['payphone_5', 'caller', '[softly] It\u2019s raining here too. [pause] I can hear it on your end.', 0],
  ['payphone_6', 'caller', '[softly, concerned] Are you warm enough? It\u2019s late to be standing by a road.', 0],
  ['payphone_7', 'caller', '[whispers] Will you tell someone something for me? [pause] Tell them it wasn\u2019t their fault.', 0],
  ['payphone_8', 'caller', '[whispers] Tell them I kept the static. [pause] They\u2019ll know what it means.', 0],
  ['payphone_9', 'caller', '[softly] When the next car goes by, close your eyes. [pause] That\u2019s when I\u2019m closest.', 0],
  ['payphone_10', 'caller', '[whispers] You don\u2019t need a number. Just spell the place you want to go.', 0],
  ['payphone_11', 'caller', '[breathing] [whispers] ...sorry. I just wanted to hear someone there.', 0],
  ['payphone_12', 'caller', '[whispers] I have to go. [pause] Someone else is waiting for this phone.', 0],
  // the rain check: their voicemail greeting, recorded on the move, warm and in a hurry (raincheck.js VM)
  ['raincheck_vm_0', 'busy', '[hurried, warm] Hey, it\u2019s me, can\u2019t talk right now, leave a\u2014', .5],
  ['raincheck_vm_1', 'busy', '[a little breathless, apologetic] Hi! Sorry, I\u2019m slammed this week. Leave me a message and I\u2019ll call you back, promise.', .5],
  ['raincheck_vm_2', 'busy', '[cheerful, distracted, traffic behind] Hey, you\u2019ve reached me. I\u2019m probably running around somewhere. Leave a message?', .5],
  ['raincheck_vm_3', 'busy', '[warm, quick] Hey, it\u2019s me. I\u2019ll call you back. [laughs softly] I always call you back.', .5],
  ['payphone_13', 'caller', '[softly] Go home a different way tonight.', 0],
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
  ['laundromat_room', 'laundromat at midday, rows of washing machines and dryers tumbling, muffled thumps, water sloshing, fluorescent hum, distant street through glass, seamless loop', 20],
  ['platform_room', 'open-air train station platform, distant city, light wind, faint electrical hum of overhead wires, occasional distant announcement echo, seamless loop', 20],
  ['stairwell_room', 'concrete stairwell, deep reverb, distant footsteps far below, a fire door closing many floors away, low wind in the shaft, seamless loop', 20],
  ['hotel_room', 'long hotel corridor at night, muffled television through a wall, air handling hum, distant elevator ding, seamless loop', 20],
  ['foodcourt_room', 'empty shopping mall at night after closing, distant escalator motor, fountain trickling, faint HVAC, huge reverberant space, seamless loop', 20],
  ['fort_room', 'inside a blanket fort, house sounds muffled through fabric, distant television voices, quiet room tone, seamless loop', 20],
  ['aurora_room', 'vast frozen lake at night, faint wind over snow, distant ice booming and singing, very quiet, seamless loop', 20],
  ['jisei_room', 'quiet traditional Japanese room, wind moving through pine trees outside a paper screen, very soft, distant birds, seamless loop', 20],
  ['aquarium_room', 'closed public aquarium at night, deep water filter and pump drone, faint mains hum, occasional bubbles, large empty room, seamless loop', 20],
  ['lighthouse_room', 'night wind on a rocky headland, surf breaking on rocks below, slow mechanical turning hum of a lighthouse lamp, seamless loop', 20],
  ['dollhouse_room', 'dark nursery at night, slow mantel clock ticking, faint old house creaks, very quiet room tone, seamless loop', 20],
  ['cinema_room', 'empty old movie theatre, film projector whirr and shutter clatter from a booth behind, optical soundtrack hiss, large hall, seamless loop', 20],
  ['showroom_room', 'night rain on a shop window, faint electrical hum and CRT television whine, muffled street outside, very low, seamless loop', 20],
  ['elevator_room', 'inside an old cable elevator, low motor room hum, faint cable creak, distant building tone, seamless loop', 20],
  ['starlings_room', 'dusk over a reedbed, vast distant rush of thousands of starling wings, soft bird calls, wind in reeds, seamless loop', 20],
  ['wheat_room', 'wheat field at golden hour, warm wind moving through tall grain, distant insects, a far-off bird, seamless loop', 20],
  ['ballroom_room', 'vast empty ballroom at night, high ceiling reverb, faint creak of parquet, drapes stirring in a draft, the tiny tinkle of a crystal chandelier, very quiet, seamless loop', 20],
  ['raincheck_room', 'small cafe at night in the rain, rain streaming on a big window, sparse quiet murmur, a cup set on a saucer now and then, an espresso machine sighing far off, very sparse, seamless loop', 20],
  ['payphone_room', 'roadside at night by a highway, light drizzle on asphalt, buzzing sodium streetlight, crickets in a dark field, distant traffic swells, seamless loop', 20],
];

const post = async (path, body) => {
  const r = await fetch(API + path, { method: 'POST', headers: { 'xi-api-key': KEY, 'content-type': 'application/json', accept: 'audio/mpeg' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${path}: ${r.status} ${(await r.text()).slice(0, 200)}`);
  return Buffer.from(await r.arrayBuffer());
};
await mkdir(OUT, { recursive: true });
// --redo drive_0,drive_1   or   --redo=drive_*   (names, comma-separated; * matches anything)
const ri = process.argv.findIndex(a => a.startsWith('--redo')), rv = ri < 0 ? '' : process.argv[ri].includes('=') ? process.argv[ri].split('=')[1] : process.argv[ri + 1] || '';
const REDO = rv.split(',').filter(Boolean).map(p => new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$'));
const redo = name => REDO.some(r => r.test(name));
const todo = name => FORCE || redo(name) || !existsSync(new URL(name + '.mp3', OUT));
if (ri >= 0) { const hit = [...LINES.map(l => l[0]), ...SFX.map(l => l[0])].filter(redo); console.log('redoing:', hit.join(' ') || `nothing matches "${rv}"`); if (!hit.length) process.exit(1) }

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
    await writeFile(new URL(file + '.mp3', OUT), await post(`/text-to-speech/${cast[who]}?output_format=mp3_44100_128`, text.includes('[') ? { text, model_id: 'eleven_v3', voice_settings: { stability: [0, .5, 1].reduce((a, b) => Math.abs(b - stability) < Math.abs(a - stability) ? b : a) } } : { text, model_id: 'eleven_multilingual_v2', voice_settings: { stability, similarity_boost: .75, style: .3 } }));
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
