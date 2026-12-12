import { widenNarrowSpaces } from '@tehqeqat/core';

/**
 * The website's contact details and feedback form, as its footer gives them (12 Dec 2026).
 * Not in the API, so they are kept here; check the website's footer before each release.
 */
export const CONTACT = {
  phone: '+923423210056',
  phoneDisplay: '+92 342 3210056',
  email: 'tehqeqatehadees@gmail.com',
  feedbackForm: 'https://docs.google.com/forms/d/e/1FAIpQLSfSPDvElyjVbHgQNT_tUNWmmZnpF37mQgqhOqPUSWcBI-hAJQ/viewform',
} as const;

/**
 * Keeps a phone number or address left-to-right inside right-to-left text, with spaces the
 * Urdu font does not shrink to nothing.
 */
export const ltr = (s: string) => `\u2066${widenNarrowSpaces(s)}\u2069`;
