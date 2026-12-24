# Calisthenics Mass Builder 2.1

A responsive React + Vite rebuild of the original Calisthenics Mass Builder. The original beginner programme, exercise definitions, food budget, meal guidance, safety notes, exercise alternatives and 12-week roadmap are retained and reorganised into a dark glass interface.

## Included in this delivery

- All 21 original exercise entries across the four strength sessions.
- Original four strength days: Monday push, Tuesday legs/core, Thursday pull/back and Friday full body.
- Original 12-week structure and phase-based progression rules.
- Optional Wednesday sprint-conditioning session; Saturday active recovery and Sunday full rest.
- Dark glassmorphism responsive interface and mobile navigation.
- Exercise library, exercise studio, form cues and per-exercise rest timer.
- Three.js / React Three Fiber viewer. It loads an exercise-specific GLB if one is supplied; otherwise it displays an animated procedural 3D mannequin. The procedural mannequin is a visual demonstration fallback, not a clinical form-correction tool.
- Optional local MP4 video mode when a matching exercise video is supplied.
- Guided workout mode with set completion and rest countdown.
- Progress dashboard, push-up check-in history and chart.
- Original food budget (NLe 50/day ceiling, NLe 350/week ceiling), meal pattern and budget priorities.
- Original workout safety guidance, exercise alternatives, recovery guidance and How to Use instructions.
- Local progress storage, JSON backup/restore and migration from `calisthenicsMassBuilderV1`.
- PWA manifest and service worker for installability and a basic offline app shell when deployed over HTTPS.
- `preview.html`: a standalone clickable design preview that can be opened without installing React dependencies.

## Run the React app

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Create and test a production build:

```bash
npm run build
npm run preview
```

## Add exercise-specific 3D models and videos

The project supports local animated GLB files in `public/models/`, named using the asset identifiers in `src/data/plans.js`, for example:

- `push-up.glb`
- `squat.glb`
- `plank.glb`
- `reverse-lunge.glb`
- `backpack-row.glb`

Add matching MP4 videos in `public/videos/exercises/`, for example `push-up.mp4`. The Exercise Studio switches between the 3D viewer and the local video when available. No exercise-specific GLB or MP4 collection is bundled in this delivery; the animated procedural mannequin is the built-in fallback.

## Install on Android

1. Deploy the production build to an HTTPS host such as Netlify or Vercel.
2. Open the deployed website in Chrome on Android.
3. Use Chrome's menu and choose **Install app** or **Add to Home screen** (the wording varies by Chrome version).
4. Launch it from the new home-screen icon.

The PWA shell can cache the app shell and same-origin assets after they have been visited. Remote food/exercise photography and any remote media still require a connection unless copied into the project locally.

## Data storage

New records are stored in browser localStorage under `calisthenicsMassBuilderV2`. The first load attempts to migrate checkmarks and check-ins from `calisthenicsMassBuilderV1`. Use Settings → Export backup before clearing browser data or moving to another device. Browser storage is device/browser-specific and does not automatically sync between devices.

## Training note

Wednesday sprint conditioning is optional and is not counted toward the four primary strength sessions. Since it follows the leg day, skip it or replace it with easy walking when sore, injured, unusually fatigued or insufficiently recovered. Stop for sharp pain, dizziness or unusual shortness of breath.
