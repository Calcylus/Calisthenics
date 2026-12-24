import React from 'react';
import { Footprints, Play, ShieldCheck, CalendarDays, Compass } from 'lucide-react';
import { originalPlans } from '../data/originalPlans';
import { sprintPlan } from '../data/sprintPlan';
import { getPhase, phases } from '../data/progressionRules';
import {
  safetyGuidelines,
  wristPrepRoutine,
  tempoGuide,
  progressiveOverloadLevers,
  rirRecommendation,
} from '../data/recoveryData';
import { useAppState } from '../hooks/useAppState';
import WorkoutCard from '../components/workout/WorkoutCard';

export default function WorkoutPlan({ onSelectExercise, onStartPlan, onNavigate }) {
  const { data, settings, updateSettings, toggleWeekDay } = useAppState();
  const week = settings.currentWeek || 1;
  const phase = getPhase(week);
  const weekChecks = data?.checks?.[`week-${week}`] || [];

  return (
    <div className="page-stack">
      <header className="page-header">
        <h1>Workout plan</h1>
        <p className="muted-text">
          Your four original strength sessions are preserved exactly. Adjust the training week to apply real exercise-specific rep, duration, tempo and set progressions.
        </p>
      </header>

      {/* Week & Phase Selector */}
      <section className="glass-card week-bar">
        <div className="week-bar-select">
          <label htmlFor="week-select-input">
            <CalendarDays size={14} /> Training week
          </label>
          <select
            id="week-select-input"
            value={week}
            onChange={(e) => updateSettings({ currentWeek: Number(e.target.value) })}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                Week {i + 1} — {getPhase(i + 1).name}
              </option>
            ))}
          </select>
        </div>

        <div className="week-bar-info">
          <div className="meta-line">
            <strong className="accent-emerald">{phase.name}</strong>
            <span aria-hidden="true">·</span>
            <span>{phase.range}</span>
            <span aria-hidden="true">·</span>
            <span>{phase.rirNote}</span>
          </div>
          <p className="muted-text">{phase.description}</p>
        </div>
      </section>

      {/* Phase Roadmap Strip */}
      <div className="phase-strip">
        {phases.map((p) => {
          const active = p.id === phase.id;
          return (
            <button
              key={p.id}
              type="button"
              className={`phase-cell ${active ? 'is-active' : ''}`}
              onClick={() => updateSettings({ currentWeek: p.weeks[0] })}
            >
              <span className="phase-range tabular">{p.range}</span>
              <strong>{p.name}</strong>
              <span className="muted-text">{p.tempoNote}</span>
            </button>
          );
        })}
      </div>

      {/* Original 4 Strength Sessions */}
      <section className="workout-grid">
        {originalPlans.map((plan, idx) => (
          <WorkoutCard
            key={plan.id}
            plan={plan}
            week={week}
            masteredMap={data?.mastered || {}}
            checked={weekChecks.includes(idx)}
            onToggleComplete={() => toggleWeekDay(week, idx)}
            onSelectExercise={onSelectExercise}
            onStartWorkout={() => onStartPlan(plan)}
          />
        ))}
      </section>

      {/* Optional Wednesday Sprint Conditioning Callout */}
      <section className="glass-card sprint-callout">
        <div>
          <div className="meta-line">
            <span>Wednesday</span>
            <span aria-hidden="true">·</span>
            <span>Optional conditioning</span>
          </div>
          <h2>Sprint conditioning</h2>
          <p className="muted-text">
            5 min easy warm-up, 5 min dynamic mobility, 3 controlled accelerations (6–8s) with 90–120s walking recovery, and 5 min cool-down. Skip whenever legs feel sore after Tuesday.
          </p>
          <div className="btn-group">
            <button type="button" className="btn-primary" onClick={() => onNavigate('recovery')}>
              <Footprints size={15} />
              <span>Open sprint timer</span>
            </button>
            <button type="button" className="btn-secondary" onClick={() => onStartPlan(sprintPlan)}>
              <Play size={15} />
              <span>Guided sprint mode</span>
            </button>
          </div>
        </div>
      </section>

      {/* Evidence-Based Beginner Coaching Recommendations */}
      <section className="glass-card panel-pad rec-section">
        <div className="section-head compact">
          <div>
            <h2><Compass size={18} className="accent-cyan" /> Recommended coaching upgrades</h2>
            <p className="muted-text">
              Simple additions that help beginners build muscle safely while protecting wrists and joints across the 12-week plan.
            </p>
          </div>
        </div>

        <div className="rec-grid">
          <div className="rec-card">
            <div className="meta-line">
              <strong className="accent-emerald">Before Push &amp; Plank</strong>
              <span aria-hidden="true">·</span>
              <span>3–5 min</span>
            </div>
            <h3>Wrist prep routine</h3>
            <div className="wrist-list">
              {wristPrepRoutine.map((item) => (
                <div key={item.step} className="wrist-row">
                  <div>
                    <strong>{item.step}</strong>
                    <span className="muted-text">{item.cue}</span>
                  </div>
                  <span className="tabular wrist-dose">{item.dose}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rec-card">
            <div className="meta-line">
              <strong className="accent-cyan">Tempo &amp; Effort</strong>
              <span aria-hidden="true">·</span>
              <span className="tabular">{tempoGuide.example}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular">{rirRecommendation.range}</span>
            </div>
            <h3>Reading tempo notation</h3>
            <p className="muted-text">{tempoGuide.summary}</p>
            <div className="tempo-strip">
              {tempoGuide.parts.map((part) => (
                <div key={part.label} className="tempo-cell">
                  <strong className="tabular accent-emerald">{part.code}</strong>
                  <span>{part.label}</span>
                  <small className="muted-text">{part.detail}</small>
                </div>
              ))}
            </div>
            <p className="muted-text rir-note">
              <strong>Effort rule ({rirRecommendation.range}):</strong> {rirRecommendation.summary}
            </p>
          </div>
        </div>

        <div className="overload-block">
          <h3>4 levers of calisthenics progression</h3>
          <div className="overload-grid">
            {progressiveOverloadLevers.map((lever) => (
              <div key={lever.order} className="overload-cell">
                <span className="tabular priority-num">{lever.order}</span>
                <div>
                  <strong>{lever.title}</strong>
                  <p className="muted-text">{lever.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Original Safety Guidelines */}
      <section className="glass-card panel-pad">
        <h2><ShieldCheck size={18} className="accent-emerald" /> Workout safety &amp; form</h2>
        <ul className="bullet-list">
          {safetyGuidelines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
