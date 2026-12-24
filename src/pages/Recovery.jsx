import React, { useState } from 'react';
import { Footprints, Wind, HeartPulse, ShieldCheck, AlertTriangle, BookOpen } from 'lucide-react';
import trackImg from '../assets/images/sprint_track_morning_1798080888910.jpg';
import { getSprintPresetForWeek, sprintSafetyNotes } from '../data/sprintPlan';
import {
  safetyGuidelines,
  recoveryBasics,
  exerciseAlternatives,
  howToUseSteps,
  wristPrepRoutine,
} from '../data/recoveryData';
import { useAppState } from '../hooks/useAppState';
import SmartTimer from '../components/timer/SmartTimer';

export default function Recovery() {
  const { data, settings, updateSettings, addRecoveryLog, recordSprintSession } = useAppState();
  const week = settings.currentWeek || 1;
  const recommended = getSprintPresetForWeek(week);
  const cfg = settings.sprintConfig || recommended;

  const [recForm, setRecForm] = useState({ sleepHours: '', soreness: 2, fatigue: 2, note: '' });

  const updateSprintField = (field, value) => {
    updateSettings((prev) => ({
      ...prev,
      sprintConfig: {
        ...prev.sprintConfig,
        [field]: Number(value),
      },
    }));
  };

  const handleApplyWeekPreset = () => {
    updateSettings({
      sprintConfig: {
        warmupSec: recommended.warmupSec,
        mobilitySec: recommended.mobilitySec,
        sprintSec: recommended.sprintSec,
        recoverySec: recommended.recoverySec,
        repeats: recommended.repeats,
        cooldownSec: recommended.cooldownSec,
      },
    });
  };

  const handleSprintComplete = (elapsedSec) => {
    recordSprintSession({
      id: `sprint-${Date.now()}`,
      date: new Date().toISOString(),
      week,
      repeats: cfg.repeats,
      sprintSec: cfg.sprintSec,
      recoverySec: cfg.recoverySec,
      durationSec: elapsedSec || 0,
    });
  };

  const handleSaveRecovery = (e) => {
    e.preventDefault();
    addRecoveryLog(recForm);
    setRecForm({ sleepHours: '', soreness: 2, fatigue: 2, note: '' });
  };

  const recentRecovery = (data?.recoveryLogs || []).slice(-6).reverse();
  const latestSoreness = recentRecovery[0]?.soreness || 1;

  return (
    <div className="page-stack">
      <header className="page-header">
        <h1>Recovery & sprint conditioning</h1>
        <p className="muted-text">
          Wednesday sprint conditioning is optional and never replaces your four strength days. Saturday is active recovery and Sunday remains full rest.
        </p>
      </header>

      {/* Wednesday Sprint Banner */}
      <section className="hero-banner compact-banner">
        <img
          src={trackImg}
          alt="Early morning outdoor running track"
          className="hero-bg-img"
          referrerPolicy="no-referrer"
        />
        <div className="hero-scrim" aria-hidden="true" />
        <div className="hero-content">
          <div className="meta-line hero-meta">
            <span>Wednesday</span>
            <span aria-hidden="true">·</span>
            <span>Optional conditioning</span>
            <span aria-hidden="true">·</span>
            <span>Week {week} recommendation</span>
          </div>
          <h2>Controlled sprint conditioning</h2>
          <p className="hero-copy">{recommended.effortNote}</p>
          {latestSoreness >= 4 && (
            <p className="hero-warning">
              <AlertTriangle size={15} /> High soreness was logged recently — consider easy walking instead today.
            </p>
          )}
        </div>
      </section>

      {/* Sprint Timer & Interval Config */}
      <section className="split-two">
        <SmartTimer
          defaultTab="sprint"
          sprintConfig={cfg}
          onSprintComplete={handleSprintComplete}
        />

        <div className="glass-card panel-pad">
          <div className="section-head compact">
            <div>
              <h2>Configure sprint intervals</h2>
              <p className="muted-text">Default beginner block: 5m warm-up, 5m mobility, 3 × 6–8s, 90–120s walk, 5m cool-down.</p>
            </div>
          </div>

          <div className="form-grid compact-grid">
            <label>
              Controlled accelerations
              <select value={cfg.repeats} onChange={(e) => updateSprintField('repeats', e.target.value)}>
                {[2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>{n} repeats</option>
                ))}
              </select>
            </label>
            <label>
              Acceleration duration
              <select value={cfg.sprintSec} onChange={(e) => updateSprintField('sprintSec', e.target.value)}>
                {[6, 7, 8, 10].map((s) => (
                  <option key={s} value={s}>{s} seconds</option>
                ))}
              </select>
            </label>
            <label>
              Walking recovery
              <select value={cfg.recoverySec} onChange={(e) => updateSprintField('recoverySec', e.target.value)}>
                {[90, 105, 120, 150].map((s) => (
                  <option key={s} value={s}>{s} seconds</option>
                ))}
              </select>
            </label>
            <label>
              Warm-up & mobility (each)
              <select value={cfg.warmupSec} onChange={(e) => { updateSprintField('warmupSec', e.target.value); updateSprintField('mobilitySec', e.target.value); }}>
                {[180, 240, 300].map((s) => (
                  <option key={s} value={s}>{s / 60} min</option>
                ))}
              </select>
            </label>
          </div>

          <button type="button" className="btn-secondary btn-sm" style={{ marginTop: 12 }} onClick={handleApplyWeekPreset}>
            Apply Week {week} preset ({recommended.repeats} × {recommended.sprintSec}s)
          </button>

          <ul className="bullet-list" style={{ marginTop: 14 }}>
            {sprintSafetyNotes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Recovery Schedule Trio */}
      <section className="triple-grid">
        <div className="glass-card panel-pad">
          <Footprints size={22} className="accent-cyan" />
          <h3>Wednesday · Conditioning</h3>
          <p className="muted-text">Optional controlled accelerations with full walking recovery. Skip if legs feel heavy.</p>
        </div>
        <div className="glass-card panel-pad">
          <Wind size={22} className="accent-emerald" />
          <h3>Saturday · Active recovery</h3>
          <p className="muted-text">Easy walking and gentle mobility. Keep effort comfortable and avoid hard fatigue.</p>
        </div>
        <div className="glass-card panel-pad">
          <HeartPulse size={22} className="accent-emerald" />
          <h3>Sunday · Full rest</h3>
          <p className="muted-text">Sleep around 7–9 hours, hydrate and return refreshed for Monday push training.</p>
        </div>
      </section>

      {/* Recovery Check-in Log */}
      <section className="split-two">
        <div className="glass-card panel-pad">
          <h2>Recovery check-in</h2>
          <p className="muted-text">Optional sleep, soreness and fatigue log to guide rest-day decisions.</p>
          <form className="form-grid" onSubmit={handleSaveRecovery}>
            <label>
              Sleep (hours) · optional
              <input
                type="number"
                step="0.5"
                min="0"
                max="16"
                value={recForm.sleepHours}
                onChange={(e) => setRecForm({ ...recForm, sleepHours: e.target.value })}
                placeholder="e.g. 7.5"
              />
            </label>
            <label>
              Soreness (1 low – 5 high)
              <select value={recForm.soreness} onChange={(e) => setRecForm({ ...recForm, soreness: Number(e.target.value) })}>
                {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label>
              Fatigue (1 fresh – 5 drained)
              <select value={recForm.fatigue} onChange={(e) => setRecForm({ ...recForm, fatigue: Number(e.target.value) })}>
                {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label className="span-2">
              Notes
              <input
                type="text"
                maxLength={140}
                value={recForm.note}
                onChange={(e) => setRecForm({ ...recForm, note: e.target.value })}
                placeholder="Any tight areas, sharp pain or energy notes?"
              />
            </label>
            <div className="span-2">
              <button type="submit" className="btn-primary">Save recovery log</button>
            </div>
          </form>
          {recForm.soreness >= 4 && (
            <div className="notice-banner amber" style={{ marginTop: 12 }}>
              <AlertTriangle size={16} />
              <p>High soreness noted. Consider an extra rest day or gentle walking, and never train through sharp pain.</p>
            </div>
          )}
        </div>

        <div className="glass-card panel-pad">
          <h2>Recent recovery logs</h2>
          {recentRecovery.length === 0 ? (
            <p className="muted-text">No recovery check-ins logged yet.</p>
          ) : (
            <div className="history-table">
              {recentRecovery.map((r) => (
                <div key={r.id} className="history-row">
                  <div>
                    <strong className="tabular">{r.date}</strong>
                    {r.note && <span className="muted-text">{r.note}</span>}
                  </div>
                  <div className="history-vals tabular">
                    {r.sleepHours && <span>{r.sleepHours}h sleep</span>}
                    <span>Sore {r.soreness}/5</span>
                    <span>Fatigue {r.fatigue}/5</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Preserved Original Safety, Alternatives & How-To Guide */}
      <section className="split-two">
        <div className="glass-card panel-pad">
          <h2><ShieldCheck size={18} className="accent-emerald" /> Recovery & safety basics</h2>
          <ul className="bullet-list">
            {recoveryBasics.map((x) => <li key={x}>{x}</li>)}
          </ul>
          <h3 style={{ marginTop: 16 }}>Workout safety checklist</h3>
          <ul className="bullet-list">
            {safetyGuidelines.map((x) => <li key={x}>{x}</li>)}
          </ul>
          <h3 style={{ marginTop: 16 }}>Wrist prep (3–5 min before push &amp; plank)</h3>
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

        <div className="glass-card panel-pad">
          <h2><BookOpen size={18} className="accent-cyan" /> How to use & exercise alternatives</h2>
          <ol className="step-list">
            {howToUseSteps.map((s) => <li key={s}>{s}</li>)}
          </ol>
          <div className="alt-list">
            {exerciseAlternatives.map((alt) => (
              <div key={alt.situation} className="alt-row">
                <strong>{alt.situation}</strong>
                <p className="muted-text">{alt.advice}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
