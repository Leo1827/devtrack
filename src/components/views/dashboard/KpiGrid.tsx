import { CalendarCheck, CheckCircle2, Clock, Flame, Hourglass, Layers, Target, TrendingUp } from 'lucide-react';
import type { computeMetrics } from '@/lib/metrics';

interface KpiGridProps {
  metrics: ReturnType<typeof computeMetrics>;
}

export default function KpiGrid({ metrics }: KpiGridProps) {
  return (
    <section className="grid-kpi" aria-label="Indicadores principales">
      <div className="kpi-card">
        <div className="kpi-top">
          <span>Progreso General</span>
          <TrendingUp size={16} />
        </div>
        <div className="kpi-value">{metrics.progressPct}%</div>
        <div className="kpi-sub">
          {metrics.completedActivities} de {metrics.totalActivities} actividades
        </div>
      </div>
      <div className="kpi-card">
        <div className="kpi-top">
          <span>Días Transcurridos</span>
          <CalendarCheck size={16} />
        </div>
        <div className="kpi-value">{metrics.elapsedDays}</div>
        <div className="kpi-sub">Inicio: {metrics.startDate}</div>
      </div>
      <div className="kpi-card">
        <div className="kpi-top">
          <span>Días Restantes</span>
          <Hourglass size={16} />
        </div>
        <div className="kpi-value">{metrics.remainingDays}</div>
        <div className="kpi-sub">Meta: {metrics.endDate}</div>
      </div>
      <div className="kpi-card">
        <div className="kpi-top">
          <span>Semanas Completadas</span>
          <Layers size={16} />
        </div>
        <div className="kpi-value">{metrics.completedWeeks} / 36</div>
        <div className="kpi-sub">Mes actual: Mes {metrics.currentMonth} de 9</div>
      </div>
      <div className="kpi-card">
        <div className="kpi-top">
          <span>Actividades Completadas</span>
          <CheckCircle2 size={16} />
        </div>
        <div className="kpi-value">{metrics.completedActivities}</div>
        <div className="kpi-sub">{metrics.pendingActivities} pendientes en ruta</div>
      </div>
      <div className="kpi-card">
        <div className="kpi-top">
          <span>Horas Acumuladas</span>
          <Clock size={16} />
        </div>
        <div className="kpi-value">{metrics.accumulatedHours}h</div>
        <div className="kpi-sub">Objetivo total: {metrics.targetHours}h</div>
      </div>
      <div className="kpi-card">
        <div className="kpi-top">
          <span>Racha de Estudio</span>
          <Flame size={16} />
        </div>
        <div className="kpi-value">{metrics.streak} d</div>
        <div className="kpi-sub">Días consecutivos activos</div>
      </div>
      <div className="kpi-card">
        <div className="kpi-top">
          <span>Meta Diaria</span>
          <Target size={16} />
        </div>
        <div className="kpi-value">{metrics.dailyTargetHours}h</div>
        <div className="kpi-sub">{metrics.studyDays.length} días/semana</div>
      </div>
    </section>
  );
}
