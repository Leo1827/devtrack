import { BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import { FinanceData, paidOf, sumOf } from './useFinances';

ChartJS.register(BarElement, CategoryScale, Legend, LinearScale, LineElement, PointElement, Tooltip);

const OPTIONS = { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } };

export default function FinanceCharts({ data, month }: { data: FinanceData; month: string }) {
  const [year, m] = month.split('-').map(Number);
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(year, m - 6 + i, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
  const totalOf = (key: string, type: 'ingreso' | 'egreso') =>
    sumOf(data.movements.filter((mv) => mv.date.startsWith(key)), type);
  const pending = months.map((key) =>
    data.debts
      .filter((d) => d.date.slice(0, 7) <= key)
      .reduce((acc, d) => acc + d.total - paidOf(data, d.id, key), 0)
  );

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Ingresos y egresos (6 meses)</h2>
        </div>
        <div style={{ height: 260 }}>
          <Bar
            options={OPTIONS}
            data={{
              labels: months,
              datasets: [
                { label: 'Ingresos', data: months.map((k) => totalOf(k, 'ingreso')), backgroundColor: '#10b981' },
                { label: 'Egresos', data: months.map((k) => totalOf(k, 'egreso')), backgroundColor: '#ef4444' }
              ]
            }}
          />
        </div>
      </div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Cómo baja tu deuda</h2>
        </div>
        <div style={{ height: 260 }}>
          <Line
            options={OPTIONS}
            data={{
              labels: months,
              datasets: [{ label: 'Deuda pendiente', data: pending, borderColor: '#6366f1', backgroundColor: '#6366f1' }]
            }}
          />
        </div>
      </div>
    </div>
  );
}
