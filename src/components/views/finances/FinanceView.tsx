import { useState } from 'react';
import { getTodayISO } from '@/lib/metrics';
import { isSupabaseConfigured } from '@/lib/supabase';
import { money, paidOf, scheduleOf, sumOf, useFinances } from './useFinances';
import DebtsCard from './DebtsCard';
import BudgetCard from './BudgetCard';
import FinanceCharts from './FinanceCharts';
import FinanceCalendar from './FinanceCalendar';
import MovementsCard from './MovementsCard';

const TABS = ['Resumen', 'Deudas', 'Calendario', 'Movimientos'];

export default function FinanceView() {
  const finances = useFinances();
  const [tab, setTab] = useState('Resumen');
  const [month, setMonth] = useState(() => getTodayISO().slice(0, 7));
  const { data } = finances;

  if (!isSupabaseConfigured) return <div className="card"><div className="empty-state">Configura Supabase en .env.local para usar Finanzas.</div></div>;
  if (!finances.ready) return <div className="card"><div className="empty-state">Cargando…</div></div>;
  if (!finances.userId) return <div className="card"><div className="empty-state">{finances.error || 'No se pudo conectar con Supabase.'}</div></div>;

  const ofMonth = data.movements.filter((m) => m.date.startsWith(month));
  const income = sumOf(ofMonth, 'ingreso');
  const expense = sumOf(ofMonth, 'egreso');
  const total = data.debts.reduce((a, d) => a + d.total, 0);
  const paid = data.debts.reduce((a, d) => a + paidOf(data, d.id), 0);
  const due = data.debts.flatMap((d) => scheduleOf(data, d)).filter((c) => c.status !== 'pagada' && c.due.slice(0, 7) <= month);
  const savings = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;

  const kpis = [
    ['Ingresos', money(income), 'Del mes'],
    ['Egresos', money(expense), 'Incluye cuotas pagadas'],
    ['Balance', money(income - expense), `Ahorro del ${savings}%`],
    ['Deuda pendiente', money(total - paid), `${total ? Math.round((paid / total) * 100) : 0}% ya pagado`],
    ['Cuotas por pagar', money(due.reduce((a, c) => a + c.amount, 0)), `${due.length} hasta este mes`]
  ];

  return (
    <>
      <div className="filter-bar">
        {TABS.map((t) => (
          <button key={t} className={`btn ${tab === t ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab(t)}>{t}</button>
        ))}
        <input type="month" className="form-control" style={{ marginLeft: 'auto', width: 'auto' }} aria-label="Mes" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
      </div>
      {finances.error && <div className="card" role="alert" style={{ color: 'var(--danger)' }}>{finances.error}</div>}

      {tab === 'Resumen' && (
        <>
          <section className="grid-kpi">
            {kpis.map(([label, value, sub]) => (
              <div key={label} className="kpi-card">
                <div className="kpi-top"><span>{label}</span></div>
                <div className="kpi-value" style={{ fontSize: 20 }}>{value}</div>
                <div className="kpi-sub">{sub}</div>
              </div>
            ))}
          </section>
          <FinanceCharts data={data} month={month} />
          <BudgetCard finances={finances} movements={ofMonth} />
        </>
      )}
      {tab === 'Deudas' && <DebtsCard finances={finances} />}
      {tab === 'Calendario' && <FinanceCalendar finances={finances} month={month} setMonth={setMonth} />}
      {tab === 'Movimientos' && <MovementsCard finances={finances} movements={ofMonth} />}
    </>
  );
}
