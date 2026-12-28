import type { FieldProblem } from '#/modules/community/domain/forms';

const problems: Record<FieldProblem, string> = {
  titleLength: 'El título debe tener entre 3 y 120 caracteres.',
  bodyLength: 'El texto debe tener entre 1 y 3000 caracteres.',
  commentLength: 'El comentario debe tener entre 1 y 1000 caracteres.',
};

export const communityEs = {
  list: {
    title: 'Comunidad',
    write: 'Publicar',
    loadMore: 'Cargar más',
    empty: 'Todavía no hay publicaciones.',
    filtered: 'Solo publicaciones con',
    showAll: 'Ver todas las publicaciones',
    unknownChampion: 'No encontramos el campeón por el que quieres filtrar.',
  },
  post: {
    by: 'Por',
    edited: 'Editado',
    items: 'Objetos',
    build: 'Build',
    edit: 'Editar',
    notFound: 'Esta publicación no existe',
    back: 'Ir a la comunidad',
    gone: 'Esta publicación ya no existe.',
  },
  comments: {
    title: 'Comentarios ({{count}})',
    empty: 'Todavía no hay comentarios.',
    field: 'Tu comentario',
    submit: 'Comentar',
    signIn: 'Entra para comentar',
    postGone: 'Esta publicación ya no existe. Tu comentario sigue aquí para que puedas copiarlo.',
  },
  commentCount_one: '{{count}} comentario',
  commentCount_other: '{{count}} comentarios',
  confirm: {
    delete: 'Borrar',
    question: '¿Seguro?',
    cancel: 'Cancelar',
  },
  form: {
    newTitle: 'Nueva publicación',
    editTitle: 'Editar publicación',
    title: 'Título',
    body: 'Texto',
    counter: '{{count}} de {{max}}',
    build: 'Build',
    removeBuild: 'Quitar build',
    noDraft:
      'Sin build. Para adjuntar una, usa «Publicar esta build» en la página de build al azar.',
    noBuild: 'Esta publicación no lleva build.',
    publish: 'Publicar',
    save: 'Guardar cambios',
    notAuthor: 'Solo el autor puede editar esta publicación.',
    viewPost: 'Ver la publicación',
  },
  problems,
};

export type CommunityMessages = typeof communityEs;
