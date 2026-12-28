export interface SessionTokens {
  readonly accessToken: string;
  readonly refreshToken: string;
}

// The id stays the same when the tokens are renewed, and changes with every login.
export interface Session extends SessionTokens {
  readonly id: string;
}
