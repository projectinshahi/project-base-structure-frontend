import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { startSession } from '@/lib/auth/session';
import { authToken, currentUser, fail, ok, page } from '@/test/fixtures';
import { api, server, setupMockServer } from '@/test/msw';
import { renderWithApp } from '@/test/render';
import type { Category } from './categories.api';
import { CategoriesPage } from './components/categories-page';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => '/categories',
}));

setupMockServer();

const garden: Category = {
  id: '0193c1d2-7a5e-7c3b-9f00-000000000301',
  name: 'Garden',
  slug: 'garden',
  description: null,
  isActive: true,
  createdBy: null,
  createdAt: '2026-11-01T09:00:00.000Z',
  updatedAt: '2026-11-01T09:00:00.000Z',
};

function renderAs(permissions: string[]) {
  renderWithApp(<CategoriesPage />);
  startSession(authToken('access-1', currentUser({ permissions })), { broadcast: false });
}

describe('CategoriesPage', () => {
  it('sends search and filter to the backend and hides actions without permission', async () => {
    const queries: string[] = [];
    server.use(
      http.get(api('/categories'), ({ request }) => {
        queries.push(new URL(request.url).search);
        return HttpResponse.json(page([garden]));
      }),
    );
    renderAs(['categories:read']);
    expect(await screen.findByText('Garden')).toBeInTheDocument();
    expect(queries[0]).toBe('?page=1&pageSize=20&sort=name');
    expect(screen.queryByRole('button', { name: 'Add category' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Actions for/ })).not.toBeInTheDocument();

    await userEvent.type(screen.getByRole('searchbox'), 'gar');
    await waitFor(() => expect(queries.at(-1)).toContain('q=gar'));
  });

  it('adds a category: client rules first, then a server conflict on its field', async () => {
    const bodies: unknown[] = [];
    server.use(
      http.get(api('/categories'), () => HttpResponse.json(page([garden]))),
      http.post(api('/categories'), async ({ request }) => {
        bodies.push(await request.json());
        return bodies.length === 1
          ? HttpResponse.json(
              fail('CONFLICT', 'Already exists', [
                { field: 'name', message: 'A category with this name already exists' },
              ]),
              { status: 409 },
            )
          : HttpResponse.json(ok({ ...garden, name: 'Kitchen' }), { status: 201 });
      }),
    );
    renderAs(['categories:read', 'categories:create']);
    await userEvent.click(await screen.findByRole('button', { name: 'Add category' }));
    const dialog = await screen.findByRole('dialog');
    const submit = within(dialog).getByRole('button', { name: 'Add category' });

    await userEvent.type(within(dialog).getByLabelText(/Slug/), 'Not A Slug');
    await userEvent.click(submit);
    expect(await within(dialog).findByText('Enter a name')).toBeInTheDocument();
    expect(within(dialog).getByText(/Use lowercase letters/)).toBeInTheDocument();
    expect(bodies).toEqual([]);

    await userEvent.clear(within(dialog).getByLabelText(/Slug/));
    await userEvent.type(within(dialog).getByLabelText(/Name/), 'Garden');
    await userEvent.click(submit);
    expect(await within(dialog).findByText(/already exists/)).toBeInTheDocument();
    // An empty slug is left out, so the backend derives it.
    expect(bodies[0]).toEqual({ name: 'Garden', description: null, isActive: true });

    await userEvent.clear(within(dialog).getByLabelText(/Name/));
    await userEvent.type(within(dialog).getByLabelText(/Name/), 'Kitchen');
    await userEvent.click(submit);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('edit opens with the saved values again after cancelling', async () => {
    server.use(http.get(api('/categories'), () => HttpResponse.json(page([garden]))));
    renderAs(['categories:read', 'categories:update']);
    const openEditor = async () => {
      await userEvent.click(await screen.findByRole('button', { name: 'Actions for Garden' }));
      await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));
      return screen.findByRole('dialog');
    };
    let dialog = await openEditor();
    await userEvent.type(within(dialog).getByLabelText(/Name/), ' draft');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    dialog = await openEditor();
    expect(within(dialog).getByLabelText(/Name/)).toHaveValue('Garden');
  });

  it('deletes after confirmation and reloads the list', async () => {
    let rows = [garden];
    server.use(
      http.get(api('/categories'), () => HttpResponse.json(page(rows))),
      http.delete(api(`/categories/${garden.id}`), () => {
        rows = [];
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderAs(['categories:read', 'categories:delete']);
    await userEvent.click(await screen.findByRole('button', { name: 'Actions for Garden' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }));
    const confirm = await screen.findByRole('alertdialog');
    await userEvent.click(within(confirm).getByRole('button', { name: 'Delete' }));
    expect(await screen.findByText('No categories yet')).toBeInTheDocument();
  });
});
