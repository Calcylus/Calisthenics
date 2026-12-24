import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { triggerFeedback } from '../services/audio';
import { buildSprintSteps } from '../data/sprintPlan';

// Local timestamp-based countdown hook (survives screen lock / backgrounding / tab switch)
export function useCountdown(initialSeconds = 90, { onComplete, feedbackOptions } = {}) {
  const [duration, setDuration] = useState(initialSeconds);
  const [remaining, setRemaining] = useState(initialSeconds);
  const [running, setRunning] = useState(false);
  const endAtRef = useRef(0);
  const onCompleteRef = useRef(onComplete);
  const feedbackRef = useRef(feedbackOptions);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    feedbackRef.current = feedbackOptions;
  }, [feedbackOptions]);

  useEffect(() => {
    if (!running) return undefined;
    const sync = () => {
      const next = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setRemaining(next);
      if (next === 0) {
        setRunning(false);
        endAtRef.current = 0;
        if (feedbackRef.current) triggerFeedback('rest', feedbackRef.current);
        onCompleteRef.current?.();
      }
    };
    const id = window.setInterval(sync, 200);
    const onVis = () => {
      if (document.visibilityState === 'visible') sync();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [running]);

  const start = useCallback((customSeconds) => {
    const startSec = typeof customSeconds === 'number' ? Math.max(0, customSeconds) : remaining <= 0 ? duration : remaining;
    if (typeof customSeconds === 'number') setDuration(startSec);
    setRemaining(startSec);
    endAtRef.current = Date.now() + startSec * 1000;
    setRunning(true);
  }, [remaining, duration]);

  const pause = useCallback(() => {
    if (endAtRef.current > 0) {
      setRemaining(Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000)));
    }
    setRunning(false);
  }, []);

  const reset = useCallback((newSeconds) => {
    const target = typeof newSeconds === 'number' ? Math.max(0, newSeconds) : duration;
    endAtRef.current = 0;
    setRunning(false);
    setDuration(target);
    setRemaining(target);
  }, [duration]);

  const adjust = useCallback((delta) => {
    setRemaining((curr) => {
      const next = Math.max(0, curr + delta);
      if (running) endAtRef.current = Date.now() + next * 1000;
      return next;
    });
  }, [running]);

  return { duration, remaining, running, start, pause, reset, adjust };
}

// Persistent global timer context so rest, exercise, and sprint timers continue across navigation.
const TimerContext = createContext(null);

