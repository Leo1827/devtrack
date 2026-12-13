import { EXPENSE_CATEGORIES, Finances, Movement, money, sumOf } from './useFinances';

export default function BudgetCard({ finances, movements }: { finances: Finances; movements: Movement[] }) {
  const { budgets } = finances.data;

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Presupuesto mensual</h2>
      </div>
      {EXPENSE_CATEGORIES.map((category) => {
        const limit = budgets[category] || 0;
        const spent = sumOf(movements.filter((m) => m.category === category), 'egreso');
        const over = limit > 0 && spent > limit;
        return (
          <div key={category} style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span>{category}</span>
              <input
                className="form-control"
                style={{ width: 140 }}
                type="number"
                min={0}
                aria-label={`Presupuesto de ${category}`}
                placeholder="Sin límite"
                value={limit || ''}
                onChange={(e) => finances.setBudget(category, Number(e.target.value))}
              />
            </div>
            {limit > 0 && (
              <div className="progress-bar-track">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${Math.min(100, (spent / limit) * 100)}%`, background: over ? 'var(--danger)' : undefined }}
                />
              </div>
            )}
            <div className="activity-sub" style={{ color: over ? 'var(--danger)' : undefined }}>
              Gastado {money(spent)}
              {over ? `, te pasaste por ${money(spent - limit)}` : ''}
            </div>
          </div>
        );
      })}
    </div>
  );
}
