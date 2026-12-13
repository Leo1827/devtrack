-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.devtrack_settings (
  id text NOT NULL DEFAULT 'default'::text,
  student_name text NOT NULL DEFAULT 'Mileer León'::text,
  start_date text NOT NULL DEFAULT '2026-12-12'::text,
  end_date text NOT NULL DEFAULT '2027-08-20'::text,
  daily_target_hours numeric NOT NULL DEFAULT 2.5,
  study_days ARRAY NOT NULL DEFAULT '{1,2,3,4,5,6}'::integer[],
  theme text NOT NULL DEFAULT 'dark'::text,
  notifications_enabled boolean NOT NULL DEFAULT true,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT devtrack_settings_pkey PRIMARY KEY (id)
);
CREATE TABLE public.devtrack_activities (
  id text NOT NULL,
  phase_id integer NOT NULL,
  phase_name text NOT NULL,
  week integer NOT NULL,
  month integer NOT NULL DEFAULT 1,
  topic text NOT NULL,
  title text NOT NULL,
  theory_topic text,
  practice_activity text,
  description text,
  category text NOT NULL,
  estimated_hours numeric NOT NULL DEFAULT 2,
  actual_hours numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'Pendiente'::text,
  priority text NOT NULL DEFAULT 'Media'::text,
  difficulty text NOT NULL DEFAULT 'Intermedia'::text,
  scheduled_date text,
  completed_date text,
  notes text DEFAULT ''::text,
  resource_url text DEFAULT ''::text,
  custom_date boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT devtrack_activities_pkey PRIMARY KEY (id)
);
CREATE TABLE public.devtrack_sessions (
  id text NOT NULL,
  activity_id text,
  activity_title text NOT NULL,
  category text NOT NULL DEFAULT 'Java Core'::text,
  date text NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 30,
  learned text DEFAULT ''::text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT devtrack_sessions_pkey PRIMARY KEY (id)
);
CREATE TABLE public.devtrack_projects (
  id text NOT NULL,
  title text NOT NULL,
  description text,
  objectives text,
  technologies ARRAY NOT NULL DEFAULT '{}'::text[],
  tasks ARRAY NOT NULL DEFAULT '{}'::text[],
  status text NOT NULL DEFAULT 'Pendiente'::text,
  start_date text,
  end_date text,
  repo_url text DEFAULT ''::text,
  evidence text DEFAULT ''::text,
  notes text DEFAULT ''::text,
  sort_order integer NOT NULL DEFAULT 0,
  CONSTRAINT devtrack_projects_pkey PRIMARY KEY (id)
);
CREATE TABLE public.devtrack_evaluations (
  id text NOT NULL,
  topic text NOT NULL,
  score integer NOT NULL DEFAULT 0,
  date text NOT NULL,
  notes text DEFAULT ''::text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT devtrack_evaluations_pkey PRIMARY KEY (id)
);
CREATE TABLE public.devtrack_resources (
  id text NOT NULL,
  title text NOT NULL,
  category text NOT NULL DEFAULT 'General'::text,
  url text NOT NULL,
  notes text DEFAULT ''::text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT devtrack_resources_pkey PRIMARY KEY (id)
);
CREATE TABLE public.devtrack_timer (
  id text NOT NULL DEFAULT 'default'::text,
  is_running boolean NOT NULL DEFAULT false,
  start_timestamp bigint,
  accumulated_ms bigint NOT NULL DEFAULT 0,
  activity_id text DEFAULT ''::text,
  CONSTRAINT devtrack_timer_pkey PRIMARY KEY (id)
);
CREATE TABLE public.movements (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  type text NOT NULL CHECK (type = ANY (ARRAY['ingreso'::text, 'egreso'::text])),
  amount numeric NOT NULL CHECK (amount > 0::numeric),
  category text NOT NULL,
  note text NOT NULL DEFAULT ''::text,
  date date NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT movements_pkey PRIMARY KEY (id),
  CONSTRAINT movements_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.debts (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL,
  creditor text NOT NULL,
  total numeric NOT NULL CHECK (total > 0::numeric),
  installment numeric NOT NULL CHECK (installment > 0::numeric),
  due_date date NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  installments integer NOT NULL CHECK (installments >= 1 AND installments <= 600),
  paid_before integer NOT NULL DEFAULT 0,
  CONSTRAINT debts_pkey PRIMARY KEY (id),
  CONSTRAINT debts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.debt_payments (
  id uuid NOT NULL,
  user_id uuid NOT NULL,
  debt_id uuid NOT NULL,
  n integer,
  CONSTRAINT debt_payments_pkey PRIMARY KEY (id),
  CONSTRAINT debt_payments_id_fkey FOREIGN KEY (id) REFERENCES public.movements(id),
  CONSTRAINT debt_payments_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id),
  CONSTRAINT debt_payments_debt_id_fkey FOREIGN KEY (debt_id) REFERENCES public.debts(id)
);
CREATE TABLE public.fit_routines (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL,
  days ARRAY NOT NULL DEFAULT '{}'::integer[],
  exercises jsonb NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT fit_routines_pkey PRIMARY KEY (id),
  CONSTRAINT fit_routines_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.fit_workouts (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  routine_id uuid,
  routine_name text NOT NULL,
  date date NOT NULL,
  done ARRAY NOT NULL DEFAULT '{}'::text[],
  completed boolean NOT NULL DEFAULT false,
  CONSTRAINT fit_workouts_pkey PRIMARY KEY (id),
  CONSTRAINT fit_workouts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id),
  CONSTRAINT fit_workouts_routine_id_fkey FOREIGN KEY (routine_id) REFERENCES public.fit_routines(id)
);
CREATE TABLE public.fit_water (
  user_id uuid NOT NULL DEFAULT auth.uid(),
  date date NOT NULL,
  glasses integer NOT NULL DEFAULT 0 CHECK (glasses >= 0 AND glasses <= 30),
  CONSTRAINT fit_water_pkey PRIMARY KEY (user_id, date),
  CONSTRAINT fit_water_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.note_tasks (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  series_id uuid NOT NULL DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (length(TRIM(BOTH FROM title)) > 0),
  date date NOT NULL,
  time time without time zone,
  category text NOT NULL DEFAULT ''::text,
  priority integer NOT NULL DEFAULT 1 CHECK (priority >= 0 AND priority <= 2),
  repeat text NOT NULL DEFAULT 'none'::text CHECK (repeat = ANY (ARRAY['none'::text, 'daily'::text, 'weekly'::text])),
  done boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT note_tasks_pkey PRIMARY KEY (id),
  CONSTRAINT note_tasks_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.note_notes (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  title text NOT NULL,
  body text NOT NULL DEFAULT ''::text,
  color text NOT NULL,
  pinned boolean NOT NULL DEFAULT false,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT note_notes_pkey PRIMARY KEY (id),
  CONSTRAINT note_notes_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);