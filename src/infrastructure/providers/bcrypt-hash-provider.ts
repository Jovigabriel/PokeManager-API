import bcrypt from 'bcrypt';

import { IHashProvider } from '@domain/providers/hash-provider';

export class BcryptHashProvider implements IHashProvider {
  async hash(value: string): Promise<string> {
    return bcrypt.hash(value, 12);
  }

  async compare(value: string, hash: string): Promise<boolean> {
    return bcrypt.compare(value, hash);
  }
}
