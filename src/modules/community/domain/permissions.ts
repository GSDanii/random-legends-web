import type { User } from '#/modules/auth/domain/user';
import type { Author } from './post';

// Only hides buttons: the API is what decides.
export const canEdit = (user: User | undefined, author: Author): boolean => user?.id === author.id;

export const canDelete = (user: User | undefined, author: Author): boolean =>
  canEdit(user, author) || user?.role === 'ADMIN';
