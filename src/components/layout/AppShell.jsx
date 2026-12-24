import React, { useState } from 'react';
import {
  Home,
  Dumbbell,
  Activity,
  Play,
  BarChart3,
  Apple,
  HeartPulse,
  Settings,
  MoreHorizontal,
  X,
  Clock3,
  ChevronRight,
} from 'lucide-react';
import { useGlobalTimers, formatTimeMMSS } from '../../hooks/useTimer';
import { useAppState } from '../../hooks/useAppState';
import PWAInstallButton from '../common/PWAInstallButton';
import OfflineIndicator from '../common/OfflineIndicator';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: Home },
  { id: 'workouts', label: 'Workout Plan', shortLabel: 'Plan', icon: Dumbbell },
  { id: 'library', label: 'Exercise Library', shortLabel: 'Library', icon: Activity },
  { id: 'workout-mode', label: 'Workout Mode', shortLabel: 'Train', icon: Play },
  { id: 'progress', label: 'Progress', shortLabel: 'Progress', icon: BarChart3 },
  { id: 'nutrition', label: 'Nutrition', shortLabel: 'Food', icon: Apple },
  { id: 'recovery', label: 'Recovery', shortLabel: 'Recovery', icon: HeartPulse },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

const MOBILE_PRIMARY_IDS = ['dashboard', 'workouts', 'library', 'progress'];

export default function AppShell({ page, onNavigate, children }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const { rest, sprint, exercise } = useGlobalTimers();
  const { activeWorkout, toast, settings } = useAppState();

  const currentNav = NAV_ITEMS.find((n) => n.id === page) || NAV_ITEMS[0];

  // Subtle floating mini-bar if a timer is actively running on another screen
  const activeTimer = rest.running
    ? { label: rest.label, value: formatTimeMMSS(rest.remaining), target: 'workout-mode' }
    : sprint.running && sprint.currentStep
    ? { label: sprint.currentStep.label, value: formatTimeMMSS(sprint.remaining), target: 'recovery' }
    : exercise.running
    ? { label: exercise.label, value: formatTimeMMSS(exercise.remaining), target: 'workout-mode' }
    : null;

  const go = (id) => {
    onNavigate(id);
    setMoreOpen(false);
  };

  return (
    <div className="app-shell">
      {/* Desktop Sidebar */}
      <aside className="sidebar" aria-label="Main navigation">
        <button type="button" className="brand" onClick={() => go('dashboard')}>
          <span className="brand-mark" aria-hidden="true">
            <Dumbbell size={20} />
          </span>
          <span className="brand-text">
            <strong>Calisthenics</strong>
            <span>Mass Builder</span>
          </span>
        </button>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-link ${active ? 'is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => go(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.id === 'workout-mode' && activeWorkout && (
                  <span className="nav-active-flag">Live</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <PWAInstallButton />
          <div className="sidebar-summary">
            <span className="muted-text">Week {settings.currentWeek} of 12</span>
            <span className="muted-text">Local & offline ready</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-left">
            <button type="button" className="mobile-brand" onClick={() => go('dashboard')}>
              Calisthenics Mass Builder
            </button>
            <div className="desktop-crumb">
              <span>Training</span>
              <ChevronRight size={14} aria-hidden="true" />
              <strong>{currentNav.label}</strong>
            </div>
          </div>

          <div className="topbar-actions">
            {activeTimer && (
              <button
                type="button"
                className="live-timer-chip"
                onClick={() => go(activeTimer.target)}
                title="Return to active timer"
              >
                <Clock3 size={14} />
                <span className="tabular">{activeTimer.value}</span>
              </button>
            )}
            <PWAInstallButton compact />
            <button
              type="button"
              className="btn-primary btn-sm"
              onClick={() => go('workout-mode')}
            >
              <Play size={14} />
              <span>{activeWorkout ? 'Resume workout' : 'Start workout'}</span>
            </button>
          </div>
        </header>

        <main className="page-viewport">
          {children}
        </main>

        <footer className="app-footer">
          <span>Calisthenics Mass Builder</span>
          <span aria-hidden="true">·</span>
          <span>12-week beginner strength & conditioning plan</span>
          <span aria-hidden="true">·</span>
          <span>Stored locally on this device</span>
        </footer>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {MOBILE_PRIMARY_IDS.map((id) => {
          const item = NAV_ITEMS.find((n) => n.id === id);
          const Icon = item.icon;
          const active = page === id;
          return (
            <button
              key={id}
              type="button"
              className={`bottom-tab ${active ? 'is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
              onClick={() => go(id)}
            >
              <Icon size={20} />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
        <button
          type="button"
          className={`bottom-tab ${!MOBILE_PRIMARY_IDS.includes(page) ? 'is-active' : ''}`}
          onClick={() => setMoreOpen(true)}
          aria-expanded={moreOpen}
          aria-label="More sections"
        >
          <MoreHorizontal size={20} />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile More Bottom Sheet */}
      {moreOpen && (
        <div className="sheet-overlay" role="presentation" onClick={() => setMoreOpen(false)}>
          <div className="bottom-sheet" role="dialog" aria-modal="true" aria-label="More navigation" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" aria-hidden="true" />
            <div className="panel-title-row">
              <h3>More sections</h3>
              <button type="button" className="icon-btn" onClick={() => setMoreOpen(false)} aria-label="Close menu">
                <X size={18} />
              </button>
            </div>
            <div className="sheet-links">
              {NAV_ITEMS.filter((n) => !MOBILE_PRIMARY_IDS.includes(n.id)).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`sheet-link ${page === item.id ? 'is-active' : ''}`}
                    onClick={() => go(item.id)}
                  >
                    <Icon size={19} />
                    <span>{item.label}</span>
                    <ChevronRight size={16} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Offline Banner */}
      <OfflineIndicator />

      {/* Subtle Toast */}
      {toast && (
        <div className={`toast-notice ${toast.tone === 'error' ? 'is-error' : ''}`} role="status" aria-live="polite">
          {toast.message}
        </div>
      )}
    </div>
  );
}
