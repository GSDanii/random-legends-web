import type { LeagueEntry } from '#/modules/player/domain/league';
import {
  resultOf,
  type MatchChampion,
  type MatchPicture,
  type MatchResult,
  type RunesSummary,
} from '#/modules/player/domain/match';
import type { RiotId } from '#/modules/player/domain/riot-account';

export interface RuneTree {
  readonly style: MatchPicture;
  readonly selections: readonly MatchPicture[];
}

export interface Runes {
  readonly primary: RuneTree;
  readonly secondary: RuneTree;
}

export interface Participant {
  readonly number: number;
  readonly team: number;
  readonly riotId: RiotId | null;
  readonly isYou: boolean;
  readonly champion: MatchChampion | null;
  readonly position: string | null;
  readonly win: boolean;
  readonly remake: boolean;
  readonly kills: number;
  readonly deaths: number;
  readonly assists: number;
  readonly minions: number;
  readonly damage: number;
  readonly gold: number;
  readonly items: readonly MatchPicture[];
  readonly spells: readonly MatchPicture[];
  // Null when Riot does not send it, like the rest of the fields below.
  readonly runes: Runes | null;
  readonly level: number | null;
  readonly visionScore: number | null;
  readonly wardsPlaced: number | null;
  readonly wardsKilled: number | null;
  readonly controlWards: number | null;
  readonly damageTaken: number | null;
  readonly largestMultiKill: number | null;
}

export const OBJECTIVES = [
  'towers',
  'dragons',
  'voidgrubs',
  'heralds',
  'barons',
  'atakhan',
] as const;

export type Objective = (typeof OBJECTIVES)[number];

export interface TeamFacts {
  readonly team: number;
  // Null when that objective did not exist yet.
  readonly objectives: Readonly<Record<Objective, number | null>>;
  // An entry is null when the catalogue does not know the champion.
  readonly bans: readonly (MatchChampion | null)[];
}

export interface MatchDetail {
  readonly id: string;
  readonly queueId: number;
  readonly durationSeconds: number;
  readonly startedAt: Date;
  readonly participants: readonly Participant[];
  // Null in modes that Riot does not describe by team, such as Arena.
  readonly teams: readonly TeamFacts[] | null;
}

export interface ParticipantProfile {
  readonly riotId: RiotId;
  readonly league: readonly LeagueEntry[];
}

export interface ObjectiveCount {
  readonly objective: Objective;
  readonly count: number;
}

export interface Team {
  readonly team: number;
  readonly isYours: boolean;
  readonly result: MatchResult;
  readonly kills: number;
  readonly deaths: number;
  readonly assists: number;
  readonly participants: readonly Participant[];
  readonly objectives: readonly ObjectiveCount[];
  readonly bans: TeamFacts['bans'];
}

const sumOf = (participants: readonly Participant[], stat: 'kills' | 'deaths' | 'assists') =>
  participants.reduce((total, participant) => total + participant[stat], 0);

// What nobody took is left out, since most modes do not have every objective.
const objectivesOf = (facts: readonly TeamFacts[], team: number): ObjectiveCount[] => {
  const own = facts.find((candidate) => candidate.team === team);
  if (!own) return [];
  return OBJECTIVES.filter((objective) =>
    facts.some(({ objectives }) => (objectives[objective] ?? 0) > 0),
  ).map((objective) => ({ objective, count: own.objectives[objective] ?? 0 }));
};

// Yours first; the rest keep the order in which they come.
export function teamsOf({
  participants,
  teams: facts,
}: Pick<MatchDetail, 'participants' | 'teams'>): Team[] {
  const grouped = new Map<number, Participant[]>();
  for (const participant of participants) {
    const team = grouped.get(participant.team);
    if (team) team.push(participant);
    else grouped.set(participant.team, [participant]);
  }
  const teams = [...grouped].flatMap(([team, members]) => {
    const [first] = members;
    if (!first) return [];
    return [
      {
        team,
        isYours: members.some((member) => member.isYou),
        result: resultOf(first),
        kills: sumOf(members, 'kills'),
        deaths: sumOf(members, 'deaths'),
        assists: sumOf(members, 'assists'),
        participants: members,
        objectives: objectivesOf(facts ?? [], team),
        bans: facts?.find((candidate) => candidate.team === team)?.bans ?? [],
      },
    ];
  });
  return teams.sort((a, b) => Number(b.isYours) - Number(a.isYours));
}

// Null when the team has no kills to take part in.
export const killParticipationOf = (
  { kills, assists }: Participant,
  teamKills: number,
): number | null => (teamKills === 0 ? null : (kills + assists) / teamKills);

export function runesSummaryOf(runes: Runes | null): RunesSummary | null {
  const keystone = runes?.primary.selections[0];
  return runes && keystone ? { keystone, secondary: runes.secondary.style } : null;
}

// Old matches lack all of it.
export const hasDetailsOf = ({
  runes,
  visionScore,
  wardsPlaced,
  wardsKilled,
  controlWards,
  damageTaken,
}: Participant): boolean =>
  [runes, visionScore, wardsPlaced, wardsKilled, controlWards, damageTaken].some(
    (detail) => detail !== null,
  );

export const highestDamageOf = (participants: readonly Participant[]): number =>
  Math.max(0, ...participants.map((participant) => participant.damage));

export const participantNumberOf = (value: string): number | null => {
  const number = Number(value);
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(number) ? number : null;
};
