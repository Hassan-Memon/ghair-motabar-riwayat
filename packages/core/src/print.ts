import type { Block, Run, Script } from './richtext';

/**
 * A narration as a self-contained HTML fragment for printing (desktop and web). Built from the
 * parsed runs, never from the stored HTML, and every piece of text is escaped, so nothing from
 * the content can become markup or script. Fonts are given by family name: the page that
 * prints it has already loaded them.
 */

export interface PrintableNarration {
  titleBlocks: readonly Block[];
  /** The ruling line, already with its «حکم:» label where the text lacks one. */
  ruling: string | null;
  book: string;
  chapter: string | null;
  pdfLabel: string | null;
  sections: readonly { heading: string; blocks: readonly Block[] }[];
  referencesHeading: string;
  referenceBlocks: readonly Block[];
  /** The narration on the website, printed at the end. */
  url: string;
  /** Lines under the title as the website shows them (who reviewed it, when it was published). */
  credits?: readonly string[];
}

/**
 * Joins the meta line. Not «·»: beside Urdu digits («PDF ص ۳۹۸») it reads as the digit zero.
 */
const META_SEPARATOR = '، ';

export interface PrintFonts {
  urdu: string;
  arabic: string;
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&${{ '&': 'amp', '<': 'lt', '>': 'gt', '"': 'quot', "'": '#39' }[c]};`);
}

const family = (script: Script, fonts: PrintFonts) =>
  script === 'arabic' ? fonts.arabic : script === 'latin' ? 'serif' : fonts.urdu;

/** CSS font-family value: the family quoted, with a generic fallback. */
const fontValue = (name: string) => (name === 'serif' ? 'serif' : `"${name.replace(/["\\]/g, '')}", serif`);

function run(r: Run, fonts: PrintFonts): string {
  const style = [`font-family:${fontValue(family(r.script, fonts))}`];
  if (r.bold) style.push('font-weight:bold');
  if (r.italic) style.push('font-style:italic');
  if (r.underline) style.push('text-decoration:underline');
  const text = escapeHtml(r.text);
  const lang = r.script === 'arabic' ? 'ar' : r.script === 'latin' ? 'en' : 'ur';
  const inner = r.sup ? `<sup>${text}</sup>` : text;
  return `<span lang="${lang}" style="${escapeHtml(style.join(';'))}">${inner}</span>`;
}

function blocks(list: readonly Block[], fonts: PrintFonts, cls = ''): string {
  return list
    .map((b) => `<p class="${b.heading ? 'h' : cls}">${b.runs.map((r) => run(r, fonts)).join('')}</p>`)
    .join('\n');
}

export function printableNarrationHtml(n: PrintableNarration, fonts: PrintFonts): string {
  const urdu = `font-family:${fontValue(fonts.urdu)}`;
  const meta = [n.book, n.chapter, n.pdfLabel].filter((x): x is string => !!x).map(escapeHtml).join(META_SEPARATOR);
  const parts = [
    `<article dir="rtl" lang="ur" style="${escapeHtml(urdu)}">`,
    `<header class="title">${blocks(n.titleBlocks, fonts)}</header>`,
    n.ruling ? `<p class="ruling">${escapeHtml(n.ruling)}</p>` : '',
    `<p class="meta">${meta}</p>`,
    ...(n.credits ?? []).map((c) => `<p class="meta">${escapeHtml(c)}</p>`),
    ...n.sections.map(
      (s) =>
        `<section>${s.heading ? `<h2>${escapeHtml(s.heading)}</h2>` : ''}\n${blocks(s.blocks, fonts)}</section>`,
    ),
    n.referenceBlocks.length
      ? `<section class="refs"><h2>${escapeHtml(n.referencesHeading)}</h2>\n${blocks(n.referenceBlocks, fonts)}</section>`
      : '',
    `<footer dir="ltr">${escapeHtml(n.url)}</footer>`,
    '</article>',
  ];
  return parts.filter(Boolean).join('\n');
}

const blockText = (list: readonly Block[]) => list.map((b) => b.runs.map((r) => r.text).join('')).join('\n');

/**
 * The same narration as plain text, for «کاپی» (copy the whole research): title, ruling,
 * book line, credits, every section under its heading, the references, the link. The text
 * is the parsed text exactly; only headings and blank lines are added between parts.
 */
export function narrationPlainText(n: PrintableNarration): string {
  const meta = [n.book, n.chapter, n.pdfLabel].filter((x): x is string => !!x).join(META_SEPARATOR);
  const parts = [
    blockText(n.titleBlocks),
    n.ruling ?? '',
    meta,
    (n.credits ?? []).join('\n'),
    ...n.sections.map((s) => [s.heading, blockText(s.blocks)].filter(Boolean).join('\n')),
    n.referenceBlocks.length ? `${n.referencesHeading}\n${blockText(n.referenceBlocks)}` : '',
    n.url,
  ];
  return parts
    .map((p) => p.trim())
    .filter(Boolean)
    .join('\n\n');
}

/** Print styles for the fragment above; everything else on the page is hidden while printing. */
export const PRINT_CSS = `
@media screen { #print-root { display: none; } }
@media print {
  body > *:not(#print-root) { display: none !important; }
  #print-root { display: block; color: #000; background: #fff; }
  #print-root article { font-size: 13pt; line-height: 2.1; }
  #print-root .title { font-size: 16pt; }
  #print-root .ruling { font-weight: bold; }
  #print-root .meta, #print-root footer { font-size: 10pt; color: #444; }
  #print-root h2, #print-root .h { font-size: 13pt; font-weight: bold; margin: 1.2em 0 0.3em; break-after: avoid; }
  #print-root .refs { font-size: 10.5pt; border-top: 1px solid #999; margin-top: 1.5em; }
  #print-root p { margin: 0 0 0.4em; }
  @page { margin: 18mm 16mm; }
}
`;
