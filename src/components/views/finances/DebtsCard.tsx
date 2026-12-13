import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { getTodayISO } from '@/lib/metrics';
import { Finances, Installment, money, paidOf, scheduleOf } from './useFinances';

const COLORS = { pagada: '#10b981', vencida: '#ef4444', pendiente: 'transparent' };
const EMPTY = { name: '', creditor: '', total: '', installment: '', paidBefore: '0', dueDate: '' };
const FIELDS: [keyof typeof EMPTY, string, string][] = [
  ['name', 'Deuda', 'text'], ['creditor', 'Acreedor', 'text'], ['total', 'Valor total', 'number'],
  ['installment', 'Valor de la cuota', 'number'], ['paidBefore', 'Cuotas ya pagadas', 'number'], ['dueDate', 'Próxima cuota', 'date']
];

export default function DebtsCard({ finances }: { finances: Finances }) {
  const { data, busy } = finances;
  const [form, setForm] = useState(EMPTY);
  const [payDate, setPayDate] = useState(() => getTodayISO());
  const count = Math.ceil(Number(form.total) / Number(form.installment)) || 0;
  const invalid = count < 1 || count > 600 || Number(form.paidBefore) > count;

  const toggle = (name: string, debtId: string, c: Installment) => {
    if (c.status !== 'pagada') {
      if (window.confirm(`¿Registrar el pago de la cuota ${c.n} de ${name} por ${money(c.amount)}?`)) finances.payInstallment(debtId, c.n, payDate);
    } else if (c.movementId && window.confirm(`¿Deshacer el pago de la cuota ${c.n}? Se borra el egreso.`)) {
      finances.removeMovement(c.movementId);
    }
  };

  return (
    <>
      <div className="card">
        <div className="card-header"><h2 className="card-title">Nueva deuda</h2></div>
        <form className="form-grid" onSubmit={async (e) => {
          e.preventDefault();
          if (invalid) return;
          const ok = await finances.addDebt({ name: form.name.trim(), creditor: form.creditor.trim(), total: Number(form.total), installment: Number(form.installment), paidBefore: Number(form.paidBefore), dueDate: form.dueDate });
          if (ok) setForm(EMPTY);
        }}>
          {FIELDS.map(([key, label, type]) => (
            <label key={key} className="form-group">
              <span className="form-label">{label}</span>
              <input className="form-control" type={type} min={key === 'paidBefore' ? 0 : 1} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} required />
            </label>
          ))}
          <div className="form-group full">
            <span className="activity-sub">{count ? `Serán ${count} cuotas${invalid ? '. Revisa los valores.' : ''}` : ''}</span>
            <button className="btn btn-primary" disabled={busy || invalid}>Agregar deuda</button>
          </div>
        </form>
      </div>

      {data.debts.length > 0 && (
        <label className="filter-bar">
          Fecha de los pagos que marques
          <input type="date" className="form-control" style={{ width: 'auto' }} value={payDate} onChange={(e) => setPayDate(e.target.value)} />
        </label>
      )}

      <div className="grid-2">
        {data.debts.map((d) => {
          const plan = scheduleOf(data, d);
          const paid = paidOf(data, d.id);
          const pct = Math.round((paid / d.total) * 100);
          const done = plan.filter((c) => c.status === 'pagada').length;
          const next = plan.find((c) => c.status !== 'pagada');
          return (
            <div key={d.id} className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">{d.name}</h3>
                  <span className="activity-sub">{d.creditor}</span>
                </div>
                <button className="icon-btn" aria-label={`Eliminar ${d.name}`} onClick={() => window.confirm(`¿Eliminar "${d.name}"? Los pagos quedan como egresos.`) && finances.removeDebt(d.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong style={{ fontSize: 26 }}>{pct}%</strong>
                <span>{done} de {d.installments} cuotas</span>
              </div>
              <div className="progress-bar-track"><div className="progress-bar-fill" style={{ width: `${pct}%` }} /></div>
              <p>Pagado {money(paid)} de {money(d.total)}. Falta <strong>{money(d.total - paid)}</strong>.</p>
              <p style={{ color: next?.status === 'vencida' ? 'var(--danger)' : undefined }}>
                {next ? `Cuota ${next.n}: ${money(next.amount)}, ${next.status === 'vencida' ? 'venció' : 'vence'} el ${next.due}. Termina el ${plan[plan.length - 1].due}.` : 'Deuda pagada por completo.'}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxHeight: 130, overflowY: 'auto' }}>
                {plan.map((c) => (
                  <button key={c.n} className="btn btn-xs btn-secondary" disabled={busy} title={`Cuota ${c.n} · ${c.due} · ${c.status}`}
                    style={c.status === 'pendiente' ? undefined : { background: COLORS[c.status], color: '#fff' }}
                    onClick={() => toggle(d.name, d.id, c)}>
                    {c.n}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
