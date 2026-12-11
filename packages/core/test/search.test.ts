import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { NodeDb } from '../src/adapters/node';
import { countByRuling, getNeighbours, listHadithBySlugs, listHadithForDisplay } from '../src/library';
import { getHadith, listHadith } from '../src/repo';
import { excerptAround, searchHadith, searchNarrators, splitForHighlight } from '../src/search';
import { createContentDb, insertHadith, insertNarrator, type HadithInput } from '../src/writer';

const db = new NodeDb(':memory:');

const h = (slug: string, title: string, body: string, extra: Partial<HadithInput> = {}): HadithInput => ({
  id: `id-${slug}`,
  slug,
  book: 'کتاب اول',
  chapter: 'عبادات',
  type: null,
  title_html: `<p><span class="font-class-Jameel-Noori-Nastaleeq">${title}</span></p>`,
  hukm_html: '<p>حکم: من گھڑت</p>',
  ruling_category: 'fabricated',
  pdf_url: 'https://example.org/part-1.pdf',
  pdf_page_start: 12,
  pdf_page_end: 14,
  sections: [{ heading: '', content: `<p>${body}</p>` }],
  references_html: null,
  narrators: [],
  related: [],
  authored_at: '2020-03-01',
  updated_at: '2026-10-30T00:00:00Z',
  ...extra,
});

beforeAll(async () => {
  await createContentDb(db);
  await db.transaction(async () => {
    await insertHadith(db, h('janaza', 'نمازِ جنازہ کی فضیلت', 'جو شخص نماز جنازہ پڑھے'), 'عبادات');
    await insertHadith(db, h('janaza-2', 'جنازہ کے ساتھ چلنا', 'نماز کے بعد جنازہ کے ساتھ'), 'عبادات');
    await insertHadith(
      db,
      h('namaz', 'نماز کی اہمیت', 'نماز دین کا ستون ہے', { ruling_category: 'no-chain', hukm_html: '<p>سند نہیں ملی</p>' }),
      'عبادات',
    );
    await insertHadith(db, h('walidain', 'ماں کی نافرمانی', 'کلمہ سے محرومی', { related: ['namaz', 'janaza'], chapter: 'حقوق' }), 'حقوق');
    await insertHadith(db, h('arabic', 'المقدمة', 'قَالَ رَسُولُ اللَّهِ'), null);
    await insertNarrator(db, {
      id: 'n1',
      slug: 'aban',
      name: 'ابان بن ابی عیاش',
      arabic_name: 'أبان بن أبي عياش',
      aliases: [],
      death_note: null,
      death_year: 138,
      century: 2,
      study_count: 1,
      hadith_count: 1,
      excerpt: null,
      book: null,
      study: null,
      other_studies: [],
      related: [],
    });
  });
});

afterAll(() => db.close());

describe('searchHadith', () => {
  it('ranks the exact phrase first, regardless of diacritics', async () => {
    const r = await searchHadith(db, 'نماز جنازہ');
    expect(r.hits[0]?.slug).toBe('janaza');
    expect(r.hits[0]?.level).toBe(1);
  });

  it('falls back to all words, then any meaningful word', async () => {
    const r = await searchHadith(db, 'جنازہ نماز');
    expect(r.hits.map((x) => x.slug)).toContain('janaza-2');
    expect(r.level).toBe(2);
  });

  it('a common word alone does not widen the match', async () => {
    const r = await searchHadith(db, 'کی ستون');
    expect(r.hits.map((x) => x.slug)).toEqual(['namaz']);
  });

  it('prefix-matches the last word while typing', async () => {
    const r = await searchHadith(db, 'نافرما');
    expect(r.hits[0]?.slug).toBe('walidain');
  });

  it('Arabic spelling finds Urdu-normalised text and vice versa', async () => {
    expect((await searchHadith(db, 'مقدمہ')).hits).toHaveLength(0); // whole word differs (ال)
    expect((await searchHadith(db, 'المقدمہ')).hits[0]?.slug).toBe('arabic');
    expect((await searchHadith(db, 'رسول اللہ')).hits[0]?.slug).toBe('arabic');
  });

  it('filters by chapter', async () => {
    const r = await searchHadith(db, 'نماز', { chapter: 'حقوق' });
    expect(r.hits).toHaveLength(0);
  });

  it('empty or punctuation-only query returns nothing', async () => {
    expect((await searchHadith(db, ' ، ۔ ')).hits).toHaveLength(0);
  });
});

