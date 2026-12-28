import type { UserDto } from '#/modules/auth/infra/auth.dto';
import type { RandomBuildDto } from '#/modules/build/infra/build.dto';
import type { CommentDto, PostDto } from '#/modules/community/infra/community.dto';
import type { ChampionDto, ChampionSummaryDto } from '#/modules/champion/infra/champion.dto';
import type { MatchDto, RiotAccountDto } from '#/modules/player/infra/player.dto';

export const summary = (id: string, name: string = id): ChampionSummaryDto => ({
  id,
  name,
  title: `the ${name}`,
  tags: ['Mage'],
  imageUrl: `https://images.test/${id}.png`,
  portraitUrl: `https://images.test/${id}-portrait.jpg`,
});

export const champion = (id: string, changes: Partial<ChampionDto> = {}): ChampionDto => ({
  ...summary(id),
  lore: `The story of ${id}.`,
  resource: 'Mana',
  difficulty: 5,
  allyTips: [`Play ${id} well.`],
  enemyTips: [`Avoid ${id}.`],
  stats: {
    hp: 590,
    armor: 21,
    spellblock: 30,
    attackdamage: 53,
    attackrange: 550,
    movespeed: 330,
    attackspeed: 0.668,
    hpregen: 2.5,
  },
  skins: [
    { num: 0, name: 'default', splashUrl: `https://images.test/${id}_0.jpg` },
    { num: 1, name: `Dynasty ${id}`, splashUrl: `https://images.test/${id}_1.jpg` },
  ],
  ...changes,
});

const item = (id: number, name: string, gold: number) => ({
  id,
  name,
  gold,
  imageUrl: `https://images.test/item-${String(id)}.png`,
});

export const randomBuild = (id: string): RandomBuildDto => ({
  champion: summary(id),
  boots: item(1, `${id} Boots`, 1100),
  items: [2, 3, 4, 5, 6].map((number) => item(number, `${id} Item ${String(number)}`, 3000)),
});

export const account = (username: string): UserDto => ({
  id: `id-of-${username}`,
  email: `${username}@example.test`,
  username,
  role: 'USER',
  createdAt: '2026-03-05T12:00:00.000Z',
});

export const tokens = (name: string) => ({
  accessToken: `access-${name}`,
  refreshToken: `refresh-${name}`,
  tokenType: 'Bearer',
  expiresIn: 900,
});

export const favouritePage = (ids: readonly string[], total = ids.length) => ({
  items: ids.map((id) => summary(id)),
  page: 1,
  pageSize: 100,
  total,
});

export const uuid = (number: number): string =>
  `00000000-0000-4000-8000-${String(number).padStart(12, '0')}`;

const author = (username: string) => ({ id: `id-of-${username}`, username });

export const post = (number: number, changes: Partial<PostDto> = {}): PostDto => ({
  id: uuid(number),
  author: author('Faker'),
  title: `Post ${String(number)}`,
  body: `The text of post ${String(number)}.`,
  build: null,
  commentCount: 0,
  createdAt: '2026-03-05T12:00:00.000Z',
  updatedAt: '2026-03-05T12:00:00.000Z',
  ...changes,
});

export const postBuild = (id: string): NonNullable<PostDto['build']> => {
  const { champion: picked, boots, items } = randomBuild(id);
  return { champion: picked, items: [boots, ...items] };
};

export const comment = (number: number, username = 'Faker'): CommentDto => ({
  id: uuid(1000 + number),
  author: author(username),
  body: `Comment ${String(number)}`,
  createdAt: '2026-03-06T12:00:00.000Z',
});

export const cursorPage = <Item>(items: readonly Item[], nextCursor: string | null = null) => ({
  items,
  nextCursor,
});

export const riotAccount = (changes: Partial<RiotAccountDto> = {}): RiotAccountDto => ({
  gameName: 'Faker',
  tagLine: 'EUW',
  platform: 'euw1',
  linkedAt: '2026-04-01T10:00:00.000Z',
  ...changes,
});

export const match = (id: string, changes: Partial<MatchDto> = {}): MatchDto => ({
  id,
  champion: { id: 'Ahri', name: 'Ahri', imageUrl: 'https://images.test/Ahri.png' },
  queueId: 420,
  position: 'MIDDLE',
  win: true,
  remake: false,
  kills: 7,
  deaths: 2,
  assists: 9,
  minions: 201,
  items: [{ id: 1, name: 'Ahri Boots', imageUrl: 'https://images.test/item-1.png' }],
  durationSeconds: 1865,
  startedAt: '2026-04-15T18:30:00.000Z',
  ...changes,
});

export const matchPage = (items: readonly MatchDto[]) => ({ items, page: 1, pageSize: 5 });
