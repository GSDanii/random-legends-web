import type { Credentials, Registration } from '#/modules/auth/domain/forms';
import type { User } from '#/modules/auth/domain/user';
import type { SessionTokens } from '#/shared/domain/session';
import { anonymousClient } from '#/shared/infra/http/anonymous-client';
import { httpClient } from '#/shared/infra/http/http-client';
import type { TokensDto, UserDto } from './auth.dto';

export async function register({ email, username, password }: Registration): Promise<void> {
  await anonymousClient.post('/auth/register', { email, username, password });
}

export async function login({ email, password }: Credentials): Promise<SessionTokens> {
  const { data } = await anonymousClient.post<TokensDto>('/auth/login', { email, password });
  return { accessToken: data.accessToken, refreshToken: data.refreshToken };
}

export async function logout(): Promise<void> {
  await httpClient.post('/auth/logout');
}

export async function getCurrentUser(signal: AbortSignal): Promise<User> {
  const { data } = await httpClient.get<UserDto>('/users/me', { signal });
  return { ...data, createdAt: new Date(data.createdAt) };
}
