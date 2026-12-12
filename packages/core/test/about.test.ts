import { describe, expect, it } from 'vitest';

import { cleanAboutHtml, parseAboutPage } from '../src/about';
import { findFootnote, parseRichText } from '../src/richtext';

// A small page with the same structure as tehqeqatehadees.com/about (12 Dec 2026).
const PAGE = `<!DOCTYPE html><html><head><style>body{}</style><script>alert(1)</script></head><body>
<main data-slot="sidebar-inset"><div><header><nav aria-label="مینو"><ul><li><a href="/">صفحۂ اول</a></li></ul></nav></header>
<main><div id="top"><script type="application/ld+json">{"name":"x"}</script>
<section aria-labelledby="about-heading" class="relative">
  <div><img alt="سرورق" width="821" height="1292" src="/_next/image?url=%2Fimages%2Fabout%2Fcover.jpg&amp;w=3840&amp;q=75"/></div>
  <div><p>کتاب — مقدمہ و تقاریظ</p><h1 id="about-heading">تعارف</h1><p>یہ صفحہ مقدمہ پیش کرتا ہے۔</p><p>تحقیق: مفتی صاحب</p>
  <dl><div><dt>تحقیق شدہ روایات</dt><dd>961</dd></div><div><dt>حصے</dt><dd>14</dd></div></dl>
  <nav aria-label="اس صفحے پر"><span>اس صفحے پر:</span><a href="#taqariz"><svg><path d="M0"/></svg>تقاریظ</a></nav></div>
</section>
<section id="taqariz"><header><h2 id="taqariz-heading">تقاریظ</h2><p>اصل عکس۔</p></header><ul>
  <li><div><h3>پہلے بزرگ رحمہ اللہ</h3><p>جامعہ</p><p>۵ جمادی الثانیہ ۱۴۳۴ھ</p></div>
    <div><button type="button" aria-label="بڑا کر کے دیکھیں"><img alt="پہلے بزرگ" width="1288" height="2309" src="/_next/image?url=%2Fimages%2Fabout%2Ftaqriz-a.jpg&amp;w=3840&amp;q=75"/><span>بڑا کر کے دیکھیں</span></button></div></li>
  <li><div><h3>دوسرے بزرگ</h3><p>استاذ</p></div><div>
    <button><img alt="دوسرے — صفحہ 1" width="1288" height="2309" src="/images/about/taqriz-b-1.jpg"/></button>
    <button><img alt="دوسرے — صفحہ 2" width="1288" height="2309" src="/images/about/taqriz-b-2.jpg"/></button></div></li>
</ul><p class="text-center">ماخذ: حصہ اول</p></section>
<section id="muqaddima"><header><h2 id="muqaddima-heading">مقدمہ</h2><p>مصنف کا مقدمہ۔</p></header>
<div><div class="xl:hidden"><button type="button"><span>فہرستِ مضامین</span></button><ol><li><button>آغاز</button></li></ol></div>
<article class="my-font-class min-w-0"><div>
<section id="muqaddima-1" class="defer-item"><h3 class="sr-only">آغاز</h3><div class="muqaddima-text"><p class="MsoNormal" align="center" dir="RTL"><span lang="ar" class="font-class-Bashar">بسم ﷲ الرحمن الرحیم</span></p><p class="MsoNormal" dir="RTL"><span>رسول اللہ</span><span class="font-class-ARBO-DT-1">s</span><span> کا فرمان</span><a name="_ftnref1" title=""><span class="MsoFootnoteReference"><span class="font-class-H0"><!--[if !supportFootnotes]--><span>[1]</span><!--[endif]--></span></span></a><span>.</span></p></div></section>
<section id="muqaddima-2" class="defer-item"><h3 class="text-primary-800">۱- امام حسن بن محمد l (المتوفی ۶۵۰ھ)</h3><div class="muqaddima-text"><p class="MsoNormal" style="mso-line-height:1">پہلی <b>بات</b> &amp; &lt;script&gt;نہیں&lt;/script&gt; <img src="x" onerror="alert(1)"><iframe src="https://evil.example"></iframe></p><p><a href="javascript:alert(1)" onclick="x()">کڑی</a> <a href="https://tehqeqatehadees.com/x">ربط</a></p></div></section>
<footer id="muqaddima-references"><h3>حوالہ جات</h3><div class="muqaddima-text"><p class="MsoFootnoteText" dir="RTL"><a name="_ftn1" title=""><span class="MsoFootnoteReference">[1]</span></a><span lang="ar" class="font-class-Bashar"> صحيح البخاري:1/33</span></p><p class="mt-8 text-center"><a href="#top">اوپر جائیں</a></p></div></footer>
</div></article><aside><nav aria-label="فہرستِ مضامین"><ol><li>آغاز</li></ol></nav></aside></div></section>
<section id="muqaddima-hissa-dom-section"><header><h2>حصہ دوم کا مقدمہ</h2><p>عبارات کا مطلب۔</p></header><div>
<article id="muqaddima-hissa-dom"><h3 id="volume2-heading">مقدمہ (حصہ دوم)</h3><div><p class="text-center" lang="ar">الحمد لله وكفى</p><p class="flex flex-wrap justify-center" lang="ar"><span>والله لولا أنت ما اهتدينا</span><span>ولا تصدقنا ولا صلينا</span></p>
<ol class="space-y-6"><li class="flex gap-3"><span aria-hidden="true" class="rounded-full">۱</span><div class="min-w-0"><div><p>پہلی تبدیلی۔</p></div></div></li></ol></div></article>
<article id="tawzih"><h3 id="tawzih-heading">فائدہ: توضیح</h3><div><ol><li><span aria-hidden="true">۱</span><div><div><p>’’بیان نہیں کر سکتے‘‘ سے مراد</p><blockquote class="border-s-4">’’تلاشِ بسیار‘‘</blockquote></div></div></li></ol></div>
<footer class="mt-10"><p class="font-bold">طارق امیر خان</p></footer></article>
<p class="text-center text-xs">ماخذ: حصہ دوم، صفحات ۱۹–۲۴</p></div></section>
<section aria-labelledby="explore-heading"><h2 id="explore-heading">آگے پڑھیں</h2></section>
</div></main></div></main></body></html>`;

