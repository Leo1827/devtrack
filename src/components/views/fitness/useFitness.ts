import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { getTodayISO } from '@/lib/metrics';

export interface Exercise { name: string; detail: string }
export interface Routine { id: string; name: string; days: number[]; exercises: Exercise[] }
export interface Workout { id: string; routine_id: string | null; routine_name: string; date: string; done: string[]; completed: boolean }

const toExercise = (e: any): Exercise => (typeof e === 'string' ? { name: e, detail: '' } : { name: e?.name ?? '', detail: e?.detail ?? '' });

export function useFitness() {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [water, setWater] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const today = getTodayISO();

  const reload = useCallback(async () => {
    if (!supabase) return;
    const [r, w, a] = await Promise.all([
      supabase.from('fit_routines').select('*').order('created_at'),
      supabase.from('fit_workouts').select('*').order('date', { ascending: false }).limit(400),
      supabase.from('fit_water').select('glasses').eq('date', today).maybeSingle()
    ]);
    const failed = r.error || w.error || a.error;
    if (failed) return setError(failed.message);
    setRoutines((r.data || []).map((x: any) => ({ ...x, exercises: Array.isArray(x.exercises) ? x.exercises.map(toExercise) : [] })));
    setWorkouts(w.data || []);
    setWater(a.data?.glasses ?? 0);
  }, [today]);

  useEffect(() => { reload(); }, [reload]);

  const run = async (action: () => PromiseLike<{ error: any }>) => {
    if (!supabase || busy) return false;
    setBusy(true);
    const { error: failed } = await action();
    if (!failed) await reload();
    setError(failed ? failed.message : '');
    setBusy(false);
    return !failed;
  };

  return {
    routines, workouts, water, error, busy, today,
    setGlasses: (glasses: number) =>
      run(() => supabase!.from('fit_water').upsert({ date: today, glasses: Math.max(0, Math.min(30, glasses)) }, { onConflict: 'user_id,date' })),
    addRoutine: (r: Omit<Routine, 'id'>) => run(() => supabase!.from('fit_routines').insert(r)),
    removeRoutine: (id: string) =>
      run(async () => {
        // El historial se conserva: primero se desvincula de la rutina
        const unlinked = await supabase!.from('fit_workouts').update({ routine_id: null }).eq('routine_id', id);
        return unlinked.error ? unlinked : supabase!.from('fit_routines').delete().eq('id', id);
      }),
    toggleExercise: (routine: Routine, name: string) => {
      const current = workouts.find((w) => w.routine_id === routine.id && w.date === today);
      const done = current?.done.includes(name) ? current.done.filter((x) => x !== name) : [...(current?.done || []), name];
      const row = { routine_id: routine.id, routine_name: routine.name, date: today, done, completed: routine.exercises.every((e) => done.includes(e.name)) };
      return run(() => (current ? supabase!.from('fit_workouts').update(row).eq('id', current.id) : supabase!.from('fit_workouts').insert(row)));
    }
  };
}
