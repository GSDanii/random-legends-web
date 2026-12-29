import { act, screen, waitFor } from '@testing-library/react';
import type { QueryClient } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { SESSION_KEY } from '#/shared/infra/session/session-storage';
import { sessionStore, startSession } from '#/shared/infra/session/session-store';
import { account, favouritePage, tokens } from '#/test/fixtures';
import { problem } from '#/test/problem';
import { renderApp } from '#/test/render-app';
import { server } from '#/test/server';

type User = Awaited<ReturnType<typeof renderApp>>['user'];

const PASSWORD = 'correct horse battery';
const loginUrl = '/api/v1/auth/login';

const signedIn = (name = 'Faker'): void => {
  startSession(tokens(name));
};
const heading = async (name: string) => await screen.findByRole('heading', { level: 1, name });
const field = (label: string) => screen.getByLabelText(label, { selector: 'input' });
const submit = async (user: User, name: string) => {
  await user.click(screen.getByRole('button', { name }));
};

async function fillLogin(user: User) {
  await user.type(field('Email'), 'faker@example.test');
  await user.type(field('Password'), PASSWORD);
  await submit(user, 'Sign in');
}

async function fillRegistration(user: User) {
  await user.type(field('Email'), '  faker@example.test ');
  await user.type(field('Username'), 'Faker');
  await user.type(field('Password'), PASSWORD);
  await submit(user, 'Create account');
}

const cached = (queryClient: QueryClient): string =>
  JSON.stringify([
    queryClient
      .getMutationCache()
      .getAll()
      .map(({ state }) => state),
    queryClient
      .getQueryCache()
      .getAll()
      .map(({ queryKey, state }) => [queryKey, state.data]),
  ]);

async function expectNoSecrets(queryClient: QueryClient) {
  await waitFor(() => {
    expect(cached(queryClient)).not.toContain(PASSWORD);
  });
  expect(cached(queryClient)).not.toMatch(/access-|refresh-/);
}

describe('registration', () => {
  it('creates the account, signs in and keeps no secrets in the cache', async () => {
    const bodies: string[] = [];
    server.use(
      http.post(loginUrl, async ({ request }) => {
        bodies.push(await request.text());
        return HttpResponse.json(tokens('Faker'));
      }),
    );
    const { user, router, queryClient } = await renderApp('/register?next=%2Fprofile');
    await heading('Create account');

    await fillRegistration(user);

    await heading('My profile');
    expect(router.state.location.pathname).toBe('/profile');
    expect(bodies).toEqual([JSON.stringify({ email: 'faker@example.test', password: PASSWORD })]);
    await expectNoSecrets(queryClient);
  });

  it('asks to sign in when the account is created but signing in fails', async () => {
    server.use(http.post(loginUrl, () => problem(500, 'unexpected')));
    const { user, router, queryClient } = await renderApp('/register?next=%2Fprofile');
    await heading('Create account');

    await fillRegistration(user);

    await heading('Sign in');
    expect(screen.getByRole('status')).toHaveTextContent('Your account is created');
    expect(router.state.location.search).toBe('?next=%2Fprofile');
    await expectNoSecrets(queryClient);
  });

  it('shows a taken email in its field', async () => {
    server.use(http.post('/api/v1/auth/register', () => problem(409, 'email_taken')));
    const { user, queryClient } = await renderApp('/register');
    await heading('Create account');

    await fillRegistration(user);

    await waitFor(() => {
      expect(field('Email')).toHaveAccessibleDescription(
        'There is already an account with that email.',
      );
    });
    expect(field('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(field('Email')).toHaveFocus();
    await expectNoSecrets(queryClient);
  });

  it('checks the fields without asking the API', async () => {
    let requests = 0;
    server.use(
      http.post('/api/v1/auth/register', () => {
        requests += 1;
        return problem(500, 'unexpected');
      }),
    );
    const { user } = await renderApp('/register');
    await heading('Create account');

    await user.type(field('Email'), 'faker');
    await user.type(field('Username'), 'no spaces');
    // Eleven characters, although they take twenty-two UTF-16 units.
    await user.type(field('Password'), '😀'.repeat(11));
    await submit(user, 'Create account');

    expect(await screen.findByText('Enter a valid email.')).toBeInTheDocument();
    expect(screen.getByText('Use 3 to 20 letters, numbers or underscores.')).toBeInTheDocument();
    expect(screen.getByText('The password must have 12 to 128 characters.')).toBeInTheDocument();
    expect(field('Email')).toHaveFocus();
    expect(requests).toBe(0);
  });

  it('shows and hides the password', async () => {
    const { user } = await renderApp('/register');
    await heading('Create account');

    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(field('Password')).toHaveAttribute('type', 'text');
    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(field('Password')).toHaveAttribute('type', 'password');
  });
});

describe('login', () => {
  it('goes back to the page in next and keeps no secrets in the cache', async () => {
    const { user, router, queryClient } = await renderApp('/login?next=%2Fchampions%2FAhri');
    await heading('Sign in');

    await fillLogin(user);

    await heading('Ahri');
    expect(router.state.location.pathname).toBe('/champions/Ahri');
    expect(await screen.findByRole('link', { name: 'Faker' })).toHaveAttribute('href', '/profile');
    await expectNoSecrets(queryClient);
  });

  it.each(['https://other.web', '//other.web', '/\\other.web'])(
    'goes home instead of %s',
    async (next) => {
      const { user, router } = await renderApp(`/login?next=${encodeURIComponent(next)}`);
      await heading('Sign in');

      await fillLogin(user);

      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/');
      });
    },
  );

  it('redirects when there is already a session', async () => {
    signedIn();
    const { router } = await renderApp('/register?next=%2Fchampions');

    await heading('Champions');
    expect(router.state.location.pathname).toBe('/champions');
  });

  it('says that the credentials are wrong', async () => {
    server.use(http.post(loginUrl, () => problem(401, 'invalid_credentials')));
    const { user, queryClient } = await renderApp('/login');
    await heading('Sign in');

    await fillLogin(user);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The email or password is not correct.',
    );
    await expectNoSecrets(queryClient);
  });

  it('says how long to wait after too many attempts', async () => {
    server.use(
      http.post(loginUrl, () =>
        HttpResponse.json(
          { status: 429, code: 'too_many_requests' },
          { status: 429, headers: { 'Retry-After': '42' } },
        ),
      ),
    );
    const { user } = await renderApp('/login');
    await heading('Sign in');

    await fillLogin(user);

    expect(await screen.findByRole('alert')).toHaveTextContent('Try again in 42 seconds.');
  });
});

