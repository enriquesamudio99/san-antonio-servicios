import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../utils/app-error';
import { CreateReviewInput } from './reviews.schema';
import * as reviewsService from './reviews.service';

export async function createReview(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      next(new AppError('No autenticado', 401));
      return;
    }

    const result = await reviewsService.createReview(
      req.user.userId,
      req.body as CreateReviewInput,
    );

    res.status(201).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
