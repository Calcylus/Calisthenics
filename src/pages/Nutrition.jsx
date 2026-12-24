import React from 'react';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import {
  budgetLimits,
  mealCategories,
  budgetPriorities,
  dailyMealChecklistTemplate,
} from '../data/nutritionData';
import { useAppState } from '../hooks/useAppState';

export default function Nutrition() {
  const { data, toggleMealCheck } = useAppState();
  const todayKey = new Date().toISOString().slice(0, 10);
  const todayMeals = data?.mealChecks?.[todayKey] || {};
  const checkedCount = dailyMealChecklistTemplate.filter((m) => todayMeals[m.id]).length;

  return (
    <div className="page-stack">
      <header className="page-header">
        <h1>Nutrition & affordable food guide</h1>
        <p className="muted-text">
          Practical Sierra Leone-friendly food guidance designed to strengthen your usual meals without expensive supplements or fabricated macro claims.
        </p>
      </header>

      {/* Budget Strip */}
      <section className="budget-grid">
        <div className="glass-card kpi-card">
          <span className="kpi-label">Daily extra-food ceiling</span>
          <strong className="kpi-value tabular accent-emerald">{budgetLimits.dailyCeiling}</strong>
          <span className="kpi-sub">Ceiling, not a daily requirement</span>
        </div>
        <div className="glass-card kpi-card">
          <span className="kpi-label">Weekly upper limit</span>
          <strong className="kpi-value tabular">{budgetLimits.weeklyCeiling}</strong>
          <span className="kpi-sub">Flexible around market prices</span>
        </div>
        <div className="glass-card kpi-card">
          <span className="kpi-label">Supplements</span>
          <strong className="kpi-value-sm">Optional</strong>
          <span className="kpi-sub">No mass-gainer needed</span>
        </div>
      </section>

      <div className="notice-banner amber">
        <ShieldCheck size={18} />
        <p>{budgetLimits.disclaimer}</p>
      </div>

      {/* Daily Meal Pattern Cards */}
      <section className="section-block">
        <div className="section-head">
          <div>
            <h2>Simple daily meal pattern</h2>
            <p className="muted-text">Consistent whole foods supporting strength training and steady recovery.</p>
          </div>
        </div>

        <div className="meal-grid">
          {mealCategories.map((meal) => (
            <article key={meal.id} className="glass-card meal-card">
              <div className="meal-img-wrap">
                <img src={meal.image} alt={meal.name} loading="lazy" referrerPolicy="no-referrer" />
              </div>
              <div className="meal-body">
                <div className="meta-line">
                  <span>{meal.focusLabel}</span>
                </div>
                <h3>{meal.name}</h3>
                <p className="body-copy">{meal.text}</p>
                <p className="muted-text meal-alt">
                  <strong>Budget swap:</strong> {meal.affordableAlternative}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Priorities & Today's Meal Checklist */}
      <section className="split-two">
        <div className="glass-card panel-pad">
          <h2>Best budget priorities</h2>
          <p className="muted-text" style={{ marginBottom: 14 }}>
            Labels below are general guidance only — market prices change by location and season.
          </p>
          <div className="priority-cards">
            {budgetPriorities.map((item, idx) => (
              <div key={item.id} className="priority-item">
                <span className="priority-num tabular">0{idx + 1}</span>
                <div>
                  <strong>{item.name}</strong>
                  <span className="muted-text"> — {item.role}</span>
                  <p className="muted-text">{item.detail}</p>
                  <div className="priority-meta">
                    <span>Protein note: {item.proteinEstimate}</span>
                    <span aria-hidden="true">·</span>
                    <span>Budget note: {item.priceGuidance}</span>
                  </div>
                  <p className="muted-text small-note">Alternative: {item.alternative}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card panel-pad">
          <div className="section-head compact">
            <div>
              <h2>Daily meal checklist</h2>
              <p className="muted-text">Today · {todayKey}</p>
            </div>
            <span className="inline-highlight tabular">
              {checkedCount}/{dailyMealChecklistTemplate.length}
            </span>
          </div>
          <div className="thin-bar wide" style={{ margin: '12px 0 16px' }}>
            <span style={{ width: `${(checkedCount / dailyMealChecklistTemplate.length) * 100}%` }} />
          </div>
          <div className="check-list">
            {dailyMealChecklistTemplate.map((item) => {
              const checked = Boolean(todayMeals[item.id]);
              return (
                <label key={item.id} className="check-item">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleMealCheck(todayKey, item.id)}
                  />
                  <span>{item.label}</span>
                </label>
              );
            })}
          </div>
          {checkedCount === dailyMealChecklistTemplate.length && (
            <p className="success-inline">
              <CheckCircle2 size={15} /> All daily nutrition habits checked off.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
