// Optional Wednesday Sprint Conditioning module.
// Does NOT replace any of the four original strength sessions.

export const sprintPlan = {
  id: 'wednesday-sprint',
  day: 'Wednesday',
  shortDay: 'WED',
  title: 'Sprint conditioning',
  focus: 'Optional, controlled acceleration and full walking recovery',
  category: 'Conditioning',
  estimatedMinutes: '20–25 min',
  isOptional: true,
  restGuidance: 'Walk until your breathing and leg control feel fully steady before repeating. Skip if legs are sore or fatigued from Tuesday.',
  items: [
    { id: 'easy-warm-up', name: 'Easy warm-up', sets: 1, target: '5 minutes brisk walk or easy jog', asset: 'warm-up' },
    { id: 'dynamic-mobility', name: 'Dynamic mobility', sets: 1, target: '5 minutes: leg swings, ankle mobility, marching', asset: 'mobility' },
    { id: 'controlled-acceleration', name: 'Controlled acceleration', sets: 3, target: '6–8 seconds at a controlled effort; not all-out', asset: 'sprint' },
    { id: 'walking-recovery', name: 'Walking recovery', sets: 3, target: '90–120 seconds between accelerations', asset: 'walk' },
    { id: 'cool-down-walk', name: 'Cool-down walk', sets: 1, target: '5 minutes easy walking', asset: 'cooldown' },
  ],
};

export function getSprintPresetForWeek(week = 1) {
  if (week <= 4) {
    return {
      warmupSec: 300,
      mobilitySec: 300,
      sprintSec: 6,
      recoverySec: 120,
      repeats: 3,
      cooldownSec: 300,
      effortNote: 'Smooth build-up around 70–75% effort. Never force an all-out sprint.',
    };
  }
  if (week <= 8) {
    return {
      warmupSec: 300,
      mobilitySec: 300,
      sprintSec: 7,
      recoverySec: 105,
      repeats: 4,
      cooldownSec: 300,
      effortNote: 'Controlled acceleration around 75–80% effort only if legs feel fresh.',
    };
  }
  if (week <= 10) {
    return {
      warmupSec: 300,
      mobilitySec: 300,
      sprintSec: 8,
      recoverySec: 105,
      repeats: 4,
      cooldownSec: 300,
      effortNote: 'Crisp posture and relaxed arms. Stop if hamstrings or calves feel tight.',
    };
  }
  return {
    warmupSec: 300,
    mobilitySec: 300,
    sprintSec: 8,
    recoverySec: 90,
    repeats: 5,
    cooldownSec: 300,
    effortNote: 'Consolidate smooth mechanics. Optional — drop back to 3 repeats whenever fatigued.',
  };
}

export function buildSprintSteps(config) {
  const steps = [
    { id: 'warmup', label: 'Easy warm-up', duration: config.warmupSec, type: 'warmup', instruction: 'Brisk walk or gentle jog to raise body temperature.' },
    { id: 'mobility', label: 'Dynamic mobility', duration: config.mobilitySec, type: 'mobility', instruction: 'Leg swings, ankle circles, high-knee marches, hip openers.' },
  ];
  for (let i = 1; i <= config.repeats; i += 1) {
    steps.push({
      id: `sprint-${i}`,
      label: `Acceleration ${i} of ${config.repeats}`,
      duration: config.sprintSec,
      type: 'sprint',
      round: i,
      totalRounds: config.repeats,
      instruction: 'Build speed smoothly with tall posture and relaxed shoulders.',
    });
    if (i < config.repeats) {
      steps.push({
        id: `recovery-${i}`,
        label: `Walking recovery ${i}`,
        duration: config.recoverySec,
        type: 'recovery',
        round: i,
        totalRounds: config.repeats,
        instruction: 'Walk slowly and recover breathing until you feel ready.',
      });
    }
  }
  steps.push({
    id: 'cooldown',
    label: 'Cool-down walk',
    duration: config.cooldownSec,
    type: 'cooldown',
    instruction: 'Five minutes easy walking and calm breathing.',
  });
  return steps;
}

export const sprintSafetyNotes = [
  'Always warm up for at least 10 minutes (easy walk + dynamic mobility) before faster running.',
  'Because Wednesday follows Tuesday legs & core, skip or replace with easy walking if your legs are sore.',
  'Use a flat, clear, even running surface free from obstacles, potholes or slippery ground.',
  'Build speed smoothly instead of sprinting all-out; beginners should finish feeling controlled.',
  'Stop immediately if you feel sharp pain, hamstring tightness, dizziness or unusual shortness of breath.',
];
