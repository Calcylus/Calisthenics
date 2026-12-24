// Exercise-specific 12-week progression engine.
// Genuinely updates sets, rep/duration targets, tempo, and rest across weeks 1–12.
// Harder variations are unlocked ONLY when the user confirms mastery of the current level.

import { getExerciseMeta } from './exerciseLibrary';

export const phases = [
  {
    id: 'foundation',
    name: 'Foundation',
    range: 'Weeks 1–4',
    weeks: [1, 2, 3, 4],
    description: 'Learn technique, build consistency and establish baseline performance. Leave approximately 2–3 good repetitions in reserve and avoid training to failure.',
    rirNote: '2–3 reps in reserve',
    tempoNote: 'Controlled (2s lower / 1s up)',
  },
  {
    id: 'strength',
    name: 'Strength',
    range: 'Weeks 5–8',
    weeks: [5, 6, 7, 8],
    description: 'Gradually increase repetitions, improve exercise control and add a controlled extra set on selected primary movements if recovery feels good.',
    rirNote: '1–2 reps in reserve',
    tempoNote: 'Deliberate (2–3s lower / pause)',
  },
  {
    id: 'progression',
    name: 'Progression',
    range: 'Weeks 9–10',
    weeks: [9, 10],
    description: 'Introduce harder variations when mastered, improve movement quality with slower tempo, or add controlled backpack resistance where suitable.',
    rirNote: '1–2 crisp reps in reserve',
    tempoNote: 'Slow eccentric (3s lower)',
  },
  {
    id: 'consolidation',
    name: 'Consolidate',
    range: 'Weeks 11–12',
    weeks: [11, 12],
    description: 'Review progress, compare performance against week 1, assess clean technique and establish new baseline records without forcing risky variations.',
    rirNote: 'Quality & technique benchmark',
    tempoNote: 'Strict benchmark form',
  },
];

export function getPhase(week = 1) {
  if (week <= 4) return phases[0];
  if (week <= 8) return phases[1];
  if (week <= 10) return phases[2];
  return phases[3];
}

function bumpRange(text, deltaLow, deltaHigh) {
  return text.replace(/(\d+)–(\d+)/, (_, a, b) => `${Number(a) + deltaLow}–${Number(b) + deltaHigh}`);
}

export function getPrescription(planItem, week = 1, masteredMap = {}) {
  const meta = getExerciseMeta(planItem.asset || planItem.name);
  const baseSets = typeof planItem.sets === 'number'
    ? planItem.sets
    : Number(String(planItem.sets || '').match(/\d+/)?.[0] || 2);
  const baseTarget = planItem.target || 'Controlled repetitions';
  const isDuration = meta.mode === 'duration';
  const isConditioning = meta.category === 'Conditioning';
  const isMastered = Boolean(masteredMap[meta.asset]);
  const phase = getPhase(week);

  let sets = baseSets;
  let target = baseTarget;
  let restSeconds = meta.defaultRest || 90;
  let tempo = '2s lower · 1s lift';
  let activeVariation = 'Standard';
  let progressionNote = 'Focus on clean, controlled form.';
  let variationUnlocked = false;

  if (isConditioning) {
    if (meta.asset === 'sprint') {
      if (week <= 4) { sets = 3; target = '6–8 seconds at a controlled effort; not all-out'; restSeconds = 120; }
      else if (week <= 8) { sets = 4; target = '6–8 seconds at controlled 75–80% effort'; restSeconds = 105; }
      else if (week <= 10) { sets = 4; target = '7–8 seconds smooth acceleration; stay relaxed'; restSeconds = 105; }
      else { sets = 5; target = '7–8 seconds crisp posture; drop to 3 rounds if sore'; restSeconds = 90; }
    } else if (meta.asset === 'walk') {
      sets = week <= 4 ? 3 : week <= 10 ? 4 : 5;
      target = week <= 4 ? '90–120 seconds between accelerations' : '90–105 seconds full breathing recovery';
    }
    return {
      sets,
      setsLabel: `${sets} ${sets === 1 ? 'round' : 'rounds'}`,
      target,
      restSeconds,
      tempo: 'Smooth & controlled',
      activeVariation: 'Optional conditioning',
      progressionNote: 'Skip Wednesday sprint work whenever legs are sore or fatigued.',
      variationUnlocked: false,
      isMastered,
      phase,
    };
  }

  // Week-by-week genuine progression for strength & core exercises
  if (week <= 2) {
    sets = baseSets;
    target = baseTarget;
    tempo = isDuration ? 'Steady hold · calm breathing' : '2s lower · 1s up';
    progressionNote = 'Establish baseline form with 2–3 clean reps left.';
  } else if (week <= 4) {
    sets = baseSets;
    target = isDuration
      ? bumpRange(baseTarget, 5, 5)
      : bumpRange(baseTarget, 1, 1);
    tempo = isDuration ? 'Steady hold · brace core' : '2s lower · crisp lockout';
    progressionNote = 'Small bump in control — stay well short of failure.';
  } else if (week <= 6) {
    sets = baseSets;
    target = isDuration
      ? bumpRange(baseTarget, 5, 10)
      : bumpRange(baseTarget, 2, 2);
    restSeconds = Math.max(60, restSeconds - 5);
    tempo = isDuration ? 'Active tension · steady breath' : '2–3s lower · controlled pause';
    progressionNote = 'Add reps only while every repetition stays identical.';
  } else if (week <= 8) {
    const primaryLift = ['push-up', 'squat', 'backpack-row', 'reverse-lunge'].includes(meta.asset);
    sets = primaryLift && isMastered ? baseSets + 1 : baseSets;
    target = isDuration
      ? bumpRange(baseTarget, 10, 15)
      : bumpRange(baseTarget, 2, 4);
    restSeconds = Math.max(60, restSeconds - 10);
    tempo = isDuration ? 'Strict alignment throughout' : '3s lower · brief bottom pause';
    progressionNote = primaryLift && !isMastered
      ? 'Mark this exercise mastered once all sets feel clean to unlock +1 set.'
      : 'Strength block: strong, steady progression.';
  } else if (week <= 10) {
    const primaryLift = ['push-up', 'squat', 'backpack-row', 'reverse-lunge', 'pike-push-up'].includes(meta.asset);
    sets = primaryLift && isMastered ? baseSets + 1 : baseSets;
    target = isDuration
      ? bumpRange(baseTarget, 10, 20)
      : bumpRange(baseTarget, 2, 4);
    tempo = isDuration ? 'Strict hold · zero sag' : '3s slow lowering · 1s pause';
    if (isMastered) {
      variationUnlocked = true;
      activeVariation = 'Progression unlocked';
      progressionNote = meta.harderProgression;
    } else {
      progressionNote = `Keep current variation with 3s lowering until mastered. Harder option: ${meta.harderProgression}`;
    }
  } else {
    sets = baseSets;
    target = isDuration
      ? bumpRange(baseTarget, 15, 25)
      : bumpRange(baseTarget, 3, 5);
    tempo = isDuration ? 'Benchmark strict form' : 'Benchmark clean full range';
    if (isMastered) {
      variationUnlocked = true;
      activeVariation = 'Consolidate progression';
      progressionNote = 'Record your best clean benchmark and compare against Week 1.';
    } else {
      progressionNote = 'Consolidate clean mechanics and log a final baseline check-in.';
    }
  }

  return {
    sets,
    setsLabel: `${sets} ${sets === 1 ? 'set' : 'sets'}`,
    target,
    restSeconds,
    tempo,
    activeVariation,
    progressionNote,
    variationUnlocked,
    isMastered,
    phase,
  };
}
