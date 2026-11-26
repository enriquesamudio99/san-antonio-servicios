import { Role } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { env } from '../config/env';
import { AuthenticatedUser } from '../types/express';
import { AppError } from '../utils/app-error';

const VALID_ROLES = new Set<string>(Object.values(Role));

function isAuthenticatedPayload(payload: string | JwtPayload): payload is JwtPayload & AuthenticatedUser {
  if (typeof payload !== 'object' || payload === null) {
    return false;
  }

  return (
    typeof payload.userId === 'string' &&
    typeof payload.email === 'string' &&
    typeof payload.role === 'string' &&
    VALID_ROLES.has(payload.role) &&
    typeof payload.neighborhoodId === 'string'
  );
}

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(new AppError('Token de autenticación no proporcionado', 401));
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    next(new AppError('Token de autenticación vacío', 401));
    return;
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);

    if (!isAuthenticatedPayload(decoded)) {
      next(new AppError('Payload de token inválido', 401));
      return;
    }

    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
      neighborhoodId: decoded.neighborhoodId,
    };

    next();
  } catch (error) {
    next(error);
  }
}
