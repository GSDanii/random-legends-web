import type { Champion } from '#/modules/champion/domain/champion';
import type { ChampionDto } from './champion.dto';

export const toChampion = ({ resource, skins, name, ...champion }: ChampionDto): Champion => ({
  ...champion,
  name,
  resource: resource === '' || resource === 'None' ? null : resource,
  // Riot calls the original look "default".
  skins: skins.map((skin) => (skin.num === 0 ? { ...skin, name } : skin)),
});
