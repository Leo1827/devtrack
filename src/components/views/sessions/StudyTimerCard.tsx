import { CheckCircle, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { Activity } from '@/types/devtrack';
import { formatDurationHMS } from '@/lib/metrics';

interface StudyTimerCardProps {
  activities: Activity[];
  activityId: string | null | undefined;
  elapsedMs: number;
  timerNotes: string;
  setTimerNotes: (value: string) => void;
  onSelectActivity: (activityId: string) => void;
  onStart: () => void;
  onPause: () => void;
  onSave: () => void;
  onReset: () => void;
}

export default function StudyTimerCard({ activities, activityId, elapsedMs, timerNotes, setTimerNotes, onSelectActivity, onStart, onPause, onSave, onReset }: StudyTimerCardProps) {
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">
          <Timer size={17} /> Cronómetro de Estudio
        </h2>
      </div>
      <div className="timer-hero">
        <div className="timer-clock">{formatDurationHMS(elapsedMs)}</div>
        <div
          style={{
            width: '100%',
            maxWidth: 420,
            display: 'flex',
            flexDirection: 'column',
            gap: 8
          }}
        >
          <select
            className="form-control"
            value={activityId || ''}
            onChange={(e) => onSelectActivity(e.target.value)}
          >
            <option value="">-- Estudio libre / General --</option>
            {activities
              .filter((a) => a.status !== 'Completada')
              .map((a) => (
                <option key={a.id} value={a.id}>
                  Sem {a.week}: {a.title}
                </option>
              ))}
          </select>
          <input
            className="form-control"
            value={timerNotes}
            onChange={(e) => setTimerNotes(e.target.value)}
            placeholder="¿Qué practicaste o aprendiste en esta sesión?"
          />
        </div>
        <div className="timer-controls">
          <button className="btn btn-primary" onClick={() => onStart()}>
            <Play size={15} /> Iniciar
          </button>
          <button className="btn btn-warning" onClick={onPause}>
            <Pause size={15} /> Pausar
          </button>
          <button
            className="btn btn-success"
            onClick={onSave}
          >
            <CheckCircle size={15} /> Guardar sesión
          </button>
          <button className="btn btn-ghost" onClick={onReset}>
            <RotateCcw size={15} /> Reiniciar
          </button>
        </div>
      </div>
    </div>
  );
}
