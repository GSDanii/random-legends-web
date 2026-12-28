import { act, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { toPostBuild } from '#/modules/community/domain/post';
import { attachBuild, buildDraftStore } from '#/modules/community/infra/build-draft-store';
import { endSession, sessionStore, startSession } from '#/shared/infra/session/session-store';
import { account, post, postBuild, tokens, uuid } from '#/test/fixtures';
import { problem } from '#/test/problem';
import { renderApp } from '#/test/render-app';
import { server } from '#/test/server';

const posts = '/api/v1/posts';
const onePost = `${posts}/:id`;

const heading = async (name: string) => await screen.findByRole('heading', { level: 1, name });
const field = async (label: string) => await screen.findByLabelText(label);
const items = () => screen.getByRole('list', { name: 'Items' }).children;

const draft = () => {
  const { champion, items: picked } = postBuild('Ahri');
  attachBuild(toPostBuild(champion, picked));
};

// Records the bodies sent to create or change a post.
function recordSaves() {
  const bodies: string[] = [];
  server.use(
    http.post(posts, async ({ request }) => {
      bodies.push(await request.text());
      return HttpResponse.json({ id: uuid(9) }, { status: 201 });
    }),
    http.put(onePost, async ({ request }) => {
      bodies.push(await request.text());
      return new HttpResponse(null, { status: 204 });
    }),
  );
  return bodies;
}

const buildOfAhri = { championId: 'Ahri', itemIds: [1, 2, 3, 4, 5, 6] };

describe('new post', () => {
  it('publishes the random build after signing in', async () => {
    const bodies = recordSaves();
    const { user, router } = await renderApp('/random-build');

    await user.click(await screen.findByRole('button', { name: 'Publish this build' }));
    await heading('Sign in');
    await user.type(await field('Email'), 'faker@example.test');
    await user.type(screen.getByLabelText('Password'), 'correct horse battery');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    await heading('New post');
    expect(items()).toHaveLength(6);
    await user.type(await field('Title'), 'My build');
    await user.type(await field('Text'), 'It works.');
    await user.click(screen.getByRole('button', { name: 'Publish' }));

    await heading('Post 1');
    expect(router.state.location.pathname).toBe(`/community/${uuid(9)}`);
    expect(router.state.historyAction).toBe('REPLACE');
    expect(bodies).toEqual([
      JSON.stringify({ title: 'My build', body: 'It works.', build: buildOfAhri }),
    ]);
    expect(buildDraftStore.getState().build).toBeNull();
  });

  it('starts without the earlier build from the community page', async () => {
    const bodies = recordSaves();
    startSession(tokens('Faker'));
    draft();
    const { user } = await renderApp('/community');

    await user.click(await screen.findByRole('link', { name: 'Write a post' }));
    await user.type(await field('Title'), '  No build  ');
    await user.type(await field('Text'), 'Just words.');
    await user.click(screen.getByRole('button', { name: 'Publish' }));

    await heading('Post 1');
    expect(bodies).toEqual([
      JSON.stringify({ title: 'No build', body: 'Just words.', build: null }),
    ]);
  });

  it('counts characters like the API and checks them without asking it', async () => {
    const bodies = recordSaves();
    startSession(tokens('Faker'));
    const { user } = await renderApp('/community/new');

    // Two characters, although they take four UTF-16 units.
    await user.type(await field('Title'), ' 😀😀 ');
    await user.click(screen.getByRole('button', { name: 'Publish' }));

    await waitFor(async () => {
      expect(await field('Title')).toHaveAccessibleDescription(
        '2 of 120 The title must have 3 to 120 characters.',
      );
    });
    expect(await field('Title')).toHaveFocus();
    expect(await field('Text')).toHaveAccessibleDescription(/1 to 3000 characters/);
    expect(bodies).toEqual([]);
  });

  it('shows an error of the API in its field and keeps the text', async () => {
    server.use(http.post(posts, () => problem(400, 'invalid_post_body')));
    startSession(tokens('Faker'));
    const { user } = await renderApp('/community/new');

    await user.type(await field('Title'), 'A title');
    await user.type(await field('Text'), 'A text');
    await user.click(screen.getByRole('button', { name: 'Publish' }));

    await waitFor(async () => {
      expect(await field('Text')).toHaveAttribute('aria-invalid', 'true');
    });
    expect(await field('Text')).toHaveValue('A text');
  });

  it('lets an unknown item be removed with the build', async () => {
    let requests = 0;
    server.use(
      http.post(posts, async ({ request }) => {
        requests += 1;
        return (await request.text()).includes('"build":null')
          ? HttpResponse.json({ id: uuid(9) }, { status: 201 })
          : problem(400, 'unknown_item');
      }),
    );
    startSession(tokens('Faker'));
    draft();
    const { user } = await renderApp('/community/new');
    await user.type(await field('Title'), 'A title');
    await user.type(await field('Text'), 'A text');

    await user.click(screen.getByRole('button', { name: 'Publish' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('not in the catalog');
    await user.click(screen.getByRole('button', { name: 'Remove build' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Publish' }));
    await heading('Post 1');
    expect(requests).toBe(2);
  });

  it('forgets the build when the session closes or changes, not when it starts', async () => {
    draft();
    await renderApp('/');

    act(() => {
      startSession(tokens('Faker'));
    });
    expect(buildDraftStore.getState().build).not.toBeNull();

    act(() => {
      startSession(tokens('Other'));
    });
    expect(buildDraftStore.getState().build).toBeNull();

    draft();
    act(() => {
      endSession(sessionStore.getState().session?.id ?? '');
    });
    expect(buildDraftStore.getState().build).toBeNull();
  });
});

describe('editing a post', () => {
  const withBuild = () =>
    http.get(onePost, () => HttpResponse.json(post(1, { build: postBuild('Ahri') })));

  it('sends the build again and shows the saved post', async () => {
    const bodies = recordSaves();
    let saved = 'Post 1';
    server.use(
      http.get(onePost, () =>
        HttpResponse.json(post(1, { title: saved, build: postBuild('Ahri') })),
      ),
      http.put(onePost, async ({ request }) => {
        bodies.push(await request.text());
        saved = 'New title';
        return new HttpResponse(null, { status: 204 });
      }),
    );
    startSession(tokens('Faker'));
    const { user, router } = await renderApp(`/community/${uuid(1)}/edit`);

    await user.clear(await field('Title'));
    await user.type(await field('Title'), 'New title');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    await heading('New title');
    expect(router.state.location.pathname).toBe(`/community/${uuid(1)}`);
    expect(bodies).toEqual([
      JSON.stringify({ title: 'New title', body: 'The text of post 1.', build: buildOfAhri }),
    ]);
  });

  it('removes the build when asked to', async () => {
    const bodies = recordSaves();
    server.use(withBuild());
    startSession(tokens('Faker'));
    const { user } = await renderApp(`/community/${uuid(1)}/edit`);

    await user.click(await screen.findByRole('button', { name: 'Remove build' }));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    await heading('Post 1');
    expect(bodies).toEqual([
      JSON.stringify({ title: 'Post 1', body: 'The text of post 1.', build: null }),
    ]);
  });

  it('does not overwrite what is being written', async () => {
    let title = 'Post 1';
    server.use(http.get(onePost, () => HttpResponse.json(post(1, { title }))));
    startSession(tokens('Faker'));
    const { user, queryClient } = await renderApp(`/community/${uuid(1)}/edit`);
    await user.type(await field('Title'), ' draft');

    title = 'Changed elsewhere';
    await act(async () => {
      await queryClient.refetchQueries({ queryKey: ['post'] });
    });

    expect(await field('Title')).toHaveValue('Post 1 draft');
  });

  it('gives no form to someone else, not even an administrator', async () => {
    server.use(
      http.get('/api/v1/users/me', () => HttpResponse.json({ ...account('Admin'), role: 'ADMIN' })),
    );
    startSession(tokens('Admin'));
    await renderApp(`/community/${uuid(1)}/edit`);

    expect(await screen.findByRole('alert')).toHaveTextContent('Only the author');
    expect(screen.getByRole('link', { name: 'See the post' })).toHaveAttribute(
      'href',
      `/community/${uuid(1)}`,
    );
    expect(screen.queryByLabelText('Title')).not.toBeInTheDocument();
  });
});
