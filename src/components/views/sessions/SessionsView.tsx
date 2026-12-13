import { DevTrackState } from '@/types/devtrack';
import type { useStudyTimer } from '@/hooks/useStudyTimer';
import type { useManualSessionForm } from './useManualSessionForm';
import StudyTimerCard from './StudyTimerCard';
import ManualSessionForm from './ManualSessionForm';
import SessionHistory from './SessionHistory';

interface SessionsViewProps {
  state: DevTrackState;
  timer: ReturnType<typeof useStudyTimer>;
  form: ReturnType<typeof useManualSessionForm>;
}

export default function SessionsView({ state, timer, form }: SessionsViewProps) {
  return (
    <>
      <div className="grid-2">
        <StudyTimerCard
          activities={state.activities}
          activityId={state.timer.activityId}
          elapsedMs={timer.elapsedMs}
          timerNotes={timer.timerNotes}
          setTimerNotes={timer.setTimerNotes}
          onSelectActivity={timer.selectTimerActivity}
          onStart={timer.startTimer}
          onPause={timer.pauseTimer}
          onSave={timer.finishAndSaveTimerSession}
          onReset={timer.resetTimer}
        />
        <ManualSessionForm activities={state.activities} form={form} />
      </div>

      <SessionHistory sessions={state.sessions} />
    </>
  );
}
