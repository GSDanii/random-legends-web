import type { ApiErrorCode } from '#/shared/domain/api-error-code';
import type { Registration } from './forms';

const FIELDS: Partial<Record<ApiErrorCode, keyof Registration>> = {
  email_taken: 'email',
  invalid_email: 'email',
  username_taken: 'username',
  invalid_username: 'username',
  invalid_password: 'password',
};

export const fieldOf = (code: ApiErrorCode): keyof Registration | null => FIELDS[code] ?? null;
