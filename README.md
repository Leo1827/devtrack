# Mileer DevTrack — Java Backend Developer Roadmap (Next.js + Supabase)

Aplicación web completa en **Next.js 14 (App Router)**, **TypeScript**, **Chart.js**, **Lucide Icons** y **Supabase**, replicando fielmente el diseño y todas las funcionalidades de **Mileer DevTrack** (tema oscuro/claro estilo Linear/Vercel, 36 semanas, 8 fases, 9 proyectos, cronómetro en vivo, calendario mensual/semanal/diario, estadísticas avanzadas y respaldo JSON).

## 1. Requisitos previos
- Node.js 18.17 o superior
- Una cuenta gratuita en [Supabase](https://supabase.com/)

## 2. Configuración de Supabase
1. Crea un proyecto nuevo en Supabase.
2. Ve al **SQL Editor** en el panel de Supabase, abre el archivo `supabase/schema.sql` de este proyecto, copia todo su contenido y ejecútalo. Esto creará todas las tablas (`devtrack_settings`, `devtrack_activities`, `devtrack_sessions`, `devtrack_projects`, `devtrack_evaluations`, `devtrack_resources`, `devtrack_timer`) con políticas RLS listas para usar.
3. Ve a **Project Settings -> API** y copia tu **Project URL** y **anon public key**.
4. Duplica `.env.example` como `.env.local` y pega tus credenciales:
   ```bash
   cp .env.example .env.local
   ```

## 3. Instalación y ejecución local
```bash
npm install
npm run dev
```
Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

> **Nota:** La aplicación incluye un **Seed Automático**: la primera vez que inicies la app con Supabase conectado, si la base de datos está vacía, cargará automáticamente las 36 semanas, las actividades iniciales, los 9 proyectos y los recursos oficiales directamente en Supabase. Si aún no configuras `.env.local`, funcionará en modo local de respaldo hasta que conectes Supabase.
