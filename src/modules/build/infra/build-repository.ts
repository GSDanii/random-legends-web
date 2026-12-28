import type { Build } from '#/modules/build/domain/build';
import type { ChampionTag } from '#/modules/champion/domain/champion';
import { httpClient } from '#/shared/infra/http/http-client';
import type { RandomBuildDto } from './build.dto';

export async function getRandomBuild(tag: ChampionTag | null, signal: AbortSignal): Promise<Build> {
  const { data } = await httpClient.get<RandomBuildDto>('/random-build', {
    params: { tag: tag ?? undefined },
    signal,
  });
  return data;
}
