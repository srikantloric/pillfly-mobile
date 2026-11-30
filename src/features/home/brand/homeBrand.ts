import type { ImageSourcePropType } from 'react-native';

/**
 * Home screen look, from Penpot "Pillfly V1.0" › "01 – Home · Universal 2".
 * Coordinates are in the design's units: a 390-wide board whose first 44 units are
 * the status bar.
 */
export const HOME_DESIGN = { width: 390, statusBarHeight: 44 } as const;

const BRAND_BLUE = '#215597';
const BRAND_TEAL = '#56B0A2';
const INK = '#10263B';
const MUTED = '#6E7F8D';

/** Screen background; the backdrop fades into it. */
export const HOME_PAGE_BACKGROUND = '#EEF5F5';

/** Brand gradient + decoration behind the header and hero ("Brand Theme BG", "Brand Decor"). */
export const HOME_BACKDROP = {
  height: 512,
  // Diagonal, bottom-left to top-right.
  gradient: {
    colors: [BRAND_BLUE, '#2F6B99', '#458F9E', BRAND_TEAL],
    locations: [0, 0.4, 0.72, 1],
    start: { x: 0, y: 1 },
    end: { x: 1, y: 0 },
  },
  // "Brand Fade": from y 342 to the bottom, blends the gradient into the page background.
  fade: { y: 342 },
  watermark: {
    image:
      require('@/assets/brand/pillfly-logo-blue.png') as ImageSourcePropType,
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
} as const;

export const HOME_HEADER_COLORS = {
  // Scrolled header: the brand gradient as it runs across the top of the backdrop.
  solidGradient: ['#2F6B99', '#458F9E', BRAND_TEAL],
  solidGradientLocations: [0, 0.54, 1],
  text: '#FFFFFF',
  textMuted: 'rgba(255, 255, 255, 0.85)',
  chipBackground: 'rgba(255, 255, 255, 0.2)',
  cartBackground: '#FFFFFF',
  cartBorder: '#DDE8EA',
  cartIcon: INK,
  badgeColors: [BRAND_BLUE, BRAND_TEAL],
  searchBackground: '#FFFFFF',
  searchBorder: '#C9DAEF',
  searchShadow: '0px 6px 18px rgba(31, 78, 150, 0.07)',
  searchIcon: '#2F6FA6',
  searchPlaceholder: MUTED,
  searchDivider: '#DDE8EA',
} as const;

/** Express delivery promise, shown on Home and in the cart. */
export const DELIVERY_ETA_MINUTES = 30;

/** "Delivery ETA Chip" next to the cart. */
export const HOME_DELIVERY_ETA = `${DELIVERY_ETA_MINUTES} min`;

export type HomeQuickPick = {
  label: string;
  /** Search query opened when the chip is tapped. */
  query: string;
  image: ImageSourcePropType;
};

/** "Promo / V12 Winged Medicine · Refined": the offer under the header. */
export const HOME_HERO = {
  tagLabel: `PILLFLY EXPRESS · ${HOME_DELIVERY_ETA.toUpperCase()}`,
  tagLogo:
    require('@/assets/brand/hero/pillfly-logo-white.png') as ImageSourcePropType,
  kicker: 'Flat',
  headline: '25% off',
  subline: 'Medicines that fly\nto your door',
  ctaLabel: 'Order Now',
  coupon: {
    prefix: 'Use code ',
    code: 'PILLFLY10',
    suffix: ' · extra 10% off',
  },
  quickPicks: [
    {
      label: 'Must Haves',
      query: 'health',
      image: require('@/assets/products/liveasy-karela-juice.png'),
    },
    {
      label: 'Diabetes Care',
      query: 'diabetes',
      image: require('@/assets/products/sugarfree-ensure-diabetes.png'),
    },
    {
      label: 'Vitamins',
      query: 'vitamin',
      image: require('@/assets/products/revital-shelcal.png'),
    },
    {
      label: 'Personal Care',
      query: 'personal',
      image: require('@/assets/products/cetaphil-lactacyd.png'),
    },
    {
      label: 'Devices',
      query: 'device',
      image: require('@/assets/products/onetouch-accuchek.png'),
    },
  ] as HomeQuickPick[],
  colors: {
    accent: BRAND_BLUE,
    ctaIconBackground: BRAND_TEAL,
    ink: INK,
    text: '#FFFFFF',
    textSoft: 'rgba(255, 255, 255, 0.9)',
    textMuted: 'rgba(255, 255, 255, 0.85)',
    textFaint: 'rgba(255, 255, 255, 0.8)',
    tagBackground: 'rgba(255, 255, 255, 0.16)',
    tagBorder: 'rgba(255, 255, 255, 0.25)',
    pickBorder: '#E1EAF0',
    thumbBackground: '#E3EEF6',
  },
} as const;

/**
 * Art behind the hero copy, in design units with y measured from the hero's top
 * (board y 176). The hero is 260 tall in the design.
 */
export const HOME_HERO_SCENE = {
  height: 260,
  distantCloud: {
    image:
      require('@/assets/brand/hero/cloud-distant.png') as ImageSourcePropType,
    x: 329,
    y: -1,
    width: 84,
    height: 56,
  },
  // Soft white radial light behind the winged kit ("Glow").
  glow: { cx: 287, cy: 93, r: 118, opacity: 0.3 },
  // Pale band where the sky meets the clouds ("Sky Haze").
  haze: { y: 176, height: 80, color: '207, 230, 240' },
  backClouds: {
    image:
      require('@/assets/brand/hero/clouds-back.png') as ImageSourcePropType,
    x: -34,
    y: 154,
    width: 490,
    height: 120,
  },
  kit: {
    image:
      require('@/assets/brand/hero/winged-medicine-kit.png') as ImageSourcePropType,
    x: 184,
    y: 16,
    width: 206,
    height: 162,
  },
  frontClouds: {
    image:
      require('@/assets/brand/hero/clouds-front.png') as ImageSourcePropType,
    x: 202,
    y: 136,
    width: 232,
    height: 132,
  },
  // Fly trail behind the kit: white streaks fading out to the left, tilted 14°.
  speedLines: [
    { cx: 181, cy: 113.5, width: 58, opacity: 0.9 },
    { cx: 175, cy: 127.5, width: 70, opacity: 0.75 },
    { cx: 186, cy: 141.5, width: 52, opacity: 0.6 },
  ],
  speedLineAngle: -14,
  sparkles: [
    { x: 202, y: 26, size: 10, opacity: 0.85 },
    { x: 364, y: 18, size: 7, opacity: 0.7 },
  ],
} as const;
