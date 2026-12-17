import { env } from './env';

/**
 * Branding, contact and SEO — edit this file (plus public/brand/* and src/styles/theme.css)
 * to rebrand a new project. Nothing else in the code base hardcodes names or brand colors.
 */
const name = env.NEXT_PUBLIC_APP_NAME ?? 'Company Starter';

export const site = {
  name,
  shortName: 'Starter',
  companyName: 'Your Company',
  description: 'A calm, fast workspace for running the business: people, data and operations.',
  url: env.NEXT_PUBLIC_APP_URL,
  supportEmail: 'support@example.com',
  logo: {
    /** Square mark (navigation, collapsed sidebar). The wordmark is `name`, set in the display font. */
    mark: '/brand/mark.svg',
    /**
     * Optional full logo images that replace mark + wordmark, e.g.
     * { light: '/brand/logo.svg', dark: '/brand/logo-dark.svg', width: 140, height: 32 }.
     */
    full: undefined as { light: string; dark: string; width: number; height: number } | undefined,
  },
  /** Favicon / app icon: replace src/app/icon.svg (Next.js file convention). */
  seo: {
    titleTemplate: `%s · ${name}`,
    keywords: ['dashboard', 'admin', 'operations'],
    locale: 'en_US',
    twitterHandle: undefined as string | undefined,
  },
  social: {
    github: undefined as string | undefined,
    linkedin: undefined as string | undefined,
  },
} as const;
