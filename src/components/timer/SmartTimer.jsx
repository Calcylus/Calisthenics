import React, { useState } from 'react';
import { Play, Pause, RotateCcw, SkipForward, Timer, Clock3, Footprints } from 'lucide-react';
import { formatTimeMMSS, useGlobalTimers } from '../../hooks/useTimer';

export default function SmartTimer({ defaultTab = 'rest', sprintConfig, onSprintComplete }) {
  const [tab, setTab] = useState(defaultTab);
  const { rest, exercise, sprint } = useGlobalTimers();
  const [customExSec, setCustomExSec] = useState(30);

  const activeSprintStep = sprint.currentStep;

  return (
    <div className="glass-card smart-timer">
      <div className="segmented-tabs" role="tablist" aria-label="Timer modes">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'exercise'}
          className={tab === 'exercise' ? 'is-active' : ''}
          onClick={() => setTab('exercise')}
        >
          <Timer size={14} /> Exercise
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'rest'}
          className={tab === 'rest' ? 'is-active' : ''}
          onClick={() => setTab('rest')}
        >
          <Clock3 size={14} /> Rest
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'sprint'}
          className={tab === 'sprint' ? 'is-active' : ''}
          onClick={() => setTab('sprint')}
        >
          <Footprints size={14} /> Sprint
        </button>
      </div>

      {tab === 'exercise' && (
        <div className="timer-body">
          <div className="muted-text">{exercise.label}</div>
          <div className="big-timer tabular">{formatTimeMMSS(exercise.remaining)}</div>
          <div className="preset-row">
            {[20, 30, 45, 60].map((sec) => (
              <button
                key={sec}
                type="button"
                className={`dock-btn ${customExSec === sec ? 'is-active' : ''}`}
                onClick={() => {
                  setCustomExSec(sec);
                  exercise.reset(sec);
                }}
              >
                {sec}s
              </button>
            ))}
          </div>
          <div className="btn-group centered">
            <button
              type="button"
              className="btn-primary"
              onClick={() => (exercise.running ? exercise.pause() : exercise.start())}
            >
              {exercise.running ? <Pause size={15} /> : <Play size={15} />}
              <span>{exercise.running ? 'Pause' : 'Start'}</span>
            </button>
            <button type="button" className="btn-secondary" onClick={() => exercise.reset(customExSec)}>
              <RotateCcw size={15} />
              <span>Reset</span>
            </button>
          </div>
        </div>
      )}

      {tab === 'rest' && (
        <div className="timer-body">
          <div className="muted-text">{rest.label}</div>
          <div className="big-timer tabular">{formatTimeMMSS(rest.remaining)}</div>
          <div className="preset-row">
            {[60, 75, 90, 120].map((sec) => (
              <button
                key={sec}
                type="button"
                className={`dock-btn ${rest.duration === sec ? 'is-active' : ''}`}
                onClick={() => rest.reset(sec)}
              >
                {sec}s
              </button>
            ))}
          </div>
          <div className="btn-group centered">
            <button
              type="button"
              className="btn-primary"
              onClick={() => (rest.running ? rest.pause() : rest.start())}
            >
              {rest.running ? <Pause size={15} /> : <Play size={15} />}
              <span>{rest.running ? 'Pause' : 'Start'}</span>
            </button>
            <button type="button" className="btn-secondary" onClick={() => rest.adjust(-15)}>−15s</button>
            <button type="button" className="btn-secondary" onClick={() => rest.adjust(15)}>+15s</button>
            <button type="button" className="btn-secondary" onClick={() => rest.reset(rest.duration)}>
              <RotateCcw size={15} />
            </button>
          </div>
        </div>
      )}

      {tab === 'sprint' && (
        <div className="timer-body">
          <div className="muted-text">
            {sprint.completed
              ? 'Session complete'
              : activeSprintStep
              ? `${activeSprintStep.label} · Step ${sprint.stepIndex + 1} of ${sprint.steps.length}`
              : `${sprintConfig?.repeats || 3} controlled accelerations (${sprintConfig?.sprintSec || 6}s)`}
          </div>
          <div className={`big-timer tabular ${activeSprintStep?.type === 'sprint' ? 'accent-cyan' : ''}`}>
            {formatTimeMMSS(activeSprintStep ? sprint.remaining : sprintConfig?.warmupSec || 300)}
          </div>
          {activeSprintStep && !sprint.completed && (
            <p className="muted-text centered-copy">{activeSprintStep.instruction}</p>
          )}
          <div className="btn-group centered">
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                if (sprint.running) sprint.pause();
                else if (!sprint.steps.length && sprintConfig) sprint.start(sprintConfig);
                else sprint.start();
              }}
            >
              {sprint.running ? <Pause size={15} /> : <Play size={15} />}
              <span>{sprint.running ? 'Pause' : sprint.steps.length && !sprint.completed ? 'Resume' : 'Start'}</span>
            </button>
            {sprint.steps.length > 0 && !sprint.completed && (
              <button type="button" className="btn-secondary" onClick={sprint.skip}>
                <SkipForward size={15} />
                <span>Next step</span>
              </button>
            )}
            <button
              type="button"
              className="btn-secondary"
              onClick={() => sprint.reset(sprintConfig)}
            >
              <RotateCcw size={15} />
              <span>Reset</span>
            </button>
          </div>
          {sprint.completed && onSprintComplete && (
            <div className="btn-group centered" style={{ marginTop: 12 }}>
              <button type="button" className="btn-primary" onClick={() => onSprintComplete(sprint.elapsedSec)}>
                Log sprint session
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
