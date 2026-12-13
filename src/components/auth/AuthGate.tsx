'use client';

import { FormEvent, ReactNode, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export const SESSION_MS = 6 * 60 * 60 * 1000;

// Hora real del inicio de sesión (claim "amr" del token): no cambia al refrescarlo
function signedInAt(token: string): number {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.amr[0].timestamp * 1000;
  } catch {
    return 0;
  }
}

export const signOut = () => supabase?.auth.signOut({ scope: 'local' });

export default function AuthGate({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<'cargando' | 'fuera' | 'dentro'>(supabase ? 'cargando' : 'dentro');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setToken(data.session?.access_token ?? null);
      if (!data.session) setStatus('fuera');
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setToken(session?.access_token ?? null);
      if (!session) setStatus('fuera');
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Comprueba con la base de datos que este usuario está autorizado y vigila las 6 horas
  useEffect(() => {
    if (!supabase || !token) return;
    const expired = () => Date.now() - signedInAt(token) >= SESSION_MS;
    if (expired()) {
      setError('Tu sesión de 6 horas terminó. Entra de nuevo.');
      signOut();
      return;
    }
    supabase.rpc('has_access').then(({ data, error: failed }) => {
      if (data === true) {
        setError('');
        setStatus('dentro');
      } else {
        setError(failed ? 'No se pudo verificar el acceso. Revisa que ejecutaste security.sql.' : 'Este usuario no está autorizado.');
        signOut();
      }
    });
    const timer = setInterval(() => {
      if (expired()) {
        setError('Tu sesión de 6 horas terminó. Entra de nuevo.');
        signOut();
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [token]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError('');
    const { error: failed } = await supabase!.auth.signInWithPassword({ email: email.trim(), password });
    if (failed) setError('Correo o contraseña incorrectos.');
    setPassword('');
    setSending(false);
  };

  if (status === 'dentro') return <>{children}</>;

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 16 }}>
      <div className="card" style={{ width: '100%', maxWidth: 380 }}>
        {status === 'cargando' ? (
          <div className="empty-state">Verificando sesión…</div>
        ) : (
          <form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
            <h1 className="card-title">Mileer DevTrack</h1>
            <span className="activity-sub">Inicia sesión para continuar</span>
            <input className="form-control" type="email" aria-label="Correo" placeholder="Correo" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input className="form-control" type="password" aria-label="Contraseña" placeholder="Contraseña" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button className="btn btn-primary" disabled={sending}>{sending ? 'Entrando…' : 'Entrar'}</button>
            {error && <span role="alert" style={{ color: 'var(--danger)' }}>{error}</span>}
          </form>
        )}
      </div>
    </div>
  );
}
