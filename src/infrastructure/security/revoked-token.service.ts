export class RevokedTokenService {
  private revokedTokens = new Set<string>();

  revoke(token: string): void {
    this.revokedTokens.add(token);
  }

  isRevoked(token: string): boolean {
    return this.revokedTokens.has(token);
  }
}

export const revokedTokenService = new RevokedTokenService();
