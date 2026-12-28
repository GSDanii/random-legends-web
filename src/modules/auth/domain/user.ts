export type UserRole = 'USER' | 'ADMIN';

export interface User {
  readonly id: string;
  readonly email: string;
  readonly username: string;
  readonly role: UserRole;
  readonly createdAt: Date;
}
