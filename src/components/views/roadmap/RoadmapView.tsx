import { ChevronDown, ChevronUp, Edit3, Map, Play, Plus } from 'lucide-react';
import { Activity } from '@/types/devtrack';
import { PHASES, WEEKS_DATA } from '@/lib/seedData';
import type { useRoadmapFilters } from './useRoadmapFilters';

interface RoadmapViewProps {
  activities: Activity[];
  filters: ReturnType<typeof useRoadmapFilters>;
  onToggleComplete: (activityId: string) => void;
  onOpenActivity: (activityId: string) => void;
  onStartSession: (activityId: string) => void;
  onNewActivity: (week: number) => void;
}

export default function RoadmapView({ activities, filters, onToggleComplete, onOpenActivity, onStartSession, onNewActivity }: RoadmapViewProps) {
  const {
    openWeeks, setOpenWeeks,
    roadmapPhase, setRoadmapPhase,
    roadmapSearch, setRoadmapSearch
  } = filters;

  const q = roadmapSearch.trim().toLowerCase();
  const filteredActs = activities.filter((a) => {
    if (roadmapPhase !== 'all' && String(a.phaseId) !== roadmapPhase) return false;
    if (!q) return true;
    return (
      a.title.toLowerCase().includes(q) ||
      a.topic.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q) ||
      (a.practiceActivity || '').toLowerCase().includes(q)
    );
  });

  const renderedWeeks = Array.from({ length: 36 }, (_, idx) => idx + 1)
    .map((weekNum) => {
      const weekActs = filteredActs.filter((a) => Number(a.week) === weekNum);
      if (weekActs.length === 0) return null;

      const weekMeta = WEEKS_DATA.find((w) => w.week === weekNum);
      const doneCount = weekActs.filter((a) => a.status === 'Completada').length;
      const pct = Math.round((doneCount / weekActs.length) * 100);
      const isOpen = openWeeks.has(weekNum) || Boolean(q);
      const totalHrs = weekActs.reduce(
        (acc, a) => acc + (Number(a.estimatedHours) || 0),
        0
      );

      return (
        <div
          key={weekNum}
          className={`week-accordion ${isOpen ? 'open' : ''}`}
        >
          <div
            className="week-header"
            onClick={() => {
              setOpenWeeks((prev) => {
                const next = new Set(prev);
                if (next.has(weekNum)) next.delete(weekNum);
                else next.add(weekNum);
                return next;
              });
            }}
          >
            <div className="week-title-area">
              <div className="week-meta-top">
                <span className="tag tag-en-progreso">Semana {weekNum}</span>
                <span className="tag">
                  {weekMeta?.category || weekActs[0].category}
                </span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {doneCount}/{weekActs.length} completadas ({pct}%) · {totalHrs}h est.
                </span>
              </div>
              <strong style={{ fontSize: 14.5 }}>
                {weekMeta?.topic || weekActs[0].topic}
              </strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className="btn btn-xs btn-secondary"
                title="Agregar actividad en esta semana"
                onClick={(e) => {
                  e.stopPropagation();
                  onNewActivity(weekNum);
                }}
              >
                <Plus size={13} />
              </button>
              {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </div>
          </div>

          <div className="week-body">
            {weekActs.map((act) => (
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
                      <strong>Tema:</strong> {act.theoryTopic || act.topic}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      <strong>Práctica:</strong>{' '}
                      {act.practiceActivity || act.description}
                    </div>
                    <div className="activity-sub">
                      <span>{act.scheduledDate || 'Sin fecha'}</span>
                      <span>·</span>
                      <span>{act.estimatedHours}h est.</span>
                      <span>·</span>
                      <span>Dificultad: {act.difficulty}</span>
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
                    className="icon-btn"
                    title="Iniciar sesión"
                    onClick={() => {
                      onStartSession(act.id);
                    }}
                  >
                    <Play size={14} />
                  </button>
                  <button
                    className="icon-btn"
                    title="Editar"
                    onClick={() => onOpenActivity(act.id)}
                  >
                    <Edit3 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    })
    .filter(Boolean);


  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">
          <Map size={17} /> Cronograma Completo (36 Semanas · 8 Fases)
        </h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className="btn btn-xs btn-secondary"
            onClick={() =>
              setOpenWeeks(new Set(Array.from({ length: 36 }, (_, i) => i + 1)))
            }
          >
            Expandir todas
          </button>
          <button
            className="btn btn-xs btn-secondary"
            onClick={() => setOpenWeeks(new Set())}
          >
            Contraer todas
          </button>
          <button
            className="btn btn-xs btn-primary"
            onClick={() => onNewActivity(1)}
          >
            <Plus size={13} /> Nueva actividad
          </button>
        </div>
      </div>

      <div className="filter-bar">
        <select
          className="form-control"
          value={roadmapPhase}
          onChange={(e) => setRoadmapPhase(e.target.value)}
        >
          <option value="all">Todas las fases (8)</option>
          {PHASES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.short}
            </option>
          ))}
        </select>
        <input
          type="search"
          className="form-control"
          style={{ flex: 1, minWidth: 220 }}
          placeholder="Filtrar por tema, actividad o práctica..."
          value={roadmapSearch}
          onChange={(e) => setRoadmapSearch(e.target.value)}
        />
      </div>

      {renderedWeeks.length > 0 ? (
        renderedWeeks
      ) : (
        <div className="empty-state">
          No hay actividades que coincidan con el filtro actual.
        </div>
      )}
    </div>
  );
}
