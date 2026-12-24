import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Wind,
  AlertCircle,
  Camera,
  CheckCircle2,
} from 'lucide-react';
import { getExerciseMedia } from '../../data/exerciseMedia';
import ExercisePhaseSVG from './ExercisePhaseSVG';

const SPEEDS = [
  { label: '2s', ms: 2000 },
  { label: '3.5s', ms: 3500 },
  { label: '5s', ms: 5000 },
];

export default function ExerciseSlideshow({ exercise }) {
  const media = useMemo(() => getExerciseMedia(exercise.asset), [exercise.asset]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(3500);
  const containerRef = useRef(null);

  const slides = useMemo(
    () => [
      {
        id: 'photo',
        short: 'Photo',
        title: media.isExactMatch ? `${exercise.name} — reference photo` : `${exercise.name} — family photo`,
        caption: exercise.startingPosition,
        cue: `Equipment: ${exercise.equipment}`,
        kind: 'photo',
      },
      {
        id: 'start',
        short: 'Start',
        title: 'Starting position',
        caption: exercise.startingPosition,
        cue: exercise.posture,
        phase: 0,
        kind: 'pose',
      },
      {
        id: 'move',
        short: 'Move',
        title: 'Controlled execution',
        caption: exercise.steps?.[0] || exercise.shortDescription,
        extra: exercise.steps?.[1] || null,
        cue: exercise.breathing,
        phase: 1,
        kind: 'pose',
      },
      {
        id: 'control',
        short: 'Control',
        title: 'Peak tension & key check',
        caption: exercise.steps?.[2] || exercise.steps?.[exercise.steps.length - 1] || exercise.posture,
        extra: exercise.steps?.[3] || null,
        cue: exercise.commonMistakes?.[0]
          ? `Avoid: ${exercise.commonMistakes[0]}`
          : exercise.safety,
        phase: 2,
        kind: 'pose',
      },
    ],
    [exercise, media]
  );

  // Reset slide cleanly when switching exercises
  useEffect(() => {
    setIndex(0);
    setPlaying(false);
  }, [exercise.asset]);

  // Respect prefers-reduced-motion when auto-advancing
  useEffect(() => {
    if (!playing) return undefined;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setPlaying(false);
      return undefined;
    }
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, speedMs);
    return () => window.clearInterval(id);
  }, [playing, speedMs, slides.length]);

  const goPrev = () => setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setIndex((prev) => (prev + 1) % slides.length);

  const handleKeyDown = (e) => {
    const tag = e.target?.tagName?.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === ' ') {
      e.preventDefault();
      setPlaying((p) => !p);
    }
  };

  const active = slides[index];
  const progressPct = ((index + 1) / slides.length) * 100;

  return (
    <div
      ref={containerRef}
      className="slideshow-shell"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={`${exercise.name} step-by-step slideshow`}
    >
      {/* Main Visual Stage */}
      <div className="slideshow-stage">
        {active.kind === 'photo' ? (
          <div className="slideshow-photo-frame">
            <img
              src={media.photo}
              alt={media.alt}
              className="slideshow-photo"
              referrerPolicy="no-referrer"
            />
            <div className="slideshow-photo-scrim" aria-hidden="true" />
            <div className="slideshow-photo-meta">
              <Camera size={14} />
              <span>{media.photoLabel}</span>
              {!media.isExactMatch && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Steps 2–4 show exact {exercise.name.toLowerCase()} form</span>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="slideshow-pose-frame">
            <ExercisePhaseSVG asset={exercise.asset} phase={active.phase} />
          </div>
        )}

        {/* Left / Right Navigation Overlays */}
        <button
          type="button"
          className="slide-nav-btn slide-prev"
          onClick={goPrev}
          aria-label="Previous slide"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          type="button"
          className="slide-nav-btn slide-next"
          onClick={goNext}
          aria-label="Next slide"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Progress Line */}
      <div className="slideshow-progress" aria-hidden="true">
        <span style={{ width: `${progressPct}%` }} />
      </div>

      {/* Slide Caption Block */}
      <div className="slideshow-caption">
        <div className="meta-line">
          <strong className="accent-emerald tabular">Slide {index + 1} of {slides.length}</strong>
          <span aria-hidden="true">·</span>
          <span>{active.title}</span>
        </div>
        <p className="body-copy">{active.caption}</p>
        {active.extra && <p className="muted-text">{active.extra}</p>}
        <div className="slideshow-cue">
          {active.id === 'move' ? (
            <Wind size={15} className="accent-cyan" />
          ) : active.id === 'control' ? (
            <AlertCircle size={15} className="accent-emerald" />
          ) : (
            <CheckCircle2 size={15} className="accent-emerald" />
          )}
          <span>{active.cue}</span>
        </div>
      </div>

      {/* Step Selector & Auto-Play Dock */}
      <div className="slideshow-controls">
        <div className="slideshow-steps" role="tablist" aria-label="Slideshow steps">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={idx === index}
              className={`dock-btn ${idx === index ? 'is-active' : ''}`}
              onClick={() => setIndex(idx)}
            >
              {idx + 1}. {s.short}
            </button>
          ))}
        </div>

        <div className="dock-group">
          <button
            type="button"
            className={`dock-btn ${playing ? 'is-active' : 'dock-primary'}`}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>

          {SPEEDS.map((sp) => (
            <button
              key={sp.label}
              type="button"
              className={`dock-btn ${speedMs === sp.ms ? 'is-active' : ''}`}
              onClick={() => setSpeedMs(sp.ms)}
              aria-label={`Set slide interval to ${sp.label}`}
            >
              {sp.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
