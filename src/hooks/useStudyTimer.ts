import { useEffect, useState } from 'react';
import { DevTrackState } from '@/types/devtrack';
import { getTodayISO } from '@/lib/metrics';
import { upsertTimerDB } from '@/lib/devtrackService';
import type { SessionPayload } from './useSessions';
import type { ShowToast } from './useToasts';

export function useStudyTimer(
  state: DevTrackState,
  persistLocal: (next: DevTrackState) => void,
  addSessionRecord: (payload: SessionPayload) => Promise<void>,
  showToast: ShowToast
) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [timerNotes, setTimerNotes] = useState('');

  // Ticker del cronómetro
  useEffect(() => {
    const calcElapsed = () => {
      const t = state.timer;
      if (t.isRunning && t.startTimestamp) {
        return (t.accumulatedMs || 0) + (Date.now() - t.startTimestamp);
      }
      return t.accumulatedMs || 0;
    };

    setElapsedMs(calcElapsed());
    if (!state.timer.isRunning) return;

    const interval = setInterval(() => {
      setElapsedMs(calcElapsed());
    }, 1000);
    return () => clearInterval(interval);
  }, [state.timer]);

  const startTimer = async (activityId?: string) => {
    const nextTimer = {
      ...state.timer,
      activityId: activityId !== undefined ? activityId : state.timer.activityId,
      isRunning: true,
      startTimestamp: state.timer.isRunning ? state.timer.startTimestamp : Date.now()
    };
    persistLocal({ ...state, timer: nextTimer });
    await upsertTimerDB(nextTimer);
  };

  const pauseTimer = async () => {
    if (!state.timer.isRunning) return;
    const nextTimer = {
      ...state.timer,
      accumulatedMs: elapsedMs,
      isRunning: false,
      startTimestamp: null
    };
    persistLocal({ ...state, timer: nextTimer });
    await upsertTimerDB(nextTimer);
  };

  const resetTimer = async () => {
    const nextTimer = {
      ...state.timer,
      isRunning: false,
      startTimestamp: null,
      accumulatedMs: 0
    };
    persistLocal({ ...state, timer: nextTimer });
    await upsertTimerDB(nextTimer);
  };

  const selectTimerActivity = async (activityId: string) => {
    const nextTimer = { ...state.timer, activityId };
    persistLocal({ ...state, timer: nextTimer });
    await upsertTimerDB(nextTimer);
  };

  const finishAndSaveTimerSession = async () => {
    const minutes = Math.max(1, Math.round(elapsedMs / 60000));
    const act = state.activities.find((a) => a.id === state.timer.activityId);
    await addSessionRecord({
      activityId: act ? act.id : '',
      activityTitle: act ? act.title : 'Estudio libre',
      category: act ? act.category : 'Java Core',
      date: getTodayISO(),
      durationMinutes: minutes,
      learned: timerNotes.trim()
    });
    setTimerNotes('');
    await resetTimer();
    showToast(`Sesión guardada (${minutes} min)`, 'success');
  };

  return {
    elapsedMs, timerNotes, setTimerNotes,
    startTimer, pauseTimer, resetTimer, selectTimerActivity, finishAndSaveTimerSession
  };
}
