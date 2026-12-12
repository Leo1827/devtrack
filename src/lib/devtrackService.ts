import {
  Activity,
  DevTrackState,
  EvaluationItem,
  ProjectItem,
  ResourceItem,
  SettingsConfig,
  StudySession,
  TimerState
} from '@/types/devtrack';
import {
  buildSeedActivities,
  buildSeedEvaluations,
  buildSeedProjects,
  buildSeedResources,
  getDefaultSettings
} from './seedData';
import { isSupabaseConfigured, supabase } from './supabase';

const LOCAL_FALLBACK_KEY = 'mileer_devtrack_supabase_fallback_v1';

// Mappers Snake Case (DB) <-> Camel Case (Frontend)
function mapActivityFromDB(row: Record<string, any>): Activity {
  return {
    id: row.id,
    phaseId: Number(row.phase_id),
    phaseName: row.phase_name,
    week: Number(row.week),
    month: Number(row.month || 1),
    topic: row.topic,
    title: row.title,
    theoryTopic: row.theory_topic || '',
    practiceActivity: row.practice_activity || '',
    description: row.description || '',
    category: row.category,
    estimatedHours: Number(row.estimated_hours || 2),
    actualHours: Number(row.actual_hours || 0),
    status: row.status || 'Pendiente',
    priority: row.priority || 'Media',
    difficulty: row.difficulty || 'Intermedia',
    scheduledDate: row.scheduled_date || '',
    completedDate: row.completed_date || null,
    notes: row.notes || '',
    resourceUrl: row.resource_url || '',
    customDate: Boolean(row.custom_date),
    sortOrder: Number(row.sort_order || 0)
  };
}

function mapActivityToDB(act: Activity) {
  return {
    id: act.id,
    phase_id: act.phaseId,
    phase_name: act.phaseName,
    week: act.week,
    month: act.month,
    topic: act.topic,
    title: act.title,
    theory_topic: act.theoryTopic,
    practice_activity: act.practiceActivity,
    description: act.description,
    category: act.category,
    estimated_hours: act.estimatedHours,
    actual_hours: act.actualHours,
    status: act.status,
    priority: act.priority,
    difficulty: act.difficulty,
    scheduled_date: act.scheduledDate,
    completed_date: act.completedDate,
    notes: act.notes,
    resource_url: act.resourceUrl,
    custom_date: act.customDate,
    sort_order: act.sortOrder ?? 0
  };
}

function mapProjectFromDB(row: Record<string, any>): ProjectItem {
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    objectives: row.objectives || '',
    technologies: Array.isArray(row.technologies) ? row.technologies : [],
    tasks: Array.isArray(row.tasks) ? row.tasks : [],
    status: row.status || 'Pendiente',
    startDate: row.start_date || '',
    endDate: row.end_date || '',
    repoUrl: row.repo_url || '',
    evidence: row.evidence || '',
    notes: row.notes || '',
    sortOrder: Number(row.sort_order || 0)
  };
}

function mapProjectToDB(p: ProjectItem) {
  return {
    id: p.id,
    title: p.title,
    description: p.description,
    objectives: p.objectives,
    technologies: p.technologies,
    tasks: p.tasks,
    status: p.status,
    start_date: p.startDate,
    end_date: p.endDate,
    repo_url: p.repoUrl,
    evidence: p.evidence,
    notes: p.notes,
    sort_order: p.sortOrder ?? 0
  };
}

export function createSeedState(): DevTrackState {
  const settings = getDefaultSettings();
  return {
    settings,
    activities: buildSeedActivities(settings),
    sessions: [],
    projects: buildSeedProjects(),
    evaluations: buildSeedEvaluations(),
    resources: buildSeedResources(),
    timer: {
      isRunning: false,
      startTimestamp: null,
      accumulatedMs: 0,
      activityId: ''
    }
  };
}

function loadLocalFallback(): DevTrackState {
  if (typeof window === 'undefined') return createSeedState();
  try {
    const raw = localStorage.getItem(LOCAL_FALLBACK_KEY);
    if (!raw) {
      const seed = createSeedState();
      localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw) as DevTrackState;
  } catch {
    return createSeedState();
  }
}

