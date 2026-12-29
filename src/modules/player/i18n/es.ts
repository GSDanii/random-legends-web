import type { FieldProblem } from '#/modules/player/domain/forms';
import type { Tier } from '#/modules/player/domain/league';
import type { MatchMode, MatchResult, MatchType, Position } from '#/modules/player/domain/match';
import type { Objective } from '#/modules/player/domain/match-detail';
import type { Platform } from '#/modules/player/domain/riot-account';

const problems: Record<FieldProblem, string> = {
  riotIdFormat: 'Escribe el Riot ID como Nombre#TAG.',
};

const platforms: Record<Platform, string> = {
  br1: 'BR Brasil',
  eun1: 'EUNE Europa Nórdica y Este',
  euw1: 'EUW Europa Oeste',
  jp1: 'JP Japón',
  kr: 'KR Corea',
  la1: 'LAN Latinoamérica Norte',
  la2: 'LAS Latinoamérica Sur',
  me1: 'ME Oriente Medio',
  na1: 'NA Norteamérica',
  oc1: 'OCE Oceanía',
  ru: 'RU Rusia',
  sg2: 'SEA Sudeste Asiático',
  tr1: 'TR Turquía',
  tw2: 'TW Taiwán',
  vn2: 'VN Vietnam',
};

const tiers: Record<Tier, string> = {
  IRON: 'Hierro',
  BRONZE: 'Bronce',
  SILVER: 'Plata',
  GOLD: 'Oro',
  PLATINUM: 'Platino',
  EMERALD: 'Esmeralda',
  DIAMOND: 'Diamante',
  MASTER: 'Maestro',
  GRANDMASTER: 'Gran maestro',
  CHALLENGER: 'Aspirante',
};

const positions: Record<Position, string> = {
  TOP: 'Superior',
  JUNGLE: 'Jungla',
  MIDDLE: 'Central',
  BOTTOM: 'Inferior',
  UTILITY: 'Apoyo',
};

const modes: Record<MatchMode, string> = {
  draft: 'Normal (reclutamiento)',
  soloDuo: 'Clasificatoria individual/dúo',
  blind: 'Normal (a ciegas)',
  flex: 'Clasificatoria flexible',
  aram: 'ARAM',
  swiftplay: 'Swiftplay',
  quickplay: 'Quickplay',
  clash: 'Clash',
  urf: 'URF',
  arena: 'Arena',
  aramMayhem: 'ARAM: Caos',
  other: 'Otro modo',
};

const results: Record<MatchResult, string> = {
  win: 'Victoria',
  loss: 'Derrota',
  remake: 'Repetida',
};

const objectives: Record<Objective, string> = {
  towers: 'Torres',
  dragons: 'Dragones',
  voidgrubs: 'Larvas del vacío',
  heralds: 'Heraldos',
  barons: 'Barones',
  atakhan: 'Atakhan',
};

const types: Record<MatchType, string> = {
  ranked: 'Clasificatorias',
  normal: 'Normales y ARAM',
};

export const playerEs = {
  account: {
    title: 'Cuenta de Riot',
    unlinked: 'Enlaza tu cuenta de Riot para ver aquí tu liga y tus partidas.',
    riotId: 'Riot ID',
    riotIdHint: 'Nombre#TAG',
    region: 'Región',
    link: 'Enlazar',
    save: 'Guardar',
    change: 'Cambiar',
    remove: 'Quitar',
    notice: 'Solo tú ves esta cuenta. Enlazarla no demuestra que sea tuya.',
  },
  league: {
    title: 'Liga',
    queues: {
      SOLO: 'Individual/dúo',
      FLEX: 'Flexible',
    },
    unranked: 'Sin rango',
    points: '{{count}} PL',
    wins_one: '{{count}} victoria',
    wins_other: '{{count}} victorias',
    losses_one: '{{count}} derrota',
    losses_other: '{{count}} derrotas',
  },
  matches: {
    title: 'Partidas',
    type: 'Tipo de partida',
    empty: 'No hay partidas que mostrar.',
    end: 'No hay más partidas',
    notice:
      'Riot no publica las partidas de algunos modos, como ARAM: Caos, así que no aparecen aquí.',
    unknownChampion: 'Campeón desconocido',
    kda: 'KDA',
    perfect: 'Perfecto',
    minions_one: 'súbdito',
    minions_other: 'súbditos',
    items: 'Objetos',
    level: 'Nivel',
    loadout: 'Hechizos y runas',
    vision: 'visión',
  },
  highlights: {
    damage: 'Más daño',
    gold: 'Más oro',
    kills: 'Más asesinatos',
    assists: 'Más asistencias',
    vision: 'Más visión',
  },
  multiKills: {
    double: 'Doble asesinato',
    triple: 'Triple asesinato',
    quadra: 'Cuádruple asesinato',
    penta: 'Pentakill',
  },
  form: {
    games_one: 'Última partida',
    games_other: 'Últimas {{count}} partidas',
    won_one: '{{count}} ganada',
    won_other: '{{count}} ganadas',
    lost_one: '{{count}} perdida',
    lost_other: '{{count}} perdidas',
    played_one: '{{count}} partida',
    played_other: '{{count}} partidas',
    kda: 'KDA medio',
    noDeaths: 'Sin muertes',
    champions: 'Campeones más jugados',
  },
  match: {
    title: 'Partida',
    damagePerMinute: 'daño/min',
    goldPerMinute: 'oro/min',
    back: 'Volver al perfil',
    backToMatch: 'Volver a la partida',
    yourTeam: 'Tu equipo',
    enemyTeam: 'Equipo rival',
    theirTeam: 'Su equipo',
    opposingTeam: 'Equipo contrario',
    team: 'Equipo {{number}}',
    you: 'Tú',
    hidden: 'Jugador oculto',
    hiddenShort: 'Oculto',
    participation: 'participación',
    gold: 'oro',
    damage: 'daño',
    unlinked: 'Enlaza tu cuenta de Riot desde el perfil para ver tus partidas.',
    details: 'Más datos de {{player}}',
    objectives: 'Objetivos',
    bans: 'Bloqueos',
    runes: 'Runas',
    unknownRune: 'Runa desconocida',
    wardsPlaced: 'centinelas puestos',
    wardsKilled: 'centinelas destruidos',
    controlWards: 'centinelas de control',
    damageTaken: 'daño recibido',
  },
  objectives,
  types,
  results,
  modes,
  positions,
  tiers,
  platforms,
  problems,
};

export type PlayerMessages = typeof playerEs;
