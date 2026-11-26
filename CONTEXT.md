# CONTEXT.md — Plataforma de Servicios Domésticos (Barrio San Antonio, Asunción)

## 1. Resumen del Proyecto
Plataforma web (proyecto de tesis) para la búsqueda, contratación y calificación de prestadores de servicios domésticos inicialmente orientada al **Barrio San Antonio** de la ciudad de **Asunción, Paraguay**, diseñada con una arquitectura modular y multi-barrio que permite escalar a otros barrios sin cambios estructurales.

## 2. Stack Tecnológico
- **Backend**: Node.js, Express, TypeScript (modo estricto), PostgreSQL, Prisma ORM, JWT (`jsonwebtoken`), `bcrypt`, `zod`, `helmet`, `cors`, `dotenv`.
- **Frontend** *(próximas fases)*: React + Vite, TypeScript, Tailwind CSS, React Router.

## 3. Arquitectura Modular Actual y Planificada
```text
tesis/
├── CONTEXT.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts              # (Implementado en Fase 2)
│   └── src/
│       ├── app.ts               # (Implementado en Fase 2)
│       ├── server.ts            # (Implementado en Fase 2)
│       ├── types/
│       │   └── express.d.ts     # Extensión de Request.user
│       ├── utils/
│       │   └── app-error.ts     # Clase AppError operacional
│       ├── config/
│       │   ├── env.ts           # Validación de variables de entorno con Zod
│       │   └── prisma.ts        # Singleton PrismaClient
│       ├── middlewares/
│       │   ├── auth.middleware.ts
│       │   ├── role.middleware.ts
│       │   ├── validate.middleware.ts
│       │   └── error.middleware.ts
│       ├── routes/
│       │   └── index.ts         # Router central /api/v1 (Fase 3)
│       └── modules/
│           ├── auth/            # Fase 2: register, login, me
│           ├── catalog/         # Fase 3: neighborhoods, categories
│           ├── providers/       # Fase 3: buscador, detalle, me/profile, me/services
│           ├── requests/        # Fase 3: crear, listar por rol, actualizar estado
│           └── reviews/         # Fase 3: reseña verificada + recálculo transaccional
└── frontend/                    # React + Vite + TS + Tailwind + Router v6 (Fase 4)
    ├── .env.example
    ├── package.json
    ├── tailwind.config.js
    └── src/
        ├── App.tsx
        ├── types/index.ts
        ├── utils/format.ts      # formatPYG ("Gs. 100.000"), fechas es-PY, errores
        ├── services/            # api.ts (Axios + JWT), catalog, providers, requests, reviews
        ├── context/AuthContext.tsx
        ├── components/          # Navbar, ProtectedRoute, ProviderCard, StarRating, StatusBadge, ReviewModal, ServiceRequestModal, CategoryIcon, Footer
        └── pages/
            ├── public/          # HomePage, SearchPage, ProviderDetailPage, LoginPage, RegisterPage
            ├── resident/        # MyRequestsPage (Población A)
            └── provider/        # DashboardPage, EditProfilePage (Población B)
```

## 4. Modelo de Datos (Prisma / PostgreSQL)
- **Enums**:
  - `Role`: `RESIDENTE | PRESTADOR | ADMIN`
  - `RequestStatus`: `PENDIENTE | ACEPTADO | COMPLETADO | CANCELADO`
- **Entidades y relaciones clave**:
  - `Neighborhood` (`neighborhoods`): núcleo de escalabilidad territorial (por defecto `city = "Asunción"`).
  - `User` (`users`): residentes, prestadores y administradores; asociados a un `Neighborhood`, con `documentId` y `email` únicos.
  - `ProviderProfile` (`provider_profiles`): perfil 1:1 de un usuario `PRESTADOR` con experiencia, disponibilidad, verificación y métricas de reputación (`averageRating`, `totalReviews`).
  - `ProviderNeighborhood` (`provider_neighborhoods`): tabla pivote N:M que define las zonas de cobertura de cada prestador.
  - `Category` (`categories`): rubros de servicios domésticos (`slug` único).
  - `ProviderService` (`provider_services`): relación N:M entre prestador y categoría con `referencePrice` (en Gs., `Decimal(10, 0)`) y descripción de precio.
  - `ServiceRequest` (`service_requests`): solicitudes de servicio vinculadas a residente, prestador, categoría y barrio, con ciclo de vida controlado por `RequestStatus`.
  - `Review` (`reviews`): reseña 1:1 asociada a una `ServiceRequest` completada.

