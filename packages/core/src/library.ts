import type { DbAdapter } from './db';
import { RULING_FILTERS } from './content-rules';
import { BOOK_JOIN, BOOK_MATCH, bookParams, rulingCategorySql, type Chapter } from './repo';
import { richTextToPlain } from './richtext';
import { META_KEYS } from './schema';

/** Reads for the browse screens that repo.ts does not cover. */

export interface DisplayListItem {
  slug: string;
  /** Title with honorifics written out, for list rows. */
  title: string;
  book: string;
  chapter: string | null;
  /** The ruling as plain text, as the website gives it; null when there is none. */
  hukm: string | null;
  /** fabricated | very-weak | no-chain | other | ...; null on older snapshots. */
  ruling: string | null;
  /** The page it starts on in the book's PDF; null when not given or on older snapshots. */
  page: number | null;
}

interface DisplayRow {
  slug: string;
  title_html: string;
  book: string;
  chapter: string | null;
  hukm_html: string | null;
  ruling: string | null;
  page: number | null;
}

// The ruling category and the PDF pages came to the snapshot together (11 Dec 2026).
const displayCols = async (db: DbAdapter) => {
  const ruling = await rulingCategorySql(db);
  return `h.slug, h.title_html, h.book, h.chapter, h.hukm_html, ${ruling} AS ruling,
    ${ruling === 'NULL' ? 'NULL' : 'h.pdf_page_start'} AS page`;
};

/** Narrations by slug, in the order given; slugs not in this snapshot are left out. */
export async function listHadithBySlugs(db: DbAdapter, slugs: readonly string[]): Promise<DisplayListItem[]> {
  if (slugs.length === 0) return [];
  const out: DisplayListItem[] = [];
  const cols = await displayCols(db);
  // SQLite's default variable limit is 999 on older builds; stay well under it.
  for (let i = 0; i < slugs.length; i += 400) {
    const chunk = slugs.slice(i, i + 400);
    const rows = await db.all<DisplayRow>(
      `SELECT ${cols} FROM hadith h WHERE h.slug IN (${chunk.map(() => '?').join(',')})`,
      chunk,
    );
    out.push(...rows.map(toDisplay));
  }
  const order = new Map(slugs.map((s, i) => [s, i]));
  return out.sort((a, b) => order.get(a.slug)! - order.get(b.slug)!);
}

function toDisplay(r: DisplayRow): DisplayListItem {
  return { slug: r.slug, title: richTextToPlain(r.title_html), book: r.book, chapter: r.chapter, // From the HTML: `hukm_text` keeps the letters that stand for honorific symbols.
    hukm: richTextToPlain(r.hukm_html).trim() || null, ruling: r.ruling, page: r.page };
}

export interface DisplayListOptions {
  book?: string;
  chapter?: string;
  narrator?: string;
  /** A ruling category, as in RULING_CATEGORIES. */
  ruling?: string;
}

/** Every narration matching the filter, in the website's order, ready for a virtualised list. */
export async function listHadithForDisplay(db: DbAdapter, opts: DisplayListOptions = {}): Promise<DisplayListItem[]> {
  const where: string[] = [];
  const params: string[] = [];
  if (opts.book) {
    where.push(BOOK_MATCH);
    params.push(...bookParams(opts.book));
  }
  if (opts.chapter) {
    where.push('h.chapter = ?');
    params.push(opts.chapter);
  }
  if (opts.narrator) {
    where.push('h.id IN (SELECT hadith_id FROM hadith_narrators WHERE narrator_slug = ?)');
    params.push(opts.narrator);
  }
  const ruling = await rulingCategorySql(db);
  if (opts.ruling) {
    where.push(`${ruling} = ?`);
    params.push(opts.ruling);
  }
  const rows = await db.all<DisplayRow>(
    `SELECT ${await displayCols(db)} FROM hadith h
     ${BOOK_JOIN}
     ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
     ORDER BY COALESCE(b.sort_order, 9999), h.rowid`,
    params,
  );
  return rows.map(toDisplay);
}

/**
 * The narrations before and after this one in the same book, in the website's list order
 * (the order narrations are stored in). Null at either end of the book.
 */
export async function getNeighbours(
  db: DbAdapter,
  slug: string,
): Promise<{ prev: DisplayListItem | null; next: DisplayListItem | null }> {
  const here = await db.get<{ rowid: number; book: string }>('SELECT rowid, book FROM hadith WHERE slug = ?', [slug]);
  if (!here) return { prev: null, next: null };
  const [prev, next] = await Promise.all([
    db.get<{ slug: string }>(`SELECT h.slug FROM hadith h WHERE ${BOOK_MATCH} AND h.rowid < ? ORDER BY h.rowid DESC LIMIT 1`, [...bookParams(here.book), here.rowid]),
    db.get<{ slug: string }>(`SELECT h.slug FROM hadith h WHERE ${BOOK_MATCH} AND h.rowid > ? ORDER BY h.rowid LIMIT 1`, [...bookParams(here.book), here.rowid]),
  ]);
  const rows = await listHadithBySlugs(db, [prev?.slug, next?.slug].filter((s): s is string => !!s));
  const bySlug = new Map(rows.map((r) => [r.slug, r]));
  return { prev: (prev && bySlug.get(prev.slug)) || null, next: (next && bySlug.get(next.slug)) || null };
}

