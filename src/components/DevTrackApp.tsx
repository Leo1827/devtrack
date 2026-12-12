'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity as ActivityIcon,
  ArrowUpRight,
  Award,
  BarChart3,
  Bell,
  BookmarkPlus,
  BookOpen,
  Calendar,
  CalendarCheck,
  CalendarClock,
  Check,
  CheckCircle,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Database,
  Download,
  Edit3,
  Flame,
  FolderGit2,
  History,
  Hourglass,
  Layers,
  LayoutDashboard,
  Map,
  Menu,
  Moon,
  Pause,
  Play,
  PlayCircle,
  Plus,
  PlusCircle,
  RotateCcw,
  Save,
  Search,
  Settings,
  Sun,
  Target,
  Terminal,
  Timer,
  TrendingUp,
  X
} from 'lucide-react';
import {
  Activity,
  DevTrackState,
  EvaluationItem,
  ResourceItem,
  StudySession,
  ViewName
} from '@/types/devtrack';
import { PHASES, WEEKS_DATA, scheduleActivities } from '@/lib/seedData';
import { computeMetrics, formatDurationHMS, getTodayISO } from '@/lib/metrics';
import {
  createSeedState,
  deleteActivityDB,
  fetchDevTrackState,
  insertEvaluationDB,
  insertResourceDB,
  insertSessionDB,
  resetDatabaseWithSeed,
  saveLocalFallback,
  updateProjectStatusDB,
  upsertActivityDB,
  upsertManyActivitiesDB,
  upsertSettingsDB,
  upsertTimerDB
} from '@/lib/devtrackService';
import { DashboardChartsGrid, StatisticsChartsGrid } from './Charts';
import CalendarSection from './CalendarSection';
import { EditActivityModal, NewActivityModal } from './Modals';

interface ToastItem {
  id: number;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

const VIEW_TITLES: Record<ViewName, string> = {
  dashboard: 'Dashboard',
  roadmap: 'Mi cronograma',
  calendar: 'Calendario',
  activities: 'Actividades',
  sessions: 'Sesiones de estudio',
  projects: 'Proyectos',
  evaluations: 'Evaluaciones',
  statistics: 'Estadísticas',
  resources: 'Recursos',
  settings: 'Configuración'
};

export default function DevTrackApp() {
  const [state, setState] = useState<DevTrackState>(() => createSeedState());
  const [loading, setLoading] = useState(true);
  const [dbSource, setDbSource] = useState<'supabase' | 'local'>('local');
  const [currentView, setCurrentView] = useState<ViewName>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Modales
  const [newActModal, setNewActModal] = useState<{ open: boolean; date: string; week: number }>({
    open: false,
    date: '',
    week: 1
  });
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);

  // Filtros UI
  const [openWeeks, setOpenWeeks] = useState<Set<number>>(new Set([1, 2]));
  const [roadmapPhase, setRoadmapPhase] = useState('all');
  const [roadmapSearch, setRoadmapSearch] = useState('');
  const [actPhase, setActPhase] = useState('all');
  const [actStatus, setActStatus] = useState('all');
  const [actCategory, setActCategory] = useState('all');
  const [actSearch, setActSearch] = useState('');

  // Cronómetro
  const [elapsedMs, setElapsedMs] = useState(0);
  const [timerNotes, setTimerNotes] = useState('');

  // Formularios controlados
  const [manualSesAct, setManualSesAct] = useState('');
  const [manualSesDate, setManualSesDate] = useState(() => getTodayISO());
  const [manualSesMins, setManualSesMins] = useState(90);
  const [manualSesLearned, setManualSesLearned] = useState('');

  const [evalTopic, setEvalTopic] = useState('');
  const [evalScore, setEvalScore] = useState(85);
  const [evalDate, setEvalDate] = useState(() => getTodayISO());
  const [evalNotes, setEvalNotes] = useState('');

  const [resTitle, setResTitle] = useState('');
  const [resCat, setResCat] = useState('Spring Boot');
  const [resUrl, setResUrl] = useState('');
  const [resNotes, setResNotes] = useState('');

  const [setStudentName, setSetStudentName] = useState('Mileer León');
  const [setDailyHours, setSetDailyHours] = useState(2.5);
  const [setStartDate, setSetStartDate] = useState('2026-12-12');
  const [setEndDate, setSetEndDate] = useState('2027-08-20');
  const [setStudyDays, setSetStudyDays] = useState<number[]>([1, 2, 3, 4, 5, 6]);

  const globalSearchRef = useRef<HTMLInputElement>(null);

