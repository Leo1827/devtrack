import { FolderGit2 } from 'lucide-react';
import { DevTrackState } from '@/types/devtrack';

interface ProjectsViewProps {
  projects: DevTrackState['projects'];
  onStatusChange: (projectId: string, status: string) => void;
}

export default function ProjectsView({ projects, onStatusChange }: ProjectsViewProps) {
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">
          <FolderGit2 size={17} /> Proyectos Prácticos del Roadmap (
          {projects.length})
        </h2>
      </div>
      <div className="grid-2">
        {projects.map((p) => (
          <div
            key={p.id}
            className="card"
            style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 8
              }}
            >
              <h3 style={{ fontSize: 15, fontWeight: 600 }}>{p.title}</h3>
              <select
                className="form-control"
                style={{ width: 'auto', padding: '4px 8px', fontSize: 12 }}
                value={p.status}
                onChange={(e) => onStatusChange(p.id, e.target.value)}
              >
                {['Pendiente', 'En progreso', 'Completado'].map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {p.description}
            </p>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              <strong>Objetivo:</strong> {p.objectives}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {p.technologies.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>
            <ul
              style={{
                paddingLeft: 18,
                fontSize: 12,
                color: 'var(--text-secondary)'
              }}
            >
              {p.tasks.map((task) => (
                <li key={task}>{task}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
