// Stands in for the Riot API with invented players and matches. It has no dependencies.
import { createServer } from 'node:http';

const PORT = 4000;
const DAY_MS = 86_400_000;
const NEWEST_MATCH = Date.parse('2026-12-20T18:00:00.000Z');
const RANKED_QUEUES = [420, 440];
const QUEUES = [420, 420, 440, 420, 450, 420, 440, 400];
const POSITIONS = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY'];
// Ahri, Garen, Lux, Jinx, Ashe, Darius, Lee Sin, Thresh, Yasuo, Ezreal,
// Annie, Leona, Malphite, Vi, Orianna, Miss Fortune.
const CHAMPIONS = [103, 86, 99, 222, 22, 122, 64, 412, 157, 81, 1, 89, 54, 254, 61, 21];
const BOOTS = [3006, 3020, 3047];
const ITEMS = [3089, 3031, 3157, 3071, 3065, 3075, 3078, 3094, 3135, 3190];
const TRINKETS = [3340, 3364];
// Flash goes with one of these: Ignite, Teleport, Ghost, Exhaust, Barrier.
const SPELLS = [14, 12, 6, 3, 21];
const FLASH = 4;
const SMITE = 11;
// Every rune page has the four runes of its main tree and two of another.
const RUNE_PAGES = [
  { primary: [8000, 8010, 9111, 9104, 8014], secondary: [8400, 8444, 8451] },
  { primary: [8100, 8112, 8143, 8140, 8135], secondary: [8200, 8226, 8237] },
  { primary: [8200, 8229, 8226, 8210, 8237], secondary: [8300, 8345, 8347] },
  { primary: [8400, 8437, 8446, 8473, 8451], secondary: [8000, 9111, 8299] },
];
const BANS = [238, 11, 555, 142, 84, 105, 53, 40, 92, 131];

// The player with a null name is hidden by the game.
const PLAYERS = [
  'Ember Fox',
  'Quiet Harbor',
  'Copper Moth',
  'Slate Otter',
  'Vivid Fern',
  'Night Heron',
  'Amber Lynx',
  null,
  'Pale Comet',
  'Rustic Wren',
].map((gameName, index) => ({ puuid: `stub-player-${String(index)}`, gameName }));

/** @type {Record<string, object[]>} */
const LEAGUES = {
  'stub-player-0': [
    league('RANKED_SOLO_5x5', 'GOLD', 'II', 54, 61, 48),
    league('RANKED_FLEX_SR', 'SILVER', 'I', 12, 20, 17),
  ],
  'stub-player-5': [league('RANKED_SOLO_5x5', 'PLATINUM', 'IV', 31, 88, 79)],
};
const WITH_HISTORY = Object.keys(LEAGUES);

/**
 * @param {string} queueType
 * @param {string} tier
 * @param {string} rank
 * @param {number} leaguePoints
 * @param {number} wins
 * @param {number} losses
 */
function league(queueType, tier, rank, leaguePoints, wins, losses) {
  return { queueType, tier, rank, leaguePoints, wins, losses };
}

/**
 * @param {readonly number[]} list
 * @param {number} index
 */
const pick = (list, index) => list[index % list.length] ?? 0;

/**
 * @param {number} match
 * @param {number} slot
 */
const killsOf = (match, slot) => 2 + ((match * 7 + slot * 3) % 9);

/** @param {number} seed */
function perks(seed) {
  const { primary, secondary } = RUNE_PAGES[seed % RUNE_PAGES.length] ?? {};
  /**
   * @param {string} description
   * @param {readonly number[]} runes
   */
  const tree = (description, [style, ...selections] = []) => ({
    description,
    style,
    selections: selections.map((perk) => ({ perk })),
  });
  return { styles: [tree('primaryStyle', primary), tree('subStyle', secondary)] };
}

/**
 * @param {number} match
 * @param {number} teamId
 */
function team(match, teamId) {
  const win = wins(match, teamId);
  const rift = pick(QUEUES, match) !== 450;
  /** @param {number} kills */
  const taken = (kills) => ({ kills });
  return {
    teamId,
    objectives: {
      tower: taken(win ? 8 + (match % 3) : 2 + (match % 4)),
      dragon: taken(rift ? (win ? 3 : 1) : 0),
      horde: taken(rift ? (win ? 1 : 2) : 0),
      riftHerald: taken(rift && win ? 1 : 0),
      baron: taken(rift && win ? 1 : 0),
    },
    bans: rift
      ? [0, 1, 2, 3, 4].map((turn) => ({
          championId: pick(BANS, match + turn + (teamId === 100 ? 0 : 5)),
        }))
      : [],
  };
}

/**
 * @param {number} match
 * @param {number} teamId
 */
const wins = (match, teamId) => (teamId === 100) === (match % 3 !== 1);

/**
 * @param {number} match
 * @param {number} slot
 */
