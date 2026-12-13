import { Activity, DevTrackState, StudySession } from '@/types/devtrack';
import { getTodayISO } from '@/lib/metrics';
import { insertSessionDB, upsertActivityDB } from '@/lib/devtrackService';

export interface SessionPayload {
  activityId: string;
  activityTitle?: string;
  category?: string;
  date: string;
  durationMinutes: number;
  learned: string;
}

export function useSessions(
  state: DevTrackState,
  persistLocal: (next: DevTrackState) => void
) {
  const addSessionRecord = async (payload: SessionPayload) => {
    const act = state.activities.find((a) => a.id === payload.activityId);
    const mins = Math.max(1, Number(payload.durationMinutes) || 30);
    const newSession: StudySession = {
      id: `ses-${Date.now()}`,
      activityId: act ? act.id : payload.activityId || '',
      activityTitle: payload.activityTitle || (act ? act.title : 'Estudio libre'),
      category: payload.category || (act ? act.category : 'Java Core'),
      date: payload.date || getTodayISO(),
      durationMinutes: mins,
      learned: payload.learned || '',
      createdAt: new Date().toISOString()
    };

    let updatedAct: Activity | null = null;
    const nextActivities = state.activities.map((a) => {
      if (!act || a.id !== act.id) return a;
      updatedAct = {
        ...a,
        actualHours: +((Number(a.actualHours) || 0) + mins / 60).toFixed(2),
        status: a.status === 'Pendiente' ? 'En progreso' : a.status
      };
      return updatedAct;
    });

    persistLocal({
      ...state,
      activities: nextActivities,
      sessions: [...state.sessions, newSession]
    });

    await insertSessionDB(newSession);
    if (updatedAct) await upsertActivityDB(updatedAct);
  };

  return { addSessionRecord };
}
