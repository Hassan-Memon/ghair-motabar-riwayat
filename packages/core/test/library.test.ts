import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { NodeDb } from '../src/adapters/node';
import { listOtherFiles } from '../src/library';
import { createContentDb } from '../src/writer';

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
});

afterAll(() => db.close());

describe('listOtherFiles', () => {
  it('lists only the PDFs that are not a book\'s PDF, newest first', async () => {
    const files = await listOtherFiles(db);
    expect(files.map((f) => f.id)).toEqual(['f3', 'f2']);
  });
});
