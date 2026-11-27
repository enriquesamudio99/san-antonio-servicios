import { Prisma, PrismaClient, RequestStatus, Role } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

type CategorySlug =
  | 'electricidad'
  | 'plomeria'
  | 'cerrajeria'
  | 'refrigeracion'
  | 'mecanica'
  | 'jardineria'
  | 'peluqueria'
  | 'albanileria'
  | 'pintura';

type NeighborhoodKey = 'sanAntonio' | 'sajonia';

interface SeedReviewSpec {
  requestId?: string;
  reviewId?: string;
  residentIndex: number;
  description: string;
  rating: number;
  comment: string;
  daysAgo: number;
}

interface SeedProviderSpec {
  email: string;
  fullName: string;
  documentId: string;
  phone: string;
  addressDetails: string;
  bio: string;
  yearsExperience: number;
  availability: string;
  isVerified: boolean;
  primaryCategory: CategorySlug;
  referencePrice: number;
  priceDescription: string;
  secondaryService?: {
    category: CategorySlug;
    referencePrice: number;
    priceDescription: string;
  };
  coverage: NeighborhoodKey[];
  reviews: SeedReviewSpec[];
}

function deterministicUuid(groupHex: string, providerIndex: number, itemIndex: number): string {
  const g = groupHex.padStart(8, '0').slice(0, 8);
  const p = providerIndex.toString(16).padStart(4, '0').slice(-4);
  const i = itemIndex.toString(16).padStart(12, '0').slice(-12);
  return `${g}-${p}-4000-8000-${i}`;
}

function daysAgoDate(days: number, hourOffset = 0): Date {
  const date = new Date('2026-11-20T15:00:00-03:00');
  date.setDate(date.getDate() - days);
  date.setHours(date.getHours() + hourOffset);
  return date;
}

const CATEGORIES_DATA: {
  name: string;
  slug: CategorySlug;
  description: string;
  iconName: string;
}[] = [
  {
    name: 'Electricidad',
    slug: 'electricidad',
    description: 'Instalaciones eléctricas domiciliarias, tableros, cortocircuitos y mantenimiento.',
    iconName: 'zap',
  },
  {
    name: 'Plomería',
    slug: 'plomeria',
    description: 'Reparación de pérdidas de agua, cañerías, sanitarios, griferías y termocalefones.',
    iconName: 'droplets',
  },
  {
    name: 'Cerrajería',
    slug: 'cerrajeria',
    description: 'Apertura de puertas, cambio de cerraduras, combinaciones y llaves de seguridad.',
    iconName: 'key',
  },
  {
    name: 'Refrigeración',
    slug: 'refrigeracion',
    description: 'Instalación, limpieza, carga de gas y reparación de aires acondicionados y heladeras.',
    iconName: 'snowflake',
  },
  {
    name: 'Mecánica',
    slug: 'mecanica',
    description: 'Auxilio mecánico a domicilio, frenos, baterías, afinación y mantenimiento automotor.',
    iconName: 'car',
  },
  {
    name: 'Jardinería',
    slug: 'jardineria',
    description: 'Corte de césped, poda de árboles, paisajismo, fumigación y limpieza de patios.',
    iconName: 'trees',
  },
  {
    name: 'Peluquería',
    slug: 'peluqueria',
    description: 'Cortes a domicilio, barbería, peinados, coloración y cuidado capilar familiar.',
    iconName: 'scissors',
  },
  {
    name: 'Albañilería',
    slug: 'albanileria',
    description: 'Refacciones, revoques, colocación de pisos, muros, techos e impermeabilización.',
    iconName: 'hammer',
  },
  {
    name: 'Pintura',
    slug: 'pintura',
    description: 'Pintura interior y exterior, enduido, tratamiento antihumedad y barnizado de aberturas.',
    iconName: 'paintbrush',
  },
];

const RESIDENTS_DATA: {
  email: string;
  fullName: string;
  documentId: string;
  phone: string;
  addressDetails: string;
  neighborhood: NeighborhoodKey;
}[] = [
  {
    email: 'vecino@sanantonio.com.py',
    fullName: 'María José Benítez',
    documentId: '3500111',
    phone: '+595 981 350 111',
    addressDetails: 'Av. Carlos Antonio López esq. Testanova, Barrio San Antonio',
    neighborhood: 'sanAntonio',
  },
  {
    email: 'sofia.galeano@sanantonio.com.py',
    fullName: 'Sofía Andrea Galeano',
    documentId: '3500112',
    phone: '+595 982 350 112',
    addressDetails: 'Dr. Paiva casi Díaz de Guzmán, Barrio San Antonio',
    neighborhood: 'sanAntonio',
  },
  {
    email: 'diego.villalba@sanantonio.com.py',
    fullName: 'Diego Ariel Villalba',
    documentId: '3500113',
    phone: '+595 971 350 113',
    addressDetails: 'Alejo García casi De la Conquista, Barrio San Antonio',
    neighborhood: 'sanAntonio',
  },
  {
    email: 'camila.acosta@sanantonio.com.py',
    fullName: 'Camila Belén Acosta',
    documentId: '3500114',
    phone: '+595 985 350 114',
    addressDetails: 'Gobernador Irala esq. Lázaro de Rivera, Barrio San Antonio',
    neighborhood: 'sanAntonio',
  },
  {
    email: 'lucas.enciso@sanantonio.com.py',
    fullName: 'Lucas Matías Enciso',
    documentId: '3500115',
    phone: '+595 984 350 115',
    addressDetails: 'Ygatimí casi 14 de Mayo, Barrio San Antonio',
    neighborhood: 'sanAntonio',
  },
  {
    email: 'patricia.rojas@sanantonio.com.py',
    fullName: 'Patricia Lorena Rojas',
    documentId: '3500116',
    phone: '+595 991 350 116',
    addressDetails: 'Cnel. Juan Antonio Escurra casi Testanova, Barrio San Antonio',
    neighborhood: 'sanAntonio',
  },
  {
    email: 'rodrigo.bogarin@sanantonio.com.py',
    fullName: 'Rodrigo Fabián Bogarín',
    documentId: '3500117',
    phone: '+595 972 350 117',
    addressDetails: 'Juan de Garay casi Dr. Paiva, Barrio San Antonio',
    neighborhood: 'sanAntonio',
  },
  {
    email: 'andrea.fischer@sanantonio.com.py',
    fullName: 'Andrea Carolina Fischer',
    documentId: '3500118',
    phone: '+595 986 350 118',
    addressDetails: 'Hernandarias casi Díaz de Guzmán, Barrio San Antonio',
    neighborhood: 'sanAntonio',
  },
  {
    email: 'fernando.caceres@sanantonio.com.py',
    fullName: 'Fernando Javier Cáceres',
    documentId: '3500119',
    phone: '+595 981 350 119',
    addressDetails: 'Av. Colón casi Alférez Silva, Barrio Sajonia',
    neighborhood: 'sajonia',
  },
  {
    email: 'valeria.mendoza@sanantonio.com.py',
    fullName: 'Valeria Montserrat Mendoza',
    documentId: '3500120',
    phone: '+595 983 350 120',
    addressDetails: 'Isabel la Católica casi Carlos A. López, Barrio Sajonia',
    neighborhood: 'sajonia',
  },
];

