'use client';

import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { DevTrackState } from '@/types/devtrack';
import { buildChartAggregates } from '@/lib/metrics';
import { PHASES } from '@/lib/seedData';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend
);

function getPalette(theme: 'dark' | 'light') {
  const isLight = theme === 'light';
  return {
    text: isLight ? '#475569' : '#a1a1aa',
    grid: isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.07)',
    primary: '#6366f1',
    blue: '#3b82f6',
    green: '#10b981',
    amber: '#f59e0b',
    cyan: '#06b6d4',
    rose: '#f43f5e'
  };
}

export function DashboardChartsGrid({ state }: { state: DevTrackState }) {
  const c = getPalette(state.settings.theme);
  const agg = buildChartAggregates(state);

  const techLabels = Object.keys(agg.techHours);
  const techVals = Object.values(agg.techHours);

  return (
    <>
      <section className="grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Horas estudiadas por semana</h2>
          </div>
          <div className="chart-box">
            <Bar
              data={{
                labels: Array.from({ length: 36 }, (_, i) => `S${i + 1}`),
                datasets: [
                  {
                    label: 'Horas estudiadas',
                    data: agg.weekHours,
                    backgroundColor: c.primary,
                    borderRadius: 4
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: c.text } } },
                scales: {
                  x: { ticks: { color: c.text, maxRotation: 0, autoSkip: true }, grid: { display: false } },
                  y: { ticks: { color: c.text }, grid: { color: c.grid }, beginAtZero: true }
                }
              }}
            />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Distribución del tiempo por categoría</h2>
          </div>
          <div className="chart-box">
            <Doughnut
              data={{
                labels: techLabels.length ? techLabels : ['Sin sesiones registradas'],
                datasets: [
                  {
                    data: techVals.length ? techVals : [1],
                    backgroundColor: techVals.length
                      ? [c.primary, c.blue, c.green, c.amber, c.cyan, c.rose]
                      : [c.grid],
                    borderWidth: 0
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'right', labels: { color: c.text } } }
              }}
            />
          </div>
        </div>
      </section>

      <section className="grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Progreso acumulado por fase (%)</h2>
          </div>
          <div className="chart-box">
            <Bar
              data={{
                labels: PHASES.map((p) => `F${p.id}`),
                datasets: [
                  {
                    label: '% Completado',
                    data: agg.phaseProgress,
                    backgroundColor: c.green,
                    borderRadius: 5
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: c.text } } },
                scales: {
                  x: { ticks: { color: c.text }, grid: { display: false } },
                  y: { ticks: { color: c.text }, grid: { color: c.grid }, min: 0, max: 100 }
                }
              }}
            />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Horas planificadas vs reales (por mes)</h2>
          </div>
          <div className="chart-box">
            <Line
              data={{
                labels: Array.from({ length: 9 }, (_, i) => `Mes ${i + 1}`),
                datasets: [
                  {
                    label: 'Horas Planificadas',
                    data: agg.monthPlanned,
                    borderColor: c.amber,
                    backgroundColor: 'transparent',
                    tension: 0.3
                  },
                  {
                    label: 'Horas Reales',
                    data: agg.monthActual,
                    borderColor: c.blue,
                    backgroundColor: 'rgba(59,130,246,0.15)',
                    fill: true,
                    tension: 0.3
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: c.text } } },
                scales: {
                  x: { ticks: { color: c.text }, grid: { display: false } },
                  y: { ticks: { color: c.text }, grid: { color: c.grid }, beginAtZero: true }
                }
              }}
            />
          </div>
        </div>
      </section>
    </>
  );
}

