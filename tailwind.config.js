/**
 * Pillfly brand tokens from Penpot "Pillfly V1.0". Mirrors src/theme (colors.ts and
 * typography.ts); src/theme/__tests__/theme.test.ts fails if the two drift apart.
 */

// Pillfly/Core
const brand = {
  navy: '#215597',
  blue: '#2F6B99',
  mid: '#458F9E',
  teal: '#56B0A2',
  'teal-light': '#A6E4D7',
  'teal-deep': '#1F7F6E',
  mint: '#D4F1EA',
};
const neutral = {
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
};
const tint = {
  navy: '#EAF0F8',
  teal: '#E4F4F0',
  sky: '#E6F2F7',
};
const feedback = {
  danger: '#D64545',
  'danger-tint': '#FDECEC',
  sale: '#E5484D',
  warning: '#D9590F',
  'warning-tint': '#FFF1DC',
};

/** Pillfly/Semantic text style as a Tailwind font size: size, line height, tracking, weight. */
function textStyle(size, weight, tracking, lineHeightRatio) {
  return [
    `${size}px`,
    {
      lineHeight: `${Math.round(size * lineHeightRatio)}px`,
      letterSpacing: `${tracking}px`,
      fontWeight: weight,
    },
  ];
}

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        pillfly: {
          // Semantic roles (Pillfly/Semantic)
          ink: neutral[900],
          muted: neutral[600],
          faint: neutral[400],
          inverse: neutral[0],
          success: brand['teal-deep'],
          ...feedback,
          surface: neutral[0],
          background: neutral[50],
          subtle: neutral[25],
          home: neutral[75],
          line: neutral[150],
          divider: neutral[100],
          'line-strong': neutral[200],
          primary: brand.navy,
          'primary-tint': tint.navy,
          accent: brand.teal,
          'accent-tint': tint.teal,
          'icon-muted': neutral[300],
          'nav-idle': neutral[500],
          scrim: '#0B2442',
          whatsapp: '#25D366',

          // Older names, pointed at their brand roles
          section: brand.navy,
          'promo-red': feedback.danger,
          'icon-green': brand['teal-deep'],

          // Core palette: text-pillfly-brand (navy), bg-pillfly-brand-teal,
          // text-pillfly-neutral-600, bg-pillfly-tint-sky, …
          brand: { DEFAULT: brand.navy, ...brand },
          neutral,
          tint,
        },
      },
      // Text styles: `text-title` sets size, line height, tracking and weight together.
      // `text-label-caps` still needs `uppercase`.
      fontSize: {
        display: textStyle(26, '800', -0.3, 1.2),
        headline: textStyle(22, '800', -0.3, 1.25),
        title: textStyle(18, '800', -0.2, 1.3),
        'title-sm': textStyle(16, '800', -0.2, 1.3),
        'body-lg': textStyle(15, '600', 0, 1.4),
        'body-strong': textStyle(14, '700', 0, 1.4),
        body: textStyle(14, '500', 0, 1.45),
        'body-sm': textStyle(13, '500', 0, 1.45),
        label: textStyle(12, '600', 0, 1.35),
        'label-caps': textStyle(12, '700', 1, 1.3),
        caption: textStyle(11, '600', 0, 1.3),
        micro: textStyle(10, '700', 0.4, 1.2),
      },
    },
  },
  plugins: [],
};
