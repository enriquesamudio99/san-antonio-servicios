import { NextFunction, Request, Response } from 'express';
import * as catalogService from './catalog.service';

export async function listNeighborhoods(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const neighborhoods = await catalogService.getActiveNeighborhoods();
    res.status(200).json({
      status: 'success',
      data: { neighborhoods },
    });
  } catch (error) {
    next(error);
  }
}

export async function listCategories(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const categories = await catalogService.getActiveCategories();
    res.status(200).json({
      status: 'success',
      data: { categories },
    });
  } catch (error) {
    next(error);
  }
}
