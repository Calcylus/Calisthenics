import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Box,
  Images,
  SkipForward,
  RotateCcw,
  ArrowLeft,
  Trophy,
  AlertTriangle,
} from 'lucide-react';
import { originalPlans } from '../data/originalPlans';
import { sprintPlan } from '../data/sprintPlan';
import { getExerciseMeta } from '../data/exerciseLibrary';
import { getExerciseMedia } from '../data/exerciseMedia';
import { getPrescription } from '../data/progressionRules';
import { useAppState } from '../hooks/useAppState';
import { formatTimeMMSS, useGlobalTimers } from '../hooks/useTimer';

export default function WorkoutMode({ onSelectExercise, onNavigate, onExit }) {
  const {
    data,
    settings,
    activeWorkout,
    setActiveWorkout,
    recordWorkoutSession,
    recordSprintSession,
  } = useAppState();
  const { rest, exercise: exTimer } = useGlobalTimers();
  const week = activeWorkout?.week || settings.currentWeek || 1;
  const [repsInput, setRepsInput] = useState('');
  const [confirmExit, setConfirmExit] = useState(false);
  const [summary, setSummary] = useState(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Elapsed workout session clock using timestamp
  useEffect(() => {
    if (!activeWorkout || summary) return undefined;
    const update = () => {
      setElapsedSec(Math.max(0, Math.round((Date.now() - activeWorkout.startedAt) / 1000)));
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [activeWorkout, summary]);

  const startNewPlan = (plan) => {
    setSummary(null);
    setConfirmExit(false);
    setActiveWorkout({
      plan,
      week: settings.currentWeek || 1,
      startedAt: Date.now(),
      currentExerciseIndex: 0,
      currentSet: 1,
      completedSets: {}, // { [exIdx]: [{ set, reps }] }
      totalRestSec: 0,
    });
  };

  // Summary screen after finishing a session
  if (summary) {
    return (
      <div className="page-stack narrow-page">
        <section className="glass-card summary-card">
          <Trophy size={38} className="accent-emerald" />
          <h1>Session complete</h1>
          <p className="muted-text">{summary.planTitle} · Week {summary.week}</p>

          <div className="summary-grid">
            <div className="metric-cell">
              <span className="metric-label">Duration</span>
              <strong className="tabular">{formatTimeMMSS(summary.durationSec)}</strong>
            </div>
            <div className="metric-cell">
              <span className="metric-label">Exercises</span>
              <strong className="tabular">{summary.exercisesCompleted}</strong>
            </div>
            <div className="metric-cell">
              <span className="metric-label">Sets completed</span>
              <strong className="tabular">{summary.setsCompleted}</strong>
            </div>
            <div className="metric-cell">
              <span className="metric-label">Rest tracked</span>
              <strong className="tabular">{formatTimeMMSS(summary.restSec)}</strong>
            </div>
          </div>

          <div className="btn-group centered">
            <button type="button" className="btn-primary" onClick={() => { setSummary(null); onNavigate('progress'); }}>
              View progress
            </button>
            <button type="button" className="btn-secondary" onClick={() => { setSummary(null); onNavigate('dashboard'); }}>
              Back to dashboard
            </button>
          </div>
        </section>
      </div>
    );
  }

  // Plan Picker when no active session is running
  if (!activeWorkout) {
    return (
      <div className="page-stack">
        <header className="page-header">
          <h1>Guided workout mode</h1>
          <p className="muted-text">
            Pick a session for a distraction-free guided experience with live timers, set logging and instant access to 3D demonstrations.
          </p>
        </header>

        <section className="picker-grid">
          {[...originalPlans, sprintPlan].map((plan) => (
            <button key={plan.id} type="button" className="glass-card picker-card" onClick={() => startNewPlan(plan)}>
              <div className="meta-line">
                <span>{plan.day}</span>
                <span aria-hidden="true">·</span>
                <span>{plan.category}</span>
                {plan.isOptional && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Optional</span>
                  </>
                )}
              </div>
              <h2>{plan.title}</h2>
              <p className="muted-text">{plan.focus}</p>
              <div className="picker-foot">
                <span className="muted-text tabular">{plan.items.length} movements · {plan.estimatedMinutes}</span>
                <span className="accent-emerald inline-meta"><Play size={14} /> Start</span>
              </div>
            </button>
          ))}
        </section>
      </div>
    );
  }

  const plan = activeWorkout.plan;
  const exIndex = activeWorkout.currentExerciseIndex;
  const currentItem = plan.items[exIndex] || plan.items[0];
  const meta = getExerciseMeta(currentItem.asset || currentItem.name);
  const media = getExerciseMedia(meta.asset);
  const rx = getPrescription(currentItem, week, data?.mastered || {});

  const totalSessionSets = plan.items.reduce(
    (sum, it) => sum + getPrescription(it, week, data?.mastered || {}).sets,
    0
  );
  const completedSetEntries = Object.values(activeWorkout.completedSets).flat();
  const doneCount = completedSetEntries.length;
  const progressPct = totalSessionSets > 0 ? Math.min(100, (doneCount / totalSessionSets) * 100) : 0;

  const currentExDone = activeWorkout.completedSets[exIndex] || [];
  const currentSetAlreadyDone = currentExDone.some((e) => e.set === activeWorkout.currentSet);

  const advance = () => {
    rest.reset(rx.restSeconds);
    if (activeWorkout.currentSet < rx.sets) {
      setActiveWorkout((prev) => ({
        ...prev,
        currentSet: prev.currentSet + 1,
      }));
    } else if (exIndex < plan.items.length - 1) {
      setActiveWorkout((prev) => ({
        ...prev,
        currentExerciseIndex: prev.currentExerciseIndex + 1,
        currentSet: 1,
      }));
    }
    setRepsInput('');
  };

  const completeCurrentSet = () => {
    if (currentSetAlreadyDone) return;
    const repsLogged = repsInput.trim() ? Number(repsInput) : 0;
    const restSec = rx.restSeconds;

    setActiveWorkout((prev) => ({
      ...prev,
      totalRestSec: (prev.totalRestSec || 0) + restSec,
      completedSets: {
        ...prev.completedSets,
        [exIndex]: [
          ...(prev.completedSets[exIndex] || []),
          { set: prev.currentSet, reps: Number.isFinite(repsLogged) ? repsLogged : 0 },
        ],
      },
    }));

    rest.start(
      restSec,
      `Rest after ${meta.name}`,
      settings.autoAdvanceSet ? () => advance() : undefined
    );
    setRepsInput('');
  };

  const finishSession = () => {
    const exercisesCompleted = Object.keys(activeWorkout.completedSets).filter(
      (k) => activeWorkout.completedSets[k]?.length > 0
    ).length;
    const totalReps = completedSetEntries.reduce((acc, e) => acc + (Number(e.reps) || 0), 0);
    const sessionRecord = {
      id: `session-${Date.now()}`,
      date: new Date().toISOString(),
      planId: plan.id,
      planTitle: `${plan.day} · ${plan.title}`,
      week,
      durationSec: elapsedSec,
      restSec: activeWorkout.totalRestSec || 0,
      setsCompleted: doneCount,
      repsLogged: totalReps,
      exercisesCompleted,
    };

    const strengthIdx = originalPlans.findIndex((p) => p.id === plan.id);
    if (plan.id === 'wednesday-sprint') {
      recordSprintSession({
        id: `sprint-${Date.now()}`,
        date: new Date().toISOString(),
        week,
        repeats: settings.sprintConfig?.repeats || 3,
        sprintSec: settings.sprintConfig?.sprintSec || 6,
        recoverySec: settings.sprintConfig?.recoverySec || 120,
        durationSec: elapsedSec,
      });
    } else {
      recordWorkoutSession(sessionRecord, strengthIdx);
    }

    rest.reset(settings.defaultRestSeconds || 90);
    setActiveWorkout(null);
    setSummary(sessionRecord);
  };

  return (
    <div className="page-stack narrow-page">
      <div className="mode-topbar">
        <button type="button" className="btn-secondary btn-sm" onClick={() => setConfirmExit(true)}>
          <ArrowLeft size={15} /> Exit session
        </button>
        <div className="meta-line tabular">
          <span>Week {week}</span>
          <span aria-hidden="true">·</span>
          <span>{formatTimeMMSS(elapsedSec)}</span>
        </div>
      </div>

      {confirmExit && (
        <div className="notice-banner" role="alert">
          <AlertTriangle size={18} />
          <div>
            <strong>Exit active workout?</strong>
            <p className="muted-text">You have {doneCount} completed set(s). Save progress now or discard this session.</p>
          </div>
          <div className="btn-group">
            <button type="button" className="btn-primary btn-sm" onClick={finishSession}>Save & finish</button>
            <button type="button" className="btn-secondary btn-sm" onClick={() => { setActiveWorkout(null); setConfirmExit(false); onExit?.(); }}>Discard</button>
            <button type="button" className="btn-secondary btn-sm" onClick={() => setConfirmExit(false)}>Keep training</button>
          </div>
        </div>
      )}

      <div className="thin-bar wide" aria-label="Session progress">
        <span style={{ width: `${progressPct}%` }} />
      </div>

      <section className="glass-card mode-stage">
        <div className="meta-line">
          <span>{plan.day} · {plan.title}</span>
          <span aria-hidden="true">·</span>
          <span>Movement {exIndex + 1} of {plan.items.length}</span>
        </div>
        <h1>{meta.name}</h1>
        <p className="muted-text">{rx.target} · {meta.muscles}</p>

        {/* Visual Demonstration Card */}
        <div className="mode-demo-box">
          <img
            src={media.photo}
            alt={media.alt}
            className="mode-demo-img"
            referrerPolicy="no-referrer"
          />
          <div className="mode-demo-overlay">
            <div className="btn-group centered">
              <button
                type="button"
                className="btn-primary"
                onClick={() =>
                  onSelectExercise({
                    ...currentItem,
                    asset: meta.asset,
                    name: meta.name,
                    sets: rx.sets,
                    setsCount: rx.sets,
                    baseTarget: currentItem.target,
                    target: rx.target,
                    initialTab: 'slideshow',
                  })
                }
              >
                <Images size={16} />
                <span>Step-by-step slideshow</span>
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() =>
                  onSelectExercise({
                    ...currentItem,
                    asset: meta.asset,
                    name: meta.name,
                    sets: rx.sets,
                    setsCount: rx.sets,
                    baseTarget: currentItem.target,
                    target: rx.target,
                    initialTab: '3d',
                  })
                }
              >
                <Box size={16} />
                <span>3D demo</span>
              </button>
            </div>
          </div>
        </div>

        {/* Set Stats */}
        <div className="studio-metrics">
          <div className="metric-cell">
            <span className="metric-label">Current set</span>
            <strong className="tabular">{activeWorkout.currentSet} / {rx.sets}</strong>
          </div>
          <div className="metric-cell">
            <span className="metric-label">Completed</span>
            <strong className="tabular">{currentExDone.length} / {rx.sets}</strong>
          </div>
          <div className="metric-cell">
            <span className="metric-label">Rest</span>
            <strong className="tabular">{rx.restSeconds}s</strong>
          </div>
          <div className="metric-cell">
            <span className="metric-label">Tempo</span>
            <strong>{rx.tempo}</strong>
          </div>
        </div>

        {/* Optional Hold Timer for Duration Movements */}
        {meta.mode === 'duration' && (
          <div className="inline-timer-panel">
            <div>
              <span className="metric-label">Hold timer</span>
              <strong className="tabular hold-readout">{formatTimeMMSS(exTimer.remaining)}</strong>
            </div>
            <div className="btn-group">
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => (exTimer.running ? exTimer.pause() : exTimer.start(meta.defaultDuration || 30, meta.name))}
              >
                {exTimer.running ? <Pause size={14} /> : <Play size={14} />}
                <span>{exTimer.running ? 'Pause' : 'Start hold'}</span>
              </button>
              <button type="button" className="btn-secondary btn-sm" onClick={() => exTimer.reset(meta.defaultDuration || 30)}>
                <RotateCcw size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Set Action Row */}
        <div className="set-action-bar">
          {meta.mode === 'reps' && (
            <label className="reps-input-box">
              <span>Reps done (optional)</span>
              <input
                type="number"
                min="0"
                max="200"
                inputMode="numeric"
                value={repsInput}
                onChange={(e) => setRepsInput(e.target.value)}
                placeholder="e.g. 8"
              />
            </label>
          )}
          <button
            type="button"
            className="btn-primary"
            disabled={currentSetAlreadyDone}
            onClick={completeCurrentSet}
          >
            <CheckCircle2 size={17} />
            <span>{currentSetAlreadyDone ? 'Set recorded' : 'Complete set'}</span>
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              if (activeWorkout.currentSet < rx.sets || exIndex < plan.items.length - 1) advance();
              else finishSession();
            }}
          >
            <span>
              {activeWorkout.currentSet < rx.sets
                ? 'Next set'
                : exIndex < plan.items.length - 1
                ? 'Next exercise'
                : 'Finish workout'}
            </span>
            <ChevronRight size={15} />
          </button>
        </div>

        {/* Rest Timer Strip */}
        {(rest.running || (rest.remaining > 0 && rest.remaining !== rest.duration)) && (
          <div className="rest-strip">
            <div className="rest-strip-main">
              <Clock3 size={18} className="accent-cyan" />
              <div>
                <span className="metric-label">Rest countdown</span>
                <strong className="tabular">{formatTimeMMSS(rest.remaining)}</strong>
              </div>
            </div>
            <div className="btn-group">
              <button type="button" className="dock-btn" onClick={() => rest.adjust(-15)}>−15s</button>
              <button type="button" className="dock-btn" onClick={() => rest.adjust(15)}>+15s</button>
              <button type="button" className="btn-secondary btn-sm" onClick={() => (rest.running ? rest.pause() : rest.start())}>
                {rest.running ? <Pause size={14} /> : <Play size={14} />}
                <span>{rest.running ? 'Pause' : 'Resume'}</span>
              </button>
              <button type="button" className="btn-secondary btn-sm" onClick={() => { rest.reset(rx.restSeconds); }}>
                <SkipForward size={14} />
                <span>Skip</span>
              </button>
            </div>
          </div>
        )}

        {/* Exercise Navigation Pills */}
        <div className="exercise-stepper" aria-label="Session exercises">
          {plan.items.map((it, i) => {
            const doneHere = (activeWorkout.completedSets[i] || []).length;
            const totalHere = getPrescription(it, week, data?.mastered || {}).sets;
            return (
              <button
                key={`${it.id}-${i}`}
                type="button"
                className={`stepper-btn ${i === exIndex ? 'is-active' : ''} ${doneHere >= totalHere ? 'is-complete' : ''}`}
                onClick={() =>
                  setActiveWorkout((prev) => ({
                    ...prev,
                    currentExerciseIndex: i,
                    currentSet: 1,
                  }))
                }
              >
                <span className="tabular">{i + 1}</span>
                <span className="stepper-name">{it.name}</span>
              </button>
            );
          })}
        </div>

        <div className="mode-finish-row">
          <button type="button" className="btn-secondary btn-sm" onClick={finishSession}>
            Finish & save session
          </button>
        </div>
      </section>
    </div>
  );
}
