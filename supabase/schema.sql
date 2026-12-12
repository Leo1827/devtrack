-- ============================================================================
-- MILEER DEVTRACK - ESQUEMA DE BASE DE DATOS PARA SUPABASE (POSTGRESQL)
-- ============================================================================

-- 1. Configuración del plan de estudio
CREATE TABLE IF NOT EXISTS public.devtrack_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  student_name TEXT NOT NULL DEFAULT 'Mileer León',
  start_date TEXT NOT NULL DEFAULT '2026-12-12',
  end_date TEXT NOT NULL DEFAULT '2027-08-20',
  daily_target_hours NUMERIC(4,2) NOT NULL DEFAULT 2.5,
  study_days INTEGER[] NOT NULL DEFAULT '{1,2,3,4,5,6}',
  theme TEXT NOT NULL DEFAULT 'dark',
  notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Actividades del roadmap (36 semanas)
CREATE TABLE IF NOT EXISTS public.devtrack_activities (
  id TEXT PRIMARY KEY,
  phase_id INTEGER NOT NULL,
  phase_name TEXT NOT NULL,
  week INTEGER NOT NULL,
  month INTEGER NOT NULL DEFAULT 1,
  topic TEXT NOT NULL,
  title TEXT NOT NULL,
  theory_topic TEXT,
  practice_activity TEXT,
  description TEXT,
  category TEXT NOT NULL,
  estimated_hours NUMERIC(5,2) NOT NULL DEFAULT 2,
  actual_hours NUMERIC(6,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Pendiente',
  priority TEXT NOT NULL DEFAULT 'Media',
  difficulty TEXT NOT NULL DEFAULT 'Intermedia',
  scheduled_date TEXT,
  completed_date TEXT,
  notes TEXT DEFAULT '',
  resource_url TEXT DEFAULT '',
  custom_date BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Sesiones de estudio (Cronómetro y manuales)
CREATE TABLE IF NOT EXISTS public.devtrack_sessions (
  id TEXT PRIMARY KEY,
  activity_id TEXT,
  activity_title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Java Core',
  date TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  learned TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Proyectos prácticos del roadmap
CREATE TABLE IF NOT EXISTS public.devtrack_projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  objectives TEXT,
  technologies TEXT[] NOT NULL DEFAULT '{}',
  tasks TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'Pendiente',
  start_date TEXT,
  end_date TEXT,
  repo_url TEXT DEFAULT '',
  evidence TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 5. Evaluaciones y autoevaluaciones
CREATE TABLE IF NOT EXISTS public.devtrack_evaluations (
  id TEXT PRIMARY KEY,
  topic TEXT NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  date TEXT NOT NULL,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Biblioteca de recursos
CREATE TABLE IF NOT EXISTS public.devtrack_resources (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'General',
  url TEXT NOT NULL,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Estado persistente del cronómetro
CREATE TABLE IF NOT EXISTS public.devtrack_timer (
  id TEXT PRIMARY KEY DEFAULT 'default',
  is_running BOOLEAN NOT NULL DEFAULT FALSE,
  start_timestamp BIGINT,
  accumulated_ms BIGINT NOT NULL DEFAULT 0,
  activity_id TEXT DEFAULT ''
);

-- Índices para consultas rápidas
CREATE INDEX IF NOT EXISTS idx_activities_week ON public.devtrack_activities(week);
CREATE INDEX IF NOT EXISTS idx_activities_phase ON public.devtrack_activities(phase_id);
CREATE INDEX IF NOT EXISTS idx_activities_scheduled ON public.devtrack_activities(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_sessions_date ON public.devtrack_sessions(date);

-- ============================================================================
-- POLÍTICAS DE SEGURIDAD (RLS) - ACCESO ABIERTO PARA APP PERSONAL
-- Si deseas restringirlo con Supabase Auth más adelante, ajusta estas políticas.
-- ============================================================================
ALTER TABLE public.devtrack_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devtrack_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devtrack_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devtrack_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devtrack_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devtrack_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devtrack_timer ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow all settings" ON public.devtrack_settings;
CREATE POLICY "Allow all settings" ON public.devtrack_settings FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all activities" ON public.devtrack_activities;
CREATE POLICY "Allow all activities" ON public.devtrack_activities FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all sessions" ON public.devtrack_sessions;
CREATE POLICY "Allow all sessions" ON public.devtrack_sessions FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all projects" ON public.devtrack_projects;
CREATE POLICY "Allow all projects" ON public.devtrack_projects FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all evaluations" ON public.devtrack_evaluations;
CREATE POLICY "Allow all evaluations" ON public.devtrack_evaluations FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all resources" ON public.devtrack_resources;
CREATE POLICY "Allow all resources" ON public.devtrack_resources FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all timer" ON public.devtrack_timer;
CREATE POLICY "Allow all timer" ON public.devtrack_timer FOR ALL USING (true) WITH CHECK (true);
