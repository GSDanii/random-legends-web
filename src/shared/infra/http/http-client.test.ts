import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '#/test/server';
import { httpClient } from './http-client';

const url = '/api/v1/champions';

const problem = (status: number, code: string, headers: Record<string, string> = {}) =>
  HttpResponse.json(
    {
      type: 'about:blank',
      title: 'Error',
      status,
      code,
      detail: 'Internal detail',
    },
    {
      status,
      headers: { 'Content-Type': 'application/problem+json', ...headers },
    },
  );

const answerWith = (response: () => Response) => {
  server.use(http.get(url, response));
};

describe('httpClient errors', () => {
  it('converts a problem without field errors', async () => {
    answerWith(() => problem(404, 'champion_not_found'));

    await expect(httpClient.get('/champions')).rejects.toMatchObject({
      name: 'ApiError',
      code: 'champion_not_found',
      status: 404,
      fields: [],
      retryAfterSeconds: null,
    });
  });

  it('keeps the field errors of a problem', async () => {
    const errors = [{ path: 'email', message: '"email" is required' }];
    answerWith(() =>
      HttpResponse.json(
        { status: 400, code: 'validation_failed', errors },
        { status: 400, headers: { 'Content-Type': 'application/problem+json' } },
      ),
    );

    await expect(httpClient.get('/champions')).rejects.toMatchObject({
      code: 'validation_failed',
      status: 400,
      fields: errors,
    });
  });

  it('reads how long to wait after too many requests', async () => {
    answerWith(() => problem(429, 'too_many_requests', { 'Retry-After': '30' }));

    await expect(httpClient.get('/champions')).rejects.toMatchObject({
      code: 'too_many_requests',
      status: 429,
      retryAfterSeconds: 30,
    });
  });

  it('reports a network error', async () => {
    answerWith(() => HttpResponse.error());

    await expect(httpClient.get('/champions')).rejects.toMatchObject({
      code: 'network_error',
      status: null,
    });
  });

  it('reports a timeout', async () => {
    server.use(
      http.get(url, async () => {
        await delay('infinite');
        return HttpResponse.json({});
      }),
    );

    await expect(httpClient.get('/champions', { timeout: 20 })).rejects.toMatchObject({
      code: 'timeout',
      status: null,
    });
  });

  it('does not trust a response that is not a problem', async () => {
    answerWith(() => new HttpResponse('<h1>Bad Gateway</h1>', { status: 502 }));

    await expect(httpClient.get('/champions')).rejects.toMatchObject({
      code: 'unexpected',
      status: 502,
    });
  });

  it('maps an unknown code to unexpected', async () => {
    answerWith(() => problem(418, 'i_am_a_teapot'));

    await expect(httpClient.get('/champions')).rejects.toMatchObject({
      code: 'unexpected',
      status: 418,
    });
  });
});
