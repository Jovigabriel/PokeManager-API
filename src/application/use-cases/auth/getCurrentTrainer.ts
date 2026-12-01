import { TrainerRole } from '@domain/entities/trainer';
import { NotFoundError } from '@domain/errors/not-found.error';
import { ITrainerRepository } from '@domain/repositories/trainer-repository';

interface CurrentTrainerOutput {
  id: string;
  name: string;
  email: string;
  city: string;
  role: TrainerRole;
}

export class GetCurrentTrainerUseCase {
  constructor(private trainerRepository: ITrainerRepository) {}

  async execute(trainerId: string): Promise<CurrentTrainerOutput> {
    const trainer = await this.trainerRepository.findById(trainerId);

    if (!trainer) {
      throw new NotFoundError('Treinador não encontrado.');
    }

    return {
      id: trainer.id,
      name: trainer.name,
      email: trainer.email,
      city: trainer.city,
      role: trainer.role,
    };
  }
}
