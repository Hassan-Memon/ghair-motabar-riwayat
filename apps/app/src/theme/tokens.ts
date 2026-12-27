import { Platform, type ViewStyle } from 'react-native';

/**
 * The one source of visual values. No colour, size or font name appears outside this file.
 * Design v2 (docs/design/v2): white pages, deep teal, colour kept for rulings and book covers.
 */

export const palette = {
  light: {
    background: '#FFFFFF',
    surface: '#F0F4F3',
    surfaceSunken: '#E3EAE8',
    raised: '#FFFFFF',
    text: '#10211F',
    textSecondary: '#4B5E5C',
    textMuted: '#536664',
    separator: '#DDE5E3',
    primary: '#0C6560',
    primaryText: '#FFFFFF',
    primarySoft: '#DCEFEB',
    primarySoftText: '#0A4F4B',
    highlight: '#FFE08A',
    highlightText: '#10211F',
    footnote: '#8A5D0C',
    danger: '#B42318',
    overlay: 'rgba(4, 24, 26, 0.7)',
    hero: '#0B3D47',
    heroText: '#FFFFFF',
    heroAccent: '#F0D08C',
    rulingFabricated: '#A92A22',
    rulingVeryWeak: '#93500A',
    rulingNoChain: '#33587C',
    rulingOther: '#5D5A52',
  },
  /** Light on warm paper, for long reading. */
  paper: {
    background: '#F7EFDC',
    surface: '#EEE3C9',
    surfaceSunken: '#E4D6B6',
    raised: '#FCF6E8',
    text: '#2B2214',
    textSecondary: '#5C5139',
    textMuted: '#5C5139',
    separator: '#DFD1B0',
    primary: '#0A5753',
    primaryText: '#FFFFFF',
    primarySoft: '#DDE0C3',
    primarySoftText: '#0A4642',
    highlight: '#FFE08A',
    highlightText: '#10211F',
    footnote: '#7A500A',
    danger: '#B42318',
    overlay: 'rgba(4, 24, 26, 0.7)',
    hero: '#0B3D47',
    heroText: '#FFFFFF',
    heroAccent: '#F0D08C',
    rulingFabricated: '#A92A22',
    rulingVeryWeak: '#824608',
    rulingNoChain: '#33587C',
    rulingOther: '#57503F',
  },
  dark: {
    background: '#0B1517',
    surface: '#152427',
    surfaceSunken: '#1F3236',
    raised: '#27403F',
    text: '#EAF2EF',
    textSecondary: '#A5B9B5',
    textMuted: '#97ACA8',
    separator: '#26393D',
    primary: '#7DD0C4',
    primaryText: '#062A27',
    primarySoft: '#17403D',
    primarySoftText: '#A6E3DA',
    highlight: '#6B5310',
    highlightText: '#FFF6DA',
    footnote: '#E3BD72',
    danger: '#F97066',
    overlay: 'rgba(0, 0, 0, 0.6)',
    hero: '#0B3D47',
    heroText: '#FFFFFF',
    heroAccent: '#F0D08C',
    rulingFabricated: '#F59D94',
    rulingVeryWeak: '#F0B968',
    rulingNoChain: '#A9C8EA',
    rulingOther: '#C4BFB1',
  },
} as const;

export type ColorName = keyof (typeof palette)['light'];
export type Colors = Record<ColorName, string>;

/** A ruling category's colour. Always shown beside its label, never alone. */
export function rulingColor(ruling: string | null | undefined): ColorName {
  if (ruling === 'fabricated') return 'rulingFabricated';
  if (ruling === 'very-weak') return 'rulingVeryWeak';
  if (ruling === 'no-chain') return 'rulingNoChain';
  return 'rulingOther';
}

/** Binding colours of the books, in the website's order: a part is known by its colour. */
export const bindings = [
  '#0F5C5A', '#7D2433', '#27477A', '#5C6420', '#8A4A17', '#4B3270', '#1D6A48', '#96352A', '#23586F',
  '#6D4A2B', '#6B2358', '#33513A', '#3D4A9A', '#80600F', '#2C3A42', '#5A2B22', '#1B4A63',
] as const;

/** Spacing rhythm: row < card < section. */
export const space = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 12, lg: 16, xl: 22, pill: 999 } as const;

/** Font families as registered with expo-font (see fonts.ts). */
export const fontFamily = {
  jameel: 'JameelNooriNastaleeq',
  mehr: 'MehrNastaliq',
  arabic: 'Bashar',
  arabicFallback: 'NotoNaskhArabic',
} as const;

/**
 * Nastaliq stacks its letters high and low, so it needs far more line height than Latin
 * text; too little and Android clips the top of the first line.
 */
/**
 * Cap on the phone's own font-size setting. Text still grows for readers who need it, but the
 * largest Android setting (2×) would push Nastaliq lines out of chips, tabs and headers; the
 * reading text has its own size control in the app on top of this.
 */
export const maxFontScale = 1.6;

export const lineHeightFactor = { jameel: 1.95, mehr: 1.8, arabic: 1.7, ui: 1.5 } as const;

/** Smallest Nastaliq size: its dots and joins blur below this. */
export const minNastaliqSize = 15;

/** Base sizes before the reader's text scale. */
export const typeScale = {
  caption: 15,
  body: 17,
  reading: 19,
  lead: 20,
  title: 22,
  headline: 28,
  display: 30,
} as const;

export const motion = { fast: 120, normal: 220 } as const;

/** The shadow of a book standing on the shelf; nothing else is raised. */
export const elevation = {
  book: { boxShadow: '0 6px 12px rgba(6, 28, 32, 0.24)' },
} as const;

/** iOS's smooth («continuous») corners; other platforms ignore the key, and web would pass it on. */
export const smoothCorners: ViewStyle = Platform.OS === 'ios' ? { borderCurve: 'continuous' } : {};

/** Content never stretches wider than this on tablets and desktop. */
export const maxContentWidth = 760;
