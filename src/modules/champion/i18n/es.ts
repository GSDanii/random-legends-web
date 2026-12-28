import type { ChampionTag } from '#/modules/champion/domain/champion';
import type { StatName } from '#/modules/champion/domain/champion-stats';

const tags: Record<ChampionTag, string> = {
  Assassin: 'Asesino',
  Fighter: 'Luchador',
  Mage: 'Mago',
  Marksman: 'Tirador',
  Support: 'Apoyo',
  Tank: 'Tanque',
};

const stats: Record<StatName, string> = {
  hp: 'Vida',
  armor: 'Armadura',
  spellblock: 'Resistencia mágica',
  attackdamage: 'Daño de ataque',
  attackrange: 'Alcance',
  movespeed: 'Movimiento',
  attackspeed: 'Velocidad de ataque',
  hpregen: 'Regeneración de vida',
};

export const championEs = {
  tags,
  stats,
  filter: {
    label: 'Filtrar por tipo',
    all: 'Todos',
  },
  list: {
    title: 'Campeones',
    search: 'Buscar por nombre',
    results_one: '{{count}} campeón',
    results_other: '{{count}} campeones',
    empty: 'Ningún campeón coincide con la búsqueda.',
    pageNotFound: 'Esa página no existe.',
    firstPage: 'Volver a la primera página',
  },
  pagination: {
    label: 'Paginación',
    previous: 'Anterior',
    next: 'Siguiente',
    page: 'Página {{page}}',
  },
  rotation: {
    title: 'Gratis esta semana',
    empty: 'No hay campeones en la rotación.',
  },
  detail: {
    lore: 'Historia',
    resource: 'Recurso',
    noResource: 'Ninguno',
    difficulty: 'Dificultad',
    difficultyValue: '{{value}} de 10',
    allyTips: 'Consejos para jugarlo',
    enemyTips: 'Consejos para jugar contra él',
    skins: 'Aspectos',
    notFound: 'Campeón no encontrado',
    back: 'Ver todos los campeones',
    posts: 'Publicaciones con {{name}}',
  },
  favourite: {
    label: 'Favorito',
    signIn: 'Entra para marcar favoritos',
    failed: 'No se ha podido guardar el favorito.',
    empty: 'Todavía no tienes campeones favoritos.',
  },
  compare: {
    title: 'Estadísticas y comparador',
    description: 'Estadísticas de nivel 1. Busca un rival para compararlas.',
    search: 'Buscar un rival',
    noResults: 'Ningún rival coincide.',
    self: 'No se puede comparar un campeón consigo mismo.',
    remove: 'Quitar rival',
    chart: 'Gráfico de estadísticas. Las cifras están en la tabla.',
    stat: 'Estadística',
  },
};

export type ChampionMessages = typeof championEs;
