import { z } from 'zod';

export const createReviewSchema = z.object({
  body: z.object({
    serviceRequestId: z
      .string({ required_error: 'El identificador de la solicitud es obligatorio' })
      .uuid('El identificador de la solicitud debe ser un UUID válido'),
    rating: z.coerce
      .number({ required_error: 'La calificación es obligatoria' })
      .int('La calificación debe ser un número entero')
      .min(1, 'La calificación mínima es 1 estrella')
      .max(5, 'La calificación máxima es 5 estrellas'),
    comment: z
      .string()
      .trim()
      .max(1000, 'El comentario no puede superar los 1000 caracteres')
      .optional(),
  }),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>['body'];
