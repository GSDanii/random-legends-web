import type { FieldProblem } from '#/modules/auth/domain/forms';

const problems: Record<FieldProblem, string> = {
  required: 'Este campo es obligatorio.',
  emailFormat: 'Escribe un correo válido.',
  usernameFormat: 'Usa entre 3 y 20 letras, números o guiones bajos.',
  passwordLength: 'La contraseña debe tener entre 12 y 128 caracteres.',
};

export const authEs = {
  nav: {
    signIn: 'Entrar',
    signOut: 'Salir',
    profile: 'Mi perfil',
  },
  fields: {
    email: 'Correo',
    username: 'Nombre de usuario',
    usernameHint: 'De 3 a 20 letras, números o guiones bajos.',
    password: 'Contraseña',
    passwordHint: 'De 12 a 128 caracteres. Los espacios cuentan.',
    show: 'Ver',
    hide: 'Ocultar',
    showPassword: 'Mostrar contraseña',
    hidePassword: 'Ocultar contraseña',
  },
  login: {
    title: 'Entrar',
    submit: 'Entrar',
    noAccount: '¿No tienes cuenta?',
    register: 'Crea una',
    accountCreated: 'Tu cuenta está creada. Entra con tu correo y contraseña.',
  },
  register: {
    title: 'Crear cuenta',
    submit: 'Crear cuenta',
    haveAccount: '¿Ya tienes cuenta?',
    signIn: 'Entra',
  },
  profile: {
    title: 'Mi perfil',
    memberSince: 'Cuenta creada',
    favourites: 'Campeones favoritos',
  },
  retryAfter_one: 'Vuelve a intentarlo en {{count}} segundo.',
  retryAfter_other: 'Vuelve a intentarlo en {{count}} segundos.',
  problems,
};

export type AuthMessages = typeof authEs;
