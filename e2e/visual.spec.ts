import { expect, test } from '@playwright/test';

/**
 * Screenshots of every layout at four widths in light and dark (saved to e2e/screenshots, not
 * committed), and a horizontal-overflow check on each.
 */
const WIDTHS = [375, 768, 1024, 1440] as const;
const THEMES = ['light', 'dark'] as const;
const PAGES = [
  { name: 'home', path: '/' },
  { name: 'dashboard', path: '/dashboard' },
  { name: 'showcase', path: '/showcase' },
  { name: 'admin-preview', path: '/showcase/admin' },
  { name: 'auth-preview', path: '/showcase/auth' },
  { name: '404', path: '/this-page-does-not-exist' },
  { name: '403', path: '/forbidden' },
] as const;

for (const theme of THEMES) {
  for (const width of WIDTHS) {
    test.describe(`${theme} · ${width.toString()}px`, () => {
      test.use({ viewport: { width, height: 900 }, colorScheme: theme });

      for (const p of PAGES) {
        test(p.name, async ({ page }) => {
          await page.goto(p.path);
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
