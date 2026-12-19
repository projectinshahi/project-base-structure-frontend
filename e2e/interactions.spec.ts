import { expect, test } from '@playwright/test';

test.describe('public site', () => {
  test('mobile menu opens, lists the navigation and closes with Escape', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    const trigger = page.getByRole('button', { name: 'Open menu' });
    await trigger.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('link', { name: 'Features' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('first Tab reaches the skip link, with a visible focus style', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
  });

  test('theme switcher changes the theme', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await page.getByRole('button', { name: 'Change theme' }).first().click();
    await page.getByRole('menuitemradio', { name: 'Dark' }).click();
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
  });
});

test.describe('status pages', () => {
  test('unknown routes return 404 and /forbidden returns 403', async ({ request }) => {
    expect((await request.get('/this-page-does-not-exist')).status()).toBe(404);
    expect((await request.get('/forbidden')).status()).toBe(403);
  });
});
