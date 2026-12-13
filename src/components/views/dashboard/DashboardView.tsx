import { DevTrackState } from '@/types/devtrack';
import type { computeMetrics } from '@/lib/metrics';
import { DashboardChartsGrid } from '@/components/charts/Charts';
import KpiGrid from './KpiGrid';
import ContinueLearningCard from './ContinueLearningCard';
import UpcomingActivitiesCard from './UpcomingActivitiesCard';
import RecentActivity from './RecentActivity';

interface DashboardViewProps {
  state: DevTrackState;
  metrics: ReturnType<typeof computeMetrics>;
  todayISO: string;
  onStartSession: (activityId: string) => void;
  onToggleComplete: (activityId: string) => void;
  onOpenActivity: (activityId: string) => void;
  onViewRoadmap: () => void;
}

export default function DashboardView({ state, metrics, todayISO, onStartSession, onToggleComplete, onOpenActivity, onViewRoadmap }: DashboardViewProps) {
  return (
    <>
      <KpiGrid metrics={metrics} />

      <section className="grid-2">
        <ContinueLearningCard
          metrics={metrics}
          onStartSession={onStartSession}
          onToggleComplete={onToggleComplete}
          onOpenActivity={onOpenActivity}
        />
        <UpcomingActivitiesCard
          metrics={metrics}
          todayISO={todayISO}
          onViewRoadmap={onViewRoadmap}
          onOpenActivity={onOpenActivity}
        />
      </section>

      <DashboardChartsGrid state={state} />

      <RecentActivity metrics={metrics} />
    </>
  );
}
