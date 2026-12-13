import { FormEvent, useState } from 'react';
import { DevTrackState, EvaluationItem } from '@/types/devtrack';
import { insertEvaluationDB } from '@/lib/devtrackService';
import { getTodayISO } from '@/lib/metrics';
import type { ShowToast } from '@/hooks/useToasts';

export function useEvaluationForm(
  state: DevTrackState,
  persistLocal: (next: DevTrackState) => void,
  showToast: ShowToast
) {
  const [evalTopic, setEvalTopic] = useState('');
  const [evalScore, setEvalScore] = useState(85);
  const [evalDate, setEvalDate] = useState(() => getTodayISO());
  const [evalNotes, setEvalNotes] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const newEv: EvaluationItem = {
      id: `eval-${Date.now()}`,
      topic: evalTopic,
      score: Number(evalScore) || 0,
      date: evalDate,
      notes: evalNotes
    };
    persistLocal({
      ...state,
      evaluations: [...state.evaluations, newEv]
    });
    setEvalTopic('');
    setEvalNotes('');
    await insertEvaluationDB(newEv);
    showToast('Evaluación guardada', 'success');
  };

  return { evalTopic, setEvalTopic, evalScore, setEvalScore, evalDate, setEvalDate, evalNotes, setEvalNotes, handleSubmit };
}