export function StatisticsChartsGrid({ state }: { state: DevTrackState }) {
  const c = getPalette(state.settings.theme);
  const agg = buildChartAggregates(state);
  const palette = [c.primary, c.blue, c.green, c.amber, c.cyan, c.rose];

  const hasActivities = agg.completedCount + agg.pendingCount > 0;
  const techLabels = Object.keys(agg.techHours);
  const techVals = Object.values(agg.techHours);

  const hasDaily = agg.sortedDates.length > 0;
  const prodLabels = hasDaily ? agg.sortedDates : ['Sin registros'];
  const prodValues = hasDaily ? agg.dailyValues : [0];

  return (
    <>
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Progreso por Fase (%)</h3>
          </div>
          <div className="chart-box">
            <Bar
              data={{
                labels: PHASES.map((p) => `Fase ${p.id}`),
                datasets: [
                  {
                    label: '% Completado',
                    data: agg.phaseProgress,
                    backgroundColor: c.green,
                    borderRadius: 5
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: c.text } } },
                scales: {
                  x: { ticks: { color: c.text }, grid: { display: false } },
                  y: { ticks: { color: c.text }, grid: { color: c.grid }, min: 0, max: 100 }
                }
              }}
            />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Actividades Completadas vs Pendientes</h3>
          </div>
          <div className="chart-box">
            <Doughnut
              data={{
                labels: hasActivities ? ['Completadas', 'Pendientes'] : ['Sin actividades'],
                datasets: [
                  {
                    data: hasActivities ? [agg.completedCount, agg.pendingCount] : [1],
                    backgroundColor: hasActivities ? [c.green, c.amber] : [c.grid],
                    borderWidth: 0
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'right', labels: { color: c.text } } }
              }}
            />
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Horas por Semana (1–36)</h3>
          </div>
          <div className="chart-box">
            <Bar
              data={{
                labels: Array.from({ length: 36 }, (_, i) => `S${i + 1}`),
                datasets: [
                  {
                    label: 'Horas registradas',
                    data: agg.weekHours,
                    backgroundColor: c.primary,
                    borderRadius: 4
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: c.text } } },
                scales: {
                  x: { ticks: { color: c.text, maxRotation: 0, autoSkip: true }, grid: { display: false } },
                  y: { ticks: { color: c.text }, grid: { color: c.grid }, beginAtZero: true }
                }
              }}
            />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Horas por Mes (1–9)</h3>
          </div>
          <div className="chart-box">
            <Bar
              data={{
                labels: Array.from({ length: 9 }, (_, i) => `Mes ${i + 1}`),
                datasets: [
                  {
                    label: 'Planificadas',
                    data: agg.monthPlanned,
                    backgroundColor: 'rgba(245, 158, 11, 0.35)',
                    borderColor: c.amber,
                    borderWidth: 1,
                    borderRadius: 4
                  },
                  {
                    label: 'Reales',
                    data: agg.monthActual,
                    backgroundColor: c.blue,
                    borderRadius: 4
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: c.text } } },
                scales: {
                  x: { ticks: { color: c.text }, grid: { display: false } },
                  y: { ticks: { color: c.text }, grid: { color: c.grid }, beginAtZero: true }
                }
              }}
            />
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Tiempo por Tecnología</h3>
          </div>
          <div className="chart-box">
            <Doughnut
              data={{
                labels: techLabels.length ? techLabels : ['Sin sesiones registradas'],
                datasets: [
                  {
                    data: techVals.length ? techVals : [1],
                    backgroundColor: techVals.length
                      ? techLabels.map((_, i) => palette[i % palette.length])
                      : [c.grid],
                    borderWidth: 0
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'right', labels: { color: c.text } } }
              }}
            />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Evolución de Productividad Diaria vs Objetivo</h3>
          </div>
          <div className="chart-box">
            <Line
              data={{
                labels: prodLabels,
                datasets: [
                  {
                    label: 'Horas diarias (últimos 14 días)',
                    data: prodValues,
                    borderColor: c.cyan,
                    backgroundColor: 'rgba(6, 182, 212, 0.15)',
                    fill: true,
                    tension: 0.3
                  },
                  {
                    label: `Objetivo (${agg.dailyTarget}h/día)`,
                    data: Array(prodLabels.length).fill(agg.dailyTarget),
                    borderColor: c.rose,
                    borderDash: [6, 6],
                    pointRadius: 0,
                    fill: false
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { labels: { color: c.text } } },
                scales: {
                  x: { ticks: { color: c.text, maxRotation: 0, autoSkip: true }, grid: { display: false } },
                  y: { ticks: { color: c.text }, grid: { color: c.grid }, beginAtZero: true }
                }
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}
