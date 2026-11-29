/** Colours from the Penpot "02 – Upload Prescription" boards. */
export const PRESCRIPTION_COLORS = {
  page: '#F4F7F9',
  surface: '#FFFFFF',
  ink: '#10263B',
  muted: '#6E7F8D',
  link: '#2F6B99',
  brandBlue: '#215597',
  brandTeal: '#56B0A2',
  cardBorder: '#E1E9EE',
  mint: '#E2F2EE',
  mintIcon: '#1F7F6E',
  blueTint: '#E6EEF8',
  chip: '#F1F5F8',
  connector: '#C9D6E3',
  success: '#16946A',
  successTint: '#E4F5EE',
  grabber: '#D5DEE5',
  scrim: 'rgba(11, 26, 42, 0.45)',
} as const;

/** Brand gradient used on the upload buttons (bottom-left to top-right). */
export const PRESCRIPTION_GRADIENT = {
  colors: [PRESCRIPTION_COLORS.brandBlue, PRESCRIPTION_COLORS.brandTeal],
  start: { x: 0, y: 1 },
  end: { x: 1, y: 0 },
};
