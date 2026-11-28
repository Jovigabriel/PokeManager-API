import {
  ITokenProvider,
  TokenPayload,
} from '@domain/providers/token-provider';

export class FakeTokenProvider implements ITokenProvider {
  generate(payload: TokenPayload): string {
    return `fake-token-${payload.sub}-${payload.role}`;
  }

  verify(token: string): TokenPayload {
    const prefix = 'fake-token-';

    if (!token.startsWith(prefix)) {
      throw new Error('Token inválido.');
    }

    const content = token.slice(prefix.length);
    const lastSeparator = content.lastIndexOf('-');

    if (lastSeparator === -1) {
      throw new Error('Token inválido.');
    }

    const sub = content.slice(0, lastSeparator);
    const role = content.slice(lastSeparator + 1);

    if (
      !sub ||
      (role !== 'TRAINER' &&
        role !== 'GYM_LEADER' &&
        role !== 'ADMIN')
    ) {
      throw new Error('Token inválido.');
    }

    return {
      sub,
      role,
    };
  }
}
