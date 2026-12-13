import { BookmarkPlus, BookOpen, Plus } from 'lucide-react';
import { ResourceItem } from '@/types/devtrack';
import type { useResourceForm } from './useResourceForm';

interface ResourcesViewProps {
  resources: ResourceItem[];
  form: ReturnType<typeof useResourceForm>;
}

export default function ResourcesView({ resources, form }: ResourcesViewProps) {
  const { resTitle, setResTitle, resCat, setResCat, resUrl, setResUrl, resNotes, setResNotes, handleSubmit } = form;

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <BookmarkPlus size={17} /> Agregar Recurso de Estudio
          </h2>
        </div>
        <form
          className="form-grid"
          onSubmit={handleSubmit}
        >
          <div className="form-group full">
            <label className="form-label">Título *</label>
            <input
              className="form-control"
              required
              value={resTitle}
              onChange={(e) => setResTitle(e.target.value)}
              placeholder="Ej. Guía oficial de Spring Security"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Categoría</label>
            <input
              className="form-control"
              value={resCat}
              onChange={(e) => setResCat(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">URL *</label>
            <input
              type="url"
              className="form-control"
              required
              value={resUrl}
              onChange={(e) => setResUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
          <div className="form-group full">
            <label className="form-label">Notas</label>
            <input
              className="form-control"
              value={resNotes}
              onChange={(e) => setResNotes(e.target.value)}
              placeholder="Descripción breve del recurso"
            />
          </div>
          <div
            className="form-group full"
            style={{ flexDirection: 'row', justifyContent: 'flex-end' }}
          >
            <button type="submit" className="btn btn-primary">
              <Plus size={15} /> Agregar recurso
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <BookOpen size={17} /> Biblioteca de Recursos ({resources.length})
          </h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {resources.map((r) => (
            <div key={r.id} className="activity-row">
              <div className="activity-info">
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="activity-title"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  {r.title}
                </a>
                <span className="activity-sub">
                  {r.category} · {r.notes}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
