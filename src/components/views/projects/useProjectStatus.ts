import { DevTrackState } from '@/types/devtrack';
import { updateProjectStatusDB } from '@/lib/devtrackService';
import type { ShowToast } from '@/hooks/useToasts';

export function useProjectStatus(
  state: DevTrackState,
  persistLocal: (next: DevTrackState) => void,
  showToast: ShowToast
) {
  const changeProjectStatus = async (projectId: string, nextStatus: string) => {
    const nextProjects = state.projects.map((item) =>
      item.id === projectId ? { ...item, status: nextStatus } : item
    );
    persistLocal({ ...state, projects: nextProjects });
    await updateProjectStatusDB(projectId, nextStatus);
    showToast('Estado de proyecto actualizado', 'success');
  };

  return { changeProjectStatus };
}
