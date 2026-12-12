/**
 * One-off: turns a saved copy of the website's About page into the JSON the app bundles.
 *
 *   npm run content:about -- <saved-about.html> [--images-dir DIR]
 *
 * The page is not in the API. It was saved once by hand (12 Dec 2026) and is never fetched
 * again: this script makes no network request. It writes apps/app/assets/about/about.json and
 * copies the images the page uses (cover, endorsement scans) from --images-dir (default: the
 * HTML file's folder) into apps/app/assets/about/, byte for byte.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { parseAboutPage } from '@tehqeqat/core';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { 'images-dir': { type: 'string' } },
});
const input = positionals[0];
if (!input) {
  console.error('usage: npm run content:about -- <saved-about.html> [--images-dir DIR]');
  process.exit(1);
}

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, '../../../apps/app/assets/about');
const htmlPath = resolve(input);
const imagesDir = resolve(values['images-dir'] ?? dirname(htmlPath));

const page = parseAboutPage(readFileSync(htmlPath, 'utf8'));
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'about.json'), `${JSON.stringify(page, null, 1)}\n`);

const files = [page.cover, ...page.endorsements.items.flatMap((e) => e.images)]
  .filter((i) => i !== null)
  .map((i) => i.file);
const missing: string[] = [];
for (const file of new Set(files)) {
  const from = join(imagesDir, file);
  if (existsSync(from)) copyFileSync(from, join(outDir, file));
  else if (!existsSync(join(outDir, file))) missing.push(file);
}

console.log(
  `about.json: ${page.muqaddima.sections.length} مقدمہ sections, ${page.endorsements.items.length} endorsements, ` +
    `${files.length} images${missing.length ? `; MISSING: ${missing.join(', ')}` : ''}`,
);
if (missing.length) process.exit(1);
