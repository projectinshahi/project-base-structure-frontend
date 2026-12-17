import { Bricolage_Grotesque, Geist_Mono, Instrument_Sans } from 'next/font/google';

/**
 * Typefaces (self-hosted by next/font at build time; no runtime requests to Google).
 * Swap a family here to rebrand; the CSS variables stay the same.
 *  - heading: characterful display face, used with restraint (page titles, hero)
 *  - body:    UI and reading text
 *  - code:    IDs, codes and figures
 */
export const headingFont = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-heading',
  display: 'swap',
});

export const bodyFont = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

export const codeFont = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-code',
  display: 'swap',
});

export const fontVariables = [headingFont.variable, bodyFont.variable, codeFont.variable].join(' ');