const PROVIDERS_DATA: SeedProviderSpec[] = [
  // ===================== 1. ELECTRICIDAD (4) =====================
  {
    email: 'carlos.electricista@sanantonio.com.py',
    fullName: 'Carlos Alberto Giménez',
    documentId: '4100222',
    phone: '+595 982 410 222',
    addressDetails: 'Dr. Paiva casi Alejo García, Barrio San Antonio',
    bio: 'Técnico electricista domiciliario con 8 años de experiencia en tableros térmicos, cableado residencial y solución de cortocircuitos.',
    yearsExperience: 8,
    availability: 'Lunes a Sábado de 08:00 a 19:00',
    isVerified: true,
    primaryCategory: 'electricidad',
    referencePrice: 120000,
    priceDescription: 'Visita técnica y diagnóstico eléctrico domiciliario',
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        requestId: '11111111-1111-4111-8111-111111111101',
        reviewId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01',
        residentIndex: 0,
        description: 'Revisión y cambio de llaves termomagnéticas en tablero principal.',
        rating: 5,
        comment: 'Excelente trabajo, muy puntual y dejó el tablero ordenado y seguro.',
        daysAgo: 40,
      },
      {
        requestId: '11111111-1111-4111-8111-111111111102',
        reviewId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa02',
        residentIndex: 1,
        description: 'Instalación de tomas con descarga a tierra en cocina y lavadero.',
        rating: 5,
        comment: 'Resolvió todo en la misma tarde y respetó el presupuesto acordado.',
        daysAgo: 22,
      },
    ],
  },
  {
    email: 'hector.electricidad@sanantonio.com.py',
    fullName: 'Héctor Daniel Samudio',
    documentId: '4100223',
    phone: '+595 981 410 223',
    addressDetails: 'Testanova casi Hernandarias, Barrio San Antonio',
    bio: 'Electricista matriculado ANDE categoría C. Adecuaciones monofásicas y trifásicas, iluminación LED y protección diferencial.',
    yearsExperience: 12,
    availability: 'Lunes a Viernes de 07:30 a 18:30',
    isVerified: true,
    primaryCategory: 'electricidad',
    referencePrice: 140000,
    priceDescription: 'Inspección eléctrica con medición de carga y puesta a tierra',
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        residentIndex: 2,
        description: 'Instalación de disyuntor diferencial y cambio de cableado en patio.',
        rating: 5,
        comment: 'Muy profesional, explicó cada falla y trabajó con materiales certificados.',
        daysAgo: 31,
      },
      {
        residentIndex: 5,
        description: 'Colocación de reflectores LED exteriores con fotocélula.',
        rating: 4,
        comment: 'Quedó impecable la iluminación del frente de la casa.',
        daysAgo: 14,
      },
    ],
  },
  {
    email: 'gustavo.elec@sanantonio.com.py',
    fullName: 'Gustavo Adolfo Paredes',
    documentId: '4100224',
    phone: '+595 971 410 224',
    addressDetails: 'Alejo García casi Díaz de Guzmán, Barrio San Antonio',
    bio: 'Atención de urgencias eléctricas, cambio de tomas, llaves, duchas eléctricas y ventiladores de techo.',
    yearsExperience: 5,
    availability: 'Todos los días de 08:00 a 21:00',
    isVerified: true,
    primaryCategory: 'electricidad',
    referencePrice: 90000,
    priceDescription: 'Reparación eléctrica menor o instalación de artefactos',
    coverage: ['sanAntonio'],
    reviews: [
      {
        residentIndex: 3,
        description: 'Instalación de dos ventiladores de techo en dormitorios.',
        rating: 4,
        comment: 'Rápido y buen precio. Dejó todo limpio al terminar.',
        daysAgo: 19,
      },
      {
        residentIndex: 6,
        description: 'Solución de cortocircuito en toma del horno eléctrico.',
        rating: 5,
        comment: 'Vino el mismo día domingo y solucionó la urgencia en una hora.',
        daysAgo: 9,
      },
    ],
  },
  {
    email: 'ivan.instalaciones@sanantonio.com.py',
    fullName: 'Iván Marcelo Vera',
    documentId: '4100225',
    phone: '+595 985 410 225',
    addressDetails: 'Juan de Garay casi Testanova, Barrio San Antonio',
    bio: 'Técnico en electricidad residencial y porteros eléctricos, mantenimiento de motores de portón basculante y cableado estructurado.',
    yearsExperience: 6,
    availability: 'Lunes a Sábado de 09:00 a 19:00',
    isVerified: false,
    primaryCategory: 'electricidad',
    referencePrice: 110000,
    priceDescription: 'Diagnóstico eléctrico o revisión de portero/portón',
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        residentIndex: 8,
        description: 'Reparación de portero eléctrico y cambio de fuente de alimentación.',
        rating: 4,
        comment: 'Buen trato y precio justo, volvió a funcionar perfecto.',
        daysAgo: 25,
      },
    ],
  },

  // ===================== 2. PLOMERÍA (4) =====================
  {
    email: 'ramon.plomero@sanantonio.com.py',
    fullName: 'Ramón Eduardo Duarte',
    documentId: '4200333',
    phone: '+595 971 420 333',
    addressDetails: 'De la Conquista casi Ygatimí, Barrio San Antonio',
    bio: 'Plomero especialista en detección de fugas, destape de cañerías, instalación de termocalefones y mantenimiento sanitario integral.',
    yearsExperience: 10,
    availability: 'Lunes a Domingo de 07:30 a 20:00',
    isVerified: true,
    primaryCategory: 'plomeria',
    referencePrice: 100000,
    priceDescription: 'Diagnóstico y reparación básica de plomería',
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        requestId: '22222222-2222-4222-8222-222222222201',
        reviewId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb01',
        residentIndex: 0,
        description: 'Reparación de pérdida en cañería embutida del baño principal.',
        rating: 5,
        comment: 'Encontró la pérdida rápido sin romper de más. Muy recomendable.',
        daysAgo: 35,
      },
      {
        requestId: '22222222-2222-4222-8222-222222222202',
        reviewId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb02',
        residentIndex: 4,
        description: 'Instalación de termocalefón eléctrico de 60 litros y válvulas de corte.',
        rating: 4,
        comment: 'Muy buen servicio y prolijo, solo llegó 15 minutos tarde por tráfico.',
        daysAgo: 18,
      },
    ],
  },
  {
    email: 'oscar.sanitaria@sanantonio.com.py',
    fullName: 'Óscar Rubén Villamayor',
    documentId: '4200334',
    phone: '+595 982 420 334',
    addressDetails: 'Gobernador Irala casi Dr. Paiva, Barrio San Antonio',
    bio: 'Instalaciones sanitarias con termofusión, limpieza de tanques de agua, bombas presurizadoras y destape mecánico de desagües.',
    yearsExperience: 14,
    availability: 'Lunes a Sábado de 07:00 a 18:00',
    isVerified: true,
    primaryCategory: 'plomeria',
    referencePrice: 130000,
    priceDescription: 'Destape de cañerías o instalación de bomba presurizadora',
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        residentIndex: 7,
        description: 'Instalación de bomba presurizadora y revisión de tanque elevado.',
        rating: 5,
        comment: 'Ahora tenemos excelente presión en toda la casa. Muy prolijo.',
        daysAgo: 28,
      },
      {
        residentIndex: 9,
        description: 'Cambio de grifería monocomando en cocina y sellado de bacha.',
        rating: 5,
        comment: 'Puntual y resolutivo, trajo todos los repuestos necesarios.',
        daysAgo: 12,
      },
    ],
  },
  {
    email: 'nestor.plomeria@sanantonio.com.py',
    fullName: 'Néstor Fabián Cabrera',
    documentId: '4200335',
    phone: '+595 984 420 335',
    addressDetails: 'Cnel. Escurra casi Alejo García, Barrio San Antonio',
    bio: 'Reparación rápida de inodoros, mochilas, griferías con goteo, sifones y conexiones de lavarropas.',
    yearsExperience: 7,
    availability: 'Lunes a Sábado de 08:00 a 19:30',
    isVerified: true,
    primaryCategory: 'plomeria',
    referencePrice: 85000,
    priceDescription: 'Cambio de mecanismos de cisterna, flexibles o canillas',
    coverage: ['sanAntonio'],
    reviews: [
      {
        residentIndex: 1,
        description: 'Cambio de mecanismo completo de mochila de baño y flexible.',
        rating: 5,
        comment: 'Económico, honesto y dejó de perder agua al instante.',
        daysAgo: 20,
      },
      {
        residentIndex: 3,
        description: 'Destape de rejilla de lavadero y reemplazo de sifón.',
        rating: 4,
        comment: 'Buen trabajo y muy amable en la atención.',
        daysAgo: 8,
      },
    ],
  },
  {
    email: 'edgar.aguas@sanantonio.com.py',
    fullName: 'Édgar Ariel Britez',
    documentId: '4200336',
    phone: '+595 991 420 336',
    addressDetails: 'Ygatimí casi Díaz de Guzmán, Barrio San Antonio',
    bio: 'Plomero domiciliario enfocado en mantenimiento preventivo, reparación de pérdidas ocultas y reemplazo de caños de agua fría y caliente.',
    yearsExperience: 4,
    availability: 'Martes a Domingo de 08:30 a 19:00',
    isVerified: false,
    primaryCategory: 'plomeria',
    referencePrice: 95000,
    priceDescription: 'Visita y diagnóstico de pérdida o cambio de llaves de paso',
    coverage: ['sanAntonio'],
    reviews: [
      {
        residentIndex: 6,
        description: 'Reemplazo de llave de paso principal oxidada en el patio.',
        rating: 4,
        comment: 'Trabajó bien y cobró exactamente lo presupuestado.',
        daysAgo: 15,
      },
    ],
  },

  // ===================== 3. CERRAJERÍA (4) =====================
  {
    email: 'jorge.cerrajero@sanantonio.com.py',
    fullName: 'Jorge Luis Maidana',
    documentId: '4300444',
    phone: '+595 985 430 444',
    addressDetails: 'Gobernador Irala casi Díaz de Guzmán, Barrio San Antonio',
    bio: 'Cerrajero residencial con atención rápida en el barrio para aperturas sin daño, cambio de cerraduras multipunto y copias de llaves.',
    yearsExperience: 6,
    availability: 'Todos los días de 07:00 a 22:00 (atención de urgencias)',
    isVerified: true,
    primaryCategory: 'cerrajeria',
    referencePrice: 150000,
    priceDescription: 'Apertura de puerta residencial o cambio de cerradura',
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        requestId: '33333333-3333-4333-8333-333333333301',
        reviewId: 'cccccccc-cccc-4ccc-8ccc-cccccccccc01',
        residentIndex: 0,
        description: 'Cambio de cerradura principal de madera y entrega de tres copias de llaves.',
        rating: 5,
        comment: 'Rápido, amable y muy transparente con el precio de los repuestos.',
        daysAgo: 32,
      },
      {
        requestId: '33333333-3333-4333-8333-333333333302',
        reviewId: 'cccccccc-cccc-4ccc-8ccc-cccccccccc02',
        residentIndex: 2,
        description: 'Apertura de portón peatonal trabado y lubricación de cilindro.',
        rating: 4,
        comment: 'Atendió la urgencia en menos de media hora y no dañó la cerradura.',
        daysAgo: 16,
      },
    ],
  },
  {
    email: 'hugo.llaves@sanantonio.com.py',
    fullName: 'Hugo César Florentín',
    documentId: '4300445',
    phone: '+595 981 430 445',
    addressDetails: 'Av. Carlos Antonio López casi Dr. Paiva, Barrio San Antonio',
    bio: 'Cerrajería integral residencial y vehicular: cerraduras blindex, cerraduras electrónicas con código y cambio de combinaciones.',
    yearsExperience: 11,
    availability: 'Lunes a Sábado de 08:00 a 20:00',
    isVerified: true,
    primaryCategory: 'cerrajeria',
    referencePrice: 160000,
    priceDescription: 'Instalación de cerradura de seguridad o apertura blindex',
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        residentIndex: 5,
        description: 'Instalación de cerradura digital con código en puerta de entrada.',
        rating: 5,
        comment: 'Impecable instalación y nos enseñó a configurar las claves.',
        daysAgo: 24,
      },
      {
        residentIndex: 8,
        description: 'Ajuste de cerradura de puerta blindex y cambio de tambor.',
        rating: 5,
        comment: 'Súper confiable y detallista, quedó suave como nueva.',
        daysAgo: 11,
      },
    ],
  },
  {
    email: 'miguel.cerrajeria@sanantonio.com.py',
    fullName: 'Miguel Ángel Fretes',
    documentId: '4300446',
    phone: '+595 972 430 446',
    addressDetails: 'De la Conquista casi Testanova, Barrio San Antonio',
    bio: 'Especialista en urgencias domiciliarias, extracción de llaves rotas, colocación de cerrojos adicionales y refuerzo de portones.',
    yearsExperience: 9,
    availability: 'Todos los días de 06:30 a 23:00',
    isVerified: true,
    primaryCategory: 'cerrajeria',
    referencePrice: 120000,
    priceDescription: 'Extracción de llave rota o colocación de cerrojo',
    coverage: ['sanAntonio'],
    reviews: [
      {
        residentIndex: 4,
        description: 'Extracción de llave quebrada dentro del cilindro de la puerta trasera.',
        rating: 5,
        comment: 'Llegó en 20 minutos y salvó la cerradura sin tener que cambiarla.',
        daysAgo: 17,
      },
      {
        residentIndex: 7,
        description: 'Colocación de doble cerrojo de seguridad en portón metálico.',
        rating: 4,
        comment: 'Muy sólido el trabajo, recomendable.',
        daysAgo: 7,
      },
    ],
  },
  {
    email: 'victor.seguridad@sanantonio.com.py',
    fullName: 'Víctor Manuel Romero',
    documentId: '4300447',
    phone: '+595 986 430 447',
    addressDetails: 'Hernandarias casi Alejo García, Barrio San Antonio',
    bio: 'Cambio de combinaciones, mantenimiento de cerraduras antiguas, copias a domicilio y ajuste de bisagras de puertas.',
    yearsExperience: 5,
    availability: 'Lunes a Sábado de 08:30 a 18:30',
    isVerified: false,
    primaryCategory: 'cerrajeria',
    referencePrice: 100000,
    priceDescription: 'Cambio de combinación o mantenimiento de cerradura',
    coverage: ['sanAntonio'],
    reviews: [
      {
        residentIndex: 3,
        description: 'Cambio de combinación de cerradura al mudarme al departamento.',
        rating: 4,
        comment: 'Cumplió en hora y entregó tres llaves nuevas.',
        daysAgo: 21,
      },
    ],
  },

  // ===================== 4. REFRIGERACIÓN (4) =====================
  {
    email: 'sergio.frio@sanantonio.com.py',
    fullName: 'Sergio Antonio López',
    documentId: '4400501',
    phone: '+595 981 440 501',
    addressDetails: 'Testanova casi Av. Carlos A. López, Barrio San Antonio',
    bio: 'Técnico en climatización: mantenimiento preventivo de aires split inverter y convencionales, instalación con bomba de vacío y carga de gas.',
    yearsExperience: 9,
    availability: 'Lunes a Sábado de 08:00 a 19:00',
    isVerified: true,
    primaryCategory: 'refrigeracion',
    referencePrice: 150000,
    priceDescription: 'Limpieza profunda y mantenimiento de aire split hasta 18.000 BTU',
    secondaryService: {
      category: 'electricidad',
      referencePrice: 110000,
      priceDescription: 'Línea eléctrica dedicada para aire acondicionado',
    },
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        residentIndex: 0,
        description: 'Mantenimiento completo y limpieza de filtros/turbina de 2 splits de 12.000 BTU.',
        rating: 5,
        comment: 'Usó funda protectora para no ensuciar la pared. Enfrían espectacular.',
        daysAgo: 29,
      },
      {
        residentIndex: 5,
        description: 'Instalación de aire split inverter 18.000 BTU en sala.',
        rating: 5,
        comment: 'Muy prolijo con las cañerías y desagüe. Excelente servicio.',
        daysAgo: 10,
      },
    ],
  },
  {
    email: 'claudio.clima@sanantonio.com.py',
    fullName: 'Claudio Javier Martínez',
    documentId: '4400502',
    phone: '+595 983 440 502',
    addressDetails: 'Dr. Paiva casi Lázaro de Rivera, Barrio San Antonio',
    bio: 'Reparación de heladeras No Frost, freezers, lavarropas automáticos y placas electrónicas de aires acondicionados.',
    yearsExperience: 13,
    availability: 'Lunes a Viernes de 08:00 a 18:30, Sábados hasta las 14:00',
    isVerified: true,
    primaryCategory: 'refrigeracion',
    referencePrice: 120000,
    priceDescription: 'Diagnóstico técnico de heladera o aire acondicionado a domicilio',
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        residentIndex: 2,
        description: 'Reparación de sensor de descongelamiento de heladera No Frost.',
        rating: 5,
        comment: 'Detectó la falla sin adivinar y la heladera volvió a enfriar perfecto.',
        daysAgo: 27,
      },
      {
        residentIndex: 9,
        description: 'Carga de gas R410A y reparación de fuga en tuerca de condensadora.',
        rating: 4,
        comment: 'Muy buen diagnóstico y garantía escrita por el trabajo.',
        daysAgo: 13,
      },
    ],
  },
  {
    email: 'ruben.aires@sanantonio.com.py',
    fullName: 'Rubén Darío Ocampos',
    documentId: '4400503',
    phone: '+595 971 440 503',
    addressDetails: 'Alejo García casi Ygatimí, Barrio San Antonio',
    bio: 'Especialista en desinstalación, traslado y reinstalación de equipos de aire acondicionado, desobstrucción de desagües y recarga de refrigerante.',
    yearsExperience: 7,
    availability: 'Lunes a Sábado de 07:30 a 20:00',
    isVerified: true,
    primaryCategory: 'refrigeracion',
    referencePrice: 130000,
    priceDescription: 'Mantenimiento de split o solución de goteo interno',
    coverage: ['sanAntonio'],
    reviews: [
      {
        residentIndex: 4,
        description: 'Solución de goteo constante en unidad interior y limpieza de bandeja.',
        rating: 5,
        comment: 'Resolvió el goteo rápido y dejó el equipo impecable.',
        daysAgo: 16,
      },
      {
        residentIndex: 6,
        description: 'Desinstalación y traslado de aire de 12.000 BTU a otra habitación.',
        rating: 4,
        comment: 'Buen precio y cuidadoso con las paredes.',
        daysAgo: 6,
      },
    ],
  },
  {
    email: 'marcos.refrigeracion@sanantonio.com.py',
    fullName: 'Marcos Antonio Cáceres',
    documentId: '4400504',
    phone: '+595 985 440 504',
    addressDetails: 'Juan de Garay casi Hernandarias, Barrio San Antonio',
    bio: 'Mantenimiento rápido de splits antes del verano, cambio de capacitores de arranque y reparación de congeladores familiares.',
    yearsExperience: 4,
    availability: 'Lunes a Sábado de 09:00 a 19:00',
    isVerified: false,
    primaryCategory: 'refrigeracion',
    referencePrice: 110000,
    priceDescription: 'Limpieza de split o cambio de capacitor',
    coverage: ['sanAntonio'],
    reviews: [
      {
        residentIndex: 1,
        description: 'Cambio de capacitor de unidad exterior que no arrancaba el compresor.',
        rating: 4,
        comment: 'Solucionó en el día y cobró un precio muy accesible.',
        daysAgo: 11,
      },
    ],
  },

  // ===================== 5. MECÁNICA (4) =====================
  {
    email: 'pedro.mecanica@sanantonio.com.py',
    fullName: 'Pedro Pablo Estigarribia',
    documentId: '4500601',
    phone: '+595 981 450 601',
    addressDetails: 'Av. Carlos Antonio López casi Gobernador Irala, Barrio San Antonio',
    bio: 'Mecánico automotor con servicio de auxilio en el barrio: escáner OBD2 a domicilio, baterías, frenos, correas y tren delantero.',
    yearsExperience: 15,
    availability: 'Lunes a Sábado de 07:30 a 19:00',
    isVerified: true,
    primaryCategory: 'mecanica',
    referencePrice: 150000,
    priceDescription: 'Diagnóstico computarizado a domicilio o auxilio mecánico',
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        residentIndex: 2,
        description: 'Escaneo electrónico y cambio de bobina de encendido en garaje.',
        rating: 5,
        comment: 'Me salvó sin tener que pagar grúa. Súper honesto y conocedor.',
        daysAgo: 26,
      },
      {
        residentIndex: 8,
        description: 'Cambio de pastillas de freno delanteras y purga de líquido.',
        rating: 5,
        comment: 'Excelente trabajo, frenos impecables y repuestos originales.',
        daysAgo: 9,
      },
    ],
  },
  {
    email: 'luis.taller@sanantonio.com.py',
    fullName: 'Luis Fernando Ayala',
    documentId: '4500602',
    phone: '+595 982 450 602',
    addressDetails: 'De la Conquista casi Dr. Paiva, Barrio San Antonio',
    bio: 'Especialista en vehículos japoneses y coreanos (Toyota, Kia, Hyundai): mantenimiento preventivo, cambio de aceite, filtros y embrague.',
    yearsExperience: 11,
    availability: 'Lunes a Sábado de 08:00 a 18:30',
    isVerified: true,
    primaryCategory: 'mecanica',
    referencePrice: 120000,
    priceDescription: 'Mano de obra para servicio de mantenimiento y afinación básica',
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        residentIndex: 0,
        description: 'Cambio de aceite, filtros de aire/aceite y revisión de bujías.',
        rating: 5,
        comment: 'Muy ordenado, revisó también niveles y correas sin costo extra.',
        daysAgo: 21,
      },
      {
        residentIndex: 4,
        description: 'Reemplazo de correa poli-V y tensor ruidoso.',
        rating: 4,
        comment: 'Excelente atención y cumplimiento en el tiempo prometido.',
        daysAgo: 12,
      },
    ],
  },
  {
    email: 'dario.electromecanica@sanantonio.com.py',
    fullName: 'Darío Sebastián Ortiz',
    documentId: '4500603',
    phone: '+595 971 450 603',
    addressDetails: 'Díaz de Guzmán casi Ygatimí, Barrio San Antonio',
    bio: 'Electromecánico a domicilio: arranque, alternador, cambio de batería, levantavidrios eléctricos y solución de fallas de inyección.',
    yearsExperience: 8,
    availability: 'Todos los días de 07:00 a 20:00',
    isVerified: true,
    primaryCategory: 'mecanica',
    referencePrice: 130000,
    priceDescription: 'Revisión de arranque/alternador o carga de batería a domicilio',
    coverage: ['sanAntonio'],
    reviews: [
      {
        residentIndex: 6,
        description: 'Reparación de motor de arranque que no encendía el auto en casa.',
        rating: 5,
        comment: 'Vino rápido, revisó la batería y reparó el burro de arranque en el día.',
        daysAgo: 17,
      },
      {
        residentIndex: 3,
        description: 'Reparación de levantavidrios eléctrico del lado del conductor.',
        rating: 4,
        comment: 'Muy buen precio y quedó funcionando sin ruidos.',
        daysAgo: 5,
      },
    ],
  },
  {
    email: 'fabio.motos@sanantonio.com.py',
    fullName: 'Fabio Ezequiel Recalde',
    documentId: '4500604',
    phone: '+595 984 450 604',
    addressDetails: 'Testanova casi Cnel. Escurra, Barrio San Antonio',
    bio: 'Mecánica ligera de autos y motocicletas: frenos, transmisión, calibración, limpieza de inyectores y puesta a punto para inspección técnica.',
    yearsExperience: 6,
    availability: 'Lunes a Sábado de 08:30 a 19:00',
    isVerified: false,
    primaryCategory: 'mecanica',
    referencePrice: 100000,
    priceDescription: 'Revisión pre-ITV o servicio básico de motocicleta/auto',
    coverage: ['sanAntonio'],
    reviews: [
      {
        residentIndex: 7,
        description: 'Revisión de luces, frenos y alineación básica antes de la inspección.',
        rating: 4,
        comment: 'Pasó la inspección a la primera, muy buena predisposición.',
        daysAgo: 14,
      },
    ],
  },

  // ===================== 6. JARDINERÍA (4) =====================
  {
    email: 'julio.jardines@sanantonio.com.py',
    fullName: 'Julio César Ferreira',
    documentId: '4600701',
    phone: '+595 981 460 701',
    addressDetails: 'Lázaro de Rivera casi Dr. Paiva, Barrio San Antonio',
    bio: 'Jardinero con equipamiento propio (desmalezadora, cortadora y motosierra): corte de pasto, poda de árboles frutales y retiro de ramas.',
    yearsExperience: 10,
    availability: 'Lunes a Sábado de 07:00 a 17:30',
    isVerified: true,
    primaryCategory: 'jardineria',
    referencePrice: 80000,
    priceDescription: 'Corte de césped, bordeado y limpieza de patio estándar',
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        residentIndex: 0,
        description: 'Corte de pasto del patio delantero y trasero con embolsado de hojas.',
        rating: 5,
        comment: 'Dejó el patio hermoso y embolsó absolutamente todos los restos.',
        daysAgo: 23,
      },
      {
        residentIndex: 5,
        description: 'Poda de árbol de mango que tocaba los cables del techo.',
        rating: 5,
        comment: 'Muy cuidadoso con el techo y las plantas de abajo. Recomendadísimo.',
        daysAgo: 10,
      },
    ],
  },
  {
    email: 'rosa.paisajismo@sanantonio.com.py',
    fullName: 'Rosa Elena Aquino',
    documentId: '4600702',
    phone: '+595 985 460 702',
    addressDetails: 'Hernandarias casi Juan de Garay, Barrio San Antonio',
    bio: 'Diseño de jardines residenciales, mantenimiento de plantas ornamentales, trasplante, abono orgánico y control ecológico de plagas.',
    yearsExperience: 8,
    availability: 'Martes a Domingo de 08:00 a 18:00',
    isVerified: true,
    primaryCategory: 'jardineria',
    referencePrice: 100000,
    priceDescription: 'Mantenimiento integral de jardín, canteros y fertilización',
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        residentIndex: 1,
        description: 'Recuperación de canteros, cambio de sustrato y plantación de flores.',
        rating: 5,
        comment: 'Tiene muy buen gusto y me dejó recomendaciones claras de riego.',
        daysAgo: 20,
      },
      {
        residentIndex: 9,
        description: 'Tratamiento antihormigas y poda de rosales en patio interno.',
        rating: 5,
        comment: 'Excelente atención, mis plantas revivieron en dos semanas.',
        daysAgo: 7,
      },
    ],
  },
  {
    email: 'silvio.poda@sanantonio.com.py',
    fullName: 'Silvio Ramón Bogado',
    documentId: '4600703',
    phone: '+595 972 460 703',
    addressDetails: 'Alejo García casi Gobernador Irala, Barrio San Antonio',
    bio: 'Limpieza de terrenos y patios baldíos, desmalezado con motoguadaña, poda en altura y nivelación de césped.',
    yearsExperience: 12,
    availability: 'Lunes a Sábado de 06:30 a 17:00',
    isVerified: true,
    primaryCategory: 'jardineria',
    referencePrice: 90000,
    priceDescription: 'Desmalezado y limpieza general de patio mediano',
    coverage: ['sanAntonio'],
    reviews: [
      {
        residentIndex: 3,
        description: 'Desmalezado completo del fondo de la casa y poda de cercos vivos.',
        rating: 4,
        comment: 'Muy trabajador y rápido, cumplió todo lo acordado.',
        daysAgo: 18,
      },
      {
        residentIndex: 6,
        description: 'Corte de césped y recorte de palmeras ornamentales.',
        rating: 5,
        comment: 'Excelente resultado y muy puntual desde temprano.',
        daysAgo: 8,
      },
    ],
  },
  {
    email: 'elias.verdes@sanantonio.com.py',
    fullName: 'Elías Gabriel Romero',
    documentId: '4600704',
    phone: '+595 983 460 704',
    addressDetails: 'Ygatimí casi Testanova, Barrio San Antonio',
    bio: 'Mantenimiento semanal o quincenal de patios, colocación de panes de pasto, limpieza de canaletas con hojas y riego.',
    yearsExperience: 4,
    availability: 'Lunes a Sábado de 07:30 a 18:00',
    isVerified: false,
    primaryCategory: 'jardineria',
    referencePrice: 70000,
    priceDescription: 'Corte de pasto y barrido de hojas en patio pequeño/mediano',
    coverage: ['sanAntonio'],
    reviews: [
      {
        residentIndex: 4,
        description: 'Corte de pasto y limpieza de hojas en canaleta del quincho.',
        rating: 4,
        comment: 'Muy amable y económico para mantenimiento mensual.',
        daysAgo: 13,
      },
    ],
  },

  // ===================== 7. PELUQUERÍA (4) =====================
  {
    email: 'lorena.peluqueria@sanantonio.com.py',
    fullName: 'Lorena Beatriz Cardozo',
    documentId: '4700801',
    phone: '+595 981 470 801',
    addressDetails: 'Av. Carlos A. López casi Testanova, Barrio San Antonio',
    bio: 'Estilista profesional con servicio a domicilio para damas y familias: cortes, brushing, peinados para eventos, tintura e hidratación.',
    yearsExperience: 9,
    availability: 'Martes a Domingo de 09:00 a 20:00',
    isVerified: true,
    primaryCategory: 'peluqueria',
    referencePrice: 70000,
    priceDescription: 'Corte femenino y brushing a domicilio',
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        residentIndex: 0,
        description: 'Corte en capas, baño de crema y brushing a domicilio.',
        rating: 5,
        comment: 'Súper cómoda la atención en casa, quedó hermoso mi cabello.',
        daysAgo: 19,
      },
      {
        residentIndex: 1,
        description: 'Peinado recogido y ondas para fiesta familiar.',
        rating: 5,
        comment: 'Puntualísima y el peinado duró intacto toda la noche.',
        daysAgo: 6,
      },
    ],
  },
  {
    email: 'matias.barberia@sanantonio.com.py',
    fullName: 'Matías Nicolás Servín',
    documentId: '4700802',
    phone: '+595 982 470 802',
    addressDetails: 'Dr. Paiva casi Gobernador Irala, Barrio San Antonio',
    bio: 'Barbero a domicilio especializado en cortes clásicos, degradé (fade), perfilado de barba con toalla caliente y cortes para niños y adultos mayores.',
    yearsExperience: 6,
    availability: 'Lunes a Sábado de 09:00 a 21:00',
    isVerified: true,
    primaryCategory: 'peluqueria',
    referencePrice: 50000,
    priceDescription: 'Corte masculino y perfilado de barba a domicilio',
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        residentIndex: 2,
        description: 'Corte degradé y arreglo de barba a domicilio.',
        rating: 5,
        comment: 'Prolijo, higiénico y súper práctico no tener que hacer fila.',
        daysAgo: 15,
      },
      {
        residentIndex: 8,
        description: 'Corte clásico a domicilio para mi padre adulto mayor.',
        rating: 5,
        comment: 'Tuvo muchísima paciencia y respeto. Lo volveremos a llamar.',
        daysAgo: 4,
      },
    ],
  },
  {
    email: 'claudia.estilista@sanantonio.com.py',
    fullName: 'Claudia Patricia Núñez',
    documentId: '4700803',
    phone: '+595 986 470 803',
    addressDetails: 'De la Conquista casi Alejo García, Barrio San Antonio',
    bio: 'Colorista y peluquera unisex a domicilio: retoque de raíces, mechas, alisado progresivo sin formol y cortes infantiles.',
    yearsExperience: 11,
    availability: 'Miércoles a Domingo de 08:30 a 19:30',
    isVerified: true,
    primaryCategory: 'peluqueria',
    referencePrice: 80000,
    priceDescription: 'Aplicación de color o tratamiento de nutrición capilar',
    coverage: ['sanAntonio'],
    reviews: [
      {
        residentIndex: 5,
        description: 'Retoque de raíz, matizado y corte de puntas en casa.',
        rating: 5,
        comment: 'El tono quedó exacto al que pedí y usa excelentes productos.',
        daysAgo: 22,
      },
      {
        residentIndex: 7,
        description: 'Cortes infantiles para dos chicos en domicilio.',
        rating: 4,
        comment: 'Muy dulce con los chicos y súper rápida.',
        daysAgo: 11,
      },
    ],
  },
  {
    email: 'gabriela.cabello@sanantonio.com.py',
    fullName: 'Gabriela Soledad Insfrán',
    documentId: '4700804',
    phone: '+595 971 470 804',
    addressDetails: 'Juan de Garay casi Díaz de Guzmán, Barrio San Antonio',
    bio: 'Peluquería familiar a domicilio: cortes para damas, caballeros y niños, planchita, trenzas y peinados para actos escolares.',
    yearsExperience: 5,
    availability: 'Lunes a Sábado de 10:00 a 19:00',
    isVerified: false,
    primaryCategory: 'peluqueria',
    referencePrice: 55000,
    priceDescription: 'Corte familiar o peinado/planchita a domicilio',
    coverage: ['sanAntonio'],
    reviews: [
      {
        residentIndex: 3,
        description: 'Corte y planchita a domicilio.',
        rating: 4,
        comment: 'Muy buena atención y precio accesible en el barrio.',
        daysAgo: 9,
      },
    ],
  },

  // ===================== 8. ALBAÑILERÍA (4) =====================
  {
    email: 'antonio.obras@sanantonio.com.py',
    fullName: 'Antonio Ramón Espínola',
    documentId: '4800901',
    phone: '+595 981 480 901',
    addressDetails: 'Cnel. Escurra casi Ygatimí, Barrio San Antonio',
    bio: 'Maestro albañil con 18 años de oficio: refacciones domiciliarias, colocación de pisos cerámicos y porcelanatos, revoques y reparación de goteras.',
    yearsExperience: 18,
    availability: 'Lunes a Sábado de 07:00 a 17:30',
    isVerified: true,
    primaryCategory: 'albanileria',
    referencePrice: 180000,
    priceDescription: 'Jornal de oficial albañil para refacciones y mampostería',
    secondaryService: {
      category: 'pintura',
      referencePrice: 150000,
      priceDescription: 'Preparación de paredes con enduido y pintura',
    },
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        residentIndex: 0,
        description: 'Reparación de humedad en muro medianero y revoque hidrófugo.',
        rating: 5,
        comment: 'Trabajo de primera, no volvió a aparecer humedad ni con lluvias fuertes.',
        daysAgo: 30,
      },
      {
        residentIndex: 4,
        description: 'Colocación de 15 m² de piso cerámico antideslizante en patio.',
        rating: 5,
        comment: 'Muy buena nivelación y terminación de juntas. Cumplió el plazo.',
        daysAgo: 12,
      },
    ],
  },
  {
    email: 'juan.refacciones@sanantonio.com.py',
    fullName: 'Juan Carlos Melgarejo',
    documentId: '4800902',
    phone: '+595 982 480 902',
    addressDetails: 'Gobernador Irala casi Testanova, Barrio San Antonio',
    bio: 'Especialista en impermeabilización de techos y losas, reparación de tejas, veredas, parrillas y pequeñas ampliaciones.',
    yearsExperience: 14,
    availability: 'Lunes a Sábado de 07:00 a 18:00',
    isVerified: true,
    primaryCategory: 'albanileria',
    referencePrice: 170000,
    priceDescription: 'Presupuesto y jornal de reparación de techos o veredas',
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        residentIndex: 5,
        description: 'Impermeabilización de losa y cambio de tejas quebradas.',
        rating: 5,
        comment: 'Terminó con las goteras de la cocina. Muy responsable.',
        daysAgo: 25,
      },
      {
        residentIndex: 8,
        description: 'Reparación de vereda frontal y colocación de baldosas.',
        rating: 4,
        comment: 'Quedó muy firme y prolija la vereda.',
        daysAgo: 10,
      },
    ],
  },
  {
    email: 'bernardo.pisos@sanantonio.com.py',
    fullName: 'Bernardo José Fleitas',
    documentId: '4800903',
    phone: '+595 971 480 903',
    addressDetails: 'Dr. Paiva casi Hernandarias, Barrio San Antonio',
    bio: 'Colocación de azulejos en baños y cocinas, mesadas de material, aberturas, contrapisos y arreglos rápidos de albañilería.',
    yearsExperience: 11,
    availability: 'Lunes a Viernes de 07:30 a 17:30',
    isVerified: true,
    primaryCategory: 'albanileria',
    referencePrice: 160000,
    priceDescription: 'Jornal de colocación de revestimientos o arreglos menores',
    coverage: ['sanAntonio'],
    reviews: [
      {
        residentIndex: 7,
        description: 'Revestimiento cerámico de pared de cocina y pastinado completo.',
        rating: 5,
        comment: 'Cortes súper precisos alrededor de los tomas y caños.',
        daysAgo: 18,
      },
      {
        residentIndex: 2,
        description: 'Amurado de ventana nueva y terminación de mocheta.',
        rating: 4,
        comment: 'Buen trabajo y dejó el lugar barrido al finalizar.',
        daysAgo: 7,
      },
    ],
  },
  {
    email: 'raul.mamposteria@sanantonio.com.py',
    fullName: 'Raúl Ernesto Paniagua',
    documentId: '4800904',
    phone: '+595 984 480 904',
    addressDetails: 'Alejo García casi Lázaro de Rivera, Barrio San Antonio',
    bio: 'Reparaciones de grietas, revoques finos, muros bajos, parrilleros familiares y trabajos de albañilería por jornal o presupuesto cerrado.',
    yearsExperience: 7,
    availability: 'Lunes a Sábado de 07:30 a 18:00',
    isVerified: false,
    primaryCategory: 'albanileria',
    referencePrice: 150000,
    priceDescription: 'Jornal de mantenimiento de albañilería residencial',
    coverage: ['sanAntonio'],
    reviews: [
      {
        residentIndex: 6,
        description: 'Reparación de grieta en pared del garaje y revoque fino.',
        rating: 4,
        comment: 'Cumplió bien y con presupuesto claro desde el inicio.',
        daysAgo: 15,
      },
    ],
  },

  // ===================== 9. PINTURA (4) =====================
  {
    email: 'alberto.pintura@sanantonio.com.py',
    fullName: 'Alberto Nicolás Franco',
    documentId: '4901001',
    phone: '+595 981 490 101',
    addressDetails: 'Testanova casi Dr. Paiva, Barrio San Antonio',
    bio: 'Pintor profesional de interiores y fachadas: enduido completo, lijado sin polvo, pintura látex lavable, impermeabilizante exterior y esmalte sintético.',
    yearsExperience: 12,
    availability: 'Lunes a Sábado de 07:30 a 18:00',
    isVerified: true,
    primaryCategory: 'pintura',
    referencePrice: 150000,
    priceDescription: 'Jornal de pintura interior/exterior (sin materiales)',
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        residentIndex: 0,
        description: 'Pintura completa de sala y comedor con dos manos de látex lavable.',
        rating: 5,
        comment: 'Cubrió todos los muebles y zócalos, ni una gota fuera de lugar.',
        daysAgo: 24,
      },
      {
        residentIndex: 9,
        description: 'Pintura de fachada exterior con impermeabilizante acrílico.',
        rating: 5,
        comment: 'La casa quedó como nueva, muy detallista en los marcos.',
        daysAgo: 8,
      },
    ],
  },
  {
    email: 'esteban.colores@sanantonio.com.py',
    fullName: 'Esteban David Rolón',
    documentId: '4901002',
    phone: '+595 982 490 102',
    addressDetails: 'De la Conquista casi Hernandarias, Barrio San Antonio',
    bio: 'Especialista en tratamiento de paredes con humedad, selladores, enduido plástico, barnizado de puertas de madera y pintura de rejas.',
    yearsExperience: 9,
    availability: 'Lunes a Sábado de 08:00 a 18:30',
    isVerified: true,
    primaryCategory: 'pintura',
    referencePrice: 140000,
    priceDescription: 'Jornal de pintura, enduido o barnizado de aberturas',
    coverage: ['sanAntonio', 'sajonia'],
    reviews: [
      {
        residentIndex: 1,
        description: 'Lijado y barnizado de puerta principal de lapacho y ventanas.',
        rating: 5,
        comment: 'La madera recuperó todo su brillo natural. Excelente oficio.',
        daysAgo: 20,
      },
      {
        residentIndex: 5,
        description: 'Pintura anticorrosiva de portón vehicular y rejas del frente.',
        rating: 4,
        comment: 'Muy prolijo y rápido, dio fondo convertidor antes del esmalte.',
        daysAgo: 11,
      },
    ],
  },
  {
    email: 'cristian.pintor@sanantonio.com.py',
    fullName: 'Cristian Ariel Domínguez',
    documentId: '4901003',
    phone: '+595 985 490 103',
    addressDetails: 'Gobernador Irala casi Ygatimí, Barrio San Antonio',
    bio: 'Pintura de dormitorios, departamentos para entrega de alquiler, cielorrasos y texturados plásticos con entrega en el día.',
    yearsExperience: 7,
    availability: 'Lunes a Domingo de 08:00 a 19:00',
    isVerified: true,
    primaryCategory: 'pintura',
    referencePrice: 130000,
    priceDescription: 'Pintura de habitación estándar o repintado de entrega',
    coverage: ['sanAntonio'],
    reviews: [
      {
        residentIndex: 3,
        description: 'Repintado blanco completo de departamento de 2 dormitorios.',
        rating: 5,
        comment: 'Terminó en dos días y el propietario aprobó la entrega al instante.',
        daysAgo: 16,
      },
      {
        residentIndex: 7,
        description: 'Pintura de dormitorio infantil en dos tonos con cinta.',
        rating: 5,
        comment: 'Líneas súper derechas y muy limpio para trabajar.',
        daysAgo: 5,
      },
    ],
  },
  {
    email: 'omar.acabados@sanantonio.com.py',
    fullName: 'Omar Ignacio Medina',
    documentId: '4901004',
    phone: '+595 972 490 104',
    addressDetails: 'Díaz de Guzmán casi Juan de Garay, Barrio San Antonio',
    bio: 'Pintura domiciliaria económica, reparación de descascarados, sellado de fisuras y pintura de techos de chapa con membrana líquida.',
    yearsExperience: 5,
    availability: 'Lunes a Sábado de 08:00 a 18:00',
    isVerified: false,
    primaryCategory: 'pintura',
    referencePrice: 120000,
    priceDescription: 'Jornal de pintura general o aplicación de membrana líquida',
    coverage: ['sanAntonio'],
    reviews: [
      {
        residentIndex: 4,
        description: 'Aplicación de membrana líquida en techo del lavadero.',
        rating: 4,
        comment: 'Buen precio y cumplió en tiempo y forma.',
        daysAgo: 13,
      },
    ],
  },
];

