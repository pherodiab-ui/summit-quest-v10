# SummitQuest — Testing & Verification Guide

**Permanent Testing Rule:** New and existing functionality must be tested after every modification before concluding any development task or phase.

---

## 1. Automated Build & Test Results (`v0.15.3` — Phase 14.1)
All automated checks run completely offline with zero API keys or backend services:

| Check | Command | Status (`v0.15.3`) | Scope Covered |
| :--- | :--- | :--- | :--- |
| Automated Unit Tests | `npm test` (`tsx --test src/tests/*.test.ts`) | Passed (124 / 124 tests, 33 suites) | 60 Phase 1–8 tests + 7 Phase 9 tests + 11 Phase 10 tests + 7 Phase 11 tests + 8 Phase 12 tests + 5 Phase 13 tests + 6 Phase 14 tests + 7 Phase 15A tests + 6 Phase 15B tests + **7 Phase 14.1 tests across 3 suites** (`phase14_1.test.ts`: `calm-adventure` defaults/legacy normalization, `full-adventure` & preset preservation, per-profile backup preservation, simplified TopNav/`#/adventure` routing, 6-world unlock & `Continue` fallback, 41 Shop items/9 legacy IDs, and `ExpandableSection`/presentation integration across pages) |
| TypeScript Static Check | `npm run lint` (`tsc --noEmit`) | Passed (0 errors) | All source modules, `presentation.ts`, `ExpandableSection.tsx`, `LevelDetailPage.tsx`, stage routers, secondary pages, and all 33 test suites |
| Cross-Platform Clean & Build | `npm run clean && npm run build` (`cross-env NODE_ENV=production vite build` + Node `fs.rmSync`) | Passed (0 errors) | Static production bundle (`index` `164.77 kB`, `LevelDetailPage` `30.51 kB`, `LearningPathPage` `21.40 kB`, `RevisionCampPage` `59.05 kB`, all runtime chunks `< 500 kB`, Workbox `dist/sw.js` precaching 128 entries) |

---

## 2. Manual Functional & Regression Checklist (`v0.15.3`)

### Phase 14.1 Cognitive Accessibility & Progressive Disclosure (`v0.15.3`)
- **Presentation Style Toggle & Default**: Verify new and normalized legacy profiles start in `Calm Adventure`, switching to `Full Adventure` in `Settings` expands rich adventure details immediately (unless `calmFocusMode` is active), and comfort presets preserve the selected view style.
- **Level Briefing & Active Workspaces**: Visit `#/worlds/math-mountain/mm-01-angles/discover` in `Calm Adventure`; verify only the stage title, single goal, recommended stage, primary action, stage selector, and active workspace show upfront while extra objectives, mastery stats, companion tip, and reward breakdowns sit cleanly inside `ExpandableSection` drawers. Confirm all 5 stages (`Discover`, `Explore`, `Practice`, `Challenge`, `Boss Battle`) plus Proof Builder, Final Summit Boss, and all 5 supportive worlds remain fully functional without hiding diagrams, passages, hints, read-aloud, or pause/exit controls.
- **Secondary Pages & Consolidated Rewards**: Confirm `RewardFeedbackModal` opens with a brief `+XP / +Coins / +Stars` + `Highlights:` summary and expandable itemized breakdown; check `Shop` (concise grid cards with full details in Preview/Details), `Quests`, `Achievements`, `Profile`, `LearningPathPage` (Top Recommendation + Journey Summary + `LearningUniverseMap` upfront), `RevisionCampPage` (`Start Recommended Revision` upfront), and `EducatorDashboardPage` (full adult analytics preserved).

