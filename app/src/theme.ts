/**
 * Theme built from brand/tokens.json — the only source of colours, type, spacing and radii.
 * Never hard-code a value here or in components that isn't derived from the tokens file.
 */
import type { TextStyle } from 'react-native';

import tokens from '../../brand/tokens.json';

type ColorName =
  | 'bg'
  | 'surface-1'
  | 'surface-2'
  | 'line'
  | 'ink'
  | 'muted'
  | 'accent'
  | 'accent-ink'
  | 'success'
  | 'warning'
  | 'plate-chest'
  | 'plate-back'
  | 'plate-legs'
  | 'plate-shoulders'
  | 'plate-arms'
  | 'plate-off'
  | 'brand-teal'
  | 'brand-blue'
  | 'brand-violet'
  | 'brand-navy';

const px = (v: string) => parseFloat(v);

function color(name: ColorName): string {
  const t = tokens.color.tokens.find((c) => c.name === name);
  if (!t) throw new Error(`Missing colour token: ${name}`);
  return t.value.dark;
}

function token(list: { name: string; value: string }[], name: string): number {
  const t = list.find((x) => x.name === name);
  if (!t) throw new Error(`Missing token: ${name}`);
  return px(t.value);
}

export const colors = {
  bg: color('bg'),
  surface1: color('surface-1'),
  surface2: color('surface-2'),
  line: color('line'),
  ink: color('ink'),
  muted: color('muted'),
  accent: color('accent'),
  accentInk: color('accent-ink'),
  success: color('success'),
  warning: color('warning'),
  plateOff: color('plate-off'),
} as const;

export const plateColors = {
  chest: color('plate-chest'),
  back: color('plate-back'),
  legs: color('plate-legs'),
  shoulders: color('plate-shoulders'),
  arms: color('plate-arms'),
} as const;

/** Logo colours. Supporting tones only: never on plates, never a second action colour. */
export const brand = {
  teal: color('brand-teal'),
  blue: color('brand-blue'),
  violet: color('brand-violet'),
  navy: color('brand-navy'),
} as const;

export type LookId = 'A' | 'B';

/**
 * Two looks to compare on the iPhone (docs/prompts/02-design-pass.md).
 * A (default, subtle): a navy glow behind the logo; cards and rows keep their neutral surfaces.
 * B (bolder): a teal → blue → violet glow, a blue-tinted card edge, and the earned-weight chip
 * and Save button carry the logo gradient. Teal stays the only action colour in both.
 */
export interface Look {
  id: LookId;
  /** Colours of the glow behind the Home header, top to bottom (fades into bg). */
  headerGlow: readonly [string, string, ...string[]];
  /** Border of cards and list rows. */
  cardBorder: string;
  /** Fill of the primary (Save) button: one colour, or a left → right gradient. */
  action: readonly [string, ...string[]];
  /** The "earned it ▲" chip: border and text colours. */
  earned: { border: string; fill: string; text: string };
}

export const looks: Record<LookId, Look> = {
  A: {
    id: 'A',
    headerGlow: [withAlpha(brand.navy, 1), withAlpha(brand.navy, 0.5), withAlpha(color('bg'), 0)],
    cardBorder: color('line'),
    action: [color('accent')],
    earned: { border: withAlpha(color('accent'), 0.45), fill: withAlpha(color('accent'), 0.14), text: color('accent') },
  },
  B: {
    id: 'B',
    headerGlow: [withAlpha(brand.teal, 0.22), withAlpha(brand.blue, 0.18), withAlpha(brand.violet, 0.12), withAlpha(color('bg'), 0)],
    cardBorder: withAlpha(brand.blue, 0.28),
    action: [brand.teal, brand.blue],
    earned: { border: withAlpha(brand.violet, 0.6), fill: withAlpha(brand.blue, 0.16), text: color('accent') },
  },
};

export const space = {
  s1: token(tokens.spacing.tokens, 'space-1'),
  s2: token(tokens.spacing.tokens, 'space-2'),
  s3: token(tokens.spacing.tokens, 'space-3'),
  s4: token(tokens.spacing.tokens, 'space-4'),
  s5: token(tokens.spacing.tokens, 'space-5'),
} as const;

export const radius = {
  sm: token(tokens.radius.tokens, 'radius-sm'),
  md: token(tokens.radius.tokens, 'radius-md'),
  lg: token(tokens.radius.tokens, 'radius-lg'),
  pill: token(tokens.radius.tokens, 'radius-pill'),
} as const;

export const size = {
  tapMin: token(tokens.size.tokens, 'tap-min'),
  reelRow: token(tokens.size.tokens, 'reel-row'),
  saveHeight: token(tokens.size.tokens, 'save-height'),
} as const;

/** Font family names registered by expo-font in the root layout. */
export const fontFiles = {
  display600: 'BarlowCondensed_600SemiBold',
  display700: 'BarlowCondensed_700Bold',
  sans400: 'Inter_400Regular',
  sans600: 'Inter_600SemiBold',
} as const;

function familyFor(family: string, weight: number): string {
  if (family === 'display') return weight >= 700 ? fontFiles.display700 : fontFiles.display600;
  return weight >= 600 ? fontFiles.sans600 : fontFiles.sans400;
}

/** Line height in tokens is either a multiplier ("1.05") or pixels ("48px"). */
function lineHeight(value: string, fontSize: number): number {
  return value.endsWith('px') ? px(value) : Math.round(parseFloat(value) * fontSize);
}

type StyleName = 'title' | 'reel-active' | 'stat' | 'heading' | 'button' | 'body' | 'label' | 'small';

function textStyle(name: StyleName): TextStyle {
  for (const group of tokens.type.groups) {
    const s = group.styles.find((x) => x.name === name);
    if (s) {
      const fontSize = px(s.fontSize);
      return {
        fontFamily: familyFor(group.family, s.fontWeight),
        fontSize,
        lineHeight: lineHeight(s.lineHeight, fontSize),
      };
    }
  }
  throw new Error(`Missing type token: ${name}`);
}

export const type = {
  title: textStyle('title'),
  reelActive: textStyle('reel-active'),
  stat: textStyle('stat'),
  heading: textStyle('heading'),
  button: textStyle('button'),
  body: textStyle('body'),
  label: textStyle('label'),
  small: textStyle('small'),
} as const;

/** Inactive reel rows: the stat size in the display face, muted (matches the legacy reel). */
export const reelInactive: TextStyle = { ...type.stat, fontFamily: fontFiles.display600 };

/** A token colour with alpha, for tints of a token (e.g. the accent band behind the reels). */
export function withAlpha(hex: string, alpha: number): string {
  const a = Math.round(Math.min(1, Math.max(0, alpha)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${a}`;
}
