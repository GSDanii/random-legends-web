import { http, HttpResponse } from 'msw';
import {
  account,
  champion,
  cursorPage,
  favouritePage,
  post,
  randomBuild,
  summary,
  tokens,
  uuid,
} from './fixtures';
import { problem } from './problem';

// What the API answers unless a test says otherwise.
export const handlers = [
  http.get('/api/v1/random-build', () => HttpResponse.json(randomBuild('Ahri'))),
  http.get('/api/v1/champion-rotation', () =>
    HttpResponse.json({ champions: [summary('Garen')], newPlayerChampions: [] }),
  ),
  http.get('/api/v1/champions', () =>
    HttpResponse.json({ items: [summary('Ahri')], page: 1, pageSize: 24, total: 1 }),
  ),
  http.get<{ id: string }>('/api/v1/champions/:id', ({ params }) =>
    HttpResponse.json(champion(params.id)),
  ),
  http.post('/api/v1/auth/register', () => HttpResponse.json(account('Faker'), { status: 201 })),
  http.post('/api/v1/auth/login', () => HttpResponse.json(tokens('Faker'))),
  http.post('/api/v1/auth/logout', () => new HttpResponse(null, { status: 204 })),
  http.get('/api/v1/users/me', () => HttpResponse.json(account('Faker'))),
  http.get('/api/v1/users/me/favourite-champions', () => HttpResponse.json(favouritePage([]))),
  http.put(
    '/api/v1/users/me/favourite-champions/:id',
    () => new HttpResponse(null, { status: 204 }),
  ),
  http.delete(
    '/api/v1/users/me/favourite-champions/:id',
    () => new HttpResponse(null, { status: 204 }),
  ),
  http.get('/api/v1/users/me/riot-account', () => problem(404, 'riot_account_not_linked')),
  http.get('/api/v1/posts', () => HttpResponse.json(cursorPage([post(1)]))),
  http.get<{ id: string }>('/api/v1/posts/:id', ({ params }) =>
    HttpResponse.json(post(1, { id: params.id })),
  ),
  http.get('/api/v1/posts/:id/comments', () => HttpResponse.json(cursorPage([]))),
  http.post('/api/v1/posts', () => HttpResponse.json({ id: uuid(9) }, { status: 201 })),
  http.put('/api/v1/posts/:id', () => new HttpResponse(null, { status: 204 })),
  http.delete('/api/v1/posts/:id', () => new HttpResponse(null, { status: 204 })),
  http.post('/api/v1/posts/:id/comments', () =>
    HttpResponse.json({ id: uuid(1099) }, { status: 201 }),
  ),
  http.delete('/api/v1/comments/:id', () => new HttpResponse(null, { status: 204 })),
];
