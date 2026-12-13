import { Award, CreditCard, BarChart3, BookOpen, Calendar, Dumbbell, CheckSquare, FolderGit2, LayoutDashboard, Map, Settings, Timer } from 'lucide-react';
import type { ReactNode } from 'react';
import { ViewName } from '@/types/devtrack';

export const VIEW_TITLES: Record<ViewName, string> = {
  dashboard: 'Dashboard',
  roadmap: 'Mi cronograma',
  calendar: 'Calendario',
  activities: 'Actividades',
  sessions: 'Sesiones de estudio',
  projects: 'Proyectos',
  evaluations: 'Evaluaciones',
  statistics: 'Estadísticas',
  resources: 'Recursos',
  finances: 'Billetera',
  fitness: 'Ejercicio',
  settings: 'Configuración'
};

export const navItems: { view: ViewName; label: string; icon: ReactNode; section?: string }[] = [
  { view: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
  { view: 'roadmap', label: 'Mi cronograma', icon: <Map size={16} />, section: 'Estudio' },
  { view: 'calendar', label: 'Calendario', icon: <Calendar size={16} /> },
  { view: 'activities', label: 'Actividades', icon: <CheckSquare size={16} /> },
  { view: 'sessions', label: 'Sesiones de estudio', icon: <Timer size={16} /> },
  { view: 'projects', label: 'Proyectos', icon: <FolderGit2 size={16} /> },
  { view: 'evaluations', label: 'Evaluaciones', icon: <Award size={16} /> },
  { view: 'statistics', label: 'Estadísticas', icon: <BarChart3 size={16} /> },
  { view: 'resources', label: 'Recursos', icon: <BookOpen size={16} /> },
  { view: 'finances', label: 'Billetera', icon: <CreditCard size={16} /> , section: 'Finanzas'},
  { view: 'fitness', label: 'Ejercicio', icon: <Dumbbell size={16} />, section: 'Salud' },
  { view: 'settings', label: 'Configuración', icon: <Settings size={16} /> }
];
