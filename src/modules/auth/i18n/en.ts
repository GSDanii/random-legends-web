import type { AuthMessages } from './es';

export const authEn: AuthMessages = {
  nav: {
    signIn: 'Sign in',
    signOut: 'Sign out',
    profile: 'My profile',
  },
  fields: {
    email: 'Email',
    username: 'Username',
    usernameHint: '3 to 20 letters, numbers or underscores.',
    password: 'Password',
    passwordHint: '12 to 128 characters. Spaces count.',
    show: 'Show',
    hide: 'Hide',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
  },
  login: {
    title: 'Sign in',
    submit: 'Sign in',
    noAccount: 'No account yet?',
    register: 'Create one',
    accountCreated: 'Your account is created. Sign in with your email and password.',
  },
  register: {
    title: 'Create account',
    submit: 'Create account',
    haveAccount: 'Already have an account?',
    signIn: 'Sign in',
  },
  profile: {
    title: 'My profile',
    memberSince: 'Member since',
    favourites: 'Favourite champions',
  },
  retryAfter_one: 'Try again in {{count}} second.',
  retryAfter_other: 'Try again in {{count}} seconds.',
  problems: {
    required: 'This field is required.',
    emailFormat: 'Enter a valid email.',
    usernameFormat: 'Use 3 to 20 letters, numbers or underscores.',
    passwordLength: 'The password must have 12 to 128 characters.',
  },
};
