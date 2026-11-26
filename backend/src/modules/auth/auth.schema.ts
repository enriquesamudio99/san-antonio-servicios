import { Role } from '@prisma/client';
import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    email: z
      .string({ required_error: 'El correo electrónico es obligatorio' })
      .trim()
      .email('Debe ingresar un correo electrónico válido')
      .toLowerCase(),
    password: z
      .string({ required_error: 'La contraseña es obligatoria' })
      .min(8, 'La contraseña debe tener al menos 8 caracteres')
      .max(100, 'La contraseña no puede superar los 100 caracteres'),
    fullName: z
      .string({ required_error: 'El nombre completo es obligatorio' })
      .trim()
      .min(3, 'El nombre completo debe tener al menos 3 caracteres')
      .max(120, 'El nombre completo no puede superar los 120 caracteres'),
    documentId: z
      .string({ required_error: 'El número de cédula es obligatorio' })
      .trim()
      .min(5, 'El número de cédula debe tener al menos 5 caracteres')
      .max(20, 'El número de cédula no puede superar los 20 caracteres'),
    phone: z
      .string({ required_error: 'El número de teléfono es obligatorio' })
      .trim()
      .min(6, 'El número de teléfono debe tener al menos 6 caracteres')
      .max(30, 'El número de teléfono no puede superar los 30 caracteres'),
    addressDetails: z.string().trim().max(255).optional(),
    neighborhoodId: z
      .string({ required_error: 'El barrio es obligatorio' })
      .uuid('El identificador de barrio debe ser un UUID válido'),
    role: z.enum([Role.RESIDENTE, Role.PRESTADOR]).default(Role.RESIDENTE),
    bio: z.string().trim().max(1000).optional(),
    yearsExperience: z.coerce.number().int().min(0).max(70).optional(),
    availability: z.string().trim().min(3).max(200).optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z
      .string({ required_error: 'El correo electrónico es obligatorio' })
      .trim()
      .email('Debe ingresar un correo electrónico válido')
      .toLowerCase(),
    password: z
      .string({ required_error: 'La contraseña es obligatoria' })
      .min(1, 'La contraseña es obligatoria'),
  }),
});

export type RegisterInput = z.infer<typeof registerSchema>['body'];
export type LoginInput = z.infer<typeof loginSchema>['body'];
