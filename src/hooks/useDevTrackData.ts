import { useEffect, useState } from 'react';
import { DevTrackState } from '@/types/devtrack';
import { createSeedState, fetchDevTrackState, saveLocalFallback } from '@/lib/devtrackService';

export function useDevTrackData(onLoaded: (settings: DevTrackState['settings']) => void) {
  const [state, setState] = useState<DevTrackState>(() => createSeedState());
  const [loading, setLoading] = useState(true);
  const [dbSource, setDbSource] = useState<'supabase' | 'local'>('local');

  // Carga inicial desde Supabase
  useEffect(() => {
    let active = true;
    fetchDevTrackState().then(({ state: loaded, source }) => {
      if (!active) return;
      setState(loaded);
      setDbSource(source);
      onLoaded(loaded.settings);
      document.documentElement.setAttribute('data-theme', loaded.settings.theme || 'dark');
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  // Sincronizar tema con <html data-theme="...">
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.settings.theme || 'dark');
  }, [state.settings.theme]);

  const persistLocal = (next: DevTrackState) => {
    setState(next);
    saveLocalFallback(next);
  };

  return { state, setState, persistLocal, loading, dbSource };
}
