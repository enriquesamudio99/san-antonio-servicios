import { Prisma, Role } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/app-error';
import {
  SearchProvidersQuery,
  UpdateProviderProfileInput,
  UpsertProviderServiceInput,
} from './providers.schema';

const providerPublicSelect = {
  id: true,
  bio: true,
  yearsExperience: true,
  availability: true,
  isVerified: true,
  averageRating: true,
  totalReviews: true,
  createdAt: true,
  user: {
    select: {
      id: true,
      fullName: true,
      phone: true,
      neighborhood: {
        select: {
          id: true,
          name: true,
          city: true,
        },
      },
    },
  },
  services: {
    orderBy: {
      category: {
        name: 'asc',
      },
    },
    select: {
      id: true,
      referencePrice: true,
      priceDescription: true,
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
          iconName: true,
        },
      },
    },
  },
  coverageAreas: {
    orderBy: {
      neighborhood: {
        name: 'asc',
      },
    },
    select: {
      assignedAt: true,
      neighborhood: {
        select: {
          id: true,
          name: true,
          city: true,
        },
      },
    },
  },
} satisfies Prisma.ProviderProfileSelect;

export async function searchProviders(query: SearchProvidersQuery) {
  const { neighborhoodId, categorySlug, minRating, search, page, limit } = query;

  const where: Prisma.ProviderProfileWhereInput = {
    user: {
      isActive: true,
      role: Role.PRESTADOR,
    },
  };

  if (neighborhoodId) {
    where.coverageAreas = {
      some: {
        neighborhoodId,
        neighborhood: { isActive: true },
      },
    };
  }

  if (categorySlug) {
    where.services = {
      some: {
        category: {
          slug: categorySlug,
          isActive: true,
        },
      },
    };
  }

  if (minRating !== undefined) {
    where.averageRating = {
      gte: minRating,
    };
  }

  if (search && search.length > 0) {
    where.OR = [
      {
        bio: {
          contains: search,
          mode: 'insensitive',
        },
      },
      {
        user: {
          fullName: {
            contains: search,
            mode: 'insensitive',
          },
        },
      },
    ];
  }

  const skip = (page - 1) * limit;

  const [total, providers] = await Promise.all([
    prisma.providerProfile.count({ where }),
    prisma.providerProfile.findMany({
      where,
      skip,
      take: limit,
      orderBy: [
        { averageRating: 'desc' },
        { totalReviews: 'desc' },
        { isVerified: 'desc' },
        { createdAt: 'desc' },
      ],
      select: providerPublicSelect,
    }),
  ]);

  return {
    providers,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getProviderById(providerProfileId: string) {
  const provider = await prisma.providerProfile.findFirst({
    where: {
      id: providerProfileId,
      user: {
        isActive: true,
        role: Role.PRESTADOR,
      },
    },
    select: {
      ...providerPublicSelect,
      reviewsReceived: {
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true,
          rating: true,
          comment: true,
          createdAt: true,
          resident: {
            select: {
              id: true,
              fullName: true,
            },
          },
          serviceRequest: {
            select: {
              id: true,
              completedAt: true,
              category: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!provider) {
    throw new AppError('Prestador no encontrado', 404);
  }

  return provider;
}

export async function updateMyProviderProfile(userId: string, input: UpdateProviderProfileInput) {
  const existingProfile = await prisma.providerProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!existingProfile) {
    throw new AppError('Perfil de prestador no encontrado para este usuario', 404);
  }

  let uniqueCoverageIds: string[] | undefined;
  if (input.coverageAreas !== undefined) {
    uniqueCoverageIds = Array.from(new Set(input.coverageAreas));
    const activeNeighborhoods = await prisma.neighborhood.findMany({
      where: {
        id: { in: uniqueCoverageIds },
        isActive: true,
      },
      select: { id: true },
    });

    if (activeNeighborhoods.length !== uniqueCoverageIds.length) {
      throw new AppError(
        'Uno o más barrios de cobertura seleccionados no existen o no están activos',
        400,
      );
    }
  }

  return prisma.$transaction(async (tx) => {
    const updateData: Prisma.ProviderProfileUpdateInput = {};

    if (input.bio !== undefined) {
      updateData.bio = input.bio;
    }
    if (input.yearsExperience !== undefined) {
      updateData.yearsExperience = input.yearsExperience;
    }
    if (input.availability !== undefined) {
      updateData.availability = input.availability;
    }

    if (Object.keys(updateData).length > 0) {
      await tx.providerProfile.update({
        where: { id: existingProfile.id },
        data: updateData,
      });
    }

    if (uniqueCoverageIds !== undefined) {
      await tx.providerNeighborhood.deleteMany({
        where: { providerProfileId: existingProfile.id },
      });

      await tx.providerNeighborhood.createMany({
        data: uniqueCoverageIds.map((neighborhoodId) => ({
          providerProfileId: existingProfile.id,
          neighborhoodId,
        })),
      });
    }

    return tx.providerProfile.findUniqueOrThrow({
      where: { id: existingProfile.id },
      select: providerPublicSelect,
    });
  });
}

export async function upsertMyProviderService(userId: string, input: UpsertProviderServiceInput) {
  const profile = await prisma.providerProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!profile) {
    throw new AppError('Perfil de prestador no encontrado para este usuario', 404);
  }

  const category = await prisma.category.findFirst({
    where: {
      id: input.categoryId,
      isActive: true,
    },
    select: { id: true },
  });

  if (!category) {
    throw new AppError('La categoría seleccionada no existe o no está activa', 404);
  }

  const referencePriceDecimal =
    input.referencePrice === undefined
      ? undefined
      : input.referencePrice === null
        ? null
        : new Prisma.Decimal(input.referencePrice);

  const service = await prisma.providerService.upsert({
    where: {
      providerProfileId_categoryId: {
        providerProfileId: profile.id,
        categoryId: input.categoryId,
      },
    },
    update: {
      ...(referencePriceDecimal !== undefined ? { referencePrice: referencePriceDecimal } : {}),
      ...(input.priceDescription !== undefined ? { priceDescription: input.priceDescription } : {}),
    },
    create: {
      providerProfileId: profile.id,
      categoryId: input.categoryId,
      referencePrice: referencePriceDecimal ?? null,
      priceDescription: input.priceDescription ?? null,
    },
    select: {
      id: true,
      providerProfileId: true,
      categoryId: true,
      referencePrice: true,
      priceDescription: true,
      createdAt: true,
      category: {
        select: {
          id: true,
          name: true,
          slug: true,
          iconName: true,
        },
      },
    },
  });

  return service;
}
