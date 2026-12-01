import { Request, Response } from 'express';

import { CapturePokemonUseCase } from '@application/use-cases/capturePokemon';
import { DeleteTrainerUseCase } from '@application/use-cases/deleteTrainer';
import { GetTrainerTeamUseCase } from '@application/use-cases/getTrainerTeam';
import { ReleasePokemonUseCase } from '@application/use-cases/releasePokemon';
import { UpdateTrainerRoleUseCase } from '@application/use-cases/updateTrainerRole';

import { serializeTrainer } from '../serializers/trainerSerializer';

export class TrainerController {
  constructor(
    private capturePokemonUseCase: CapturePokemonUseCase,
    private getTrainerTeamUseCase: GetTrainerTeamUseCase,
    private deleteTrainerUseCase: DeleteTrainerUseCase,
    private releasePokemonUseCase: ReleasePokemonUseCase,
    private updateTrainerRoleUseCase: UpdateTrainerRoleUseCase,
  ) {}

  async capture(req: Request, res: Response): Promise<Response> {
    const trainerId = String(req.params.trainerId);
    const { pokemonName } = req.body;

    const pokemon = await this.capturePokemonUseCase.execute({
      trainerId,
      pokemonName,
    });

    return res.status(201).json({
      message: 'Pokémon capturado com sucesso!',
      data: {
        id: pokemon.id,
        name: pokemon.name,
        image: pokemon.image,
        hp: pokemon.hp,
        attack: pokemon.attack,
        defense: pokemon.defense,
        types: pokemon.types,
        trainerId: pokemon.trainerId,
      },
    });
  }

  async team(req: Request, res: Response): Promise<Response> {
    const trainerId = String(req.params.trainerId);

    const team = await this.getTrainerTeamUseCase.execute({
      trainerId,
    });

    const formattedTeam = team.map((pokemon) => ({
      id: pokemon.id,
      name: pokemon.name,
      image: pokemon.image,
      hp: pokemon.hp,
      attack: pokemon.attack,
      defense: pokemon.defense,
      types: pokemon.types,
      trainerId: pokemon.trainerId,
    }));

    return res.status(200).json({
      data: formattedTeam,
    });
  }

  async teamMe(req: Request, res: Response): Promise<Response> {
    const team = await this.getTrainerTeamUseCase.execute({
      trainerId: req.user.id,
    });

    return res.status(200).json({
      data: team.map((pokemon) => ({
        id: pokemon.id,
        name: pokemon.name,
        image: pokemon.image,
        hp: pokemon.hp,
        attack: pokemon.attack,
        defense: pokemon.defense,
        types: pokemon.types,
        trainerId: pokemon.trainerId,
      })),
    });
  }

  async delete(req: Request, res: Response): Promise<Response> {
    const trainerId = String(req.params.trainerId);

    await this.deleteTrainerUseCase.execute({
      trainerId,
    });

    return res.status(204).send();
  }

  async captureMe(req: Request, res: Response): Promise<Response> {
    const trainerId = req.user.id;
    const { pokemonName } = req.body;

    const pokemon = await this.capturePokemonUseCase.execute({
      trainerId,
      pokemonName,
    });

    return res.status(201).json({
      id: pokemon.id,
      name: pokemon.name,
      image: pokemon.image,
      hp: pokemon.hp,
      attack: pokemon.attack,
      defense: pokemon.defense,
      level: pokemon.level,
      types: pokemon.types,
      trainerId: pokemon.trainerId,
    });
  }

  async releaseMe(req: Request, res: Response): Promise<Response> {
    const trainerId = req.user.id;
    const captureId = String(req.params.captureId);

    await this.releasePokemonUseCase.execute({
      trainerId,
      currentUserRole: req.user.role,
      captureId,
    });

    return res.status(204).send();
  }

  async updateRole(req: Request, res: Response): Promise<Response> {
    const trainerId = String(req.params.id);
    const { role } = req.body;

    const trainer = await this.updateTrainerRoleUseCase.execute({
      actorId: req.user.id,
      trainerId,
      role,
    });

    return res.status(200).json(serializeTrainer(trainer));
  }
}
