import { Trainer, TrainerRole } from '@domain/entities/trainer';
import { AppError } from '@domain/errors/app.error';
import { NotFoundError } from '@domain/errors/not-found.error';
import { ITrainerRepository } from '@domain/repositories/trainer-repository';

interface UpdateTrainerRoleInput {
  actorId: string;
  trainerId: string;
  role: TrainerRole;
}

export class UpdateTrainerRoleUseCase {
  constructor(private trainerRepository: ITrainerRepository) {}

  async execute({ actorId, trainerId, role }: UpdateTrainerRoleInput): Promise<Trainer> {
    const actor = await this.trainerRepository.findById(actorId);

    // Verifica a role atual no banco, sem depender somente da role do JWT.
    if (!actor || actor.role !== 'ADMIN') {
      throw new AppError('Acesso não autorizado para este recurso.', 403);
    }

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
