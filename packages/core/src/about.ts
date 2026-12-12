import { cleanHtml, decodeEntities, htmlToText } from './html';

/**
 * The website's About page (`/about`) is not in the API. It was saved once and is bundled in the
 * app; this turns the saved, server-rendered page into JSON the About screen reads.
 *
 * Text is kept exactly as published. Bodies keep only the markup `parseRichText` renders
 * (paragraphs, font classes, bold/italic/underline/sup, footnote marks and anchors); everything
 * else on the page (scripts, navigation, buttons, icons, the site's own classes) is dropped and
 * every text character is re-escaped, so the stored HTML is safe to parse again.
 */

export interface AboutImage {
  /** File name under `assets/about/` (the page serves it from `/images/about/`). */
  file: string;
  alt: string;
  width: number;
  height: number;
}

export interface AboutStat {
  label: string;
  value: string;
}

export interface AboutEndorsement {
  heading: string;
  /** Lines under the name: institution, date. */
  lines: string[];
  images: AboutImage[];
}

export interface AboutSection {
  /** The page's anchor id (`muqaddima-3`, `tawzih`, …). */
  id: string;
  heading: string;
  /** The website hides this heading visually (the first section, «آغاز»). */
  headingHidden: boolean;
  /** Cleaned HTML for `parseRichText`. */
  html: string;
}

export interface AboutPage {
  title: string;
  kicker: string;
  paragraphs: string[];
  stats: AboutStat[];
  cover: AboutImage | null;
  endorsements: {
    id: string;
    heading: string;
    description: string;
    items: AboutEndorsement[];
    source: string;
  };
  muqaddima: {
    id: string;
    heading: string;
    description: string;
    sections: AboutSection[];
    references: AboutSection | null;
  };
  partTwo: {
    id: string;
    heading: string;
    description: string;
    introduction: AboutSection | null;
    explanations: AboutSection | null;
    source: string;
  };
}

// ── element finding (no DOM) ─────────────────────────────────────────────────

interface Element {
  tag: string;
  attrs: string;
  inner: string;
  /** Offset of the start tag. */
  start: number;
  /** Offset just after the closing tag. */
  end: number;
}

