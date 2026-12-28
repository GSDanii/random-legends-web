import { http, HttpResponse } from 'msw';
import { champion, randomBuild, summary } from './fixtures';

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
];
