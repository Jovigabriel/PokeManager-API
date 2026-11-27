import { randomUUID } from 'node:crypto';

import { Trainer } from '@domain/entities/trainer';
import { AppError } from '@domain/errors/app.error';
import { ITrainerRepository } from '@domain/repositories/trainer-repository';

interface CreateTrainerInput {
  name: string;
  email: string;
  city: string;
  passwordHash: string;
}

export class CreateTrainerUseCase {
  constructor(private trainerRepository: ITrainerRepository) {}

  async execute(data: CreateTrainerInput): Promise<Trainer> {
    const trainerAlreadyExists = await this.trainerRepository.findByEmail(
      data.email,
    );

    if (trainerAlreadyExists) {
      throw new AppError(
        'Já existe um Treinador cadastrado com este e-mail.',
        409,
      );
    }

    const trainer = new Trainer({
      id: randomUUID(),
      name: data.name,
      email: data.email,
      city: data.city,
      passwordHash: data.passwordHash,
      role: 'TRAINER',
    });

    await this.trainerRepository.create(trainer);

    return trainer;
  }
}
