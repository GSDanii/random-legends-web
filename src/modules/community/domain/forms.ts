import { countCharacters } from '#/shared/domain/count-characters';
import { z } from '#/shared/domain/zod';

// The same limits as the API, counted after trimming. If they ever differ, the API wins.
export const TITLE_LENGTH = { min: 3, max: 120 };
export const BODY_LENGTH = { min: 1, max: 3000 };
export const COMMENT_LENGTH = { min: 1, max: 1000 };

export const FIELD_PROBLEMS = ['titleLength', 'bodyLength', 'commentLength'] as const;

export type FieldProblem = (typeof FIELD_PROBLEMS)[number];

export const isFieldProblem = (value: string): value is FieldProblem =>
  FIELD_PROBLEMS.some((problem) => problem === value);

const text = ({ min, max }: typeof TITLE_LENGTH, problem: FieldProblem) =>
  z
    .string()
    .trim()
    .refine((value) => {
      const length = countCharacters(value);
      return length >= min && length <= max;
    }, problem);

export const postSchema = z.object({
  title: text(TITLE_LENGTH, 'titleLength'),
  body: text(BODY_LENGTH, 'bodyLength'),
});

export const commentSchema = z.object({
  body: text(COMMENT_LENGTH, 'commentLength'),
});

export type PostText = z.infer<typeof postSchema>;
export type CommentText = z.infer<typeof commentSchema>;
