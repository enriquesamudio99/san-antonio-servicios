import { Prisma, PrismaClient, RequestStatus, Role } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const SEED_IDS = {
  requests: {
    carlos1: '11111111-1111-4111-8111-111111111101',
    carlos2: '11111111-1111-4111-8111-111111111102',
    ramon1: '22222222-2222-4222-8222-222222222201',
    ramon2: '22222222-2222-4222-8222-222222222202',
    jorge1: '33333333-3333-4333-8333-333333333301',
    jorge2: '33333333-3333-4333-8333-333333333302',
  },
  reviews: {
    carlos1: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01',
    carlos2: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa02',
    ramon1: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb01',
    ramon2: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb02',
    jorge1: 'cccccccc-cccc-4ccc-8ccc-cccccccccc01',
    jorge2: 'cccccccc-cccc-4ccc-8ccc-cccccccccc02',
  },
} as const;

async function main(): Promise<void> {
  console.log('Iniciando carga de datos semilla...');

  const passwordHash = await bcrypt.hash('SanAntonio2026*', 10);

  // 1. Barrios (Asunción)
  const sanAntonio = await prisma.neighborhood.upsert({
    where: { name: 'San Antonio' },
    update: { city: 'Asunción', isActive: true },
    create: {
      name: 'San Antonio',
      city: 'Asunción',
      isActive: true,
    },
  });

  const sajonia = await prisma.neighborhood.upsert({
    where: { name: 'Sajonia' },
    update: { city: 'Asunción', isActive: true },
    create: {
      name: 'Sajonia',
      city: 'Asunción',
      isActive: true,
    },
  });

  // 2. Categorías de servicios domésticos
  const electricidad = await prisma.category.upsert({
    where: { slug: 'electricidad' },
    update: {
      name: 'Electricidad',
      description: 'Instalaciones eléctricas domiciliarias, tableros, cortocircuitos y mantenimiento.',
      iconName: 'zap',
      isActive: true,
    },
    create: {
      name: 'Electricidad',
      slug: 'electricidad',
      description: 'Instalaciones eléctricas domiciliarias, tableros, cortocircuitos y mantenimiento.',
      iconName: 'zap',
      isActive: true,
    },
  });

  const plomeria = await prisma.category.upsert({
    where: { slug: 'plomeria' },
    update: {
      name: 'Plomería',
      description: 'Reparación de pérdidas de agua, cañerías, sanitarios, griferías y termocalefones.',
      iconName: 'droplets',
      isActive: true,
    },
    create: {
      name: 'Plomería',
      slug: 'plomeria',
      description: 'Reparación de pérdidas de agua, cañerías, sanitarios, griferías y termocalefones.',
      iconName: 'droplets',
      isActive: true,
    },
  });

  const cerrajeria = await prisma.category.upsert({
    where: { slug: 'cerrajeria' },
    update: {
      name: 'Cerrajería',
      description: 'Apertura de puertas, cambio de cerraduras, combinaciones y llaves de seguridad.',
      iconName: 'key',
      isActive: true,
    },
    create: {
      name: 'Cerrajería',
      slug: 'cerrajeria',
      description: 'Apertura de puertas, cambio de cerraduras, combinaciones y llaves de seguridad.',
      iconName: 'key',
      isActive: true,
    },
  });

  await prisma.category.upsert({
    where: { slug: 'refrigeracion' },
    update: {
      name: 'Refrigeración',
      description: 'Instalación, limpieza, carga de gas y reparación de aires acondicionados y heladeras.',
      iconName: 'snowflake',
      isActive: true,
    },
    create: {
      name: 'Refrigeración',
      slug: 'refrigeracion',
      description: 'Instalación, limpieza, carga de gas y reparación de aires acondicionados y heladeras.',
      iconName: 'snowflake',
      isActive: true,
    },
  });

  // 3. Usuario Población A (RESIDENTE)
  const residente = await prisma.user.upsert({
    where: { email: 'vecino@sanantonio.com.py' },
    update: {
      fullName: 'María José Benítez',
      documentId: '3500111',
      phone: '+595 981 350 111',
      addressDetails: 'Av. Carlos Antonio López esq. Testanova, Barrio San Antonio',
      role: Role.RESIDENTE,
      isActive: true,
      neighborhoodId: sanAntonio.id,
      passwordHash,
    },
    create: {
      email: 'vecino@sanantonio.com.py',
      passwordHash,
      fullName: 'María José Benítez',
      documentId: '3500111',
      phone: '+595 981 350 111',
      addressDetails: 'Av. Carlos Antonio López esq. Testanova, Barrio San Antonio',
      role: Role.RESIDENTE,
      isActive: true,
      neighborhoodId: sanAntonio.id,
    },
  });

  // 4. Usuarios Población B (PRESTADORES en Barrio San Antonio)
  const providersData = [
    {
      email: 'carlos.electricista@sanantonio.com.py',
      fullName: 'Carlos Alberto Giménez',
      documentId: '4100222',
      phone: '+595 982 410 222',
      addressDetails: 'Dr. Paiva casi Alejo García, Barrio San Antonio',
      bio: 'Técnico electricista domiciliario con 8 años de experiencia en tableros térmicos, cableado residencial y solución de cortocircuitos.',
      yearsExperience: 8,
      availability: 'Lunes a Sábado de 08:00 a 19:00',
      category: electricidad,
      referencePrice: new Prisma.Decimal(120000),
      priceDescription: 'Visita técnica y diagnóstico eléctrico domiciliario',
      coverageNeighborhoodIds: [sanAntonio.id, sajonia.id],
      completedServices: [
        {
          requestId: SEED_IDS.requests.carlos1,
          reviewId: SEED_IDS.reviews.carlos1,
          description: 'Revisión y cambio de llaves termomagnéticas en tablero principal.',
          scheduledDate: new Date('2026-09-10T10:00:00-03:00'),
          completedAt: new Date('2026-09-10T12:30:00-03:00'),
          rating: 5,
          comment: 'Excelente trabajo, muy puntual y dejó el tablero ordenado y seguro.',
        },
        {
          requestId: SEED_IDS.requests.carlos2,
          reviewId: SEED_IDS.reviews.carlos2,
          description: 'Instalación de tomas con descarga a tierra en cocina y lavadero.',
          scheduledDate: new Date('2026-10-05T15:00:00-03:00'),
          completedAt: new Date('2026-10-05T17:15:00-03:00'),
          rating: 5,
          comment: 'Resolvió todo en la misma tarde y respetó el presupuesto acordado.',
        },
      ],
    },
    {
      email: 'ramon.plomero@sanantonio.com.py',
      fullName: 'Ramón Eduardo Duarte',
      documentId: '4200333',
      phone: '+595 971 420 333',
      addressDetails: 'De la Conquista casi Ygatimí, Barrio San Antonio',
      bio: 'Plomero especialista en detección de fugas, destape de cañerías, instalación de termocalefones y mantenimiento sanitario integral.',
      yearsExperience: 10,
      availability: 'Lunes a Domingo de 07:30 a 20:00',
      category: plomeria,
      referencePrice: new Prisma.Decimal(100000),
      priceDescription: 'Diagnóstico y reparación básica de plomería',
      coverageNeighborhoodIds: [sanAntonio.id],
      completedServices: [
        {
          requestId: SEED_IDS.requests.ramon1,
          reviewId: SEED_IDS.reviews.ramon1,
          description: 'Reparación de pérdida en cañería embutida del baño principal.',
          scheduledDate: new Date('2026-09-18T09:00:00-03:00'),
          completedAt: new Date('2026-09-18T11:45:00-03:00'),
          rating: 5,
          comment: 'Encontró la pérdida rápido sin romper de más. Muy recomendable.',
        },
        {
          requestId: SEED_IDS.requests.ramon2,
          reviewId: SEED_IDS.reviews.ramon2,
          description: 'Instalación de termocalefón eléctrico de 60 litros y válvulas de corte.',
          scheduledDate: new Date('2026-10-14T14:00:00-03:00'),
          completedAt: new Date('2026-10-14T16:30:00-03:00'),
          rating: 4,
          comment: 'Muy buen servicio y prolijo, solo llegó 15 minutos tarde por tráfico.',
        },
      ],
    },
    {
      email: 'jorge.cerrajero@sanantonio.com.py',
      fullName: 'Jorge Luis Maidana',
      documentId: '4300444',
      phone: '+595 985 430 444',
      addressDetails: 'Gobernador Irala casi Díaz de Guzmán, Barrio San Antonio',
      bio: 'Cerrajero residencial con atención rápida en el barrio para aperturas sin daño, cambio de cerraduras multipunto y copias de llaves.',
      yearsExperience: 6,
      availability: 'Todos los días de 07:00 a 22:00 (atención de urgencias)',
      category: cerrajeria,
      referencePrice: new Prisma.Decimal(150000),
      priceDescription: 'Apertura de puerta residencial o cambio de cerradura',
      coverageNeighborhoodIds: [sanAntonio.id],
      completedServices: [
        {
          requestId: SEED_IDS.requests.jorge1,
          reviewId: SEED_IDS.reviews.jorge1,
          description: 'Cambio de cerradura principal de madera y entrega de tres copias de llaves.',
          scheduledDate: new Date('2026-09-25T16:00:00-03:00'),
          completedAt: new Date('2026-09-25T17:00:00-03:00'),
          rating: 5,
          comment: 'Rápido, amable y muy transparente con el precio de los repuestos.',
        },
        {
          requestId: SEED_IDS.requests.jorge2,
          reviewId: SEED_IDS.reviews.jorge2,
          description: 'Apertura de portón peatonal trabado y lubricación de cilindro.',
          scheduledDate: new Date('2026-10-20T18:30:00-03:00'),
          completedAt: new Date('2026-10-20T19:10:00-03:00'),
          rating: 4,
          comment: 'Atendió la urgencia en menos de media hora y no dañó la cerradura.',
        },
      ],
    },
  ];

  for (const item of providersData) {
    const providerUser = await prisma.user.upsert({
      where: { email: item.email },
      update: {
        fullName: item.fullName,
        documentId: item.documentId,
        phone: item.phone,
        addressDetails: item.addressDetails,
        role: Role.PRESTADOR,
        isActive: true,
        neighborhoodId: sanAntonio.id,
        passwordHash,
      },
      create: {
        email: item.email,
        passwordHash,
        fullName: item.fullName,
        documentId: item.documentId,
        phone: item.phone,
        addressDetails: item.addressDetails,
        role: Role.PRESTADOR,
        isActive: true,
        neighborhoodId: sanAntonio.id,
      },
    });

    const profile = await prisma.providerProfile.upsert({
      where: { userId: providerUser.id },
      update: {
        bio: item.bio,
        yearsExperience: item.yearsExperience,
        availability: item.availability,
        isVerified: true,
      },
      create: {
        userId: providerUser.id,
        bio: item.bio,
        yearsExperience: item.yearsExperience,
        availability: item.availability,
        isVerified: true,
      },
    });

    // Cobertura territorial (ProviderNeighborhood)
    for (const neighborhoodId of item.coverageNeighborhoodIds) {
      await prisma.providerNeighborhood.upsert({
        where: {
          providerProfileId_neighborhoodId: {
            providerProfileId: profile.id,
            neighborhoodId,
          },
        },
        update: {},
        create: {
          providerProfileId: profile.id,
          neighborhoodId,
        },
      });
    }

    // Servicio ofrecido y tarifa referencial en Guaraníes
    await prisma.providerService.upsert({
      where: {
        providerProfileId_categoryId: {
          providerProfileId: profile.id,
          categoryId: item.category.id,
        },
      },
      update: {
        referencePrice: item.referencePrice,
        priceDescription: item.priceDescription,
      },
      create: {
        providerProfileId: profile.id,
        categoryId: item.category.id,
        referencePrice: item.referencePrice,
        priceDescription: item.priceDescription,
      },
    });

    // Solicitudes completadas y reseñas verificadas
    for (const srv of item.completedServices) {
      await prisma.serviceRequest.upsert({
        where: { id: srv.requestId },
        update: {
          residentId: residente.id,
          providerProfileId: profile.id,
          categoryId: item.category.id,
          neighborhoodId: sanAntonio.id,
          description: srv.description,
          status: RequestStatus.COMPLETADO,
          scheduledDate: srv.scheduledDate,
          completedAt: srv.completedAt,
        },
        create: {
          id: srv.requestId,
          residentId: residente.id,
          providerProfileId: profile.id,
          categoryId: item.category.id,
          neighborhoodId: sanAntonio.id,
          description: srv.description,
          status: RequestStatus.COMPLETADO,
          scheduledDate: srv.scheduledDate,
          completedAt: srv.completedAt,
        },
      });

      await prisma.review.upsert({
        where: { serviceRequestId: srv.requestId },
        update: {
          residentId: residente.id,
          providerProfileId: profile.id,
          rating: srv.rating,
          comment: srv.comment,
        },
        create: {
          id: srv.reviewId,
          serviceRequestId: srv.requestId,
          residentId: residente.id,
          providerProfileId: profile.id,
          rating: srv.rating,
          comment: srv.comment,
        },
      });
    }

    // Recalcular métricas de reputación del prestador
    const stats = await prisma.review.aggregate({
      where: { providerProfileId: profile.id },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await prisma.providerProfile.update({
      where: { id: profile.id },
      data: {
        averageRating: Number((stats._avg.rating ?? 0).toFixed(2)),
        totalReviews: stats._count.rating,
      },
    });
  }

  console.log('Seed completado exitosamente:');
  console.log(`- Barrios: ${sanAntonio.name}, ${sajonia.name} (Asunción)`);
  console.log('- Categorías: Electricidad, Plomería, Cerrajería, Refrigeración');
  console.log(`- Residente: ${residente.email} (CI: ${residente.documentId})`);
  console.log(`- Prestadores verificados: ${providersData.length} en Barrio San Antonio`);
}

main()
  .catch((error: unknown) => {
    console.error('Error ejecutando seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
