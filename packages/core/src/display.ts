/**
 * Spacing for the app's own Urdu strings (counts, labels), never for stored content.
 *
 * The Urdu interface font (Mehr Nastaliq) draws a space 0.5 px wide at 14 px. Between Urdu
 * words the letter shapes keep them apart, but next to a number or a Latin word the space all
 * but vanishes: «۹۶۱ روایات» reads as «۹۶۱روایات», «PDF ص» as «PDFص». A four-per-em space (U+2005, a quarter of the font size,
 * like a Latin space; drawn by the fallback font) keeps them apart and still allows a line break.
 */
const DIGIT_OR_LATIN = '[0-9A-Za-z\u0660-\u0669\u06F0-\u06F9]';
const NEXT_TO = new RegExp(`(?<=${DIGIT_OR_LATIN}) | (?=${DIGIT_OR_LATIN})`, 'g');

export function widenNarrowSpaces(text: string): string {
  return text.replace(NEXT_TO, '\u2005');
}

/** Digits in Urdu shapes, for numbers the app draws beside Urdu content (footnote marks, list numbers). */
export function toUrduDigits(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]!);
}

/**
 * A series part's short name as its title gives it, in brackets: «غیر معتبر روایات کا فنی جائزہ
 * (حصہ پنجم)» → «حصہ پنجم». Null when the title has no brackets (the تعاقب books).
 */
export function bookShortName(name: string): string | null {
  return /\(([^)]+)\)\s*$/.exec(name)?.[1]?.trim() || null;
}

/** A series part's title without its bracketed part: «غیر معتبر روایات کا فنی جائزہ». */
export function seriesName(name: string): string {
  return name.replace(/\s*\([^)]*\)\s*$/, '').trim();
}
