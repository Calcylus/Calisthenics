# Calisthenics Mass Builder 2.0

A responsive, offline-capable React + Vite + Three.js fitness web application built directly around your preserved original **Calisthenics Mass Builder** 12-week beginner programme.

## Preserved Original Content

- All **4 original strength sessions** (21 total exercise entries):
  - **Monday**: Push strength (chest, shoulders and triceps)
  - **Tuesday**: Legs & core
  - **Thursday**: Pull & back
  - **Friday**: Full-body athletic
- **Optional Wednesday Sprint Conditioning** (never replaces any of the four strength days), Saturday active recovery and Sunday full rest.
- Full **12-week roadmap**: Foundation (Weeks 1–4), Strength (Weeks 5–8), Progression (Weeks 9–10) and Consolidate (Weeks 11–12).
- Original Sierra Leone-friendly nutrition guide (**NLe 50/day** and **NLe 350/week** extra-food ceilings, Breakfast/Lunch/Snack/Dinner pattern and budget priorities).
- Original exercise alternatives, safety checklist, recovery guidance, optional bodyweight tracking and How-to-Use instructions.

## Key Upgrades in 2.0

- **Dark Glassmorphism Design**: Desktop sidebar + responsive mobile bottom navigation bar and More sheet.
- **Interactive 3D Exercise Studio (Three.js + React Three Fiber)**: Articulated anatomical mannequin with muscle-group highlighting, play/pause, speed controls (`0.5×`, `1×`, `1.5×`), restart, smooth camera angles (`3/4`, `Front`, `Side`, `Top`), and automatic hybrid loading for custom `.glb` models.
- **Exercise-Specific 12-Week Progression Engine**: Selecting Weeks 1–12 genuinely updates reps, durations, tempos, rest periods and mastery-gated harder variations.
- **Persistent 3-Mode Smart Timer**: Timestamp-accurate **Exercise**, **Rest** and **Sprint Interval** timers with Web Audio chimes and optional mobile vibration that continue accurately across navigation and screen backgrounding.
- **Guided Workout Mode**: Live elapsed clock, optional rep logging, hold timers, rest countdown, accidental-exit protection and session summary.
- **Progress Analytics (Recharts)**: Real check-in progression charts (push-ups, squats, plank duration, optional bodyweight), 12-week completion bar chart and full session history.
- **Offline Storage & Safe Legacy Migration**: Structured records saved in **IndexedDB** (`calisthenicsMassBuilderDB`) with lightweight preferences in `localStorage`. Existing `calisthenicsMassBuilderV1` and `calisthenicsMassBuilderV2` records are automatically migrated and verified without deleting original keys. Full JSON backup export and restore included.
- **Installable PWA**: Configured with `vite-plugin-pwa`, Workbox offline shell caching, compliant `any` and `maskable` PNG icons, `apple-touch-icon.png`, in-app install button and offline banner.

## Asset Management (Optional Custom 3D Models & Videos)

The app works completely offline out of the box using the built-in articulated 3D guide and inline vector diagrams. You can optionally drop custom exercise-specific assets into:

- `public/models/<asset>.glb` (e.g. `public/models/push-up.glb`, `public/models/squat.glb`)
- `public/videos/exercises/<asset>.mp4` (e.g. `public/videos/exercises/push-up.mp4`)

The Exercise Studio detects valid assets automatically and falls back honestly whenever a custom file is absent.

## Development & Build

Requires Node.js 18+.

```bash
npm install
npm run dev
```

Build and preview production bundle:

```bash
npm run build
npm run preview
```

## Install on Android (Chrome)

1. Open the deployed HTTPS URL in Chrome on Android.
2. Tap **Install app** in the sidebar, header or Settings (or use Chrome menu → **Add to Home screen**).
3. Launch full-screen offline from your home screen.
