import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getTodayISO } from '@/lib/metrics';
import { Finances, money, scheduleOf, sumOf } from './useFinances';

const short = (n: number) => new Intl.NumberFormat('es-CO', { notation: 'compact', maximumFractionDigits: 1 }).format(n);

export default function FinanceCalendar({ finances, month, setMonth }: { finances: Finances; month: string; setMonth: (m: string) => void }) {
  const { data } = finances;
  const today = getTodayISO();
  const [selected, setSelected] = useState(today);
  const [y, m] = month.split('-').map(Number);
  const offset = new Date(y, m - 1, 1).getDay();
  const days = new Date(y, m, 0).getDate();
  const dues = data.debts.flatMap((d) => scheduleOf(data, d).map((c) => ({ ...c, debtId: d.id, name: d.name })));
  const move = (k: number) => {
    const d = new Date(y, m - 1 + k, 1);
    setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };
  const movs = data.movements.filter((x) => x.date === selected);
  const cuotas = dues.filter((c) => c.due === selected);

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">{new Date(y, m - 1, 1).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })}</h2>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="icon-btn" aria-label="Mes anterior" onClick={() => move(-1)}><ChevronLeft size={16} /></button>
          <button className="icon-btn" aria-label="Mes siguiente" onClick={() => move(1)}><ChevronRight size={16} /></button>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 4, fontSize: 11 }}>
        {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((w) => <div key={w} className="activity-sub">{w}</div>)}
        {Array.from({ length: offset }, (_, i) => <div key={`e${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const iso = `${month}-${String(i + 1).padStart(2, '0')}`;
          const list = data.movements.filter((x) => x.date === iso);
          const income = sumOf(list, 'ingreso');
          const expense = sumOf(list, 'egreso');
          const day = dues.filter((c) => c.due === iso);
          return (
            <button key={iso} onClick={() => setSelected(iso)}
              style={{ minHeight: 68, padding: 4, textAlign: 'left', verticalAlign: 'top', display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden', background: 'transparent', color: 'inherit', cursor: 'pointer', borderRadius: 8, border: iso === selected ? '2px solid var(--accent-primary)' : `1px solid ${iso === today ? 'var(--accent-primary)' : 'rgba(128,128,128,0.25)'}` }}>
              <strong>{i + 1}</strong>
              {income > 0 && <span style={{ color: '#10b981' }}>+{short(income)}</span>}
              {expense > 0 && <span style={{ color: '#ef4444' }}>-{short(expense)}</span>}
              {day.length > 0 && <span className="tag">{day.every((c) => c.status === 'pagada') ? '✓' : '●'} {day.length} cuota</span>}
            </button>
          );
        })}
      </div>

      <h3 className="card-title" style={{ margin: '16px 0 8px' }}>{selected}</h3>
      {cuotas.map((c) => (
        <div key={c.debtId + c.n} className="activity-row">
          <span>{c.name}: cuota {c.n}, {money(c.amount)}</span>
          {c.status === 'pagada'
            ? <span className="tag tag-completada">Pagada</span>
            : <button className="btn btn-xs btn-success" disabled={finances.busy} onClick={() => window.confirm(`¿Registrar el pago de la cuota ${c.n}?`) && finances.payInstallment(c.debtId, c.n)}>Pagar hoy</button>}
        </div>
      ))}
      {movs.map((x) => (
        <div key={x.id} className="activity-row">
          <span>{x.category}{x.note ? `: ${x.note}` : ''}</span>
          <strong style={{ color: x.type === 'ingreso' ? '#10b981' : '#ef4444' }}>{money(x.amount)}</strong>
        </div>
      ))}
      {!movs.length && !cuotas.length && <div className="empty-state">Nada registrado este día.</div>}
    </div>
  );
}