/**
 * «آج کی روایت»: one narration for a calendar day, the same all day on every device with this
 * snapshot, no network. Only narrations with one of the four labelled rulings and a title short
 * enough for the home's card. `day` counts whole days (`dayNumber`). Null on older snapshots.
 */
export async function narrationOfDay(db: DbAdapter, day: number): Promise<DisplayListItem | null> {
  const ruling = await rulingCategorySql(db);
  if (ruling === 'NULL') return null;
  const rows = await db.all<{ slug: string }>(
    `SELECT h.slug FROM hadith h
     WHERE ${ruling} IN (${RULING_FILTERS.map(() => '?').join(',')}) AND length(h.title_text) BETWEEN 30 AND 100
     ORDER BY h.rowid`,
    [...RULING_FILTERS],
  );
  if (rows.length === 0) return null;
  // 37 is prime: consecutive days land in different books, and no narration repeats until all have come.
  const [item] = await listHadithBySlugs(db, [rows[(((day * 37) % rows.length) + rows.length) % rows.length]!.slug]);
  return item ?? null;
}

/** Whole days since 1970 in the reader's own time zone. */
export function dayNumber(d: Date): number {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
}

const sourcesTableCache = new WeakMap<DbAdapter, Promise<boolean>>();

/** Snapshots built before 12 Dec 2026 have no sources. Checked once per connection. */
function hasSources(db: DbAdapter): Promise<boolean> {
  let has = sourcesTableCache.get(db);
  if (!has) {
    has = db
      .all<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('sources', 'hadith_sources')")
      .then((rows) => rows.length === 2);
    sourcesTableCache.set(db, has);
  }
  return has;
}

export interface Source {
  /** The book's name as the website gives it. */
  name: string;
  /** How many narrations cite it, as the website counts them. */
  count: number;
}

/** The books cited in the footnotes («مصادر»), in the website's order; empty on older snapshots. */
export async function listSources(db: DbAdapter): Promise<Source[]> {
  if (!(await hasSources(db))) return [];
  return db.all<Source>('SELECT name, count FROM sources ORDER BY sort_order');
}

export async function getSource(db: DbAdapter, name: string): Promise<Source | null> {
  if (!(await hasSources(db))) return null;
  return (await db.get<Source>('SELECT name, count FROM sources WHERE name = ?', [name])) ?? null;
}

/** The narrations whose footnotes cite this source, in the website's order. */
export async function listHadithBySource(db: DbAdapter, name: string): Promise<DisplayListItem[]> {
  if (!(await hasSources(db))) return [];
  const rows = await db.all<DisplayRow>(
    `SELECT ${await displayCols(db)} FROM hadith_sources s JOIN hadith h ON h.id = s.hadith_id
     WHERE s.source = ? ORDER BY s.position`,
    [name],
  );
  return rows.map(toDisplay);
}

/** Orders of the narrators list, as on the website: by name, by year of death, most mentioned. */
export const NARRATOR_SORTS = ['name', 'death', 'mentions'] as const;
export type NarratorSort = (typeof NARRATOR_SORTS)[number];

type SortableNarrator = { death_year: number | null; hadith_count: number };

/**
 * Sorts narrators already in name order. `death`: earliest first, those without a year last.
 * `mentions`: in the most narrations first. Ties keep name order.
 */
export function sortNarrators<T extends SortableNarrator>(items: readonly T[], sort: NarratorSort): T[] {
  const out = [...items];
  if (sort === 'death') out.sort((a, b) => nullsLast(a.death_year, b.death_year));
  else if (sort === 'mentions') out.sort((a, b) => b.hadith_count - a.hadith_count);
  return out;
}

/** How many narrators died in each Hijri century, earliest first; those without one (null) last. */
export function countByCentury(items: readonly { century: number | null }[]): { century: number | null; count: number }[] {
  const counts = new Map<number | null, number>();
  for (const n of items) counts.set(n.century, (counts.get(n.century) ?? 0) + 1);
  return [...counts]
    .map(([century, count]) => ({ century, count }))
    .sort((a, b) => nullsLast(a.century, b.century));
}

function nullsLast(a: number | null, b: number | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return a - b;
}

/** How many narrations have each ruling category; empty on snapshots without categories. */
export async function countByRuling(db: DbAdapter): Promise<Record<string, number>> {
  const ruling = await rulingCategorySql(db);
  if (ruling === 'NULL') return {};
  const rows = await db.all<{ ruling: string; n: number }>(
    `SELECT ${ruling} AS ruling, COUNT(*) AS n FROM hadith h WHERE ${ruling} IS NOT NULL GROUP BY ${ruling}`,
  );
  return Object.fromEntries(rows.map((r) => [r.ruling, r.n]));
}