export function saveLocalFallback(state: DevTrackState) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Error guardando respaldo local:', e);
  }
}

export async function fetchDevTrackState(): Promise<{ state: DevTrackState; source: 'supabase' | 'local' }> {
  if (!isSupabaseConfigured || !supabase) {
    return { state: loadLocalFallback(), source: 'local' };
  }

  try {
    const [
      settingsRes,
      activitiesRes,
      sessionsRes,
      projectsRes,
      evaluationsRes,
      resourcesRes,
      timerRes
    ] = await Promise.all([
      supabase.from('devtrack_settings').select('*').eq('id', 'default').maybeSingle(),
      supabase.from('devtrack_activities').select('*').order('week', { ascending: true }).order('sort_order', { ascending: true }),
      supabase.from('devtrack_sessions').select('*').order('created_at', { ascending: true }),
      supabase.from('devtrack_projects').select('*').order('sort_order', { ascending: true }),
      supabase.from('devtrack_evaluations').select('*').order('created_at', { ascending: true }),
      supabase.from('devtrack_resources').select('*').order('created_at', { ascending: true }),
      supabase.from('devtrack_timer').select('*').eq('id', 'default').maybeSingle()
    ]);

    if (activitiesRes.error) throw activitiesRes.error;

    // Si la tabla de actividades está vacía, sembramos la base de datos automáticamente
    if (!activitiesRes.data || activitiesRes.data.length === 0) {
      const seed = createSeedState();
      await seedSupabaseDatabase(seed);
      return { state: seed, source: 'supabase' };
    }

    const defaultSet = getDefaultSettings();
    const settings: SettingsConfig = settingsRes.data
      ? {
          studentName: settingsRes.data.student_name ?? defaultSet.studentName,
          startDate: settingsRes.data.start_date ?? defaultSet.startDate,
          endDate: settingsRes.data.end_date ?? defaultSet.endDate,
          dailyTargetHours: Number(settingsRes.data.daily_target_hours ?? defaultSet.dailyTargetHours),
          studyDays: Array.isArray(settingsRes.data.study_days) ? settingsRes.data.study_days : defaultSet.studyDays,
          theme: settingsRes.data.theme === 'light' ? 'light' : 'dark',
          notificationsEnabled: Boolean(settingsRes.data.notifications_enabled ?? true)
        }
      : defaultSet;

    const activities = activitiesRes.data.map(mapActivityFromDB);
    const sessions: StudySession[] = (sessionsRes.data || []).map((s: any) => ({
      id: s.id,
      activityId: s.activity_id || '',
      activityTitle: s.activity_title,
      category: s.category || 'Java Core',
      date: s.date,
      durationMinutes: Number(s.duration_minutes || 0),
      learned: s.learned || '',
      createdAt: s.created_at
    }));

    const projects = (projectsRes.data || []).map(mapProjectFromDB);
    const evaluations: EvaluationItem[] = (evaluationsRes.data || []).map((e: any) => ({
      id: e.id,
      topic: e.topic,
      score: Number(e.score || 0),
      date: e.date,
      notes: e.notes || ''
    }));

    const resources: ResourceItem[] = (resourcesRes.data || []).map((r: any) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      url: r.url,
      notes: r.notes || ''
    }));

    const timer: TimerState = timerRes.data
      ? {
          isRunning: Boolean(timerRes.data.is_running),
          startTimestamp: timerRes.data.start_timestamp ? Number(timerRes.data.start_timestamp) : null,
          accumulatedMs: Number(timerRes.data.accumulated_ms || 0),
          activityId: timerRes.data.activity_id || ''
        }
      : { isRunning: false, startTimestamp: null, accumulatedMs: 0, activityId: '' };

    const fullState: DevTrackState = {
      settings,
      activities,
      sessions,
      projects: projects.length ? projects : buildSeedProjects(),
      evaluations,
      resources: resources.length ? resources : buildSeedResources(),
      timer
    };

    saveLocalFallback(fullState);
    return { state: fullState, source: 'supabase' };
  } catch (err) {
    console.error('Error conectando con Supabase, usando modo local:', err);
    return { state: loadLocalFallback(), source: 'local' };
  }
}

