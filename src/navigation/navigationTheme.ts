import { DefaultTheme, type Theme } from '@react-navigation/native';

import { APP_FONT_FAMILY } from '@/theme/typography';

/**
 * React Navigation draws its own text (tab labels, header titles), which doesn't go
 * through our Text wrapper, so the app font is applied through the theme instead.
 */
export const navigationTheme: Theme = APP_FONT_FAMILY
  ? {
      ...DefaultTheme,
      fonts: {
        regular: { fontFamily: APP_FONT_FAMILY, fontWeight: '400' },
        medium: { fontFamily: APP_FONT_FAMILY, fontWeight: '500' },
        bold: { fontFamily: APP_FONT_FAMILY, fontWeight: '600' },
        heavy: { fontFamily: APP_FONT_FAMILY, fontWeight: '700' },
      },
    }
  : DefaultTheme;