const plain = (html: string) =>
  parseRichText(html)
    .map((b) => b.runs.map((r) => r.text).join(''))
    .join('\n');

describe('parseAboutPage', () => {
  const page = parseAboutPage(PAGE);

  it('reads the intro, its stats and the cover', () => {
    expect(page.title).toBe('تعارف');
    expect(page.kicker).toBe('کتاب — مقدمہ و تقاریظ');
    expect(page.paragraphs).toEqual(['یہ صفحہ مقدمہ پیش کرتا ہے۔', 'تحقیق: مفتی صاحب']);
    expect(page.stats).toEqual([
      { label: 'تحقیق شدہ روایات', value: '961' },
      { label: 'حصے', value: '14' },
    ]);
    expect(page.cover).toEqual({ file: 'cover.jpg', alt: 'سرورق', width: 821, height: 1292 });
  });

  it('keeps the endorsements in order with their images', () => {
    const e = page.endorsements;
    expect(e.heading).toBe('تقاریظ');
    expect(e.description).toBe('اصل عکس۔');
    expect(e.source).toBe('ماخذ: حصہ اول');
    expect(e.items.map((i) => i.heading)).toEqual(['پہلے بزرگ رحمہ اللہ', 'دوسرے بزرگ']);
    expect(e.items[0]!.lines).toEqual(['جامعہ', '۵ جمادی الثانیہ ۱۴۳۴ھ']);
    expect(e.items[0]!.images.map((i) => i.file)).toEqual(['taqriz-a.jpg']);
    expect(e.items[1]!.images.map((i) => [i.file, i.alt])).toEqual([
      ['taqriz-b-1.jpg', 'دوسرے — صفحہ 1'],
      ['taqriz-b-2.jpg', 'دوسرے — صفحہ 2'],
    ]);
  });

  it('reads the مقدمہ sections in order, headings exactly as published', () => {
    const m = page.muqaddima;
    expect(m.heading).toBe('مقدمہ');
    expect(m.description).toBe('مصنف کا مقدمہ۔');
    expect(m.sections.map((s) => [s.id, s.heading, s.headingHidden])).toEqual([
      ['muqaddima-1', 'آغاز', true],
      ['muqaddima-2', '۱- امام حسن بن محمد l (المتوفی ۶۵۰ھ)', false],
    ]);
    expect(m.references?.heading).toBe('حوالہ جات');
  });

  it('keeps the text unchanged and the fonts the reader needs', () => {
    const first = parseRichText(page.muqaddima.sections[0]!.html);
    expect(first[0]!.runs).toEqual([{ text: 'بسم ﷲ الرحمن الرحیم', script: 'arabic' }]);
    // The honorific glyph is kept with its font class, so the reader spells it as everywhere else.
    expect(plain(page.muqaddima.sections[0]!.html)).toContain('رسول اللہ ﷺ کا فرمان[1].');
    expect(plain(page.muqaddima.sections[1]!.html)).toBe('پہلی بات & <script>نہیں</script>\nکڑی ربط');
  });

  it('points footnote marks at their references', () => {
    const html = page.muqaddima.sections[0]!.html;
    expect(html).toContain('href="#_ftn1"');
    const mark = parseRichText(html)
      .flatMap((b) => b.runs)
      .find((r) => r.href === '#_ftn1');
    expect(mark?.text).toBe('[1]');
    const refs = parseRichText(page.muqaddima.references!.html);
    expect(plain(page.muqaddima.references!.html)).toBe('[1] صحيح البخاري:1/33');
    expect(findFootnote(refs, '_ftn1')).toHaveLength(1);
  });

  it('drops scripts, navigation, buttons, images and unsafe links; escapes text', () => {
    const all = JSON.stringify(page);
    for (const bad of ['alert', 'onerror', 'onclick', 'javascript:', 'iframe', 'evil.example', '<script', 'ld+json', 'mso-', 'MsoNormal', 'اوپر جائیں', 'فہرستِ مضامین', 'آگے پڑھیں', 'صفحۂ اول', 'بڑا کر کے دیکھیں']) {
      expect(all, bad).not.toContain(bad);
    }
    const body = page.muqaddima.sections[1]!.html;
    expect(body).toContain('&amp; &lt;script&gt;نہیں&lt;/script&gt;');
    expect(body).toContain('<b>بات</b>');
    expect(body).toContain('<a href="https://tehqeqatehadees.com/x">ربط</a>');
    expect(body).toContain('<a>کڑی</a>');
  });

  it('reads part two: numbered items, couplets and the explanations', () => {
    const two = page.partTwo;
    expect(two.heading).toBe('حصہ دوم کا مقدمہ');
    expect(two.description).toBe('عبارات کا مطلب۔');
    expect(two.source).toBe('ماخذ: حصہ دوم، صفحات ۱۹–۲۴');
    expect(two.introduction?.heading).toBe('مقدمہ (حصہ دوم)');
    const intro = parseRichText(two.introduction!.html);
    expect(intro.map((b) => b.runs.map((r) => r.text).join(''))).toEqual([
      'الحمد لله وكفى',
      'والله لولا أنت ما اهتدينا\nولا تصدقنا ولا صلينا',
      '۱ پہلی تبدیلی۔',
    ]);
    // `lang="ar"` paragraphs are set in the Arabic face, as on the website.
    expect(intro[0]!.runs[0]!.script).toBe('arabic');
    expect(intro[2]!.runs[0]).toEqual({ text: '۱', script: 'urdu', bold: true });
    expect(two.explanations?.id).toBe('tawzih');
    expect(two.explanations?.heading).toBe('فائدہ: توضیح');
    expect(plain(two.explanations!.html)).toBe('۱ ’’بیان نہیں کر سکتے‘‘ سے مراد\n’’تلاشِ بسیار‘‘\nطارق امیر خان');
  });

  it('refuses a page that is not the About page', () => {
    expect(() => parseAboutPage('<html><body><p>404</p></body></html>')).toThrow(/About/);
  });
});

describe('cleanAboutHtml', () => {
  it('keeps only rendered markup and allowed classes', () => {
    expect(
      cleanAboutHtml('<p class="MsoNormal text-lg font-class-Jameel-Noori-Nastaleeq" style="color:red" data-x="1" id="a">متن<o:p></o:p></p>'),
    ).toBe('<p class="font-class-Jameel-Noori-Nastaleeq">متن</p>');
  });
});
