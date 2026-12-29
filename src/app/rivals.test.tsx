import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import type { Participant, TeamFacts } from '#/modules/player/domain/match-detail';
import { startSession } from '#/shared/infra/session/session-store';
import {
  lineupPlayer,
  match,
  matchDetail,
  matchPage,
  participant,
  riotAccount,
  tokens,
} from '#/test/fixtures';
import { problem } from '#/test/problem';
import { renderApp } from '#/test/render-app';
import { server } from '#/test/server';

const base = '/api/v1/users/me/riot-account';
const matchUrl = '/profile/matches/EUW1_1';

const twoTeams: readonly Participant[] = [
  participant(1, { team: 200, win: false, damage: 40_000 }),
  participant(2, {
    isYou: true,
    kills: 6,
    assists: 2,
    champion: { id: 'Ahri', name: 'Ahri', imageUrl: 'https://images.test/Ahri.png' },
  }),
  participant(3, { kills: 2, assists: 4, damage: 20_000 }),
  participant(4, { team: 200, win: false, riotId: null }),
];

const rival = {
  riotId: { gameName: 'Player 1', tagLine: 'TEST' },
  league: [{ queue: 'SOLO', tier: 'SILVER', division: 'I', points: 10, wins: 3, losses: 2 }],
};

function linked(participants: readonly Participant[] = twoTeams) {
  server.use(
    http.get(base, () => HttpResponse.json(riotAccount())),
    http.get(`${base}/league`, () => HttpResponse.json({ items: [] })),
    http.get(`${base}/matches`, ({ request }) => {
      const first = new URL(request.url).searchParams.get('page') === '1';
      return HttpResponse.json(matchPage(first ? [match('EUW1_1')] : []));
    }),
    http.get(`${base}/matches/:matchId`, () =>
      HttpResponse.json(matchDetail('EUW1_1', participants)),
    ),
    http.get(`${base}/matches/:matchId/participants/:number`, () => HttpResponse.json(rival)),
    http.get(`${base}/matches/:matchId/participants/:number/matches`, ({ request }) => {
      const page = Number(new URL(request.url).searchParams.get('page'));
      const items = page <= 2 ? [match(`EUW1_${String(page + 10)}`)] : [];
      return HttpResponse.json(matchPage(items));
    }),
  );
}

async function renderSignedIn(path: string) {
  startSession(tokens('Faker'));
  return await renderApp(path);
}

const section = async (name: string) => within(await screen.findByRole('region', { name }));

const rowOf = (text: string): HTMLElement => {
  const row = screen.getByText(text).closest<HTMLElement>('li');
  if (!row) throw new Error(`No row with ${text}`);
  return row;
};

const barOf = (text: string): string => within(rowOf(text)).getByTestId('damage-bar').style.width;

