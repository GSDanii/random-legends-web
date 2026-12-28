import { HttpResponse } from 'msw';

export const problem = (status: number, code: string) =>
  HttpResponse.json(
    { status, code },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  );
