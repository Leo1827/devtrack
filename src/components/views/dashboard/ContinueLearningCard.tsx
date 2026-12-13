import { Check, PlayCircle, Timer } from 'lucide-react';
import type { computeMetrics } from '@/lib/metrics';

interface ContinueLearningCardProps {
  metrics: ReturnType<typeof computeMetrics>;
  onStartSession: (activityId: string) => void;
  onToggleComplete: (activityId: string) => void;
  onOpenActivity: (activityId: string) => void;
}

export default function ContinueLearningCard({ metrics, onStartSession, onToggleComplete, onOpenActivity }: ContinueLearningCardProps) {
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">
          <PlayCircle size={17} /> Continuar aprendiendo
        </h2>
        <span className="tag tag-en-progreso">Siguiente paso</span>
      </div>
      {metrics.nextActivity ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <div
              style={{
                fontSize: 12,
                color: 'var(--text-muted)',
                marginBottom: 4
              }}
            >
              Semana {metrics.nextActivity.week} · {metrics.nextActivity.phaseName}
            </div>
            <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 6 }}>
              {metrics.nextActivity.title}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {metrics.nextActivity.description}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="tag">{metrics.nextActivity.category}</span>
            <span className="tag">
              Fecha: {metrics.nextActivity.scheduledDate || 'Por programar'}
            </span>
            <span className="tag">Est: {metrics.nextActivity.estimatedHours}h</span>
            <span className="tag">
              Dificultad: {metrics.nextActivity.difficulty}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
            <button
              className="btn btn-primary"
              onClick={() => {
                onStartSession(metrics.nextActivity!.id);
              }}
            >
              <Timer size={15} /> Iniciar sesión de estudio
            </button>
            <button
              className="btn btn-success"
              onClick={() => onToggleComplete(metrics.nextActivity!.id)}
            >
              <Check size={15} /> Marcar completada
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => onOpenActivity(metrics.nextActivity!.id)}
            >
              Detalles
            </button>
          </div>
        </div>
      ) : (
        <div className="empty-state">
          Has completado todas las actividades del roadmap.
        </div>
      )}
    </div>
  );
}
