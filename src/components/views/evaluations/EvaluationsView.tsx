import { Award, ClipboardCheck, Plus } from 'lucide-react';
import { EvaluationItem } from '@/types/devtrack';
import type { useEvaluationForm } from './useEvaluationForm';

interface EvaluationsViewProps {
  evaluations: EvaluationItem[];
  form: ReturnType<typeof useEvaluationForm>;
}

export default function EvaluationsView({ evaluations, form }: EvaluationsViewProps) {
  const { evalTopic, setEvalTopic, evalScore, setEvalScore, evalDate, setEvalDate, evalNotes, setEvalNotes, handleSubmit } = form;

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Award size={17} /> Registrar Evaluación / Autoevaluación
          </h2>
        </div>
        <form
          className="form-grid"
          onSubmit={handleSubmit}
        >
          <div className="form-group full">
            <label className="form-label">Tema o módulo evaluado *</label>
            <input
              className="form-control"
              required
              value={evalTopic}
              onChange={(e) => setEvalTopic(e.target.value)}
              placeholder="Ej. Spring Data JPA & Relaciones"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Puntaje / Nota (0–100)</label>
            <input
              type="number"
              min={0}
              max={100}
              className="form-control"
              value={evalScore}
              onChange={(e) => setEvalScore(Number(e.target.value))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Fecha</label>
            <input
              type="date"
              className="form-control"
              value={evalDate}
              onChange={(e) => setEvalDate(e.target.value)}
              required
            />
          </div>
          <div className="form-group full">
            <label className="form-label">Observaciones / Puntos a reforzar</label>
            <textarea
              className="form-control"
              value={evalNotes}
              onChange={(e) => setEvalNotes(e.target.value)}
              placeholder="Resultados de prueba técnica, simulacro o reto práctico..."
            />
          </div>
          <div
            className="form-group full"
            style={{ flexDirection: 'row', justifyContent: 'flex-end' }}
          >
            <button type="submit" className="btn btn-primary">
              <Plus size={15} /> Guardar evaluación
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <ClipboardCheck size={17} /> Evaluaciones Registradas (
            {evaluations.length})
          </h2>
        </div>
        {evaluations.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[...evaluations].reverse().map((ev) => (
              <div key={ev.id} className="activity-row">
                <div className="activity-info">
                  <span className="activity-title">{ev.topic}</span>
                  <span className="activity-sub">
                    {ev.date} · {ev.notes || 'Sin observaciones'}
                  </span>
                </div>
                <span
                  className={`tag ${
                    Number(ev.score) >= 80
                      ? 'tag-completada'
                      : 'tag-requiere-refuerzo'
                  }`}
                >
                  {ev.score}/100
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">No hay evaluaciones registradas aún.</div>
        )}
      </div>
    </div>
  );
}
