import { Request, Response } from 'express';

import { GetAdminStatsUseCase } from '@application/use-cases/getAdminStats';

export class AdminStatsController {
  constructor(private readonly getAdminStats: GetAdminStatsUseCase) {}

  async get(_req: Request, res: Response): Promise<Response> {
    const stats = await this.getAdminStats.execute();
    return res.status(200).json(stats);
  }
}
