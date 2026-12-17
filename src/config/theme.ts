/**
 * Theme behaviour. Colors, radius, shadows and layout sizes are design tokens in
 * src/styles/theme.css; fonts in src/config/fonts.ts.
 */
export const themeConfig = {
  /** 'light' | 'dark' | 'system' */
  defaultTheme: 'system',
  enableSystem: true,
  /** localStorage key that remembers the user's choice. */
  storageKey: 'theme',
  /** Disable color transitions while switching, so the change is instant everywhere. */
  disableTransitionOnChange: true,
} as const;
