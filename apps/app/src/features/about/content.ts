import { findFootnote, parseRichText, type AboutPage, type Block } from '@tehqeqat/core';

import data from '@/assets/about/about.json';

/**
 * The website's About page, saved once on 12 Dec 2026 and parsed by `parseAboutPage`
 * (`npm run content:about`). It is not in the API and is never fetched again.
 */
export const aboutPage: AboutPage = data;

/** The page's images, bundled beside the JSON (keys are the file names the JSON uses). */
export const aboutImages: Readonly<Record<string, number>> = {
  'cover.jpg': require('@/assets/about/cover.jpg'),
  'taqriz-saleemullah-khan.jpg': require('@/assets/about/taqriz-saleemullah-khan.jpg'),
  'taqriz-noor-ul-bashar-1.jpg': require('@/assets/about/taqriz-noor-ul-bashar-1.jpg'),
  'taqriz-noor-ul-bashar-2.jpg': require('@/assets/about/taqriz-noor-ul-bashar-2.jpg'),
};

let references: Block[] | null = null;

/** The reference a footnote mark in the مقدمہ points at. */
export function aboutFootnote(id: string): Block[] {
  references ??= parseRichText(aboutPage.muqaddima.references?.html);
  return findFootnote(references, id);
}
