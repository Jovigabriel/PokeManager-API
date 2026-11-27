import { TrainerRole } from '@domain/entities/trainer';

declare global {
  namespace Express {
    interface Request {
      user: {
        id: string;
        role: TrainerRole;
      };
    }
  }
}

export {};
