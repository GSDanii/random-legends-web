import type { ApiErrorCode } from '#/shared/domain/api-error-code';

const errors: Record<ApiErrorCode, string> = {
  catalog_incomplete: 'El catálogo del juego está incompleto. Inténtalo más tarde.',
  catalog_not_ready: 'El catálogo del juego todavía no está listo. Inténtalo en unos minutos.',
  catalog_source_unavailable: 'No podemos obtener los datos del juego en este momento.',
  champion_not_found: 'No encontramos ese campeón.',
  comment_not_found: 'Ese comentario ya no existe.',
  conflict: 'Algo ha cambiado mientras tanto. Vuelve a intentarlo.',
  email_taken: 'Ya hay una cuenta con ese correo.',
  invalid_build: 'La build no es válida.',
  invalid_comment_body: 'El comentario no es válido.',
  invalid_credentials: 'El correo o la contraseña no son correctos.',
  invalid_cursor: 'No se puede seguir cargando la lista. Recarga la página.',
  invalid_email: 'El correo no es válido.',
  invalid_password: 'La contraseña no es válida.',
  invalid_post_body: 'El texto de la publicación no es válido.',
  invalid_post_title: 'El título de la publicación no es válido.',
  invalid_refresh_token: 'Tu sesión ha caducado. Vuelve a entrar.',
  invalid_riot_id: 'El Riot ID no es válido.',
  invalid_username: 'El nombre de usuario no es válido.',
  match_not_found: 'No encontramos esa partida.',
  not_comment_author: 'Solo puede hacerlo el autor del comentario.',
  not_post_author: 'Solo puede hacerlo el autor de la publicación.',
  participant_not_found: 'Ese jugador no está en la partida.',
  player_not_found: 'No encontramos a ese jugador.',
  post_not_found: 'Esa publicación ya no existe.',
  riot_account_not_linked: 'Todavía no has enlazado tu cuenta de Riot.',
  riot_unavailable: 'Los servicios de Riot no están disponibles ahora mismo.',
  unauthenticated: 'Necesitas entrar para hacer esto.',
  unknown_champion: 'Ese campeón no está en el catálogo.',
  unknown_item: 'Alguno de los objetos no está en el catálogo.',
  user_not_found: 'No encontramos ese usuario.',
  username_taken: 'Ese nombre de usuario ya está en uso.',
  validation_failed: 'Revisa los datos que has enviado.',
  too_many_requests: 'Demasiadas peticiones. Espera un momento.',
  network_error: 'No hay conexión con el servidor. Revisa tu red.',
  timeout: 'El servidor está tardando demasiado.',
  unexpected: 'Algo ha fallado. Inténtalo de nuevo.',
};

export const es = {
  app: {
    name: 'Random Legends',
    title: 'Random Legends: builds al azar para League of Legends',
  },
  layout: {
    skipToContent: 'Saltar al contenido',
    riotNotice:
      'Random Legends is not endorsed by Riot Games and does not reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.',
  },
  language: {
    label: 'Idioma',
    es: 'Español',
    en: 'English',
  },
  common: {
    loading: 'Cargando',
    retry: 'Reintentar',
    reload: 'Recargar la página',
    loadMore: 'Cargar más',
    cancel: 'Cancelar',
    confirmQuestion: '¿Seguro?',
    retryAfter_one: 'Vuelve a intentarlo en {{count}} segundo.',
    retryAfter_other: 'Vuelve a intentarlo en {{count}} segundos.',
  },
  nav: {
    label: 'Principal',
    randomBuild: 'Build al azar',
    champions: 'Campeones',
    community: 'Comunidad',
  },
  home: {
    pitch: 'Te damos un campeón, unas botas y cinco objetos. Tú pones la partida.',
    viewBuild: 'Ver la build',
    anotherChampion: 'Otro campeón',
  },
  notFound: {
    title: 'Página no encontrada',
    description: 'Aquí no hay nada. Puede que el enlace esté mal escrito.',
    backHome: 'Volver al inicio',
  },
  routeError: {
    title: 'No se ha podido mostrar la página',
  },
  errors,
};

export type Messages = typeof es;
