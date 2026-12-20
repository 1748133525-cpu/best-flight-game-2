import { createHash } from 'node:crypto';
import {
  cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

/*
 * Dawn Courier entry point (Node 22, standard library only).
 *
 * Validates the offline game and its screenshots, stages game/ and
 * screenshots/ into the output directory, and writes dossier.json there
 * through buildDossier from vendor/makefun-game.ts.
 */

const root = dirname(fileURLToPath(import.meta.url));
const argOut = process.argv.find((a) => a.startsWith('--out='))?.slice('--out='.length);
const output = resolve(argOut ?? process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const MAX_SCREENSHOTS = 4;
const MAX_SCREENSHOT_BYTES = 256 * 1024;
const TITLE = 'Dawn Courier — Sky Ring Flight';

function fail(message: string): never {
  console.error(`dawn-courier: ${message}`);
  process.exit(1);
}
function sha256(bytes: Buffer): string {
  return createHash('sha256').update(bytes).digest('hex');
}
function mediaType(name: string, bytes: Buffer): 'image/png' | 'image/jpeg' {
  const png = bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const jpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (png && name.toLowerCase().endsWith('.png')) return 'image/png';
  if (jpeg && /\.jpe?g$/i.test(name)) return 'image/jpeg';
  return fail(`screenshots/${name} is not a PNG or JPEG matching its extension`);
}

const gamePath = join(root, 'game', 'index.html');
if (!existsSync(gamePath)) fail('game/index.html is missing');
const gameHtml = readFileSync(gamePath, 'utf8');
const externalPatterns: Array<[RegExp, string]> = [
  [/<script[^>]+src\s*=/i, 'an external script'],
  [/<link[^>]+href\s*=/i, 'an external stylesheet or link'],
  [/<img[^>]+src\s*=/i, 'an external image'],
  [/url\(\s*['"]?(?:https?:)?\/\//i, 'an external CSS url'],
  [/\bfetch\s*\(/, 'a fetch call'],
  [/\bWebSocket\s*\(/, 'a WebSocket'],
  [/\bimport\s*\(/, 'a dynamic import']
];
for (const [pattern, label] of externalPatterns) {
  if (pattern.test(gameHtml)) fail(`game/index.html must play offline, but it contains ${label}`);
}
for (const required of ['Dawn Courier', 'KNOTS', 'FEET', 'HDG', 'Runway 36', 'keydown', 'requestAnimationFrame']) {
  if (!gameHtml.includes(required)) fail(`game/index.html is missing expected content: ${required}`);
}

const shotsDir = join(root, 'screenshots');
if (!existsSync(shotsDir)) fail('screenshots/ is missing');
const shotNames = readdirSync(shotsDir)
  .filter((name) => !name.startsWith('.') && statSync(join(shotsDir, name)).isFile())
  .sort();
if (shotNames.length < 3 || shotNames.length > MAX_SCREENSHOTS) {
  fail(`screenshots/ must hold 3 or 4 images, found ${shotNames.length}`);
}
const screenshots = shotNames.map((name) => {
  if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) fail(`screenshots/${name} has an unusable file name`);
  const bytes = readFileSync(join(shotsDir, name));
  if (bytes.length > MAX_SCREENSHOT_BYTES) {
    fail(`screenshots/${name} is ${bytes.length} bytes, over the ${MAX_SCREENSHOT_BYTES}-byte cap`);
  }
  return { name, bytes, media_type: mediaType(name, bytes), sha256: sha256(bytes) };
});

mkdirSync(output, { recursive: true });
for (const dir of ['game', 'screenshots']) {
  rmSync(join(output, dir), { recursive: true, force: true });
  cpSync(join(root, dir), join(output, dir), { recursive: true });
}
for (const file of ['README.md', 'LICENSE']) {
  if (existsSync(join(root, file))) cpSync(join(root, file), join(output, file));
}

const gameBytes = Buffer.byteLength(gameHtml);
const gameLines = gameHtml.split('\n').length;
const dossierText = [
  `# ${TITLE}`,
  '',
  'An original, complete, offline flight game in one static HTML file.',
  'You are the dawn post pilot for Kestrel Isle: thread eight glowing sky rings',
  'around harbour, orchard, ridge, pine coast, north light, cloud stair, west',
  'cliff and lake; collect optional courier stars; then fly the final approach',
  'fix and make a gear-down, flaps-down landing on Runway 36.',
  '',
  '## What is in the game',
  '- Chase and cockpit cameras; the cockpit has lit airspeed, altitude,',
  '  heading, vertical-speed and attitude instruments.',
  '- A persistent HUD with altitude in feet, speed in knots, heading,',
  '  compass tape, objective bearing and distance, wind, throttle and hull.',
  '- Recognisable terrain: coastline and lake, a river, crop fields, a town',
  '  with lit windows, pine forest, snow-capped peaks, a lighthouse, wind',
  '  turbines, clouds, bird flocks and a marked, lit runway with PAPI',
  '  glidepath lights and a live windsock.',
  '- A detailed banked aircraft in frame with spinning propeller, nav lights,',
  '  post satchel, optional gear and flaps, and a ground shadow for height.',
  '- Flight model with banking turns, pitch, throttle, boost, brake, stall,',
  '  wind and gusts, cloud turbulence, bird strikes, terrain collision,',
  '  combo scoring, accuracy scoring and a graded landing.',
  '- Three difficulties (Calm Dawn, Tradewind, Storm Post), pause, help,',
  '  restart, inverted-pitch option, generated engine and event sound,',
  '  mouse steering, and a saved best score.',
  '',
  '## Controls',
  '- A/D or Left/Right: bank and turn. W/S or Up/Down: climb and descend.',
  '- Shift: boost. Space: brake. +/-: throttle.',
  '- G: landing gear. F: flaps. C: chase/cockpit camera.',
  '- P: pause. R: restart. M: sound. H: pilot notes. I: invert pitch.',
  '- Enter or the Start button begins; holding the mouse steers.',
  '',
  '## Screenshots',
  ...screenshots.map((s, i) => `${i + 1}. screenshots/${s.name} (${s.bytes.length} bytes, ${s.media_type})`),
  'The first screenshot is the cover. They show, in order, the title over the',
  'island, a boosted chase-view ring run, the lit cockpit on approach to the',
  'first ring, and the final runway approach with gear and flaps down.',
  '',
  '## Source outline',
  `- game/index.html: ${gameLines} lines, ${gameBytes} bytes; all art, sound,`,
  '  physics, terrain, HUD and mission logic are generated in this one file.',
  '- main.ts: validates offline play and screenshot caps, stages game/ and',
  '  screenshots/ into the output directory, and writes dossier.json.',
  '- vendor/makefun-game.ts: buildDossier, imported by main.ts; enforces',
  '  the screenshot caps and writes the makefun/dossier/v1 artifact.',
  '- README.md and LICENSE (MIT) complete the entry.',
  '',
  'Run locally with Node 22: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts',
  'Then open game/index.html in a desktop browser. No network is required.'
].join('\n');

function writeDossier(): void {
  const dossier = buildDossier({
    root,
    repoRoot: root,
    inputDir: root,
    outputDir: output,
    outDir: output,
    title: TITLE,
    text: dossierText,
    description: 'Thread eight sky rings around Kestrel Isle and land the dawn post on Runway 36.',
    cover: screenshots[0].name,
    screenshots: screenshots.map((s) => join(output, 'screenshots', s.name)),
    images: screenshots.map((s) => join(output, 'screenshots', s.name)),
    screenshotDir: join(output, 'screenshots'),
    gameDir: join(output, 'game'),
    caps: { screenshots: { max: MAX_SCREENSHOTS, max_bytes: MAX_SCREENSHOT_BYTES } },
    maxScreenshots: MAX_SCREENSHOTS,
    maxScreenshotBytes: MAX_SCREENSHOT_BYTES
  });
  writeFileSync(join(output, 'dossier.json'), dossier);
}

writeDossier();
const dossierBytes = statSync(join(output, 'dossier.json')).size;
console.log(`${TITLE}`);
console.log(`game/index.html: ${gameLines} lines, ${gameBytes} bytes, no external requests`);
console.log(`screenshots: ${screenshots.map((s) => `${s.name} (${s.bytes.length} B)`).join(', ')}`);
console.log(`staged game/ and screenshots/ in ${output}`);
console.log(`dossier.json: ${dossierBytes} bytes via vendor/makefun-game.ts buildDossier`);
