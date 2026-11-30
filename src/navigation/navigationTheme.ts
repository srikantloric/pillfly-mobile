import { DefaultTheme, type Theme } from '@react-navigation/native';

import { colors } from '@/theme/colors';
import { APP_FONT_FAMILY } from '@/theme/typography';

/**
 * React Navigation draws its own screen backgrounds and text (tab labels, header titles),
 * which don't go through our theme or Text wrapper, so the brand colours and app font are
 * applied here.
 */
export const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.textPrimary,
    border: colors.border,
    notification: colors.danger,
  },
  fonts: APP_FONT_FAMILY
    ? {
        regular: { fontFamily: APP_FONT_FAMILY, fontWeight: '400' },
        medium: { fontFamily: APP_FONT_FAMILY, fontWeight: '500' },
        bold: { fontFamily: APP_FONT_FAMILY, fontWeight: '600' },
        heavy: { fontFamily: APP_FONT_FAMILY, fontWeight: '700' },
      }
    : DefaultTheme.fonts,
};