const START_TAG = /<([a-zA-Z][a-zA-Z0-9]*)((?:\s+[^\s=>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*\/?>/g;

function attrOf(attrs: string, name: string): string | undefined {
  const m = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(attrs);
  return m ? decodeEntities(m[1] ?? m[2] ?? m[3] ?? '') : undefined;
}

/** The element whose start tag is at `start` (matched by `START_TAG`), with nested same-name tags counted. */
function elementAt(html: string, start: number, tag: string, attrs: string, openLen: number): Element {
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi');
  re.lastIndex = start + openLen;
  let depth = 1;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) return { tag, attrs, inner: html.slice(start + openLen, m.index), start, end: m.index + m[0].length };
  }
  return { tag, attrs, inner: html.slice(start + openLen), start, end: html.length };
}

/** Elements matching `test`, in document order, not descending into a match. */
function findAll(html: string, test: (tag: string, attrs: string) => boolean): Element[] {
  const out: Element[] = [];
  const re = new RegExp(START_TAG.source, 'g');
  for (let m = re.exec(html); m; m = re.exec(html)) {
    const tag = m[1]!.toLowerCase();
    const attrs = m[2] ?? '';
    if (!test(tag, attrs)) continue;
    const el = elementAt(html, m.index, tag, attrs, m[0].length);
    out.push(el);
    re.lastIndex = el.end;
  }
  return out;
}

function find(html: string, test: (tag: string, attrs: string) => boolean): Element | undefined {
  return findAll(html, test)[0];
}

const byId = (id: string) => (_tag: string, attrs: string) => attrOf(attrs, 'id') === id;
const byTag = (name: string) => (tag: string) => tag === name;
const hasClass = (attrs: string, cls: string) => (attrOf(attrs, 'class') ?? '').split(/\s+/).includes(cls);

/** Visible plain text of a fragment, one line. */
function text(html: string | undefined): string {
  if (!html) return '';
  return htmlToText(html.replace(/<(svg|script|style|button)\b[\s\S]*?<\/\1>/gi, ''))
    .replace(/\s+/g, ' ')
    .trim();
}

// ── body cleaning ────────────────────────────────────────────────────────────

/** Elements removed with everything inside them. */
const DROP = /<(script|style|svg|nav|button|noscript|template|iframe|object|form|select|textarea|aside)\b[\s\S]*?<\/\1\s*>/gi;
const KEEP_TAGS = new Set([
  'p', 'div', 'span', 'br', 'b', 'strong', 'i', 'em', 'u', 'sup', 'sub', 'a',
  'blockquote', 'ol', 'ul', 'li', 'h4', 'h5', 'h6',
]);
const TOKEN = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9:]*)((?:\s+[^\s=>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*\/?>|[^<]+|</g;
const KEEP_CLASS = /^(?:font-class-\S+|Arbic|my-font-class|RighHadding)$/;

const escapeText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeAttr = (s: string) => escapeText(s).replace(/"/g, '&quot;');

function keptAttrs(tag: string, attrs: string): string {
  const out: string[] = [];
  const classes = (attrOf(attrs, 'class') ?? '').split(/\s+/).filter((c) => KEEP_CLASS.test(c));
  // `lang="ar"` without an Arabic font class: the website sets these paragraphs in its Arabic face.
  if (attrOf(attrs, 'lang') === 'ar' && !classes.some((c) => c.startsWith('font-class-'))) classes.push('Arbic');
  if (classes.length) out.push(`class="${escapeAttr(classes.join(' '))}"`);
  if (tag === 'a') {
    const name = attrOf(attrs, 'name');
    let href = attrOf(attrs, 'href');
    if (href && !/^(#_ftn(?:ref)?\d+|https?:\/\/\S+)$/.test(href)) href = undefined;
    const mark = name ? /^_ftnref(\d+)$/.exec(name) : null;
    // The website drops Word's link on a footnote mark; point it back at its reference.
    if (!href && mark) href = `#_ftn${mark[1]}`;
    if (href) out.push(`href="${escapeAttr(href)}"`);
    if (name && /^_ftn(?:ref)?\d+$/.test(name)) out.push(`name="${name}"`);
  }
  return out.length ? ` ${out.join(' ')}` : '';
}

/** Keep only the markup the reader renders; re-escape every text character. */
export function cleanAboutHtml(html: string): string {
  let s = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<!\[if [^\]]*\]>|<!\[endif\]>/gi, '')
    .replace(DROP, '')
    // A link back to the top of the page means nothing in the app.
    .replace(/<a\b[^>]*href="#top"[^>]*>[\s\S]*?<\/a>/gi, '');
  // Numbered lists: the number is a separate circle on the website; put it before the item's text.
  s = s.replace(
    /<li\b[^>]*>\s*<span\b[^>]*aria-hidden="true"[^>]*>([^<]+)<\/span>([\s\S]*?)<p\b([^>]*)>/gi,
    (_m, n: string, between: string, pAttrs: string) => `<li>${between}<p${pAttrs}><b>${n.trim()}</b> `,
  );
  // Couplets: the two halves are side by side on the website; one per line here.
  s = s.replace(/<p\b([^>]*\bclass="[^"]*\bflex\b[^"]*"[^>]*)>([\s\S]*?)<\/p>/gi, (_m, attrs: string, inner: string) =>
    `<p${attrs}>${inner.replace(/<\/span>\s*<span\b/gi, '</span><br><span')}</p>`,
  );

  const out: string[] = [];
  for (const m of s.matchAll(TOKEN)) {
    const tok = m[0];
    if (tok.startsWith('<!--')) continue;
    const tag = m[1]?.toLowerCase();
    if (!tag) {
      out.push(escapeText(decodeEntities(tok)));
      continue;
    }
    if (!KEEP_TAGS.has(tag)) continue;
    if (tag === 'br') {
      out.push('<br>');
      continue;
    }
    if (tok.startsWith('</')) out.push(`</${tag}>`);
    else out.push(`<${tag}${keptAttrs(tag, m[2] ?? '')}>`);
  }
  return cleanHtml(out.join(''))
    .replace(/<(p|div|li|ol|ul|blockquote)>\s*<\/\1>/g, '')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

// ── page parts ───────────────────────────────────────────────────────────────

function imageOf(attrs: string): AboutImage | null {
  const src = attrOf(attrs, 'src') ?? '';
  let path = src;
  const q = /[?&]url=([^&]+)/.exec(src);
  if (q) {
    try {
      path = decodeURIComponent(q[1]!);
    } catch {
      path = q[1]!;
    }
  }
  const file = path.split(/[?#]/)[0]!.split('/').pop() ?? '';
  if (!/^[\w.-]+\.(?:jpe?g|png|webp)$/i.test(file)) return null;
  return {
    file,
    alt: attrOf(attrs, 'alt') ?? '',
    width: Number(attrOf(attrs, 'width')) || 0,
    height: Number(attrOf(attrs, 'height')) || 0,
  };
}

function images(html: string): AboutImage[] {
  const out: AboutImage[] = [];
  for (const m of html.matchAll(/<img\b([^>]*)>/gi)) {
    const img = imageOf(m[1] ?? '');
    if (img) out.push(img);
  }
  return out;
}

/** Texts of the paragraphs in `html` that start at or after `from`. */
function paragraphs(html: string, from = 0): string[] {
  return findAll(html, byTag('p'))
    .filter((p) => p.start >= from)
    .map((p) => text(p.inner))
    .filter(Boolean);
}

/** Heading (first h2/h3) and the body after it. */
function headedSection(id: string, el: Element): AboutSection {
  const h = find(el.inner, byTag('h3'));
  const body = h ? el.inner.slice(h.end) : el.inner;
  return {
    id,
    heading: text(h?.inner),
    headingHidden: h ? hasClass(h.attrs, 'sr-only') : false,
    html: cleanAboutHtml(body),
  };
}

export function parseAboutPage(html: string): AboutPage {
  const main = find(html, byTag('main'))?.inner ?? html;
  // The site wraps its page in a second <main>; the content is in the innermost one.
  const inner = find(main, byTag('main'))?.inner ?? main;

  // Intro: kicker, h1, paragraphs, stats, cover.
  const introSection = find(inner, (tag, attrs) => tag === 'section' && attrOf(attrs, 'aria-labelledby') === 'about-heading');
  const intro = introSection?.inner ?? '';
  const h1 = find(intro, byTag('h1'));
  const introPs = findAll(intro, byTag('p'));
  const kicker = h1 ? introPs.filter((p) => p.start < h1.start).map((p) => text(p.inner)) : [];
  const stats: AboutStat[] = [];
  const dl = find(intro, byTag('dl'));
  if (dl) {
    const dts = findAll(dl.inner, byTag('dt'));
    const dds = findAll(dl.inner, byTag('dd'));
    dts.forEach((dt, i) => stats.push({ label: text(dt.inner), value: text(dds[i]?.inner) }));
  }

  // Endorsements.
  const taqariz = find(inner, byId('taqariz'));
  const tHeader = taqariz ? find(taqariz.inner, byTag('header')) : undefined;
  const tList = taqariz ? find(taqariz.inner, byTag('ul')) : undefined;
  const items: AboutEndorsement[] = (tList ? findAll(tList.inner, byTag('li')) : []).map((li) => {
    const h3 = find(li.inner, byTag('h3'));
    const lines = paragraphs(li.inner, h3?.end ?? 0);
    return { heading: text(h3?.inner), lines, images: images(li.inner) };
  });
  const tSource = taqariz && tList ? paragraphs(taqariz.inner, tList.end) : [];

  // Muqaddima.
  const muq = find(inner, byId('muqaddima'));
  const mHeader = muq ? find(muq.inner, byTag('header')) : undefined;
  const sections = muq
    ? findAll(muq.inner, (tag, attrs) => tag === 'section' && /^muqaddima-\d+$/.test(attrOf(attrs, 'id') ?? '')).map((el) =>
        headedSection(attrOf(el.attrs, 'id')!, el),
      )
    : [];
  const refs = muq ? find(muq.inner, byId('muqaddima-references')) : undefined;

  // Part two and the explanations.
  const two = find(inner, byId('muqaddima-hissa-dom-section'));
  const twoHeader = two ? find(two.inner, byTag('header')) : undefined;
  const introduction = two ? find(two.inner, byId('muqaddima-hissa-dom')) : undefined;
  const explanations = two ? find(two.inner, byId('tawzih')) : undefined;
  const lastArticle = two ? findAll(two.inner, byTag('article')).pop() : undefined;
  const twoSource = two && lastArticle ? paragraphs(two.inner, lastArticle.end) : [];

  if (!h1 && sections.length === 0 && items.length === 0) {
    throw new Error('parseAboutPage: no About page content found (no h1, endorsements or مقدمہ sections)');
  }

  return {
    title: text(h1?.inner),
    kicker: kicker.join(' '),
    paragraphs: h1 ? paragraphs(intro, h1.end) : [],
    stats,
    cover: images(intro)[0] ?? null,
    endorsements: {
      id: 'taqariz',
      heading: text(tHeader ? find(tHeader.inner, byTag('h2'))?.inner : undefined),
      description: tHeader ? paragraphs(tHeader.inner).join(' ') : '',
      items,
      source: tSource.join(' '),
    },
    muqaddima: {
      id: 'muqaddima',
      heading: text(mHeader ? find(mHeader.inner, byTag('h2'))?.inner : undefined),
      description: mHeader ? paragraphs(mHeader.inner).join(' ') : '',
      sections,
      references: refs ? headedSection('muqaddima-references', refs) : null,
    },
    partTwo: {
      id: 'muqaddima-hissa-dom-section',
      heading: text(twoHeader ? find(twoHeader.inner, byTag('h2'))?.inner : undefined),
      description: twoHeader ? paragraphs(twoHeader.inner).join(' ') : '',
      introduction: introduction ? headedSection('muqaddima-hissa-dom', introduction) : null,
      explanations: explanations ? headedSection('tawzih', explanations) : null,
      source: twoSource.join(' '),
    },
  };
}
