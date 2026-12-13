import { History } from 'lucide-react';
import type { computeMetrics } from '@/lib/metrics';

interface RecentActivityProps {
  metrics: ReturnType<typeof computeMetrics>;
}

export default function RecentActivity({ metrics }: RecentActivityProps) {
  return (
    <section className="card">
      <div className="card-header">
        <h2 className="card-title">
          <History size={17} /> Actividad reciente
        </h2>
      </div>
      <div className="grid-2">
        <div>
          <h3
            style={{
              fontSize: 13,
              color: 'var(--text-secondary)',
              marginBottom: 10
            }}
          >
            Últimas tareas completadas
          </h3>
          {metrics.recentCompleted.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {metrics.recentCompleted.map((a) => (
                <div
                  key={a.id}
                  className="activity-row"
                  style={{ padding: '8px 12px' }}
                >
                  <div className="activity-info">
                    <span className="activity-title">{a.title}</span>
                    <span className="activity-sub">
                      Semana {a.week} · Completada el {a.completedDate}
                    </span>
                  </div>
                  <span className="tag tag-completada">Completada</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              Aún no hay tareas marcadas como completadas.
            </div>
          )}
        </div>

        <div>
          <h3
            style={{
              fontSize: 13,
              color: 'var(--text-secondary)',
              marginBottom: 10
            }}
          >
            Últimas sesiones de estudio
          </h3>
          {metrics.recentSessions.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {metrics.recentSessions.map((s) => (
                <div
                  key={s.id}
                  className="activity-row"
                  style={{ padding: '8px 12px' }}
                >
                  <div className="activity-info">
                    <span className="activity-title">
                      {s.activityTitle || 'Estudio libre'}
                    </span>
                    <span className="activity-sub">
                      {s.date} · {((Number(s.durationMinutes) || 0) / 60).toFixed(2)}h
                      ({Number(s.durationMinutes) || 0} min)
                    </span>
                  </div>
                  <span className="tag">{s.category || 'General'}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              No hay sesiones de estudio registradas todavía.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
