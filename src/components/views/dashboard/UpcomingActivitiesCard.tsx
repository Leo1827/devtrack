import { CalendarClock } from 'lucide-react';
import type { computeMetrics } from '@/lib/metrics';

interface UpcomingActivitiesCardProps {
  metrics: ReturnType<typeof computeMetrics>;
  todayISO: string;
  onViewRoadmap: () => void;
  onOpenActivity: (activityId: string) => void;
}

export default function UpcomingActivitiesCard({ metrics, todayISO, onViewRoadmap, onOpenActivity }: UpcomingActivitiesCardProps) {
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">
          <CalendarClock size={17} /> Próximas actividades
        </h2>
        <button
          className="btn btn-xs btn-secondary"
          onClick={onViewRoadmap}
        >
          Ver cronograma
        </button>
      </div>
      {metrics.upcomingActivities.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {metrics.upcomingActivities.map((act) => {
            const sched = act.scheduledDate || '';
            const isLate = Boolean(sched && sched < todayISO);
            const statusLabel = act.status || 'Pendiente';
            return (
              <div
                key={act.id}
                className="activity-row"
                style={{ padding: '9px 12px' }}
              >
                <div className="activity-info">
                  <span
                    className="activity-title"
                    onClick={() => onOpenActivity(act.id)}
                  >
                    {act.title}
                  </span>
                  <div className="activity-sub">
                    <span>Sem {act.week}</span>
                    <span>·</span>
                    <span style={{ color: isLate ? 'var(--danger)' : 'inherit' }}>
                      {sched || 'Sin fecha'}
                      {isLate ? ' (Atrasada)' : ''}
                    </span>
                    <span>·</span>
                    <span>{act.difficulty}</span>
                  </div>
                </div>
                <span
                  className={`tag tag-${statusLabel
                    .toLowerCase()
                    .replace(/\s+/g, '-')}`}
                >
                  {statusLabel}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">Sin actividades pendientes.</div>
      )}
    </div>
  );
}