describe('profile', () => {
  it('asks to sign in and comes back', async () => {
    const { user, router } = await renderApp('/profile');
    await heading('Sign in');
    expect(router.state.location.search).toBe('?next=%2Fprofile');

    await fillLogin(user);

    await heading('My profile');
    expect(await screen.findByText('Faker@example.test')).toBeInTheDocument();
    expect(screen.getByText('March 5, 2026')).toBeInTheDocument();
    expect(await screen.findByText('You have no favourite champions yet.')).toBeInTheDocument();
  });

  it('goes to the login when the session is rejected', async () => {
    server.use(
      http.get('/api/v1/users/me', () => problem(401, 'unauthenticated')),
      http.get('/api/v1/users/me/favourite-champions', () => problem(401, 'unauthenticated')),
      http.post('/api/v1/auth/refresh', () => problem(401, 'invalid_refresh_token')),
    );
    signedIn();
    const { router } = await renderApp('/profile');

    await heading('Sign in');
    expect(router.state.location.search).toBe('?next=%2Fprofile');
    expect(sessionStore.getState().session).toBeNull();
  });

  it('signs out even if the API fails', async () => {
    server.use(http.post('/api/v1/auth/logout', () => HttpResponse.error()));
    signedIn();
    const { user } = await renderApp('/champions');

    await user.click(await screen.findByRole('button', { name: 'Sign out' }));

    expect(await screen.findByRole('link', { name: 'Sign in' })).toBeInTheDocument();
    expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('is left when another tab signs out', async () => {
    signedIn();
    await renderApp('/profile');
    await heading('My profile');

    act(() => {
      window.localStorage.removeItem(SESSION_KEY);
      window.dispatchEvent(new StorageEvent('storage', { key: SESSION_KEY }));
    });

    await heading('Sign in');
  });

  it('never shows the favourites of the previous user', async () => {
    server.use(
      http.get('/api/v1/users/me/favourite-champions', ({ request }) =>
        HttpResponse.json(
          favouritePage(
            request.headers.get('Authorization') === 'Bearer access-first' ? ['Ahri'] : ['Zed'],
          ),
        ),
      ),
      http.get('/api/v1/users/me', ({ request }) =>
        HttpResponse.json(
          account(
            request.headers.get('Authorization') === 'Bearer access-first' ? 'First' : 'Second',
          ),
        ),
      ),
    );
    signedIn('first');
    const { queryClient } = await renderApp('/profile');
    expect(await screen.findByRole('link', { name: /Ahri/ })).toBeInTheDocument();

    act(() => {
      signedIn('second');
    });

    expect(screen.queryByRole('link', { name: /Ahri/ })).not.toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /Zed/ })).toBeInTheDocument();
    expect(cached(queryClient)).not.toContain('Ahri');
  });

  it('collects the favourites of every page', async () => {
    server.use(
      http.get('/api/v1/users/me/favourite-champions', ({ request }) => {
        const page = new URL(request.url).searchParams.get('page');
        return HttpResponse.json(favouritePage(page === '1' ? ['Ahri'] : ['Zed'], 2));
      }),
    );
    signedIn();
    await renderApp('/profile');

    expect(await screen.findByRole('link', { name: /Zed/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ahri/ })).toBeInTheDocument();
  });
});
