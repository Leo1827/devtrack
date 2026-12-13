'use client';

import React, { useState } from 'react';
import { Plus, Timer, Trash2, X } from 'lucide-react';
import { Activity } from '@/types/devtrack';
import { WEEKS_DATA } from '@/lib/seedData';
import { getTodayISO } from '@/lib/metrics';

interface NewActivityModalProps {
  presetDate?: string;
  presetWeek?: number;
  defaultStartDate: string;
  onClose: () => void;
  onSave: (payload: {
    title: string;
    week: number;
    scheduledDate: string;
    category: string;
    estimatedHours: number;
    difficulty: string;
    status: string;
    theoryTopic: string;
    practiceActivity: string;
  }) => void;
}

export function NewActivityModal({
  presetDate = '',
  presetWeek = 1,
  defaultStartDate,
  onClose,
  onSave
}: NewActivityModalProps) {
  const categories = Array.from(new Set(WEEKS_DATA.map((w) => w.category)));
  const [title, setTitle] = useState('');
  const [week, setWeek] = useState(presetWeek || 1);
  const [scheduledDate, setScheduledDate] = useState(
    presetDate || defaultStartDate || getTodayISO()
  );
  const [category, setCategory] = useState(categories[0] || 'Java Core');
  const [estimatedHours, setEstimatedHours] = useState(2.5);
  const [difficulty, setDifficulty] = useState('Intermedia');
  const [status, setStatus] = useState('Pendiente');
  const [theoryTopic, setTheoryTopic] = useState('');
  const [practiceActivity, setPracticeActivity] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title,
      week,
      scheduledDate,
      category,
      estimatedHours,
      difficulty,
      status,
      theoryTopic,
      practiceActivity
    });
    onClose();
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-container">
        <div className="modal-header">
          <h2 className="modal-title">Nueva actividad de estudio</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Cerrar modal">
            <X size={16} />
          </button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-group full">
              <label className="form-label">Título de la actividad *</label>
              <input
                className="form-control"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Implementar autenticación JWT con Spring Security"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Semana (1–36)</label>
              <input
                type="number"
                min={1}
                max={36}
                className="form-control"
                value={week}
                onChange={(e) => setWeek(Number(e.target.value))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Fecha programada</label>
              <input
                type="date"
                className="form-control"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Categoría / Tecnología</label>
              <select
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Horas estimadas</label>
              <input
                type="number"
                step={0.5}
                min={0.5}
                max={20}
                className="form-control"
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(Number(e.target.value))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Dificultad</label>
              <select
                className="form-control"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option value="Básica">Básica</option>
                <option value="Intermedia">Intermedia</option>
                <option value="Avanzada">Avanzada</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Estado</label>
              <select
                className="form-control"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="Pendiente">Pendiente</option>
                <option value="En progreso">En progreso</option>
                <option value="Completada">Completada</option>
                <option value="Requiere refuerzo">Requiere refuerzo</option>
              </select>
            </div>
            <div className="form-group full">
              <label className="form-label">Tema teórico</label>
              <input
                className="form-control"
                value={theoryTopic}
                onChange={(e) => setTheoryTopic(e.target.value)}
                placeholder="Conceptos clave a estudiar"
              />
            </div>
            <div className="form-group full">
              <label className="form-label">Actividad práctica / Ejercicio</label>
              <textarea
                className="form-control"
                value={practiceActivity}
                onChange={(e) => setPracticeActivity(e.target.value)}
                placeholder="Describe el ejercicio, código o proyecto práctico a desarrollar..."
              />
            </div>
            <div
              className="form-group full"
              style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}
            >
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                <Plus size={15} /> Guardar actividad
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

interface EditActivityModalProps {
  activity: Activity;
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<Activity>) => void;
  onDelete: (id: string) => void;
  onStartTimerFor: (id: string) => void;
}

export function EditActivityModal({
  activity,
  onClose,
  onUpdate,
  onDelete,
  onStartTimerFor
}: EditActivityModalProps) {
  const statuses = ['Pendiente', 'En progreso', 'Completada', 'Requiere refuerzo', 'Aplazada'];
  const [title, setTitle] = useState(activity.title);
  const [status, setStatus] = useState(activity.status);
  const [scheduledDate, setScheduledDate] = useState(activity.scheduledDate || '');
  const [estimatedHours, setEstimatedHours] = useState(activity.estimatedHours || 2);
  const [theoryTopic, setTheoryTopic] = useState(activity.theoryTopic || activity.topic || '');
  const [practiceActivity, setPracticeActivity] = useState(
    activity.practiceActivity || activity.description || ''
  );
  const [notes, setNotes] = useState(activity.notes || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate(activity.id, {
      title,
      status,
      scheduledDate,
      estimatedHours: Number(estimatedHours) || 2,
      theoryTopic,
      practiceActivity,
      description: practiceActivity,
      notes
    });
    onClose();
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-container">
        <div className="modal-header">
          <h2 className="modal-title">Detalle · Semana {activity.week}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Cerrar modal">
            <X size={16} />
          </button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-group full">
              <label className="form-label">Actividad</label>
              <input
                className="form-control"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Estado</label>
              <select
                className="form-control"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {statuses.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Fecha programada</label>
              <input
                type="date"
                className="form-control"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Horas estimadas</label>
              <input
                type="number"
                step={0.5}
                min={0.5}
                className="form-control"
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(Number(e.target.value))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Categoría</label>
              <input className="form-control" value={activity.category} disabled />
            </div>
            <div className="form-group full">
              <label className="form-label">Tema teórico</label>
              <input
                className="form-control"
                value={theoryTopic}
                onChange={(e) => setTheoryTopic(e.target.value)}
              />
            </div>
            <div className="form-group full">
              <label className="form-label">Práctica recomendada</label>
              <textarea
                className="form-control"
                value={practiceActivity}
                onChange={(e) => setPracticeActivity(e.target.value)}
              />
            </div>
            <div className="form-group full">
              <label className="form-label">Notas personales / Enlace de repositorio</label>
              <textarea
                className="form-control"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Apuntes, dudas o link de GitHub..."
              />
            </div>
            <div
              className="form-group full"
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                gap: 8,
                marginTop: 6
              }}
            >
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  onClose();
                  onDelete(activity.id);
                }}
              >
                <Trash2 size={15} /> Eliminar
              </button>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    onClose();
                    onStartTimerFor(activity.id);
                  }}
                >
                  <Timer size={15} /> Estudiar ahora
                </button>
                <button type="submit" className="btn btn-primary">
                  Guardar cambios
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
