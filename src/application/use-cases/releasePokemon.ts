import { AppError } from '@domain/errors/app.error';
import { NotFoundError } from '@domain/errors/not-found.error';
import { IPokemonRepository } from '@domain/repositories/pokemon-repository';

interface ReleasePokemonInput {
  trainerId: string;
  currentUserRole: 'TRAINER' | 'GYM_LEADER' | 'ADMIN';
  captureId: string;
}

export class ReleasePokemonUseCase {
  constructor(private pokemonRepository: IPokemonRepository) {}

  async execute({ trainerId, currentUserRole, captureId }: ReleasePokemonInput): Promise<void> {
    const pokemon = await this.pokemonRepository.findById(captureId);

    if (!pokemon) {
      throw new NotFoundError('Pokémon não encontrado.');
    }

    if (currentUserRole !== 'ADMIN' && pokemon.trainerId !== trainerId) {
      throw new AppError('Você não pode liberar um Pokémon que não pertence ao seu time.', 403);
    }

    await this.pokemonRepository.delete(captureId);
  }
}
