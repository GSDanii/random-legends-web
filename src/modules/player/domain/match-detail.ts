import type { LeagueEntry } from '#/modules/player/domain/league';
import {
  resultOf,
  type MatchChampion,
  type MatchItem,
  type MatchResult,
} from '#/modules/player/domain/match';

export interface RiotId {
  readonly gameName: string;
  readonly tagLine: string;
}

export const riotIdText = ({ gameName, tagLine }: RiotId): string => `${gameName}#${tagLine}`;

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
  readonly items: readonly MatchItem[];
}

export interface MatchDetail {
  readonly id: string;
  readonly queueId: number;
  readonly durationSeconds: number;
  readonly startedAt: Date;
  readonly participants: readonly Participant[];
}

export interface ParticipantProfile {
  readonly riotId: RiotId;
  readonly league: readonly LeagueEntry[];
}

export interface Team {
  readonly team: number;
  readonly isYours: boolean;
  readonly result: MatchResult;
  readonly kills: number;
  readonly deaths: number;
  readonly assists: number;
  readonly participants: readonly Participant[];
}

const sumOf = (participants: readonly Participant[], stat: 'kills' | 'deaths' | 'assists') =>
  participants.reduce((total, participant) => total + participant[stat], 0);

// Yours first; the rest keep the order in which they come.
export function teamsOf(participants: readonly Participant[]): Team[] {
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

export const highestDamageOf = (participants: readonly Participant[]): number =>
  Math.max(0, ...participants.map((participant) => participant.damage));

export const participantNumberOf = (value: string): number | null => {
  const number = Number(value);
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(number) ? number : null;
};
