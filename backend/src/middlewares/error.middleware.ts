import { Prisma } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { ZodError } from 'zod';
import { AppError } from '../utils/app-error';

export { AppError };

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(`Ruta no encontrada: ${req.method} ${req.originalUrl}`, 404));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      status: 'error',
      message: 'Error de validación en los datos enviados',
      errors: err.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
      ...(err.details !== undefined ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'campo único';
      res.status(409).json({
        status: 'error',
        message: `Ya existe un registro con el mismo valor en: ${target}`,
      });
      return;
    }

    if (err.code === 'P2025') {
      res.status(404).json({
        status: 'error',
        message: 'El recurso solicitado no fue encontrado',
      });
      return;
    }

    if (err.code === 'P2003') {
      res.status(400).json({
        status: 'error',
        message: 'Referencia inválida a un recurso relacionado',
      });
      return;
    }
  }

  if (err instanceof TokenExpiredError) {
    res.status(401).json({
      status: 'error',
      message: 'El token de autenticación ha expirado',
    });
    return;
  }

  if (err instanceof JsonWebTokenError) {
    res.status(401).json({
      status: 'error',
      message: 'Token de autenticación inválido',
    });
    return;
  }

  console.error('Error interno no controlado:', err);
  res.status(500).json({
    status: 'error',
    message: 'Error interno del servidor',
  });
}
