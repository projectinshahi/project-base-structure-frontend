import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { getAccessToken } from '@/lib/auth/session';
import { authToken, fail, ok } from '@/test/fixtures';
import { api, server, setupMockServer } from '@/test/msw';
import { renderWithApp } from '@/test/render';
import { ChangePasswordCard } from '@/features/account/components/settings-sections';
import { LoginForm } from './components/login-form';
import { ResetPasswordForm } from './components/reset-password-form';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => '/login',
}));

setupMockServer();

async function fillLogin(email: string, password: string) {
  await userEvent.type(screen.getByLabelText('Email'), email);
  await userEvent.type(screen.getByLabelText('Password'), password);
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
}

describe('LoginForm', () => {
  it('validates before calling the API', async () => {
    const login = vi.fn();
    server.use(http.post(api('/auth/login'), login));
    renderWithApp(<LoginForm />);
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('Enter your password')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(login).not.toHaveBeenCalled();
  });

  it('starts the session on success (token kept in memory only)', async () => {
    server.use(http.post(api('/auth/login'), () => HttpResponse.json(ok(authToken('access-7')))));
    const { store } = renderWithApp(<LoginForm />);
    await fillLogin('maria@example.com', 'correct-password');
    await waitFor(() => expect(store.getState().auth.status).toBe('authenticated'));
    expect(getAccessToken()).toBe('access-7');
    expect(JSON.stringify(store.getState())).not.toContain('access-7');
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });

  it('shows one generic message for wrong credentials and clears the password', async () => {
    server.use(
      http.post(api('/auth/login'), () =>
        HttpResponse.json(fail('UNAUTHENTICATED', 'Invalid email or password'), { status: 401 }),
      ),
    );
    renderWithApp(<LoginForm />);
    await fillLogin('maria@example.com', 'wrong-password');
    expect(await screen.findByText('Email or password is incorrect')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toHaveValue('');
  });

  it('offers a new verification link when the email isn’t confirmed', async () => {
    const resend = vi.fn(() => HttpResponse.json(ok({ message: 'sent' }), { status: 202 }));
    server.use(
      http.post(api('/auth/login'), () =>
        HttpResponse.json(fail('EMAIL_NOT_VERIFIED', 'Email not verified'), { status: 403 }),
      ),
      http.post(api('/auth/resend-verification'), resend),
    );
    renderWithApp(<LoginForm />);
    await fillLogin('new@example.com', 'correct-password');
    await userEvent.click(await screen.findByRole('button', { name: 'Send a new link' }));
    expect(await screen.findByText('Verification email sent')).toBeInTheDocument();
    expect(resend).toHaveBeenCalledOnce();
  });

  it('puts server validation errors on the matching field', async () => {
    server.use(
      http.post(api('/auth/login'), () =>
        HttpResponse.json(
          fail('VALIDATION_ERROR', 'Validation failed', [
            { field: 'email', message: 'This domain is not allowed' },
          ]),
          { status: 400 },
        ),
      ),
    );
    renderWithApp(<LoginForm />);
    await fillLogin('maria@blocked.example', 'x');
    expect(await screen.findByText('This domain is not allowed')).toBeInTheDocument();
  });

  it('says the server is unreachable instead of blaming the credentials', async () => {
    server.use(http.post(api('/auth/login'), () => HttpResponse.error()));
    renderWithApp(<LoginForm />);
    await fillLogin('maria@example.com', 'correct-password');
    expect(await screen.findByText('Can’t reach the server')).toBeInTheDocument();
  });
});

describe('ResetPasswordForm', () => {
  it('explains an expired link', async () => {
    server.use(
      http.post(api('/auth/reset-password'), () =>
        HttpResponse.json(fail('INVALID_TOKEN', 'Invalid or expired token'), { status: 400 }),
      ),
    );
    renderWithApp(<ResetPasswordForm token={'a'.repeat(32)} />);
    await userEvent.type(screen.getByLabelText('New password'), 'new-password-1');
    await userEvent.click(screen.getByRole('button', { name: 'Update password' }));
    expect(await screen.findByText('This link doesn’t work anymore')).toBeInTheDocument();
  });

  it('asks for a new link when the token is missing', () => {
    renderWithApp(<ResetPasswordForm token={undefined} />);
    expect(screen.getByRole('link', { name: 'Request a new link' })).toBeInTheDocument();
  });
});

describe('Change password', () => {
  it('maps a wrong current password to its field and keeps the new session on success', async () => {
    let attempt = 0;
    server.use(
      http.post(api('/auth/change-password'), () =>
        ++attempt === 1
          ? HttpResponse.json(
              fail('VALIDATION_ERROR', 'Validation failed', [
                { field: 'currentPassword', message: 'Current password is incorrect' },
              ]),
              { status: 400 },
            )
          : HttpResponse.json(ok(authToken('access-after-change'))),
      ),
    );
    const { store } = renderWithApp(<ChangePasswordCard />);
    await userEvent.type(screen.getByLabelText(/Current password/), 'wrong');
    await userEvent.type(screen.getByLabelText(/New password/), 'brand-new-pass');
    await userEvent.click(screen.getByRole('button', { name: 'Change password' }));
    expect(await screen.findByText('Current password is incorrect')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Change password' }));
    await waitFor(() => expect(getAccessToken()).toBe('access-after-change'));
    expect(JSON.stringify(store.getState())).not.toContain('access-after-change');
  });
});
