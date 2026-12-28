// Keeps the page to go back to while moving between the pages that start a session.
export const withNext = (path: string, next: string | null): string =>
  next === null ? path : `${path}?next=${encodeURIComponent(next)}`;
