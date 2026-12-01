import { randomUUID } from 'node:crypto';

import { Trainer } from '@domain/entities/trainer';
import { AppError } from '@domain/errors/app.error';
import { IHashProvider } from '@domain/providers/hash-provider';
import { ITrainerRepository } from '@domain/repositories/trainer-repository';

interface BootstrapAdminInput {
  name: string;
  email: string;
  city: string;
  password: string;
}

export class BootstrapAdminUseCase {
  constructor(
    private trainerRepository: ITrainerRepository,
    private hashProvider: IHashProvider,
  ) {}

  async execute({ name, email, city, password }: BootstrapAdminInput): Promise<Trainer> {
    const existing = await this.trainerRepository.findByEmail(email);

    // Não promove contas preexistentes, não altera senhas nem redefine perfis.
    if (existing) {
      throw new AppError(
        'Já existe uma conta com o e-mail do administrador. Nenhuma alteração foi feita.',
        409,
      );
    }

    const passwordHash = await this.hashProvider.hash(password);
    const admin = new Trainer({
      id: randomUUID(),
      name,
      email,
      city,
      passwordHash,
      role: 'ADMIN',
    });

    await this.trainerRepository.create(admin);
    return admin;
  }
}
