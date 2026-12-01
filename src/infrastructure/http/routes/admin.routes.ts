import { Router } from 'express';

import { GetAdminStatsUseCase } from '@application/use-cases/getAdminStats';
import { ListAdminTrainersUseCase } from '@application/use-cases/listAdminTrainers';
import { PrismaAdminStatsRepository } from '@infrastructure/database/prisma/repositories/PrismaAdminStatsRepository';
import { PrismaAdminTrainerQueryRepository } from '@infrastructure/database/prisma/repositories/PrismaAdminTrainerQueryRepository';
import { AdminStatsController } from '@infrastructure/http/controllers/adminStatsController';
import { AdminTrainerController } from '@infrastructure/http/controllers/adminTrainerController';
import { ensureAuthenticated } from '@infrastructure/http/middlewares/ensureAuthenticated';
import { ensureRole } from '@infrastructure/http/middlewares/ensureRole';

export const adminRoutes = Router();

const controller = new AdminTrainerController(
  new ListAdminTrainersUseCase(new PrismaAdminTrainerQueryRepository()),
);

adminRoutes.get('/trainers', ensureAuthenticated, ensureRole('ADMIN'), (req, res) => {
  return controller.list(req, res);
});

const statsController = new AdminStatsController(
  new GetAdminStatsUseCase(new PrismaAdminStatsRepository()),
);

adminRoutes.get('/stats', ensureAuthenticated, ensureRole('ADMIN'), (req, res) => {
  return statsController.get(req, res);
});
