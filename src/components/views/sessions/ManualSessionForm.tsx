import { PlusCircle, Save } from 'lucide-react';
import { Activity } from '@/types/devtrack';
import type { useManualSessionForm } from './useManualSessionForm';

interface ManualSessionFormProps {
  activities: Activity[];
  form: ReturnType<typeof useManualSessionForm>;
}

export default function ManualSessionForm({ activities, form }: ManualSessionFormProps) {
  const {
    manualSesAct, setManualSesAct,
    manualSesDate, setManualSesDate,
    manualSesMins, setManualSesMins,
    manualSesLearned, setManualSesLearned,
    handleSubmit
  } = form;

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">
          <PlusCircle size={17} /> Registrar Sesión Manual
        </h2>
      </div>
      <form
        className="form-grid"
        onSubmit={handleSubmit}
      >
        <div className="form-group full">
          <label className="form-label">Actividad vinculada</label>
          <select
            className="form-control"
            value={manualSesAct}
            onChange={(e) => setManualSesAct(e.target.value)}
          >
            <option value="">Estudio libre</option>
            {activities.map((a) => (
              <option key={a.id} value={a.id}>
                Sem {a.week} · {a.title}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Fecha</label>
          <input
            type="date"
            className="form-control"
            value={manualSesDate}
            onChange={(e) => setManualSesDate(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">Duración (minutos)</label>
          <input
            type="number"
            min={5}
            max={720}
            className="form-control"
            value={manualSesMins}
            onChange={(e) => setManualSesMins(Number(e.target.value))}
            required
          />
        </div>
        <div className="form-group full">
          <label className="form-label">Resumen de práctica / aprendizajes</label>
          <textarea
            className="form-control"
            value={manualSesLearned}
            onChange={(e) => setManualSesLearned(e.target.value)}
            placeholder="Ej. Resolví ejercicios de Streams y Optional..."
          />
        </div>
        <div
          className="form-group full"
          style={{ flexDirection: 'row', justifyContent: 'flex-end' }}
        >
          <button type="submit" className="btn btn-primary">
            <Save size={15} /> Registrar sesión
          </button>
        </div>
      </form>
    </div>
  );
}
