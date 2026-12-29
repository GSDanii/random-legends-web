import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import type { LeagueEntry } from '#/modules/player/domain/league';
import { startSession } from '#/shared/infra/session/session-store';
import { lineupPlayer, match, matchPage, riotAccount, tokens } from '#/test/fixtures';
import { problem } from '#/test/problem';
import { renderApp } from '#/test/render-app';
import { server } from '#/test/server';

const base = '/api/v1/users/me/riot-account';

const solo: LeagueEntry = {
  queue: 'SOLO',
  tier: 'GOLD',
  division: 'II',
  points: 45,
  wins: 12,
  losses: 1,
};

async function renderProfile() {
  startSession(tokens('Faker'));
  return await renderApp('/profile');
}

function linked(pages = [[match('EUW1_1')]], entries: readonly LeagueEntry[] = [solo]) {
  server.use(
    http.get(base, () => HttpResponse.json(riotAccount())),
    http.get(`${base}/league`, () => HttpResponse.json({ items: entries })),
    http.get(`${base}/matches`, ({ request }) => {
      const page = Number(new URL(request.url).searchParams.get('page'));
      return HttpResponse.json(matchPage(pages[page - 1] ?? []));
    }),
  );
}

const riotId = async () => await screen.findByRole('textbox', { name: 'Riot ID' });
const heading = () => screen.getByRole('heading', { name: 'Riot account' });

