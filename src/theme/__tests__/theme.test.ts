import { colors, palette, withAlpha } from '../colors';
import { textStyles } from '../typography';

const tailwindTheme = require('../../../tailwind.config.js').theme.extend;
const twColors: Record<string, unknown> = tailwindTheme.colors.pillfly;
const twText: Record<string, [string, Record<string, string>]> = tailwindTheme.fontSize;

function colorValues(value: unknown): string[] {
  if (typeof value === 'string') {
    return [value];
  }
  return Object.values(value as Record<string, unknown>).flatMap(colorValues);
}

describe('tailwind.config.js mirrors src/theme', () => {
  it.each([
    ['ink', colors.textPrimary],
    ['muted', colors.textSecondary],
    ['faint', colors.textMuted],
    ['inverse', colors.textInverse],
    ['success', colors.textSuccess],
    ['danger', colors.danger],
    ['danger-tint', colors.dangerTint],
    ['sale', colors.sale],
    ['warning', colors.warning],
    ['warning-tint', colors.warningTint],
    ['surface', colors.surface],
    ['background', colors.background],
    ['subtle', colors.backgroundSubtle],
    ['home', colors.backgroundHome],
    ['line', colors.border],
    ['divider', colors.divider],
    ['line-strong', colors.borderStrong],
    ['primary', colors.primary],
    ['primary-tint', colors.primaryTint],
    ['accent', colors.accent],
    ['accent-tint', colors.accentTint],
    ['icon-muted', colors.iconMuted],
    ['nav-idle', colors.iconNavIdle],
    ['scrim', palette.overlay.scrim],
    ['whatsapp', palette.social.whatsapp],
    ['section', colors.sectionHeading],
    ['promo-red', colors.promoRed],
    ['icon-green', colors.iconGreen],
  ])('pillfly-%s', (key, value) => {
    expect(twColors[key]).toBe(value);
  });

  it('has the core palette', () => {
    expect(twColors.brand).toEqual({
      DEFAULT: palette.brand.navy,
      navy: palette.brand.navy,
      blue: palette.brand.blue,
      mid: palette.brand.mid,
      teal: palette.brand.teal,
      'teal-light': palette.brand.tealLight,
      'teal-deep': palette.brand.tealDeep,
      mint: palette.brand.mint,
    });
    expect(twColors.neutral).toEqual(palette.neutral);
    expect(twColors.tint).toEqual(palette.tint);
  });

  it('only uses Penpot token colours', () => {
    const tokens = new Set(colorValues(palette));
    expect(colorValues(twColors).filter(value => !tokens.has(value))).toEqual([]);
  });

  it.each([
    ['display', textStyles.display],
    ['headline', textStyles.headline],
    ['title', textStyles.title],
    ['title-sm', textStyles.titleSm],
    ['body-lg', textStyles.bodyLg],
    ['body-strong', textStyles.bodyStrong],
    ['body', textStyles.body],
    ['body-sm', textStyles.bodySm],
    ['label', textStyles.label],
    ['label-caps', textStyles.labelCaps],
    ['caption', textStyles.caption],
    ['micro', textStyles.micro],
  ])('text-%s', (key, style) => {
    const [size, rest] = twText[key];
    expect({ size, ...rest }).toEqual({
      size: `${style.fontSize}px`,
      lineHeight: `${style.lineHeight}px`,
      letterSpacing: `${style.letterSpacing}px`,
      fontWeight: style.fontWeight,
    });
  });
});

describe('theme', () => {
  it('derives the semantic colours from the palette', () => {
    expect(colors.primary).toBe('#215597');
    expect(colors.textPrimary).toBe('#10263B');
    expect(colors.background).toBe('#F3F7F8');
  });

  it('writes rgba() strings', () => {
    expect(withAlpha('#0B2442', 0.5)).toBe('rgba(11, 36, 66, 0.5)');
  });

  it('rounds text-style line heights to whole pixels', () => {
    expect(textStyles.display).toMatchObject({ fontSize: 26, lineHeight: 31 });
    expect(textStyles.labelCaps).toMatchObject({ textTransform: 'uppercase' });
  });
});
