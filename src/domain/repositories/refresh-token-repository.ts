export interface RefreshTokenData {
  id: string;
  token: string;
  trainerId: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface IRefreshTokenRepository {
  create(data: {
    token: string;
    trainerId: string;
    expiresAt: Date;
  }): Promise<RefreshTokenData>;

  findByToken(token: string): Promise<RefreshTokenData | null>;

  deleteByToken(token: string): Promise<void>;
}
