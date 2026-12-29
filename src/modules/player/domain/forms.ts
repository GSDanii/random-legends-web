import { PLATFORMS } from '#/modules/player/domain/riot-account';
import { z } from '#/shared/domain/zod';

// The same rules as the API. If they ever differ, the API wins and its code is shown.
const GAME_NAME = /^[\p{L}\p{M}\p{N} ]{3,16}$/u;
const TAG_LINE = /^[\p{L}\p{M}\p{N}]{3,5}$/u;

export const FIELD_PROBLEMS = ['riotIdFormat'] as const;

export type FieldProblem = (typeof FIELD_PROBLEMS)[number];

export const isFieldProblem = (value: string): value is FieldProblem =>
  FIELD_PROBLEMS.some((problem) => problem === value);

const problem = (name: FieldProblem): string => name;

// Without a "#" there is no name, so it fails like any other mistyped one.
const splitRiotId = (value: string) => {
  const separator = value.lastIndexOf('#');
  return {
    gameName: value.slice(0, Math.max(separator, 0)).trim(),
    tagLine: value.slice(separator + 1).trim(),
  };
};

const riotId = z
  .string()
  .transform(splitRiotId)
  .refine(
    ({ gameName, tagLine }) => GAME_NAME.test(gameName) && TAG_LINE.test(tagLine),
    problem('riotIdFormat'),
  );

export const riotAccountSchema = z.object({
  riotId,
  platform: z.enum(PLATFORMS),
});

export type RiotAccountFields = z.input<typeof riotAccountSchema>;
export type RiotAccountValues = z.output<typeof riotAccountSchema>;
