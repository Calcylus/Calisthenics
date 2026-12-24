// Offline-bundled studio exercise photographs paired with honest match metadata.
// Six core movement families have dedicated generated studio photography; all 24
// exercises also have bespoke multi-phase biomechanical pose diagrams inside ExerciseSlideshow.

import pushupPhoto from '../assets/images/ex_pushup_guide_1798122974673.jpg';
import squatPhoto from '../assets/images/ex_squat_guide_1798122973933.jpg';
import lungePhoto from '../assets/images/ex_lunge_guide_1798122976421.jpg';
import rowPhoto from '../assets/images/ex_row_guide_1798122975326.jpg';
import plankPhoto from '../assets/images/ex_plank_guide_1798122976472.jpg';
import sprintPhoto from '../assets/images/ex_sprint_guide_1798122975099.jpg';

export const exerciseMedia = {
  // Push family
  'push-up': {
    photo: pushupPhoto,
    isExactMatch: true,
    photoLabel: 'Exact exercise photo',
    family: 'Push',
    alt: 'Athlete demonstrating proper push-up alignment with straight body line',
  },
  'incline-push-up': {
    photo: pushupPhoto,
    isExactMatch: false,
    photoLabel: 'Push-up family reference',
    family: 'Push',
    alt: 'Push-up body alignment reference — perform hands-elevated on a sturdy surface for incline variation',
  },
  'pike-push-up': {
    photo: pushupPhoto,
    isExactMatch: false,
    photoLabel: 'Push-up family reference',
    family: 'Push',
    alt: 'Pressing posture reference — raise hips high into a V-shape for pike push-ups',
  },
  'close-grip-push-up': {
    photo: pushupPhoto,
    isExactMatch: false,
    photoLabel: 'Push-up family reference',
    family: 'Push',
    alt: 'Push-up posture reference — narrow hands beneath shoulders for close-grip triceps emphasis',
  },
  'mountain-climber': {
    photo: pushupPhoto,
    isExactMatch: false,
    photoLabel: 'High-plank family reference',
    family: 'Push / Full Body',
    alt: 'High-plank alignment reference — drive knees alternately toward chest for mountain climbers',
  },
  'bear-crawl': {
    photo: pushupPhoto,
    isExactMatch: false,
    photoLabel: 'Floor-press family reference',
    family: 'Full Body',
    alt: 'Floor bracing reference — hover knees low on hands and toes for bear crawl',
  },

  // Squat / Lower-body family
  'squat': {
    photo: squatPhoto,
    isExactMatch: true,
    photoLabel: 'Exact exercise photo',
    family: 'Legs',
    alt: 'Athlete demonstrating proper bodyweight squat depth with chest proud and heels flat',
  },
  'glute-bridge': {
    photo: squatPhoto,
    isExactMatch: false,
    photoLabel: 'Lower-body family reference',
    family: 'Legs',
    alt: 'Lower-body strength reference — follow the step-by-step floor diagram for glute bridges',
  },
  'calf-raise': {
    photo: squatPhoto,
    isExactMatch: false,
    photoLabel: 'Lower-body family reference',
    family: 'Legs',
    alt: 'Lower-body balance reference — follow the standing heel-lift diagram for calf raises',
  },
  'mobility': {
    photo: squatPhoto,
    isExactMatch: false,
    photoLabel: 'Lower-body family reference',
    family: 'Conditioning',
    alt: 'Lower-body mobility reference — perform smooth controlled swings and hip circles',
  },

  // Lunge family
  'reverse-lunge': {
    photo: lungePhoto,
    isExactMatch: true,
    photoLabel: 'Exact exercise photo',
    family: 'Legs',
    alt: 'Athlete demonstrating a controlled reverse lunge with upright torso and level hips',
  },

  // Pull / Back family
  'backpack-row': {
    photo: rowPhoto,
    isExactMatch: true,
    photoLabel: 'Exact exercise photo',
    family: 'Pull',
    alt: 'Athlete performing a bent-over backpack row with a flat neutral spine',
  },
  'reverse-snow-angel': {
    photo: rowPhoto,
    isExactMatch: false,
    photoLabel: 'Pull / back family reference',
    family: 'Pull',
    alt: 'Back-strength family reference — follow the prone arm-sweep diagram for reverse snow angels',
  },
  'ytw-raise': {
    photo: rowPhoto,
    isExactMatch: false,
    photoLabel: 'Pull / back family reference',
    family: 'Pull',
    alt: 'Upper-back family reference — follow the Y, T and W lift diagrams for prone raises',
  },
  'superman': {
    photo: rowPhoto,
    isExactMatch: false,
    photoLabel: 'Pull / back family reference',
    family: 'Pull',
    alt: 'Posterior-chain family reference — follow the prone lift-and-hold diagram for superman holds',
  },
  'biceps-curl': {
    photo: rowPhoto,
    isExactMatch: false,
    photoLabel: 'Pull / arms family reference',
    family: 'Pull',
    alt: 'Pull-day family reference — follow the standing self-resisted curl diagram',
  },

  // Core / Plank family
  'plank': {
    photo: plankPhoto,
    isExactMatch: true,
    photoLabel: 'Exact exercise photo',
    family: 'Core',
    alt: 'Athlete holding a forearm plank with neutral head, braced core and straight line',
  },
  'side-plank': {
    photo: plankPhoto,
    isExactMatch: false,
    photoLabel: 'Core plank family reference',
    family: 'Core',
    alt: 'Core-bracing family reference — follow the lateral side-plank diagram',
  },
  'leg-raise': {
    photo: plankPhoto,
    isExactMatch: false,
    photoLabel: 'Core family reference',
    family: 'Core',
    alt: 'Core-stability family reference — follow the supine lying leg-raise diagram',
  },
  'hollow-hold': {
    photo: plankPhoto,
    isExactMatch: false,
    photoLabel: 'Core family reference',
    family: 'Core',
    alt: 'Anterior-core family reference — follow the hollow-body hold diagram',
  },

  // Sprint / Locomotion family
  'sprint': {
    photo: sprintPhoto,
    isExactMatch: true,
    photoLabel: 'Exact exercise photo',
    family: 'Conditioning',
    alt: 'Athlete accelerating smoothly during a controlled outdoor sprint stride',
  },
  'warm-up': {
    photo: sprintPhoto,
    isExactMatch: false,
    photoLabel: 'Conditioning family reference',
    family: 'Conditioning',
    alt: 'Running warm-up reference — keep effort light, brisk and conversational',
  },
  'walk': {
    photo: sprintPhoto,
    isExactMatch: false,
    photoLabel: 'Conditioning family reference',
    family: 'Conditioning',
    alt: 'Active recovery reference — walk calmly until breathing returns to steady',
  },
  'cooldown': {
    photo: sprintPhoto,
    isExactMatch: false,
    photoLabel: 'Conditioning family reference',
    family: 'Conditioning',
    alt: 'Cool-down reference — finish with 5 minutes of easy walking and hydration',
  },
};

export function getExerciseMedia(asset) {
  return exerciseMedia[asset] || exerciseMedia['push-up'];
}
