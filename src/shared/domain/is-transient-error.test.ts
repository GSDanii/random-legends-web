import { describe, expect, it } from 'vitest';
import { ApiError } from './api-error';
import { isTransientError } from './is-transient-error';

describe('isTransientError', () => {
  it('retries a server error', () => {
    expect(isTransientError(new ApiError('unexpected', 503))).toBe(true);
  });

  it('does not retry when Riot is unavailable', () => {
    expect(isTransientError(new ApiError('riot_unavailable', 503))).toBe(false);
  });
});
