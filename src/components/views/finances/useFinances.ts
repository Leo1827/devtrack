import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { getTodayISO } from '@/lib/metrics';

export type MovementType = 'ingreso' | 'egreso';
export interface Movement { id: string; type: MovementType; amount: number; category: string; date: string; note: string; debtId?: string; n?: number | null }
export interface Debt { id: string; name: string; creditor: string; total: number; installment: number; installments: number; paidBefore: number; dueDate: string; date: string }
export interface FinanceData { movements: Movement[]; debts: Debt[]; budgets: Record<string, number> }
export interface Installment { n: number; due: string; amount: number; status: 'pagada' | 'vencida' | 'pendiente'; movementId?: string }

export const INCOME_CATEGORIES = ['Salario', 'Freelance', 'Otros ingresos'];
export const EXPENSE_CATEGORIES = ['Vivienda', 'Alimentación', 'Transporte', 'Servicios', 'Estudio', 'Salud', 'Ocio', 'Deudas', 'Otros'];
const BUDGET_KEY = 'mileer-devtrack-finanzas';

export const money = (n: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);
export const sumOf = (list: Movement[], type: MovementType) =>
  list.filter((m) => m.type === type).reduce((a, m) => a + m.amount, 0);
export const paidOf = (data: FinanceData, debtId: string, untilMonth = '9999-99') => {
  const d = data.debts.find((x) => x.id === debtId);
  if (!d) return 0;
  const paid = data.movements.filter((m) => m.debtId === debtId && m.date.slice(0, 7) <= untilMonth).reduce((a, m) => a + m.amount, 0);
  return Math.min(d.total, d.paidBefore * d.installment + paid);
};

const addMonths = (iso: string, k: number) => {
  const [y, m, d] = iso.split('-').map(Number);
  const last = new Date(Date.UTC(y, m + k, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + k, Math.min(d, last))).toISOString().slice(0, 10);
};

// Misma regla de la función pay_installment: los abonos sin número cubren las primeras cuotas
export function scheduleOf(data: FinanceData, d: Debt): Installment[] {
  let credit = data.movements.filter((m) => m.debtId === d.id && m.n == null).reduce((a, m) => a + m.amount, 0);
  const today = getTodayISO();
  return Array.from({ length: d.installments }, (_, i) => {
    const n = i + 1;
    const due = addMonths(d.dueDate, n - d.paidBefore - 1);
    let amount = n < d.installments ? d.installment : d.total - d.installment * (d.installments - 1);
    const payment = data.movements.find((m) => m.debtId === d.id && m.n === n);
    if (n <= d.paidBefore || payment) return { n, due, amount: payment?.amount ?? amount, status: 'pagada' as const, movementId: payment?.id };
    const covered = Math.max(0, Math.min(amount, credit));
    credit -= d.installment;
    amount -= covered;
    return { n, due, amount, status: amount <= 0 ? 'pagada' as const : due < today ? 'vencida' as const : 'pendiente' as const };
  });
}

async function fetchAll(table: string): Promise<any[]> {
  const rows: any[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase!.from(table).select('*').order('id').range(from, from + 999);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < 1000) return rows;
  }
}

const readStored = () => {
  try { return JSON.parse(localStorage.getItem(BUDGET_KEY) || '{}'); } catch { return {}; }
};

export function useFinances() {
  const [data, setData] = useState<FinanceData>(() => ({ movements: [], debts: [], budgets: typeof window === 'undefined' ? {} : readStored().budgets || {} }));
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(!supabase);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data: s }) => { setUserId(s.session?.user.id ?? null); setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setUserId(session?.user.id ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  const reload = useCallback(async () => {
    try {
      const [movs, debts, pays] = await Promise.all([fetchAll('movements'), fetchAll('debts'), fetchAll('debt_payments')]);
      const byId = new Map(pays.map((p) => [p.id, p]));
      setData((prev) => ({
        ...prev,
        movements: movs.map((m) => ({ ...m, amount: Number(m.amount), debtId: byId.get(m.id)?.debt_id, n: byId.get(m.id)?.n })),
        debts: debts.map((d) => ({
          id: d.id, name: d.name, creditor: d.creditor, total: Number(d.total), installment: Number(d.installment),
          installments: d.installments, paidBefore: d.paid_before, dueDate: d.due_date, date: d.created_at.slice(0, 10)
        }))
      }));
      setError('');
    } catch (e: any) {
      setError(`No se pudieron cargar tus finanzas: ${e.message}`);
    }
  }, []);

  useEffect(() => {
    if (userId) reload();
    else setData((prev) => ({ ...prev, movements: [], debts: [] }));
  }, [userId, reload]);

  // Ejecuta una escritura, muestra el error si lo hay y vuelve a leer
  const run = async (action: () => PromiseLike<{ error: any }>) => {
    if (busy) return false;
    setBusy(true);
    const { error: failed } = await action();
    if (!failed) await reload();
    setError(failed ? failed.message : '');
    setBusy(false);
    return !failed;
  };

  return {
    data, userId, ready, error, busy,
    addMovement: (m: Omit<Movement, 'id' | 'debtId' | 'n'>) => run(() => supabase!.from('movements').insert(m)),
    removeMovement: (id: string) => run(() => supabase!.from('movements').delete().eq('id', id)),
    addDebt: (d: Omit<Debt, 'id' | 'date' | 'installments'>) =>
      run(() => supabase!.from('debts').insert({
        name: d.name, creditor: d.creditor, total: d.total, installment: d.installment,
        installments: Math.ceil(d.total / d.installment), paid_before: d.paidBefore, due_date: d.dueDate
      })),
    removeDebt: (id: string) => run(() => supabase!.from('debts').delete().eq('id', id)),
    payInstallment: (debtId: string, n: number, date = getTodayISO()) =>
      run(() => supabase!.rpc('pay_installment', { p_debt: debtId, p_n: n, p_date: date })),
    setBudget: (category: string, value: number) => {
      const budgets = { ...data.budgets };
      if (value > 0) budgets[category] = value; else delete budgets[category];
      setData({ ...data, budgets });
      localStorage.setItem(BUDGET_KEY, JSON.stringify({ ...readStored(), budgets }));
    }
  };
}

export type Finances = ReturnType<typeof useFinances>;
