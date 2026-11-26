import { prisma } from '../../config/prisma';

export async function getActiveNeighborhoods() {
  return prisma.neighborhood.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      city: true,
      isActive: true,
    },
  });
}

export async function getActiveCategories() {
  return prisma.category.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      iconName: true,
      isActive: true,
    },
  });
}
