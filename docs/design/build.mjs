import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, 'src');
const screensDir = join(src, 'screens');
mkdirSync(screensDir, { recursive: true });

const read = (name) => readFileSync(join(src, name), 'utf8');
const board = read('board.html');
const icons = read('icons.html');
const screens = readdirSync(screensDir)
  .filter((f) => f.endsWith('.html'))
  .sort()
  .map((f) => readFileSync(join(screensDir, f), 'utf8'))
  .join('\n');

const html = board
  .replace('<!-- ICONS -->', icons)
  .replace('<!-- SCREENS -->', screens)
  .replace('<!-- SCRIPT -->', '<script src="./board.js"></script>');

writeFileSync(join(here, 'preview.html'), html, 'utf8');
console.log(`preview.html built: ${html.length.toLocaleString()} chars, ${readdirSync(screensDir).filter((f) => f.endsWith('.html')).length} screens`);
