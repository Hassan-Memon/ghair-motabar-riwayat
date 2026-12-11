import { describe, expect, it } from 'vitest';

import { checkRulings, isDueForRefresh, isRulingCategory, rulingHtml } from '../src/content-rules';

describe('rulingHtml', () => {
  it('prefers the HTML ruling, which keeps its fonts', () => {
    expect(rulingHtml('<p><b>من گھڑت</b></p>', 'من گھڑت')).toBe('<p><b>من گھڑت</b></p>');
  });

  it('turns plain ruling text into paragraphs, word for word', () => {
    expect(rulingHtml(null, 'یہ روایت من گھڑت ہے۔\nواللہ اعلم')).toBe('<p>یہ روایت من گھڑت ہے۔</p><p>واللہ اعلم</p>');
  });

  it('escapes markup characters in plain text', () => {
    expect(rulingHtml('', 'a < b & c')).toBe('<p>a &lt; b &amp; c</p>');
  });

  it('is null when there is no ruling', () => {
    expect(rulingHtml(undefined, '  ')).toBeNull();
  });
});

describe('isRulingCategory', () => {
  it('knows every category the website uses', () => {
    expect(['fabricated', 'very-weak', 'no-chain', 'other', 'not-established', 'baseless'].every(isRulingCategory)).toBe(true);
    expect(isRulingCategory('weak')).toBe(false);
    expect(isRulingCategory(null)).toBe(false);
  });
});

describe('isDueForRefresh', () => {
  const keys = Array.from({ length: 700 }, (_, i) => `id-${i}`);
  const day = (n: number) => new Date(Date.UTC(2026, 11, 1 + n, 22));

  it('refreshes every item exactly once a week', () => {
    for (const key of keys) {
      const due = Array.from({ length: 7 }, (_, n) => isDueForRefresh(key, day(n))).filter(Boolean);
      expect(due).toHaveLength(1);
    }
  });

  it('spreads the refreshes over the nights', () => {
    for (let n = 0; n < 7; n++) {
      const count = keys.filter((k) => isDueForRefresh(k, day(n))).length;
      expect(count).toBeGreaterThan(50);
      expect(count).toBeLessThan(150);
    }
  });
});

describe('checkRulings', () => {
  const row = (slug: string, ruling: boolean, category: string | null = 'no-chain') => ({
    slug,
    hukm_html: ruling ? '<p>حکم</p>' : null,
    ruling_category: category,
  });

  it('passes when nearly every narration has a known ruling', () => {
    const rows = [
      ...Array.from({ length: 89 }, (_, i) => row(`a${i}`, true)),
      ...Array.from({ length: 11 }, (_, i) => row(`b${i}`, false, 'fabricated')),
    ];
    expect(checkRulings(rows)).toEqual([]);
  });

  it('fails when rulings go missing', () => {
    const rows = [
      ...Array.from({ length: 40 }, (_, i) => row(`a${i}`, true)),
      ...Array.from({ length: 60 }, (_, i) => row(`b${i}`, false)),
    ];
    expect(checkRulings(rows)[0]).toMatch(/only 40 of 100/);
  });

  it('fails on a category the app has no label for', () => {
    expect(checkRulings([row('a', true, 'weak')])).toEqual(['unknown ruling categories: weak']);
  });

  it('fails on an empty snapshot', () => {
    expect(checkRulings([])).toEqual(['no narrations']);
  });
});
