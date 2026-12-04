# Acorpo — PWA de Seguimiento Metabólico, Nutricional y Gasto Deportivo

Aplicación web progresiva (PWA) construida con **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Shadcn/UI** y **Supabase (PostgreSQL + RLS)**.

## Características principales
- **Perfil Biométrico & TMB:** Cálculo automático con **Katch-McArdle** (cuando hay % de grasa corporal) o **Mifflin-St Jeor**, IMC clínico OMS y objetivo calórico diario.
- **Nutrición en 5 Momentos:** Desayuno, Colación, Almuerzo, Merienda y Cena con peso exacto en gramos, porción, calorías, macronutrientes y comidas favoritas.
- **Gasto Energético Semanal y Deportes Específicos:** Planificador Lunes a Domingo + fórmulas de potencia mecánica (fórmula oficial **Concept2** para Remo por Watts o Split 500m, SPM + RPE, Ciclismo por Watts/Velocidad, Running ACSM, METs) y desglose **TDEE = TMB + TEF + NEAT + Ejercicio**.
- **Equivalencia Calorías → Gramos:** Conversión directa bajo la regla termodinámica estándar (`7.700 kcal = 1 kg`, `7,7 kcal = 1 g`) con acumulado semanal y proyección mensual.

## Inicio rápido local

```bash
cp .env.example .env.local
npm install
npm run dev
```

O con Docker (hot-reload incluido):
```bash
docker compose up --build
```

## Separación de Ambientes (Desarrollo vs. Producción)
- **Desarrollo local (`.env.local`):** usa `NEXT_PUBLIC_APP_ENV=development` y mantiene vacías las credenciales de producción para trabajar 100% aislado en local (o conectarse a un proyecto separado `acorpo-dev` en Supabase). Nada de lo que pruebes en `localhost:3000` afecta a producción.
- **Producción (Vercel):** las credenciales `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` del proyecto productivo se cargan **exclusivamente** en Vercel (*Environment Variables → Production*).

## Base de datos (Supabase)
1. Creá un proyecto en [Supabase](https://supabase.com).
2. Abrí **SQL Editor** y ejecutá el contenido completo de [`supabase/schema.sql`](./supabase/schema.sql).
3. Copiá `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` en `.env.local`.

## Despliegue automático en Vercel
1. Subí el repositorio a GitHub (`git push origin main`).
2. En [Vercel](https://vercel.com), importá el repositorio de GitHub.
3. Cargá las variables de entorno `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Cada `git push` a `main` ejecutará el workflow `.github/workflows/ci.yml` y desplegará automáticamente en producción.
