import { DevTrackState } from '@/types/devtrack';
import { PHASES } from './seedData';

export function parseLocalDate(isoStr?: string | null): Date | null {
  if (!isoStr || typeof isoStr !== 'string') return null;
  const parts = isoStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [y, m, d] = parts;
  return new Date(y, m - 1, d);
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDurationHMS(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
}

export function computeMetrics(state: DevTrackState) {
  const activities = Array.isArray(state.activities) ? state.activities : [];
  const sessions = Array.isArray(state.sessions) ? state.sessions : [];
  const settings = state.settings;

  const studyDays =
    Array.isArray(settings.studyDays) && settings.studyDays.length > 0
      ? settings.studyDays
      : [1, 2, 3, 4, 5, 6];
  const startDateStr = settings.startDate || '2026-12-12';
  const endDateStr = settings.endDate || '2027-08-20';
  const dailyTargetHours = Number(settings.dailyTargetHours) || 2.5;

  const totalActivities = activities.length;
  const completedActivities = activities.filter((a) => a.status === 'Completada').length;
  const pendingActivities = totalActivities - completedActivities;
  const progressPct = totalActivities > 0 ? Math.round((completedActivities / totalActivities) * 100) : 0;

  let completedWeeks = 0;
  for (let w = 1; w <= 36; w++) {
    const weekActs = activities.filter((a) => Number(a.week) === w);
    if (weekActs.length > 0 && weekActs.every((a) => a.status === 'Completada')) {
      completedWeeks++;
    }
  }

  const today = parseLocalDate(getTodayISO()) || new Date();
  const start = parseLocalDate(startDateStr) || new Date(today);
  const end = parseLocalDate(endDateStr) || new Date(today);
  const msPerDay = 86400000;

  const elapsedDays =
  today < start
    ? 0
    : Math.floor((today.getTime() - start.getTime()) / msPerDay);

const remainingDays =
  today > end
    ? 0
    : Math.max(
        0,
        Math.ceil((end.getTime() - today.getTime()) / msPerDay)
      );
  const currentMonth =
    today < start ? 1 : Math.min(9, Math.max(1, Math.ceil((elapsedDays + 1) / 30)));

  const totalMinutes = sessions.reduce((acc, s) => acc + (Number(s.durationMinutes) || 0), 0);
  const accumulatedHours = +(totalMinutes / 60).toFixed(1);

  let studyDaysCount = 0;
  const cursor = new Date(start);
  while (cursor <= end) {
    if (studyDays.includes(cursor.getDay())) studyDaysCount++;
    cursor.setDate(cursor.getDate() + 1);
  }
  const targetHours = Math.round(studyDaysCount * dailyTargetHours);

  const sessionDates = new Set(sessions.map((s) => s.date).filter(Boolean));
  let streak = 0;
  const checkDate = new Date(today);
  if (!sessionDates.has(getTodayISO())) {
    checkDate.setDate(checkDate.getDate() - 1);
  }
  let guard = 0;
  while (guard < 400) {
    const iso = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(
      checkDate.getDate()
    ).padStart(2, '0')}`;
    if (sessionDates.has(iso)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else if (!studyDays.includes(checkDate.getDay())) {
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
    guard++;
  }

  const sortedPending = [...activities]
    .filter((a) => a.status !== 'Completada')
    .sort(
      (a, b) =>
        String(a.scheduledDate || '').localeCompare(String(b.scheduledDate || '')) ||
        Number(a.week) - Number(b.week)
    );

  const nextActivity = sortedPending[0] || null;
  const upcomingActivities = sortedPending.slice(0, 6);

  const recentCompleted = [...activities]
    .filter((a) => a.status === 'Completada' && a.completedDate)
    .sort((a, b) => String(b.completedDate || '').localeCompare(String(a.completedDate || '')))
    .slice(0, 4);

  const recentSessions = [...sessions]
    .sort((a, b) => String(b.createdAt || b.date || '').localeCompare(String(a.createdAt || a.date || '')))
    .slice(0, 4);

  return {
    totalActivities,
    completedActivities,
    pendingActivities,
    progressPct,
    completedWeeks,
    elapsedDays,
    remainingDays,
    currentMonth,
    accumulatedHours,
    targetHours,
    streak,
    nextActivity,
    upcomingActivities,
    recentCompleted,
    recentSessions,
    studyDays,
    startDate: startDateStr,
    endDate: endDateStr,
    dailyTargetHours
  };
}

export function buildChartAggregates(state: DevTrackState) {
  const { activities, sessions, settings } = state;
  const weekHours = Array(36).fill(0);
  const monthActual = Array(9).fill(0);
  const monthPlanned = Array(9).fill(0);
  const techHours: Record<string, number> = {};

  const actMap: Record<string, (typeof activities)[number]> = {};
  activities.forEach((a) => {
    actMap[a.id] = a;
    const mIdx = Math.min(8, Math.max(0, (a.month || Math.ceil(a.week / 4)) - 1));
    monthPlanned[mIdx] += Number(a.estimatedHours) || 0;
  });

  sessions.forEach((s) => {
    const hrs = (Number(s.durationMinutes) || 0) / 60;
    const linked = actMap[s.activityId];
    const wIdx = linked ? Math.min(35, Math.max(0, linked.week - 1)) : 0;
    const mIdx = linked ? Math.min(8, Math.max(0, (linked.month || 1) - 1)) : 0;
    weekHours[wIdx] = +(weekHours[wIdx] + hrs).toFixed(2);
    monthActual[mIdx] = +(monthActual[mIdx] + hrs).toFixed(2);

    const cat = s.category || (linked ? linked.category : 'General');
    techHours[cat] = +((techHours[cat] || 0) + hrs).toFixed(2);
  });

  const phaseProgress = PHASES.map((p) => {
    const pActs = activities.filter((a) => a.phaseId === p.id);
    const done = pActs.filter((a) => a.status === 'Completada').length;
    return pActs.length ? Math.round((done / pActs.length) * 100) : 0;
  });

  const completedCount = activities.filter((a) => a.status === 'Completada').length;
  const pendingCount = activities.length - completedCount;

  const dailyMap: Record<string, number> = {};
  sessions.forEach((s) => {
    dailyMap[s.date] = +((dailyMap[s.date] || 0) + s.durationMinutes / 60).toFixed(2);
  });
  const sortedDates = Object.keys(dailyMap).sort().slice(-14);

  return {
    weekHours,
    monthActual,
    monthPlanned: monthPlanned.map((v) => +v.toFixed(1)),
    techHours,
    phaseProgress,
    completedCount,
    pendingCount,
    sortedDates,
    dailyValues: sortedDates.map((d) => dailyMap[d]),
    dailyTarget: Number(settings.dailyTargetHours) || 2.5
  };
}
