import { Bell, Database, Menu, Moon, Search, Sun } from 'lucide-react';
import type { Dispatch, RefObject, SetStateAction } from 'react';
import { ViewName } from '@/types/devtrack';
import { VIEW_TITLES } from '@/config/navigation';
import type { AlertItem } from '@/hooks/useAlerts';

interface TopbarProps {
  currentView: ViewName;
  setCurrentView: (view: ViewName) => void;
  setSidebarOpen: (open: boolean) => void;
  todayISO: string;
  dbSource: 'supabase' | 'local';
  searchRef: RefObject<HTMLInputElement>;
  search: string;
  setSearch: (value: string) => void;
  alerts: AlertItem[];
  notifOpen: boolean;
  setNotifOpen: Dispatch<SetStateAction<boolean>>;
  onOpenActivity: (activityId: string) => void;
  theme: string | undefined;
  onToggleTheme: () => void;
  studentName: string;
}

export default function Topbar({ currentView, setCurrentView, setSidebarOpen, todayISO, dbSource, searchRef, search, setSearch, alerts, notifOpen, setNotifOpen, onOpenActivity, theme, onToggleTheme, studentName }: TopbarProps) {
  return (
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
            ref={searchRef}
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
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
                        onOpenActivity(al.id);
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
          onClick={onToggleTheme}
          aria-label="Cambiar tema"
          title="Alternar tema oscuro/claro"
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        <div className="user-pill" title="Perfil del estudiante">
          <div className="avatar">ML</div>
          <div className="user-meta">
            <span className="user-name">{studentName || 'Mileer León'}</span>
            <span className="user-role">Backend Track</span>
          </div>
        </div>
      </div>
    </header>
  );
}
