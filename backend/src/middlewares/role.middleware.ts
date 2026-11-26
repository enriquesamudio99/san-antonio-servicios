import { Role } from '@prisma/client';
import { NextFunction, Request, RequestHandler, Response } from 'express';
import { AppError } from '../utils/app-error';

export function authorizeRoles(...allowedRoles: Role[]): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('No autenticado', 401));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError('No tiene permisos para acceder a este recurso', 403));
      return;
    }

    next();
  };
}
