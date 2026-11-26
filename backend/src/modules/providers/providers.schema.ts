import { z } from 'zod';

export const searchProvidersSchema = z.object({
  query: z.object({
    neighborhoodId: z
      .string()
      .uuid('El identificador de barrio debe ser un UUID válido')
      .optional(),
    categorySlug: z.string().trim().min(1).max(100).optional(),
    minRating: z.coerce
      .number()
      .min(0, 'La calificación mínima debe estar entre 0 y 5')
      .max(5, 'La calificación mínima debe estar entre 0 y 5')
      .optional(),
    search: z.string().trim().max(120).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  }),
});

export const providerIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('El identificador del prestador debe ser un UUID válido'),
  }),
});

export const updateProviderProfileSchema = z.object({
  body: z
    .object({
      bio: z.string().trim().max(1000).nullable().optional(),
      yearsExperience: z.coerce
        .number()
        .int('Los años de experiencia deben ser un número entero')
        .min(0, 'Los años de experiencia no pueden ser negativos')
        .max(70, 'Los años de experiencia no pueden superar 70')
        .optional(),
      availability: z
        .string()
        .trim()
        .min(3, 'La disponibilidad debe tener al menos 3 caracteres')
        .max(200, 'La disponibilidad no puede superar los 200 caracteres')
        .optional(),
      coverageAreas: z
        .array(z.string().uuid('Cada barrio de cobertura debe ser un UUID válido'))
        .min(1, 'Debe seleccionar al menos un barrio de cobertura')
        .optional(),
    })
    .refine(
      (data) =>
        data.bio !== undefined ||
        data.yearsExperience !== undefined ||
        data.availability !== undefined ||
        data.coverageAreas !== undefined,
      {
        message: 'Debe enviar al menos un campo para actualizar',
      },
    ),
});

export const upsertProviderServiceSchema = z.object({
  body: z.object({
    categoryId: z
      .string({ required_error: 'La categoría es obligatoria' })
      .uuid('El identificador de categoría debe ser un UUID válido'),
    referencePrice: z.coerce
      .number()
      .int('El precio referencial en Guaraníes debe ser un número entero')
      .min(0, 'El precio referencial no puede ser negativo')
      .max(9999999999, 'El precio referencial excede el máximo permitido')
      .nullable()
      .optional(),
    priceDescription: z.string().trim().max(255).nullable().optional(),
  }),
});

export type SearchProvidersQuery = z.infer<typeof searchProvidersSchema>['query'];
export type UpdateProviderProfileInput = z.infer<typeof updateProviderProfileSchema>['body'];
export type UpsertProviderServiceInput = z.infer<typeof upsertProviderServiceSchema>['body'];
