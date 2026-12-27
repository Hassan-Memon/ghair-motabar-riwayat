/**
 * Exports the bundled snapshot as JSON for the v2 prototype, through the app's own parser.
 * Run from the repository root: node_modules/.bin/tsx docs/design/v2/build-data.ts
 * Output (data/, fonts/) is git-ignored. Stored text is not changed; honorific letters are kept
 * as private-use characters so the page can draw them in the website's symbol font.
 */
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

import { HONORIFICS, parseRichText, type Block } from '../../../packages/core/src/richtext';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../../..');
const out = join(here, 'data');
mkdirSync(out, { recursive: true });
mkdirSync(join(here, 'fonts'), { recursive: true });
for (const [from, to] of [
  ['apps/app/assets/fonts/MehrNastaliq.ttf', 'Mehr.ttf'],
  ['apps/app/assets/fonts/Bashar.ttf', 'Bashar.ttf'],
  ['docs/design/fonts/ARBO-DT-1-book.woff2', 'Arbo.woff2'],
]) copyFileSync(join(root, from!), join(here, 'fonts', to!));

const db = new DatabaseSync(join(root, 'apps/app/assets/db/hadith.db'), { readOnly: true });
const all = (sql: string) => db.prepare(sql).all() as Record<string, any>[];

/** `l` in the honorific font → U+E06C, drawn by the page. */
const mark = (html: string | null) =>
  (html ?? '').replace(
    /<span\b[^>]*class="[^"]*font-class-ARBO-DT[^"]*"[^>]*>\s*([a-zA-Z])\s*<\/span>/g,
    (m, c: string) => (HONORIFICS[c] ? ` ${String.fromCharCode(0xe000 + c.charCodeAt(0))} ` : m),
  );

/** A run is a string (plain Urdu) or [text, flags, footnote?]; flags: a Arabic, l Latin, b bold. */
const pack = (blocks: Block[]) =>
  blocks
    .filter((b) => b.runs.length)
    .map((b) =>
      b.runs.map((r) => {
        const f = (r.script === 'arabic' ? 'a' : r.script === 'latin' ? 'l' : '') + (r.bold ? 'b' : '');
        const note = /^#(_ftn\d+)$/.exec(r.href ?? '')?.[1];
        return note ? [r.text, f, note] : f ? [r.text, f] : r.text;
      }),
    );
const rich = (html: string | null) => parseRichText(mark(html));
const line = (html: string | null) =>
  rich(html).map((b) => b.runs.map((r) => r.text).join('')).join(' ').replace(/\s+/g, ' ').trim();

function notes(html: string | null) {
  const map: Record<string, unknown[]> = {};
  let id = '';
  for (const b of rich(html)) {
    const a = b.anchors.find((x) => /^_ftn\d+$/.test(x));
    if (a) id = a;
    if (id && b.runs.length) (map[id] ??= []).push(...pack([b]));
  }
  return map;
}
const sections = (list: { heading?: string; content?: string }[]) =>
  list.map((s) => [line(s.heading ?? ''), pack(rich(s.content ?? ''))]);

const books = all('SELECT * FROM books ORDER BY sort_order');
const chapters = all('SELECT * FROM chapters ORDER BY sort_order');
const hadith = all('SELECT * FROM hadith ORDER BY rowid');
const people = all('SELECT * FROM narrators ORDER BY hadith_count DESC, study_count DESC, rowid');
const hi = new Map(hadith.map((h, i) => [h.slug, i]));
const hid = new Map(hadith.map((h, i) => [h.id, i]));
const pi = new Map(people.map((p, i) => [p.slug, i]));
const links = all('SELECT * FROM hadith_narrators');
/** A narration names its book by name or alias, and its chapter by slug. */
const bookOf = (h: Record<string, any>) =>
  books.findIndex((b) => b.name === h.book || (JSON.parse(b.aliases_json) as string[]).includes(h.book));
const chapterOf = (h: Record<string, any>) => chapters.findIndex((c) => c.slug === h.chapter);
const check = (kind: string, list: Record<string, any>[], of: (h: Record<string, any>) => number) =>
  list.forEach((x, i) => {
    const got = hadith.filter((h) => of(h) === i).length;
    if (got !== x.count) throw new Error(`${kind} «${x.name}»: ${got} narrations, the snapshot says ${x.count}`);
  });
check('book', books, bookOf);
check('chapter', chapters, chapterOf);
const idx = (m: Map<any, number>, keys: any[]) => keys.map((k) => m.get(k)).filter((i) => i !== undefined);

writeFileSync(join(out, 'index.json'), JSON.stringify({
  books: books.map((b) => ({ name: b.name, vol: b.volume_no, count: b.count, pdf: b.pdf_url, year: b.published_at?.slice(0, 4) })),
  chapters: chapters.map((c) => ({ name: c.name, parent: c.parent, count: c.count, about: c.description })),
  hadith: hadith.map((h) => [line(h.title_html), h.ruling_category, bookOf(h),
    chapterOf(h), h.pdf_page_start, line(h.hukm_html)]),
  people: people.map((p) => ({ name: p.name, ar: p.arabic_name, died: p.death_note, cent: p.century, studies: p.study_count,
    h: idx(hid, links.filter((l) => l.narrator_slug === p.slug).map((l) => l.hadith_id)) })),
}));

const lines = (rows: unknown[]) => `[\n${rows.map((r) => JSON.stringify(r)).join(',\n')}\n]\n`;
books.forEach((b, n) => {
  const rows = hadith.flatMap((h, i) => bookOf(h) !== n ? [] : [{
    i, s: sections(JSON.parse(h.sections_json)), f: notes(h.references_html),
    p: idx(pi, JSON.parse(h.narrators_json).map((x: any) => x.slug)), r: idx(hi, JSON.parse(h.related_json)),
  }]);
  writeFileSync(join(out, `book-${n}.json`), lines(rows));
});
writeFileSync(join(out, 'studies.json'), lines(people.map((p) => {
  const s = p.study_json ? JSON.parse(p.study_json) : null;
  return s ? { s: sections(s.sections ?? []), f: notes(s.references_html), h: hi.get(s.hadith_slug) } : null;
})));
console.log(`${hadith.length} narrations, ${people.length} narrators, ${books.length} books`);