describe('repo', () => {
  it('getHadith returns related in stored order', async () => {
    const x = await getHadith(db, 'walidain');
    expect(x?.related.map((r) => r.slug)).toEqual(['namaz', 'janaza']);
    expect(x?.sections[0]?.content).toContain('کلمہ');
  });

  it('getHadith returns the ruling category and PDF pages', async () => {
    const x = await getHadith(db, 'walidain');
    expect(x?.ruling_category).toBe('fabricated');
    expect(x?.pdf_url).toBe('https://example.org/part-1.pdf');
    expect([x?.pdf_page_start, x?.pdf_page_end]).toEqual([12, 14]);
  });

  it('getHadith reads a snapshot built before the ruling columns existed', async () => {
    const old = new NodeDb(':memory:');
    await createContentDb(old);
    await insertHadith(old, h('old', 'پرانی روایت', 'متن'), null);
    for (const col of ['ruling_category', 'pdf_url', 'pdf_page_start', 'pdf_page_end']) {
      await old.exec(`ALTER TABLE hadith DROP COLUMN ${col}`);
    }
    const x = await getHadith(old, 'old');
    expect(x?.ruling_category).toBeNull();
    expect(x?.pdf_page_start).toBeNull();
    old.close();
  });

  it('listHadith filters by chapter', async () => {
    expect((await listHadith(db, { chapter: 'حقوق' })).map((r) => r.slug)).toEqual(['walidain']);
  });
});

describe('rulings', () => {
  it('counts every ruling category of the matches, then filters', async () => {
    const all = await searchHadith(db, 'نماز');
    expect(all.rulingCounts).toEqual({ fabricated: 2, 'no-chain': 1 });
    const filtered = await searchHadith(db, 'نماز', { ruling: 'no-chain' });
    expect(filtered.hits.map((x) => x.slug)).toEqual(['namaz']);
    expect(filtered.total).toBe(1);
    expect(filtered.rulingCounts).toEqual(all.rulingCounts);
  });

  it('lists by ruling with the ruling text on each row', async () => {
    const rows = await listHadithForDisplay(db, { ruling: 'no-chain' });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ slug: 'namaz', hukm: 'سند نہیں ملی', ruling: 'no-chain' });
    expect((await listHadithBySlugs(db, ['janaza']))[0]).toMatchObject({ hukm: 'حکم: من گھڑت', ruling: 'fabricated' });
  });

  it('counts narrations per ruling', async () => {
    expect(await countByRuling(db)).toEqual({ fabricated: 4, 'no-chain': 1 });
  });

  it('works on a snapshot without ruling categories', async () => {
    const old = new NodeDb(':memory:');
    await createContentDb(old);
    await insertHadith(old, h('old', 'پرانی نماز', 'متن'), null);
    await old.exec('ALTER TABLE hadith DROP COLUMN ruling_category');
    expect(await countByRuling(old)).toEqual({});
    expect((await listHadithForDisplay(old))[0]?.ruling).toBeNull();
    const r = await searchHadith(old, 'نماز');
    expect(r.hits).toHaveLength(1);
    expect(r.rulingCounts).toEqual({});
    expect((await searchHadith(old, 'نماز', { ruling: 'fabricated' })).hits).toHaveLength(0);
    old.close();
  });
});

describe('getNeighbours', () => {
  it('gives the narrations before and after in the same book', async () => {
    const n = await getNeighbours(db, 'janaza-2');
    expect([n.prev?.slug, n.next?.slug]).toEqual(['janaza', 'namaz']);
  });

  it('is null at the ends of the book and for an unknown slug', async () => {
    expect((await getNeighbours(db, 'janaza')).prev).toBeNull();
    expect((await getNeighbours(db, 'arabic')).next).toBeNull();
    expect(await getNeighbours(db, 'missing')).toEqual({ prev: null, next: null });
  });
});

describe('narrators', () => {
  it('finds a narrator by Arabic or Urdu spelling', async () => {
    expect((await searchNarrators(db, 'ابان'))[0]?.slug).toBe('aban');
    expect((await searchNarrators(db, 'أبي عياش'))[0]?.slug).toBe('aban');
  });
});

describe('highlight', () => {
  it('marks the original text, keeping its diacritics', () => {
    const segs = splitForHighlight('قَالَ رَسُولُ اللَّهِ', ['رسول']);
    expect(segs.find((s) => s.hit)?.text).toBe('رَسُولُ');
    expect(segs.map((s) => s.text).join('')).toBe('قَالَ رَسُولُ اللَّهِ');
  });

  it('merges overlapping matches', () => {
    const segs = splitForHighlight('نماز جنازہ', ['نماز', 'نماز جنازہ']);
    expect(segs).toEqual([{ text: 'نماز جنازہ', hit: true }]);
  });

  it('excerpt is centred on the first match', () => {
    const long = `${'الف '.repeat(100)}نماز ${'ب '.repeat(100)}`;
    const e = excerptAround(long, ['نماز'], 20);
    expect(e).toContain('نماز');
    expect(e.startsWith('… ')).toBe(true);
  });
});
