import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach, expect, vi } from 'vitest';
import { discardBuildDraft } from '#/modules/community/infra/build-draft-store';
import { sessionStore } from '#/shared/infra/session/session-store';
import { server } from './server';

// Pages load on demand, which can take more than the default second on a busy machine.
configure({ asyncUtilTimeout: 4000 });

const unhandledRequests: string[] = [];

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
  server.events.on('request:unhandled', ({ request }) => {
    unhandledRequests.push(`${request.method} ${request.url}`);
  });
});

beforeEach(() => {
  // jsdom does not implement scrolling.
  vi.stubGlobal('scrollTo', vi.fn());
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  sessionStore.setState({ session: null });
  discardBuildDraft();
  window.localStorage.clear();
  // A request can fail quietly inside the app, so the test fails here.
  expect(unhandledRequests.splice(0)).toEqual([]);
});

afterAll(() => {
  server.close();
});
