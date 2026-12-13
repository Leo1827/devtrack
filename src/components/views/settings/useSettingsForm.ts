import { FormEvent, useState } from 'react';
import { DevTrackState } from '@/types/devtrack';
import { scheduleActivities } from '@/lib/seedData';
import {
  createSeedState,
  resetDatabaseWithSeed,
  upsertManyActivitiesDB,
  upsertSettingsDB
} from '@/lib/devtrackService';
import type { ShowToast } from '@/hooks/useToasts';

export function useSettingsForm(showToast: ShowToast) {
  const [setStudentName, setSetStudentName] = useState('Mileer León');
  const [setDailyHours, setSetDailyHours] = useState(2.5);
  const [setStartDate, setSetStartDate] = useState('2026-12-12');
  const [setEndDate, setSetEndDate] = useState('2027-08-20');
  const [setStudyDays, setSetStudyDays] = useState<number[]>([1, 2, 3, 4, 5, 6]);

  const syncForm = (settings: DevTrackState['settings']) => {
    setSetStudentName(settings.studentName);
    setSetDailyHours(settings.dailyTargetHours);
    setSetStartDate(settings.startDate);
    setSetEndDate(settings.endDate);
    setSetStudyDays(settings.studyDays);
  };

  const saveSettings = async (
    e: FormEvent,
    state: DevTrackState,
    persistLocal: (next: DevTrackState) => void
  ) => {
    e.preventDefault();
    const nextSettings = {
      ...state.settings,
      studentName: setStudentName || 'Mileer León',
      dailyTargetHours: Number(setDailyHours) || 2.5,
      startDate: setStartDate || state.settings.startDate,
      endDate: setEndDate || state.settings.endDate,
      studyDays: setStudyDays.length > 0 ? setStudyDays : state.settings.studyDays
    };
    const rescheduled = scheduleActivities(state.activities, nextSettings);
    persistLocal({
      ...state,
      settings: nextSettings,
      activities: rescheduled
    });
    await upsertSettingsDB(nextSettings);
    await upsertManyActivitiesDB(rescheduled);
    showToast('Configuración guardada y fechas recalculadas', 'success');
  };

  const resetPlan = async (setState: (next: DevTrackState) => void, onReset: () => void) => {
    const seed = createSeedState();
    setState(seed);
    syncForm(seed.settings);
    await resetDatabaseWithSeed(seed);
    showToast(
      'Cronograma restablecido con fechas actualizadas',
      'success'
    );
    onReset();
  };

  return {
    setStudentName, setSetStudentName,
    setDailyHours, setSetDailyHours,
    setStartDate, setSetStartDate,
    setEndDate, setSetEndDate,
    setStudyDays, setSetStudyDays,
    syncForm, saveSettings, resetPlan
  };
}