export function TimerProvider({ children, feedbackOptions }) {
  const feedbackRef = useRef(feedbackOptions);
  useEffect(() => {
    feedbackRef.current = feedbackOptions;
  }, [feedbackOptions]);

  // Shared rest timer
  const [restDuration, setRestDuration] = useState(90);
  const [restRemaining, setRestRemaining] = useState(90);
  const [restRunning, setRestRunning] = useState(false);
  const [restLabel, setRestLabel] = useState('Rest interval');
  const restEndRef = useRef(0);
  const restCompleteCb = useRef(null);

  // Shared exercise hold/work timer
  const [exDuration, setExDuration] = useState(30);
  const [exRemaining, setExRemaining] = useState(30);
  const [exRunning, setExRunning] = useState(false);
  const [exLabel, setExLabel] = useState('Exercise timer');
  const exEndRef = useRef(0);

  // Shared sprint interval timer
  const [sprintSteps, setSprintSteps] = useState([]);
  const [sprintStepIndex, setSprintStepIndex] = useState(0);
  const [sprintRemaining, setSprintRemaining] = useState(0);
  const [sprintRunning, setSprintRunning] = useState(false);
  const [sprintCompleted, setSprintCompleted] = useState(false);
  const [sprintElapsedSec, setSprintElapsedSec] = useState(0);
  const sprintEndRef = useRef(0);
  const sprintStartedAtRef = useRef(0);

  // Single accurate tick loop checking Date.now() timestamps
  useEffect(() => {
    if (!restRunning && !exRunning && !sprintRunning) return undefined;

    const tick = () => {
      const now = Date.now();
      if (restRunning && restEndRef.current > 0) {
        const next = Math.max(0, Math.ceil((restEndRef.current - now) / 1000));
        setRestRemaining(next);
        if (next === 0) {
          setRestRunning(false);
          restEndRef.current = 0;
          triggerFeedback('rest', feedbackRef.current);
          const cb = restCompleteCb.current;
          restCompleteCb.current = null;
          cb?.();
        }
      }
      if (exRunning && exEndRef.current > 0) {
        const next = Math.max(0, Math.ceil((exEndRef.current - now) / 1000));
        setExRemaining(next);
        if (next === 0) {
          setExRunning(false);
          exEndRef.current = 0;
          triggerFeedback('complete', feedbackRef.current);
        }
      }
      if (sprintRunning && sprintEndRef.current > 0) {
        const next = Math.max(0, Math.ceil((sprintEndRef.current - now) / 1000));
        setSprintRemaining(next);
        if (sprintStartedAtRef.current > 0) {
          setSprintElapsedSec(Math.round((now - sprintStartedAtRef.current) / 1000));
        }
        if (next === 0) {
          setSprintStepIndex((idx) => {
            const nextIdx = idx + 1;
            if (nextIdx >= sprintSteps.length) {
              setSprintRunning(false);
              setSprintCompleted(true);
              sprintEndRef.current = 0;
              triggerFeedback('complete', feedbackRef.current);
              return idx;
            }
            const nextStep = sprintSteps[nextIdx];
            setSprintRemaining(nextStep.duration);
            sprintEndRef.current = Date.now() + nextStep.duration * 1000;
            triggerFeedback(nextStep.type === 'sprint' ? 'sprint-go' : 'rest', feedbackRef.current);
            return nextIdx;
          });
        }
      }
    };

    const id = window.setInterval(tick, 200);
    const onVis = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [restRunning, exRunning, sprintRunning, sprintSteps]);

  // Rest timer controls
  const startRest = useCallback((seconds, label, onDone) => {
    const sec = typeof seconds === 'number' ? Math.max(0, seconds) : restRemaining > 0 ? restRemaining : restDuration;
    if (typeof seconds === 'number') setRestDuration(sec);
    if (label) setRestLabel(label);
    restCompleteCb.current = onDone || null;
    setRestRemaining(sec);
    restEndRef.current = Date.now() + sec * 1000;
    setRestRunning(true);
  }, [restRemaining, restDuration]);

  const pauseRest = useCallback(() => {
    if (restEndRef.current > 0) {
      setRestRemaining(Math.max(0, Math.ceil((restEndRef.current - Date.now()) / 1000)));
    }
    setRestRunning(false);
  }, []);

  const resetRest = useCallback((seconds) => {
    const sec = typeof seconds === 'number' ? Math.max(0, seconds) : restDuration;
    setRestRunning(false);
    restEndRef.current = 0;
    restCompleteCb.current = null;
    setRestDuration(sec);
    setRestRemaining(sec);
  }, [restDuration]);

  const adjustRest = useCallback((delta) => {
    setRestRemaining((curr) => {
      const next = Math.max(0, curr + delta);
      if (restRunning) restEndRef.current = Date.now() + next * 1000;
      return next;
    });
  }, [restRunning]);

  // Exercise timer controls
  const startExerciseTimer = useCallback((seconds, label) => {
    const sec = typeof seconds === 'number' ? Math.max(0, seconds) : exRemaining > 0 ? exRemaining : exDuration;
    if (typeof seconds === 'number') setExDuration(sec);
    if (label) setExLabel(label);
    setExRemaining(sec);
    exEndRef.current = Date.now() + sec * 1000;
    setExRunning(true);
  }, [exRemaining, exDuration]);

  const pauseExerciseTimer = useCallback(() => {
    if (exEndRef.current > 0) {
      setExRemaining(Math.max(0, Math.ceil((exEndRef.current - Date.now()) / 1000)));
    }
    setExRunning(false);
  }, []);

  const resetExerciseTimer = useCallback((seconds) => {
    const sec = typeof seconds === 'number' ? Math.max(0, seconds) : exDuration;
    setExRunning(false);
    exEndRef.current = 0;
    setExDuration(sec);
    setExRemaining(sec);
  }, [exDuration]);

  // Sprint interval timer controls
  const initSprint = useCallback((config) => {
    const steps = buildSprintSteps(config);
    setSprintSteps(steps);
    setSprintStepIndex(0);
    setSprintRemaining(steps[0]?.duration || 0);
    setSprintRunning(false);
    setSprintCompleted(false);
    setSprintElapsedSec(0);
    sprintEndRef.current = 0;
    sprintStartedAtRef.current = 0;
    return steps;
  }, []);

  const startSprint = useCallback((config) => {
    let steps = sprintSteps;
    let idx = sprintStepIndex;
    let rem = sprintRemaining;
    if (config) {
      steps = buildSprintSteps(config);
      setSprintSteps(steps);
      idx = 0;
      rem = steps[0]?.duration || 0;
      setSprintStepIndex(0);
      setSprintRemaining(rem);
      setSprintCompleted(false);
      setSprintElapsedSec(0);
      sprintStartedAtRef.current = Date.now();
    } else {
      if (!steps.length) return;
      if (sprintCompleted) {
        idx = 0;
        rem = steps[0]?.duration || 0;
        setSprintStepIndex(0);
        setSprintRemaining(rem);
        setSprintCompleted(false);
        setSprintElapsedSec(0);
        sprintStartedAtRef.current = Date.now();
      } else if (!sprintStartedAtRef.current) {
        sprintStartedAtRef.current = Date.now();
      }
    }
    sprintEndRef.current = Date.now() + rem * 1000;
    setSprintRunning(true);
    triggerFeedback(steps[idx]?.type === 'sprint' ? 'sprint-go' : 'tick', feedbackRef.current);
  }, [sprintSteps, sprintStepIndex, sprintRemaining, sprintCompleted]);

  const pauseSprint = useCallback(() => {
    if (sprintEndRef.current > 0) {
      setSprintRemaining(Math.max(0, Math.ceil((sprintEndRef.current - Date.now()) / 1000)));
    }
    setSprintRunning(false);
  }, []);

  const skipSprintStep = useCallback(() => {
    if (!sprintSteps.length) return;
    const nextIdx = sprintStepIndex + 1;
    if (nextIdx >= sprintSteps.length) {
      setSprintRunning(false);
      setSprintCompleted(true);
      setSprintRemaining(0);
      sprintEndRef.current = 0;
      triggerFeedback('complete', feedbackRef.current);
      return;
    }
    const nextStep = sprintSteps[nextIdx];
    setSprintStepIndex(nextIdx);
    setSprintRemaining(nextStep.duration);
    if (sprintRunning) {
      sprintEndRef.current = Date.now() + nextStep.duration * 1000;
      triggerFeedback(nextStep.type === 'sprint' ? 'sprint-go' : 'rest', feedbackRef.current);
    }
  }, [sprintSteps, sprintStepIndex, sprintRunning]);

  const resetSprint = useCallback((config) => {
    const steps = config ? buildSprintSteps(config) : sprintSteps;
    if (config) setSprintSteps(steps);
    setSprintStepIndex(0);
    setSprintRemaining(steps[0]?.duration || 0);
    setSprintRunning(false);
    setSprintCompleted(false);
    setSprintElapsedSec(0);
    sprintEndRef.current = 0;
    sprintStartedAtRef.current = 0;
  }, [sprintSteps]);

  const value = {
    rest: { duration: restDuration, remaining: restRemaining, running: restRunning, label: restLabel, start: startRest, pause: pauseRest, reset: resetRest, adjust: adjustRest },
    exercise: { duration: exDuration, remaining: exRemaining, running: exRunning, label: exLabel, start: startExerciseTimer, pause: pauseExerciseTimer, reset: resetExerciseTimer },
    sprint: {
      steps: sprintSteps,
      stepIndex: sprintStepIndex,
      currentStep: sprintSteps[sprintStepIndex] || null,
      remaining: sprintRemaining,
      running: sprintRunning,
      completed: sprintCompleted,
      elapsedSec: sprintElapsedSec,
      init: initSprint,
      start: startSprint,
      pause: pauseSprint,
      skip: skipSprintStep,
      reset: resetSprint,
    },
  };

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}

export function useGlobalTimers() {
  const ctx = useContext(TimerContext);
  if (!ctx) throw new Error('useGlobalTimers must be used inside TimerProvider');
  return ctx;
}

export function formatTimeMMSS(totalSeconds = 0) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}
