import jwt from 'jsonwebtoken';

export class RevokedTokenService {
  private revokedTokens = new Map<string, number>();
  private cleanupTimer?: NodeJS.Timeout;

  revoke(token: string): void {
    // Logout already verifies the JWT in ensureAuthenticated.
    const payload = jwt.decode(token);
    if (!payload || typeof payload === 'string' || !Number.isFinite(payload.exp)) {
      return;
    }

    const expiresAt = (payload.exp as number) * 1000;
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      return;
    }

    this.revokedTokens.set(token, expiresAt);
    if (!this.cleanupTimer) {
      this.cleanupTimer = setInterval(() => this.cleanup(), 60_000);
      this.cleanupTimer.unref();
    }
  }

  isRevoked(token: string): boolean {
    const expiresAt = this.revokedTokens.get(token);
    if (expiresAt === undefined) {
      return false;
    }
    if (expiresAt <= Date.now()) {
      this.revokedTokens.delete(token);
      this.stopTimerIfEmpty();
      return false;
    }
    return true;
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [token, expiresAt] of this.revokedTokens) {
      if (expiresAt <= now) {
        this.revokedTokens.delete(token);
      }
    }
    this.stopTimerIfEmpty();
  }

  private stopTimerIfEmpty(): void {
    if (this.revokedTokens.size === 0 && this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
      this.cleanupTimer = undefined;
    }
  }
}

export const revokedTokenService = new RevokedTokenService();
