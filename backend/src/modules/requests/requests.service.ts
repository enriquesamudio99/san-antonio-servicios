import { Prisma, RequestStatus, Role } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AuthenticatedUser } from '../../types/express';
import { AppError } from '../../utils/app-error';
import {
  CreateServiceRequestInput,
  ListServiceRequestsQuery,
  UpdateRequestStatusInput,
} from './requests.schema';

const serviceRequestSelect = {
  id: true,
  description: true,
  status: true,
  scheduledDate: true,
  completedAt: true,
  createdAt: true,
  updatedAt: true,
  resident: {
    select: {
      id: true,
      fullName: true,
      phone: true,
      addressDetails: true,
    },
  },
  providerProfile: {
    select: {
      id: true,
      averageRating: true,
      totalReviews: true,
      isVerified: true,
      user: {
        select: {
          id: true,
          fullName: true,
          phone: true,
        },
      },
    },
  },
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
      iconName: true,
    },
  },
  neighborhood: {
    select: {
      id: true,
      name: true,
      city: true,
    },
  },
  review: {
    select: {
      id: true,
      rating: true,
      comment: true,
      createdAt: true,
    },
  },
} satisfies Prisma.ServiceRequestSelect;

export async function createServiceRequest(
  residentId: string,
  input: CreateServiceRequestInput,
) {
  const provider = await prisma.providerProfile.findFirst({
    where: {
      id: input.providerProfileId,
      user: {
        isActive: true,
        role: Role.PRESTADOR,
      },
    },
    select: {
      id: true,
      userId: true,
      services: {
        where: { categoryId: input.categoryId },
        select: { id: true },
      },
      coverageAreas: {
        where: { neighborhoodId: input.neighborhoodId },
        select: { neighborhoodId: true },
      },
    },
  });

  if (!provider) {
    throw new AppError('El prestador seleccionado no existe o no está activo', 404);
  }

  if (provider.userId === residentId) {
    throw new AppError('No puede crear una solicitud dirigida a su propio perfil', 400);
  }

  const [category, neighborhood] = await Promise.all([
    prisma.category.findFirst({
      where: { id: input.categoryId, isActive: true },
      select: { id: true },
    }),
    prisma.neighborhood.findFirst({
      where: { id: input.neighborhoodId, isActive: true },
      select: { id: true },
    }),
  ]);

  if (!category) {
    throw new AppError('La categoría seleccionada no existe o no está activa', 404);
  }

  if (!neighborhood) {
    throw new AppError('El barrio seleccionado no existe o no está activo', 404);
  }

  if (provider.services.length === 0) {
    throw new AppError('El prestador seleccionado no ofrece servicios en esa categoría', 400);
  }

  if (provider.coverageAreas.length === 0) {
    throw new AppError('El prestador seleccionado no tiene cobertura en el barrio indicado', 400);
  }

  const serviceRequest = await prisma.serviceRequest.create({
    data: {
      residentId,
      providerProfileId: input.providerProfileId,
      categoryId: input.categoryId,
      neighborhoodId: input.neighborhoodId,
      description: input.description,
      scheduledDate: input.scheduledDate ?? null,
      status: RequestStatus.PENDIENTE,
    },
    select: serviceRequestSelect,
  });

  return serviceRequest;
}

export async function listMyServiceRequests(
  user: AuthenticatedUser,
  query: ListServiceRequestsQuery,
) {
  const { status, page, limit } = query;
  const where: Prisma.ServiceRequestWhereInput = {};

  if (status) {
    where.status = status;
  }

  if (user.role === Role.RESIDENTE) {
    where.residentId = user.userId;
  } else if (user.role === Role.PRESTADOR) {
    const profile = await prisma.providerProfile.findUnique({
      where: { userId: user.userId },
      select: { id: true },
    });

    if (!profile) {
      throw new AppError('Perfil de prestador no encontrado para este usuario', 404);
    }

    where.providerProfileId = profile.id;
  }

  const skip = (page - 1) * limit;

  const [total, requests] = await Promise.all([
    prisma.serviceRequest.count({ where }),
    prisma.serviceRequest.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: serviceRequestSelect,
    }),
  ]);

  return {
    requests,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function updateServiceRequestStatus(
  requestId: string,
  user: AuthenticatedUser,
  input: UpdateRequestStatusInput,
) {
  const existingRequest = await prisma.serviceRequest.findUnique({
    where: { id: requestId },
    select: {
      id: true,
      residentId: true,
      status: true,
      providerProfile: {
        select: {
          userId: true,
        },
      },
    },
  });

  if (!existingRequest) {
    throw new AppError('Solicitud de servicio no encontrada', 404);
  }

  const isResident = existingRequest.residentId === user.userId;
  const isProvider = existingRequest.providerProfile.userId === user.userId;
  const isAdmin = user.role === Role.ADMIN;

  if (!isResident && !isProvider && !isAdmin) {
    throw new AppError('No tiene permisos para modificar esta solicitud', 403);
  }

  if (
    existingRequest.status === RequestStatus.COMPLETADO ||
    existingRequest.status === RequestStatus.CANCELADO
  ) {
    throw new AppError(
      `La solicitud ya se encuentra en estado ${existingRequest.status} y no puede modificarse`,
      400,
    );
  }

  const nextStatus = input.status;

  if (nextStatus === RequestStatus.ACEPTADO) {
    if (!isProvider) {
      throw new AppError('Solo el prestador asignado puede aceptar la solicitud', 403);
    }
    if (existingRequest.status !== RequestStatus.PENDIENTE) {
      throw new AppError('Solo se pueden aceptar solicitudes en estado PENDIENTE', 400);
    }
  } else if (nextStatus === RequestStatus.COMPLETADO) {
    if (!isProvider) {
      throw new AppError('Solo el prestador asignado puede marcar la solicitud como completada', 403);
    }
    if (existingRequest.status !== RequestStatus.ACEPTADO) {
      throw new AppError('Solo se puede completar una solicitud previamente aceptada', 400);
    }
  } else if (nextStatus === RequestStatus.CANCELADO) {
    if (!isResident && !isProvider && !isAdmin) {
      throw new AppError('No tiene permisos para cancelar esta solicitud', 403);
    }
  }

  const updated = await prisma.serviceRequest.update({
    where: { id: requestId },
    data: {
      status: nextStatus,
      completedAt: nextStatus === RequestStatus.COMPLETADO ? new Date() : undefined,
    },
    select: serviceRequestSelect,
  });

  return updated;
}
