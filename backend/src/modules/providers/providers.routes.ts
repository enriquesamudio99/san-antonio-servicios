import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/role.middleware';
import { validate } from '../../middlewares/validate.middleware';
import * as providersController from './providers.controller';
import {
  providerIdParamSchema,
  searchProvidersSchema,
  updateProviderProfileSchema,
  upsertProviderServiceSchema,
} from './providers.schema';

const providersRouter = Router();

// Rutas protegidas del prestador autenticado (antes de /:id)
providersRouter.put(
  '/me/profile',
  authenticate,
  authorizeRoles(Role.PRESTADOR),
  validate(updateProviderProfileSchema),
  providersController.updateMyProfile,
);

providersRouter.post(
  '/me/services',
  authenticate,
  authorizeRoles(Role.PRESTADOR),
  validate(upsertProviderServiceSchema),
  providersController.upsertMyService,
);

// Rutas públicas de búsqueda y detalle
providersRouter.get('/', validate(searchProvidersSchema), providersController.listProviders);
providersRouter.get('/:id', validate(providerIdParamSchema), providersController.getProviderDetail);

export default providersRouter;
