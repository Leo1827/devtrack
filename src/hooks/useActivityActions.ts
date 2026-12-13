import { Activity, DevTrackState } from '@/types/devtrack';
import { PHASES } from '@/lib/seedData';
import { getTodayISO } from '@/lib/metrics';
import { deleteActivityDB, upsertActivityDB } from '@/lib/devtrackService';
import type { ShowToast } from './useToasts';

export function useActivityActions(
  state: DevTrackState,
  persistLocal: (next: DevTrackState) => void,
  showToast: ShowToast,
  onActivityAdded: (week: number) => void
) {
  const toggleActivityComplete = async (activityId: string) => {
    const todayISO = getTodayISO();
    let changedAct: Activity | null = null;
    const nextActivities = state.activities.map((act) => {
      if (act.id !== activityId) return act;
      const isDone = act.status === 'Completada';
      changedAct = {
        ...act,
        status: isDone ? 'Pendiente' : 'Completada',
        completedDate: isDone ? null : todayISO
      };
      return changedAct;
    });
    persistLocal({ ...state, activities: nextActivities });
    if (changedAct) await upsertActivityDB(changedAct);
  };

  const handleAddActivity = async (payload: {
    title: string;
    week: number;
    scheduledDate: string;
    category: string;
    estimatedHours: number;
    difficulty: string;
    status: string;
    theoryTopic: string;
    practiceActivity: string;
  }) => {
    const week = Math.min(36, Math.max(1, Number(payload.week) || 1));
    const phaseObj =
      PHASES.find((p) => week >= p.weeks[0] && week <= p.weeks[1]) || PHASES[0];
    const newAct: Activity = {
      id: `act-${Date.now()}`,
      phaseId: phaseObj.id,
      phaseName: phaseObj.name,
      week,
      month: Math.min(9, Math.ceil(week / 4)),
      topic: `Módulo Semana ${week}`,
      title: payload.title.trim(),
      theoryTopic: payload.theoryTopic || payload.title.trim(),
      practiceActivity: payload.practiceActivity || '',
      description: payload.practiceActivity || '',
      category: payload.category || 'Java Core',
      estimatedHours: Number(payload.estimatedHours) || 2,
      actualHours: 0,
      status: payload.status || 'Pendiente',
      priority: 'Media',
      difficulty: payload.difficulty || 'Intermedia',
      scheduledDate: payload.scheduledDate || getTodayISO(),
      completedDate: payload.status === 'Completada' ? getTodayISO() : null,
      notes: '',
      resourceUrl: '',
      customDate: true,
      sortOrder: state.activities.length + 1
    };

    persistLocal({ ...state, activities: [...state.activities, newAct] });
    onActivityAdded(week);
    await upsertActivityDB(newAct);
    showToast('Actividad agregada correctamente', 'success');
  };

  const handleUpdateActivity = async (activityId: string, updates: Partial<Activity>) => {
    const todayISO = getTodayISO();
    let updated: Activity | null = null;
    const nextActivities = state.activities.map((act) => {
      if (act.id !== activityId) return act;
      const nextStatus = updates.status || act.status;
      updated = {
        ...act,
        ...updates,
        completedDate: nextStatus === 'Completada' ? act.completedDate || todayISO : null
      };
      return updated;
    });
    persistLocal({ ...state, activities: nextActivities });
    if (updated) await upsertActivityDB(updated);
    showToast('Actividad actualizada', 'success');
  };

  const handleDeleteActivity = async (activityId: string) => {
    const nextActivities = state.activities.filter((a) => a.id !== activityId);
    persistLocal({ ...state, activities: nextActivities });
    await deleteActivityDB(activityId);
    showToast('Actividad eliminada', 'warning');
  };

  return { toggleActivityComplete, handleAddActivity, handleUpdateActivity, handleDeleteActivity };
}