function participant(match, slot) {
  const player = PLAYERS[slot];
  const teamId = slot < 5 ? 100 : 200;
  const seed = match * 7 + slot * 3 + 4;
  const support = slot % 5 === 4;
  const queueId = pick(QUEUES, match);
  const kills = killsOf(match, slot);
  const teamStart = slot < 5 ? 0 : 5;
  const teamKills = [0, 1, 2, 3, 4].reduce(
    (total, position) => total + killsOf(match, teamStart + position),
    0,
  );
  // Each death is a kill of the other team, so that both sides add up.
  const deaths = killsOf(match, 5 - teamStart + ((slot + 2) % 5));
  return {
    puuid: player?.puuid,
    ...(player?.gameName ? { riotIdGameName: player.gameName, riotIdTagline: 'EUW' } : {}),
    championId: pick(CHAMPIONS, match + slot),
    teamId,
    teamPosition: queueId === 450 ? '' : (POSITIONS[slot % 5] ?? ''),
    win: wins(match, teamId),
    gameEndedInEarlySurrender: false,
    kills,
    deaths,
    assists: Math.round((teamKills - kills) * (0.25 + (seed % 5) / 10)),
    totalMinionsKilled: support ? 24 + seed : 140 + ((seed * 11) % 90),
    neutralMinionsKilled: slot % 5 === 1 ? 110 : 4,
    totalDamageDealtToChampions: 12_000 + ((seed * 1_733) % 21_000),
    goldEarned: 7_800 + ((seed * 911) % 8_000),
    item0: pick(ITEMS, seed),
    item1: pick(ITEMS, seed + 3),
    item2: pick(BOOTS, seed),
    item3: pick(ITEMS, seed + 6),
    item4: pick(ITEMS, seed + 9),
    item5: seed % 2 === 0 ? pick(ITEMS, seed + 1) : 0,
    item6: pick(TRINKETS, seed),
    champLevel: (support ? 12 : 14) + (seed % 4),
    summoner1Id: FLASH,
    summoner2Id: slot % 5 === 1 ? SMITE : pick(SPELLS, seed),
    perks: perks(seed),
    largestMultiKill: kills >= 9 ? 3 : kills >= 6 ? 2 : 1,
    visionScore: (support ? 52 : 14) + (seed % 13),
    wardsPlaced: (support ? 24 : 7) + (seed % 6),
    wardsKilled: seed % 7,
    detectorWardsPlaced: support ? 6 : seed % 4,
    totalDamageTaken: 15_000 + ((seed * 1_291) % 24_000),
  };
}

const MATCHES = QUEUES.map((queueId, index) => {
  const id = `EUW1_700000000${String(index)}`;
  const start = NEWEST_MATCH - index * 3 * DAY_MS;
  const duration = 1_500 + index * 97;
  return {
    metadata: { matchId: id },
    info: {
      gameDuration: duration,
      gameStartTimestamp: start,
      gameEndTimestamp: start + duration * 1000,
      queueId,
      participants: PLAYERS.map((_, slot) => participant(index, slot)),
      teams: [100, 200].map((teamId) => team(index, teamId)),
    },
  };
});

/** @param {URL} url */
function matchIds({ pathname, searchParams }) {
  const puuid = pathname.split('/').at(-2) ?? '';
  if (!WITH_HISTORY.includes(puuid)) return [];
  const ranked = searchParams.get('type') === 'ranked';
  const start = Number(searchParams.get('start') ?? 0);
  const count = Number(searchParams.get('count') ?? 20);
  return MATCHES.filter(({ info }) => RANKED_QUEUES.includes(info.queueId) === ranked)
    .slice(start, start + count)
    .map(({ metadata }) => metadata.matchId);
}

/** @param {string} path */
const lastSegment = (path) => decodeURIComponent(path.split('/').at(-1) ?? '');

/** @type {[RegExp, (url: URL) => object | undefined][]} */
const ROUTES = [
  [
    /\/riot\/account\/v1\/accounts\/by-riot-id\/[^/]+\/[^/]+$/,
    ({ pathname }) => {
      const [name, tag] = pathname.split('/').slice(-2).map(decodeURIComponent);
      const found = PLAYERS.find(({ gameName }) => gameName?.toLowerCase() === name?.toLowerCase());
      if (!found || tag?.toLowerCase() !== 'euw') return undefined;
      return { puuid: found.puuid, gameName: found.gameName, tagLine: 'EUW' };
    },
  ],
  [
    /\/lol\/summoner\/v4\/summoners\/by-puuid\/[^/]+$/,
    (url) => ({ puuid: lastSegment(url.pathname) }),
  ],
  [
    /\/lol\/league\/v4\/entries\/by-puuid\/[^/]+$/,
    (url) => LEAGUES[lastSegment(url.pathname)] ?? [],
  ],
  [/\/lol\/match\/v5\/matches\/by-puuid\/[^/]+\/ids$/, matchIds],
  [
    /\/lol\/match\/v5\/matches\/[^/]+$/,
    ({ pathname }) => MATCHES.find(({ metadata }) => metadata.matchId === lastSegment(pathname)),
  ],
  [
    /\/lol\/platform\/v3\/champion-rotations$/,
    () => ({ sr: CHAMPIONS.slice(0, 12), newplayer: CHAMPIONS.slice(10) }),
  ],
];

const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', 'http://riot');
  const route = ROUTES.find(([pattern]) => pattern.test(url.pathname));
  const body = url.pathname === '/health' ? {} : route?.[1](url);
  response.writeHead(body === undefined ? 404 : 200, { 'content-type': 'application/json' });
  response.end(JSON.stringify(body ?? {}));
});

server.listen(PORT, '0.0.0.0');
process.on('SIGTERM', () => {
  server.close();
  server.closeAllConnections();
});
