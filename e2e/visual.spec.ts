import { expect, test } from '@playwright/test';
import { createMockApi } from './support/mock-api';

/**
 * Screenshots of every layout at four widths in light and dark (saved to e2e/screenshots, not
 * committed), and a horizontal-overflow check on each. Signed-in pages use the mock API
 * (e2e/support/mock-api.ts) with an existing session.
 */
const WIDTHS = [375, 768, 1024, 1440] as const;
const THEMES = ['light', 'dark'] as const;
const PAGES = [
  { name: 'home', path: '/' },
  { name: 'login', path: '/login' },
  { name: 'register', path: '/register' },
  { name: 'forgot-password', path: '/forgot-password' },
  { name: 'reset-password', path: '/reset-password?token=valid-reset-token' },
  { name: 'dashboard', path: '/dashboard', signedIn: true },
  { name: 'users', path: '/users', signedIn: true },
  { name: 'roles', path: '/roles', signedIn: true },
  { name: 'categories', path: '/categories', signedIn: true }, // sample module
  { name: 'audit-logs', path: '/audit-logs', signedIn: true },
  { name: 'notifications', path: '/notifications', signedIn: true },
  { name: 'profile', path: '/profile', signedIn: true },
  { name: 'settings', path: '/settings', signedIn: true },
  // Development-only showcase
  { name: 'showcase', path: '/showcase' },
  { name: 'admin-preview', path: '/showcase/admin' },
  { name: 'auth-preview', path: '/showcase/auth' },
  // Error pages
  { name: '404', path: '/this-page-does-not-exist' },
  { name: '403', path: '/forbidden' },
] as const satisfies readonly { name: string; path: string; signedIn?: boolean }[];

for (const theme of THEMES) {
  for (const width of WIDTHS) {
    test.describe(`${theme} · ${width.toString()}px`, () => {
      test.use({ viewport: { width, height: 900 }, colorScheme: theme });

      for (const p of PAGES) {
        test(p.name, async ({ page }) => {
          const api = createMockApi();
          await api.install(page.context());
          api.state.signedIn = 'signedIn' in p;
          await page.goto(p.path);
          await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
          await page.waitForLoadState('networkidle');
          // Hide the Next.js dev indicator so it doesn't appear in the screenshots.
          await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
          // Pages with the demo table: wait for hydration and the simulated request to settle.
          if (p.name === 'showcase' || p.name === 'admin-preview') {
            await expect(page.getByText('1–10 of 87')).toBeVisible();
          }
          await page.waitForTimeout(300);
          await expect(page.locator('html')).toHaveClass(
            new RegExp(theme === 'dark' ? '\\bdark\\b' : '^(?!.*\\bdark\\b)'),
          );

          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, 'page must not scroll horizontally').toBeLessThanOrEqual(0);

          await page.screenshot({
            path: `e2e/screenshots/${p.name}-${width.toString()}-${theme}.png`,
            fullPage: true,
            animations: 'disabled',
          });
        });
      }
    });
  }
}
