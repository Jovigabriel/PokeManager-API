export interface TokenPayload {
  sub: string;
  role: 'TRAINER' | 'GYM_LEADER' | 'ADMIN';
}

export interface ITokenProvider {
  generate(payload: TokenPayload): string;
  verify(token: string): TokenPayload;
}