### Phase 15B Path Page & Progress Visualization (`v0.15.2`)
- **Prominent Progress Map & Overall Summary**: Visit `#/learning-path`; confirm the Overall Learning Journey Summary and `LearningUniverseMap` (`variant="progress"`) sit prominently near the top, showing stage-weighted overall `%` (e.g., completing Word Forest's 5 stages displays `13.5%` for `5/37` stages), total completed stages, earned stars, worlds completed, and recommended next stage.
- **Dynamic Circular Completion Rings**: Verify Unstarted (`0%`, empty muted track + `○`), In Progress (`1–99%`, partial clockwise arc starting at 12 o'clock in the world's `accentColor` + `◐`), and Completed (`100%`, full ring + `✓` badge + subtle static celebratory rim disabled when `calmFocusMode` is on) across all 6 worlds without obstructing emblems or focus/hover rings.
- **3-Line Plaques & Responsive Viewports**: Inspect `#/learning-path` on desktop (`1280px+`), tablet (`768px`), and mobile (`375px`), and across `Soft Light`, `Warm Paper`, and `Calm Dark` themes; confirm zero plaque clipping or overlap and clear contrast.
- **Navigation, Focus & Worlds Page Preservation**: Click or `Tab` -> `Enter`/`Space` onto a world on `#/learning-path` to confirm Phase 15A `480ms` focal zoom navigation with zero rectangular pointer outlines and crisp circular `.sq-node-focus-ring` keyboard rings. Visit `#/worlds` and confirm it remains the clean Phase 15A navigation map unchanged.

### Phase 15A Interactive Maps & Navigation (`v0.15.1`)
- **Map-Only Worlds Page**: Visit `#/worlds` at desktop (`1280px+`), tablet (`768px`), and mobile (`375px`) viewports; confirm the interactive SVG world map is the primary visual experience with zero bottom world cards/lists and zero clipped landmarks or labels.
- **Pointer vs. Keyboard Focus Rings**: Click or tap world landmarks (`LearningUniverseMap`) and unlocked/locked stage checkpoints (`WorldProgressionMap`) across all 6 worlds; confirm **no rectangular focus outline** appears on click or during the `2.2×` zoom transition (only the circular world-colored selection/active halo), and confirm no rectangular box appears on `#main-content` after route navigation. Press `Tab` onto world nodes and stage checkpoints to confirm the **circular `.sq-node-focus-ring`** renders clearly and activates via `Enter`/`Space`.
- **Focal World-Entry Zoom**: Click or press `Enter`/`Space` on `Word Forest` (left) and `Story Kingdom` (right); confirm each zoom targets that specific landmark toward center over `~480ms` before opening `#/worlds/<worldId>`, and confirm rapid repeated clicks do not double-navigate.
- **Focal Stage-Entry & Locked Prerequisite Guard**: Inside `#/worlds/word-forest` or `#/worlds/math-mountain`, select Stage 01 (`unlocked`) -> confirms focal zoom opens `#/worlds/<worldId>/<stageId>/discover` (stage briefing, not auto-starting a lesson). Click Stage 02 (`locked`) -> confirms zero zoom, zero navigation, calm inline prerequisite notice, and Stage Inspector update.
- **Return & Browser History**: Use breadcrumb links, Back button, or browser Back/Forward between `level-detail`, `world-detail`, and `worlds`; confirm smooth settle transition, restored map scale `1`, and no stale animation state.
- **Reduced Motion & Keyboard Focus**: Toggle `reducedMotion` in Settings or enable OS `prefers-reduced-motion: reduce`; confirm instant direct navigation without camera zoom, and confirm `Tab` displays crisp `.sq-node-focus-ring` focus rings on SVG map nodes.

### Phase 9–14 Core Systems, Worlds & PWA
- Verify offline PWA installation/banner behavior, all 12 Math Mountain stages, all 5 supportive worlds, Revision Camp, Shop (`41` items), Quests (`17` templates), Educator Dashboard (`8` sections + print report + formula-safe CSV), and local JSON backup import/export.

---

## 3. Known Testing Gaps
- Automated Node tests (`npm test`) validate deterministic math engines, proof validation, adaptive mastery/spaced-revision engines, educator analytics, routing, PWA hygiene, map coordinate bounds, focal zoom math, reduced-motion logic, and locked-stage guards in Node. Live browser pointer/keyboard map zoom visual rendering, `#main-content` DOM focus transfer, Web Speech TTS playback, mobile SVG viewport layout, and IndexedDB reload restoration should be verified manually in a running browser alongside `npm test` and `npm run build`.
