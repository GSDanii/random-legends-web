import { expect, it } from 'vitest';
import { safeNextPath } from './safe-next-path';

it.each(['/profile', '/champions/Ahri', '/champions?search=a&page=2#list'])('keeps %s', (path) => {
  expect(safeNextPath(path)).toBe(path);
});

it.each([
  null,
  '',
  'profile',
  'https://other.example',
  '//other.example',
  '/\\other.example',
  '/\t/other.example',
  '/a/..//other.example',
  'javascript:alert(1)',
])('replaces %j with the home page', (path) => {
  expect(safeNextPath(path)).toBe('/');
});
