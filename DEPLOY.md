# Guía de Despliegue en Producción (GitHub + Neon + Render + Vercel)

Esta guía te lleva paso a paso para publicar el proyecto en la nube usando planes gratuitos ideales para la demostración de tu defensa de tesis:

- **Base de datos PostgreSQL**: [Neon](https://neon.tech) *(gratuito y sin vencimiento de 30 días)*
- **Backend (API Express + Prisma)**: [Render](https://render.com) *(plan Free)*
- **Frontend (React + Vite)**: [Vercel](https://vercel.com) *(plan Hobby gratuito)*

---

## Paso 1: Subir el proyecto a GitHub

El repositorio local ya tiene Git inicializado, los archivos sensibles (`backend/.env`, `node_modules/`, `dist/`) ignorados en `.gitignore` y el commit inicial listo.

1. Ingresá a [github.com/new](https://github.com/new) y creá un repositorio nuevo (por ejemplo `servicios-san-antonio`, público o privado, **sin** marcar README ni `.gitignore`).
2. En tu terminal (en `c:\Users\Enrique\Desktop\tesis`), conectá tu repositorio y subí la rama `main`:

```powershell
git remote add origin https://github.com/TU_USUARIO/servicios-san-antonio.git
git push -u origin main
```

---

## Paso 2: Crear PostgreSQL en Neon y cargar datos iniciales

1. Creá una cuenta gratuita en [neon.tech](https://neon.tech) y creá un proyecto (ej.: `servicios-san-antonio`, región recomendada: `us-east-1` o `sa-east-1`).
2. En el panel del proyecto, copiá la cadena de conexión **Connection string** (con pooling o directa; termina en `?sslmode=require`).
3. Aplicá las migraciones de Prisma y cargá los datos semilla (Barrio San Antonio, Sajonia, 4 categorías, residente y 3 prestadores) una sola vez desde tu PC:

```powershell
cd backend
$env:DATABASE_URL = "PEGA_AQUI_TU_CONNECTION_STRING_DE_NEON"
npx prisma migrate deploy
npx prisma db seed
```

> **Tip:** Ejecutar el seed desde tu PC te permite poblar la base de datos de producción sin necesidad de tener acceso a Shell pago en Render.

---

## Paso 3: Desplegar el Backend en Render

1. Iniciá sesión en [render.com](https://render.com) con tu cuenta de GitHub.
2. Haz clic en **New +** -> **Web Service** y elegí tu repositorio `servicios-san-antonio`.
3. Configurá los campos exactos:
   - **Name**: `servicios-san-antonio-api`
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install --include=dev && npm run build`
   - **Start Command**: `npm run start:prod`
   - **Instance Type**: `Free`
4. En **Environment Variables**, agregá:
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = *(tu Connection String de Neon)*
   - `JWT_SECRET` = *(una clave aleatoria larga de al menos 32 caracteres)*
   - `JWT_EXPIRES_IN` = `7d`
   - `CORS_ORIGIN` = `*` *(en el Paso 5 lo restringiremos a tu URL exacta de Vercel)*
5. En **Advanced -> Health Check Path**, colocá `/api/v1/health`.
6. Haz clic en **Create Web Service**.
7. Cuando termine el despliegue, verificá abriendo en tu navegador:
   - `https://TU-BACKEND.onrender.com/api/v1/health` -> debe responder `{"status":"ok",...}`
   - `https://TU-BACKEND.onrender.com/api/v1/providers` -> debe listar los 3 prestadores del Barrio San Antonio.

*(Alternativa: también incluimos `render.yaml` en la raíz si preferís usar **New + -> Blueprint** en Render.)*

---

## Paso 4: Desplegar el Frontend en Vercel

1. Iniciá sesión en [vercel.com](https://vercel.com) con tu cuenta de GitHub.
2. Haz clic en **Add New...** -> **Project** e importá `servicios-san-antonio`.
3. Configurá:
   - **Root Directory**: haz clic en *Edit* y elegí `frontend`
   - **Framework Preset**: `Vite` *(se detecta automáticamente)*
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. En **Environment Variables**, agregá:
   - `VITE_API_URL` = `https://TU-BACKEND.onrender.com/api/v1` *(sin barra `/` al final)*
5. Haz clic en **Deploy**.
6. Al finalizar, Vercel te entregará tu URL pública (ej.: `https://servicios-san-antonio.vercel.app`).

> `frontend/vercel.json` ya está configurado con rewrites de SPA para que recargar rutas como `/buscar`, `/prestadores/:id` o `/panel-prestador` nunca devuelva error 404.

---

## Paso 5: Restringir CORS a tu dominio de Vercel

1. Volvé a tu servicio en **Render** -> **Environment**.
2. Actualizá `CORS_ORIGIN` de `*` a tu URL exacta de Vercel:
   ```text
   https://servicios-san-antonio.vercel.app
   ```
3. Guardá los cambios para que Render reinicie el servicio con el origen restringido.

---

## Checklist antes de la defensa de tesis

- **Cold start en Render Free**: Render duerme los servicios gratuitos tras 15 minutos sin tráfico (tarda ~30–50 s en despertar en la primera petición). Abrí `https://TU-APP.vercel.app/buscar` **2 minutos antes de empezar tu presentación** para que el backend ya esté despierto y responda instantáneamente.
- **Credenciales listas (`SanAntonio2026*`)**:
  - Residente (Población A): `vecino@sanantonio.com.py`
  - Electricista (Población B): `carlos.electricista@sanantonio.com.py`
  - Plomero (Población B): `ramon.plomero@sanantonio.com.py`
  - Cerrajero (Población B): `jorge.cerrajero@sanantonio.com.py`
