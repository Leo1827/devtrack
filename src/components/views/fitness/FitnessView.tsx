import { FormEvent, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useFitness } from './useFitness';

const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const WATER_GOAL = 8;

export default function FitnessView() {
  const fit = useFitness();
  const [name, setName] = useState('');
  const [days, setDays] = useState<number[]>([]);
  const [list, setList] = useState('');

  const todayDate = new Date(`${fit.today}T12:00:00`);
  const last30 = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(todayDate.getTime() - (29 - i) * 86400000);
    return d.toISOString().slice(0, 10);
  });
  const trained = new Set(fit.workouts.filter((w) => w.completed).map((w) => w.date));
  const week = last30.slice(29 - todayDate.getDay()).filter((d) => trained.has(d)).length;
  const todays = fit.routines.filter((r) => r.days.includes(todayDate.getDay()));

  const create = async (e: FormEvent) => {
    e.preventDefault();
    const exercises = list.split('\n').map((line) => {
      const [exercise, ...detail] = line.split('-');
      return { name: exercise.trim(), detail: detail.join('-').trim() };
    }).filter((x, i, all) => x.name && all.findIndex((y) => y.name === x.name) === i);
    if (!exercises.length) return;
    if (await fit.addRoutine({ name: name.trim(), days, exercises })) {
      setName('');
      setDays([]);
      setList('');
    }
  };

  const kpis = [
    ['Esta semana', week, 'Días entrenados'],
    ['Últimos 30 días', last30.filter((d) => trained.has(d)).length, 'Días entrenados'],
    ['Rutinas', fit.routines.length, `${todays.length} para hoy`],
    ['Agua hoy', `${fit.water}/${WATER_GOAL}`, 'Vasos']
  ];

  return (
    <>
      {fit.error && <div className="card" role="alert" style={{ color: 'var(--danger)' }}>{fit.error}</div>}
      <section className="grid-kpi">
        {kpis.map(([label, value, sub]) => (
          <div key={label} className="kpi-card">
            <div className="kpi-top"><span>{label}</span></div>
            <div className="kpi-value">{value}</div>
            <div className="kpi-sub">{sub}</div>
          </div>
        ))}
      </section>

      <div className="grid-2">
        <div className="card">
          <div className="card-header"><h2 className="card-title">Entrenamiento de hoy</h2></div>
          {!todays.length && <div className="empty-state">Hoy no tienes rutina programada.</div>}
          {todays.map((r) => {
            const done = fit.workouts.find((w) => w.routine_id === r.id && w.date === fit.today)?.done || [];
            const pct = Math.round((r.exercises.filter((x) => done.includes(x.name)).length / (r.exercises.length || 1)) * 100);
            return (
              <div key={r.id} style={{ marginBottom: 16 }}>
                <strong>{r.name}: {pct}%</strong>
                <div className="progress-bar-track"><div className="progress-bar-fill" style={{ width: `${pct}%` }} /></div>
                {r.exercises.map((x) => (
                  <label key={x.name} className="activity-row" style={{ cursor: 'pointer', gap: 10, justifyContent: 'flex-start' }}>
                    <input type="checkbox" checked={done.includes(x.name)} disabled={fit.busy} onChange={() => fit.toggleExercise(r, x.name)} />
                    <span>{x.name}</span>
                    <span className="activity-sub">{x.detail}</span>
                  </label>
                ))}
              </div>
            );
          })}
        </div>

        <div className="card">
          <div className="card-header"><h2 className="card-title">Hidratación y constancia</h2></div>
          <div className="progress-bar-track"><div className="progress-bar-fill" style={{ width: `${Math.min(100, (fit.water / WATER_GOAL) * 100)}%` }} /></div>
          <div className="filter-bar">
            <button className="btn btn-secondary" disabled={fit.busy || !fit.water} onClick={() => fit.setGlasses(fit.water - 1)}>Quitar vaso</button>
            <button className="btn btn-primary" disabled={fit.busy} onClick={() => fit.setGlasses(fit.water + 1)}>Agregar vaso</button>
          </div>
          <span className="activity-sub">Últimos 30 días</span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 5, marginTop: 8 }}>
            {last30.map((d) => (
              <div key={d} title={`${d}: ${trained.has(d) ? 'entrenaste' : 'sin entreno'}`} style={{ aspectRatio: '1', borderRadius: 5, background: trained.has(d) ? '#10b981' : 'rgba(128,128,128,0.2)' }} />
            ))}
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header"><h2 className="card-title">Nueva rutina</h2></div>
          <form onSubmit={create} style={{ display: 'grid', gap: 10 }}>
            <input className="form-control" placeholder="Nombre, ej. Pierna" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required />
            <div className="filter-bar">
              {DAYS.map((label, i) => (
                <button type="button" key={label} aria-pressed={days.includes(i)} className={`btn btn-xs ${days.includes(i) ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setDays(days.includes(i) ? days.filter((x) => x !== i) : [...days, i])}>
                  {label}
                </button>
              ))}
            </div>
            <textarea className="form-control" rows={5} placeholder={'Un ejercicio por línea\nSentadillas - 4x12\nZancadas - 3x10'} value={list} onChange={(e) => setList(e.target.value)} maxLength={2000} required />
            <button className="btn btn-primary" disabled={fit.busy || !days.length}>Guardar rutina</button>
          </form>
        </div>

        <div className="card">
          <div className="card-header"><h2 className="card-title">Mis rutinas</h2></div>
          {!fit.routines.length && <div className="empty-state">Crea tu primera rutina.</div>}
          {fit.routines.map((r) => (
            <div key={r.id} className="activity-row">
              <div>
                <strong>{r.name}</strong>
                <div className="activity-sub">{r.days.map((d) => DAYS[d]).join(', ')} · {r.exercises.length} ejercicios</div>
              </div>
              <button className="icon-btn" aria-label={`Eliminar ${r.name}`} onClick={() => window.confirm(`¿Eliminar la rutina "${r.name}"?`) && fit.removeRoutine(r.id)}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
