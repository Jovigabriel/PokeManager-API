import { randomUUID } from 'node:crypto';

import { Trainer } from '@domain/entities/trainer';
import { AppError } from '@domain/errors/app.error';
import { IHashProvider } from '@domain/providers/hash-provider';
import { ITrainerRepository } from '@domain/repositories/trainer-repository';

interface RegisterTrainerInput {
  name: string;
  email: string;
  city: string;
  password: string;
}

export class RegisterTrainerUseCase {
  constructor(
    private trainerRepository: ITrainerRepository,
    private hashProvider: IHashProvider,
  ) {}

  async execute(data: RegisterTrainerInput): Promise<Trainer> {
    const trainerAlreadyExists = await this.trainerRepository.findByEmail(
      data.email,
    );

    if (trainerAlreadyExists) {
      throw new AppError(
        'Já existe um Treinador cadastrado com este e-mail.',
        409,
      );
    }

    const passwordHash = await this.hashProvider.hash(data.password);

    const trainer = new Trainer({
      id: randomUUID(),
      name: data.name,
      email: data.email,
      city: data.city,
      passwordHash,
      role: 'TRAINER',
    });

    await this.trainerRepository.create(trainer);

    return trainer;
  }
}
