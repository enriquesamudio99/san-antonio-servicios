import { RequestStatus } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/app-error';
import { CreateReviewInput } from './reviews.schema';

export async function createReview(residentId: string, input: CreateReviewInput) {
  return prisma.$transaction(async (tx) => {
    const serviceRequest = await tx.serviceRequest.findUnique({
      where: { id: input.serviceRequestId },
      select: {
        id: true,
        residentId: true,
        providerProfileId: true,
        status: true,
        review: {
          select: { id: true },
        },
      },
    });

    if (!serviceRequest) {
      throw new AppError('Solicitud de servicio no encontrada', 404);
    }

    if (serviceRequest.residentId !== residentId) {
      throw new AppError('Solo el residente solicitante puede calificar este servicio', 403);
    }

    if (serviceRequest.status !== RequestStatus.COMPLETADO) {
      throw new AppError('Solo se pueden calificar solicitudes en estado COMPLETADO', 400);
    }

    if (serviceRequest.review) {
      throw new AppError('Esta solicitud ya cuenta con una reseña registrada', 409);
    }

    const review = await tx.review.create({
      data: {
        serviceRequestId: serviceRequest.id,
        residentId,
        providerProfileId: serviceRequest.providerProfileId,
        rating: input.rating,
        comment: input.comment ?? null,
      },
      select: {
        id: true,
        serviceRequestId: true,
        residentId: true,
        providerProfileId: true,
        rating: true,
        comment: true,
        createdAt: true,
        resident: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
    });

    const stats = await tx.review.aggregate({
      where: { providerProfileId: serviceRequest.providerProfileId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    const averageRating = Number((stats._avg.rating ?? 0).toFixed(2));
    const totalReviews = stats._count.rating;

    await tx.providerProfile.update({
      where: { id: serviceRequest.providerProfileId },
      data: {
        averageRating,
        totalReviews,
      },
    });

    return {
      review,
      providerStats: {
        providerProfileId: serviceRequest.providerProfileId,
        averageRating,
        totalReviews,
      },
    };
  });
}