async function main(): Promise<void> {
  console.log('Iniciando carga de datos semilla ampliados...');

  const passwordHash = await bcrypt.hash('SanAntonio2026*', 10);

  // 1. Barrios (Asunción)
  const sanAntonio = await prisma.neighborhood.upsert({
    where: { name: 'San Antonio' },
    update: { city: 'Asunción', isActive: true },
    create: { name: 'San Antonio', city: 'Asunción', isActive: true },
  });

  const sajonia = await prisma.neighborhood.upsert({
    where: { name: 'Sajonia' },
    update: { city: 'Asunción', isActive: true },
    create: { name: 'Sajonia', city: 'Asunción', isActive: true },
  });

  const neighborhoodByKey: Record<NeighborhoodKey, { id: string; name: string }> = {
    sanAntonio,
    sajonia,
  };

  // 2. Categorías (9 oficios)
  const categoryMap = new Map<CategorySlug, { id: string; name: string; slug: string }>();
  for (const cat of CATEGORIES_DATA) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        iconName: cat.iconName,
        isActive: true,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        iconName: cat.iconName,
        isActive: true,
      },
    });
    categoryMap.set(cat.slug, record);
  }

  // 3. Usuarios Población A (10 Residentes)
  const residentUsers: { id: string; email: string; neighborhoodId: string }[] = [];
  for (const res of RESIDENTS_DATA) {
    const neighborhoodId = neighborhoodByKey[res.neighborhood].id;
    const user = await prisma.user.upsert({
      where: { email: res.email },
      update: {
        fullName: res.fullName,
        documentId: res.documentId,
        phone: res.phone,
        addressDetails: res.addressDetails,
        role: Role.RESIDENTE,
        isActive: true,
        neighborhoodId,
        passwordHash,
      },
      create: {
        email: res.email,
        passwordHash,
        fullName: res.fullName,
        documentId: res.documentId,
        phone: res.phone,
        addressDetails: res.addressDetails,
        role: Role.RESIDENTE,
        isActive: true,
        neighborhoodId,
      },
    });
    residentUsers.push({ id: user.id, email: user.email, neighborhoodId: user.neighborhoodId });
  }

  // 4. Usuarios Población B (36 Prestadores: 4 por cada uno de los 9 oficios)
  const providerProfileByEmail = new Map<string, string>();
  let totalSeededReviews = 0;

  for (let pIndex = 0; pIndex < PROVIDERS_DATA.length; pIndex++) {
    const item = PROVIDERS_DATA[pIndex]!;
    const primaryCat = categoryMap.get(item.primaryCategory)!;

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
        isVerified: item.isVerified,
      },
      create: {
        userId: providerUser.id,
        bio: item.bio,
        yearsExperience: item.yearsExperience,
        availability: item.availability,
        isVerified: item.isVerified,
      },
    });

    providerProfileByEmail.set(item.email, profile.id);

    // Cobertura territorial
    for (const key of item.coverage) {
      const neighborhoodId = neighborhoodByKey[key].id;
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

    // Servicio principal
    await prisma.providerService.upsert({
      where: {
        providerProfileId_categoryId: {
          providerProfileId: profile.id,
          categoryId: primaryCat.id,
        },
      },
      update: {
        referencePrice: new Prisma.Decimal(item.referencePrice),
        priceDescription: item.priceDescription,
      },
      create: {
        providerProfileId: profile.id,
        categoryId: primaryCat.id,
        referencePrice: new Prisma.Decimal(item.referencePrice),
        priceDescription: item.priceDescription,
      },
    });

    // Servicio secundario opcional
    if (item.secondaryService) {
      const secondaryCat = categoryMap.get(item.secondaryService.category)!;
      await prisma.providerService.upsert({
        where: {
          providerProfileId_categoryId: {
            providerProfileId: profile.id,
            categoryId: secondaryCat.id,
          },
        },
        update: {
          referencePrice: new Prisma.Decimal(item.secondaryService.referencePrice),
          priceDescription: item.secondaryService.priceDescription,
        },
        create: {
          providerProfileId: profile.id,
          categoryId: secondaryCat.id,
          referencePrice: new Prisma.Decimal(item.secondaryService.referencePrice),
          priceDescription: item.secondaryService.priceDescription,
        },
      });
    }

    // Solicitudes completadas y reseñas verificadas
    for (let rIndex = 0; rIndex < item.reviews.length; rIndex++) {
      const rev = item.reviews[rIndex]!;
      const resident = residentUsers[rev.residentIndex % residentUsers.length]!;
      const reqId = rev.requestId ?? deterministicUuid('10000001', pIndex + 1, rIndex + 1);
      const revId = rev.reviewId ?? deterministicUuid('20000002', pIndex + 1, rIndex + 1);
      const scheduledDate = daysAgoDate(rev.daysAgo, -2);
      const completedAt = daysAgoDate(rev.daysAgo, 0);

      await prisma.serviceRequest.upsert({
        where: { id: reqId },
        update: {
          residentId: resident.id,
          providerProfileId: profile.id,
          categoryId: primaryCat.id,
          neighborhoodId: sanAntonio.id,
          description: rev.description,
          status: RequestStatus.COMPLETADO,
          scheduledDate,
          completedAt,
        },
        create: {
          id: reqId,
          residentId: resident.id,
          providerProfileId: profile.id,
          categoryId: primaryCat.id,
          neighborhoodId: sanAntonio.id,
          description: rev.description,
          status: RequestStatus.COMPLETADO,
          scheduledDate,
          completedAt,
        },
      });

      await prisma.review.upsert({
        where: { serviceRequestId: reqId },
        update: {
          residentId: resident.id,
          providerProfileId: profile.id,
          rating: rev.rating,
          comment: rev.comment,
        },
        create: {
          id: revId,
          serviceRequestId: reqId,
          residentId: resident.id,
          providerProfileId: profile.id,
          rating: rev.rating,
          comment: rev.comment,
        },
      });
      totalSeededReviews++;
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

  // 5. Solicitudes activas de demostración para la cuenta principal (vecino@sanantonio.com.py)
  const mainResident = residentUsers[0]!;
  const carlosProfileId = providerProfileByEmail.get('carlos.electricista@sanantonio.com.py')!;
  const ramonProfileId = providerProfileByEmail.get('ramon.plomero@sanantonio.com.py')!;
  const jorgeProfileId = providerProfileByEmail.get('jorge.cerrajero@sanantonio.com.py')!;

  await prisma.serviceRequest.upsert({
    where: { id: '99999999-9999-4999-8999-999999999901' },
    update: {
      residentId: mainResident.id,
      providerProfileId: carlosProfileId,
      categoryId: categoryMap.get('electricidad')!.id,
      neighborhoodId: sanAntonio.id,
      description: 'Salta la llave térmica de la cocina al encender el horno eléctrico.',
      status: RequestStatus.PENDIENTE,
      scheduledDate: new Date('2026-11-30T15:00:00-03:00'),
    },
    create: {
      id: '99999999-9999-4999-8999-999999999901',
      residentId: mainResident.id,
      providerProfileId: carlosProfileId,
      categoryId: categoryMap.get('electricidad')!.id,
      neighborhoodId: sanAntonio.id,
      description: 'Salta la llave térmica de la cocina al encender el horno eléctrico.',
      status: RequestStatus.PENDIENTE,
      scheduledDate: new Date('2026-11-30T15:00:00-03:00'),
    },
  });

  await prisma.serviceRequest.upsert({
    where: { id: '99999999-9999-4999-8999-999999999902' },
    update: {
      residentId: mainResident.id,
      providerProfileId: ramonProfileId,
      categoryId: categoryMap.get('plomeria')!.id,
      neighborhoodId: sanAntonio.id,
      description: 'Cambio de canilla mezcladora en bacha de cocina con goteo constante.',
      status: RequestStatus.ACEPTADO,
      scheduledDate: new Date('2026-11-29T10:00:00-03:00'),
    },
    create: {
      id: '99999999-9999-4999-8999-999999999902',
      residentId: mainResident.id,
      providerProfileId: ramonProfileId,
      categoryId: categoryMap.get('plomeria')!.id,
      neighborhoodId: sanAntonio.id,
      description: 'Cambio de canilla mezcladora en bacha de cocina con goteo constante.',
      status: RequestStatus.ACEPTADO,
      scheduledDate: new Date('2026-11-29T10:00:00-03:00'),
    },
  });

  // Solicitud completada SIN reseña para demostrar el botón "Calificar Servicio"
  await prisma.serviceRequest.upsert({
    where: { id: '99999999-9999-4999-8999-999999999903' },
    update: {
      residentId: mainResident.id,
      providerProfileId: jorgeProfileId,
      categoryId: categoryMap.get('cerrajeria')!.id,
      neighborhoodId: sanAntonio.id,
      description: 'Copia de llaves de seguridad y lubricación de cerradura del portón.',
      status: RequestStatus.COMPLETADO,
      scheduledDate: daysAgoDate(3, -1),
      completedAt: daysAgoDate(3, 0),
    },
    create: {
      id: '99999999-9999-4999-8999-999999999903',
      residentId: mainResident.id,
      providerProfileId: jorgeProfileId,
      categoryId: categoryMap.get('cerrajeria')!.id,
      neighborhoodId: sanAntonio.id,
      description: 'Copia de llaves de seguridad y lubricación de cerradura del portón.',
      status: RequestStatus.COMPLETADO,
      scheduledDate: daysAgoDate(3, -1),
      completedAt: daysAgoDate(3, 0),
    },
  });

  console.log('Seed completado exitosamente:');
  console.log(`- Barrios: ${sanAntonio.name}, ${sajonia.name} (Asunción)`);
  console.log(`- Categorías (${CATEGORIES_DATA.length}): ${CATEGORIES_DATA.map((c) => c.name).join(', ')}`);
  console.log(`- Residentes (Población A): ${residentUsers.length}`);
  console.log(`- Prestadores (Población B): ${PROVIDERS_DATA.length} (4 por cada uno de los 9 oficios)`);
  console.log(`- Reseñas verificadas cargadas: ${totalSeededReviews}`);
  console.log('- Solicitudes de demo para vecino@sanantonio.com.py: 1 PENDIENTE, 1 ACEPTADO, 1 COMPLETADO (sin reseña)');
}

main()
  .catch((error: unknown) => {
    console.error('Error ejecutando seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
