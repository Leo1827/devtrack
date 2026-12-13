import { ArrowUpRight, Terminal, X } from 'lucide-react';
import { ViewName } from '@/types/devtrack';
import { formatDurationHMS } from '@/lib/metrics';
import { navItems } from '@/config/navigation';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  currentView: ViewName;
  setCurrentView: (view: ViewName) => void;
  isTimerRunning: boolean;
  elapsedMs: number;
  progressPct: number;
}

export default function Sidebar({ sidebarOpen, setSidebarOpen, currentView, setCurrentView, isTimerRunning, elapsedMs, progressPct }: SidebarProps) {
  return (
    <>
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
            <span className={`status-dot ${isTimerRunning ? 'running' : ''}`} />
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
              <span className="mono">{progressPct}%</span>
            </div>
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
