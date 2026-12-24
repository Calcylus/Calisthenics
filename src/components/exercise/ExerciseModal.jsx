import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  X,
  Box,
  Video,
  BookOpen,
  Images,
  CheckCircle2,
  Clock3,
  ShieldCheck,
  AlertCircle,
  Play,
  Pause,
  RotateCcw,
  Award,
  Wind,
  ArrowUpRight,
} from 'lucide-react';
import { getExerciseMeta } from '../../data/exerciseLibrary';
import { getExerciseMedia } from '../../data/exerciseMedia';
import { getPrescription } from '../../data/progressionRules';
import { useAppState } from '../../hooks/useAppState';
import { formatTimeMMSS, useCountdown } from '../../hooks/useTimer';
import ExerciseSlideshow from './ExerciseSlideshow';
import ErrorBoundary from '../common/ErrorBoundary';

const ExerciseViewer3D = lazy(() => import('./ExerciseViewer3D'));

export default function ExerciseModal({ exercise, initialTab = 'slideshow', week = 1, onClose, onStartWorkout }) {
  const { data, settings, toggleMastered, showToast } = useAppState();
  const meta = getExerciseMeta(exercise.asset || exercise.name);
  const media = getExerciseMedia(meta.asset);
  const rx = getPrescription(
    {
      sets: exercise.setsCount || exercise.sets || 3,
      target: exercise.baseTarget || exercise.target,
      asset: meta.asset,
      name: meta.name,
    },
    week,
    data?.mastered || {}
  );

  const [mode, setMode] = useState(initialTab);
  useEffect(() => {
    setMode(initialTab || 'slideshow');
  }, [initialTab, exercise.asset]);
  const [videoAvailable, setVideoAvailable] = useState(null);
  const [videoSpeed, setVideoSpeed] = useState(1);
  const [currentSet, setCurrentSet] = useState(1);
  const [completedSets, setCompletedSets] = useState([]);

  const feedbackOptions = {
    soundEnabled: settings.soundEnabled,
    vibrationEnabled: settings.vibrationEnabled,
  };
  const restTimer = useCountdown(rx.restSeconds, { feedbackOptions });

  // Probe optional MP4 video honestly (avoiding Vite SPA index.html false positive)
  useEffect(() => {
    let active = true;
    const url = meta.videoPath;
    fetch(url, { method: 'HEAD' })
      .then((res) => {
        if (!active) return;
        const ctype = (res.headers.get('content-type') || '').toLowerCase();
        setVideoAvailable(res.ok && ctype.startsWith('video/'));
      })
      .catch(() => {
        if (active) setVideoAvailable(false);
      });
    return () => {
      active = false;
    };
  }, [meta.videoPath]);

  // Escape key closes modal cleanly
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const totalSets = rx.sets;
  const allSetsDone = completedSets.length >= totalSets;
  const isMastered = Boolean(data?.mastered?.[meta.asset]);

  const markSetDone = () => {
    if (completedSets.includes(currentSet)) return;
    setCompletedSets((prev) => [...prev, currentSet]);
    restTimer.reset(rx.restSeconds);
    restTimer.start(rx.restSeconds);
    if (currentSet < totalSets) {
      setCurrentSet((s) => s + 1);
    } else {
      showToast(`Completed all ${totalSets} sets of ${meta.name}!`);
    }
  };

  return (
    <div
      className="modal-overlay"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className="exercise-studio" role="dialog" aria-modal="true" aria-label={`${meta.name} exercise studio`}>
        <header className="studio-head">
          <div>
            <div className="meta-line">
              <span>{meta.category}</span>
              <span aria-hidden="true">·</span>
              <span>{meta.level}</span>
              <span aria-hidden="true">·</span>
              <span>Week {week}</span>
            </div>
            <h2>{meta.name}</h2>
            <p className="muted-text">{meta.muscles}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close exercise studio">
            <X size={18} />
          </button>
        </header>

        {/* Hybrid Demonstration Selector */}
        <div className="demo-tabs" role="tablist" aria-label="Demonstration format">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'slideshow'}
            className={`demo-tab ${mode === 'slideshow' ? 'is-active' : ''}`}
            onClick={() => setMode('slideshow')}
          >
            <Images size={15} />
            <span>Slideshow</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === '3d'}
            className={`demo-tab ${mode === '3d' ? 'is-active' : ''}`}
            onClick={() => setMode('3d')}
          >
            <Box size={15} />
            <span>3D Demonstration</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'video'}
            className={`demo-tab ${mode === 'video' ? 'is-active' : ''}`}
            onClick={() => setMode('video')}
          >
            <Video size={15} />
            <span>Video</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'guide'}
            className={`demo-tab ${mode === 'guide' ? 'is-active' : ''}`}
            onClick={() => setMode('guide')}
          >
            <BookOpen size={15} />
            <span>Diagram & Guide</span>
          </button>
        </div>

        {/* Demonstration Viewport */}
        <div className="demo-viewport">
          {mode === 'slideshow' && <ExerciseSlideshow exercise={meta} />}

          {mode === '3d' && (
            <ErrorBoundary fallback={<div className="empty-box"><AlertCircle size={24} /><p>3D preview could not initialize on this device. Switch to Slideshow for step-by-step instructions.</p></div>}>
              <Suspense fallback={<div className="empty-box">Loading 3D exercise studio…</div>}>
                <ExerciseViewer3D exercise={meta} />
              </Suspense>
            </ErrorBoundary>
          )}

          {mode === 'video' && (
            videoAvailable ? (
              <div className="video-stage">
                <video
                  key={meta.videoPath}
                  controls
                  playsInline
                  muted
                  preload="metadata"
                  src={meta.videoPath}
                  ref={(el) => {
                    if (el) el.playbackRate = videoSpeed;
                  }}
                />
                <div className="video-controls-bar">
                  <span className="muted-text">Playback speed:</span>
                  {[0.5, 0.75, 1, 1.25, 1.5].map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      className={`dock-btn ${videoSpeed === sp ? 'is-active' : ''}`}
                      onClick={() => setVideoSpeed(sp)}
                    >
                      {sp}×
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="empty-box video-fallback">
                <AlertCircle size={28} />
                <h3>Instructional video not installed yet</h3>
                <p>
                  To add an exercise-specific video, save an MP4 file at <code>public{meta.videoPath}</code>.
                  Until then, use the step-by-step photo slideshow or interactive 3D demonstration.
                </p>
                <div className="btn-group">
                  <button type="button" className="btn-primary" onClick={() => setMode('slideshow')}>
                    Open photo slideshow
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => setMode('3d')}>
                    Open 3D demonstration
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => setMode('guide')}>
                    Read step-by-step guide
                  </button>
                </div>
              </div>
            )
          )}

          {mode === 'guide' && (
            <div className="guide-visual-card">
              <div className="guide-photo-wrap">
                <img
                  src={media.photo}
                  alt={media.alt}
                  className="guide-photo-img"
                  referrerPolicy="no-referrer"
                />
                <span className="guide-photo-caption">{media.photoLabel}</span>
              </div>
              <div className="guide-visual-copy">
                <h4>Starting position</h4>
                <p>{meta.startingPosition}</p>
                <h4>Correct posture</h4>
                <p>{meta.posture}</p>
                <p className="muted-text">Equipment: {meta.equipment}</p>
              </div>
            </div>
          )}
        </div>

        {/* Week Prescription Strip */}
        <div className="studio-metrics">
          <div className="metric-cell">
            <span className="metric-label">Sets</span>
            <strong className="tabular">{rx.setsLabel}</strong>
          </div>
          <div className="metric-cell">
            <span className="metric-label">Week {week} Target</span>
            <strong>{rx.target}</strong>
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

        {/* Instructions & Rest Timer Split */}
        <div className="studio-columns">
          <div className="studio-panel">
            <h3>Step-by-step instructions</h3>
            <ol className="step-list">
              {meta.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>

            <div className="detail-row">
              <Wind size={15} />
              <div>
                <strong>Breathing:</strong> {meta.breathing}
              </div>
            </div>

            <h4>Common mistakes to avoid</h4>
            <ul className="bullet-list">
              {meta.commonMistakes.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>

            <div className="detail-row safety-note">
              <ShieldCheck size={15} />
              <div>
                <strong>Safety:</strong> {meta.safety}
              </div>
            </div>

            <div className="variation-grid">
              <div>
                <span className="metric-label">Beginner modification</span>
                <p>{meta.beginnerModification}</p>
              </div>
              <div>
                <span className="metric-label">Harder progression</span>
                <p>{meta.harderProgression}</p>
              </div>
            </div>
          </div>

          <div className="studio-side">
            <div className="studio-panel timer-box">
              <div className="panel-title-row">
                <h3><Clock3 size={16} /> Rest timer</h3>
                <span className="muted-text tabular">{formatTimeMMSS(rx.restSeconds)} default</span>
              </div>
              <div className="big-timer tabular">{formatTimeMMSS(restTimer.remaining)}</div>
              <div className="btn-group centered">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => (restTimer.running ? restTimer.pause() : restTimer.start())}
                >
                  {restTimer.running ? <Pause size={15} /> : <Play size={15} />}
                  <span>{restTimer.running ? 'Pause' : 'Start'}</span>
                </button>
                <button type="button" className="btn-secondary" onClick={() => restTimer.reset(rx.restSeconds)}>
                  <RotateCcw size={15} />
                  <span>Reset</span>
                </button>
              </div>
              <div className="btn-group centered">
                <button type="button" className="dock-btn" onClick={() => restTimer.adjust(-15)}>−15s</button>
                <button type="button" className="dock-btn" onClick={() => restTimer.adjust(15)}>+15s</button>
              </div>
            </div>

            <div className="studio-panel">
              <h3>Mastery & progression</h3>
              <p className="muted-text">{rx.progressionNote}</p>
              <button
                type="button"
                className={`btn-toggle ${isMastered ? 'is-on' : ''}`}
                onClick={() => toggleMastered(meta.asset)}
              >
                <Award size={16} />
                <span>{isMastered ? 'Mastered — harder variation unlocked' : 'Mark variation as mastered'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer Set Tracker */}
        <footer className="studio-foot">
          <div>
            <strong>{allSetsDone ? 'All sets completed' : `Set ${currentSet} of ${totalSets}`}</strong>
            <div className="set-bars" aria-label="Set progress">
              {Array.from({ length: totalSets }, (_, idx) => (
                <span key={idx} className={completedSets.includes(idx + 1) ? 'filled' : ''} />
              ))}
            </div>
          </div>
          <div className="btn-group">
            <button type="button" className="btn-primary" disabled={allSetsDone} onClick={markSetDone}>
              <CheckCircle2 size={16} />
              <span>{allSetsDone ? 'Sets recorded' : 'Complete set'}</span>
            </button>
            {onStartWorkout && (
              <button type="button" className="btn-secondary" onClick={onStartWorkout}>
                <span>Start session</span>
                <ArrowUpRight size={15} />
              </button>
            )}
          </div>
        </footer>
      </section>
    </div>
  );
}
