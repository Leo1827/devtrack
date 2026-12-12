'use client';

import React, { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Activity, DevTrackState, StudySession } from '@/types/devtrack';
import { getTodayISO, parseLocalDate } from '@/lib/metrics';

interface CalendarSectionProps {
  state: DevTrackState;
  onToggleComplete: (id: string) => void;
  onOpenActivity: (id: string) => void;
  onOpenNewActivity: (date: string) => void;
}

function formatISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function CalendarSection({
  state,
  onToggleComplete,
  onOpenActivity,
  onOpenNewActivity
}: CalendarSectionProps) {
  const todayISO = getTodayISO();
  const initialRef = todayISO >= state.settings.startDate ? todayISO : state.settings.startDate;
  const initialDateObj = parseLocalDate(initialRef) || new Date(2026, 11, 12);

  const [currentYear, setCurrentYear] = useState(initialDateObj.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(initialDateObj.getMonth());
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [selectedDate, setSelectedDate] = useState(initialRef);

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];
  const weekDays = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  const actsByDate: Record<string, Activity[]> = {};
  state.activities.forEach((a) => {
    if (!actsByDate[a.scheduledDate]) actsByDate[a.scheduledDate] = [];
    actsByDate[a.scheduledDate].push(a);
  });

  const sessionsByDate: Record<string, StudySession[]> = {};
  state.sessions.forEach((s) => {
    if (!sessionsByDate[s.date]) sessionsByDate[s.date] = [];
    sessionsByDate[s.date].push(s);
  });

  const navigate = (delta: number) => {
    if (viewMode === 'month') {
      let nextM = currentMonth + delta;
      let nextY = currentYear;
      if (nextM > 11) {
        nextM = 0;
        nextY++;
      } else if (nextM < 0) {
        nextM = 11;
        nextY--;
      }
      setCurrentMonth(nextM);
      setCurrentYear(nextY);
    } else if (viewMode === 'week') {
      const d = parseLocalDate(selectedDate) || new Date();
      d.setDate(d.getDate() + delta * 7);
      setSelectedDate(formatISO(d));
      setCurrentYear(d.getFullYear());
      setCurrentMonth(d.getMonth());
    } else {
      const d = parseLocalDate(selectedDate) || new Date();
      d.setDate(d.getDate() + delta);
      setSelectedDate(formatISO(d));
      setCurrentYear(d.getFullYear());
      setCurrentMonth(d.getMonth());
    }
  };

  let headerLabel = `${monthNames[currentMonth]} ${currentYear}`;
  if (viewMode === 'week') {
    const ref = parseLocalDate(selectedDate) || new Date();
    const sunday = new Date(ref);
    sunday.setDate(ref.getDate() - ref.getDay());
    headerLabel = `Semana del ${formatISO(sunday)}`;
  } else if (viewMode === 'day') {
    headerLabel = `Detalle del día ${selectedDate}`;
  }

  const selActs = actsByDate[selectedDate] || [];
  const selSess = sessionsByDate[selectedDate] || [];
  const selObj = parseLocalDate(selectedDate) || new Date();
  const isSelRest = !state.settings.studyDays.includes(selObj.getDay());

  return (
    <>
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button className="icon-btn" onClick={() => navigate(-1)} aria-label="Anterior">
              <ChevronLeft size={16} />
            </button>
            <h2 className="card-title" style={{ minWidth: 170, justifyContent: 'center' }}>
              {headerLabel}
            </h2>
            <button className="icon-btn" onClick={() => navigate(1)} aria-label="Siguiente">
              <ChevronRight size={16} />
            </button>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className={`btn btn-xs ${viewMode === 'month' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setViewMode('month')}
            >
              Mensual
            </button>
            <button
              className={`btn btn-xs ${viewMode === 'week' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setViewMode('week')}
            >
              Semanal
            </button>
            <button
              className={`btn btn-xs ${viewMode === 'day' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setViewMode('day')}
            >
              Diaria
            </button>
          </div>
        </div>

        {viewMode === 'month' && (() => {
          const firstDay = new Date(currentYear, currentMonth, 1);
          const startOffset = firstDay.getDay();
          const cursor = new Date(currentYear, currentMonth, 1 - startOffset);

          return (
            <div className="calendar-grid">
              {weekDays.map((w) => (
                <div key={w} className="calendar-weekday">
                  {w}
                </div>
              ))}
              {Array.from({ length: 42 }).map((_, idx) => {
                const iso = formatISO(cursor);
                const inMonth = cursor.getMonth() === currentMonth;
                const isRest = !state.settings.studyDays.includes(cursor.getDay());
                const dayActs = actsByDate[iso] || [];
                const daySess = sessionsByDate[iso] || [];
                const dayNum = cursor.getDate();
                cursor.setDate(cursor.getDate() + 1);

                const cellClasses = [
                  'calendar-cell',
                  !inMonth ? 'other-month' : '',
                  isRest ? 'rest-day' : '',
                  iso === todayISO ? 'today' : '',
                  iso === selectedDate ? 'selected' : ''
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <div key={idx} className={cellClasses} onClick={() => setSelectedDate(iso)}>
                    <div className="cell-header">
                      <span>{dayNum}</span>
                      {isRest && (
                        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Descanso</span>
                      )}
                    </div>
                    <div className="cell-dots">
                      {dayActs.slice(0, 2).map((a) => {
                        const cls = a.status === 'Completada' ? 'done' : iso < todayISO ? 'late' : '';
                        return (
                          <span key={a.id} className={`dot-pill ${cls}`} title={a.title}>
                            {a.title}
                          </span>
                        );
                      })}
                      {dayActs.length > 2 && (
                        <span className="dot-pill">+{dayActs.length - 2} más</span>
                      )}
                      {daySess.length > 0 && (
                        <span className="dot-pill done">{daySess.length} ses.</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}

        {viewMode === 'week' && (() => {
          const ref = parseLocalDate(selectedDate) || new Date();
          const sunday = new Date(ref);
          sunday.setDate(ref.getDate() - ref.getDay());

          return (
            <div className="calendar-grid">
              {weekDays.map((w) => (
                <div key={w} className="calendar-weekday">
                  {w}
                </div>
              ))}
              {Array.from({ length: 7 }).map((_, idx) => {
                const iso = formatISO(sunday);
                const isRest = !state.settings.studyDays.includes(sunday.getDay());
                const dayActs = actsByDate[iso] || [];
                const dayNum = sunday.getDate();
                sunday.setDate(sunday.getDate() + 1);

                return (
                  <div
                    key={idx}
                    className={`calendar-cell ${isRest ? 'rest-day' : ''} ${
                      iso === selectedDate ? 'selected' : ''
                    }`}
                    style={{ minHeight: 160 }}
                    onClick={() => setSelectedDate(iso)}
                  >
                    <div className="cell-header">
                      <span>{dayNum}</span>
                    </div>
                    <div className="cell-dots" style={{ flexDirection: 'column' }}>
                      {dayActs.map((a) => (
                        <span
                          key={a.id}
                          className={`dot-pill ${a.status === 'Completada' ? 'done' : ''}`}
                        >
                          {a.title}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}

        {viewMode === 'day' && (
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Mostrando programación y sesiones registradas para <strong>{selectedDate}</strong> en el
            panel inferior.
          </p>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <CalendarDays size={17} /> Agenda para {selectedDate}{' '}
            {isSelRest ? '(Día de descanso)' : '(Día de estudio)'}
          </h3>
          <button
            className="btn btn-xs btn-primary"
            onClick={() => onOpenNewActivity(selectedDate)}
          >
            <Plus size={13} /> Agendar actividad
          </button>
        </div>

        <div className="grid-2">
          <div>
            <h4 style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>
              Actividades programadas ({selActs.length})
            </h4>
            {selActs.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {selActs.map((a) => (
                  <div key={a.id} className="activity-row">
                    <div className="activity-main">
                      <input
                        type="checkbox"
                        className="activity-check"
                        checked={a.status === 'Completada'}
                        onChange={() => onToggleComplete(a.id)}
                      />
                      <div className="activity-info">
                        <span
                          className={`activity-title ${a.status === 'Completada' ? 'done' : ''}`}
                          onClick={() => onOpenActivity(a.id)}
                        >
                          {a.title}
                        </span>
                        <span className="activity-sub">
                          Semana {a.week} · {a.category} · {a.estimatedHours}h
                        </span>
                      </div>
                    </div>
                    <span className={`tag tag-${a.status.toLowerCase().replace(/\s+/g, '-')}`}>
                      {a.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">No hay actividades programadas en esta fecha.</div>
            )}
          </div>

          <div>
            <h4 style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>
              Sesiones de estudio registradas ({selSess.length})
            </h4>
            {selSess.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {selSess.map((s) => (
                  <div key={s.id} className="activity-row">
                    <div className="activity-info">
                      <span className="activity-title">{s.activityTitle || 'Estudio general'}</span>
                      <span className="activity-sub">
                        {(s.durationMinutes / 60).toFixed(2)}h · {s.learned || 'Sin notas'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">Sin sesiones registradas este día.</div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
