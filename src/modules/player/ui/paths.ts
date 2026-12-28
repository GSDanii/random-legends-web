export const matchPath = (matchId: string): string =>
  `/profile/matches/${encodeURIComponent(matchId)}`;

export const participantPath = (matchId: string, number: number): string =>
  `${matchPath(matchId)}/players/${String(number)}`;
