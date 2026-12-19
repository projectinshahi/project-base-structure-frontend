import { expect, test } from '@playwright/test';
import { createMockApi, PASSWORD } from './support/mock-api';

// Sample module. Delete this file together with src/features/categories.

test('categories: add, reject a duplicate, search, filter, edit and delete', async ({ page }) => {
  const api = createMockApi();
  await api.install(page.context());
  await page.goto('/login?next=/categories');
  await page.getByRole('textbox', { name: 'Email' }).fill('maria@example.com');
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL('/categories');
  const table = page.getByRole('table');
  await expect(table.getByText('Category 01', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Add category' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('textbox', { name: /^Name/ }).fill('Category 01');
  await dialog.getByRole('button', { name: 'Add category' }).click();
  await expect(dialog.getByText('A category with this name already exists')).toBeVisible();
  await dialog.getByRole('textbox', { name: /^Name/ }).fill('Aquariums');
  await dialog.getByRole('button', { name: 'Add category' }).click();
  await expect(dialog).toBeHidden();
  await expect(table.getByText('aquariums', { exact: true })).toBeVisible(); // derived slug

  await page.getByRole('searchbox').fill('aqua');
  await expect(table.getByText('Category 01', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Actions for Aquariums' }).click();
  await page.getByRole('menuitem', { name: 'Edit' }).click();
  await dialog.getByRole('switch', { name: 'Active' }).click();
  await dialog.getByRole('button', { name: 'Save changes' }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole('combobox', { name: 'Status' }).click();
  await page.getByRole('option', { name: 'Inactive' }).click();
  await expect(table.getByText('Aquariums', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Actions for Aquariums' }).click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('No categories match')).toBeVisible();
  expect(api.state.unhandled).toEqual([]);
});
