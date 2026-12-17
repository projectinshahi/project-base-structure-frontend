import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { startSession } from '@/lib/auth/session';
import { authToken, adminUser, currentUser, fail, ok, page } from '@/test/fixtures';
import { api, server, setupMockServer } from '@/test/msw';
import { renderWithApp } from '@/test/render';
import { UsersPage } from './components/users-page';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => '/users',
}));

setupMockServer();

const roles = [
  {
    id: '0193c1d2-7a5e-7c3b-9f00-0000000000a0',
    name: 'admin',
    description: null,
    isSystem: true,
    userCount: 1,
    permissions: [],
  },
  {
    id: '0193c1d2-7a5e-7c3b-9f00-0000000000a1',
    name: 'user',
    description: null,
    isSystem: true,
    userCount: 3,
    permissions: [],
  },
];

function renderAs(permissions: string[]) {
  const view = renderWithApp(<UsersPage />);
  startSession(authToken('access-1', currentUser({ permissions })), { broadcast: false });
  return view;
}

describe('UsersPage', () => {
  it('loads users with the list query and shows them', async () => {
    const queries: string[] = [];
    server.use(
      http.get(api('/users'), async ({ request }) => {
        queries.push(new URL(request.url).search);
        await delay(20);
        return HttpResponse.json(page([adminUser(1), adminUser(2, { status: 'INACTIVE' })], 2));
      }),
      http.get(api('/roles'), () => HttpResponse.json(ok(roles))),
    );
    renderAs(['users:read', 'roles:read']);
    expect(await screen.findByText('Person 1')).toBeInTheDocument();
    expect(screen.getByText('Inactive')).toBeInTheDocument();
    expect(queries[0]).toBe('?page=1&pageSize=20&sort=-createdAt');

    await userEvent.type(screen.getByRole('searchbox'), 'ada');
    await waitFor(() => expect(queries.at(-1)).toBe('?page=1&pageSize=20&q=ada&sort=-createdAt'));
  });

  it('shows the empty state', async () => {
    server.use(http.get(api('/users'), () => HttpResponse.json(page([], 0))));
    renderAs(['users:read']);
    expect(await screen.findByText('No users match')).toBeInTheDocument();
  });

  it('shows the error state with the request reference, and retries', async () => {
    let calls = 0;
    server.use(
      http.get(api('/users'), () =>
        ++calls === 1
          ? HttpResponse.json(fail('INTERNAL_ERROR', 'Something broke'), { status: 500 })
          : HttpResponse.json(page([adminUser(1)])),
      ),
    );
    renderAs(['users:read']);
    expect(await screen.findByText('Something broke')).toBeInTheDocument();
    expect(screen.getByText('req-test-1')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Person 1')).toBeInTheDocument();
  });

  it('hides actions the user has no permission for', async () => {
    server.use(http.get(api('/users'), () => HttpResponse.json(page([adminUser(1)]))));
    renderAs(['users:read']);
    await screen.findByText('Person 1');
    expect(screen.queryByRole('button', { name: 'Invite user' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Actions for/ })).not.toBeInTheDocument();
  });

  it('shows permitted row actions only', async () => {
    server.use(http.get(api('/users'), () => HttpResponse.json(page([adminUser(1)]))));
    renderAs(['users:read', 'users:update-status']);
    await userEvent.click(await screen.findByRole('button', { name: 'Actions for Person 1' }));
    const menu = await screen.findByRole('menu');
    expect(within(menu).getByRole('menuitem', { name: 'Deactivate' })).toBeInTheDocument();
    expect(within(menu).queryByRole('menuitem', { name: 'Edit details' })).not.toBeInTheDocument();
  });

  it('maps a duplicate email from the server onto the invite form', async () => {
    server.use(
      http.get(api('/users'), () => HttpResponse.json(page([adminUser(1)]))),
      http.post(api('/users'), () =>
        HttpResponse.json(
          fail('CONFLICT', 'Already exists', [
            { field: 'email', message: 'This email is already in use' },
          ]),
          { status: 409 },
        ),
      ),
    );
    renderAs(['users:read', 'users:create']);
    await userEvent.click(await screen.findByRole('button', { name: 'Invite user' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.type(within(dialog).getByLabelText(/Full name/), 'Ada Lovelace');
    await userEvent.type(
      within(dialog).getByRole('textbox', { name: /^Email/ }),
      'person1@example.com',
    );
    await userEvent.click(within(dialog).getByRole('button', { name: 'Send invitation' }));
    expect(await within(dialog).findByText('This email is already in use')).toBeInTheDocument();
  });
});
