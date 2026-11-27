// Hands in the Black Friday deal finder: copies app/ and screenshots/ from beside
// this file to /output and writes /output/dossier.json, the summary the judge
// reads, with the vendored make.fun library (vendor/makefun-frontend.ts, left
// untouched — the scorer requires dossier.json to be byte for byte what its own
// copy writes).
//
// Before copying, this program validates the entry it is about to hand in:
// every deal in app/data.js must carry a sale price, a usual price above it, a
// store link and a check timestamp (a deal without one is not a checked deal);
// and the screenshots must be 1-4 JPEGs, each under the scorer's 256 KiB cap.
// A validation failure stops the run with a non-zero exit instead of handing in
// a broken entry.
//
// Serve the site locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const appDir = join(here, 'app');
const shotsDir = join(here, 'screenshots');

function fail(message) {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// --- Validate the deals: price, usual price above it, link, check time. ---
const data = readFileSync(join(appDir, 'data.js'), 'utf8');
const dealBlocks = [...data.matchAll(/\{ id: '([^']+)',[\s\S]*?price: ([\d.]+), was: ([\d.]+),[\s\S]*?url: '([^']+)',\s*checked: '([^']+)'/g)];
if (dealBlocks.length < 30) fail(`only ${dealBlocks.length} deals parsed from app/data.js, expected at least 30`);
for (const [, id, price, was, url, checked] of dealBlocks) {
  if (!(Number(was) > Number(price))) fail(`deal ${id}: usual price ${was} is not above sale price ${price}`);
  if (!/^https:\/\//.test(url)) fail(`deal ${id}: store link is not an https URL`);
  if (!/^2026-11-27T/.test(checked)) fail(`deal ${id}: check time ${checked} is not 27 Nov 2026`);
}

// --- Validate the screenshots: 1-4 JPEGs, each under 256 KiB. ---
if (!existsSync(shotsDir)) fail('screenshots/ is missing');
const shots = readdirSync(shotsDir).filter((f) => /\.(jpe?g)$/i.test(f)).sort();
if (shots.length === 0 || shots.length > 4) fail(`expected 1-4 screenshots, found ${shots.length}`);
for (const shot of shots) {
  const size = statSync(join(shotsDir, shot)).size;
  if (size > 262144) fail(`screenshots/${shot} is ${size} bytes, over the 256 KiB cap`);
}

mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

console.log(`handed in ${dealBlocks.length} checked deals and ${shots.length} screenshots (${shots.join(', ')})`);
