'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  Trash2,
  Plus,
  Wallet,
  CalendarDays,
  CheckCircle2,
  Circle,
  AlertCircle,
  CreditCard,
  Sparkles,
  ChevronRight,
  Clock3,
} from 'lucide-react';

import { getTodayISO } from '@/lib/metrics';

import type { Finances, Installment } from './useFinances';
import {
  money,
  paidOf,
  scheduleOf,
} from './useFinances';

import styles from './DebtsCard.module.css';

const EMPTY = {
  name: '',
  creditor: '',
  total: '',
  installment: '',
  paidBefore: '0',
  dueDate: '',
};

const FIELDS: [
  keyof typeof EMPTY,
  string,
  string
][] = [
  ['name', 'Nombre de la deuda', 'text'],
  ['creditor', 'Entidad o acreedor', 'text'],
  ['total', 'Valor total', 'number'],
  ['installment', 'Valor de cada cuota', 'number'],
  ['paidBefore', 'Cuotas ya pagadas', 'number'],
  ['dueDate', 'Fecha de próxima cuota', 'date'],
];

export default function DebtsCard({
  finances,
}: {
  finances: Finances;
}) {
  const { data, busy } = finances;

  const [form, setForm] = useState(EMPTY);
  const [payDate, setPayDate] = useState(() => getTodayISO());

  const total = Number(form.total);
  const installmentAmount = Number(form.installment);
  const paidBefore = Number(form.paidBefore);

  const count =
    total > 0 && installmentAmount > 0
      ? Math.ceil(total / installmentAmount)
      : 0;

  const invalid =
    !form.name.trim() ||
    !form.creditor.trim() ||
    !form.dueDate ||
    !Number.isFinite(total) ||
    !Number.isFinite(installmentAmount) ||
    !Number.isFinite(paidBefore) ||
    total <= 0 ||
    installmentAmount <= 0 ||
    count < 1 ||
    count > 600 ||
    paidBefore < 0 ||
    paidBefore > count;

  const toggle = (
    name: string,
    debtId: string,
    installment: Installment
  ) => {
    if (installment.status !== 'pagada') {
      if (
        window.confirm(
          `¿Registrar el pago de la cuota ${installment.n} de ${name} por ${money(installment.amount)}?`
        )
      ) {
        finances.payInstallment(
          debtId,
          installment.n,
          payDate
        );
      }
    } else if (
      installment.movementId &&
      window.confirm(
        `¿Deshacer el pago de la cuota ${installment.n}? Se eliminará el egreso.`
      )
    ) {
      finances.removeMovement(installment.movementId);
    }
  };

  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (invalid || busy) return;

    const ok = await finances.addDebt({
      name: form.name.trim(),
      creditor: form.creditor.trim(),
      total,
      installment: installmentAmount,
      paidBefore,
      dueDate: form.dueDate,
    });

    if (ok) {
      setForm(EMPTY);
    }
  };

  const getStatus = (
    status: string
  ): 'paid' | 'overdue' | 'pending' => {
    switch (status) {
      case 'pagada':
        return 'paid';

      case 'vencida':
        return 'overdue';

      default:
        return 'pending';
    }
  };

  return (
    <section className={styles['debts-module']}>

      {/* ENCABEZADO */}

      <div className={styles['debts-heading']}>
        <div>
          <div className={styles['debts-eyebrow']}>
            <Sparkles size={14} />
            GESTIÓN FINANCIERA
          </div>

          <h2>Mis deudas</h2>

          <p>
            Controla tus compromisos y avanza hacia tu
            libertad financiera.
          </p>
        </div>

        <div className={styles['debts-counter']}>
          <CreditCard size={18} />

          <div>
            <strong>{data.debts.length}</strong>
            <span>Deudas registradas</span>
          </div>
        </div>
      </div>

      {/* FORMULARIO */}

      <div className={styles['debt-form-card']}>
        <div className={styles['debt-form-heading']}>
          <div className={styles['debt-form-icon']}>
            <Plus size={21} />
          </div>

          <div>
            <h3>Registrar nueva deuda</h3>
            <p>
              Configura el valor y el cronograma de pagos.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles['debt-fields']}>
            {FIELDS.map(([key, label, type]) => (
              <label
                key={key}
                className={styles['debt-field']}
              >
                <span>{label}</span>

                <input
                  type={type}
                  min={
                    key === 'paidBefore'
                      ? 0
                      : type === 'number'
                        ? 1
                        : undefined
                  }
                  step={
                    type === 'number'
                      ? 'any'
                      : undefined
                  }
                  placeholder={
                    type === 'date'
                      ? undefined
                      : key === 'name'
                        ? 'Ej. Crédito de motocicleta'
                        : key === 'creditor'
                          ? 'Ej. Entidad financiera'
                          : '0'
                  }
                  value={form[key]}
                  required
                  onChange={(e) =>
                    setForm({
                      ...form,
                      [key]: e.target.value,
                    })
                  }
                />
              </label>
            ))}
          </div>

          <div className={styles['debt-form-footer']}>
            <div className={styles['debt-preview']}>
              <div className={styles['debt-preview-icon']}>
                <CalendarDays size={17} />
              </div>

              <div>
                <span>Plan de pagos</span>

                <strong>
                  {count > 0
                    ? `${count} cuotas`
                    : 'Sin configurar'}
                </strong>
              </div>

              {count > 0 && (
                <span className={styles['debt-preview-tag']}>
                  {invalid
                    ? 'Revisar datos'
                    : 'Listo para crear'}
                </span>
              )}
            </div>

            <button
              type="submit"
              className={styles['debt-submit']}
              disabled={busy || invalid}
            >
              <Plus size={18} />

              {busy
                ? 'Guardando...'
                : 'Agregar deuda'}
            </button>
          </div>
        </form>
      </div>

      {/* FECHA DE REGISTRO */}

      {data.debts.length > 0 && (
        <div className={styles['debt-date-toolbar']}>
          <div>
            <CalendarDays size={18} />

            <div>
              <strong>Fecha de los pagos</strong>

              <span>
                Se utilizará al marcar una cuota como pagada.
              </span>
            </div>
          </div>

          <input
            type="date"
            value={payDate}
            onChange={(e) => setPayDate(e.target.value)}
          />
        </div>
      )}

      {/* LISTADO */}

      {data.debts.length === 0 ? (
        <div className={styles['debts-empty']}>
          <div className={styles['debts-empty-icon']}>
            <Wallet size={32} />
          </div>

          <h3>
            Tu espacio financiero comienza aquí
          </h3>

          <p>
            Todavía no tienes deudas registradas.
            Agrega tu primera deuda para comenzar a
            controlar tus cuotas y pagos.
          </p>
        </div>
      ) : (
        <div className={styles['debts-list']}>
          {data.debts.map((debt) => {
            const plan = scheduleOf(data, debt);
            const paid = paidOf(data, debt.id);

            const pct = Math.min(
              100,
              Math.max(
                0,
                Math.round(
                  (paid / Math.max(debt.total, 1)) * 100
                )
              )
            );

            const done = plan.filter(
              (c) => c.status === 'pagada'
            ).length;

            const overdue = plan.filter(
              (c) => c.status === 'vencida'
            ).length;

            const next = plan.find(
              (c) => c.status !== 'pagada'
            );

            const remaining = Math.max(
              0,
              debt.total - paid
            );

            return (
              <article
                key={debt.id}
                className={styles['debt-card']}
              >

                {/* CABECERA */}

                <div className={styles['debt-card-top']}>
                  <div className={styles['debt-identity']}>
                    <div className={styles['debt-avatar']}>
                      <CreditCard size={21} />
                    </div>

                    <div>
                      <h3>{debt.name}</h3>
                      <span>{debt.creditor}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={styles['debt-delete']}
                    aria-label={`Eliminar ${debt.name}`}
                    title="Eliminar deuda"
                    disabled={busy}
                    onClick={() => {
                      const confirmed = window.confirm(
                        `¿Eliminar "${debt.name}"? Los pagos quedan como egresos.`
                      );

                      if (confirmed) {
                        finances.removeDebt(debt.id);
                      }
                    }}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                {/* PROGRESO */}

                <div className={styles['debt-progress-section']}>
                  <div className={styles['debt-progress-info']}>
                    <div>
                      <span>Progreso de tu deuda</span>
                      <strong>{pct}%</strong>
                    </div>

                    <span>
                      {done} de {debt.installments} cuotas
                    </span>
                  </div>

                  <div
                    className={styles['debt-progress-track']}
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Progreso de pago de ${debt.name}`}
                  >
                    <div
                      className={styles['debt-progress-fill']}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* RESUMEN FINANCIERO */}

                <div className={styles['debt-financial-grid']}>
                  <div>
                    <span>Capital pagado</span>

                    <strong className={styles['debt-paid-value']}>
                      {money(paid)}
                    </strong>
                  </div>

                  <div>
                    <span>Saldo pendiente</span>

                    <strong className={styles['debt-remaining-value']}>
                      {money(remaining)}
                    </strong>
                  </div>

                  <div>
                    <span>Valor total</span>
                    <strong>{money(debt.total)}</strong>
                  </div>
                </div>

                {/* PRÓXIMA CUOTA */}

                <div
                  className={[
                    styles['debt-next'],
                    next?.status === 'vencida'
                      ? styles['is-overdue']
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div className={styles['debt-next-icon']}>
                    {next?.status === 'vencida' ? (
                      <AlertCircle size={19} />
                    ) : next ? (
                      <Clock3 size={19} />
                    ) : (
                      <CheckCircle2 size={19} />
                    )}
                  </div>

                  <div className={styles['debt-next-content']}>
                    <span>
                      {next
                        ? next.status === 'vencida'
                          ? 'Cuota vencida'
                          : 'Próximo compromiso'
                        : 'Objetivo completado'}
                    </span>

                    <strong>
                      {next
                        ? `Cuota ${next.n} · ${money(next.amount)}`
                        : '¡Deuda completamente pagada!'}
                    </strong>

                    {next && (
                      <small>
                        Fecha: {next.due}
                      </small>
                    )}
                  </div>

                  {overdue > 0 && (
                    <span className={styles['debt-overdue-count']}>
                      {overdue} vencida{overdue !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                {/* CRONOGRAMA */}

                <div className={styles['debt-schedule']}>
                  <div className={styles['debt-schedule-heading']}>
                    <div>
                      <h4>Cronograma de cuotas</h4>

                      <span>
                        Selecciona una cuota para gestionar su pago.
                      </span>
                    </div>

                    <span className={styles['debt-schedule-count']}>
                      {plan.length} cuotas
                    </span>
                  </div>

                  <div className={styles['debt-legend']}>
                    <span>
                      <i className={styles['legend-paid']} />
                      Pagadas
                    </span>

                    <span>
                      <i className={styles['legend-overdue']} />
                      Vencidas
                    </span>

                    <span>
                      <i className={styles['legend-pending']} />
                      Pendientes
                    </span>
                  </div>

                  <div className={styles['debt-installments']}>
                    {plan.map((c) => (
                      <button
                        key={c.n}
                        type="button"
                        className={[
                          styles['debt-installment'],
                          styles[getStatus(c.status)],
                        ].join(' ')}
                        disabled={busy}
                        aria-label={`Cuota ${c.n}, ${c.status}, ${money(c.amount)}. ${c.due}`}
                        aria-pressed={c.status === 'pagada'}
                        title={`Cuota ${c.n} · ${money(c.amount)} · ${c.due} · ${c.status}`}
                        onClick={() =>
                          toggle(debt.name, debt.id, c)
                        }
                      >
                        {c.status === 'pagada' ? (
                          <CheckCircle2 size={14} />
                        ) : c.status === 'vencida' ? (
                          <AlertCircle size={14} />
                        ) : (
                          <Circle size={14} />
                        )}

                        <span>{c.n}</span>
                      </button>
                    ))}
                  </div>

                  <div className={styles['debt-schedule-footer']}>
                    <span>
                      <ChevronRight size={14} />
                      Última cuota:{' '}
                      {plan[plan.length - 1]?.due ?? '—'}
                    </span>

                    <span>
                      {done === plan.length
                        ? 'Plan finalizado'
                        : `${plan.length - done} por pagar`}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}