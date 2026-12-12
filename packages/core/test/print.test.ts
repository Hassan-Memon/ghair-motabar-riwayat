import { describe, expect, it } from 'vitest';

import { escapeHtml, narrationPlainText, printableNarrationHtml } from '../src/print';
import { parseRichText } from '../src/richtext';

const fonts = { urdu: 'Mehr Nastaliq', arabic: 'Bashar' };

describe('printableNarrationHtml', () => {
  const html = printableNarrationHtml(
    {
      titleBlocks: parseRichText('<p><span class="font-class-Jameel-Noori-Nastaleeq">روایت: </span><span class="font-class-Bashar">إنما الأعمال</span></p>'),
      ruling: 'حکم: من گھڑت',
      book: 'غیر معتبر روایات کا فنی جائزہ (حصہ اول)',
      chapter: 'عبادات',
      pdfLabel: 'PDF ص ۳۹۸',
      sections: [{ heading: 'روایت کا مصدر', blocks: parseRichText('<p>متن<sup>1</sup></p>') }],
      referencesHeading: 'حوالہ جات',
      referenceBlocks: parseRichText('<p>ميزان الاعتدال</p>', 'arabic'),
      url: 'https://tehqeqatehadees.com/hadees-detail/x',
    },
    fonts,
  );

  it('keeps every part in reading order, right to left', () => {
    const order = ['روایت:', 'إنما الأعمال', 'حکم: من گھڑت', 'عبادات', 'روایت کا مصدر', 'متن', 'حوالہ جات', 'ميزان الاعتدال', 'tehqeqatehadees.com'];
    const at = order.map((s) => html.indexOf(s));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(html).toContain('dir="rtl"');
  });

  it('gives each script its font by family name', () => {
    expect(html).toMatch(/lang="ar" style="font-family:&quot;Bashar&quot;, serif">إنما الأعمال/);
    expect(html).toContain('&quot;Mehr Nastaliq&quot;');
  });

  it('escapes text so content can never become markup', () => {
    const evil = printableNarrationHtml(
      {
        titleBlocks: [{ runs: [{ text: '<img src=x onerror=alert(1)>', script: 'urdu' }], anchors: [] }],
        ruling: '"><script>alert(1)</script>',
        book: 'a & b',
        chapter: null,
        pdfLabel: null,
        sections: [],
        referencesHeading: 'x',
        referenceBlocks: [],
        url: 'https://x/?a=1&b="2"',
      },
      { urdu: 'A"};x', arabic: 'B' },
    );
    expect(evil).not.toMatch(/<img|<script/);
    expect(evil).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(evil).toContain('a &amp; b');
    expect(evil).not.toContain('A"};x');
  });

  it('escapeHtml covers the five characters', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  });
});

describe('narrationPlainText', () => {
  const n = {
    titleBlocks: parseRichText('<p><span class="font-class-Jameel-Noori-Nastaleeq">روایت: </span><span class="font-class-Bashar">إنما الأعمال</span></p>'),
    ruling: 'حکم: من گھڑت',
    book: 'غیر معتبر روایات کا فنی جائزہ (حصہ اول)',
    chapter: 'عبادات',
    pdfLabel: 'PDF ص ۳۹۸',
    credits: ['تحقیق و نظرِ ثانی: مفتی طارق امیر خان صاحب'],
    sections: [
      { heading: 'روایت کا مصدر', blocks: parseRichText('<p>پہلا پیرا</p><p>دوسرا<sup>1</sup></p>') },
      { heading: '', blocks: parseRichText('<p>بلا عنوان</p>') },
    ],
    referencesHeading: 'حوالہ جات',
    referenceBlocks: parseRichText('<p>ميزان الاعتدال</p>', 'arabic'),
    url: 'https://tehqeqatehadees.com/hadees-detail/x',
  };
  const text = narrationPlainText(n);

  it('keeps every part in reading order, separated by blank lines', () => {
    const order = ['روایت: إنما الأعمال', 'حکم: من گھڑت', 'عبادات', 'تحقیق و نظرِ ثانی', 'روایت کا مصدر\nپہلا پیرا\nدوسرا', 'بلا عنوان', 'حوالہ جات\nميزان الاعتدال', 'https://'];
    const at = order.map((s) => text.indexOf(s));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(text).not.toMatch(/\n{3}/);
  });

  it('joins the meta line without «·», which reads as zero beside Urdu digits', () => {
    expect(text).toContain('(حصہ اول)، عبادات، PDF ص ۳۹۸');
    expect(text).not.toContain('·');
  });

  it('is plain text: no markup is added', () => {
    expect(text).not.toMatch(/<[a-z/]/i);
  });
});
