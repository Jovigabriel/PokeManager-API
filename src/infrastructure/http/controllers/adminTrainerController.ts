import { Request, Response } from 'express';
import { z } from 'zod';

import { ListAdminTrainersUseCase } from '@application/use-cases/listAdminTrainers';

const listQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(10),
});

export class AdminTrainerController {
  constructor(private readonly listAdminTrainers: ListAdminTrainersUseCase) {}

  async list(req: Request, res: Response): Promise<Response> {
    const query = listQuerySchema.parse(req.query);
    const result = await this.listAdminTrainers.execute(query);

    return res.status(200).json(result);
  }
}
