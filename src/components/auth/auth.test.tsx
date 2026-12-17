import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authToken, currentUser, fail, ok } from '@/test/fixtures';
import { api, server, setupMockServer } from '@/test/msw';
import { renderWithApp } from '@/test/render';
import { AuthGuard, GuestGuard } from './auth-guard';
import { Can, RequirePermission } from './can';

const replace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: vi.fn() }),
  usePathname: () => '/users',
}));

setupMockServer();
beforeEach(() => {
  replace.mockReset();
  window.history.replaceState(null, '', '/users?page=2');
});

const anonymous = () =>
  http.post(api('/auth/refresh'), () =>
    HttpResponse.json(fail('UNAUTHENTICATED', 'No active session'), { status: 401 }),
  );
const signedIn = (permissions: string[] = ['users:read']) =>
  http.post(api('/auth/refresh'), () =>
    HttpResponse.json(ok(authToken('access-1', currentUser({ permissions })))),
  );

describe('AuthGuard', () => {
  it('shows a loader, then the page once the session is restored', async () => {
    server.use(signedIn());
    renderWithApp(<AuthGuard>Private content</AuthGuard>);
    expect(screen.getByText('Checking your session…')).toBeInTheDocument();
    expect(await screen.findByText('Private content')).toBeInTheDocument();
  });

  it('sends anonymous visitors to sign in, keeping where they were going', async () => {
    server.use(anonymous());
    renderWithApp(<AuthGuard>Private content</AuthGuard>);
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login?next=%2Fusers%3Fpage%3D2'));
    expect(screen.queryByText('Private content')).not.toBeInTheDocument();
  });

  it('shows a retry screen (not a sign-out) when the backend is unreachable', async () => {
    let fail = true;
    server.use(
      http.post(api('/auth/refresh'), () =>
        fail ? HttpResponse.error() : HttpResponse.json(ok(authToken())),
      ),
    );
    renderWithApp(<AuthGuard>Private content</AuthGuard>);
    expect(await screen.findByText('Can’t reach the server')).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();

    fail = false;
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Private content')).toBeInTheDocument();
  });
});

describe('GuestGuard', () => {
  it('shows the guest page to anonymous visitors', async () => {
    server.use(anonymous());
    renderWithApp(<GuestGuard>Sign-in form</GuestGuard>);
    expect(await screen.findByText('Sign-in form')).toBeInTheDocument();
  });

  it('sends signed-in users on to ?next=, but never off-site', async () => {
    server.use(signedIn());
    window.history.replaceState(null, '', '/login?next=%2F%2Fevil.example');
    renderWithApp(<GuestGuard>Sign-in form</GuestGuard>);
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/dashboard'));
  });

  it('returns to a same-origin ?next= path', async () => {
    server.use(signedIn());
    window.history.replaceState(null, '', '/login?next=%2Fusers%3Fpage%3D2');
    renderWithApp(<GuestGuard>Sign-in form</GuestGuard>);
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/users?page=2'));
  });
});

describe('Can / RequirePermission', () => {
  it('renders by permission and shows the 403 state for pages', async () => {
    server.use(signedIn(['users:read']));
    renderWithApp(
      <AuthGuard>
        <Can permission="users:read">
          <p>Can read users</p>
        </Can>
        <Can permission="users:create" fallback={<p>No create</p>}>
          <p>Can create users</p>
        </Can>
        <Can permission={['users:create', 'users:read']} mode="any">
          <p>Any of them</p>
        </Can>
        <RequirePermission permission="roles:read">
          <p>Roles page</p>
        </RequirePermission>
      </AuthGuard>,
    );
    expect(await screen.findByText('Can read users')).toBeInTheDocument();
    expect(screen.getByText('No create')).toBeInTheDocument();
    expect(screen.queryByText('Can create users')).not.toBeInTheDocument();
    expect(screen.getByText('Any of them')).toBeInTheDocument();
    expect(screen.queryByText('Roles page')).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'You don’t have access to this page' }),
    ).toBeInTheDocument();
  });
});
