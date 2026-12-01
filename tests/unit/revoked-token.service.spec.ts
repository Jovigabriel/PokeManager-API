import jwt from 'jsonwebtoken';

import { RevokedTokenService } from '@infrastructure/security/revoked-token.service';

describe('RevokedTokenService', () => {
  const secret = 'test-secret-only-for-unit-tests';
  let service: RevokedTokenService;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    service = new RevokedTokenService();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('mantém um token revogado bloqueado enquanto estiver válido', () => {
    const token = jwt.sign({ sub: 'trainer' }, secret, { expiresIn: 90 });
    expect(service.isRevoked(token)).toBe(false);
    service.revoke(token);
    jest.advanceTimersByTime(89_000);
    expect(service.isRevoked(token)).toBe(true);
    jest.advanceTimersByTime(1000);
    expect(service.isRevoked(token)).toBe(false);
  });

  it('expurga tokens expirados automaticamente e encerra o timer quando vazio', () => {
    const token = jwt.sign({ sub: 'trainer' }, secret, { expiresIn: 30 });
    service.revoke(token);
    expect(jest.getTimerCount()).toBe(1);
    jest.advanceTimersByTime(60_000);
    expect(jest.getTimerCount()).toBe(0);
    expect(service.isRevoked(token)).toBe(false);
  });

  it('não armazena tokens inválidos no formato, sem expiração ou já expirados', () => {
    const noExpiry = jwt.sign({ sub: 'trainer' }, secret);
    const expired = jwt.sign({ sub: 'trainer' }, secret, { expiresIn: -1 });
    for (const token of ['invalid', noExpiry, expired]) {
      service.revoke(token);
      expect(service.isRevoked(token)).toBe(false);
    }
    expect(jest.getTimerCount()).toBe(0);
  });
});
