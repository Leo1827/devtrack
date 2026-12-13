import { FormEvent, useState } from 'react';
import { getTodayISO } from '@/lib/metrics';
import type { SessionPayload } from '@/hooks/useSessions';
import type { ShowToast } from '@/hooks/useToasts';

export function useManualSessionForm(
  addSessionRecord: (payload: SessionPayload) => Promise<void>,
  showToast: ShowToast
) {
  const [manualSesAct, setManualSesAct] = useState('');
  const [manualSesDate, setManualSesDate] = useState(() => getTodayISO());
  const [manualSesMins, setManualSesMins] = useState(90);
  const [manualSesLearned, setManualSesLearned] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await addSessionRecord({
      activityId: manualSesAct,
      date: manualSesDate,
      durationMinutes: manualSesMins,
      learned: manualSesLearned
    });
    setManualSesLearned('');
    showToast('Sesión registrada', 'success');
  };

  return {
    manualSesAct, setManualSesAct,
    manualSesDate, setManualSesDate,
    manualSesMins, setManualSesMins,
    manualSesLearned, setManualSesLearned,
    handleSubmit
  };
}
