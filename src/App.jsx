import React, { useState } from 'react';
import { AppStateProvider, useAppState } from './hooks/useAppState';
import { TimerProvider } from './hooks/useTimer';
import AppShell from './components/layout/AppShell';
import ErrorBoundary from './components/common/ErrorBoundary';
import ExerciseModal from './components/exercise/ExerciseModal';
import Dashboard from './pages/Dashboard';
import WorkoutPlan from './pages/WorkoutPlan';
import ExerciseLibrary from './pages/ExerciseLibrary';
import WorkoutMode from './pages/WorkoutMode';
import Progress from './pages/Progress';
import Nutrition from './pages/Nutrition';
import Recovery from './pages/Recovery';
import Settings from './pages/Settings';

function AppInner() {
  const { loading, settings, setActiveWorkout } = useAppState();
  const [page, setPage] = useState('dashboard');
  const [selectedExercise, setSelectedExercise] = useState(null);

  const startPlan = (plan) => {
    setActiveWorkout({
      plan,
      week: settings.currentWeek || 1,
      startedAt: Date.now(),
      currentExerciseIndex: 0,
      currentSet: 1,
      completedSets: {},
      totalRestSec: 0,
    });
    setPage('workout-mode');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigate = (nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="boot-screen" role="status" aria-live="polite">
        <div className="boot-spinner" aria-hidden="true" />
        <strong>Loading Calisthenics Mass Builder…</strong>
        <span className="muted-text">Preparing your offline training workspace</span>
      </div>
    );
  }

  return (
    <TimerProvider
      feedbackOptions={{
        soundEnabled: settings.soundEnabled,
        vibrationEnabled: settings.vibrationEnabled,
      }}
    >
      <AppShell page={page} onNavigate={navigate}>
        <ErrorBoundary>
          {page === 'dashboard' && <Dashboard onNavigate={navigate} onStartPlan={startPlan} />}
          {page === 'workouts' && (
            <WorkoutPlan
              onSelectExercise={setSelectedExercise}
              onStartPlan={startPlan}
              onNavigate={navigate}
            />
          )}
          {page === 'library' && (
            <ExerciseLibrary
              onSelectExercise={setSelectedExercise}
              onStartPlan={startPlan}
            />
          )}
          {page === 'workout-mode' && (
            <WorkoutMode
              onSelectExercise={setSelectedExercise}
              onNavigate={navigate}
              onExit={() => navigate('workouts')}
            />
          )}
          {page === 'progress' && <Progress />}
          {page === 'nutrition' && <Nutrition />}
          {page === 'recovery' && <Recovery />}
          {page === 'settings' && <Settings />}
        </ErrorBoundary>
      </AppShell>

      {selectedExercise && (
        <ExerciseModal
          exercise={selectedExercise}
          initialTab={selectedExercise.initialTab || 'slideshow'}
          week={settings.currentWeek || 1}
          onClose={() => setSelectedExercise(null)}
        />
      )}
    </TimerProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppStateProvider>
        <AppInner />
      </AppStateProvider>
    </ErrorBoundary>
  );
}
