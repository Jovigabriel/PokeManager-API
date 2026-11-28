
import { Trainer } from '@domain/entities/trainer';
import { ITrainerRepository } from '@domain/repositories/trainer-repository';

export class InMemoryTrainerRepository implements ITrainerRepository {
  public trainers: Trainer[] = [];

  async create(trainer: Trainer): Promise<void> {
    this.trainers.push(trainer);
  }

  async findById(id: string): Promise<Trainer | null> {
    return this.trainers.find((trainer) => trainer.id === id) ?? null;
  }

  async findByEmail(email: string): Promise<Trainer | null> {
    return (
      this.trainers.find((trainer) => trainer.email === email) ?? null
    );
  }

  async delete(id: string): Promise<void> {
    this.trainers = this.trainers.filter((trainer) => trainer.id !== id);
  }

  async update(trainer: Trainer): Promise<void> {
    const index = this.trainers.findIndex(
      (item) => item.id === trainer.id,
    );

    if (index !== -1) {
      this.trainers[index] = trainer;
    }
  }
}
