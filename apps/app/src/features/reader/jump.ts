/** The section chosen in the contents sheet, for the reader to scroll to once it is back in view. */
let chosen: { slug: string; section: number } | null = null;

export function requestJump(slug: string, section: number) {
  chosen = { slug, section };
}

/** The section asked for in this narration, once; null when there is none. */
export function takeJump(slug: string): number | null {
  if (chosen?.slug !== slug) return null;
  const { section } = chosen;
  chosen = null;
  return section;
}
