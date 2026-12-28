import { MutationObserver } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { httpClient } from '#/shared/infra/http/http-client';
import { server } from '#/test/server';
import { createQueryClient } from './create-query-client';

function countRequests(response: () => Response) {
  const counter = { requests: 0 };
  server.use(
    http.all('/api/v1/champions', () => {
      counter.requests += 1;
      return response();
    }),
  );
  return counter;
}

const read = async () =>
  await createQueryClient().query({
    queryKey: ['champions'],
    queryFn: async () => (await httpClient.get<string>('/champions')).data,
    retryDelay: 0,
  });

const status = (code: number) => () => new HttpResponse(null, { status: code });

describe('query client', () => {
  it.each([
    ['a network error', () => HttpResponse.error()],
    ['a server error', status(503)],
  ])('retries a read once after %s', async (_, response) => {
    const counter = countRequests(response);

    await expect(read()).rejects.toThrow();

    expect(counter.requests).toBe(2);
  });

  it.each([400, 401, 404, 429])('does not retry a read after a %i', async (code) => {
    const counter = countRequests(status(code));

    await expect(read()).rejects.toThrow();

    expect(counter.requests).toBe(1);
  });

  it('never retries a mutation', async () => {
    const counter = countRequests(status(503));
    const mutation = new MutationObserver(createQueryClient(), {
      mutationFn: async () => await httpClient.post('/champions'),
    });

    await expect(mutation.mutate()).rejects.toThrow();

    expect(counter.requests).toBe(1);
  });
});
