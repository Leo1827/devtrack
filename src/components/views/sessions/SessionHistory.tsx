import { History } from 'lucide-react';
import { StudySession } from '@/types/devtrack';

interface SessionHistoryProps {
  sessions: StudySession[];
}

export default function SessionHistory({ sessions }: SessionHistoryProps) {
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">
          <History size={17} /> Historial de Sesiones ({sessions.length})
        </h2>
      </div>
      {sessions.length > 0 ? (
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Actividad / Tema</th>
                <th>Categoría</th>
                <th>Duración</th>
                <th>Aprendizaje</th>
              </tr>
            </thead>
            <tbody>
              {[...sessions].reverse().map((s) => (
                <tr key={s.id}>
                  <td className="mono">{s.date}</td>
                  <td>
                    <strong>{s.activityTitle || 'Estudio libre'}</strong>
                  </td>
                  <td>
                    <span className="tag">{s.category || 'General'}</span>
                  </td>
                  <td className="mono">
                    {s.durationMinutes} min ({(s.durationMinutes / 60).toFixed(2)}h)
                  </td>
                  <td>{s.learned || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          Aún no hay sesiones registradas. Usa el cronómetro o el registro manual.
        </div>
      )}
    </div>
  );
}
