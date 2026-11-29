/** Account screen look, from Penpot "Pillfly V1.0" › "03 – Account". */
export const ACCOUNT_COLORS = {
  page: '#FFFFFF',
  ink: '#10263B',
  muted: '#6E7F8D',
  teal: '#458F9E',
  brandBlue: '#215597',
  brandTeal: '#56B0A2',
  linkBlue: '#2F6B99',
  green: '#1F7F6E',
  /** "Add your name & email" on the gradient header. */
  mintText: '#A6E4D7',
  savingsFill: '#E4F4F0',
  divider: '#EEF2F5',
  chevron: '#A3B1BC',
  version: '#A3AFBA',
  rowPressed: '#F4F7F9',
  logout: '#D64545',
  logoutFill: '#FDEEEE',
  tileOrders: '#EAF0F8',
  tilePatients: '#E4F4F0',
  tileAddresses: '#E6F2F7',
  white: '#FFFFFF',
} as const;

/** Shown under "Log out"; keep in step with versionName in android/app/build.gradle. */
export const ACCOUNT_APP_VERSION = '1.0.0';
