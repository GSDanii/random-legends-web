import type { UserDto } from '#/modules/auth/infra/auth.dto';
import type { RandomBuildDto } from '#/modules/build/infra/build.dto';
import type { ChampionDto, ChampionSummaryDto } from '#/modules/champion/infra/champion.dto';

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
