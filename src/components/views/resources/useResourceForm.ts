import { FormEvent, useState } from 'react';
import { DevTrackState, ResourceItem } from '@/types/devtrack';
import { insertResourceDB } from '@/lib/devtrackService';
import type { ShowToast } from '@/hooks/useToasts';

export function useResourceForm(
  state: DevTrackState,
  persistLocal: (next: DevTrackState) => void,
  showToast: ShowToast
) {
  const [resTitle, setResTitle] = useState('');
  const [resCat, setResCat] = useState('Spring Boot');
  const [resUrl, setResUrl] = useState('');
  const [resNotes, setResNotes] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const newRes: ResourceItem = {
      id: `res-${Date.now()}`,
      title: resTitle,
      category: resCat || 'General',
      url: resUrl || '#',
      notes: resNotes
    };
    persistLocal({
      ...state,
      resources: [...state.resources, newRes]
    });
    setResTitle('');
    setResUrl('');
    setResNotes('');
    await insertResourceDB(newRes);
    showToast('Recurso agregado', 'success');
  };

  return { resTitle, setResTitle, resCat, setResCat, resUrl, setResUrl, resNotes, setResNotes, handleSubmit };
}