export async function getChapterBySlug(
  db: DbAdapter,
  slug: string,
): Promise<{ slug: string; name: string; parent: string | null; description: string | null; count: number } | null> {
  return (
    (await db.get<{ slug: string; name: string; parent: string | null; description: string | null; count: number }>(
      'SELECT slug, name, parent, description, count FROM chapters WHERE slug = ?',
      [slug],
    )) ?? null
  );
}

export interface Topic {
  name: string;
  count: number;
  chapters: Chapter[];
}

/** Chapters under their parent heading, in the website's order; one without a parent is its own topic. */
export function groupTopics(chapters: readonly Chapter[]): Topic[] {
  const topics = new Map<string, Topic>();
  for (const c of chapters) {
    const name = c.parent ?? c.name;
    const topic = topics.get(name) ?? { name, count: 0, chapters: [] };
    topic.count += c.count;
    topic.chapters.push(c);
    topics.set(name, topic);
  }
  return [...topics.values()];
}

/** chapter slug → name, for badges on list rows. */
export async function chapterNames(db: DbAdapter): Promise<Record<string, string>> {
  const rows = await db.all<{ slug: string; name: string }>('SELECT slug, name FROM chapters');
  return Object.fromEntries(rows.map((r) => [r.slug, r.name]));
}

export interface ChapterSample {
  chapterSlug: string;
  chapterName: string;
  parent: string | null;
  /** The chapter's first narration, in the website's order. */
  slug: string;
  title: string;
}

/** Every chapter with its first narration: the home's «چند ابواب سے روایات» picks from these. */
export async function listChapterSamples(db: DbAdapter): Promise<ChapterSample[]> {
  return db.all<ChapterSample>(
    `SELECT c.slug AS chapterSlug, c.name AS chapterName, c.parent AS parent, h.slug AS slug, h.title_text AS title
     FROM hadith h JOIN chapters c ON c.slug = h.chapter
     WHERE h.rowid IN (SELECT MIN(rowid) FROM hadith WHERE chapter IS NOT NULL GROUP BY chapter)
     ORDER BY COALESCE(c.sort_order, 9999), c.name`,
  );
}

/**
 * `k` items picked at random, the same for the same seed (tests; one pick per visit), in their
 * original order. The website shows a few narrators, new on each visit; this does the same.
 */
export function pickSample<T>(items: readonly T[], k: number, seed: number): T[] {
  // mulberry32: a small seeded generator, enough to vary a sample.
  let a = seed >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const idx = items.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return idx
    .slice(0, Math.max(0, k))
    .sort((x, y) => x - y)
    .map((i) => items[i]!);
}

export interface Announcement {
  id: string;
  kind: string;
  text: string;
}

export async function listAnnouncements(db: DbAdapter): Promise<Announcement[]> {
  const rows = await db.all<{ id: string; kind: string; content: string }>(
    'SELECT id, kind, content FROM announcements ORDER BY created_at DESC',
  );
  return rows.map((r) => ({ id: r.id, kind: r.kind, text: richTextToPlain(r.content) })).filter((a) => a.text);
}

export interface LibraryFile {
  id: string;
  name: string;
  url: string;
  image_url: string | null;
}

export async function listFiles(db: DbAdapter): Promise<LibraryFile[]> {
  return db.all<LibraryFile>('SELECT id, name, url, image_url FROM files ORDER BY created_at DESC, name');
}

/**
 * The website's «دیگر» on its books page: the library's PDFs that are not the PDF of a book
 * (the series parts and the تعاقب books are shown with their books).
 */
export async function listOtherFiles(db: DbAdapter): Promise<LibraryFile[]> {
  return db.all<LibraryFile>(
    `SELECT id, name, url, image_url FROM files
     WHERE url NOT IN (SELECT pdf_url FROM books WHERE pdf_url IS NOT NULL)
     ORDER BY created_at DESC, name`,
  );
}

export interface ContentInfo {
  schemaVersion: number;
  builtAt: string | null;
  counts: { hadith: number; books: number; chapters: number; narrators: number };
}

export async function getContentInfo(db: DbAdapter): Promise<ContentInfo> {
  const rows = await db.all<{ key: string; value: string }>('SELECT key, value FROM meta');
  const meta = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  let counts = { hadith: 0, books: 0, chapters: 0, narrators: 0 };
  try {
    counts = { ...counts, ...(JSON.parse(meta[META_KEYS.counts] ?? '{}') as Partial<typeof counts>) };
  } catch {
    // keep zeros
  }
  return {
    schemaVersion: parseInt(meta[META_KEYS.schemaVersion] ?? '0', 10) || 0,
    builtAt: meta[META_KEYS.builtAt] ?? null,
    counts,
  };
}

/** Canonical website link for sharing a narration. */
export function hadithWebUrl(slug: string): string {
  return `https://tehqeqatehadees.com/hadees-detail/${encodeURIComponent(slug)}`;
}

export function narratorWebUrl(slug: string): string {
  return `https://tehqeqatehadees.com/narrators/${encodeURIComponent(slug)}`;
}
