import React, { useMemo, useState } from 'react';
import { Search, Box, Images, Award } from 'lucide-react';
import { originalPlans } from '../data/originalPlans';
import { sprintPlan } from '../data/sprintPlan';
import { exerciseLibrary } from '../data/exerciseLibrary';
import { getExerciseMedia } from '../data/exerciseMedia';
import { getPrescription } from '../data/progressionRules';
import { useAppState } from '../hooks/useAppState';

const CATEGORIES = ['All', 'Push', 'Legs', 'Pull', 'Core', 'Full Body', 'Conditioning'];

export default function ExerciseLibrary({ onSelectExercise, onStartPlan }) {
  const { data, settings } = useAppState();
  const week = settings.currentWeek || 1;
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const catalog = useMemo(() => {
    const planItemMap = new Map();
    [...originalPlans, sprintPlan].forEach((plan) => {
      plan.items.forEach((item) => {
        if (!planItemMap.has(item.asset)) {
          planItemMap.set(item.asset, { plan, item });
        }
      });
    });

    return Object.values(exerciseLibrary).map((meta) => {
      const ref = planItemMap.get(meta.asset);
      const rx = getPrescription(
        ref?.item || { sets: 3, target: meta.mode === 'duration' ? '20–30 seconds' : '8–12 reps', asset: meta.asset },
        week,
        data?.mastered || {}
      );
      return { meta, rx, plan: ref?.plan || originalPlans[0] };
    });
  }, [week, data?.mastered]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter(({ meta }) => {
      const matchesCat = category === 'All' || meta.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return `${meta.name} ${meta.muscles} ${meta.equipment} ${meta.category}`.toLowerCase().includes(q);
    });
  }, [catalog, query, category]);

  return (
    <div className="page-stack">
      <header className="page-header">
        <h1>Exercise library</h1>
        <p className="muted-text">
          Tap any card to open its step-by-step photo slideshow, biomechanical pose breakdown and interactive 3D demonstration. Showing Week {week} prescriptions.
        </p>
      </header>

      <div className="library-toolbar">
        <div className="search-input-wrap">
          <Search size={17} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search exercises, muscle groups or equipment…"
            aria-label="Search exercises"
          />
        </div>

        <div className="filter-tabs" role="tablist" aria-label="Filter by movement category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              className={category === cat ? 'is-active' : ''}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card empty-box">
          <h3>No exercises match your search</h3>
          <p className="muted-text">Try a different muscle group or clear the active category filter.</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <section className="library-grid">
          {filtered.map(({ meta, rx, plan }) => {
            const media = getExerciseMedia(meta.asset);
            const openPayload = (initialTab) => ({
              asset: meta.asset,
              name: meta.name,
              sets: rx.sets,
              setsCount: rx.sets,
              baseTarget: meta.mode === 'duration' ? '20–30 seconds' : '8–12 reps',
              target: rx.target,
              initialTab,
            });
            return (
              <article key={meta.asset} className="glass-card lib-card">
                <div
                  className="lib-card-media"
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectExercise(openPayload('slideshow'))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectExercise(openPayload('slideshow'));
                    }
                  }}
                  aria-label={`Open ${meta.name} photo slideshow`}
                >
                  <img
                    src={media.photo}
                    alt={media.alt}
                    className="lib-card-img"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                  <div className="lib-card-scrim" aria-hidden="true" />
                  <span className="lib-photo-caption">
                    {media.isExactMatch ? 'Exact photo · 4-step guide' : 'Family photo · 4-step guide'}
                  </span>
                </div>

                <div className="lib-card-body">
                  <div className="meta-line">
                    <span>{meta.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{meta.level}</span>
                    {rx.isMastered && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="accent-emerald inline-meta"><Award size={12} /> Mastered</span>
                      </>
                    )}
                  </div>
                  <h3>{meta.name}</h3>
                  <p className="muted-text lib-desc">{meta.shortDescription}</p>
                  <div className="lib-meta-grid">
                    <div>
                      <span className="metric-label">Muscles</span>
                      <span>{meta.muscles}</span>
                    </div>
                    <div>
                      <span className="metric-label">Week {week}</span>
                      <span className="tabular">{rx.setsLabel} · {rx.target.split(';')[0]}</span>
                    </div>
                  </div>
                  <p className="muted-text lib-equip">Equipment: {meta.equipment} · {plan.day}</p>

                  <div className="lib-card-actions">
                    <button
                      type="button"
                      className="btn-primary btn-sm"
                      onClick={() => onSelectExercise(openPayload('slideshow'))}
                    >
                      <Images size={14} />
                      <span>Slideshow</span>
                    </button>
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => onSelectExercise(openPayload('3d'))}
                    >
                      <Box size={14} />
                      <span>3D Demo</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
