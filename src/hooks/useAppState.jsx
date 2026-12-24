import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { writeAppData } from '../services/database';
import { initializeAndMigrateData } from '../services/migration';
import { loadSettings, saveSettings } from '../services/settings';

const AppStateContext = createContext(null);

export function AppStateProvider({ children }) {
  const [data, setData] = useState(null);
  const [settings, setSettingsState] = useState(loadSettings);
  const [loading, setLoading] = useState(true);
  const [migrationNotice, setMigrationNotice] = useState(null);
  const [activeWorkout, setActiveWorkout] = useState(null); // { plan, week, startedAt, completedSets, currentExerciseIndex, currentSet, totalRestSec }
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, tone = 'success') => {
    setToast({ message, tone, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Initialize IndexedDB and migrate legacy V1/V2 records safely on boot
  useEffect(() => {
    let cancelled = false;
    initializeAndMigrateData()
      .then((res) => {
        if (cancelled) return;
        setData(res.data);
        if (res.migratedFrom) {
          setMigrationNotice({
            sourceKey: res.migratedFrom,
            status: res.status,
            logCount: res.data.logs.length,
            weeksCount: Object.keys(res.data.checks).length,
          });
        }
      })
      .catch((err) => {
        console.error('Database initialization error:', err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist theme accent attribute cleanly
  useEffect(() => {
    document.documentElement.dataset.accent = settings.accent || 'emerald';
  }, [settings.accent]);

  const updateSettings = useCallback((updater) => {
    setSettingsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      saveSettings(next);
      return next;
    });
  }, []);

  const updateData = useCallback((updater) => {
    setData((prev) => {
      if (!prev) return prev;
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeAppData(next).catch((err) => console.error('Failed to persist data', err));
      return next;
    });
  }, []);

  const replaceAll = useCallback((newData, newSettings = null) => {
    setData(newData);
    writeAppData(newData).catch((err) => console.error('Failed to persist restored data', err));
    if (newSettings) {
      setSettingsState(newSettings);
      saveSettings(newSettings);
    }
  }, []);

  const toggleWeekDay = useCallback(
    (week, dayIndex) => {
      updateData((prev) => {
        const key = `week-${week}`;
        const existing = prev.checks[key] || [];
        const nextArr = existing.includes(dayIndex)
          ? existing.filter((x) => x !== dayIndex)
          : [...existing, dayIndex].sort((a, b) => a - b);
        return { ...prev, checks: { ...prev.checks, [key]: nextArr } };
      });
    },
    [updateData]
  );

  const resetWeek = useCallback(
    (week) => {
      updateData((prev) => {
        const nextChecks = { ...prev.checks };
        delete nextChecks[`week-${week}`];
        return { ...prev, checks: nextChecks };
      });
    },
    [updateData]
  );

  const toggleMastered = useCallback(
    (asset) => {
      updateData((prev) => {
        const current = Boolean(prev.mastered?.[asset]);
        return {
          ...prev,
          mastered: {
            ...prev.mastered,
            [asset]: !current,
          },
        };
      });
    },
    [updateData]
  );

  const addCheckin = useCallback(
    (entry) => {
      const record = {
        id: `log-${Date.now()}`,
        date: new Date().toLocaleDateString(),
        isoDate: new Date().toISOString(),
        pushups: entry.pushups !== '' && entry.pushups !== undefined ? String(entry.pushups) : '—',
        squats: entry.squats !== '' && entry.squats !== undefined ? String(entry.squats) : '',
        plankSeconds: entry.plankSeconds !== '' && entry.plankSeconds !== undefined ? String(entry.plankSeconds) : '',
        weight: entry.weight !== '' && entry.weight !== undefined ? String(entry.weight) : '',
        note: entry.note || '',
      };
      updateData((prev) => ({ ...prev, logs: [...prev.logs, record] }));
      showToast('Check-in saved to your progress log.');
    },
    [updateData, showToast]
  );

  const addRecoveryLog = useCallback(
    (entry) => {
      const record = {
        id: `rec-${Date.now()}`,
        date: new Date().toLocaleDateString(),
        isoDate: new Date().toISOString(),
        sleepHours: entry.sleepHours || '',
        soreness: Number(entry.soreness || 1),
        fatigue: Number(entry.fatigue || 1),
        note: entry.note || '',
      };
      updateData((prev) => ({ ...prev, recoveryLogs: [...(prev.recoveryLogs || []), record] }));
      showToast('Recovery note recorded.');
    },
    [updateData, showToast]
  );

  const toggleMealCheck = useCallback(
    (dateKey, mealId) => {
      updateData((prev) => {
        const day = prev.mealChecks?.[dateKey] || {};
        return {
          ...prev,
          mealChecks: {
            ...prev.mealChecks,
            [dateKey]: {
              ...day,
              [mealId]: !day[mealId],
            },
          },
        };
      });
    },
    [updateData]
  );

  const recordWorkoutSession = useCallback(
    (session, markPlanIndex = -1) => {
      updateData((prev) => {
        const nextSessions = [...(prev.sessions || []), session];
        let nextChecks = prev.checks;
        if (markPlanIndex >= 0) {
          const key = `week-${session.week}`;
          const existing = prev.checks[key] || [];
          if (!existing.includes(markPlanIndex)) {
            nextChecks = {
              ...prev.checks,
              [key]: [...existing, markPlanIndex].sort((a, b) => a - b),
            };
          }
        }
        return { ...prev, sessions: nextSessions, checks: nextChecks };
      });
      showToast('Workout session saved!');
    },
    [updateData, showToast]
  );

  const recordSprintSession = useCallback(
    (sprint) => {
      updateData((prev) => ({
        ...prev,
        sprints: [...(prev.sprints || []), sprint],
      }));
      showToast('Sprint conditioning session logged.');
    },
    [updateData, showToast]
  );

  const value = {
    data,
    settings,
    loading,
    migrationNotice,
    dismissMigrationNotice: () => setMigrationNotice(null),
    activeWorkout,
    setActiveWorkout,
    toast,
    showToast,
    updateSettings,
    updateData,
    replaceAll,
    toggleWeekDay,
    resetWeek,
    toggleMastered,
    addCheckin,
    addRecoveryLog,
    toggleMealCheck,
    recordWorkoutSession,
    recordSprintSession,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
