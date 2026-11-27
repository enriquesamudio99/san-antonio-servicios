# Plataforma Web de Contratación de Servicios Domésticos — Barrio San Antonio (Asunción)

Proyecto de tesis orientado a conectar a los vecinos (**Población A — Residentes**) del **Barrio San Antonio** de la ciudad de **Asunción, Paraguay** con técnicos y profesionales domiciliarios (**Población B — Prestadores**) con identidad registrada, tarifas referenciales transparentes en Guaraníes (`PYG`) y sistema de valoraciones verificadas.

La arquitectura fue diseñada con enfoque modular y multi-barrio (`Neighborhood` + `ProviderNeighborhood`), permitiendo escalar hacia otros barrios de Asunción (como **Sajonia**, incluido en los datos iniciales) sin modificaciones estructurales.

---

## Stack Tecnológico

- **Backend (`backend/`)**: Node.js, Express, TypeScript (estricto), PostgreSQL, Prisma ORM, JWT (`jsonwebtoken`), `bcrypt`, `zod`, `helmet`, `cors`, `dotenv`.
- **Frontend (`frontend/`)**: React 18, Vite 5, TypeScript (estricto), Tailwind CSS (Mobile-First), React Router v6, Axios, Lucide React.

---

## Estructura del Proyecto

```text
tesis/
├── CONTEXT.md                  # Memoria técnica resumida del proyecto
├── README.md                   # Esta guía de instalación y demostración
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── prisma/
│   │   ├── schema.prisma       # Esquema relacional PostgreSQL
│   │   └── seed.ts             # Datos semilla para Barrio San Antonio y Sajonia
│   └── src/
│       ├── app.ts
│       ├── server.ts
│       ├── config/             # env.ts (Zod) y prisma.ts (singleton)
│       ├── middlewares/        # auth, role, validate, error
│       ├── routes/index.ts     # Enrutador central /api/v1
│       └── modules/            # auth, catalog, providers, requests, reviews
└── frontend/
    ├── .env.example
    ├── package.json
    └── src/
        ├── App.tsx
        ├── context/AuthContext.tsx
        ├── services/           # api.ts (Axios + JWT), catalog, providers, requests, reviews
        ├── components/         # Navbar, ProtectedRoute, ProviderCard, StarRating, ReviewModal, ServiceRequestModal
        └── pages/
            ├── public/         # HomePage, SearchPage, ProviderDetailPage, LoginPage, RegisterPage
            ├── resident/       # MyRequestsPage (Población A)
            └── provider/       # DashboardPage, EditProfilePage (Población B)
```

---

## Requisitos Previos

- **Node.js** `v18.17+` (o `v20 LTS`) y **npm**
- **PostgreSQL** `14+` ejecutándose localmente (o vía Docker)

---

## Guía de Instalación y Puesta en Marcha

### 1. Crear la base de datos en PostgreSQL

Crea una base de datos vacía llamada `servicios_san_antonio` desde `psql`, pgAdmin o TablePlus:

```sql
CREATE DATABASE servicios_san_antonio;
```

*(Opcional con Docker)*:

```bash
docker run --name postgres-san-antonio \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=servicios_san_antonio \
  -p 5432:5432 -d postgres:16
```

### 2. Configurar e iniciar el Backend (`backend/`)

```bash
cd backend
npm install
```

Copia el archivo de ejemplo de variables de entorno y ajusta tus credenciales de PostgreSQL si difieren de las por defecto:

```bash
# PowerShell (Windows)
Copy-Item .env.example .env

# Bash (Linux/macOS)
cp .env.example .env
```

Contenido de referencia de `backend/.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/servicios_san_antonio?schema=public"
JWT_SECRET="cambia_este_secreto_jwt_por_una_clave_segura"
PORT=4000
```

Ejecuta la generación de Prisma Client, las migraciones y la carga de datos semilla (`seed.ts`):

```bash
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```

Inicia el servidor backend en modo desarrollo:

```bash
npm run dev
```

La API quedará disponible en `http://localhost:4000/api/v1` (puedes verificar salud en `GET http://localhost:4000/api/v1/health`).

### 3. Configurar e iniciar el Frontend (`frontend/`)

En una nueva terminal:

```bash
cd frontend
npm install
```

*(Opcional)* Copia `frontend/.env.example` a `frontend/.env` si deseas cambiar la URL base de la API (`VITE_API_URL=http://localhost:4000/api/v1` por defecto).

Inicia el servidor de desarrollo de Vite:

```bash
npm run dev
```

Abre la aplicación en `http://localhost:5173`.

---

## Credenciales de Prueba (Defensa de Tesis)

El script `backend/prisma/seed.ts` carga automáticamente los barrios **San Antonio** y **Sajonia** (Asunción), **9 categorías de oficios** (**Electricidad**, **Plomería**, **Cerrajería**, **Refrigeración**, **Mecánica**, **Jardinería**, **Peluquería**, **Albañilería** y **Pintura**), **10 residentes (Población A)** y **36 prestadores (Población B — 4 por oficio)** con tarifas en Guaraníes, solicitudes en distintos estados y reseñas verificadas.