export async function seedSupabaseDatabase(seed: DevTrackState) {
  if (!isSupabaseConfigured || !supabase) return;
  await Promise.all([
    supabase.from('devtrack_settings').upsert({
      id: 'default',
      student_name: seed.settings.studentName,
      start_date: seed.settings.startDate,
      end_date: seed.settings.endDate,
      daily_target_hours: seed.settings.dailyTargetHours,
      study_days: seed.settings.studyDays,
      theme: seed.settings.theme,
      notifications_enabled: seed.settings.notificationsEnabled
    }),
    supabase.from('devtrack_activities').upsert(seed.activities.map(mapActivityToDB)),
    supabase.from('devtrack_projects').upsert(seed.projects.map(mapProjectToDB)),
    supabase.from('devtrack_resources').upsert(
      seed.resources.map((r) => ({
        id: r.id,
        title: r.title,
        category: r.category,
        url: r.url,
        notes: r.notes
      }))
    ),
    supabase.from('devtrack_timer').upsert({
      id: 'default',
      is_running: false,
      start_timestamp: null,
      accumulated_ms: 0,
      activity_id: ''
    })
  ]);
}

export async function resetDatabaseWithSeed(seed: DevTrackState) {
  saveLocalFallback(seed);
  if (!isSupabaseConfigured || !supabase) return;
  await Promise.all([
    supabase.from('devtrack_activities').delete().neq('id', ''),
    supabase.from('devtrack_sessions').delete().neq('id', ''),
    supabase.from('devtrack_projects').delete().neq('id', ''),
    supabase.from('devtrack_evaluations').delete().neq('id', ''),
    supabase.from('devtrack_resources').delete().neq('id', '')
  ]);
  await seedSupabaseDatabase(seed);
}

export async function upsertActivityDB(act: Activity) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('devtrack_activities').upsert(mapActivityToDB(act));
}

export async function upsertManyActivitiesDB(acts: Activity[]) {
  if (!isSupabaseConfigured || !supabase || acts.length === 0) return;
  await supabase.from('devtrack_activities').upsert(acts.map(mapActivityToDB));
}

export async function deleteActivityDB(id: string) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('devtrack_activities').delete().eq('id', id);
}

export async function insertSessionDB(session: StudySession) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('devtrack_sessions').insert({
    id: session.id,
    activity_id: session.activityId,
    activity_title: session.activityTitle,
    category: session.category,
    date: session.date,
    duration_minutes: session.durationMinutes,
    learned: session.learned,
    created_at: session.createdAt || new Date().toISOString()
  });
}

export async function updateProjectStatusDB(id: string, status: string) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('devtrack_projects').update({ status }).eq('id', id);
}

export async function insertEvaluationDB(ev: EvaluationItem) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('devtrack_evaluations').insert({
    id: ev.id,
    topic: ev.topic,
    score: ev.score,
    date: ev.date,
    notes: ev.notes
  });
}

export async function insertResourceDB(res: ResourceItem) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('devtrack_resources').insert({
    id: res.id,
    title: res.title,
    category: res.category,
    url: res.url,
    notes: res.notes
  });
}

export async function upsertSettingsDB(settings: SettingsConfig) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('devtrack_settings').upsert({
    id: 'default',
    student_name: settings.studentName,
    start_date: settings.startDate,
    end_date: settings.endDate,
    daily_target_hours: settings.dailyTargetHours,
    study_days: settings.studyDays,
    theme: settings.theme,
    notifications_enabled: settings.notificationsEnabled,
    updated_at: new Date().toISOString()
  });
}

export async function upsertTimerDB(timer: TimerState) {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('devtrack_timer').upsert({
    id: 'default',
    is_running: timer.isRunning,
    start_timestamp: timer.startTimestamp,
    accumulated_ms: timer.accumulatedMs,
    activity_id: timer.activityId
  });
}
