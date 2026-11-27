import { Trainer } from '@domain/entities/trainer';

export interface TrainerResponse {
  id: string;
  name: string;
  email: string;
  city: string;
  role: string;
}

export function serializeTrainer(trainer: Trainer): TrainerResponse {
  return {
    id: trainer.id,
    name: trainer.name,
    email: trainer.email,
    city: trainer.city,
    role: trainer.role,
  };
}
