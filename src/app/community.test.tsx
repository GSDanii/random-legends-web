import { act, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { startSession } from '#/shared/infra/session/session-store';
import { account, comment, cursorPage, post, postBuild, tokens, uuid } from '#/test/fixtures';
import { problem } from '#/test/problem';
import { renderApp } from '#/test/render-app';
import { server } from '#/test/server';

const posts = '/api/v1/posts';
const onePost = `${posts}/:id`;
const comments = `${onePost}/comments`;

const heading = async (name: string) => await screen.findByRole('heading', { level: 1, name });
const title = async (name: string) => await screen.findByRole('heading', { level: 2, name });
const loadMore = () => screen.getByRole('button', { name: 'Load more' });
const titles = () =>
  screen.getAllByRole('heading', { level: 2 }).map(({ textContent }) => textContent);
const commentField = async () => await screen.findByLabelText('Your comment');

// Serves two pages: the second repeats the last item of the first.
function twoPages(seen: (url: URL) => void = () => undefined) {
  server.use(
    http.get(posts, ({ request }) => {
      const url = new URL(request.url);
      seen(url);
      return HttpResponse.json(
        url.searchParams.has('cursor')
          ? cursorPage([post(2), post(3)])
          : cursorPage([post(1), post(2)], 'next'),
      );
    }),
  );
}

describe('posts', () => {
  it('shows each post with its build and the number of comments', async () => {
    server.use(
      http.get(posts, () =>
        HttpResponse.json(cursorPage([post(1, { build: postBuild('Ahri'), commentCount: 2 })])),
      ),
    );
    await renderApp('/community');

    expect(await title('Post 1')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Post 1' })).toHaveAttribute(
      'href',
      `/community/${uuid(1)}`,
    );
    expect(screen.getByText('2 comments')).toBeInTheDocument();
    expect(screen.getByText('Mar 5, 2026')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Ahri Boots' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Community' })).toHaveAttribute('href', '/community');
  });

  it('filters by champion and removes the filter', async () => {
    const asked: (string | null)[] = [];
    server.use(
      http.get(posts, ({ request }) => {
        asked.push(new URL(request.url).searchParams.get('championId'));
        return HttpResponse.json(cursorPage([post(1)]));
      }),
    );
    const { user, router } = await renderApp('/champions/Ahri');

    await user.click(await screen.findByRole('link', { name: 'Posts with Ahri' }));

    expect(await screen.findByText('Ahri')).toBeInTheDocument();
    expect(await title('Post 1')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'See all posts' }));
    await waitFor(() => {
      expect(asked).toEqual(['Ahri', null]);
    });
    expect(router.state.location.search).toBe('');
  });

  it('does not ask for the posts of a champion id with a wrong format', async () => {
    let requests = 0;
    server.use(
      http.get(posts, () => {
        requests += 1;
        return HttpResponse.json(cursorPage([]));
      }),
    );
    await renderApp('/community?champion=..%2Fusers');

    expect(await screen.findByRole('alert')).toHaveTextContent('could not find the champion');
    expect(screen.getByRole('link', { name: 'See all posts' })).toBeInTheDocument();
    expect(requests).toBe(0);
  });

  it('says that a champion does not exist', async () => {
    server.use(http.get('/api/v1/champions/:id', () => problem(404, 'champion_not_found')));
    await renderApp('/community?champion=Nobody');

    expect(await screen.findByRole('alert')).toHaveTextContent('could not find the champion');
  });

  it('loads more without repeating posts', async () => {
    const limits: (string | null)[] = [];
    twoPages((url) => limits.push(url.searchParams.get('limit')));
    const { user } = await renderApp('/community');
    await title('Post 1');

    await user.click(loadMore());

    await title('Post 3');
    expect(titles()).toEqual(['Post 1', 'Post 2', 'Post 3']);
    expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument();
    expect(limits).toEqual(['20', '20']);
  });

  it('keeps what is loaded when loading more fails', async () => {
    let fails = true;
    server.use(
      http.get(posts, ({ request }) => {
        if (!new URL(request.url).searchParams.has('cursor')) {
          return HttpResponse.json(cursorPage([post(1)], 'next'));
        }
        return fails ? problem(429, 'too_many_requests') : HttpResponse.json(cursorPage([post(2)]));
      }),
    );
    const { user } = await renderApp('/community');
    await title('Post 1');

    await user.click(loadMore());

    expect(await screen.findByRole('alert')).toHaveTextContent('Too many requests');
    expect(titles()).toEqual(['Post 1']);
    fails = false;
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await title('Post 2')).toBeInTheDocument();
  });

  it('starts over when the cursor is no longer valid', async () => {
    let requests = 0;
    server.use(
      http.get(posts, ({ request }) => {
        requests += 1;
        return new URL(request.url).searchParams.has('cursor')
          ? problem(400, 'invalid_cursor')
          : HttpResponse.json(cursorPage([post(requests)], 'next'));
      }),
    );
    const { user } = await renderApp('/community');
    await title('Post 1');

    await user.click(loadMore());

    expect(await title('Post 3')).toBeInTheDocument();
    expect(titles()).toEqual(['Post 3']);
    expect(requests).toBe(3);
  });
});

