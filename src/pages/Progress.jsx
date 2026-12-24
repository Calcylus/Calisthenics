import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { CheckCircle2, TrendingUp, CalendarDays, Footprints, RotateCcw, Award } from 'lucide-react';
import { originalPlans } from '../data/originalPlans';
import { phases } from '../data/progressionRules';
import { useAppState } from '../hooks/useAppState';
import { formatTimeMMSS } from '../hooks/useTimer';

const tooltipStyle = {
  background: '#0d1722',
  border: '1px solid rgba(148, 210, 189, 0.22)',
  borderRadius: '10px',
  color: '#edf6f3',
  fontSize: '12px',
};

export default function Progress() {
  const { data, settings, toggleWeekDay, resetWeek, addCheckin } = useAppState();
  const week = settings.currentWeek || 1;
  const weekChecks = data?.checks?.[`week-${week}`] || [];
  const logs = data?.logs || [];
  const sessions = data?.sessions || [];
  const sprints = data?.sprints || [];

  const [chartMetric, setChartMetric] = useState('pushups');
  const [form, setForm] = useState({ pushups: '', squats: '', plankSeconds: '', weight: '', note: '' });

  const best = (key) => {
    const nums = logs.map((l) => Number(l[key])).filter((n) => Number.isFinite(n) && n > 0);
    return nums.length ? Math.max(...nums) : null;
  };

  const weeklyChartData = useMemo(
    () =>
      Array.from({ length: 12 }, (_, idx) => {
        const wk = idx + 1;
        return {
          week: `W${wk}`,
          completed: (data?.checks?.[`week-${wk}`] || []).length,
        };
      }),
    [data?.checks]
  );

  const metricSeries = useMemo(() => {
    return logs
      .map((l, idx) => ({
        label: l.date || `#${idx + 1}`,
        value: Number(l[chartMetric]),
      }))
      .filter((pt) => Number.isFinite(pt.value) && pt.value > 0);
  }, [logs, chartMetric]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.pushups && !form.squats && !form.plankSeconds && !form.weight) return;
    addCheckin(form);
    setForm({ pushups: '', squats: '', plankSeconds: '', weight: '', note: '' });
  };

  const metricMeta = {
    pushups: { title: 'Push-up progression', unit: 'reps', color: '#34d399' },
    squats: { title: 'Squat progression', unit: 'reps', color: '#22d3ee' },
    plankSeconds: { title: 'Plank duration', unit: 'sec', color: '#6ee7b7' },
    weight: { title: 'Bodyweight trend (optional)', unit: 'kg', color: '#5eead4' },
  };

  return (
    <div className="page-stack">
      <header className="page-header">
        <h1>Progress & records</h1>
        <p className="muted-text">
          Track weekly consistency, strength progression and optional bodyweight check-ins. Only your real recorded entries are plotted.
        </p>
      </header>

      {/* Personal Records KPI Grid */}
      <section className="kpi-grid">
        <div className="glass-card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Strength sessions</span>
            <CheckCircle2 size={17} className="accent-emerald" />
          </div>
          <strong className="kpi-value tabular">{sessions.length}</strong>
          <span className="kpi-sub">Saved guided sessions</span>
        </div>

        <div className="glass-card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Best push-ups</span>
            <Award size={17} className="accent-emerald" />
          </div>
          <strong className="kpi-value tabular">{best('pushups') ?? '—'}</strong>
          <span className="kpi-sub">Clean repetitions</span>
        </div>

        <div className="glass-card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Best plank</span>
            <TrendingUp size={17} className="accent-cyan" />
          </div>
          <strong className="kpi-value tabular">{best('plankSeconds') ? `${best('plankSeconds')}s` : '—'}</strong>
          <span className="kpi-sub">Best squat set: {best('squats') ?? '—'}</span>
        </div>

        <div className="glass-card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Sprint sessions</span>
            <Footprints size={17} className="accent-cyan" />
          </div>
          <strong className="kpi-value tabular">{sprints.length}</strong>
          <span className="kpi-sub">Optional conditioning</span>
        </div>
      </section>

      {/* Consistency Checklist + New Check-In Form */}
      <section className="split-two">
        <div className="glass-card panel-pad">
          <div className="section-head compact">
            <div>
              <h2>Week {week} consistency</h2>
              <p className="muted-text">Tick off each of the four original strength sessions.</p>
            </div>
            <span className="inline-highlight tabular">{Math.round((weekChecks.length / 4) * 100)}%</span>
          </div>

          <div className="thin-bar wide" style={{ margin: '12px 0' }}>
            <span style={{ width: `${(weekChecks.length / 4) * 100}%` }} />
          </div>
          <p className="muted-text tabular" style={{ marginBottom: 12 }}>
            {weekChecks.length} of 4 sessions completed
          </p>

          <div className="check-list">
            {originalPlans.map((plan, idx) => (
              <label key={plan.id} className="check-item">
                <input
                  type="checkbox"
                  checked={weekChecks.includes(idx)}
                  onChange={() => toggleWeekDay(week, idx)}
                />
                <span>
                  <strong>{plan.day}</strong> — {plan.title}
                </span>
              </label>
            ))}
          </div>

          <button type="button" className="btn-secondary btn-sm" style={{ marginTop: 14 }} onClick={() => resetWeek(week)}>
            <RotateCcw size={14} />
            <span>Reset Week {week}</span>
          </button>
        </div>

        <div className="glass-card panel-pad">
          <h2>Strength & bodyweight check-in</h2>
          <p className="muted-text">
            You do not need to know your weight today. Log clean repetitions or plank seconds whenever ready.
          </p>

          <form className="form-grid" onSubmit={handleSubmit}>
            <label>
              Clean push-ups
              <input
                type="number"
                min="0"
                max="200"
                inputMode="numeric"
                value={form.pushups}
                onChange={(e) => setForm({ ...form, pushups: e.target.value })}
                placeholder="e.g. 8"
              />
            </label>
            <label>
              Bodyweight squats
              <input
                type="number"
                min="0"
                max="300"
                inputMode="numeric"
                value={form.squats}
                onChange={(e) => setForm({ ...form, squats: e.target.value })}
                placeholder="e.g. 15"
              />
            </label>
            <label>
              Plank hold (seconds)
              <input
                type="number"
                min="0"
                max="600"
                inputMode="numeric"
                value={form.plankSeconds}
                onChange={(e) => setForm({ ...form, plankSeconds: e.target.value })}
                placeholder="e.g. 30"
              />
            </label>
            <label>
              Bodyweight (kg) · optional
              <input
                type="number"
                min="20"
                max="300"
                step="0.1"
                inputMode="decimal"
                value={form.weight}
                onChange={(e) => setForm({ ...form, weight: e.target.value })}
                placeholder="Leave blank if unknown"
              />
            </label>
            <label className="span-2">
              Notes (optional)
              <input
                type="text"
                maxLength={120}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="How did form and energy feel?"
              />
            </label>
            <div className="span-2">
              <button type="submit" className="btn-primary">Save check-in</button>
            </div>
          </form>
        </div>
      </section>

      {/* Interactive Trend Chart */}
      <section className="glass-card panel-pad">
        <div className="section-head compact wrap-head">
          <div>
            <h2>{metricMeta[chartMetric].title}</h2>
            <p className="muted-text">Switch metrics to inspect your real recorded check-ins.</p>
          </div>
          <div className="segmented-tabs">
            {Object.entries(metricMeta).map(([key, info]) => (
              <button
                key={key}
                type="button"
                className={chartMetric === key ? 'is-active' : ''}
                onClick={() => setChartMetric(key)}
              >
                {key === 'plankSeconds' ? 'Plank' : key === 'weight' ? 'Weight' : key[0].toUpperCase() + key.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {metricSeries.length >= 2 ? (
          <div className="chart-box">
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={metricSeries}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="label" stroke="#93a7a2" fontSize={11} tickLine={false} />
                <YAxis stroke="#93a7a2" fontSize={11} tickLine={false} allowDecimals={chartMetric === 'weight'} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v} ${metricMeta[chartMetric].unit}`, metricMeta[chartMetric].title]} />
                <Line type="monotone" dataKey="value" stroke={metricMeta[chartMetric].color} strokeWidth={3} dot={{ r: 4, fill: metricMeta[chartMetric].color }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="empty-box dashed">
            <p className="muted-text">
              Save at least two {chartMetric === 'plankSeconds' ? 'plank' : chartMetric} check-ins to display the progression line chart.
            </p>
          </div>
        )}
      </section>

      {/* 12-Week Completion Bar Chart */}
      <section className="glass-card panel-pad">
        <div className="section-head compact">
          <div>
            <h2>12-week completion overview</h2>
            <p className="muted-text">Completed strength sessions out of 4 for each week of the programme.</p>
          </div>
          <CalendarDays size={18} className="accent-emerald" />
        </div>
        <div className="chart-box">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weeklyChartData}>
              <CartesianGrid stroke="rgba(255,255,255,0.07)" vertical={false} />
              <XAxis dataKey="week" stroke="#93a7a2" fontSize={11} tickLine={false} />
              <YAxis domain={[0, 4]} ticks={[0, 1, 2, 3, 4]} stroke="#93a7a2" fontSize={11} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v} / 4 sessions`, 'Completed']} />
              <Bar dataKey="completed" fill="#34d399" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="phase-strip compact">
          {phases.map((p) => (
            <div key={p.id} className="phase-cell">
              <span className="phase-range tabular">{p.range}</span>
              <strong>{p.name}</strong>
              <span className="muted-text">{p.rirNote}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Check-in History & Workout History */}
      <section className="split-two">
        <div className="glass-card panel-pad">
          <h2>Recent check-ins</h2>
          {logs.length === 0 ? (
            <p className="muted-text">No check-ins recorded yet.</p>
          ) : (
            <div className="history-table">
              {logs.slice(-10).reverse().map((l) => (
                <div key={l.id} className="history-row">
                  <div>
                    <strong className="tabular">{l.date}</strong>
                    {l.note && <span className="muted-text">{l.note}</span>}
                  </div>
                  <div className="history-vals tabular">
                    {l.pushups !== '—' && <span>{l.pushups} push-ups</span>}
                    {l.squats && <span>{l.squats} squats</span>}
                    {l.plankSeconds && <span>{l.plankSeconds}s plank</span>}
                    {l.weight && <span>{l.weight} kg</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card panel-pad">
          <h2>Workout & sprint history</h2>
          {sessions.length === 0 && sprints.length === 0 ? (
            <p className="muted-text">Finish a guided workout or sprint session to review your history here.</p>
          ) : (
            <div className="history-table">
              {[...sessions.map((s) => ({ ...s, kind: 'strength' })), ...sprints.map((s) => ({ ...s, kind: 'sprint', planTitle: 'Sprint conditioning' }))]
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .slice(0, 10)
                .map((item) => (
                  <div key={item.id} className="history-row">
                    <div>
                      <strong>{item.planTitle}</strong>
                      <span className="muted-text tabular">
                        {new Date(item.date).toLocaleDateString()} · Week {item.week}
                      </span>
                    </div>
                    <div className="history-vals tabular">
                      {item.kind === 'strength' ? (
                        <span>{item.setsCompleted || 0} sets · {formatTimeMMSS(item.durationSec || 0)}</span>
                      ) : (
                        <span>{item.repeats || 3} sprints · {formatTimeMMSS(item.durationSec || 0)}</span>
                      )}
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
