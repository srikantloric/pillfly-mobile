import { Platform } from 'react-native';

/**
 * App font family. Applied to every Text/TextInput by `@/components/ui/Text`;
 * weights come from `fontWeight` / Tailwind `font-*` classes (400-800 bundled).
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
