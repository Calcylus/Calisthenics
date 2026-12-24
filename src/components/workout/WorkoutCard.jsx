import React from 'react';
import { Check, ChevronRight, Clock3, Play, Award } from 'lucide-react';
import { getPrescription } from '../../data/progressionRules';
import { getExerciseMeta } from '../../data/exerciseLibrary';
import { getExerciseMedia } from '../../data/exerciseMedia';

export default function WorkoutCard({
  plan,
  week,
  masteredMap = {},
  checked = false,
  onToggleComplete,
  onSelectExercise,
  onStartWorkout,
}) {
  return (
    <article className="glass-card workout-card">
      <div className="workout-card-top">
        <div>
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
        </div>
        {onToggleComplete && (
          <button
            type="button"
            className={`check-circle ${checked ? 'is-checked' : ''}`}
            onClick={onToggleComplete}
            aria-label={checked ? `Mark ${plan.day} incomplete` : `Mark ${plan.day} complete`}
            title={checked ? 'Completed' : 'Mark complete'}
          >
            {checked && <Check size={16} />}
          </button>
        )}
      </div>

      <div className="workout-exercise-rows">
        {plan.items.map((item, idx) => {
          const meta = getExerciseMeta(item.asset || item.name);
          const media = getExerciseMedia(meta.asset);
          const rx = getPrescription(item, week, masteredMap);
          return (
            <button
              key={`${plan.id}-${item.id || idx}`}
              type="button"
              className="ex-row"
              onClick={() =>
                onSelectExercise({
                  ...item,
                  sets: rx.sets,
                  setsCount: rx.sets,
                  baseTarget: item.target,
                  target: rx.target,
                  asset: meta.asset,
                  name: meta.name,
                  initialTab: 'slideshow',
                })
              }
            >
              <div className="ex-row-art">
                <img
                  src={media.photo}
                  alt={media.alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="ex-row-main">
                <div className="ex-row-title">
                  <strong>{meta.name}</strong>
                  {rx.isMastered && (
                    <Award size={13} className="accent-emerald" aria-label="Mastered variation" />
                  )}
                </div>
                <span className="ex-row-target">{rx.target}</span>
              </div>
              <div className="ex-row-sets tabular">{rx.setsLabel}</div>
              <ChevronRight size={16} className="ex-row-chev" />
            </button>
          );
        })}
      </div>

      <div className="workout-card-bottom">
        <span className="muted-text inline-meta">
          <Clock3 size={14} /> {plan.estimatedMinutes || '35–50 min'}
        </span>
        <button type="button" className="btn-primary btn-sm" onClick={onStartWorkout}>
          <Play size={14} />
          <span>Start workout</span>
        </button>
      </div>
    </article>
  );
}
