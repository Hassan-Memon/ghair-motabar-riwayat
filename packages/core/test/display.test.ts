import { describe, expect, it } from 'vitest';

import { widenNarrowSpaces } from '../src/display';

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