describe('post', () => {
  it('shows the text as text, never as HTML', async () => {
    const body = '<script>alert(1)</script>\nhttps://example.test';
    server.use(http.get(onePost, () => HttpResponse.json(post(1, { body }))));
    const { container } = await renderApp(`/community/${uuid(1)}`);
    await heading('Post 1');

    expect(screen.getByText(/<script>/).textContent).toBe(body);
    expect(container.querySelector('script')).toBeNull();
    expect(screen.queryByRole('link', { name: /example\.test/ })).not.toBeInTheDocument();
    expect(screen.queryByText('Edited')).not.toBeInTheDocument();
  });

  it('shows the build and says that it was edited', async () => {
    server.use(
      http.get(onePost, () =>
        HttpResponse.json(
          post(1, { build: postBuild('Ahri'), updatedAt: '2026-03-07T12:00:00.000Z' }),
        ),
      ),
    );
    await renderApp(`/community/${uuid(1)}`);
    await heading('Post 1');

    expect(screen.getByRole('link', { name: 'Ahri' })).toHaveAttribute('href', '/champions/Ahri');
    expect(screen.getByRole('list', { name: 'Items' }).children).toHaveLength(6);
    expect(screen.getByText('Edited')).toBeInTheDocument();
  });

  it('asks nothing for an id that is not one', async () => {
    let requests = 0;
    server.use(
      http.get(onePost, () => {
        requests += 1;
        return problem(404, 'post_not_found');
      }),
    );
    await renderApp('/community/nope');

    await heading('This post does not exist');
    expect(screen.getByRole('link', { name: 'Go to the community' })).toBeInTheDocument();
    expect(requests).toBe(0);
  });

  it('says that a post does not exist', async () => {
    server.use(
      http.get(onePost, () => problem(404, 'post_not_found')),
      http.get(comments, () => problem(404, 'post_not_found')),
    );
    await renderApp(`/community/${uuid(1)}`);

    await heading('This post does not exist');
  });

  it.each([
    { who: 'the author', name: 'Faker', role: 'USER', edit: true, remove: true },
    { who: 'an administrator', name: 'Admin', role: 'ADMIN', edit: false, remove: true },
    { who: 'someone else', name: 'Other', role: 'USER', edit: false, remove: false },
  ] as const)('offers $who the actions allowed', async ({ name, role, edit, remove }) => {
    server.use(
      http.get('/api/v1/users/me', () => HttpResponse.json({ ...account(name), role })),
      http.get(comments, () => HttpResponse.json(cursorPage([comment(1)]))),
    );
    startSession(tokens(name));
    await renderApp(`/community/${uuid(1)}`);
    await heading('Post 1');
    // The user is known once the header shows the name.
    await screen.findByRole('link', { name });
    await screen.findByText('Comment 1');

    expect(screen.queryByRole('link', { name: 'Edit' }) !== null).toBe(edit);
    // One for the post and one for the comment.
    expect(screen.queryAllByRole('button', { name: 'Delete' })).toHaveLength(remove ? 2 : 0);
  });

  it('offers nothing without a session, only signing in to comment', async () => {
    server.use(http.get(comments, () => HttpResponse.json(cursorPage([comment(1)]))));
    await renderApp(`/community/${uuid(1)}`);
    await screen.findByText('Comment 1');

    expect(screen.queryByRole('link', { name: 'Edit' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Your comment')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign in to comment' })).toHaveAttribute(
      'href',
      `/login?next=%2Fcommunity%2F${uuid(1)}`,
    );
  });

  it('asks before deleting and goes back to the community', async () => {
    let deleted = 0;
    let reads = 0;
    server.use(
      http.get(onePost, () => {
        reads += 1;
        return HttpResponse.json(post(1));
      }),
      http.delete(onePost, () => {
        deleted += 1;
        return problem(404, 'post_not_found');
      }),
    );
    startSession(tokens('Faker'));
    const { user, router, queryClient } = await renderApp(`/community/${uuid(1)}`);

    await user.click(await screen.findByRole('button', { name: 'Delete' }));

    expect(screen.getByText('Are you sure?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveFocus();
    expect(deleted).toBe(0);

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    await heading('Community');
    expect(router.state.location.pathname).toBe('/community');
    expect(router.state.historyAction).toBe('REPLACE');
    expect(queryClient.getQueryData(['post', uuid(1)])).toBeUndefined();
    expect(deleted).toBe(1);
    expect(reads).toBe(1);
  });
});

describe('comments', () => {
  it('still shows a new comment after leaving and coming back', async () => {
    const saved: ReturnType<typeof comment>[] = [];
    server.use(
      http.get(comments, () => HttpResponse.json(cursorPage(saved))),
      http.post(comments, () => {
        saved.push({ ...comment(1), body: 'Nice build' });
        return HttpResponse.json({ id: uuid(1) }, { status: 201 });
      }),
    );
    startSession(tokens('Faker'));
    const { user, router } = await renderApp(`/community/${uuid(1)}`);
    await user.type(await commentField(), 'Nice build');
    await user.click(screen.getByRole('button', { name: 'Comment' }));
    expect(await screen.findByRole('listitem')).toHaveTextContent('Nice build');

    await act(async () => {
      await router.navigate('/community');
    });
    await heading('Community');
    await act(async () => {
      await router.navigate(-1);
    });

    expect(await screen.findByText('Nice build')).toBeInTheDocument();
  });

  it('shows a new comment although there are pages left, and only once', async () => {
    const bodies: string[] = [];
    const mine = { ...comment(99), body: 'My comment' };
    server.use(
      http.get(onePost, () => HttpResponse.json(post(1, { commentCount: 2 }))),
      http.get(comments, ({ request }) =>
        HttpResponse.json(
          new URL(request.url).searchParams.has('cursor')
            ? cursorPage([comment(2), mine])
            : cursorPage([comment(1)], 'next'),
        ),
      ),
      http.post(comments, async ({ request }) => {
        bodies.push(await request.text());
        return HttpResponse.json({ id: mine.id }, { status: 201 });
      }),
    );
    startSession(tokens('Faker'));
    const { user } = await renderApp(`/community/${uuid(1)}`);
    await screen.findByText('Comment 1');

    await user.type(await commentField(), '  My comment  ');
    await user.click(screen.getByRole('button', { name: 'Comment' }));

    expect(await screen.findByText('My comment', { selector: 'li p' })).toBeInTheDocument();
    expect(await commentField()).toHaveValue('');
    expect(screen.getByRole('heading', { name: 'Comments (3)' })).toBeInTheDocument();
    expect(bodies).toEqual([JSON.stringify({ body: 'My comment' })]);

    await user.click(loadMore());

    await screen.findByText('Comment 2');
    expect(screen.getAllByText('My comment', { selector: 'li p' })).toHaveLength(1);
  });

  it.each([
    [404, 'post_not_found'],
    [409, 'conflict'],
  ])('keeps the text when the post is gone (%i)', async (status, code) => {
    server.use(http.post(comments, () => problem(status, code)));
    startSession(tokens('Faker'));
    const { user } = await renderApp(`/community/${uuid(1)}`);

    await user.type(await commentField(), 'Too late');
    await user.click(screen.getByRole('button', { name: 'Comment' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('This post no longer exists.');
    expect(await commentField()).toHaveValue('Too late');
    expect(await heading('Post 1')).toBeInTheDocument();
  });

  it('checks the length without asking the API', async () => {
    startSession(tokens('Faker'));
    const { user } = await renderApp(`/community/${uuid(1)}`);

    await user.type(await commentField(), '   ');
    await user.click(screen.getByRole('button', { name: 'Comment' }));

    expect(await commentField()).toHaveAccessibleDescription(/1 to 1000 characters/);
  });

  it('deletes a comment after asking, even if it was already gone', async () => {
    server.use(
      http.get(onePost, () => HttpResponse.json(post(1, { commentCount: 1 }))),
      http.get(comments, () => HttpResponse.json(cursorPage([comment(1)]))),
      http.delete('/api/v1/comments/:id', () => problem(404, 'comment_not_found')),
      http.get('/api/v1/users/me', () => HttpResponse.json(account('Faker'))),
    );
    startSession(tokens('Faker'));
    const { user } = await renderApp(`/community/${uuid(1)}`);
    const item = within((await screen.findByText('Comment 1')).closest('li') ?? document.body);

    await user.click(await item.findByRole('button', { name: 'Delete' }));
    await user.click(item.getByRole('button', { name: 'Delete' }));

    const count = await screen.findByRole('heading', { name: 'Comments (0)' });
    expect(screen.queryByText('Comment 1')).not.toBeInTheDocument();
    expect(count).toHaveFocus();
  });
});