**Contraseña general para todas las cuentas de prueba:** `SanAntonio2026*`

| Población | Rol | Nombre Completo | Correo Electrónico | Cédula (CI) | Oficio / Barrio | Tarifa Ref. (PYG) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Población A** | `RESIDENTE` | María José Benítez | `vecino@sanantonio.com.py` | `3500111` | Vecina · San Antonio *(+9 vecinos más)* | — |
| **Población B** | `PRESTADOR` | Carlos Alberto Giménez | `carlos.electricista@sanantonio.com.py` | `4100222` | Electricidad · San Antonio y Sajonia | `Gs. 120.000` |
| **Población B** | `PRESTADOR` | Ramón Eduardo Duarte | `ramon.plomero@sanantonio.com.py` | `4200333` | Plomería · San Antonio y Sajonia | `Gs. 100.000` |
| **Población B** | `PRESTADOR` | Jorge Luis Maidana | `jorge.cerrajero@sanantonio.com.py` | `4300444` | Cerrajería · San Antonio y Sajonia | `Gs. 150.000` |
| **Población B** | `PRESTADOR` | Sergio Antonio López | `sergio.frio@sanantonio.com.py` | `4400501` | Refrigeración · San Antonio y Sajonia | `Gs. 150.000` |
| **Población B** | `PRESTADOR` | Pedro Pablo Estigarribia | `pedro.mecanica@sanantonio.com.py` | `4500601` | Mecánica · San Antonio y Sajonia | `Gs. 150.000` |
| **Población B** | `PRESTADOR` | Julio César Ferreira | `julio.jardines@sanantonio.com.py` | `4600701` | Jardinería · San Antonio y Sajonia | `Gs. 80.000` |
| **Población B** | `PRESTADOR` | Lorena Beatriz Cardozo | `lorena.peluqueria@sanantonio.com.py` | `4700801` | Peluquería · San Antonio y Sajonia | `Gs. 70.000` |
| **Población B** | `PRESTADOR` | Antonio Ramón Espínola | `antonio.obras@sanantonio.com.py` | `4800901` | Albañilería · San Antonio y Sajonia | `Gs. 180.000` |
| **Población B** | `PRESTADOR` | Alberto Nicolás Franco | `alberto.pintura@sanantonio.com.py` | `4901001` | Pintura · San Antonio y Sajonia | `Gs. 150.000` |

*(Ver `backend/prisma/seed.ts` para la lista completa de los 10 residentes y 36 prestadores.)*

---

## Guion Sugerido para la Demostración de Defensa

1. **Búsqueda pública (sin sesión)**: Abrir `http://localhost:5173`, probar los accesos directos por categoría y mostrar en `/buscar` que **Barrio San Antonio** se selecciona por defecto, además de filtrar por **Sajonia** para demostrar la escalabilidad multi-barrio.
2. **Flujo del Residente (Población A)**: Iniciar sesión con `vecino@sanantonio.com.py` / `SanAntonio2026*`, ingresar al perfil de un técnico (`/prestadores/:id`), presionar **"Solicitar Servicio"** y enviar una nueva solicitud describiendo un problema doméstico. Verificar que aparece como `PENDIENTE` en `/mis-solicitudes`.
3. **Flujo del Prestador (Población B)**: Cerrar sesión e iniciar con `carlos.electricista@sanantonio.com.py` / `SanAntonio2026*`. Mostrar las métricas del dashboard (`/panel-prestador`), aceptar la solicitud (`ACEPTADO`), luego marcarla como completada (`COMPLETADO`) y mostrar la edición de tarifas en Guaraníes y cobertura territorial en `/panel-prestador/perfil`.
4. **Cierre de ciclo con Valoración Verificada**: Volver a ingresar como `vecino@sanantonio.com.py`, ir a `/mis-solicitudes`, presionar **"Calificar Servicio"** en la solicitud `COMPLETADO`, seleccionar estrellas (1–5) y comentario, y verificar en el perfil público del técnico cómo se actualiza automáticamente su `averageRating` y `totalReviews`.

---

## Scripts Útiles

| Carpeta | Comando | Descripción |
| :--- | :--- | :--- |
| `backend/` | `npm run dev` | Levanta el servidor Express con recarga automática (`tsx watch`) |
| `backend/` | `npm run build` | Compila TypeScript en modo estricto hacia `dist/` |
| `backend/` | `npx prisma validate` | Valida el esquema en `prisma/schema.prisma` |
| `backend/` | `npx prisma db seed` | Ejecuta `prisma/seed.ts` de forma idempotente |
| `frontend/` | `npm run dev` | Levanta el servidor de desarrollo Vite (`http://localhost:5173`) |
| `frontend/` | `npm run build` | Valida TypeScript (`tsc -b`) y genera el bundle de producción |
