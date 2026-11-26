import { Role } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env';
import { prisma } from '../../config/prisma';
import { AuthenticatedUser } from '../../types/express';
import { AppError } from '../../utils/app-error';
import { LoginInput, RegisterInput } from './auth.schema';

const SALT_ROUNDS = 10;

const userPublicSelect = {
  id: true,
  email: true,
  fullName: true,
  documentId: true,
  phone: true,
  addressDetails: true,
  role: true,
  isActive: true,
  neighborhoodId: true,
  createdAt: true,
  updatedAt: true,
  neighborhood: {
    select: {
      id: true,
      name: true,
      city: true,
    },
  },
  providerProfile: {
    select: {
      id: true,
      bio: true,
      yearsExperience: true,
      availability: true,
      isVerified: true,
      averageRating: true,
      totalReviews: true,
      services: {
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
    },
  },
} as const;

function signAuthToken(payload: AuthenticatedUser): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.JWT_SECRET, options);
}

export async function registerUser(input: RegisterInput) {
  const neighborhood = await prisma.neighborhood.findFirst({
    where: {
      id: input.neighborhoodId,
      isActive: true,
    },
    select: { id: true },
  });

  if (!neighborhood) {
    throw new AppError('El barrio seleccionado no existe o no se encuentra activo', 404);
  }

  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [{ email: input.email }, { documentId: input.documentId }],
    },
    select: {
      email: true,
      documentId: true,
    },
  });

  if (existingUser) {
    if (existingUser.email === input.email) {
      throw new AppError('Ya existe un usuario registrado con ese correo electrónico', 409);
    }
    throw new AppError('Ya existe un usuario registrado con ese número de cédula', 409);
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

  const createdUser = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: input.email,
        passwordHash,
        fullName: input.fullName,
        documentId: input.documentId,
        phone: input.phone,
        addressDetails: input.addressDetails ?? null,
        role: input.role,
        neighborhoodId: input.neighborhoodId,
      },
    });

    if (input.role === Role.PRESTADOR) {
      const profile = await tx.providerProfile.create({
        data: {
          userId: user.id,
          bio: input.bio ?? null,
          yearsExperience: input.yearsExperience ?? 0,
          availability: input.availability ?? 'A convenir',
        },
      });

      await tx.providerNeighborhood.create({
        data: {
          providerProfileId: profile.id,
          neighborhoodId: user.neighborhoodId,
        },
      });
    }

    return tx.user.findUniqueOrThrow({
      where: { id: user.id },
      select: userPublicSelect,
    });
  });

  const token = signAuthToken({
    userId: createdUser.id,
    email: createdUser.email,
    role: createdUser.role,
    neighborhoodId: createdUser.neighborhoodId,
  });

  return {
    token,
    user: createdUser,
  };
}

export async function loginUser(input: LoginInput) {
  const userWithSecret = await prisma.user.findUnique({
    where: { email: input.email },
    select: {
      ...userPublicSelect,
      passwordHash: true,
    },
  });

  if (!userWithSecret || !userWithSecret.isActive) {
    throw new AppError('Credenciales inválidas', 401);
  }

  const passwordMatches = await bcrypt.compare(input.password, userWithSecret.passwordHash);
  if (!passwordMatches) {
    throw new AppError('Credenciales inválidas', 401);
  }

  const { passwordHash: _ignoredHash, ...user } = userWithSecret;

  const token = signAuthToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    neighborhoodId: user.neighborhoodId,
  });

  return {
    token,
    user,
  };
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: userPublicSelect,
  });

  if (!user || !user.isActive) {
    throw new AppError('Usuario no encontrado', 404);
  }

  return user;
}
