import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/app-error';
import {
  SearchProvidersQuery,
  UpdateProviderProfileInput,
  UpsertProviderServiceInput,
} from './providers.schema';
import * as providersService from './providers.service';

export async function listProviders(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await providersService.searchProviders(
      req.query as unknown as SearchProvidersQuery,
    );
    res.status(200).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getProviderDetail(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const providerId = req.params.id;
    if (!providerId) {
      next(new AppError('El identificador del prestador es obligatorio', 400));
      return;
    }

    const provider = await providersService.getProviderById(providerId);
    res.status(200).json({
      status: 'success',
      data: { provider },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateMyProfile(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      next(new AppError('No autenticado', 401));
      return;
    }

    const provider = await providersService.updateMyProviderProfile(
      req.user.userId,
      req.body as UpdateProviderProfileInput,
    );

    res.status(200).json({
      status: 'success',
      data: { provider },
    });
  } catch (error) {
    next(error);
  }
}

export async function upsertMyService(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      next(new AppError('No autenticado', 401));
      return;
    }

    const service = await providersService.upsertMyProviderService(
      req.user.userId,
      req.body as UpsertProviderServiceInput,
    );

    res.status(200).json({
      status: 'success',
      data: { service },
    });
  } catch (error) {
    next(error);
  }
}
