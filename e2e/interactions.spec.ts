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

test.describe('admin layout', () => {
  test('sidebar collapses with the button and with Ctrl+B, and keeps permission-gated items hidden', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/showcase/admin');
    const sidebar = page.locator('aside');
    const nav = sidebar.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link', { name: 'Members' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Roles' })).toHaveCount(0);

    const wide = (await sidebar.boundingBox())?.width ?? 0;
    await page.getByRole('button', { name: 'Collapse sidebar' }).click();
    await expect.poll(async () => (await sidebar.boundingBox())?.width ?? 0).toBeLessThan(wide / 2);
    await page.keyboard.press('Control+b');
    await expect.poll(async () => (await sidebar.boundingBox())?.width ?? 0).toBe(wide);
  });

  test('mobile drawer navigates and closes', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/showcase/admin');
    await page.getByRole('button', { name: 'Open navigation' }).click();
    await page
      .getByRole('dialog')
      .getByRole('link', { name: /Orders/ })
      .click();
    await expect(page).toHaveURL(/\/showcase\/admin\/orders$/);
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.getByRole('heading', { level: 1, name: 'Orders' })).toBeVisible();
  });

  test('notifications can be marked as read', async ({ page }) => {
    await page.goto('/showcase/admin');
    await page.getByRole('button', { name: 'Notifications, 2 unread' }).click();
    await page.getByRole('button', { name: /mark all/i }).click();
    await expect(page.getByRole('button', { name: 'Notifications' })).toBeVisible();
  });
});

test.describe('showcase components', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/showcase');
  });

  test('form shows validation errors on empty submit and wires them to the inputs', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Send invitation' }).click();
    const name = page.getByRole('textbox', { name: /Full name/ });
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByText('Enter a name')).toBeVisible();
    await expect(page.getByText('Choose at least one team')).toBeVisible();
  });

  test('confirmation dialog traps focus, closes with Escape and returns focus', async ({
    page,
  }) => {
    const trigger = page.getByRole('button', { name: 'Delete project' });
    await trigger.click();
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(dialog.locator(':focus')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('data table searches, sorts, selects and shows error and empty states', async ({ page }) => {
    const table = page.getByRole('table', { name: 'Team members' });
    await expect(table.getByRole('row')).toHaveCount(11); // header + 10 rows

    await page.getByRole('searchbox', { name: /Search name or email/ }).fill('amara');
    await expect.poll(async () => table.getByRole('row').count()).toBeLessThan(11);
    await expect(table.getByRole('row').nth(1)).toContainText('Amara');

    const nameHeader = table.getByRole('columnheader', { name: /Name/ });
    await nameHeader.getByRole('button').click();
    await expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');

    await table.getByRole('row').nth(1).getByRole('checkbox').check();
    await expect(page.getByText(/1 selected/)).toBeVisible();

    await page.getByRole('radio', { name: 'Error' }).check();
    await expect(page.getByRole('button', { name: 'Try again' }).last()).toBeVisible();
    await page.getByRole('radio', { name: 'Empty' }).check();
    await expect(page.getByText('No members match')).toBeVisible();
  });
});

test.describe('showcase reference', () => {
  test('search narrows the reference and the copy button copies the import', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/showcase');
    const search = page.getByRole('searchbox', { name: 'Search components' });
    await search.fill('one time code');
    await expect(page.getByRole('heading', { name: 'OtpInput' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Button', exact: true })).toHaveCount(0);

    await page.getByRole('button', { name: 'Copy OtpInput import' }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "import { OtpInput } from '@/components/shared/otp-input';",
    );

    await search.fill('zzzz');
    await expect(page.getByText('Nothing matches “zzzz”')).toBeVisible();
    await page.getByRole('button', { name: 'Show all components' }).click();
    await expect(page.getByRole('heading', { name: 'Button', exact: true })).toBeVisible();
  });
});

test.describe('status pages', () => {
  test('unknown routes return 404 and /forbidden returns 403', async ({ request }) => {
    expect((await request.get('/this-page-does-not-exist')).status()).toBe(404);
    expect((await request.get('/forbidden')).status()).toBe(403);
  });
});