describe('riot account', () => {
  it('links an account and shows its rank and matches', async () => {
    let sent: object | null = null;
    let account: ReturnType<typeof riotAccount> | null = null;
    linked();
    server.use(
      http.get(base, () =>
        account ? HttpResponse.json(account) : problem(404, 'riot_account_not_linked'),
      ),
      http.put<never, object>(base, async ({ request }) => {
        sent = await request.json();
        account = riotAccount({ gameName: 'Hide on bush', tagLine: 'KR1', platform: 'kr' });
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { user } = await renderProfile();

    await user.type(await riotId(), '  Hide on bush # KR1 ');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Region' }), 'kr');
    await user.click(screen.getByRole('button', { name: 'Link account' }));

    expect(await screen.findByText('Hide on bush#KR1')).toBeInTheDocument();
    expect(sent).toEqual({ gameName: 'Hide on bush', tagLine: 'KR1', platform: 'kr' });
    expect(await screen.findByText('Gold II')).toBeInTheDocument();
    expect(screen.getByText('45 LP')).toBeInTheDocument();
    expect(screen.getByText('12 wins')).toBeInTheDocument();
    expect(screen.getByText('1 loss')).toBeInTheDocument();
    expect(await screen.findByText('Ranked Solo/Duo')).toBeInTheDocument();
    await waitFor(() => {
      expect(heading()).toHaveFocus();
    });
  });

  it('rejects a mistyped Riot ID without calling the API', async () => {
    const { user } = await renderProfile();

    await user.type(await riotId(), 'Faker');
    await user.click(screen.getByRole('button', { name: 'Link account' }));

    expect(await riotId()).toHaveAccessibleDescription(/Write the Riot ID as Name#TAG/);
    expect(await riotId()).toHaveFocus();
  });

  it('keeps what was typed when the player does not exist', async () => {
    server.use(http.put(base, () => problem(404, 'player_not_found')));
    const { user } = await renderProfile();

    await user.type(await riotId(), 'Faker#EUW');
    await user.click(screen.getByRole('button', { name: 'Link account' }));

    await waitFor(async () => {
      expect(await riotId()).toHaveAccessibleDescription(/We could not find that player/);
    });
    expect(await riotId()).toHaveValue('Faker#EUW');
    expect(await riotId()).toHaveFocus();
  });

  it('changes the account without showing anything of the previous one', async () => {
    let account = riotAccount();
    server.use(
      http.get(base, () => HttpResponse.json(account)),
      http.get(`${base}/league`, () => HttpResponse.json({ items: [] })),
      http.get(`${base}/matches`, () =>
        HttpResponse.json(
          matchPage([
            match(account.gameName, {
              champion: {
                id: account.gameName,
                name: `Champion of ${account.gameName}`,
                imageUrl: 'https://images.test/champion.png',
              },
            }),
          ]),
        ),
      ),
      http.put(base, () => {
        account = riotAccount({ gameName: 'Caps', linkedAt: '2026-05-01T10:00:00.000Z' });
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { user } = await renderProfile();
    expect(await screen.findByText('Champion of Faker')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Change' }));
    expect(await riotId()).toHaveValue('Faker#EUW');
    expect(await riotId()).toHaveFocus();
    await user.clear(await riotId());
    await user.type(await riotId(), 'Caps#EUW');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Champion of Caps')).toBeInTheDocument();
    expect(screen.queryByText('Champion of Faker')).not.toBeInTheDocument();
    expect(screen.getByText('Caps#EUW')).toBeInTheDocument();
    await waitFor(() => {
      expect(heading()).toHaveFocus();
    });
  });

  it('does not keep the previous account when the new one cannot be read', async () => {
    linked();
    server.use(
      http.put(base, () => {
        server.use(http.get(base, () => problem(500, 'unexpected')));
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { user } = await renderProfile();

    await user.click(await screen.findByRole('button', { name: 'Change' }));
    await user.clear(await riotId());
    await user.type(await riotId(), 'Caps#EUW');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(screen.queryByText('Faker#EUW')).not.toBeInTheDocument();
  });

  it('removes the account after confirming', async () => {
    linked();
    server.use(http.delete(base, () => new HttpResponse(null, { status: 204 })));
    const { user } = await renderProfile();

    await user.click(await screen.findByRole('button', { name: 'Remove' }));
    expect(screen.getByText('Are you sure?')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(await riotId()).toHaveValue('');
    expect(screen.queryByText('Gold II')).not.toBeInTheDocument();
    await waitFor(() => {
      expect(heading()).toHaveFocus();
    });
  });

  it('shows both queues when there is no rank', async () => {
    linked([[]], []);
    await renderProfile();

    expect(await screen.findAllByText('Unranked')).toHaveLength(2);
    expect(await screen.findByText('There are no matches to show.')).toBeInTheDocument();
  });

  it('says how every match ended and copes with missing data', async () => {
    linked([
      [
        match('EUW1_1'),
        match('EUW1_2', { win: false, kills: 3, deaths: 0, assists: 4, minions: 1 }),
        match('EUW1_3', {
          remake: true,
          champion: null,
          items: [
            { id: 1, name: null, imageUrl: 'https://images.test/item-1.png' },
            { id: 2, name: 'Without picture', imageUrl: null },
          ],
        }),
      ],
    ]);
    await renderProfile();

    expect(await screen.findByText('Victory')).toBeInTheDocument();
    expect(screen.getByText('Defeat')).toBeInTheDocument();
    expect(screen.getByText('Remake')).toBeInTheDocument();
    expect(screen.getByText('Unknown champion')).toBeInTheDocument();
    expect(screen.getAllByText('31:05')).toHaveLength(3);
    expect(screen.getAllByText('8.0')).toHaveLength(2);
    expect(screen.getByText('Perfect')).toBeInTheDocument();
    expect(screen.getByText('3 / 0 / 4')).toBeInTheDocument();
    expect(screen.getByText('minion')).toBeInTheDocument();
    const lists = screen.getAllByRole('list', { name: 'Items' });
    const items = within(lists[2] ?? document.body);
    expect(items.getAllByRole('presentation')).toHaveLength(1);
    expect(screen.queryByRole('img', { name: 'Without picture' })).not.toBeInTheDocument();
  });

  it('shows who played a match and what stood out, asking only for the list', async () => {
    const details: string[] = [];
    linked([
      [
        match('EUW1_1', {
          damage: 30_000,
          gold: 9000,
          visionScore: 48,
          largestMultiKill: 5,
          killParticipation: 0.75,
          highlights: ['damage', 'vision'],
          lineup: [
            lineupPlayer(1, { team: 200, riotId: null }),
            lineupPlayer(2),
            lineupPlayer(3, { isOwner: true }),
          ],
        }),
      ],
    ]);
    server.use(
      http.get(`${base}/matches/:matchId`, ({ request }) => {
        details.push(request.url);
        return problem(503, 'riot_unavailable');
      }),
    );
    await renderProfile();

    const yours = within(await screen.findByRole('list', { name: 'Your team' }));
    expect(yours.getAllByRole('listitem').map((row) => row.textContent)).toEqual([
      'Player 2',
      'Player 3',
    ]);
    expect(
      within(screen.getByRole('list', { name: 'Enemy team' })).getByText('Hidden'),
    ).toBeInTheDocument();
    expect(screen.getByText('965')).toBeInTheDocument();
    expect(screen.getByText('290')).toBeInTheDocument();
    expect(screen.getByText('48')).toBeInTheDocument();
    expect(screen.getByText('75%')).toBeInTheDocument();
    expect(screen.getByText('Pentakill')).toBeInTheDocument();
    expect(screen.getByText('Most damage')).toBeInTheDocument();
    expect(screen.getByText('Most vision')).toBeInTheDocument();
    expect(screen.queryByText('Most gold')).not.toBeInTheDocument();
    expect(details).toEqual([]);
  });

  it('shows the level, the summoner spells and the runes of a match', async () => {
    linked();
    await renderProfile();

    const loadout = within(await screen.findByRole('group', { name: 'Spells and runes' }));
    expect(loadout.getAllByRole('img').map((icon) => icon.getAttribute('alt'))).toEqual([
      'Flash',
      'Ignite',
      'Electrocute',
      'Sorcery',
    ]);
    expect(screen.getByText('Level').parentElement).toHaveTextContent('Level 16');
  });

  it('leaves out what Riot did not send, and the multikills of a remake', async () => {
    linked([
      [
        match('EUW1_1', {
          remake: true,
          level: null,
          spells: [],
          runes: null,
          visionScore: null,
          killParticipation: null,
          largestMultiKill: 2,
        }),
      ],
    ]);
    await renderProfile();

    expect(await screen.findByText('Remake')).toBeInTheDocument();
    expect(screen.queryByText('Level')).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Spells and runes' })).not.toBeInTheDocument();
    expect(screen.queryByText('vision')).not.toBeInTheDocument();
    expect(screen.queryByText('participation')).not.toBeInTheDocument();
    expect(screen.queryByText('Double kill')).not.toBeInTheDocument();
  });

  it('sums up the latest matches without remakes or Arena', async () => {
    linked([
      [
        match('EUW1_1'),
        match('EUW1_2', { win: false, kills: 1, deaths: 6, assists: 3 }),
        match('EUW1_3', { remake: true }),
        match('EUW1_4', { queueId: 1700 }),
      ],
    ]);
    await renderProfile();

    expect(await screen.findByText('Last 2 matches')).toBeInTheDocument();
    expect(screen.getByText('1 lost')).toBeInTheDocument();
    expect(screen.getByText('2.50')).toBeInTheDocument();
    const champions = within(screen.getByRole('list', { name: 'Most played champions' }));
    expect(champions.getAllByRole('listitem')).toHaveLength(1);
    expect(champions.getByText('2 matches')).toBeInTheDocument();
    expect(champions.getByText('1 won')).toBeInTheDocument();
  });

  it('groups the matches by month', async () => {
    linked([
      [
        match('EUW1_1'),
        match('EUW1_2'),
        match('EUW1_3', { startedAt: '2026-03-15T18:30:00.000Z' }),
      ],
    ]);
    await renderProfile();

    const months = await screen.findAllByRole('heading', { level: 4 });
    expect(months.map((month) => month.textContent)).toEqual(['April 2026', 'March 2026']);
  });

  it('asks for the other type of matches', async () => {
    linked();
    server.use(
      http.get(`${base}/matches`, ({ request }) => {
        const params = new URL(request.url).searchParams;
        const queueId = params.get('type') === 'normal' ? 450 : 420;
        const first = params.get('page') === '1';
        return HttpResponse.json(
          matchPage(first ? [match(`EUW1_${String(queueId)}`, { queueId })] : []),
        );
      }),
    );
    const { user } = await renderProfile();
    expect(await screen.findByText('Ranked Solo/Duo')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Normal and ARAM' }));

    expect(await screen.findByText('ARAM')).toBeInTheDocument();
    expect(screen.queryByText('Ranked Solo/Duo')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Normal and ARAM' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('loads more until an empty page, without repeating a match', async () => {
    linked([[match('EUW1_1')], [match('EUW1_1'), match('EUW1_2')]]);
    const { user } = await renderProfile();
    await screen.findByText('Victory');

    await user.click(screen.getByRole('button', { name: 'Load more' }));
    await waitFor(() => {
      expect(screen.getAllByText('Victory')).toHaveLength(2);
    });
    await user.click(screen.getByRole('button', { name: 'Load more' }));

    expect(await screen.findByText('No more matches')).toBeInTheDocument();
    expect(screen.getAllByText('Victory')).toHaveLength(2);
    expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument();
  });

  it('goes past an empty page when there are more matches after it', async () => {
    linked([[match('EUW1_1')], [], [match('EUW1_2')]]);
    const { user } = await renderProfile();
    await screen.findByText('Victory');

    await user.click(screen.getByRole('button', { name: 'Load more' }));

    await waitFor(() => {
      expect(screen.getAllByText('Victory')).toHaveLength(2);
    });
    expect(screen.queryByText('No more matches')).not.toBeInTheDocument();
  });

  it('says when to come back, without retrying, and keeps the rest of the profile', async () => {
    let requests = 0;
    linked();
    server.use(
      http.get(`${base}/league`, () => {
        requests += 1;
        return HttpResponse.json(
          { status: 503, code: 'riot_unavailable' },
          {
            status: 503,
            headers: { 'Content-Type': 'application/problem+json', 'Retry-After': '30' },
          },
        );
      }),
    );
    await renderProfile();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Riot services are not available right now. Try again in 30 seconds.',
    );
    expect(await screen.findByText('Faker@example.test')).toBeInTheDocument();
    expect(await screen.findByText('Victory')).toBeInTheDocument();
    expect(requests).toBe(1);
  });

  it('forgets the data on signing out', async () => {
    linked();
    const { user, queryClient } = await renderProfile();
    await screen.findByText('Victory');

    const main = within(screen.getByRole('main'));
    await user.click(main.getByRole('button', { name: 'Sign out' }));

    await waitFor(() => {
      const kept = queryClient.getQueriesData({ queryKey: ['me'] });
      expect(kept.filter(([, data]) => data !== undefined)).toEqual([]);
    });
    expect(screen.queryByText('Faker#EUW')).not.toBeInTheDocument();
  });
});
