import type { UserRole } from '#/modules/auth/domain/user';

export interface TokensDto {
  readonly accessToken: string;
  readonly refreshToken: string;
  readonly tokenType: string;
  readonly expiresIn: number;
}

export interface UserDto {
  readonly id: string;
  readonly email: string;
  readonly username: string;
  readonly role: UserRole;
  readonly createdAt: string;
}
