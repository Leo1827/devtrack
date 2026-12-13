import { useMemo } from 'react';
import { Activity } from '@/types/devtrack';

export interface AlertItem {
  type: string;
  text: string;
  id: string;
}

export function useAlerts(activities: Activity[], todayISO: string): AlertItem[] {
  const alerts = useMemo(() => {
    const overdue = activities.filter(
      (a) => a.status !== 'Completada' && a.scheduledDate && a.scheduledDate < todayISO
    );
    const dueToday = activities.filter(
      (a) => a.status !== 'Completada' && a.scheduledDate === todayISO
    );
    return [
      ...dueToday.map((a) => ({
        type: 'today',
        text: `Hoy: ${a.title} (Sem ${a.week})`,
        id: a.id
      })),
      ...overdue.slice(0, 8).map((a) => ({
        type: 'overdue',
        text: `Atrasada (${a.scheduledDate}): ${a.title}`,
        id: a.id
      }))
    ];
  }, [activities, todayISO]);

  return alerts;
}