describe('rivals', () => {
  it('shows a match with your team first and the totals of each one', async () => {
    linked();
    await renderSignedIn(matchUrl);

    expect(await screen.findByRole('heading', { level: 1, name: 'Victory' })).toBeInTheDocument();
    const teams = screen.getAllByRole('heading', { level: 2 });
    expect(teams.map((team) => team.textContent)).toEqual(['Your team', 'Enemy team']);
    const yours = await section('Your team');
    expect(yours.getByText('8 / 6 / 6')).toBeInTheDocument();
    expect(yours.getByText('Victory')).toBeInTheDocument();
    expect((await section('Enemy team')).getByText('Defeat')).toBeInTheDocument();
    expect(screen.getByText('31:05')).toBeInTheDocument();
  });

  it('marks your row and links only the players who can be seen', async () => {
    linked();
    await renderSignedIn(matchUrl);
    await screen.findByText('You');

    expect(within(rowOf('You')).queryByRole('link')).not.toBeInTheDocument();
    expect(within(rowOf('Hidden player')).queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Player 1#TEST' })).toHaveAttribute(
      'href',
      `${matchUrl}/players/1`,
    );
  });

  it('measures the damage against the highest of the match', async () => {
    linked();
    await renderSignedIn(matchUrl);
    await screen.findByText('You');

    expect(barOf('Player 1#TEST')).toBe('100%');
    expect(barOf('Player 3#TEST')).toBe('50%');
    expect(within(rowOf('You')).getByText('100%')).toBeInTheDocument();
    expect(within(rowOf('Player 3#TEST')).getByText('75%')).toBeInTheDocument();
    expect(screen.getByText('40,000')).toBeInTheDocument();
  });

  it('numbers more than two teams and copes with a team without kills', async () => {
    linked([
      participant(1, { team: 1, win: false }),
      participant(2, { team: 2, isYou: true }),
      participant(3, { team: 3, win: false, kills: 0, assists: 0 }),
    ]);
    await renderSignedIn(matchUrl);
    await screen.findByText('You');

    const teams = screen.getAllByRole('heading', { level: 2 });
    expect(teams.map((team) => team.textContent)).toEqual(['Team 1', 'Team 2', 'Team 3']);
    expect((await section('Team 1')).getByText('You')).toBeInTheDocument();
    expect((await section('Team 3')).getByText('—')).toBeInTheDocument();
  });

  it('shows the objectives and the bans of each team', async () => {
    const facts = (team: number, towers: number, bans: TeamFacts['bans']): TeamFacts => ({
      team,
      objectives: {
        towers,
        dragons: 0,
        barons: 0,
        heralds: team === 200 ? 1 : 0,
        voidgrubs: null,
        atakhan: null,
      },
      bans,
    });
    const lux = { id: 'Lux', name: 'Lux', imageUrl: 'https://images.test/Lux.png' };
    linked();
    server.use(
      http.get(`${base}/matches/:matchId`, () =>
        HttpResponse.json(
          matchDetail('EUW1_1', twoTeams, {
            teams: [facts(100, 9, [lux, null]), facts(200, 2, [])],
          }),
        ),
      ),
    );
    await renderSignedIn(matchUrl);

    const yours = await section('Your team');
    const enemy = await section('Enemy team');
    const objectivesIn = (team: typeof yours) =>
      within(team.getByRole('list', { name: 'Objectives' }))
        .getAllByRole('listitem')
        .map((row) => row.textContent);
    expect(objectivesIn(yours)).toEqual(['Towers 9', 'Heralds 0']);
    expect(objectivesIn(enemy)).toEqual(['Towers 2', 'Heralds 1']);
    const bans = within(yours.getByRole('list', { name: 'Bans' }));
    expect(bans.getByRole('img', { name: 'Lux' })).toBeInTheDocument();
    expect(bans.getByText('Unknown champion')).toBeInTheDocument();
    expect(enemy.queryByRole('list', { name: 'Bans' })).not.toBeInTheDocument();
  });

  it('opens and closes the rest of the data of a player with the keyboard', async () => {
    linked([participant(1, { isYou: true, largestMultiKill: 3 }), participant(2, { team: 200 })]);
    const { user } = await renderSignedIn(matchUrl);
    const toggle = await screen.findByRole('button', { name: 'More about Player 1#TEST' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('damage taken')).not.toBeInTheDocument();

    toggle.focus();
    await user.keyboard('{Enter}');

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const row = within(rowOf('damage taken'));
    for (const text of ['28,000', '17', '11', 'Triple kill', 'Precision', 'Conqueror', 'Triumph']) {
      expect(row.getByText(text)).toBeInTheDocument();
    }
    expect(row.getByText('Second Wind')).toBeInTheDocument();
    expect(screen.getAllByText('damage taken')).toHaveLength(1);

    await user.keyboard(' ');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('damage taken')).not.toBeInTheDocument();
  });

  it('has nothing to open for a player of an old match', async () => {
    linked([
      participant(1, {
        isYou: true,
        spells: [],
        runes: null,
        level: null,
        visionScore: null,
        wardsPlaced: null,
        wardsKilled: null,
        controlWards: null,
        damageTaken: null,
        largestMultiKill: null,
      }),
    ]);
    await renderSignedIn(matchUrl);
    await screen.findByText('You');

    expect(screen.queryByRole('button', { name: /More about/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Spells and runes' })).not.toBeInTheDocument();
  });

  it('shows both teams in the matches of a rival, without calling any of them yours', async () => {
    linked();
    const lineup = [lineupPlayer(1, { isOwner: true }), lineupPlayer(2, { team: 200 })];
    server.use(
      http.get(`${base}/matches/:matchId/participants/:number/matches`, () =>
        HttpResponse.json(matchPage([match('EUW1_11', { lineup })])),
      ),
    );
    await renderSignedIn(`${matchUrl}/players/1`);

    const theirs = within(await screen.findByRole('list', { name: 'Their team' }));
    expect(theirs.getByText('Player 1')).toBeInTheDocument();
    const opposing = within(screen.getByRole('list', { name: 'Opposing team' }));
    expect(opposing.getByText('Player 2')).toBeInTheDocument();
    expect(screen.queryByText('Your team')).not.toBeInTheDocument();
    expect(opposing.queryByRole('link')).not.toBeInTheDocument();
  });

  it('goes from the profile to a match, to a rival and back', async () => {
    linked();
    let reads = 0;
    server.use(
      http.get(`${base}/matches/:matchId`, () => {
        reads += 1;
        return HttpResponse.json(matchDetail('EUW1_1', twoTeams));
      }),
    );
    const { user } = await renderSignedIn('/profile');

    await user.click(await screen.findByRole('link', { name: 'Ahri' }));
    await user.click(await screen.findByRole('link', { name: 'Player 1#TEST' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Player 1#TEST' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Silver I')).toBeInTheDocument();
    expect(screen.getByText(/ARAM: Mayhem/)).toBeInTheDocument();
    expect(await screen.findByText('Victory')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Ahri' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Load more' }));
    await waitFor(() => {
      expect(screen.getAllByText('Victory')).toHaveLength(2);
    });

    await user.click(screen.getByRole('link', { name: 'Back to match' }));
    expect(await screen.findByText('Hidden player')).toBeInTheDocument();
    expect(reads).toBe(1);

    await user.click(screen.getByRole('link', { name: 'Back to profile' }));
    expect(await screen.findByRole('link', { name: 'Ahri' })).toBeInTheDocument();
  });

  it.each([
    [matchUrl, `${base}/matches/:matchId`, 'match_not_found', 'We could not find that match.'],
    [
      `${matchUrl}/players/1`,
      `${base}/matches/:matchId/participants/:number`,
      'match_not_found',
      'We could not find that match.',
    ],
    [
      `${matchUrl}/players/9`,
      `${base}/matches/:matchId/participants/:number`,
      'participant_not_found',
      'That player is not in the match.',
    ],
    [matchUrl, `${base}/matches/:matchId`, 'riot_account_not_linked', 'Riot account'],
  ])('shows a dead end in %s for %s answering %s', async (path, url, code, title) => {
    linked();
    server.use(http.get(url, () => problem(404, code)));
    await renderSignedIn(path);

    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('link', { name: /Back to/ }),
    );
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
  });

  it.each(['0', '-1', '1.5', 'abc'])('does not ask for the player number %s', async (number) => {
    let requests = 0;
    linked();
    server.use(
      http.get(`${base}/matches/:matchId/participants/:number`, () => {
        requests += 1;
        return HttpResponse.json(rival);
      }),
    );
    await renderSignedIn(`${matchUrl}/players/${number}`);

    expect(
      await screen.findByRole('heading', { name: 'That player is not in the match.' }),
    ).toBeInTheDocument();
    expect(requests).toBe(0);
  });

  it('says when to come back if Riot is not available', async () => {
    linked();
    server.use(
      http.get(`${base}/matches/:matchId`, () =>
        HttpResponse.json(
          { status: 503, code: 'riot_unavailable' },
          {
            status: 503,
            headers: { 'Content-Type': 'application/problem+json', 'Retry-After': '30' },
          },
        ),
      ),
    );
    await renderSignedIn(matchUrl);

    expect(await screen.findByRole('alert')).toHaveTextContent('Try again in 30 seconds.');
    expect(screen.getByRole('link', { name: 'Back to profile' })).toBeInTheDocument();
  });

  it('points to the profile without a linked account', async () => {
    await renderSignedIn(matchUrl);

    expect(
      await screen.findByText('Link your Riot account from your profile to see your matches.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to profile' })).toHaveAttribute(
      'href',
      '/profile',
    );
  });

  it('asks to sign in and comes back to the match', async () => {
    linked();
    const { user } = await renderApp(matchUrl);

    await user.type(await screen.findByLabelText('Email'), 'faker@example.test');
    await user.type(screen.getByLabelText('Password'), 'a-long-test-password');
    await user.click(within(screen.getByRole('main')).getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Victory' })).toBeInTheDocument();
  });

  it('does not show the match read for the previous account', async () => {
    linked();
    let account = riotAccount();
    server.use(
      http.get(base, () => HttpResponse.json(account)),
      http.put(base, () => {
        account = riotAccount({ gameName: 'Caps', linkedAt: '2026-05-01T10:00:00.000Z' });
        server.use(http.get(`${base}/matches/:matchId`, () => problem(404, 'match_not_found')));
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { user, router } = await renderSignedIn(matchUrl);
    await screen.findByText('Hidden player');

    await user.click(screen.getByRole('link', { name: 'Back to profile' }));
    await user.click(await screen.findByRole('button', { name: 'Change' }));
    await user.clear(screen.getByRole('textbox', { name: 'Riot ID' }));
    await user.type(screen.getByRole('textbox', { name: 'Riot ID' }), 'Caps#EUW');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByText('Caps#EUW');
    await router.navigate(matchUrl);

    expect(
      await screen.findByRole('heading', { name: 'We could not find that match.' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Hidden player')).not.toBeInTheDocument();
  });
});
