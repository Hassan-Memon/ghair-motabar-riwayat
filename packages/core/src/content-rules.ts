/**
 * Rules the snapshot builder applies to the website's data. Pure, so they are tested here;
 * the builder in @tehqeqat/content only fetches and calls them.
 */

/** The website's ruling categories, in the order its filters list them. */
export const RULING_CATEGORIES = ['fabricated', 'very-weak', 'no-chain', 'other'] as const;
export type RulingCategory = (typeof RULING_CATEGORIES)[number];

export function isRulingCategory(value: unknown): value is RulingCategory {
  return typeof value === 'string' && (RULING_CATEGORIES as readonly string[]).includes(value);
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * The ruling as HTML for the `hukm_html` column. The website used to send it as HTML (`hukm`);
 * it now sends plain text (`ruling_text`). The HTML wins when both exist, because it keeps the
 * fonts. Plain text is escaped and kept word for word, one paragraph per line.
 */
export function rulingHtml(hukmHtml: string | null | undefined, rulingText: string | null | undefined): string | null {
  if (hukmHtml?.trim()) return hukmHtml;
  const text = rulingText?.trim();
  if (!text) return null;
  return text
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('');
}

/**
 * True on the one day in every `days` when this item is re-downloaded even though its
 * `updated_at` did not change. The website can edit fields without touching `updated_at`;
 * this picks such edits up within a week while spreading the extra requests evenly over the
 * nights (about a seventh of the items each night), never all at once.
 */
export function isDueForRefresh(key: string, now: Date, days = 7): boolean {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const day = Math.floor(now.getTime() / 86_400_000);
  return (h >>> 0) % days === day % days;
}

export interface RulingCheckRow {
  slug: string;
  hukm_html: string | null;
  ruling_category: string | null;
}

/**
 * Problems that must stop a snapshot from being published: rulings gone missing (the website
 * renamed a field once and nothing noticed), or a ruling category the app has no label for.
 * `minRulingShare` is the share of narrations that must have a ruling; on 11 Dec 2026 it was
 * 956 of 961.
 */
export function checkRulings(rows: RulingCheckRow[], minRulingShare = 0.9): string[] {
  const problems: string[] = [];
  if (!rows.length) return ['no narrations'];
  const withRuling = rows.filter((r) => r.hukm_html).length;
  if (withRuling / rows.length < minRulingShare) {
    problems.push(`only ${withRuling} of ${rows.length} narrations have a ruling (need ${Math.round(minRulingShare * 100)}%)`);
  }
  const unknown = [...new Set(rows.map((r) => r.ruling_category).filter((c) => c !== null && !isRulingCategory(c)))];
  if (unknown.length) problems.push(`unknown ruling categories: ${unknown.join(', ')}`);
  return problems;
}
