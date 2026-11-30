/**
 * Pillfly brand colours, from the design tokens in Penpot "Pillfly V1.0" (theme "Brand / Pillfly").
 *
 * - `palette` is the token set "Pillfly/Core": raw brand, neutral, tint and feedback colours.
 * - `colors` is the set "Pillfly/Semantic": the role each colour plays. Screens use these.
 *
 * tailwind.config.js mirrors both as `pillfly-*` classes; src/theme/__tests__/theme.test.ts
 * fails if the two drift apart.
 */
export const palette = {
  brand: {
    navy: '#215597',
    blue: '#2F6B99',
    mid: '#458F9E',
    teal: '#56B0A2',
    tealLight: '#A6E4D7',
    tealDeep: '#1F7F6E',
    mint: '#D4F1EA',
  },
  neutral: {
    0: '#FFFFFF',
    25: '#F6F9FA',
    50: '#F3F7F8',
    75: '#EEF5F5',
    100: '#EEF2F5',
    150: '#E6EDF1',
    200: '#DCE5EA',
    300: '#A3B1BC',
    400: '#97A5B1',
    500: '#7A8A97',
    600: '#6E7F8D',
    900: '#10263B',
  },
  tint: {
    navy: '#EAF0F8',
    teal: '#E4F4F0',
    sky: '#E6F2F7',
  },
  feedback: {
    danger: '#D64545',
    dangerTint: '#FDECEC',
    sale: '#E5484D',
    warning: '#D9590F',
    warningTint: '#FFF1DC',
  },
  social: {
    whatsapp: '#25D366',
  },
  overlay: {
    scrim: '#0B2442',
  },
} as const;

/** `#RRGGBB` plus an opacity, as an `rgba()` string. */
export function withAlpha(hex: string, alpha: number): string {
  const [red, green, blue] = [1, 3, 5].map(start =>
    parseInt(hex.slice(start, start + 2), 16),
  );
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export const colors = {
  // Text
  textPrimary: palette.neutral[900],
  textSecondary: palette.neutral[600],
  textMuted: palette.neutral[400],
  textInverse: palette.neutral[0],
  textBrand: palette.brand.navy,
  textSuccess: palette.brand.tealDeep,
  textDanger: palette.feedback.danger,

  // Backgrounds ("canvas" in Penpot is the default page background)
  surface: palette.neutral[0],
  background: palette.neutral[50],
  backgroundSubtle: palette.neutral[25],
  backgroundHome: palette.neutral[75],

  // Borders
  border: palette.neutral[150],
  divider: palette.neutral[100],
  borderStrong: palette.neutral[200],

  // Actions: navy for primary buttons and links, teal as the accent
  primary: palette.brand.navy,
  primaryTint: palette.tint.navy,
  accent: palette.brand.teal,
  accentTint: palette.tint.teal,

  // Icons
  icon: palette.neutral[900],
  iconMuted: palette.neutral[300],
  iconNavIdle: palette.neutral[500],

  // Feedback
  danger: palette.feedback.danger,
  dangerTint: palette.feedback.dangerTint,
  sale: palette.feedback.sale,
  warning: palette.feedback.warning,
  warningTint: palette.feedback.warningTint,
  /** Behind bottom sheets and dialogs. */
  scrim: withAlpha(palette.overlay.scrim, 0.5),

  // Older names, pointed at their brand roles so existing screens follow the brand.
  /** Solid header behind white text (store product lists). */
  brandTeal: palette.brand.tealDeep,
  sectionHeading: palette.brand.navy,
  promoRed: palette.feedback.danger,
  iconGreen: palette.brand.tealDeep,
  bannerCta: palette.brand.navy,

  // Text and shading over photos
  imageOverlay: withAlpha(palette.overlay.scrim, 0.35),
  onImageText: 'rgba(255, 255, 255, 0.95)',
  onImageTextMuted: 'rgba(255, 255, 255, 0.85)',
  onImageTextSubtle: 'rgba(255, 255, 255, 0.9)',
} as const;

/**
 * "Brand Theme BG": navy to teal, used on the login sky, the brand header and the main
 * call-to-action fills. Runs top-left to bottom-right unless a screen says otherwise.
 */
export const brandGradient = {
  colors: [
    palette.brand.navy,
    palette.brand.blue,
    palette.brand.mid,
    palette.brand.teal,
  ],
  locations: [0, 0.4, 0.72, 1],
} as const;

/**
 * Seasonal accents, from the Penpot "Season" themes. Universal matches the everyday brand;
 * the others recolour seasonal banners and stores.
 */
export const seasonColors = {
  universal: { primary: '#215597', secondary: '#56B0A2', tint: '#EAF0F8' },
  winter: { primary: '#174A97', secondary: '#5B98DF', tint: '#E8F1FC' },
  summer: { primary: '#EE6A1F', secondary: '#FFB547', tint: '#FFF1DC' },
  monsoon: { primary: '#0C6660', secondary: '#3EA697', tint: '#E2F4F1' },
} as const;

export type Season = keyof typeof seasonColors;
