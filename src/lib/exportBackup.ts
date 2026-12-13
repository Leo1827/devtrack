import { DevTrackState } from '@/types/devtrack';

export const exportBackupJSON = (state: DevTrackState) => {
  const payload = {
    app: 'MILEER DEVTRACK',
    exportedAt: new Date().toISOString(),
    data: state
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mileer-devtrack-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
};
