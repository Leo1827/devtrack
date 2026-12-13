export type ViewName =
  | 'dashboard'
  | 'roadmap'
  | 'calendar'
  | 'activities'
  | 'sessions'
  | 'projects'
  | 'evaluations'
  | 'statistics'
  | 'resources'
  | 'finances'
  | 'fitness'
  | 'settings';

export type ActivityStatus =
  | 'Pendiente'
  | 'En progreso'
  | 'Completada'
  | 'Requiere refuerzo'
  | 'Aplazada';

export interface Phase {
  id: number;
  name: string;
  short: string;
  weeks: [number, number];
}

export interface WeekSeed {
  week: number;
  phaseId: number;
  category: string;
  topic: string;
  items: string[];
}

export interface Activity {
  id: string;
  phaseId: number;
  phaseName: string;
  week: number;
  month: number;
  topic: string;
  title: string;
  theoryTopic: string;
  practiceActivity: string;
  description: string;
  category: string;
  estimatedHours: number;
  actualHours: number;
  status: ActivityStatus | string;
  priority: string;
  difficulty: string;
  scheduledDate: string;
  completedDate: string | null;
  notes: string;
  resourceUrl: string;
  customDate: boolean;
  sortOrder?: number;
}

export interface StudySession {
  id: string;
  activityId: string;
  activityTitle: string;
  category: string;
  date: string;
  durationMinutes: number;
  learned: string;
  createdAt?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  objectives: string;
  technologies: string[];
  tasks: string[];
  status: 'Pendiente' | 'En progreso' | 'Completado' | string;
  startDate: string;
  endDate: string;
  repoUrl: string;
  evidence: string;
  notes: string;
  sortOrder?: number;
}

export interface EvaluationItem {
  id: string;
  topic: string;
  score: number;
  date: string;
  notes: string;
}

export interface ResourceItem {
  id: string;
  title: string;
  category: string;
  url: string;
  notes: string;
}

export interface SettingsConfig {
  studentName: string;
  startDate: string;
  endDate: string;
  dailyTargetHours: number;
  studyDays: number[];
  theme: 'dark' | 'light';
  notificationsEnabled: boolean;
}

export interface TimerState {
  isRunning: boolean;
  startTimestamp: number | null;
  accumulatedMs: number;
  activityId: string;
}

export interface DevTrackState {
  settings: SettingsConfig;
  activities: Activity[];
  sessions: StudySession[];
  projects: ProjectItem[];
  evaluations: EvaluationItem[];
  resources: ResourceItem[];
  timer: TimerState;
}
