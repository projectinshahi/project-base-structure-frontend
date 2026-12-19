import { expect, type Page, test } from '@playwright/test';
import { createMockApi, type MockApiOptions, PASSWORD } from './support/mock-api';

/**
 * The real app against an in-browser stand-in for the API (e2e/support/mock-api.ts): sign-in,
 * session lifecycle, permissions and the admin pages, without a database.
 */
async function setup(page: Page, options?: MockApiOptions) {
  const api = createMockApi(options);
  await api.install(page.context());
  return api;
}

async function signIn(page: Page, path = '/login') {
  await page.goto(path);
  await page.getByRole('textbox', { name: 'Email' }).fill('maria@example.com');
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

/**
 * Wait until the page has stopped calling the API. Headings show before their data arrives, so
 * without this a request still on its way meets the expired token before the test's next click.
 */
const apiQuiet = (api: ReturnType<typeof createMockApi>) =>
  expect.poll(() => Date.now() - api.state.lastRequestAt).toBeGreaterThan(1000);

const nav = (page: Page) => page.getByRole('navigation', { name: 'Main' }).first();

test.describe('sign-in and session', () => {
  test('a protected page sends you to sign in and back again', async ({ page }) => {
    const api = await setup(page);
    await page.goto('/users?page=1');
    await expect(page).toHaveURL('/login?next=%2Fusers%3Fpage%3D1');

    await page.getByRole('textbox', { name: 'Email' }).fill('maria@example.com');
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL('/users?page=1');
    await expect(page.getByRole('cell', { name: /Person 23\b/ }).first()).toBeVisible();
    // The access token lives in memory only.
    const stored = await page.evaluate(() =>
      JSON.stringify({ ...localStorage, ...sessionStorage }),
    );
    expect(stored).not.toContain('access-');
    expect(api.state.unhandled).toEqual([]);
  });

  test('wrong password and unverified email explain what to do', async ({ page }) => {
    await setup(page);
    await page.goto('/login');
    await page.getByRole('textbox', { name: 'Email' }).fill('maria@example.com');
    const password = page.getByLabel('Password', { exact: true });
    await password.fill('wrong-password');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('Email or password is incorrect')).toBeVisible();
    await expect(password).toHaveValue('');

    await page.getByRole('textbox', { name: 'Email' }).fill('unverified@example.com');
    await password.fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.getByRole('button', { name: 'Send a new link' }).click();
    await expect(page.getByText('Verification email sent')).toBeVisible();
  });

  test('empty sign-in shows field errors', async ({ page }) => {
    await setup(page);
    await page.goto('/login');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('textbox', { name: 'Email' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  });

  test('the session survives a reload, and sign-in pages send you to the dashboard', async ({
    page,
  }) => {
    await setup(page);
    await signIn(page);
    await expect(page).toHaveURL('/dashboard');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Maria');
    await page.goto('/login');
    await expect(page).toHaveURL('/dashboard');
  });

  test('expired access token: concurrent requests share one refresh and retry', async ({
    page,
  }) => {
    const api = await setup(page);
    await signIn(page);
    await expect(page.getByText('Total users')).toBeVisible();
    await apiQuiet(api);
    api.expireAccessTokens();
    const before = api.state.refreshCalls;

    // The users page fires the user list and the role list at once; both get 401.
    await nav(page).getByRole('link', { name: 'Users' }).click();
    await expect(page.getByRole('cell', { name: /Person 23\b/ }).first()).toBeVisible();
    expect(api.state.refreshCalls - before).toBe(1);
    await expect(page).toHaveURL('/users');
  });

  test('a revoked session sends you to sign in with an explanation', async ({ page }) => {
    const api = await setup(page);
    await signIn(page);
    await expect(page.getByText('Total users')).toBeVisible();
    await apiQuiet(api);
    api.expireAccessTokens();
    api.state.signedIn = false; // refresh cookie revoked too
    await nav(page).getByRole('link', { name: 'Users' }).click();
    await expect(page).toHaveURL(/\/login\?next=/);
    await expect(page.getByText('Your session expired')).toBeVisible();
  });

  test('an unreachable server is reported separately from signing out', async ({ page }) => {
    const api = await setup(page);
    await signIn(page);
    await expect(page.getByText('Total users')).toBeVisible();
    api.state.unavailable = true;
    await page.reload();
    await expect(page.getByText('Can’t reach the server')).toBeVisible();
    await expect(page).toHaveURL('/dashboard');

    api.state.unavailable = false;
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByText('Total users')).toBeVisible();
  });

  test('signing out ends the session in every tab', async ({ page, context }) => {
    const api = await setup(page);
    await signIn(page);
    await expect(page).toHaveURL('/dashboard');
    const other = await context.newPage();
    await other.goto('/users');
    await expect(other.getByRole('cell', { name: /Person 23\b/ }).first()).toBeVisible();

    await page.getByRole('button', { name: /Account menu/ }).click();
    await page.getByRole('menuitem', { name: 'Sign out' }).click();
    await expect(page).toHaveURL('/login');
    await expect(other).toHaveURL('/login');
    expect(api.state.signedIn).toBe(false);

    await page.goto('/dashboard');
    await expect(page).toHaveURL('/login?next=%2Fdashboard');
  });
});

test.describe('permissions', () => {
  test('a user without admin permissions sees neither the links nor the pages', async ({
    page,
  }) => {
    const api = await setup(page, { permissions: ['audit:read'] });
    await signIn(page);
    await expect(page).toHaveURL('/dashboard');
    await expect(nav(page).getByRole('link', { name: 'Audit log' })).toBeVisible();
    await expect(nav(page).getByRole('link', { name: 'Users' })).toHaveCount(0);
    await expect(nav(page).getByRole('link', { name: 'Roles' })).toHaveCount(0);
    await expect(page.getByText('Total users')).toHaveCount(0);

    await page.goto('/users');
    await expect(
      page.getByRole('heading', { name: 'You don’t have access to this page' }),
    ).toBeVisible();
    expect(api.state.unhandled).toEqual([]);
  });
});

test.describe('admin pages', () => {
  test('invite a user, catch a duplicate email, and deactivate someone', async ({ page }) => {
    await setup(page);
    await signIn(page, '/login?next=/users');
    await expect(page).toHaveURL('/users');

    await page.getByRole('button', { name: 'Invite user' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('textbox', { name: /Full name/ }).fill('Ada Lovelace');
    await dialog.getByRole('textbox', { name: /^Email/ }).fill('person1@example.com');
    await dialog.getByRole('button', { name: 'Send invitation' }).click();
    await expect(dialog.getByText('This email is already in use')).toBeVisible();
    await dialog.getByRole('textbox', { name: /^Email/ }).fill('ada@example.com');
    await dialog.getByRole('button', { name: 'Send invitation' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole('table').getByText('ada@example.com')).toBeVisible();

    await page.getByRole('button', { name: 'Actions for Person 22' }).click();
    await page.getByRole('menuitem', { name: 'Deactivate' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Deactivate' }).click();
    await expect(
      page.getByRole('row', { name: /Person 22\b/ }).getByText('Inactive'),
    ).toBeVisible();
  });

  test('edit a custom role; system roles are read-only', async ({ page }) => {
    await setup(page);
    await signIn(page, '/login?next=/roles');
    const card = (name: string) =>
      page.getByRole('main').getByRole('listitem').filter({ hasText: name });

    await card('admin').getByRole('button', { name: 'View' }).click();
    await expect(page.getByRole('dialog').getByText('Read-only')).toBeVisible();
    await page.keyboard.press('Escape');

    await expect(card('support')).toContainText('2 permissions');
    await card('support').getByRole('button', { name: 'Edit' }).click();
    const editor = page.getByRole('dialog');
    await editor.getByRole('checkbox', { name: /audit:read/ }).check();
    await editor.getByRole('button', { name: 'Save role' }).click();
    await expect(editor).toBeHidden();
    await expect(card('support')).toContainText('3 permissions');
  });

  test('notifications: unread count and mark all as read', async ({ page }) => {
    await setup(page);
    await signIn(page);
    await page.getByRole('button', { name: 'Notifications, 2 unread' }).click();
    await page.getByRole('button', { name: /mark all/i }).click();
    await expect(page.getByRole('button', { name: 'Notifications', exact: true })).toBeVisible();
  });

  test('settings: a wrong current password is shown on the field', async ({ page }) => {
    await setup(page);
    await signIn(page, '/login?next=/settings');
    await page.getByRole('textbox', { name: 'Current password' }).fill('not-it');
    await page.getByRole('textbox', { name: 'New password' }).fill('another-horse-42');
    await page.getByRole('button', { name: 'Change password' }).click();
    await expect(page.getByText('Current password is incorrect')).toBeVisible();
  });
});
