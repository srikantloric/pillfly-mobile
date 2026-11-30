import { Platform, type TextStyle } from 'react-native';

/**
 * App font family: "Plus Jakarta Sans", the Penpot token font.family.base. Applied to every
 * Text/TextInput by `@/components/ui/Text`; weights come from `fontWeight` / Tailwind
 * `font-*` classes (400-800 bundled).
 *
 * Android: registered in MainApplication.kt from res/font/plus_jakarta_sans.xml.
 * iOS: not bundled yet. Add the .ttf files from android/app/src/main/res/font to the
 * Xcode project and list them under UIAppFonts in Info.plist, then use the same
 * family name here. Until then iOS keeps the system font.
 */
export const APP_FONT_FAMILY: string | undefined = Platform.select({
  android: 'Plus Jakarta Sans',
  default: undefined,
});

/** Type scale from Penpot "Pillfly V1.0" › Pillfly/Core. */
export const fontSize = {
  '3xs': 9,
  '2xs': 10,
  xs: 11,
  sm: 12,
  md: 13,
  base: 14,
  lg: 15,
  xl: 16,
  '2xl': 18,
  '3xl': 20,
  '4xl': 22,
  '5xl': 24,
  '6xl': 26,
  '7xl': 28,
  '8xl': 32,
  '9xl': 40,
} as const;

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
} as const;

export const letterSpacing = {
  tight: -0.3,
  snug: -0.2,
  normal: 0,
  wide: 0.4,
  wider: 1,
} as const;

function textStyle(
  size: number,
  weight: keyof typeof fontWeight,
  tracking: keyof typeof letterSpacing,
  lineHeightRatio: number,
  textTransform?: TextStyle['textTransform'],
): TextStyle {
  return {
    fontSize: size,
    fontWeight: fontWeight[weight],
    letterSpacing: letterSpacing[tracking],
    lineHeight: Math.round(size * lineHeightRatio),
    ...(textTransform ? { textTransform } : null),
  };
}

/**
 * Text styles from Penpot "Pillfly V1.0" › Pillfly/Semantic. Spread into a style, or use the
 * matching Tailwind class (`text-title`, `text-body-sm`, …), which sets the same size,
 * weight, line height and tracking.
 */
export const textStyles = {
  display: textStyle(fontSize['6xl'], 'extrabold', 'tight', 1.2),
  headline: textStyle(fontSize['4xl'], 'extrabold', 'tight', 1.25),
  title: textStyle(fontSize['2xl'], 'extrabold', 'snug', 1.3),
  titleSm: textStyle(fontSize.xl, 'extrabold', 'snug', 1.3),
  bodyLg: textStyle(fontSize.lg, 'semibold', 'normal', 1.4),
  bodyStrong: textStyle(fontSize.base, 'bold', 'normal', 1.4),
  body: textStyle(fontSize.base, 'medium', 'normal', 1.45),
  bodySm: textStyle(fontSize.md, 'medium', 'normal', 1.45),
  label: textStyle(fontSize.sm, 'semibold', 'normal', 1.35),
  labelCaps: textStyle(fontSize.sm, 'bold', 'wider', 1.3, 'uppercase'),
  caption: textStyle(fontSize.xs, 'semibold', 'normal', 1.3),
  micro: textStyle(fontSize['2xs'], 'bold', 'wide', 1.2),
} as const;
