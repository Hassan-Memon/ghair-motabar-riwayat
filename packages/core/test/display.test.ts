import { describe, expect, it } from 'vitest';

import { bookShortName, seriesName, widenNarrowSpaces } from '../src/display';

describe('widenNarrowSpaces', () => {
  it('widens a space after or before Urdu, Arabic and Latin digits', () => {
    expect(widenNarrowSpaces('۹۶۱ روایات')).toBe('۹۶۱\u2005روایات');
    expect(widenNarrowSpaces('PDF ص ۳۹۸')).toBe('PDF\u2005ص\u2005۳۹۸');
    expect(widenNarrowSpaces('٣٤٠ روات')).toBe('٣٤٠\u2005روات');
    expect(widenNarrowSpaces('12 items')).toBe('12\u2005items');
  });

  it('leaves spaces between words alone', () => {
    expect(widenNarrowSpaces('انٹرنیٹ کے بغیر · ۹۶۱ روایات')).toBe('انٹرنیٹ کے بغیر ·\u2005۹۶۱\u2005روایات');
    expect(widenNarrowSpaces('حکم کے لحاظ سے')).toBe('حکم کے لحاظ سے');
  });
});

describe('bookShortName', () => {
  it('takes the part from the brackets at the end of the title', () => {
    expect(bookShortName('غیر معتبر روایات کا فنی جائزہ (حصہ پنجم)')).toBe('حصہ پنجم');
    expect(bookShortName('غیر معتبر روایات کا فنی جائزہ (گیارہواں حصہ)')).toBe('گیارہواں حصہ');
  });

  it('is null for a title without a bracketed part', () => {
    expect(bookShortName('حضرت مولانا محمد یونس جونپوری صاحب رحمۃ اللہ علیہ کا من گھڑت روایات پر تعاقب')).toBeNull();
    expect(bookShortName('()')).toBeNull();
  });
});

describe('seriesName', () => {
  it('drops the bracketed part', () => {
    expect(seriesName('غیر معتبر روایات کا فنی جائزہ (حصہ پنجم)')).toBe('غیر معتبر روایات کا فنی جائزہ');
    expect(seriesName('بلا قوسین')).toBe('بلا قوسین');
  });
});
