# HEX 333 — Train. Build. Evolve.
data lives in your own browser's `localStorage`.
## Run it locally
```bash
npx serve .
# or
python3 -m http.server 8080
```
Then open the printed local URL. (Opening `index.html` directly via
`file://` will mostly work too, except the service worker won't register —
browsers require http/https for that.).

## What's inside

- **`index.html`** — the single-page app shell (all screens live here as
  hidden `<section>`s, toggled by the router).
- **`css/`** — design tokens, reset, shared components, per-screen layout,
  responsive breakpoints.
- **`js/storage.js`** — the entire local data layer: one versioned JSON
  object in `localStorage`, with migration support for future schema
  changes.
- **`js/exercises.js`** / **`js/workouts.js`** / **`js/programs.js`** — the
  local exercise database (112 exercises), generated workout library (65
  workouts), and goal-based programs/splits. All static data, no network.
- **`js/gym-assist.js`** — the local keyword/intent engine behind Gym
  Assist. No AI API — it pattern-matches against a local knowledge base and
  the local exercise/workout data, and falls back to opening a normal
  Google Search tab for anything outside its scope.
- **`js/workout-player.js`**, **`js/timer.js`** — the active workout
  session state machine and rest/duration timers.
- **`js/progress.js`**, **`js/achievements.js`** — streaks, PR detection,
  stat aggregation, and achievement unlock checks.
- **`js/router.js`** — a tiny hash-based router (`#/route/:id?query=val`),
  chosen specifically so GitHub Pages subpaths never need server rewrites.
- **`js/app.js`** — the screen renderers, the modal/toast system, and a
  single delegated click handler (`data-action="..."`) that drives every
  interaction in the app.
- **`sw.js`** / **`manifest.json`** — offline caching and PWA install
  support, using paths relative to the service worker's own location.

## Notes on scope

This build ships a genuinely working core: browsing, search, filters, the
muscle finder, a real workout player with set/rep/weight logging and rest
timers, a custom workout builder, streaks/PRs/achievements, a local Gym
Assist with real intent routing, theming, unit conversion, and full
export/import/clear of your data.

Two things worth knowing if you extend it:

- The exercise database ships with **112** exercises (spec asked for
  150–300). The data model and `expandExercise()` template system in
  `exercises.js` make it straightforward to add more — copy an existing
  entry's shape and it picks up instructions/tips/mistakes automatically
  from its `movementType`.
- A handful of "View all" links currently route to sensible existing list
  views rather than dedicated screens, to keep the first build focused and
  shippable.


## Phase update — workout library + UI finish

- Expanded the local exercise library from 112 to 160+ movements.
- Workout sessions are deterministically ordered: PRIMARY → ISOLATION → CORE → FINISHER.
- Each workout now exposes warm-up, cool-down and default-rest metadata.
- Added structured Push/Pull/Legs, Upper/Lower, dumbbell, home, express, conditioning and pump sessions.
- Added SVG/icon dimension guards to prevent oversized play symbols.
- Added tactile 3D/glass interaction treatment with mobile-friendly performance constraints.
- Service-worker cache bumped so deployed GitHub Pages builds pick up the updated assets.
# Gym_guider
