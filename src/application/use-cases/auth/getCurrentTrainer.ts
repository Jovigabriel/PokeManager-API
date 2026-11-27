import { NotFoundError } from '@domain/errors/not-found.error';
import { ITrainerRepository } from '@domain/repositories/trainer-repository';

export class GetCurrentTrainerUseCase {
  constructor(private trainerRepository: ITrainerRepository) {}

  async execute(trainerId: string) {
    const trainer = await this.trainerRepository.findById(trainerId);

    if (!trainer) {
      throw new NotFoundError('Treinador não encontrado.');
    }

    return trainer;
  }
}
