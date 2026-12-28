const BASE = 'https://app.invalid';

// Where to go after logging in. Anything that could leave the site becomes the home page.
export function safeNextPath(next: string | null): string {
  if (!next?.startsWith('/')) return '/';
  const url = URL.parse(next, BASE);
  if (url?.origin !== BASE || url.pathname.startsWith('//')) return '/';
  return `${url.pathname}${url.search}${url.hash}`;
}
