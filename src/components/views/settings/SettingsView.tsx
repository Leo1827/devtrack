import { Download, RotateCcw, Save, Settings } from 'lucide-react';
import type { FormEvent } from 'react';
import type { useSettingsForm } from './useSettingsForm';

interface SettingsViewProps {
  form: ReturnType<typeof useSettingsForm>;
  onSubmit: (e: FormEvent) => void;
  onResetPlan: () => void;
  onExport: () => void;
}

export default function SettingsView({ form, onSubmit, onResetPlan, onExport }: SettingsViewProps) {
  const {
    setStudentName, setSetStudentName,
    setDailyHours, setSetDailyHours,
    setStartDate, setSetStartDate,
    setEndDate, setSetEndDate,
    setStudyDays, setSetStudyDays
  } = form;

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">
          <Settings size={17} /> Configuración del Plan de Estudio
        </h2>
      </div>
      <form
        className="form-grid"
        onSubmit={onSubmit}
      >
        <div className="form-group">
          <label className="form-label">Nombre del estudiante</label>
          <input
            className="form-control"
            value={setStudentName}
            onChange={(e) => setSetStudentName(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Meta diaria (horas)</label>
          <input
            type="number"
            step={0.5}
            min={0.5}
            max={16}
            className="form-control"
            value={setDailyHours}
            onChange={(e) => setSetDailyHours(Number(e.target.value))}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Fecha de inicio</label>
          <input
            type="date"
            className="form-control"
            value={setStartDate}
            onChange={(e) => setSetStartDate(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Fecha límite</label>
          <input
            type="date"
            className="form-control"
            value={setEndDate}
            onChange={(e) => setSetEndDate(e.target.value)}
          />
        </div>
        <div className="form-group full">
          <label className="form-label">Días activos de estudio</label>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((label, idx) => (
              <label
                key={label}
                className="tag"
                style={{ cursor: 'pointer', padding: '6px 10px' }}
              >
                <input
                  type="checkbox"
                  checked={setStudyDays.includes(idx)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSetStudyDays((prev) => [...prev, idx].sort());
                    } else {
                      setSetStudyDays((prev) => prev.filter((d) => d !== idx));
                    }
                  }}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>

        <div
          className="form-group full"
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            marginTop: 8
          }}
        >
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onExport}
            >
              <Download size={15} /> Exportar respaldo JSON
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={onResetPlan}
            >
              <RotateCcw size={15} /> Restablecer cronograma
            </button>
          </div>
          <button type="submit" className="btn btn-primary">
            <Save size={15} /> Guardar y reprogramar fechas
          </button>
        </div>
      </form>
    </div>
  );
}
