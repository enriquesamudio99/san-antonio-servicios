import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/role.middleware';
import { validate } from '../../middlewares/validate.middleware';
import * as reviewsController from './reviews.controller';
import { createReviewSchema } from './reviews.schema';

const reviewsRouter = Router();

reviewsRouter.post(
  '/',
  authenticate,
  authorizeRoles(Role.RESIDENTE),
  validate(createReviewSchema),
  reviewsController.createReview,
);

export default reviewsRouter;
