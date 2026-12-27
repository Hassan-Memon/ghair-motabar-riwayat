import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { NodeDb } from '../src/adapters/node';
import { dayNumber, groupTopics, getNeighbours, listChapterSamples, listHadithForDisplay, listOtherFiles, narrationOfDay, pickSample } from '../src/library';
import { searchHadith } from '../src/search';
import { createContentDb, insertHadith, type HadithInput } from '../src/writer';

const db = new NodeDb(':memory:');

beforeAll(async () => {
  await createContentDb(db);
  const book = (id: string, name: string, pdf: string | null) =>
    db.run(
      `INSERT INTO books (id, name, aliases_json, is_series, volume_no, published_at, sort_order, description, pdf_url, count)
       VALUES (?, ?, '[]', 1, 1, '2020-03-01', 1, NULL, ?, 1)`,
      [id, name, pdf],
    );
  await book('b1', 'حصہ اول', 'https://x/part-1.pdf');
  await book('b2', 'حصہ نہم', null);
  const file = (id: string, name: string, url: string, at: string) =>
    db.run('INSERT INTO files (id, name, url, image_url, created_at) VALUES (?, ?, ?, NULL, ?)', [id, name, url, at]);
  await file('f1', 'Vol-1.pdf', 'https://x/part-1.pdf', '2025-10-03');
  await file('f2', 'Mukhtasar.pdf', 'https://x/mukhtasar.pdf', '2025-10-03');
  await file('f3', 'التحقیق المنیف.pdf', 'https://x/tahqeeq.pdf', '2026-02-26');

  const chapter = (id: string, slug: string, name: string, order: number) =>
    db.run('INSERT INTO chapters (id, slug, name, parent, sort_order, description, count) VALUES (?, ?, ?, ?, ?, NULL, 1)', [
      id,
      slug,
      name,
      'عبادات',
      order,
    ]);
  await chapter('c1', 'namaz', 'نماز', 2);
  await chapter('c2', 'roza', 'روزہ', 1);
  const h = (slug: string, chapter: string | null): HadithInput => ({
    id: `id-${slug}`,
    slug,
    book: 'حصہ اول',
    chapter,
    type: null,
    title_html: `<p>${slug}</p>`,
    hukm_html: null,
    ruling_category: null,
    pdf_url: null,
    pdf_page_start: null,
    pdf_page_end: null,
    sections: [],
    references_html: null,
    narrators: [],
    related: [],
    authored_at: null,
    updated_at: '2026-12-12T00:00:00Z',
  });
  await insertHadith(db, h('namaz-1', 'namaz'), 'نماز');
  await insertHadith(db, h('namaz-2', 'namaz'), 'نماز');
  await insertHadith(db, h('roza-1', 'roza'), 'روزہ');
  await insertHadith(db, h('loose', null), null);
});

afterAll(() => db.close());

describe('listOtherFiles', () => {
  it('lists only the PDFs that are not a book\'s PDF, newest first', async () => {
    const files = await listOtherFiles(db);
    expect(files.map((f) => f.id)).toEqual(['f3', 'f2']);
  });
});

describe('listChapterSamples', () => {
  it('gives each chapter its first narration, in the chapters\' order', async () => {
    const samples = await listChapterSamples(db);
    expect(samples.map((x) => [x.chapterSlug, x.slug])).toEqual([
      ['roza', 'roza-1'],
      ['namaz', 'namaz-1'],
    ]);
    expect(samples[0]).toMatchObject({ chapterName: 'روزہ', parent: 'عبادات' });
  });
});

describe('pickSample', () => {
  const items = Array.from({ length: 50 }, (_, i) => i);

  it('picks k distinct items in their original order', () => {
    const pick = pickSample(items, 6, 42);
    expect(pick).toHaveLength(6);
    expect(new Set(pick).size).toBe(6);
    expect([...pick].sort((a, b) => a - b)).toEqual(pick);
  });

  it('is the same for the same seed and differs between seeds', () => {
    expect(pickSample(items, 6, 7)).toEqual(pickSample(items, 6, 7));
    expect(pickSample(items, 6, 7)).not.toEqual(pickSample(items, 6, 8));
  });

  it('copes with fewer items than asked for', () => {
    expect(pickSample([1, 2], 5, 1)).toEqual([1, 2]);
    expect(pickSample([], 3, 1)).toEqual([]);
  });
});

describe('a book stored under two spellings', () => {
  const two = new NodeDb(':memory:');
  const name = 'فنی جائزہ (حصہ ہشتم)';
  const alias = 'فنیجائزہ (حصہ ہشتم)';
  const row = (slug: string, inBook: string, ruling: string | null = null): HadithInput => ({
    id: slug,
    slug,
    book: inBook,
    chapter: null,
    type: null,
    title_html: `<p>روایت نماز کے بارے میں ایک طویل عنوان ${slug}</p>`,
    hukm_html: '<p>حافظ ذہبی<span class="font-class-ARBO-DT-1">l</span> کا قول</p>',
    ruling_category: ruling,
    pdf_url: null,
    pdf_page_start: null,
    pdf_page_end: null,
    sections: [],
    references_html: null,
    narrators: [],
    related: [],
    authored_at: null,
    updated_at: '2026-01-01',
  });
  beforeAll(async () => {
    await createContentDb(two);
    await two.run(
      `INSERT INTO books (id, name, aliases_json, is_series, volume_no, sort_order, count) VALUES ('b', ?, ?, 1, 8, 1, 3)`,
      [name, JSON.stringify([alias])],
    );
    for (const h of [row('a', name, 'fabricated'), row('b', alias, 'no-chain'), row('c', name), row('d', 'اور کتاب')]) await insertHadith(two, h, null);
  });
  afterAll(() => two.close());

  it('lists, searches and steps through both, asked by either name', async () => {
    for (const book of [name, alias]) {
      expect((await listHadithForDisplay(two, { book })).map((h) => h.slug)).toEqual(['a', 'b', 'c']);
      expect((await searchHadith(two, 'نماز', { book })).total).toBe(3);
    }
    const n = await getNeighbours(two, 'b');
    expect([n.prev?.slug, n.next?.slug]).toEqual(['a', 'c']);
  });

  it('writes honorific symbols in the ruling as words', async () => {
    const [h] = await listHadithForDisplay(two, { book: name });
    expect(h!.hukm).toBe('حافظ ذہبی رحمہ اللہ کا قول');
  });

  it('gives one labelled narration for a day, the same all day', async () => {
    expect((await narrationOfDay(two, 0))?.slug).toBe('a');
    expect((await narrationOfDay(two, 1))?.slug).toBe('b');
    expect((await narrationOfDay(two, 2))?.slug).toBe('a');
    expect(dayNumber(new Date(2026, 0, 1, 0, 5))).toBe(dayNumber(new Date(2026, 0, 1, 23, 55)));
  });
});

describe('topics', () => {
  it('groups chapters under their parent and adds up their counts', () => {
    const c = (name: string, parent: string | null, count: number) => ({ id: name, slug: name, name, parent, description: null, count });
    const topics = groupTopics([c('نماز', 'عبادات', 3), c('متفرق', null, 2), c('روزہ', 'عبادات', 4)]);
    expect(topics.map((x) => [x.name, x.count, x.chapters.length])).toEqual([['عبادات', 7, 2], ['متفرق', 2, 1]]);
  });
});
