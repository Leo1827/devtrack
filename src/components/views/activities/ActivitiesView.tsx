import { CheckSquare, Plus } from 'lucide-react';
import { Activity } from '@/types/devtrack';
import { PHASES } from '@/lib/seedData';
import type { useActivityFilters } from './useActivityFilters';

interface ActivitiesViewProps {
  activities: Activity[];
  filters: ReturnType<typeof useActivityFilters>;
  onToggleComplete: (activityId: string) => void;
  onOpenActivity: (activityId: string) => void;
  onNewActivity: () => void;
}

export default function ActivitiesView({ activities, filters, onToggleComplete, onOpenActivity, onNewActivity }: ActivitiesViewProps) {
  const {
    actPhase, setActPhase,
    actStatus, setActStatus,
    actCategory, setActCategory,
    actSearch, setActSearch
  } = filters;

  const categories = Array.from(
    new Set(activities.map((a) => a.category).filter(Boolean))
  );
  const q = actSearch.trim().toLowerCase();

  const list = activities.filter((a) => {
    if (actPhase !== 'all' && String(a.phaseId) !== actPhase) return false;
    if (actStatus !== 'all' && a.status !== actStatus) return false;
    if (actCategory !== 'all' && a.category !== actCategory) return false;
    if (q) {
      const hay = `${a.title} ${a.topic} ${a.practiceActivity || ''} ${a.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });


  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">
          <CheckSquare size={17} /> Gestión de Actividades ({list.length} de{' '}
          {activities.length})
        </h2>
        <button
          className="btn btn-primary"
          onClick={onNewActivity}
        >
          <Plus size={15} /> Agregar actividad
        </button>
      </div>

      <div className="filter-bar">
        <select
          className="form-control"
          value={actPhase}
          onChange={(e) => setActPhase(e.target.value)}
        >
          <option value="all">Todas las fases</option>
          {PHASES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.short}
            </option>
          ))}
        </select>
        <select
          className="form-control"
          value={actStatus}
          onChange={(e) => setActStatus(e.target.value)}
        >
          <option value="all">Todos los estados</option>
          {['Pendiente', 'En progreso', 'Completada', 'Requiere refuerzo', 'Aplazada'].map(
            (st) => (
              <option key={st} value={st}>
                {st}
              </option>
            )
          )}
        </select>
        <select
          className="form-control"
          value={actCategory}
          onChange={(e) => setActCategory(e.target.value)}
        >
          <option value="all">Todas las tecnologías</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          type="search"
          className="form-control"
          style={{ flex: 1, minWidth: 210 }}
          placeholder="Buscar por tema o práctica..."
          value={actSearch}
          onChange={(e) => setActSearch(e.target.value)}
        />
      </div>

      {list.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {list.map((act) => (
            <div key={act.id} className="activity-row">
              <div className="activity-main">
                <input
                  type="checkbox"
                  className="activity-check"
                  checked={act.status === 'Completada'}
                  onChange={() => onToggleComplete(act.id)}
                />
                <div className="activity-info">
                  <span
                    className={`activity-title ${
                      act.status === 'Completada' ? 'done' : ''
                    }`}
                    onClick={() => onOpenActivity(act.id)}
                  >
                    {act.title}
                  </span>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    <strong>Tema:</strong> {act.theoryTopic || act.topic} ·{' '}
                    <strong>Práctica:</strong>{' '}
                    {act.practiceActivity || act.description}
                  </div>
                  <div className="activity-sub">
                    <span>Sem {act.week}</span>
                    <span>·</span>
                    <span>{act.category}</span>
                    <span>·</span>
                    <span>{act.scheduledDate || 'Sin fecha'}</span>
                    <span>·</span>
                    <span>{act.estimatedHours}h est.</span>
                  </div>
                </div>
              </div>
              <div className="activity-actions">
                <span
                  className={`tag tag-${act.status
                    .toLowerCase()
                    .replace(/\s+/g, '-')}`}
                >
                  {act.status}
                </span>
                <button
                  className="btn btn-xs btn-secondary"
                  onClick={() => onOpenActivity(act.id)}
                >
                  Editar
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          No se encontraron actividades con los filtros seleccionados.
        </div>
      )}
    </div>
  );
}
