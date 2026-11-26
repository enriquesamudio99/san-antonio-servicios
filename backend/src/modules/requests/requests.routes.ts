import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/role.middleware';
import { validate } from '../../middlewares/validate.middleware';
import * as requestsController from './requests.controller';
import {
  createServiceRequestSchema,
  listServiceRequestsSchema,
  updateRequestStatusSchema,
} from './requests.schema';

const requestsRouter = Router();

requestsRouter.post(
  '/',
  authenticate,
  authorizeRoles(Role.RESIDENTE),
  validate(createServiceRequestSchema),
  requestsController.createRequest,
);

requestsRouter.get(
  '/',
  authenticate,
  authorizeRoles(Role.RESIDENTE, Role.PRESTADOR, Role.ADMIN),
  validate(listServiceRequestsSchema),
  requestsController.listRequests,
);

requestsRouter.patch(
  '/:id/status',
  authenticate,
  authorizeRoles(Role.RESIDENTE, Role.PRESTADOR, Role.ADMIN),
  validate(updateRequestStatusSchema),
  requestsController.updateStatus,
);

export default requestsRouter;