  const showToast = (message: string, type: ToastItem['type'] = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  // Carga inicial desde Supabase
  useEffect(() => {
    let active = true;
    fetchDevTrackState().then(({ state: loaded, source }) => {
      if (!active) return;
      setState(loaded);
      setDbSource(source);
      setSetStudentName(loaded.settings.studentName);
      setSetDailyHours(loaded.settings.dailyTargetHours);
      setSetStartDate(loaded.settings.startDate);
      setSetEndDate(loaded.settings.endDate);
      setSetStudyDays(loaded.settings.studyDays);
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

  // Ticker del cronómetro
  useEffect(() => {
    const calcElapsed = () => {
      const t = state.timer;
      if (t.isRunning && t.startTimestamp) {
        return (t.accumulatedMs || 0) + (Date.now() - t.startTimestamp);
      }
      return t.accumulatedMs || 0;
    };

    setElapsedMs(calcElapsed());
    if (!state.timer.isRunning) return;

    const interval = setInterval(() => {
      setElapsedMs(calcElapsed());
    }, 1000);
    return () => clearInterval(interval);
  }, [state.timer]);

  // Atajo "/" para búsqueda global
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement)?.tagName;
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag || '')) {
        e.preventDefault();
        globalSearchRef.current?.focus();
      } else if (e.key === 'Escape') {
        setNewActModal({ open: false, date: '', week: 1 });
        setEditingActivityId(null);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const persistLocal = (next: DevTrackState) => {
    setState(next);
    saveLocalFallback(next);
  };

  // ==================== ACCIONES DE TEMA Y CRONÓMETRO ====================
  const toggleTheme = async () => {
    const nextTheme = state.settings.theme === 'light' ? 'dark' : 'light';
    const nextSettings = { ...state.settings, theme: nextTheme as 'dark' | 'light' };
    persistLocal({ ...state, settings: nextSettings });
    await upsertSettingsDB(nextSettings);
  };

  const startTimer = async (activityId?: string) => {
    const nextTimer = {
      ...state.timer,
      activityId: activityId !== undefined ? activityId : state.timer.activityId,
      isRunning: true,
      startTimestamp: state.timer.isRunning ? state.timer.startTimestamp : Date.now()
    };
    persistLocal({ ...state, timer: nextTimer });
    await upsertTimerDB(nextTimer);
  };

  const pauseTimer = async () => {
    if (!state.timer.isRunning) return;
    const nextTimer = {
      ...state.timer,
      accumulatedMs: elapsedMs,
      isRunning: false,
      startTimestamp: null
    };
    persistLocal({ ...state, timer: nextTimer });
    await upsertTimerDB(nextTimer);
  };

  const resetTimer = async () => {
    const nextTimer = {
      ...state.timer,
      isRunning: false,
      startTimestamp: null,
      accumulatedMs: 0
    };
    persistLocal({ ...state, timer: nextTimer });
    await upsertTimerDB(nextTimer);
  };

  const addSessionRecord = async (payload: {
    activityId: string;
    activityTitle?: string;
    category?: string;
    date: string;
    durationMinutes: number;
    learned: string;
  }) => {
    const act = state.activities.find((a) => a.id === payload.activityId);
    const mins = Math.max(1, Number(payload.durationMinutes) || 30);
    const newSession: StudySession = {
      id: `ses-${Date.now()}`,
      activityId: act ? act.id : payload.activityId || '',
      activityTitle: payload.activityTitle || (act ? act.title : 'Estudio libre'),
      category: payload.category || (act ? act.category : 'Java Core'),
      date: payload.date || getTodayISO(),
      durationMinutes: mins,
      learned: payload.learned || '',
      createdAt: new Date().toISOString()
    };

    let updatedAct: Activity | null = null;
    const nextActivities = state.activities.map((a) => {
      if (!act || a.id !== act.id) return a;
      updatedAct = {
        ...a,
        actualHours: +((Number(a.actualHours) || 0) + mins / 60).toFixed(2),
        status: a.status === 'Pendiente' ? 'En progreso' : a.status
      };
      return updatedAct;
    });

    persistLocal({
      ...state,
      activities: nextActivities,
      sessions: [...state.sessions, newSession]
    });

    await insertSessionDB(newSession);
    if (updatedAct) await upsertActivityDB(updatedAct);
  };

  const finishAndSaveTimerSession = async () => {
    const minutes = Math.max(1, Math.round(elapsedMs / 60000));
    const act = state.activities.find((a) => a.id === state.timer.activityId);
    await addSessionRecord({
      activityId: act ? act.id : '',
      activityTitle: act ? act.title : 'Estudio libre',
      category: act ? act.category : 'Java Core',
      date: getTodayISO(),
      durationMinutes: minutes,
      learned: timerNotes.trim()
    });
    setTimerNotes('');
    await resetTimer();
    showToast(`Sesión guardada (${minutes} min)`, 'success');
  };

  // ==================== MUTACIONES ACTIVIDADES ====================
  const toggleActivityComplete = async (activityId: string) => {
    const todayISO = getTodayISO();
    let changedAct: Activity | null = null;
    const nextActivities = state.activities.map((act) => {
      if (act.id !== activityId) return act;
      const isDone = act.status === 'Completada';
      changedAct = {
        ...act,
        status: isDone ? 'Pendiente' : 'Completada',
        completedDate: isDone ? null : todayISO
      };
      return changedAct;
    });
    persistLocal({ ...state, activities: nextActivities });
    if (changedAct) await upsertActivityDB(changedAct);
  };

  const handleAddActivity = async (payload: {
    title: string;
    week: number;
    scheduledDate: string;
    category: string;
    estimatedHours: number;
    difficulty: string;
    status: string;
    theoryTopic: string;
    practiceActivity: string;
  }) => {
    const week = Math.min(36, Math.max(1, Number(payload.week) || 1));
    const phaseObj =
      PHASES.find((p) => week >= p.weeks[0] && week <= p.weeks[1]) || PHASES[0];
    const newAct: Activity = {
      id: `act-${Date.now()}`,
      phaseId: phaseObj.id,
      phaseName: phaseObj.name,
      week,
      month: Math.min(9, Math.ceil(week / 4)),
      topic: `Módulo Semana ${week}`,
      title: payload.title.trim(),
      theoryTopic: payload.theoryTopic || payload.title.trim(),
      practiceActivity: payload.practiceActivity || '',
      description: payload.practiceActivity || '',
      category: payload.category || 'Java Core',
      estimatedHours: Number(payload.estimatedHours) || 2,
      actualHours: 0,
      status: payload.status || 'Pendiente',
      priority: 'Media',
      difficulty: payload.difficulty || 'Intermedia',
      scheduledDate: payload.scheduledDate || getTodayISO(),
      completedDate: payload.status === 'Completada' ? getTodayISO() : null,
      notes: '',
      resourceUrl: '',
      customDate: true,
      sortOrder: state.activities.length + 1
    };

    persistLocal({ ...state, activities: [...state.activities, newAct] });
    setOpenWeeks((prev) => new Set(prev).add(week));
    await upsertActivityDB(newAct);
    showToast('Actividad agregada correctamente', 'success');
  };

  const handleUpdateActivity = async (activityId: string, updates: Partial<Activity>) => {
    const todayISO = getTodayISO();
    let updated: Activity | null = null;
    const nextActivities = state.activities.map((act) => {
      if (act.id !== activityId) return act;
      const nextStatus = updates.status || act.status;
      updated = {
        ...act,
        ...updates,
        completedDate: nextStatus === 'Completada' ? act.completedDate || todayISO : null
      };
      return updated;
    });
    persistLocal({ ...state, activities: nextActivities });
    if (updated) await upsertActivityDB(updated);
    showToast('Actividad actualizada', 'success');
  };

  const handleDeleteActivity = async (activityId: string) => {
    const nextActivities = state.activities.filter((a) => a.id !== activityId);
    persistLocal({ ...state, activities: nextActivities });
    await deleteActivityDB(activityId);
    showToast('Actividad eliminada', 'warning');
  };

  // ==================== MÉTRICAS Y ALERTAS ====================
  const metrics = useMemo(() => computeMetrics(state), [state]);
  const todayISO = getTodayISO();

  const alerts = useMemo(() => {
    const overdue = state.activities.filter(
      (a) => a.status !== 'Completada' && a.scheduledDate && a.scheduledDate < todayISO
    );
    const dueToday = state.activities.filter(
      (a) => a.status !== 'Completada' && a.scheduledDate === todayISO
    );
    return [
      ...dueToday.map((a) => ({
        type: 'today',
        text: `Hoy: ${a.title} (Sem ${a.week})`,
        id: a.id
      })),
      ...overdue.slice(0, 8).map((a) => ({
        type: 'overdue',
        text: `Atrasada (${a.scheduledDate}): ${a.title}`,
        id: a.id
      }))
    ];
  }, [state.activities, todayISO]);

  const editingActivity = useMemo(
    () => state.activities.find((a) => a.id === editingActivityId) || null,
    [state.activities, editingActivityId]
  );

  const navItems: { view: ViewName; label: string; icon: React.ReactNode }[] = [
    { view: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
    { view: 'roadmap', label: 'Mi cronograma', icon: <Map size={16} /> },
    { view: 'calendar', label: 'Calendario', icon: <Calendar size={16} /> },
    { view: 'activities', label: 'Actividades', icon: <CheckSquare size={16} /> },
    { view: 'sessions', label: 'Sesiones de estudio', icon: <Timer size={16} /> },
    { view: 'projects', label: 'Proyectos', icon: <FolderGit2 size={16} /> },
    { view: 'evaluations', label: 'Evaluaciones', icon: <Award size={16} /> },
    { view: 'statistics', label: 'Estadísticas', icon: <BarChart3 size={16} /> },
    { view: 'resources', label: 'Recursos', icon: <BookOpen size={16} /> },
    { view: 'settings', label: 'Configuración', icon: <Settings size={16} /> }
  ];

  const exportBackupJSON = () => {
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

  return (
    <div className="app-shell">
      {/* Backdrop móvil */}
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Navegación principal">
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-logo">
              <Terminal size={18} />
            </div>
            <div className="brand-text">
              <span className="brand-name">Mileer DevTrack</span>
              <span className="brand-sub">Java &amp; Spring Boot</span>
            </div>
          </div>
          <button
            className="icon-btn mobile-only"
            onClick={() => setSidebarOpen(false)}
            aria-label="Cerrar menú"
          >
            <X size={16} />
          </button>
        </div>

        <div className="sidebar-timer-mini">
          <div className="timer-mini-info">
            <span className={`status-dot ${state.timer.isRunning ? 'running' : ''}`} />
            <span className="mono">{formatDurationHMS(elapsedMs)}</span>
          </div>
          <button
            className="btn-xs btn-ghost"
            onClick={() => setCurrentView('sessions')}
            title="Ir a sesiones"
          >
            <ArrowUpRight size={14} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.view}
              className={`nav-item ${currentView === item.view ? 'active' : ''}`}
              aria-current={currentView === item.view ? 'page' : 'false'}
              onClick={() => {
                setCurrentView(item.view);
                setSidebarOpen(false);
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="progress-compact">
            <div className="progress-compact-header">
              <span>Progreso Global</span>
              <span className="mono">{metrics.progressPct}%</span>
            </div>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{ width: `${metrics.progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </aside>

      {/* Contenido Principal */}
      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-btn mobile-only"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menú"
            >
              <Menu size={16} />
            </button>
            <div className="topbar-title-group">
              <h1 className="page-title">{VIEW_TITLES[currentView]}</h1>
              <span className="date-badge">{todayISO}</span>
              <span
                className="tag"
                title={
                  dbSource === 'supabase'
                    ? 'Sincronizado en tiempo real con Supabase'
                    : 'Configura .env.local para conectar Supabase'
                }
              >
                <Database size={11} />
                {dbSource === 'supabase' ? 'Supabase' : 'Local'}
              </span>
            </div>
          </div>

          <div className="topbar-center">
            <div className="global-search">
              <Search size={15} />
              <input
                ref={globalSearchRef}
                type="search"
                value={actSearch}
                onChange={(e) => {
                  setActSearch(e.target.value);
                  if (currentView !== 'activities') setCurrentView('activities');
                }}
                placeholder="Buscar actividad, tema o tecnología..."
                autoComplete="off"
              />
              <kbd className="kbd-hint">/</kbd>
            </div>
          </div>

          <div className="topbar-right">
            <div className="notification-wrapper">
              <button
                className="icon-btn"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notificaciones"
              >
                <Bell size={16} />
                {alerts.length > 0 && <span className="badge-dot" />}
              </button>
              {notifOpen && (
                <div className="dropdown-panel" role="region" aria-label="Panel de notificaciones">
                  <div className="dropdown-header">
                    <span>Recordatorios y Alertas</span>
                    <span className="tag">{alerts.length}</span>
                  </div>
                  <div className="dropdown-body">
                    {alerts.length > 0 ? (
                      alerts.map((al) => (
                        <div
                          key={al.id}
                          className={`notif-item ${al.type}`}
                          style={{ cursor: 'pointer' }}
                          onClick={() => {
                            setNotifOpen(false);
                            setEditingActivityId(al.id);
                          }}
                        >
                          {al.text}
                        </div>
                      ))
                    ) : (
                      <div
                        style={{
                          padding: 12,
                          textAlign: 'center',
                          color: 'var(--text-muted)',
                          fontSize: 12
                        }}
                      >
                        Sin alertas pendientes.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              className="icon-btn"
              onClick={toggleTheme}
              aria-label="Cambiar tema"
              title="Alternar tema oscuro/claro"
            >
              {state.settings.theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>

            <div className="user-pill" title="Perfil del estudiante">
              <div className="avatar">ML</div>
              <div className="user-meta">
                <span className="user-name">{state.settings.studentName || 'Mileer León'}</span>
                <span className="user-role">Backend Track</span>
              </div>
            </div>
          </div>
        </header>

        <main className="main-content" tabIndex={-1}>
          {loading ? (
            <div className="card">
              <div className="empty-state">Cargando Mileer DevTrack desde Supabase...</div>
            </div>
          ) : (
            <>
              {/* ==================== VISTA 1: DASHBOARD ==================== */}
              {currentView === 'dashboard' && (
                <>
                  <section className="grid-kpi" aria-label="Indicadores principales">
                    <div className="kpi-card">
                      <div className="kpi-top">
                        <span>Progreso General</span>
                        <TrendingUp size={16} />
                      </div>
                      <div className="kpi-value">{metrics.progressPct}%</div>
                      <div className="kpi-sub">
                        {metrics.completedActivities} de {metrics.totalActivities} actividades
                      </div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-top">
                        <span>Días Transcurridos</span>
                        <CalendarCheck size={16} />
                      </div>
                      <div className="kpi-value">{metrics.elapsedDays}</div>
                      <div className="kpi-sub">Inicio: {metrics.startDate}</div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-top">
                        <span>Días Restantes</span>
                        <Hourglass size={16} />
                      </div>
                      <div className="kpi-value">{metrics.remainingDays}</div>
                      <div className="kpi-sub">Meta: {metrics.endDate}</div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-top">
                        <span>Semanas Completadas</span>
                        <Layers size={16} />
                      </div>
                      <div className="kpi-value">{metrics.completedWeeks} / 36</div>
                      <div className="kpi-sub">Mes actual: Mes {metrics.currentMonth} de 9</div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-top">
                        <span>Actividades Completadas</span>
                        <CheckCircle2 size={16} />
                      </div>
                      <div className="kpi-value">{metrics.completedActivities}</div>
                      <div className="kpi-sub">{metrics.pendingActivities} pendientes en ruta</div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-top">
                        <span>Horas Acumuladas</span>
                        <Clock size={16} />
                      </div>
                      <div className="kpi-value">{metrics.accumulatedHours}h</div>
                      <div className="kpi-sub">Objetivo total: {metrics.targetHours}h</div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-top">
                        <span>Racha de Estudio</span>
                        <Flame size={16} />
                      </div>
                      <div className="kpi-value">{metrics.streak} d</div>
                      <div className="kpi-sub">Días consecutivos activos</div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-top">
                        <span>Meta Diaria</span>
                        <Target size={16} />
                      </div>
                      <div className="kpi-value">{metrics.dailyTargetHours}h</div>
                      <div className="kpi-sub">{metrics.studyDays.length} días/semana</div>
                    </div>
                  </section>

                  <section className="grid-2">
                    <div className="card">
                      <div className="card-header">
                        <h2 className="card-title">
                          <PlayCircle size={17} /> Continuar aprendiendo
                        </h2>
                        <span className="tag tag-en-progreso">Siguiente paso</span>
                      </div>
                      {metrics.nextActivity ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                          <div>
                            <div
                              style={{
                                fontSize: 12,
                                color: 'var(--text-muted)',
                                marginBottom: 4
                              }}
                            >
                              Semana {metrics.nextActivity.week} · {metrics.nextActivity.phaseName}
                            </div>
                            <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 6 }}>
                              {metrics.nextActivity.title}
                            </h3>
                            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                              {metrics.nextActivity.description}
                            </p>
                          </div>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <span className="tag">{metrics.nextActivity.category}</span>
                            <span className="tag">
                              Fecha: {metrics.nextActivity.scheduledDate || 'Por programar'}
                            </span>
                            <span className="tag">Est: {metrics.nextActivity.estimatedHours}h</span>
                            <span className="tag">
                              Dificultad: {metrics.nextActivity.difficulty}
                            </span>
                          </div>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                            <button
                              className="btn btn-primary"
                              onClick={() => {
                                startTimer(metrics.nextActivity!.id);
                                setCurrentView('sessions');
                              }}
                            >
                              <Timer size={15} /> Iniciar sesión de estudio
                            </button>
                            <button
                              className="btn btn-success"
                              onClick={() => toggleActivityComplete(metrics.nextActivity!.id)}
                            >
                              <Check size={15} /> Marcar completada
                            </button>
                            <button
                              className="btn btn-secondary"
                              onClick={() => setEditingActivityId(metrics.nextActivity!.id)}
                            >
                              Detalles
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="empty-state">
                          Has completado todas las actividades del roadmap.
                        </div>
                      )}
                    </div>

                    <div className="card">
                      <div className="card-header">
                        <h2 className="card-title">
                          <CalendarClock size={17} /> Próximas actividades
                        </h2>
                        <button
                          className="btn btn-xs btn-secondary"
                          onClick={() => setCurrentView('roadmap')}
                        >
                          Ver cronograma
                        </button>
                      </div>
                      {metrics.upcomingActivities.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {metrics.upcomingActivities.map((act) => {
                            const sched = act.scheduledDate || '';
                            const isLate = Boolean(sched && sched < todayISO);
                            const statusLabel = act.status || 'Pendiente';
                            return (
                              <div
                                key={act.id}
                                className="activity-row"
                                style={{ padding: '9px 12px' }}
                              >
                                <div className="activity-info">
                                  <span
                                    className="activity-title"
                                    onClick={() => setEditingActivityId(act.id)}
                                  >
                                    {act.title}
                                  </span>
                                  <div className="activity-sub">
                                    <span>Sem {act.week}</span>
                                    <span>·</span>
                                    <span style={{ color: isLate ? 'var(--danger)' : 'inherit' }}>
                                      {sched || 'Sin fecha'}
                                      {isLate ? ' (Atrasada)' : ''}
                                    </span>
                                    <span>·</span>
                                    <span>{act.difficulty}</span>
                                  </div>
                                </div>
                                <span
                                  className={`tag tag-${statusLabel
                                    .toLowerCase()
                                    .replace(/\s+/g, '-')}`}
                                >
                                  {statusLabel}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="empty-state">Sin actividades pendientes.</div>
                      )}
                    </div>
                  </section>

                  <DashboardChartsGrid state={state} />

                  <section className="card">
                    <div className="card-header">
                      <h2 className="card-title">
                        <History size={17} /> Actividad reciente
                      </h2>
                    </div>
                    <div className="grid-2">
                      <div>
                        <h3
                          style={{
                            fontSize: 13,
                            color: 'var(--text-secondary)',
                            marginBottom: 10
                          }}
                        >
                          Últimas tareas completadas
                        </h3>
                        {metrics.recentCompleted.length > 0 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {metrics.recentCompleted.map((a) => (
                              <div
                                key={a.id}
                                className="activity-row"
                                style={{ padding: '8px 12px' }}
                              >
                                <div className="activity-info">
                                  <span className="activity-title">{a.title}</span>
                                  <span className="activity-sub">
                                    Semana {a.week} · Completada el {a.completedDate}
                                  </span>
                                </div>
                                <span className="tag tag-completada">Completada</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="empty-state">
                            Aún no hay tareas marcadas como completadas.
                          </div>
                        )}
                      </div>

                      <div>
                        <h3
                          style={{
                            fontSize: 13,
                            color: 'var(--text-secondary)',
                            marginBottom: 10
                          }}
                        >
                          Últimas sesiones de estudio
                        </h3>
                        {metrics.recentSessions.length > 0 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {metrics.recentSessions.map((s) => (
                              <div
                                key={s.id}
                                className="activity-row"
                                style={{ padding: '8px 12px' }}
                              >
                                <div className="activity-info">
                                  <span className="activity-title">
                                    {s.activityTitle || 'Estudio libre'}
                                  </span>
                                  <span className="activity-sub">
                                    {s.date} · {((Number(s.durationMinutes) || 0) / 60).toFixed(2)}h
                                    ({Number(s.durationMinutes) || 0} min)
                                  </span>
                                </div>
                                <span className="tag">{s.category || 'General'}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="empty-state">
                            No hay sesiones de estudio registradas todavía.
                          </div>
                        )}
                      </div>
                    </div>
                  </section>
                </>
              )}

              {/* ==================== VISTA 2: CRONOGRAMA (ROADMAP) ==================== */}
              {currentView === 'roadmap' && (() => {
                const q = roadmapSearch.trim().toLowerCase();
                const filteredActs = state.activities.filter((a) => {
                  if (roadmapPhase !== 'all' && String(a.phaseId) !== roadmapPhase) return false;
                  if (!q) return true;
                  return (
                    a.title.toLowerCase().includes(q) ||
                    a.topic.toLowerCase().includes(q) ||
                    a.category.toLowerCase().includes(q) ||
                    (a.practiceActivity || '').toLowerCase().includes(q)
                  );
                });

                const renderedWeeks = Array.from({ length: 36 }, (_, idx) => idx + 1)
                  .map((weekNum) => {
                    const weekActs = filteredActs.filter((a) => Number(a.week) === weekNum);
                    if (weekActs.length === 0) return null;

                    const weekMeta = WEEKS_DATA.find((w) => w.week === weekNum);
                    const doneCount = weekActs.filter((a) => a.status === 'Completada').length;
                    const pct = Math.round((doneCount / weekActs.length) * 100);
                    const isOpen = openWeeks.has(weekNum) || Boolean(q);
                    const totalHrs = weekActs.reduce(
                      (acc, a) => acc + (Number(a.estimatedHours) || 0),
                      0
                    );

                    return (
                      <div
                        key={weekNum}
                        className={`week-accordion ${isOpen ? 'open' : ''}`}
                      >
                        <div
                          className="week-header"
                          onClick={() => {
                            setOpenWeeks((prev) => {
                              const next = new Set(prev);
                              if (next.has(weekNum)) next.delete(weekNum);
                              else next.add(weekNum);
                              return next;
                            });
                          }}
                        >
                          <div className="week-title-area">
                            <div className="week-meta-top">
                              <span className="tag tag-en-progreso">Semana {weekNum}</span>
                              <span className="tag">
                                {weekMeta?.category || weekActs[0].category}
                              </span>
                              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                {doneCount}/{weekActs.length} completadas ({pct}%) · {totalHrs}h est.
                              </span>
                            </div>
                            <strong style={{ fontSize: 14.5 }}>
                              {weekMeta?.topic || weekActs[0].topic}
                            </strong>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <button
                              type="button"
                              className="btn btn-xs btn-secondary"
                              title="Agregar actividad en esta semana"
                              onClick={(e) => {
                                e.stopPropagation();
                                setNewActModal({ open: true, date: '', week: weekNum });
                              }}
                            >
                              <Plus size={13} />
                            </button>
                            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </div>
                        </div>

                        <div className="week-body">
                          {weekActs.map((act) => (
                            <div key={act.id} className="activity-row">
                              <div className="activity-main">
                                <input
                                  type="checkbox"
                                  className="activity-check"
                                  checked={act.status === 'Completada'}
                                  onChange={() => toggleActivityComplete(act.id)}
                                />
                                <div className="activity-info">
                                  <span
                                    className={`activity-title ${
                                      act.status === 'Completada' ? 'done' : ''
                                    }`}
                                    onClick={() => setEditingActivityId(act.id)}
                                  >
                                    {act.title}
                                  </span>
                                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                                    <strong>Tema:</strong> {act.theoryTopic || act.topic}
                                  </div>
                                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                    <strong>Práctica:</strong>{' '}
                                    {act.practiceActivity || act.description}
                                  </div>
                                  <div className="activity-sub">
                                    <span>{act.scheduledDate || 'Sin fecha'}</span>
                                    <span>·</span>
                                    <span>{act.estimatedHours}h est.</span>
                                    <span>·</span>
                                    <span>Dificultad: {act.difficulty}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="activity-actions">
                                <span
                                  className={`tag tag-${act.status
                                    .toLowerCase()
                                    .replace(/\s+/g, '-')}`}
                                >
                                  {act.status}
                                </span>
                                <button
                                  className="icon-btn"
                                  title="Iniciar sesión"
                                  onClick={() => {
                                    startTimer(act.id);
                                    setCurrentView('sessions');
                                  }}
                                >
                                  <Play size={14} />
                                </button>
                                <button
                                  className="icon-btn"
                                  title="Editar"
                                  onClick={() => setEditingActivityId(act.id)}
                                >
                                  <Edit3 size={14} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })
                  .filter(Boolean);

                return (
                  <div className="card">
                    <div className="card-header">
                      <h2 className="card-title">
                        <Map size={17} /> Cronograma Completo (36 Semanas · 8 Fases)
                      </h2>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button
                          className="btn btn-xs btn-secondary"
                          onClick={() =>
                            setOpenWeeks(new Set(Array.from({ length: 36 }, (_, i) => i + 1)))
                          }
                        >
                          Expandir todas
                        </button>
                        <button
                          className="btn btn-xs btn-secondary"
                          onClick={() => setOpenWeeks(new Set())}
                        >
                          Contraer todas
                        </button>
                        <button
                          className="btn btn-xs btn-primary"
                          onClick={() => setNewActModal({ open: true, date: '', week: 1 })}
                        >
                          <Plus size={13} /> Nueva actividad
                        </button>
                      </div>
                    </div>

                    <div className="filter-bar">
                      <select
                        className="form-control"
                        value={roadmapPhase}
                        onChange={(e) => setRoadmapPhase(e.target.value)}
                      >
                        <option value="all">Todas las fases (8)</option>
                        {PHASES.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.short}
                          </option>
                        ))}
                      </select>
                      <input
                        type="search"
                        className="form-control"
                        style={{ flex: 1, minWidth: 220 }}
                        placeholder="Filtrar por tema, actividad o práctica..."
                        value={roadmapSearch}
                        onChange={(e) => setRoadmapSearch(e.target.value)}
                      />
                    </div>

                    {renderedWeeks.length > 0 ? (
                      renderedWeeks
                    ) : (
                      <div className="empty-state">
                        No hay actividades que coincidan con el filtro actual.
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* ==================== VISTA 3: CALENDARIO ==================== */}
              {currentView === 'calendar' && (
                <CalendarSection
                  state={state}
                  onToggleComplete={toggleActivityComplete}
                  onOpenActivity={(id) => setEditingActivityId(id)}
                  onOpenNewActivity={(date) =>
                    setNewActModal({ open: true, date, week: 1 })
                  }
                />
              )}

              {/* ==================== VISTA 4: ACTIVIDADES ==================== */}
              {currentView === 'activities' && (() => {
                const categories = Array.from(
                  new Set(state.activities.map((a) => a.category).filter(Boolean))
                );
                const q = actSearch.trim().toLowerCase();

                const list = state.activities.filter((a) => {
                  if (actPhase !== 'all' && String(a.phaseId) !== actPhase) return false;
                  if (actStatus !== 'all' && a.status !== actStatus) return false;
                  if (actCategory !== 'all' && a.category !== actCategory) return false;
                  if (q) {
                    const hay = `${a.title} ${a.topic} ${a.practiceActivity || ''} ${a.category}`.toLowerCase();
                    if (!hay.includes(q)) return false;
                  }
                  return true;
                });

                return (
                  <div className="card">
                    <div className="card-header">
                      <h2 className="card-title">
                        <CheckSquare size={17} /> Gestión de Actividades ({list.length} de{' '}
                        {state.activities.length})
                      </h2>
                      <button
                        className="btn btn-primary"
                        onClick={() => setNewActModal({ open: true, date: '', week: 1 })}
                      >
                        <Plus size={15} /> Agregar actividad
                      </button>
                    </div>

                    <div className="filter-bar">
                      <select
                        className="form-control"
                        value={actPhase}
                        onChange={(e) => setActPhase(e.target.value)}
                      >
                        <option value="all">Todas las fases</option>
                        {PHASES.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.short}
                          </option>
                        ))}
                      </select>
                      <select
                        className="form-control"
                        value={actStatus}
                        onChange={(e) => setActStatus(e.target.value)}
                      >
                        <option value="all">Todos los estados</option>
                        {['Pendiente', 'En progreso', 'Completada', 'Requiere refuerzo', 'Aplazada'].map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          )
                        )}
                      </select>
                      <select
                        className="form-control"
                        value={actCategory}
                        onChange={(e) => setActCategory(e.target.value)}
                      >
                        <option value="all">Todas las tecnologías</option>
                        {categories.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <input
                        type="search"
                        className="form-control"
                        style={{ flex: 1, minWidth: 210 }}
                        placeholder="Buscar por tema o práctica..."
                        value={actSearch}
                        onChange={(e) => setActSearch(e.target.value)}
                      />
                    </div>

                    {list.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {list.map((act) => (
                          <div key={act.id} className="activity-row">
                            <div className="activity-main">
                              <input
                                type="checkbox"
                                className="activity-check"
                                checked={act.status === 'Completada'}
                                onChange={() => toggleActivityComplete(act.id)}
                              />
                              <div className="activity-info">
                                <span
                                  className={`activity-title ${
                                    act.status === 'Completada' ? 'done' : ''
                                  }`}
                                  onClick={() => setEditingActivityId(act.id)}
                                >
                                  {act.title}
                                </span>
                                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                                  <strong>Tema:</strong> {act.theoryTopic || act.topic} ·{' '}
                                  <strong>Práctica:</strong>{' '}
                                  {act.practiceActivity || act.description}
                                </div>
                                <div className="activity-sub">
                                  <span>Sem {act.week}</span>
                                  <span>·</span>
                                  <span>{act.category}</span>
                                  <span>·</span>
                                  <span>{act.scheduledDate || 'Sin fecha'}</span>
                                  <span>·</span>
                                  <span>{act.estimatedHours}h est.</span>
                                </div>
                              </div>
                            </div>
                            <div className="activity-actions">
                              <span
                                className={`tag tag-${act.status
                                  .toLowerCase()
                                  .replace(/\s+/g, '-')}`}
                              >
                                {act.status}
                              </span>
                              <button
                                className="btn btn-xs btn-secondary"
                                onClick={() => setEditingActivityId(act.id)}
                              >
                                Editar
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="empty-state">
                        No se encontraron actividades con los filtros seleccionados.
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* ==================== VISTA 5: SESIONES DE ESTUDIO ==================== */}
              {currentView === 'sessions' && (
                <>
                  <div className="grid-2">
                    <div className="card">
                      <div className="card-header">
                        <h2 className="card-title">
                          <Timer size={17} /> Cronómetro de Estudio
                        </h2>
                      </div>
                      <div className="timer-hero">
                        <div className="timer-clock">{formatDurationHMS(elapsedMs)}</div>
                        <div
                          style={{
                            width: '100%',
                            maxWidth: 420,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 8
                          }}
                        >
                          <select
                            className="form-control"
                            value={state.timer.activityId || ''}
                            onChange={async (e) => {
                              const nextTimer = { ...state.timer, activityId: e.target.value };
                              persistLocal({ ...state, timer: nextTimer });
                              await upsertTimerDB(nextTimer);
                            }}
                          >
                            <option value="">-- Estudio libre / General --</option>
                            {state.activities
                              .filter((a) => a.status !== 'Completada')
                              .map((a) => (
                                <option key={a.id} value={a.id}>
                                  Sem {a.week}: {a.title}
                                </option>
                              ))}
                          </select>
                          <input
                            className="form-control"
                            value={timerNotes}
                            onChange={(e) => setTimerNotes(e.target.value)}
                            placeholder="¿Qué practicaste o aprendiste en esta sesión?"
                          />
                        </div>
                        <div className="timer-controls">
                          <button className="btn btn-primary" onClick={() => startTimer()}>
                            <Play size={15} /> Iniciar
                          </button>
                          <button className="btn btn-warning" onClick={pauseTimer}>
                            <Pause size={15} /> Pausar
                          </button>
                          <button
                            className="btn btn-success"
                            onClick={finishAndSaveTimerSession}
                          >
                            <CheckCircle size={15} /> Guardar sesión
                          </button>
                          <button className="btn btn-ghost" onClick={resetTimer}>
                            <RotateCcw size={15} /> Reiniciar
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="card">
                      <div className="card-header">
                        <h2 className="card-title">
                          <PlusCircle size={17} /> Registrar Sesión Manual
                        </h2>
                      </div>
                      <form
                        className="form-grid"
                        onSubmit={async (e) => {
                          e.preventDefault();
                          await addSessionRecord({
                            activityId: manualSesAct,
                            date: manualSesDate,
                            durationMinutes: manualSesMins,
                            learned: manualSesLearned
                          });
                          setManualSesLearned('');
                          showToast('Sesión registrada', 'success');
                        }}
                      >
                        <div className="form-group full">
                          <label className="form-label">Actividad vinculada</label>
                          <select
                            className="form-control"
                            value={manualSesAct}
                            onChange={(e) => setManualSesAct(e.target.value)}
                          >
                            <option value="">Estudio libre</option>
                            {state.activities.map((a) => (
                              <option key={a.id} value={a.id}>
                                Sem {a.week} · {a.title}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Fecha</label>
                          <input
                            type="date"
                            className="form-control"
                            value={manualSesDate}
                            onChange={(e) => setManualSesDate(e.target.value)}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Duración (minutos)</label>
                          <input
                            type="number"
                            min={5}
                            max={720}
                            className="form-control"
                            value={manualSesMins}
                            onChange={(e) => setManualSesMins(Number(e.target.value))}
                            required
                          />
                        </div>
                        <div className="form-group full">
                          <label className="form-label">Resumen de práctica / aprendizajes</label>
                          <textarea
                            className="form-control"
                            value={manualSesLearned}
                            onChange={(e) => setManualSesLearned(e.target.value)}
                            placeholder="Ej. Resolví ejercicios de Streams y Optional..."
                          />
                        </div>
                        <div
                          className="form-group full"
                          style={{ flexDirection: 'row', justifyContent: 'flex-end' }}
                        >
                          <button type="submit" className="btn btn-primary">
                            <Save size={15} /> Registrar sesión
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header">
                      <h2 className="card-title">
                        <History size={17} /> Historial de Sesiones ({state.sessions.length})
                      </h2>
                    </div>
                    {state.sessions.length > 0 ? (
                      <div className="table-responsive">
                        <table>
                          <thead>
                            <tr>
                              <th>Fecha</th>
                              <th>Actividad / Tema</th>
                              <th>Categoría</th>
                              <th>Duración</th>
                              <th>Aprendizaje</th>
                            </tr>
                          </thead>
                          <tbody>
                            {[...state.sessions].reverse().map((s) => (
                              <tr key={s.id}>
                                <td className="mono">{s.date}</td>
                                <td>
                                  <strong>{s.activityTitle || 'Estudio libre'}</strong>
                                </td>
                                <td>
                                  <span className="tag">{s.category || 'General'}</span>
                                </td>
                                <td className="mono">
                                  {s.durationMinutes} min ({(s.durationMinutes / 60).toFixed(2)}h)
                                </td>
                                <td>{s.learned || '—'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="empty-state">
                        Aún no hay sesiones registradas. Usa el cronómetro o el registro manual.
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* ==================== VISTA 6: PROYECTOS ==================== */}
              {currentView === 'projects' && (
                <div className="card">
                  <div className="card-header">
                    <h2 className="card-title">
                      <FolderGit2 size={17} /> Proyectos Prácticos del Roadmap (
                      {state.projects.length})
                    </h2>
                  </div>
                  <div className="grid-2">
                    {state.projects.map((p) => (
                      <div
                        key={p.id}
                        className="card"
                        style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            gap: 8
                          }}
                        >
                          <h3 style={{ fontSize: 15, fontWeight: 600 }}>{p.title}</h3>
                          <select
                            className="form-control"
                            style={{ width: 'auto', padding: '4px 8px', fontSize: 12 }}
                            value={p.status}
                            onChange={async (e) => {
                              const nextStatus = e.target.value;
                              const nextProjects = state.projects.map((item) =>
                                item.id === p.id ? { ...item, status: nextStatus } : item
                              );
                              persistLocal({ ...state, projects: nextProjects });
                              await updateProjectStatusDB(p.id, nextStatus);
                              showToast('Estado de proyecto actualizado', 'success');
                            }}
                          >
                            {['Pendiente', 'En progreso', 'Completado'].map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                        <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                          {p.description}
                        </p>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          <strong>Objetivo:</strong> {p.objectives}
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {p.technologies.map((t) => (
                            <span key={t} className="tag">
                              {t}
                            </span>
                          ))}
                        </div>
                        <ul
                          style={{
                            paddingLeft: 18,
                            fontSize: 12,
                            color: 'var(--text-secondary)'
                          }}
                        >
                          {p.tasks.map((task) => (
                            <li key={task}>{task}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ==================== VISTA 7: EVALUACIONES ==================== */}
              {currentView === 'evaluations' && (
                <div className="grid-2">
                  <div className="card">
                    <div className="card-header">
                      <h2 className="card-title">
                        <Award size={17} /> Registrar Evaluación / Autoevaluación
                      </h2>
                    </div>
                    <form
                      className="form-grid"
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const newEv: EvaluationItem = {
                          id: `eval-${Date.now()}`,
                          topic: evalTopic,
                          score: Number(evalScore) || 0,
                          date: evalDate,
                          notes: evalNotes
                        };
                        persistLocal({
                          ...state,
                          evaluations: [...state.evaluations, newEv]
                        });
                        setEvalTopic('');
                        setEvalNotes('');
                        await insertEvaluationDB(newEv);
                        showToast('Evaluación guardada', 'success');
                      }}
                    >
                      <div className="form-group full">
                        <label className="form-label">Tema o módulo evaluado *</label>
                        <input
                          className="form-control"
                          required
                          value={evalTopic}
                          onChange={(e) => setEvalTopic(e.target.value)}
                          placeholder="Ej. Spring Data JPA & Relaciones"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Puntaje / Nota (0–100)</label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          className="form-control"
                          value={evalScore}
                          onChange={(e) => setEvalScore(Number(e.target.value))}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Fecha</label>
                        <input
                          type="date"
                          className="form-control"
                          value={evalDate}
                          onChange={(e) => setEvalDate(e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group full">
                        <label className="form-label">Observaciones / Puntos a reforzar</label>
                        <textarea
                          className="form-control"
                          value={evalNotes}
                          onChange={(e) => setEvalNotes(e.target.value)}
                          placeholder="Resultados de prueba técnica, simulacro o reto práctico..."
                        />
                      </div>
                      <div
                        className="form-group full"
                        style={{ flexDirection: 'row', justifyContent: 'flex-end' }}
                      >
                        <button type="submit" className="btn btn-primary">
                          <Plus size={15} /> Guardar evaluación
                        </button>
                      </div>
                    </form>
                  </div>

                  <div className="card">
                    <div className="card-header">
                      <h2 className="card-title">
                        <ClipboardCheck size={17} /> Evaluaciones Registradas (
                        {state.evaluations.length})
                      </h2>
                    </div>
                    {state.evaluations.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {[...state.evaluations].reverse().map((ev) => (
                          <div key={ev.id} className="activity-row">
                            <div className="activity-info">
                              <span className="activity-title">{ev.topic}</span>
                              <span className="activity-sub">
                                {ev.date} · {ev.notes || 'Sin observaciones'}
                              </span>
                            </div>
                            <span
                              className={`tag ${
                                Number(ev.score) >= 80
                                  ? 'tag-completada'
                                  : 'tag-requiere-refuerzo'
                              }`}
                            >
                              {ev.score}/100
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="empty-state">No hay evaluaciones registradas aún.</div>
                    )}
                  </div>
                </div>
              )}

              {/* ==================== VISTA 8: ESTADÍSTICAS ==================== */}
              {currentView === 'statistics' && (
                <>
                  <div className="grid-kpi">
                    <div className="kpi-card">
                      <div className="kpi-top">
                        <span>Cumplimiento Global</span>
                        <Award size={16} />
                      </div>
                      <div className="kpi-value">{metrics.progressPct}%</div>
                      <div className="kpi-sub">{metrics.completedActivities} completadas</div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-top">
                        <span>Horas Totales Reales</span>
                        <Clock size={16} />
                      </div>
                      <div className="kpi-value">{metrics.accumulatedHours}h</div>
                      <div className="kpi-sub">De {metrics.targetHours}h planificadas</div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-top">
                        <span>Racha Actual</span>
                        <Flame size={16} />
                      </div>
                      <div className="kpi-value">{metrics.streak} días</div>
                      <div className="kpi-sub">Constancia de estudio</div>
                    </div>
                    <div className="kpi-card">
                      <div className="kpi-top">
                        <span>Sesiones Registradas</span>
                        <ActivityIcon size={16} />
                      </div>
                      <div className="kpi-value">{state.sessions.length}</div>
                      <div className="kpi-sub">Bloques de estudio</div>
                    </div>
                  </div>
                  <StatisticsChartsGrid state={state} />
                </>
              )}

              {/* ==================== VISTA 9: RECURSOS ==================== */}
              {currentView === 'resources' && (
                <div className="grid-2">
                  <div className="card">
                    <div className="card-header">
                      <h2 className="card-title">
                        <BookmarkPlus size={17} /> Agregar Recurso de Estudio
                      </h2>
                    </div>
                    <form
                      className="form-grid"
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const newRes: ResourceItem = {
                          id: `res-${Date.now()}`,
                          title: resTitle,
                          category: resCat || 'General',
                          url: resUrl || '#',
                          notes: resNotes
                        };
                        persistLocal({
                          ...state,
                          resources: [...state.resources, newRes]
                        });
                        setResTitle('');
                        setResUrl('');
                        setResNotes('');
                        await insertResourceDB(newRes);
                        showToast('Recurso agregado', 'success');
                      }}
                    >
                      <div className="form-group full">
                        <label className="form-label">Título *</label>
                        <input
                          className="form-control"
                          required
                          value={resTitle}
                          onChange={(e) => setResTitle(e.target.value)}
                          placeholder="Ej. Guía oficial de Spring Security"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Categoría</label>
                        <input
                          className="form-control"
                          value={resCat}
                          onChange={(e) => setResCat(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">URL *</label>
                        <input
                          type="url"
                          className="form-control"
                          required
                          value={resUrl}
                          onChange={(e) => setResUrl(e.target.value)}
                          placeholder="https://..."
                        />
                      </div>
                      <div className="form-group full">
                        <label className="form-label">Notas</label>
                        <input
                          className="form-control"
                          value={resNotes}
                          onChange={(e) => setResNotes(e.target.value)}
                          placeholder="Descripción breve del recurso"
                        />
                      </div>
                      <div
                        className="form-group full"
                        style={{ flexDirection: 'row', justifyContent: 'flex-end' }}
                      >
                        <button type="submit" className="btn btn-primary">
                          <Plus size={15} /> Agregar recurso
                        </button>
                      </div>
                    </form>
                  </div>

                  <div className="card">
                    <div className="card-header">
                      <h2 className="card-title">
                        <BookOpen size={17} /> Biblioteca de Recursos ({state.resources.length})
                      </h2>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {state.resources.map((r) => (
                        <div key={r.id} className="activity-row">
                          <div className="activity-info">
                            <a
                              href={r.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="activity-title"
                              style={{ color: 'var(--accent-primary)' }}
                            >
                              {r.title}
                            </a>
                            <span className="activity-sub">
                              {r.category} · {r.notes}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== VISTA 10: CONFIGURACIÓN ==================== */}
              {currentView === 'settings' && (
                <div className="card">
                  <div className="card-header">
                    <h2 className="card-title">
                      <Settings size={17} /> Configuración del Plan de Estudio
                    </h2>
                  </div>
                  <form
                    className="form-grid"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const nextSettings = {
                        ...state.settings,
                        studentName: setStudentName || 'Mileer León',
                        dailyTargetHours: Number(setDailyHours) || 2.5,
                        startDate: setStartDate || state.settings.startDate,
                        endDate: setEndDate || state.settings.endDate,
                        studyDays: setStudyDays.length > 0 ? setStudyDays : state.settings.studyDays
                      };
                      const rescheduled = scheduleActivities(state.activities, nextSettings);
                      persistLocal({
                        ...state,
                        settings: nextSettings,
                        activities: rescheduled
                      });
                      await upsertSettingsDB(nextSettings);
                      await upsertManyActivitiesDB(rescheduled);
                      showToast('Configuración guardada y fechas recalculadas', 'success');
                    }}
                  >
                    <div className="form-group">
                      <label className="form-label">Nombre del estudiante</label>
                      <input
                        className="form-control"
                        value={setStudentName}
                        onChange={(e) => setSetStudentName(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Meta diaria (horas)</label>
                      <input
                        type="number"
                        step={0.5}
                        min={0.5}
                        max={16}
                        className="form-control"
                        value={setDailyHours}
                        onChange={(e) => setSetDailyHours(Number(e.target.value))}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Fecha de inicio</label>
                      <input
                        type="date"
                        className="form-control"
                        value={setStartDate}
                        onChange={(e) => setSetStartDate(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Fecha límite</label>
                      <input
                        type="date"
                        className="form-control"
                        value={setEndDate}
                        onChange={(e) => setSetEndDate(e.target.value)}
                      />
                    </div>
                    <div className="form-group full">
                      <label className="form-label">Días activos de estudio</label>
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((label, idx) => (
                          <label
                            key={label}
                            className="tag"
                            style={{ cursor: 'pointer', padding: '6px 10px' }}
                          >
                            <input
                              type="checkbox"
                              checked={setStudyDays.includes(idx)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSetStudyDays((prev) => [...prev, idx].sort());
                                } else {
                                  setSetStudyDays((prev) => prev.filter((d) => d !== idx));
                                }
                              }}
                            />
                            <span>{label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div
                      className="form-group full"
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 8,
                        marginTop: 8
                      }}
                    >
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={exportBackupJSON}
                        >
                          <Download size={15} /> Exportar respaldo JSON
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={async () => {
                            const seed = createSeedState();
                            setState(seed);
                            setSetStudentName(seed.settings.studentName);
                            setSetDailyHours(seed.settings.dailyTargetHours);
                            setSetStartDate(seed.settings.startDate);
                            setSetEndDate(seed.settings.endDate);
                            setSetStudyDays(seed.settings.studyDays);
                            await resetDatabaseWithSeed(seed);
                            showToast(
                              'Cronograma restablecido con fechas actualizadas',
                              'success'
                            );
                            setCurrentView('dashboard');
                          }}
                        >
                          <RotateCcw size={15} /> Restablecer cronograma
                        </button>
                      </div>
                      <button type="submit" className="btn btn-primary">
                        <Save size={15} /> Guardar y reprogramar fechas
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Modales */}
      {newActModal.open && (
        <NewActivityModal
          presetDate={newActModal.date}
          presetWeek={newActModal.week}
          defaultStartDate={state.settings.startDate}
          onClose={() => setNewActModal({ open: false, date: '', week: 1 })}
          onSave={handleAddActivity}
        />
      )}

      {editingActivity && (
        <EditActivityModal
          activity={editingActivity}
          onClose={() => setEditingActivityId(null)}
          onUpdate={handleUpdateActivity}
          onDelete={handleDeleteActivity}
          onStartTimerFor={(id) => {
            startTimer(id);
            setCurrentView('sessions');
          }}
        />
      )}

      {/* Toasts */}
      <div className="toast-container" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
