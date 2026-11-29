import type { ImageSourcePropType } from 'react-native';

/**
 * Login look, from Penpot "Pillfly V1.0" › "00 – Login" and "00 – Login · OTP".
 * Art coordinates are design units on a 390-wide board whose first 44 units are the
 * status bar.
 */
export const LOGIN_DESIGN = { width: 390, statusBarHeight: 44 } as const;

export const LOGIN_COLORS = {
  brandBlue: '#215597',
  brandTeal: '#56B0A2',
  teal: '#458F9E',
  ink: '#10263B',
  muted: '#6E7F8D',
  placeholder: '#9AA8B4',
  divider: '#D6E3EA',
  fieldBorder: '#CFE0E6',
  otpBox: '#F4F8FA',
  mint: '#E2F2EE',
  blueTint: '#E6EEF8',
  trustFill: '#F3F8F9',
  trustBorder: '#E3EDF1',
  trustDivider: '#DCE7EC',
  closeFill: '#EEF5F5',
  error: '#C53B3B',
  scrim: 'rgba(11, 36, 66, 0.5)',
  white: '#FFFFFF',
} as const;

/** "Brand Theme BG" and the CTA fill share these stops. */
export const LOGIN_GRADIENT = {
  colors: ['#215597', '#2F6B99', '#458F9E', '#56B0A2'],
  locations: [0, 0.4, 0.72, 1],
} as const;

/** Soft round fill behind the trust and OTP icons: mint at bottom-left, blue at top-right. */
export const LOGIN_ICON_TINT = [LOGIN_COLORS.mint, LOGIN_COLORS.blueTint];

/** Focus ring around the phone field and the active OTP box. */
export const LOGIN_FOCUS_RING = '0px 0px 0px 4px rgba(86, 176, 162, 0.15)';
export const LOGIN_ERROR_RING = '0px 0px 0px 4px rgba(197, 59, 59, 0.12)';

export const LOGIN_ART = {
  logo: require('@/assets/brand/login/pillfly-logo-white.png') as ImageSourcePropType,
  /** The sky runs from the top of the board to y 440, where the white form takes over. */
  backdropHeight: 440,
  watermark: {
    image: require('@/assets/brand/pillfly-logo-blue.png') as ImageSourcePropType,
    x: 226,
    y: -34,
    width: 196,
    height: 220,
    opacity: 0.14,
  },
  circles: [
    { x: -90, y: 230, size: 260, opacity: 0.06 },
    { x: 250, y: 300, size: 200, opacity: 0.05 },
  ],
  glow: { x: 35, y: 122, width: 320, height: 190, opacity: 0.16 },
  kit: {
    image: require('@/assets/brand/login/winged-box.webp') as ImageSourcePropType,
    x: 9,
    y: 122,
    width: 372,
    height: 175,
  },
  /** Fades from clear to solid white; the form's title sits on its bottom 36 units. */
  clouds: {
    image: require('@/assets/brand/login/cloud-band.webp') as ImageSourcePropType,
    y: 230,
    height: 210,
    formOverlap: 36,
  },
  sparkles: [
    { x: 104, y: 112, size: 9, opacity: 0.9 },
    { x: 290, y: 104, size: 8, opacity: 0.8 },
    { x: 24, y: 236, size: 7, opacity: 0.6 },
    { x: 356, y: 228, size: 8, opacity: 0.55 },
    { x: 196, y: 92, size: 6, opacity: 0.5 },
  ],
} as const;

/** Four-point star with curved sides, in a 10 × 10 box. */
export const SPARKLE_PATH =
  'M5 0C5.25 3 7 4.75 10 5C7 5.25 5.25 7 5 10C4.75 7 3 5.25 0 5C3 4.75 4.75 3 5 0Z';

/** Seconds before "Resend OTP" becomes available. */
export const OTP_RESEND_SECONDS = 30;
export const OTP_LENGTH = 6;
