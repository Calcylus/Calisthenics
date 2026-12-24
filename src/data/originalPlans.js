// Exact source-of-truth workout templates preserved from original-template-backup.html.
// Each item retains its original name, base sets, and base repetition/duration target.

export const originalPlans = [
  {
    id: 'monday',
    day: 'Monday',
    shortDay: 'MON',
    title: 'Push strength',
    focus: 'Chest, shoulders and triceps',
    category: 'Strength',
    estimatedMinutes: '35–45 min',
    restGuidance: 'Rest 60–120 seconds between sets. Stop each set with about 2–3 good reps left.',
    items: [
      { id: 'push-ups', name: 'Push-ups', sets: 3, target: '6–10 reps; use incline push-ups if needed', asset: 'push-up' },
      { id: 'incline-push-ups', name: 'Incline push-ups', sets: 2, target: '10–12 reps', asset: 'incline-push-up' },
      { id: 'pike-push-ups', name: 'Pike push-ups', sets: 2, target: '5–8 reps; shorten range if needed', asset: 'pike-push-up' },
      { id: 'close-grip-push-ups', name: 'Close-grip push-ups', sets: 2, target: '5–8 reps; use knees or incline if needed', asset: 'close-grip-push-up' },
      { id: 'plank', name: 'Plank', sets: 2, target: '20–30 seconds', asset: 'plank' },
    ],
  },
  {
    id: 'tuesday',
    day: 'Tuesday',
    shortDay: 'TUE',
    title: 'Legs & core',
    focus: 'Leg strength and trunk control',
    category: 'Strength',
    estimatedMinutes: '40–50 min',
    restGuidance: 'Rest 60–120 seconds between sets. Keep every rep smooth and controlled.',
    items: [
      { id: 'bodyweight-squats', name: 'Bodyweight squats', sets: 3, target: '12–15 reps', asset: 'squat' },
      { id: 'reverse-lunges', name: 'Reverse lunges', sets: 3, target: '8–10 each leg', asset: 'reverse-lunge' },
      { id: 'glute-bridges', name: 'Glute bridges', sets: 3, target: '12–15 reps', asset: 'glute-bridge' },
      { id: 'calf-raises', name: 'Calf raises', sets: 3, target: '15–20 reps', asset: 'calf-raise' },
      { id: 'lying-leg-raises', name: 'Lying leg raises', sets: 2, target: '8–10 reps; bend knees if needed', asset: 'leg-raise' },
      { id: 'side-plank', name: 'Side plank', sets: 2, target: '15–20 seconds each side', asset: 'side-plank' },
    ],
  },
  {
    id: 'thursday',
    day: 'Thursday',
    shortDay: 'THU',
    title: 'Pull & back',
    focus: 'Back and biceps — pulling strength needs equipment for best results',
    category: 'Strength',
    estimatedMinutes: '35–45 min',
    restGuidance: 'Rest 60–120 seconds between sets. Use a proper pull-up bar or gym row/pulldown when available.',
    items: [
      { id: 'backpack-bent-over-rows', name: 'Backpack bent-over rows', sets: 3, target: '10–12 reps; secure backpack, controlled movement', asset: 'backpack-row' },
      { id: 'reverse-snow-angels', name: 'Reverse snow angels', sets: 3, target: '10–12 reps', asset: 'reverse-snow-angel' },
      { id: 'prone-ytw-raises', name: 'Prone Y-T-W raises', sets: 2, target: '6–8 each position', asset: 'ytw-raise' },
      { id: 'superman-hold', name: 'Superman hold', sets: 2, target: '15–20 seconds', asset: 'superman' },
      { id: 'self-resisted-biceps-curls', name: 'Self-resisted biceps curls', sets: 2, target: '10 each arm', asset: 'biceps-curl' },
    ],
  },
  {
    id: 'friday',
    day: 'Friday',
    shortDay: 'FRI',
    title: 'Full-body athletic',
    focus: 'Coordination, conditioning and whole-body strength',
    category: 'Strength',
    estimatedMinutes: '35–50 min',
    restGuidance: 'Rest 60–120 seconds between sets. Prioritise clean posture over speed.',
    items: [
      { id: 'push-ups', name: 'Push-ups', sets: 3, target: '6–10 reps', asset: 'push-up' },
      { id: 'bodyweight-squats', name: 'Bodyweight squats', sets: 3, target: '12–15 reps', asset: 'squat' },
      { id: 'mountain-climbers', name: 'Mountain climbers', sets: 2, target: '20 total', asset: 'mountain-climber' },
      { id: 'bear-crawl', name: 'Bear crawl', sets: 2, target: '15–20 seconds', asset: 'bear-crawl' },
      { id: 'hollow-body-hold', name: 'Hollow-body hold', sets: 2, target: '15–20 seconds; tuck knees if needed', asset: 'hollow-hold' },
    ],
  },
];

export const weeklySchedule = [
  { day: 'Monday', shortDay: 'MON', title: 'Push strength', category: 'Strength', planId: 'monday', summary: 'Chest, shoulders and triceps', targetPage: 'workouts' },
  { day: 'Tuesday', shortDay: 'TUE', title: 'Legs & core', category: 'Strength', planId: 'tuesday', summary: 'Leg strength and trunk control', targetPage: 'workouts' },
  { day: 'Wednesday', shortDay: 'WED', title: 'Sprint conditioning', category: 'Conditioning', planId: 'wednesday-sprint', summary: 'Optional controlled accelerations', targetPage: 'recovery' },
  { day: 'Thursday', shortDay: 'THU', title: 'Pull & back', category: 'Strength', planId: 'thursday', summary: 'Back and biceps', targetPage: 'workouts' },
  { day: 'Friday', shortDay: 'FRI', title: 'Full-body athletic', category: 'Strength', planId: 'friday', summary: 'Coordination and whole-body strength', targetPage: 'workouts' },
  { day: 'Saturday', shortDay: 'SAT', title: 'Active recovery', category: 'Recovery', planId: null, summary: 'Easy walking and gentle mobility', targetPage: 'recovery' },
  { day: 'Sunday', shortDay: 'SUN', title: 'Full rest', category: 'Rest', planId: null, summary: 'Sleep, hydrate and recover', targetPage: 'recovery' },
];

export function getTodayPlanIndex() {
  const jsDay = new Date().getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  return jsDay === 0 ? 6 : jsDay - 1;
}