## 5. Convenciones y Decisiones Técnicas
- **TypeScript estricto** en backend (`strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: false` para compatibilidad ergonómica con Zod/Express).
- **Validación de entradas** con Zod en capa de rutas/middlewares.
- **Seguridad**: contraseñas hasheadas con `bcrypt`, autenticación stateless con JWT, cabeceras con `helmet`, control de orígenes con `cors`.
- **Escalabilidad multi-barrio**: toda entidad territorial (`User`, `ProviderNeighborhood`, `ServiceRequest`) referencia a `Neighborhood`.

## 6. Estado de Fases
- **Fase 1 (Completada)**: `CONTEXT.md`, inicialización de `backend/` (Node.js, TypeScript estricto, dependencias), `.env.example`, y esquema relacional en `backend/prisma/schema.prisma` validado con `npx prisma validate`.
- **Fase 2 (Completada)**: `prisma/seed.ts` (Barrio San Antonio y Sajonia, 4 categorías, 1 residente y 3 prestadores con servicios, solicitudes completadas y reseñas 4–5★), configuración `prisma.seed` en `package.json`, infraestructura (`config/env.ts`, `config/prisma.ts`, middlewares de error/auth/roles/validación), Módulo 1 `auth` (`/api/v1/auth/register`, `/login`, `/me`) con creación transaccional de `ProviderProfile` + `ProviderNeighborhood`, `app.ts` y `server.ts` compilando sin errores de TypeScript (`tsc`).
- **Fase 3 (Completada)**: Módulos centrales en `backend/src/modules/`: `catalog` (`/neighborhoods`, `/categories`), `providers` (buscador con filtros dinámicos y paginación, detalle público con últimas reseñas, `PUT /me/profile`, `POST /me/services`), `requests` (`POST /`, `GET /` filtrado por rol, `PATCH /:id/status` con máquina de estados) y `reviews` (`POST /` con transacción Prisma y recálculo de `averageRating` y `totalReviews`), conectados en `src/routes/index.ts`.
- **Fase 4 (Completada)**: Frontend en `frontend/` (React 18, Vite 5, TypeScript estricto, Tailwind CSS 3 Mobile-First, React Router v6, Axios con interceptores JWT, Lucide React). Incluye `AuthContext`, `Navbar` dinámico por rol, `ProtectedRoute`, `ProviderCard` con tarifas en Guaraníes (`Gs. 100.000`) e insignia de verificado, y páginas públicas (`HomePage`, `SearchPage` con Barrio San Antonio por defecto y filtros combinables en tiempo real, `ProviderDetailPage` con solicitud de servicio y reseñas verificadas, `LoginPage`, `RegisterPage` con pestañas Vecino/Profesional). Compilación validada con `tsc -b && vite build`.
- **Fase 5 (Completada)**: Paneles privados y flujo completo de contratación y reseñas: `MyRequestsPage` (Población A, con estados, cancelación y `ReviewModal` + `StarRating` interactivo conectado a `POST /api/v1/reviews`), `ServiceRequestModal` en `ProviderDetailPage`, `DashboardPage` (Población B, con métricas rápidas, bandeja de trabajos, WhatsApp/teléfono y acciones Aceptar/Completar/Cancelar), `EditProfilePage` (perfil, cobertura territorial y tarifas en PYG), rutas finales en `App.tsx` y `README.md` raíz completo para la defensa de tesis.
