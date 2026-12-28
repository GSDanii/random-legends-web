import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { SESSION_KEY } from '#/shared/infra/session/session-storage';
import { endSession, sessionStore, startSession } from '#/shared/infra/session/session-store';
import { problem } from '#/test/problem';
import { server } from '#/test/server';
import { httpClient } from './http-client';

const OLD = { accessToken: 'old-access', refreshToken: 'old-refresh' };
const NEW = { accessToken: 'new-access', refreshToken: 'new-refresh' };

const currentSession = () => sessionStore.getState().session;

let renewals: string[];
let answerRenewal: () => Response | Promise<Response>;

beforeEach(() => {
  window.localStorage.clear();
  sessionStore.setState({ session: null });
  startSession(OLD);
  renewals = [];
  answerRenewal = () => HttpResponse.json({ ...NEW, tokenType: 'Bearer', expiresIn: 900 });

  server.use(
    http.all('/api/v1/private', ({ request }) =>
      request.headers.get('Authorization') === `Bearer ${NEW.accessToken}`
        ? HttpResponse.json({ ok: true })
        : problem(401, 'unauthenticated'),
    ),
    http.post<never, { refreshToken: string }>('/api/v1/auth/refresh', async ({ request }) => {
      renewals.push((await request.json()).refreshToken);
      return await answerRenewal();
    }),
  );
});

describe('session renewal', () => {
  it('renews once for simultaneous requests and repeats them all', async () => {
    const responses = await Promise.all([
      httpClient.get('/private'),
      httpClient.post('/private', { a: 1 }),
      httpClient.get('/private'),
    ]);

    expect(responses.map(({ status }) => status)).toEqual([200, 200, 200]);
    expect(renewals).toEqual([OLD.refreshToken]);
    expect(currentSession()).toMatchObject(NEW);
    expect(window.localStorage.getItem(SESSION_KEY)).toContain(NEW.refreshToken);
  });

  it('uses the tokens another tab has already renewed', async () => {
    const renewedElsewhere = { ...currentSession(), ...NEW };
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(renewedElsewhere));

    await expect(httpClient.get('/private')).resolves.toMatchObject({ status: 200 });
    expect(renewals).toEqual([]);
  });

  it('closes the session when the API rejects the renewal', async () => {
    answerRenewal = () => problem(401, 'invalid_refresh_token');

    await expect(httpClient.get('/private')).rejects.toMatchObject({ status: 401 });
    expect(currentSession()).toBeNull();
    expect(window.localStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it.each([
    ['the network fails', () => HttpResponse.error(), 'network_error'],
    ['there are too many requests', () => problem(429, 'too_many_requests'), 'too_many_requests'],
    ['the API fails', () => problem(500, 'internal_error'), undefined],
  ])('keeps the session when %s, without retrying', async (_case, answer, code) => {
    answerRenewal = answer;

    await expect(httpClient.get('/private')).rejects.toMatchObject(code ? { code } : {});
    expect(currentSession()).toMatchObject(OLD);
    expect(renewals).toHaveLength(1);
  });

  it('closes the session when the repeated request is rejected too', async () => {
    server.use(http.get('/api/v1/private', () => problem(401, 'unauthenticated')));

    await expect(httpClient.get('/private')).rejects.toMatchObject({ code: 'unauthenticated' });
    expect(renewals).toHaveLength(1);
    expect(currentSession()).toBeNull();
  });

  it('does not bring back a session closed during the renewal', async () => {
    answerRenewal = () => {
      endSession(currentSession()?.id ?? '');
      return HttpResponse.json(NEW);
    };

    await expect(httpClient.get('/private')).rejects.toMatchObject({ code: 'unauthenticated' });
    expect(currentSession()).toBeNull();
  });

  it('does not repeat a request in the name of another user', async () => {
    const other = { accessToken: 'other-access', refreshToken: 'other-refresh' };
    answerRenewal = () => {
      startSession(other);
      return HttpResponse.json(NEW);
    };

    await expect(httpClient.get('/private')).rejects.toMatchObject({ code: 'unauthenticated' });
    expect(currentSession()).toMatchObject(other);
  });

  it('does not renew after another error', async () => {
    server.use(http.get('/api/v1/private', () => problem(403, 'not_post_author')));

    await expect(httpClient.get('/private')).rejects.toMatchObject({ code: 'not_post_author' });
    expect(renewals).toEqual([]);
  });

  it('does not renew without a session', async () => {
    sessionStore.setState({ session: null });

    await expect(httpClient.get('/private')).rejects.toMatchObject({ code: 'unauthenticated' });
    expect(renewals).toEqual([]);
  });
});
