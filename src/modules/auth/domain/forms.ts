import { z } from 'zod';

// Zod would otherwise probe `new Function`, which the Content Security Policy reports.
z.config({ jitless: true });

// The same limits as the API. If they ever differ, the API wins and its code is shown.
const MAX_EMAIL_LENGTH = 254;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME = /^[A-Za-z0-9_]{3,20}$/;
const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_LENGTH = 128;

// The API counts characters, not UTF-16 units.
const hasPasswordLength = (password: string): boolean => {
  const { length } = Array.from(password);
  return length >= MIN_PASSWORD_LENGTH && length <= MAX_PASSWORD_LENGTH;
};

export const FIELD_PROBLEMS = [
  'required',
  'emailFormat',
  'usernameFormat',
  'passwordLength',
] as const;

export type FieldProblem = (typeof FIELD_PROBLEMS)[number];

export const isFieldProblem = (value: string): value is FieldProblem =>
  FIELD_PROBLEMS.some((problem) => problem === value);

const problem = (name: FieldProblem): string => name;

export const loginSchema = z.object({
  email: z.string().trim().min(1, problem('required')),
  password: z.string().min(1, problem('required')),
});

export const registrationSchema = z.object({
  email: z
    .string()
    .trim()
    .max(MAX_EMAIL_LENGTH, problem('emailFormat'))
    .regex(EMAIL, problem('emailFormat')),
  username: z.string().regex(USERNAME, problem('usernameFormat')),
  password: z.string().refine(hasPasswordLength, problem('passwordLength')),
});

export type Credentials = z.infer<typeof loginSchema>;
export type Registration = z.infer<typeof registrationSchema>;
