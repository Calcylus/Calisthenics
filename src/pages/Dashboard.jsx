import React from 'react';
import {
  Play,
  ChevronRight,
  CalendarDays,
  Dumbbell,
  TrendingUp,
  CheckCircle2,
  Footprints,
  Wind,
  HeartPulse,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import heroImg from '../assets/images/hero_calisthenics_athlete_1798080887382.jpg';
import { originalPlans, weeklySchedule, getTodayPlanIndex } from '../data/originalPlans';
import { sprintPlan } from '../data/sprintPlan';
import { getPhase } from '../data/progressionRules';
import { useAppState } from '../hooks/useAppState';

export default function Dashboard({ onNavigate, onStartPlan }) {
  const { data, settings, updateSettings, migrationNotice, dismissMigrationNotice } = useAppState();
  const week = settings.currentWeek || 1;
  const phase = getPhase(week);
  const weekChecks = data?.checks?.[`week-${week}`] || [];
  const weeklyDone = weekChecks.length;
  const totalStrengthSessions = (data?.sessions || []).length;
  const totalSprints = (data?.sprints || []).length;
  const logs = data?.logs || [];

  // Calculate best clean push-up & squat & plank records honestly from real logs only
  const pushupValues = logs.map((l) => Number(l.pushups)).filter((n) => Number.isFinite(n) && n >= 0);
  const bestPushups = pushupValues.length ? Math.max(...pushupValues) : null;
  const latestPushups = logs.length ? logs[logs.length - 1].pushups : '—';

  const todayIdx = getTodayPlanIndex();
  const todaySlot = weeklySchedule[todayIdx];
  const todayPlan =
    todaySlot.planId === 'wednesday-sprint'
      ? sprintPlan
      : originalPlans.find((p) => p.id === todaySlot.planId) || originalPlans[0];

  const greetingName = settings.displayName?.trim() ? `, ${settings.displayName.trim()}` : '';

  // Next unchecked strength session this week
  const nextStrengthIdx = originalPlans.findIndex((_, i) => !weekChecks.includes(i));
  const nextStrengthPlan = nextStrengthIdx >= 0 ? originalPlans[nextStrengthIdx] : originalPlans[0];

  const recentActivity = [
    ...(data?.sessions || []).map((s) => ({
      id: s.id,
      title: s.planTitle || 'Strength workout',
      meta: `Week ${s.week} · ${s.setsCompleted || 0} sets`,
      date: new Date(s.date).toLocaleDateString(),
      timestamp: new Date(s.date).getTime(),
      kind: 'Strength',
    })),
    ...(data?.sprints || []).map((s) => ({
      id: s.id,
      title: 'Sprint conditioning',
      meta: `Week ${s.week} · ${s.repeats || 3} accelerations`,
      date: new Date(s.date).toLocaleDateString(),
      timestamp: new Date(s.date).getTime(),
      kind: 'Conditioning',
    })),
    ...logs.map((l) => ({
      id: l.id,
      title: 'Progress check-in',
      meta: `${l.pushups} push-ups${l.weight ? ` · ${l.weight} kg` : ''}`,
      date: l.date,
      timestamp: new Date(l.isoDate || l.date).getTime() || 0,
      kind: 'Record',
    })),
  ]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 5);

  return (
    <div className="page-stack">
      {migrationNotice && (
        <div className="notice-banner" role="status">
          <ShieldCheck size={18} />
          <div>
            <strong>Legacy records migrated safely</strong>
            <p className="muted-text">
              Restored {migrationNotice.weeksCount} week(s) of checkmarks and {migrationNotice.logCount} check-in(s)
              from <code>{migrationNotice.sourceKey}</code> into offline storage. Original data was preserved.
            </p>
          </div>
          <button type="button" className="btn-secondary btn-sm" onClick={dismissMigrationNotice}>
            Dismiss
          </button>
        </div>
      )}

      {/* Hero Split Banner */}
      <section className="hero-banner">
        <img
          src={heroImg}
          alt="Calisthenics athlete performing controlled push-ups"
          className="hero-bg-img"
          referrerPolicy="no-referrer"
        />
        <div className="hero-scrim" aria-hidden="true" />
        <div className="hero-content">
          <div className="meta-line hero-meta">
            <span>Week {week} of 12</span>
            <span aria-hidden="true">·</span>
            <span>{phase.name} phase</span>
            <span aria-hidden="true">·</span>
            <span>{phase.range}</span>
          </div>
          <h1>
            Welcome back{greetingName}.<br />
            Build strength one clean session at a time.
          </h1>
          <p className="hero-copy">
            Today is <strong>{todaySlot.day}</strong> — {todaySlot.title.toLowerCase()} ({todaySlot.summary.toLowerCase()}).
            Keep 2–3 clean reps in reserve and prioritise steady form over shortcuts.
          </p>
          <div className="btn-group">
            <button type="button" className="btn-primary" onClick={() => onStartPlan(todayPlan)}>
              <Play size={16} />
              <span>Start {todaySlot.planId ? todayPlan.title : nextStrengthPlan.title}</span>
            </button>
            <button type="button" className="btn-secondary" onClick={() => onNavigate('workouts')}>
              <span>View 12-week plan</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </section>

      {/* Primary KPI Strip */}
      <section className="kpi-grid" aria-label="Training overview">
        <div className="glass-card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">This week</span>
            <CalendarDays size={17} className="accent-emerald" />
          </div>
          <strong className="kpi-value tabular">{weeklyDone} / 4</strong>
          <span className="kpi-sub">Strength sessions complete</span>
          <div className="thin-bar" aria-hidden="true">
            <span style={{ width: `${(weeklyDone / 4) * 100}%` }} />
          </div>
        </div>

        <div className="glass-card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total completed</span>
            <CheckCircle2 size={17} className="accent-emerald" />
          </div>
          <strong className="kpi-value tabular">{totalStrengthSessions}</strong>
          <span className="kpi-sub">Logged strength · {totalSprints} sprint</span>
        </div>

        <div className="glass-card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Push-up record</span>
            <TrendingUp size={17} className="accent-cyan" />
          </div>
          <strong className="kpi-value tabular">{bestPushups !== null ? bestPushups : '—'}</strong>
          <span className="kpi-sub">Latest check-in: {latestPushups}</span>
        </div>

        <div className="glass-card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Next session</span>
            <Dumbbell size={17} className="accent-emerald" />
          </div>
          <strong className="kpi-value-sm">{nextStrengthPlan.day}</strong>
          <span className="kpi-sub">{nextStrengthPlan.title}</span>
        </div>
      </section>

      {/* Weekly Schedule Strip */}
      <section className="section-block">
        <div className="section-head">
          <div>
            <h2>Weekly training schedule</h2>
            <p className="muted-text">
              Four original strength days preserved. Wednesday is optional sprint conditioning; Saturday is active recovery; Sunday is full rest.
            </p>
          </div>
          <button type="button" className="btn-secondary btn-sm" onClick={() => onNavigate('workouts')}>
            Full plan <ChevronRight size={14} />
          </button>
        </div>

        <div className="week-schedule-grid">
          {weeklySchedule.map((slot, idx) => {
            const strengthIndex = originalPlans.findIndex((p) => p.id === slot.planId);
            const isDone = strengthIndex >= 0 && weekChecks.includes(strengthIndex);
            const isToday = idx === todayIdx;
            const Icon =
              slot.category === 'Conditioning'
                ? Footprints
                : slot.category === 'Recovery'
                ? Wind
                : slot.category === 'Rest'
                ? HeartPulse
                : Dumbbell;

            return (
              <button
                key={slot.day}
                type="button"
                className={`day-tile ${slot.category.toLowerCase()} ${isToday ? 'is-today' : ''} ${isDone ? 'is-done' : ''}`}
                onClick={() => onNavigate(slot.targetPage)}
              >
                <div className="day-tile-head">
                  <span className="day-abbr">{slot.shortDay}</span>
                  <Icon size={15} />
                </div>
                <strong>{slot.title}</strong>
                <span className="day-cat">{slot.category}{isDone ? ' · Done' : isToday ? ' · Today' : ''}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Two-Column Phase Selector & Recent Activity */}
      <section className="split-two">
        <div className="glass-card panel-pad">
          <div className="section-head compact">
            <div>
              <h2>12-week phase selector</h2>
              <p className="muted-text">Selecting a week dynamically updates exercise targets across the entire app.</p>
            </div>
            <span className="inline-highlight">{phase.name}</span>
          </div>
          <p className="body-copy">{phase.description}</p>
          <div className="meta-line" style={{ marginTop: 10 }}>
            <span>{phase.range}</span>
            <span aria-hidden="true">·</span>
            <span>{phase.rirNote}</span>
            <span aria-hidden="true">·</span>
            <span>{phase.tempoNote}</span>
          </div>
          <div className="week-pills" role="group" aria-label="Select training week">
            {Array.from({ length: 12 }, (_, i) => {
              const wk = i + 1;
              return (
                <button
                  key={wk}
                  type="button"
                  className={`week-btn tabular ${week === wk ? 'is-active' : ''}`}
                  onClick={() => updateSettings({ currentWeek: wk })}
                >
                  {wk}
                </button>
              );
            })}
          </div>
        </div>

        <div className="glass-card panel-pad">
          <div className="section-head compact">
            <h2>Recent activity</h2>
            <button type="button" className="text-link" onClick={() => onNavigate('progress')}>
              Analytics <ChevronRight size={14} />
            </button>
          </div>
          {recentActivity.length === 0 ? (
            <div className="empty-inline">
              <p className="muted-text">No sessions or check-ins logged yet.</p>
              <button type="button" className="btn-secondary btn-sm" onClick={() => onStartPlan(originalPlans[0])}>
                Complete first workout
              </button>
            </div>
          ) : (
            <div className="activity-list">
              {recentActivity.map((item) => (
                <div key={item.id} className="activity-row">
                  <div>
                    <strong>{item.title}</strong>
                    <span className="muted-text">{item.meta}</span>
                  </div>
                  <div className="activity-right">
                    <span className="muted-text tabular">{item.date}</span>
                    <span className="activity-kind">{item.kind}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
