'use client';

import React, { useMemo, useRef, useState } from 'react';
import { ViewName } from '@/types/devtrack';
import { computeMetrics, getTodayISO } from '@/lib/metrics';
import { exportBackupJSON } from '@/lib/exportBackup';

import { useActivityActions } from '@/hooks/useActivityActions';
import { useAlerts } from '@/hooks/useAlerts';
import { useDevTrackData } from '@/hooks/useDevTrackData';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useSessions } from '@/hooks/useSessions';
import { useStudyTimer } from '@/hooks/useStudyTimer';
import { useTheme } from '@/hooks/useTheme';
import { useToasts } from '@/hooks/useToasts';

import Sidebar from './layout/Sidebar';
import Topbar from './layout/Topbar';
import Toasts from './layout/Toasts';
import { EditActivityModal, NewActivityModal } from './modals/Modals';

import DashboardView from './views/dashboard/DashboardView';
import RoadmapView from './views/roadmap/RoadmapView';
import { useRoadmapFilters } from './views/roadmap/useRoadmapFilters';
import CalendarSection from './views/calendar/CalendarSection';
import ActivitiesView from './views/activities/ActivitiesView';
import { useActivityFilters } from './views/activities/useActivityFilters';
import SessionsView from './views/sessions/SessionsView';
import { useManualSessionForm } from './views/sessions/useManualSessionForm';
import ProjectsView from './views/projects/ProjectsView';
import { useProjectStatus } from './views/projects/useProjectStatus';
import EvaluationsView from './views/evaluations/EvaluationsView';
import { useEvaluationForm } from './views/evaluations/useEvaluationForm';
import StatisticsView from './views/statistics/StatisticsView';
import ResourcesView from './views/resources/ResourcesView';
import { useResourceForm } from './views/resources/useResourceForm';
import FinanceView from './views/finances/FinanceView';
import FitnessView from './views/fitness/FitnessView';
import SettingsView from './views/settings/SettingsView';
import { useSettingsForm } from './views/settings/useSettingsForm';

const CLOSED_MODAL = { open: false, date: '', week: 1 };

