import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/app-error';
import {
  CreateServiceRequestInput,
  ListServiceRequestsQuery,
  UpdateRequestStatusInput,
} from './requests.schema';
import * as requestsService from './requests.service';

export async function createRequest(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      next(new AppError('No autenticado', 401));
      return;
    }

    const requestRecord = await requestsService.createServiceRequest(
      req.user.userId,
      req.body as CreateServiceRequestInput,
    );

    res.status(201).json({
      status: 'success',
      data: { request: requestRecord },
    });
  } catch (error) {
    next(error);
  }
}

export async function listRequests(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      next(new AppError('No autenticado', 401));
      return;
    }

    const result = await requestsService.listMyServiceRequests(
      req.user,
      req.query as unknown as ListServiceRequestsQuery,
    );

    res.status(200).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateStatus(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      next(new AppError('No autenticado', 401));
      return;
    }

    const requestId = req.params.id;
    if (!requestId) {
      next(new AppError('El identificador de la solicitud es obligatorio', 400));
      return;
    }

    const updated = await requestsService.updateServiceRequestStatus(
      requestId,
      req.user,
      req.body as UpdateRequestStatusInput,
    );

    res.status(200).json({
      status: 'success',
      data: { request: updated },
    });
  } catch (error) {
    next(error);
  }
}
