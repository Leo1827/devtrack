import { FormEvent, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { getTodayISO } from '@/lib/metrics';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, Finances, Movement, MovementType, money } from './useFinances';

export default function MovementsCard({ finances, movements }: { finances: Finances; movements: Movement[] }) {
  const [type, setType] = useState<MovementType>('egreso');
  const [category, setCategory] = useState('Alimentación');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => getTodayISO());
  const [note, setNote] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('todos');
  const shown = movements.filter((m) => (filter === 'todos' || m.type === filter) && `${m.category} ${m.note}`.toLowerCase().includes(search.toLowerCase()));
  const exportCSV = () => {
    const cell = (v: string | number) => `"${String(v).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
    const rows = [['Fecha', 'Tipo', 'Categoría', 'Nota', 'Valor'], ...shown.map((m) => [m.date, m.type, m.category, m.note, m.amount])];
    const url = URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(';')).join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'movimientos.csv';
    a.click();
    URL.revokeObjectURL(url);
  };
  // Los abonos se registran desde la tarjeta de deudas
  const categories = type === 'ingreso' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES.filter((c) => c !== 'Deudas');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (Number(amount) <= 0) return;
    const ok = await finances.addMovement({ type, category, amount: Number(amount), date, note: note.trim() });
    if (!ok) return;
    setAmount('');
    setNote('');
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Movimientos del mes</h2>
      </div>

      <form className="filter-bar" onSubmit={submit}>
        <select
          className="form-control"
          aria-label="Tipo"
          value={type}
          onChange={(e) => {
            const next = e.target.value as MovementType;
            setType(next);
            setCategory(next === 'ingreso' ? 'Salario' : 'Alimentación');
          }}
        >
          <option value="egreso">Egreso</option>
          <option value="ingreso">Ingreso</option>
        </select>
        <select className="form-control" aria-label="Categoría" value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input className="form-control" type="number" min={1} placeholder="Valor" value={amount} onChange={(e) => setAmount(e.target.value)} required />
        <input className="form-control" type="date" aria-label="Fecha" value={date} onChange={(e) => setDate(e.target.value)} required />
        <input className="form-control" placeholder="Nota" value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="btn btn-primary" disabled={finances.busy}>Registrar</button>
      </form>

      <div className="filter-bar">
        <input type="search" className="form-control" placeholder="Buscar categoría o nota" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="form-control" aria-label="Filtrar por tipo" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="todos">Todos</option>
          <option value="ingreso">Ingresos</option>
          <option value="egreso">Egresos</option>
        </select>
        <button className="btn btn-secondary" onClick={exportCSV}>Exportar CSV</button>
      </div>

      {shown.length === 0 ? (
        <div className="empty-state">No hay movimientos en este mes.</div>
      ) : (
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Categoría</th>
                <th>Nota</th>
                <th>Valor</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {[...shown].sort((a, b) => b.date.localeCompare(a.date)).map((m) => (
                <tr key={m.id}>
                  <td className="mono">{m.date}</td>
                  <td>{m.category}</td>
                  <td>{m.note || '—'}</td>
                  <td className="mono" style={{ color: m.type === 'ingreso' ? '#10b981' : '#ef4444' }}>
                    {m.type === 'ingreso' ? '+' : '-'}
                    {money(m.amount)}
                  </td>
                  <td>
                    <button className="icon-btn" aria-label="Eliminar movimiento" onClick={() => window.confirm('¿Eliminar este movimiento?') && finances.removeMovement(m.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