export default function DevTrackApp() {
  // Navegación y paneles
  const [currentView, setCurrentView] = useState<ViewName>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [newActModal, setNewActModal] = useState(CLOSED_MODAL);
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const globalSearchRef = useRef<HTMLInputElement>(null);

  // Datos y acciones
  const { toasts, showToast } = useToasts();
  const settingsForm = useSettingsForm(showToast);
  const { state, setState, persistLocal, loading, dbSource } = useDevTrackData(settingsForm.syncForm);
  const { toggleTheme } = useTheme(state, persistLocal);
  const { addSessionRecord } = useSessions(state, persistLocal);
  const timer = useStudyTimer(state, persistLocal, addSessionRecord, showToast);

  // Filtros y formularios (viven aquí para conservarse al cambiar de vista)
  const roadmapFilters = useRoadmapFilters();
  const activityFilters = useActivityFilters();
  const manualSessionForm = useManualSessionForm(addSessionRecord, showToast);
  const evaluationForm = useEvaluationForm(state, persistLocal, showToast);
  const resourceForm = useResourceForm(state, persistLocal, showToast);
  const { changeProjectStatus } = useProjectStatus(state, persistLocal, showToast);

  const { toggleActivityComplete, handleAddActivity, handleUpdateActivity, handleDeleteActivity } =
    useActivityActions(state, persistLocal, showToast, (week) =>
      roadmapFilters.setOpenWeeks((prev) => new Set(prev).add(week))
    );

  useKeyboardShortcuts(globalSearchRef, () => {
    setNewActModal(CLOSED_MODAL);
    setEditingActivityId(null);
    setNotifOpen(false);
  });

  // Datos derivados
  const metrics = useMemo(() => computeMetrics(state), [state]);
  const todayISO = getTodayISO();
  const alerts = useAlerts(state.activities, todayISO);
  const editingActivity = useMemo(
    () => state.activities.find((a) => a.id === editingActivityId) || null,
    [state.activities, editingActivityId]
  );

  const startSession = (activityId: string) => {
    timer.startTimer(activityId);
    setCurrentView('sessions');
  };

  const openNewActivity = (week: number, date = '') => setNewActModal({ open: true, date, week });

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <DashboardView
            state={state}
            metrics={metrics}
            todayISO={todayISO}
            onStartSession={startSession}
            onToggleComplete={toggleActivityComplete}
            onOpenActivity={setEditingActivityId}
            onViewRoadmap={() => setCurrentView('roadmap')}
          />
        );
      case 'roadmap':
        return (
          <RoadmapView
            activities={state.activities}
            filters={roadmapFilters}
            onToggleComplete={toggleActivityComplete}
            onOpenActivity={setEditingActivityId}
            onStartSession={startSession}
            onNewActivity={openNewActivity}
          />
        );
      case 'calendar':
        return (
          <CalendarSection
            state={state}
            onToggleComplete={toggleActivityComplete}
            onOpenActivity={setEditingActivityId}
            onOpenNewActivity={(date) => openNewActivity(1, date)}
          />
        );
      case 'activities':
        return (
          <ActivitiesView
            activities={state.activities}
            filters={activityFilters}
            onToggleComplete={toggleActivityComplete}
            onOpenActivity={setEditingActivityId}
            onNewActivity={() => openNewActivity(1)}
          />
        );
      case 'sessions':
        return <SessionsView state={state} timer={timer} form={manualSessionForm} />;
      case 'projects':
        return <ProjectsView projects={state.projects} onStatusChange={changeProjectStatus} />;
      case 'evaluations':
        return <EvaluationsView evaluations={state.evaluations} form={evaluationForm} />;
      case 'statistics':
        return <StatisticsView state={state} metrics={metrics} />;
      case 'finances':
        return <FinanceView />;
      case 'fitness':
        return <FitnessView />;
      case 'resources':
        return <ResourcesView resources={state.resources} form={resourceForm} />;
      case 'settings':
        return (
          <SettingsView
            form={settingsForm}
            onSubmit={(e) => settingsForm.saveSettings(e, state, persistLocal)}
            onResetPlan={() => settingsForm.resetPlan(setState, () => setCurrentView('dashboard'))}
            onExport={() => exportBackupJSON(state)}
          />
        );
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        currentView={currentView}
        setCurrentView={setCurrentView}
        isTimerRunning={state.timer.isRunning}
        elapsedMs={timer.elapsedMs}
        progressPct={metrics.progressPct}
      />

      {/* Contenido Principal */}
      <div className="main-wrapper">
        <Topbar
          currentView={currentView}
          setCurrentView={setCurrentView}
          setSidebarOpen={setSidebarOpen}
          todayISO={todayISO}
          dbSource={dbSource}
          searchRef={globalSearchRef}
          search={activityFilters.actSearch}
          setSearch={activityFilters.setActSearch}
          alerts={alerts}
          notifOpen={notifOpen}
          setNotifOpen={setNotifOpen}
          onOpenActivity={setEditingActivityId}
          theme={state.settings.theme}
          onToggleTheme={toggleTheme}
          studentName={state.settings.studentName}
        />

        <main className="main-content" tabIndex={-1}>
          {loading ? (
            <div className="card">
              <div className="empty-state">Cargando Mileer DevTrack desde Supabase...</div>
            </div>
          ) : (
            renderView()
          )}
        </main>
      </div>

      {/* Modales */}
      {newActModal.open && (
        <NewActivityModal
          presetDate={newActModal.date}
          presetWeek={newActModal.week}
          defaultStartDate={state.settings.startDate}
          onClose={() => setNewActModal(CLOSED_MODAL)}
          onSave={handleAddActivity}
        />
      )}

      {editingActivity && (
        <EditActivityModal
          activity={editingActivity}
          onClose={() => setEditingActivityId(null)}
          onUpdate={handleUpdateActivity}
          onDelete={handleDeleteActivity}
          onStartTimerFor={startSession}
        />
      )}

      <Toasts toasts={toasts} />
    </div>
  );
}
