import { DevTrackState } from '@/types/devtrack';
import { upsertSettingsDB } from '@/lib/devtrackService';

export function useTheme(
  state: DevTrackState,
  persistLocal: (next: DevTrackState) => void
) {
  const toggleTheme = async () => {
    const nextTheme = state.settings.theme === 'light' ? 'dark' : 'light';
    const nextSettings = { ...state.settings, theme: nextTheme as 'dark' | 'light' };
    persistLocal({ ...state, settings: nextSettings });
    await upsertSettingsDB(nextSettings);
  };

  return { toggleTheme };
}
