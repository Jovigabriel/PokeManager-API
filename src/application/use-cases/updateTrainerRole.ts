import { Trainer, TrainerRole } from '@domain/entities/trainer';
import { NotFoundError } from '@domain/errors/not-found.error';
import { ITrainerRepository } from '@domain/repositories/trainer-repository';

interface UpdateTrainerRoleInput {
  trainerId: string;
  role: TrainerRole;
}

export class UpdateTrainerRoleUseCase {
  constructor(private trainerRepository: ITrainerRepository) {}

  async execute({ trainerId, role }: UpdateTrainerRoleInput): Promise<Trainer> {
    const trainer = await this.trainerRepository.findById(trainerId);

    if (!trainer) {
      throw new NotFoundError('Treinador não encontrado.');
    }

    const updatedTrainer = new Trainer({
      id: trainer.id,
      name: trainer.name,
      email: trainer.email,
      city: trainer.city,
      passwordHash: trainer.passwordHash,
      role,
    });

    await this.trainerRepository.update(updatedTrainer);

    return updatedTrainer;
  }
}
