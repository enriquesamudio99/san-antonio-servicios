import { RequestStatus } from '@prisma/client';
import { z } from 'zod';

const optionalScheduledDate = z.preprocess(
  (val) => (val === '' || val === null || val === undefined ? undefined : val),
  z.coerce
    .date({ invalid_type_error: 'La fecha programada debe tener un formato de fecha válido' })
    .optional(),
);

export const createServiceRequestSchema = z.object({
  body: z.object({
    providerProfileId: z
      .string({ required_error: 'El prestador es obligatorio' })
      .uuid('El identificador del prestador debe ser un UUID válido'),
    categoryId: z
      .string({ required_error: 'La categoría es obligatoria' })
      .uuid('El identificador de la categoría debe ser un UUID válido'),
    neighborhoodId: z
      .string({ required_error: 'El barrio es obligatorio' })
      .uuid('El identificador del barrio debe ser un UUID válido'),
    description: z
      .string({ required_error: 'La descripción del trabajo es obligatoria' })
      .trim()
      .min(10, 'La descripción debe tener al menos 10 caracteres')
      .max(1000, 'La descripción no puede superar los 1000 caracteres'),
    scheduledDate: optionalScheduledDate,
  }),
});

export const listServiceRequestsSchema = z.object({
  query: z.object({
    status: z.nativeEnum(RequestStatus).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  }),
});

export const updateRequestStatusSchema = z.object({
  params: z.object({
    id: z.string().uuid('El identificador de la solicitud debe ser un UUID válido'),
  }),
  body: z.object({
    status: z.enum([RequestStatus.ACEPTADO, RequestStatus.COMPLETADO, RequestStatus.CANCELADO], {
      errorMap: () => ({
        message: 'El estado debe ser ACEPTADO, COMPLETADO o CANCELADO',
      }),
    }),
  }),
});

export type CreateServiceRequestInput = z.infer<typeof createServiceRequestSchema>['body'];
export type ListServiceRequestsQuery = z.infer<typeof listServiceRequestsSchema>['query'];
export type UpdateRequestStatusInput = z.infer<typeof updateRequestStatusSchema>['body'];
