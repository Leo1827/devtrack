import { Activity as ActivityIcon, Award, Clock, Flame } from 'lucide-react';
import { DevTrackState } from '@/types/devtrack';
import type { computeMetrics } from '@/lib/metrics';
import { StatisticsChartsGrid } from '@/components/charts/Charts';

interface StatisticsViewProps {
  state: DevTrackState;
  metrics: ReturnType<typeof computeMetrics>;
}

export default function StatisticsView({ state, metrics }: StatisticsViewProps) {
  return (
    <>
      <div className="grid-kpi">
        <div className="kpi-card">
          <div className="kpi-top">
            <span>Cumplimiento Global</span>
            <Award size={16} />
          </div>
          <div className="kpi-value">{metrics.progressPct}%</div>
          <div className="kpi-sub">{metrics.completedActivities} completadas</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">
            <span>Horas Totales Reales</span>
            <Clock size={16} />
          </div>
          <div className="kpi-value">{metrics.accumulatedHours}h</div>
          <div className="kpi-sub">De {metrics.targetHours}h planificadas</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">
            <span>Racha Actual</span>
            <Flame size={16} />
          </div>
          <div className="kpi-value">{metrics.streak} días</div>
          <div className="kpi-sub">Constancia de estudio</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">
            <span>Sesiones Registradas</span>
            <ActivityIcon size={16} />
          </div>
          <div className="kpi-value">{state.sessions.length}</div>
          <div className="kpi-sub">Bloques de estudio</div>
        </div>
      </div>
      <StatisticsChartsGrid state={state} />
    </>
  );
}
