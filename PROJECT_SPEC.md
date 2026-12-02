# SummitQuest — Project Specification

**Current Version:** `v0.15.3` (Phase 14.1)

## 1. Vision & Target Audience
**SummitQuest** is a static, offline-ready, gamified Grade 8 educational adventure web application designed for students aged **13–14**, with intentional accommodations for learners with **ADHD**, **dyslexia**, or both.

Its visual tone balances modern expedition structure with calm readability—avoiding childish cartoon clutter, sensory overload, or external server dependencies. SummitQuest never collects medical diagnoses or unnecessary personal details.

---

## 2. Permanent Architectural & Operational Guarantees
1. **Zero Financial Cost**: Development, static deployment, and ongoing operation incur zero financial cost. Only free open-source packages and free static hosting platforms are supported.
2. **No Runtime AI or Backend**: Never integrates Gemini, AI APIs, API keys, billing accounts, cloud databases, paid services, or required backend servers.
3. **Pure Static Client-Side Runtime**: React 19 + TypeScript + Vite + Tailwind CSS v4 + SVG assets compiled into static HTML/JS/CSS (`dist/`).
4. **Offline-First IndexedDB Persistence**: Native browser **IndexedDB** (`summitquest-local-db`, **schema v5**) supporting multiple isolated local student profiles across:
   - `profiles`: Nickname, grade level, learning comfort preference, XP, coins, stars, streak, companions (`companionEvolution` + `companionCustomization`), avatar (`avatarCustomization`, emblem/frame/tone), `ownedCosmeticIds` / inventory, `adventureMilestones`, `lastAccessed` (`{ worldId, levelId, stageType, accessedAt }`), `adaptivePreferences`, and granular accessibility settings.
   - `appMeta`: Persistent `activeProfileId` for automatic restoration on reload.
   - `profileProgress`: Profile-scoped stage unlock status, mastery scores, stars earned (`0–3`), and attempt counts across all 6 worlds.
   - `skillMastery`: Profile-scoped individual skill mastery tracking records.
   - `profileAchievements`: Profile-scoped milestone progress and unlock timestamps.
   - `quests`: Profile-scoped daily, weekly, and adventure quest slots with local-calendar rollover tracking.
   - `profileRevisionQueue`: Profile-scoped deterministic spaced-repetition review items (`intervalDays`, `nextReviewAt`, `successfulReviewCount`, `misconceptionIds`, `recentOutcomes`).
   - `learningHistory`: Profile-scoped historical practice session records.
   - `completionEvents`: Profile-scoped processed `ActivityCompletionEvent` deduplication ledger (`compositeId`, `completionEventId`, `activityId`, `conceptId`, `activityType`, `correctAnswers`, `status`, `recordedAt`).
   - `activitySessions`: Profile-scoped pause/resume activity states (`currentStepIndex`, `difficulty`, `selectedAnswers`, `resultsByStep`, `hintTiersUsed`, `attemptsByStep`, `completedMissionIds`, `completionEventId`, `status`, plus `activeRevisionSession` continuity).
   - `conceptMastery`: Profile-scoped concept-level mastery, confidence, evidence counts, rolling difficulty window, and misconception counters (`ConceptPerformanceRecord`).
   - `performanceEvents`: Profile-scoped granular educational performance ledger (`PerformanceEventRecord`) indexed by `[profileId, recordedAt]` with duplicate `eventId` guards.
5. **Backward-Compatible Migrations & Portability**: Schema v5 upgrades v1–v4 databases atomically inside `onupgradeneeded` without clearing or losing prior student progress, purchases, companion choices, or preferences. Built-in `schemaVersion: 3` JSON export (single profile or all profiles) and conflict-protected import (`import-as-copy` vs `replace-existing`) preserve `processedCompletions`, `activitySessions`, `conceptMastery`, `performanceEvents`, `quests`, and adventure customization alongside backward compatibility for `v1`, `v2`, and `v3` backups.

---

## 3. Educational Worlds & Curriculum Scope

### Primary World: Math Mountain (Grade 8 Geometry)
12-stage progressive mountain ascent covering core Grade 8 geometry topics:
1. Angles & Transversal Ridges
2. Triangle Classification Camp
3. Triangle Properties Pass
4. Altitudes & Medians Ridge
5. Angle & Perpendicular Bisectors
6. Four Triangle Centers (Centroid, Orthocenter, Circumcenter, Incenter)
7. Congruence Bridge (SSS, SAS, ASA, AAS, HL)
8. Similarity Plateau (AA, SAS, SSS, indirect measurement)
9. Pythagorean Spire
10. Quadrilateral Terrace
11. Hall of Mathematical Proofs
12. Summit Warden Boss Challenge (multi-stage synthesis)

### Supportive Cognitive & Literacy Worlds
- **Sound Island**: Phonological discrimination & syllable segmentation.
- **Word Forest**: Greek/Latin roots, math morphology, & reading fluency.
- **Memory Valley**: Working memory & spatial sequence recall.
- **Story Kingdom**: Reading comprehension & word-problem translation.
- **Focus City**: Executive function, task-switching, & impulse pacing.

---

## 4. Centralized Gamification, Progression & Deterministic Algorithms
- **Centralized Reward Registry** (`src/constants/rewards.ts`): Single source of truth (`REWARD_CONFIG`) defining payouts:
  - Lesson completion: `50 XP / 10 Coins`
  - Geometry problem completion: `25 XP / 5 Coins`
  - Geometric construction: `75 XP / 15 Coins`
  - Mathematical proof completion: `100 XP / 20 Coins`
  - Targeted revision: `30 XP / 5 Coins` (capped at `2` rewarded revisions per concept per UTC day)
  - Performance improvement: `50 XP / 10 Coins`
  - Daily quest completion: `100 XP / 25 Coins`
  - Boss battle completion: `500 XP / 150 Coins` (capstone reward; does not stack `level-completion`)
  - Educational level completion: `250 XP / 75 Coins` (first completion per standard level only)
- **Reward Engine & Integrity Guards** (`src/algorithms/rewardEngine.ts`, `src/storage/completionRepository.ts`):
  - Standardized `ActivityCompletionEvent` contract (`src/types/completion.ts`).
  - Atomic single-transaction IndexedDB commit (`commitActivityCompletionAtomic`).
  - Duplicate `completionEventId` prevention, activity completion deduplication, prerequisite gating (XP/cosmetics never bypass locked stages), and zero deductions for mistakes, hints, breaks, or accessibility features.
- **XP, Level & Title Progression** (`src/constants/progressionConfig.ts`, `src/algorithms/progression.ts`): Deterministic quadratic curve (`250 + (level - 1) * 125` XP per tier up to Level 50) and level-based titles (`Trail Apprentice`, `Ridge Scout`, `Angle Surveyor`, `Polygon Mapper`, `Rising Explorer`, etc.).
- **Achievement Registry & Engine** (`src/constants/achievements.ts`, `src/algorithms/achievementEngine.ts`): Deterministic evaluation and auto-unlocking for `Basecamp Ready`, `First Steps`, `Rising Explorer`, `Triangle Explorer`, `Angle Master`, `Geometry Architect`, `Median Master`, `Proof Detective`, `Persistence Champion`, and `Geometry Champion`.
- **Adaptive Difficulty & Spaced Revision** (`src/algorithms/adaptiveDifficulty.ts`): Rule-based 5-tier scaffold controller and deterministic SM-2 interval scheduler.
- **Curriculum Unlock Graph** (`src/algorithms/curriculum.ts`): Prerequisite-driven stage unlocking and completion statistics.

---

## 5. Student Onboarding, Profiles & Accessibility System
- **4-Step Explorer Onboarding** (`src/pages/OnboardingPage.tsx`): Nickname, grade level (default Grade 8), custom SVG avatar emblem/frame/color tone/companion, learning comfort preset, and live accessibility tuning.
- **Multi-Profile Management** (`src/pages/ProfilePage.tsx`): Create, edit, switch, and delete local student profiles with isolated progress and preferences, plus automatic restoration of the last active profile.
- **Granular Accessibility Controls** (`src/pages/SettingsPage.tsx`, `src/hooks/useAccessibilityEffects.ts`): `Soft Light`, `Warm Paper`, and `Calm Dark` themes; `Atkinson Hyperlegible` font toggle; font size, letter/word/line spacing sliders; reduced motion; Calm Focus Mode; browser-native TTS (`ReadAloudButton`); session duration; movement-break reminders; and full keyboard navigation.
- **Accessible Reward Feedback & Dev Sandbox**: `RewardFeedbackModal` respects `reducedMotion` and `calmFocusMode`; `DevProgressionHarness` (`import.meta.env.DEV` only) runs strictly on an isolated in-memory fictional profile.

---

## 6. Adventure Headquarters, World Map & Reusable Level Interface (`v0.4.0`)
- **Adventure Headquarters** (`src/pages/HomePage.tsx`, `src/components/adventure/HeadquartersBannerSvg.tsx`): Personalized explorer dashboard displaying custom avatar, active companion, level & rank, XP progress bar, coins/stars, overall curriculum progression, up to 3 recently earned achievements, most recently accessed world, recommended next stage, functional **Continue Learning** CTA, shortcuts to Worlds/Achievements/Shop/Profile/Settings, and calm SVG outpost artwork.
- **Interactive Learning Universe** (`src/pages/WorldsPage.tsx`, `src/components/adventure/LearningUniverseMap.tsx`): Interactive SVG adventure world map featuring all 6 independent worlds plus an accessible list-view alternative and selected-world inspector showing educational objectives, completion %, and stars earned.
- **Math Mountain Climbing Trail** (`src/pages/WorldDetailPlaceholder.tsx`, `src/components/adventure/MathMountainMap.tsx`): Illustrated serpentine SVG mountain trail across all 12 Grade 8 geometry stages (`mm-01-angles` through `mm-12-summit-boss`) with non-color-only status indicators, prerequisites, stars, mastery %, revisit support, and Stage List toggle.
- **Reusable Educational Level Interface** (`src/pages/LevelDetailPage.tsx`, `src/constants/levelStages.ts`): Multi-stage level briefing supporting `Discover`, `Explore`, `Practice`, `Challenge`, and `Boss Battle`, displaying centralized `REWARD_CONFIG` payouts, prerequisite states, and enforced `Coming Soon` locks so placeholder stages never grant rewards (`canExecuteLevelStage`).
- **Continue Learning Persistence** (`src/algorithms/curriculum.ts`, `src/hooks/useStudentStore.ts`): Per-profile `lastAccessed` tracking with deterministic safe resolution (`resolveContinueLearningDestination`) handling new profiles, valid recent targets, and locked/outdated/missing fallbacks.

---

## 7. Phase 5A: Geometry Foundations & Interactive Angle Activities (`v0.5.0`)
- **Stage 1 Implementation (`mm-01-angles` — Angles & Transversal Ridges)**: Full interactive implementation across `Discover`, `Explore`, `Practice`, and `Challenge`, covering all 12 Grade 8 foundations concepts (points/lines/rays/segments, parallel/perpendicular lines, vertices/angles, acute/right/obtuse/straight/reflex classification, complementary, supplementary, vertically opposite, adjacent, angles around a point, corresponding, alternate interior, and co-interior angles).
- **Modular Reusable Engine & Visuals**:
  - `src/algorithms/geometryMath.ts` & `src/algorithms/geometryQuestionGenerator.ts`: Pure deterministic angle classification, complementary/supplementary/opposite/point-sum/transversal formulas, coordinate conversions, protractor/numeric tolerance validation, and multi-tier question generators (`Beginner`, `Intermediate`, `Advanced`).
  - `src/components/activities/SvgGeometryDiagram.tsx`, `HintFeedbackPanel.tsx`, `DifficultySelectorBar.tsx`, `ProtractorOverlay.tsx`, `GeometryMatchBoard.tsx`: Reusable SVG diagrammer with non-color-only markers (`∟`, `>` parallel chevrons, angle labels), 3-tier zero-penalty hint ladder, and accessible keyboard/pointer controls.
- **Playable Stages**:
  - **Discover (`DiscoverLessonPlayer`)**: 12 progressive concept lessons with SVG diagrams, highlighted vocabulary, worked examples, TTS read-aloud, and comprehension checks.
  - **Explore (`ExploreGeometryLab`)**: Interactive Angle Explorer, Angle Relationships Explorer, and Parallel Line Explorer with 6 guided missions (`geometric-construction` rewards).
  - **Practice (`PracticeMiniGameSuite`)**: 5 playable mini-games (`Angle Sorter`, `Protractor Challenge`, `Missing Angle`, `Parallel Line Detective`, `Geometry Match`) with 3 difficulty tiers and accurate `missing-angles` tracking for `Angle Master` (`ach-angle-master`).
  - **Challenge (`ChallengeAssessmentRunner`)**: 8-problem untimed multi-concept assessment that completes `mm-01-angles` and unlocks `mm-02-triangle-classification` when passed (`>= 70%`), without deductions on retries.

---

## 8. Phase 5B: Triangle Classification & Interactive Triangle Manipulation (`v0.5.1`)
- **Stage 2 Implementation (`mm-02-triangle-classification` — Triangle Classification Camp)**: Full interactive implementation across `Discover`, `Explore`, `Practice`, and `Challenge` (requiring `mm-01-angles` prerequisite), covering triangle vertices/sides/interior angles, tick marks (`|`, `||`, `|||`), right-angle square (`∟`), equilateral as a special case of isosceles, mutually exclusive side classification (`Equilateral`, `Isosceles (exactly 2 equal sides)`, `Scalene`), angle classification (`Acute`, `Right`, `Obtuse`), simultaneous/double classification, impossible combinations (`Right Equilateral`, `Obtuse Equilateral`), and orientation/translation/reflection/uniform-scaling invariance.
- **Computational Geometry Engine & Dynamic SVG Diagrammer**:
  - `src/algorithms/triangleMath.ts`: Pure deterministic Euclidean lengths, Law of Cosines angles, largest-remainder rounding summing cleanly to `180°`, collision-safe side-length labels, degeneracy rejection, exclusive/inclusive side classification, rigid/similarity transforms, constrained vertex manipulation (`free`, `preserve-isosceles`, `preserve-right`), and Shape Shifter mission validation.
  - `src/components/activities/SvgTriangleDiagram.tsx` & `src/components/activities/TriangleConstructionWorkbench.tsx`: Mathematically derived SVG triangle renderer with non-color-only tick marks, right-angle squares, outward labels, optional snap-to-grid, and pointer + keyboard/slider vertex handles.
- **Playable Stage 2 Activities**:
  - **Discover (`TriangleDiscoverPlayer`)**: 9 visual concept lessons (`mm-02-discover`) with multi-diagram comparison support, TTS read-aloud, 3-tier hints, and `lesson-completion` reward.
  - **Explore (`ExploreTriangleLab`)**: Draggable vertex laboratory (`mm-02-explore-missions`) with `Free`, `Keep AB = AC`, `Keep ∠B = 90°`, `Rotate`, and `Uniform Scale` modes, display toggles, 6 guided Explore missions (`geometric-construction` rewards), and persisted `customState` vertex recovery.
  - **Practice (`PracticeTriangleSuite`)**: 4 playable mini-games (`Triangle Sorter`, `Shape Shifter`, `Double Classification`, `Triangle Detective`) across `Beginner`, `Intermediate`, and `Advanced` tiers, feeding deduplicated `triangle-classification` counts to `Triangle Explorer` (`ach-triangle-explorer`) and construction events to `Geometry Architect` (`ach-geometry-architect`).
  - **Challenge (`TriangleChallengeRunner`)**: Untimed 9-problem Stage 2 Challenge (`mm-02-challenge`, including live interactive vertex construction) completing `mm-02-triangle-classification` and unlocking `mm-03-triangle-properties` at `>= 70%`, with zero deductions on retries.

---

## 9. Phase 5C: Triangle Properties, Geometric Relationships & Mathematical Problem-Solving (`v0.5.2`)
- **Stage 3 Implementation (`mm-03-triangle-properties` — Triangle Properties Pass)**: Full interactive implementation across `Discover`, `Explore`, `Practice`, and `Challenge` (requiring `mm-02-triangle-classification` prerequisite), covering all 7 core Stage 3 concepts:
  - **A. Interior Angle Sum Theorem**: `∠A + ∠B + ∠C = 180°` (visual straight-angle tear/fold corner demonstration, missing angle solving, and linear algebraic triangle equations like `x + 2x + 3x = 180`).
  - **B. Exterior Angle Theorem**: `Exterior Angle = Remote Interior 1 + Remote Interior 2` and `Exterior + Adjacent Interior = 180°` across extended side rays.
  - **C. Isosceles Triangle Properties & Converse**: Base-angle equality (`AB = AC ⇔ ∠B = ∠C`) inferred strictly from tick marks (`|`, `||`) or stated measurements rather than visual estimation.
  - **D. Equilateral Triangle Properties**: Equiangular `60°` interior angles (`180° ÷ 3 = 60°`) as a special case of isosceles.
  - **E. Triangle Inequality Theorem**: Strict `a + b > c` condition distinguishing valid triangles from degenerate straight-line boundaries (e.g., `3, 4, 7` where `3 + 4 = 7`) and impossible short-side gaps (`2, 3, 8`), plus third-side interval bounds `|a - b| < c < a + b`.
  - **F. Side–Angle Relationships**: Opposite ordering (`longest side ↔ largest angle`, `shortest side ↔ smallest angle`) with explicit equal-value tie handling.
  - **G. Combined Geometric Reasoning**: Multi-step geometric problem-solving combining parallel-line Z-angles, exterior angles, and isosceles base angles without relying on formal two-column proofs.
- **Computational Solver & Property Diagrammer**:
  - `src/algorithms/trianglePropertiesMath.ts` & `src/algorithms/trianglePropertiesQuestionGenerator.ts`: Pure deterministic triangle angle solvers, inequality evaluators (`valid` / `degenerate` / `impossible`), side-angle tie rankings, Law-of-Cosines / Law-of-Sines vertex builders, broken-segment & extension-ray geometry, interval parsers, and 3-tier question generators (`Beginner`, `Intermediate`, `Advanced`).
  - `src/components/activities/SvgTrianglePropertyDiagram.tsx`: Mathematically derived SVG renderer supporting `interior-angles`, `exterior-angle`, `triangle-sides` (valid, degenerate flat-line, or impossible gapped segments), and `parallel-triangle` with non-color-only markers and `'Not Drawn to Scale'` notices where appropriate.
- **Playable Stage 3 Activities**:
  - **Discover (`TrianglePropertiesDiscoverPlayer`)**: 7 progressive lessons (`mm-03-discover`) covering all 7 concepts with SVG diagrams, TTS read-aloud, 3-tier hints, Pause/Resume, and `lesson-completion` reward.
  - **Explore (`ExploreTrianglePropertiesLab`)**: 5 interactive exploration labs (`mm-03-explore-missions`)—Interior Sum + corner-wedge straight-angle demo (respecting `reducedMotion`), Exterior Angle with switchable rays, Isosceles Lock vs Scalene Compare, Triangle Inequality 3-side sliders/presets (`3, 4, 7`, etc.) with live valid/degenerate/impossible visualizer, and Side–Angle Ranking with live ties—persisted in `customState` (`geometric-construction` reward).
  - **Practice (`PracticeTrianglePropertiesSuite`)**: 6 playable mini-games (`Triangle Angle Hunter`, `Exterior Angle Detective`, `Isosceles Mystery`, `Triangle Builder`, `Side–Angle Detective`, `Geometry Puzzle Lab` with persisted step-by-step `puzzleProgress`) across `Beginner`, `Intermediate`, and `Advanced` tiers, feeding deduplicated `missing-angles` (`ach-angle-master`) and `geometric-construction` (`ach-geometry-architect`) progress.
  - **Challenge (`TrianglePropertiesChallengeRunner`)**: Untimed Stage 3 Challenge (`mm-03-challenge`) with selectable `Beginner`, `Intermediate`, and `Advanced` tiers supporting `multiple-choice`, `numeric`, `interval`, `multi-select-integers`, and interactive `side-lengths-build`; passes at `>= 70%` (`{ completesLevel: true }`) to complete `mm-03-triangle-properties` and unlock `mm-04-altitudes-medians` without XP/coin deductions.

---

## 10. Phase 6A: Special Triangle Lines & Interactive Geometric Constructions (`v0.6.0`)
- **Two Implemented Curriculum Stages (`src/constants/levelStages.ts`, `src/constants/specialLinesContent.ts`)**:
  - **Math Mountain Stage 04 (`mm-04-altitudes-medians` — Altitudes & Medians Ridge, prerequisite `mm-03-triangle-properties`)**: Covers triangle altitudes/heights (internal acute, coinciding right-triangle legs, external obtuse altitudes on extended side lines, base–height area invariance across all 3 bases) and medians (connecting vertex to opposite side midpoint, equal-area sub-triangle partitions, 3-median midpoint algebra, altitude vs median comparison).
  - **Math Mountain Stage 05 (`mm-05-bisectors` — Angle & Perpendicular Bisectors, prerequisite `mm-04-altitudes-medians`)**: Covers internal angle bisectors (`∠1 = ∠2`, angle-arm equidistance, Angle Bisector Theorem segment splitting), perpendicular bisectors (midpoint + `90°` perpendicularity, not necessarily passing through opposite vertex, endpoint equidistance + converse), and coinciding special lines across scalene, non-equilateral isosceles (only from vertex angle), and equilateral (all 4 coincide from every vertex) triangles.
- **Slope-Free Computational Geometry Engine & Tolerance Rules (`src/algorithms/specialLinesMath.ts`, `src/algorithms/specialLinesQuestionGenerator.ts`)**:
  - Vector operations (`vecAdd`, `vecSub`, `vecScale`, `vecDot`, `vecCross`, `vecLength`, `vecDistance`, `vecNormalize`), orthogonal projection & perpendicular feet without slope division-by-zero (`projectPointOntoLine`, `computePerpendicularFoot`), line/segment intersection (`intersectLines`, `intersectSegments`), `areLinesEquivalent`, `computeTriangleAreaFromCoordinates` / `computeTriangleAreaFromBaseHeight`, and deterministic solvers (`computeTriangleAltitude`, `computeTriangleMedian`, `computeInternalAngleBisector`, `computeAngleBisectorTheoremSplit`, `computeTrianglePerpendicularBisector`).
  - Construction validators (`validateAltitudeConstruction`, `validateMedianConstruction`, `validateAngleBisectorConstruction`, `validatePerpendicularBisectorConstruction`, `classifySegmentInTriangle`, `validateMultiConstructionTask`) enforce explicit submission (never auto-completing on drag), reject external angle rays or perpendicular lines missing midpoints, treat any equivalent endpoints along the same perpendicular bisector line as valid, and use strict explicit tolerances (`vertexSnapPx: 14`, `pointOnLinePx: 8.5`, `midpointSnapPx: 8.5`, `perpendicularAngleDeg: 3.5`, `angleBisectorDeg: 3.5`).
- **Dynamic SVG Special-Lines Diagrammer & Construction Workbench (`src/components/activities/SvgSpecialLinesDiagram.tsx`, `src/components/activities/SpecialLinesConstructionWorkspace.tsx`)**:
  - Mathematically derived SVG renderer with non-color-only line styles and geometric markings (`∟` right-angle squares, `|`/`||` midpoint ticks, equal angle arcs, dashed side extensions, equidistant test point `P` segments), optional vertex dragging, committed lines, and draggable `P₁` / `P₂` construction handles paired with keyboard arrow nudges, coordinate sliders, vertex/side snaps, and grid snap.
- **Playable Stage 04 & Stage 05 Components (`src/components/activities/`, `src/pages/LevelDetailPage.tsx`)**:
  - **Discover (`SpecialLinesDiscoverPlayer`)**: 8 Stage 04 lessons (`mm-04-discover`) and 8 Stage 05 lessons (`mm-05-discover`) with geometric markings, comparison diagrams, TTS Read Aloud, 3-tier hints, Pause/Resume, and `lesson-completion` reward.
  - **Explore (`ExploreSpecialLinesLab`)**: Interactive laboratories (`mm-04-explore-missions` Labs A–B: Altitude Lab & Median Lab; `mm-05-explore-missions` Labs C–E: Angle Bisector Lab, Perpendicular Bisector Lab with draggable test point `P`, & Special Lines Comparison Lab) with draggable vertices, shape presets, 4 Stage 04 + 5 Stage 05 guided missions (`geometric-construction` rewards), and `customState` persistence.
  - **Practice (`PracticeSpecialLinesSuite`)**: 3 Stage 04 mini-games (`Altitude Architect`, `Median Builder`, `Property Detective`) and 5 Stage 05 mini-games (`Angle Splitter`, `Perpendicular Bisector Builder`, `Geometry Investigator` multi-select classifications, `Construction Master` multi-line workbench, `Property Detective`) across `Beginner`, `Intermediate`, and `Advanced` tiers, integrating `ach-median-master` (`medians` mastery `>= 80%`) and `ach-geometry-architect` (`geometric-construction`) plus persisted `customState.constructionDrafts`.
  - **Challenge (`SpecialLinesChallengeRunner`)**: Untimed Stage 04 (`mm-04-challenge`) and Stage 05 (`mm-05-challenge`) assessments across selectable `Beginner`, `Intermediate`, and `Advanced` tiers supporting `special-line-construct`, `multi-select-classifications`, `numeric`, and `multiple-choice`; passes at `>= 70%` (`{ completesLevel: true }`) to advance Stage 04 -> Stage 05 -> Stage 06.

---

## 11. Phase 6B: Lazy Stage Routing & Four Triangle Centers (`v0.6.1`)
- **Stage Registry & Per-Stage Code Splitting (`src/components/activities/stageRegistry.ts`, `src/components/activities/StageActivityRouter.tsx`, `src/components/activities/stages/`)**:
  - Replaced monolithic stage switching inside `LevelDetailPage.tsx` with a declarative `STAGE_REGISTRY` (`STAGE_RENDERER_META`) and React `lazy()` + `<Suspense>` stage routers (`Stage01Router` through `Stage12Router`), keeping the main initial entry bundle lean (`~440 kB` vs `1,096.95 kB` before code splitting).
- **Stage 06 Implementation (`mm-06-triangle-centers` — Four Triangle Centers, prerequisite `mm-05-bisectors`)**:
  - Covers the **Centroid (`G`)** (intersection of medians, `2:1` vertex-to-midpoint ratio, center of mass), **Orthocenter (`H`)** (intersection of altitudes: inside acute, at right-angle vertex in right, outside obtuse triangles), **Circumcenter (`O`)** (intersection of perpendicular bisectors, circumradius `R = OA = OB = OC`, circumscribed circle, acute inside / right on hypotenuse midpoint / obtuse outside), **Incenter (`I`)** (intersection of angle bisectors, inradius `r` perpendicular distance to sides, inscribed circle, always inside), **Euler Line (`O–G–H` with `HG = 2 GO`)**, and coinciding centers in isosceles/equilateral triangles.
- **Computational Geometry Engine & Center Diagrammer (`src/algorithms/triangleCentersMath.ts`, `src/algorithms/triangleCentersQuestionGenerator.ts`, `src/constants/triangleCentersContent.ts`, `src/components/activities/SvgTriangleCentersDiagram.tsx`, `src/components/activities/CenterConstructionWorkspace.tsx`)**:
  - Exact deterministic triangle center solvers (`computeCentroid`, `computeOrthocenter`, `computeCircumcenter`, `computeIncenter`, `computeEulerLineSummary`, `verifyCenterCoincidence`), explicit tolerance construction validation, and dynamic SVG rendering with circumcircle/incircle, perpendicular distance feet, Euler line segment, and `2:1` median segments.
- **Playable Stage 06 Activities**:
  - **Discover (`TriangleCentersDiscoverPlayer`)**: 8 progressive lessons (`mm-06-discover`) with TTS Read Aloud, 3-tier hints, Pause/Resume, and `lesson-completion` reward.
  - **Explore (`ExploreTriangleCentersLab`)**: 5 interactive labs across 5 guided missions (`A. Centroid`, `B. Orthocenter`, `C. Circumcenter`, `D. Incenter`, `E. Compare + Euler`) with draggable vertices, presets, toggleable circles/lines, and `customState` persistence (`geometric-construction` rewards).
  - **Practice (`PracticeTriangleCentersSuite`)**: 7 playable mini-games (`Centroid Hunter`, `Orthocenter Explorer`, `Circumcircle Builder`, `Incircle Builder`, `Center Detective`, `Balance Point`, `Center Construction Master`) across `Beginner`, `Intermediate`, and `Advanced` tiers (`ach-geometry-architect` integration).
  - **Challenge (`TriangleCentersChallengeRunner`)**: Untimed 3-tier Stage 06 Challenge (`mm-06-challenge`) passing at `>= 70%` (`{ completesLevel: true }`) to complete `mm-06-triangle-centers` and unlock `mm-07-congruence`.

---

## 12. Phase 7A: Triangle Congruence & Rigid Transformations (`v0.7.0`)
- **Stage 07 Implementation (`mm-07-congruence` — Congruence Bridge, prerequisite `mm-06-triangle-centers`)**:
  - Covers congruence via rigid motions (translation, rotation, reflection), exact vertex correspondence & congruence statements (`△ABC ≅ △DEF`), **CPCTC**, valid criteria (**SSS**, **SAS** with included angle, **ASA** with included side, **AAS** with non-included side, **RHS / HL** for right triangles), and invalid counterexamples (**SSA / ASS** ambiguous hinge & **AAA** equal-angle scaling).
- **Congruence Math, Generators & Visuals (`src/algorithms/congruenceMath.ts`, `src/algorithms/congruenceQuestionGenerator.ts`, `src/constants/congruenceContent.ts`, `src/components/activities/SvgCongruenceDiagram.tsx`, `src/components/activities/CongruenceQuestionBody.tsx`)**:
  - Deterministic vertex-correspondence evaluator across all 6 permutations, strict SSS/SAS/ASA/AAS/RHS/SSA/AAA diagnostics, non-color-only SVG tick marks/angle arcs/right-angle boxes, and `'Not Drawn to Scale'` safeguards.
- **Playable Stage 07 Activities (`src/components/activities/stages/Stage07Router.tsx`)**:
  - **Discover (`CongruenceDiscoverPlayer`)**: 10 visual lessons (`mm-07-discover`) covering all congruence foundations and counterexamples.
  - **Explore (`ExploreCongruenceLab`)**: 3 interactive labs (`superposition-lab`, `criteria-lab`, `insufficient-lab`) with 3 guided missions allowing students to apply rigid motions + scaling counterexamples, inspect valid criteria bounds, and toggle the two non-congruent SSA ambiguous hinge solutions.
  - **Practice (`PracticeCongruenceSuite`)**: 8 playable mini-games (`Triangle Twin`, `Superposition Challenge`, `Congruence Detective`, `Triangle Replica`, `Correspondence Quest`, `False Evidence`, `Congruence Puzzle`, `Reasoning Master`) across 3 difficulty tiers (using `activityType: 'geometry-problem'` / `'geometric-construction'`, reserving `'mathematical-proof'` for Phase 10).
  - **Challenge (`CongruenceChallengeRunner`)**: Untimed 3-tier Stage 07 Challenge (`mm-07-challenge`) passing at `>= 70%` (`{ completesLevel: true }`) to complete `mm-07-congruence` and unlock `mm-08-similarity`.

---

## 13. Phase 7B: Triangle Similarity & Proportional Reasoning (`v0.7.1`)
- **Stage 08 Implementation (`mm-08-similarity` — Similarity Plateau, prerequisite `mm-07-congruence`)**:
  - Covers similarity vs congruence (`k = 1` vs uniform `k > 0` dilation + rigid motions, non-uniform stretch counterexamples), scale factor (`new / original`, ratio/fraction/decimal normalization), similarity criteria (**AA**, **SAS** with proportional enclosing sides and equal included angle, **SSS** three proportional sides), corresponding proportions, **Triangle Proportionality / Parallel Line Theorem (`DE ∥ BC`)**, **indirect shadow/mirror measurement**, **perimeter (`× k`) vs area (`× k²`) scaling**, and structured **Similarity Reasoning** (`activityType: 'geometry-problem'`, keeping `ach-proof-detective` locked at `0` until Stage 11).
- **Similarity Math, Generators & Visuals (`src/algorithms/similarityMath.ts`, `src/algorithms/similarityQuestionGenerator.ts`, `src/constants/similarityContent.ts`, `src/components/activities/SvgSimilarityDiagram.tsx`, `src/components/activities/SimilarityQuestionBody.tsx`)**:
  - Exact permutation-based similarity correspondence checker (`findSimilarVertexCorrespondences`), AA/SAS/SSS evaluators, non-uniform stretch validator, `k` vs `k²` area/perimeter calculator, parallel-split solver, shadow proportion solver, and ratio/fraction/decimal parser (`3/2`, `3:2`, `1.5`, `2.5x`, safely rejecting `/0`).
- **Playable Stage 08 Activities (`src/components/activities/stages/Stage08Router.tsx`)**:
  - **Discover (`SimilarityDiscoverPlayer`)**: 10 visual lessons (`mm-08-discover`) with worked examples, TTS Read Aloud, 3-tier hints, Pause/Resume, and `lesson-completion` reward.
  - **Explore (`ExploreSimilarityLab`)**: 4 interactive labs (`similarity-transform-lab`, `similarity-criteria-lab`, `parallel-line-lab`, `area-scaling-lab`) with live dilation `k`, non-uniform stretch toggle, parallel line `DE ∥ BC` tilt, `k²` grid area scaling, and `customState` persistence (`geometric-construction` reward).
  - **Practice (`PracticeSimilaritySuite`)**: 9 playable mini-games (`Similarity Matcher`, `Scale Master`, `Ratio Detective`, `Similarity Inspector`, `Missing Side Hunter`, `Parallel Path`, `Shadow Explorer`, `Area Scaling Challenge`, `Similarity Reasoning`) across `Beginner`, `Intermediate`, and `Advanced` tiers (`ach-geometry-architect` integration).
  - **Challenge (`SimilarityChallengeRunner`)**: Untimed 3-tier Stage 08 Challenge (`mm-08-challenge`) passing at `>= 70%` (`{ completesLevel: true }`) to complete `mm-08-similarity` and unlock `mm-09-pythagorean`.

---

## 14. Phase 7C: Pythagorean Theorem & Right-Triangle Geometry (`v0.7.2`)
- **Stage 09 Implementation (`mm-09-pythagorean` — Pythagorean Spire, prerequisite `mm-08-similarity`)**:
  - Covers legs vs hypotenuse in any rotated orientation, `a² + b² = c²` area-square relationships, solving for missing hypotenuse & missing legs without adding by mistake, simplified exact radicals (e.g., `6√2`), Pythagorean triples & scaled multiples, **Pythagorean Converse** (`acute` / `right` / `obtuse` / `invalid`), 2D coordinate grid distances (`Δx`, `Δy`), and applied diagonals/ladders/navigation (`activityType: 'geometry-problem'`, keeping `ach-proof-detective` locked at `0` until Stage 11).
- **Pythagorean Math, Generators & Visuals (`src/algorithms/pythagoreanMath.ts`, `src/algorithms/pythagoreanQuestionGenerator.ts`, `src/constants/pythagoreanContent.ts`, `src/components/activities/SvgPythagoreanDiagram.tsx`, `src/components/activities/PythagoreanQuestionBody.tsx`)**:
  - Deterministic hypotenuse/leg solvers, radical simplifier & parser (`6√2` vs decimal), triple classifier, converse classifier, tilted right-triangle SVG diagrammer with attached side-squares & `'Not Drawn to Scale'` safeguards, and 9 multi-tier deterministic generators.
- **Playable Stage 09 Activities (`src/components/activities/stages/Stage09Router.tsx`)**:
  - **Discover (`PythagoreanDiscoverPlayer`)**: 8 visual lessons (`mm-09-discover`) with TTS Read Aloud, 3-tier hints, Pause/Resume, and `lesson-completion` reward.
  - **Explore (`ExplorePythagoreanLab`)**: 4 interactive labs (`pythagorean-area-lab`, `right-triangle-lab`, `converse-lab`, `distance-diagonal-lab`) with persisted `customState` (`geometric-construction` reward).
  - **Practice (`PracticePythagoreanSuite`)**: 8 mini-games (`Hypotenuse Hunter`, `Missing Leg Mystery`, `Triple Match`, `Right Triangle Detective`, `Square Puzzle`, `Distance Explorer`, `Real-World Rescue`, `Pythagorean Reasoning`) across `Beginner`, `Intermediate`, and `Advanced` tiers.
  - **Challenge (`PythagoreanChallengeRunner`)**: Untimed 3-tier Stage 09 Challenge (`mm-09-challenge`) passing at `>= 70%` (`{ completesLevel: true }`) to complete `mm-09-pythagorean` and unlock `mm-10-quadrilaterals`.

---

## 15. Phase 7D: Quadrilaterals, Inclusive Hierarchy & Polygon Area (`v0.7.3`)
- **Stage 10 Implementation (`mm-10-quadrilaterals` — Quadrilateral Terrace, prerequisite `mm-09-pythagorean`)**:
  - Covers `360°` interior angle sums, parallelograms, rectangles, rhombuses, squares, inclusive trapezoids & isosceles trapezoids, kites, concave & non-simple bowtie counterexamples, diagonal properties (equal, bisecting, perpendicular), `"Always / Sometimes / Never"` taxonomy hierarchy, and area vs perimeter using perpendicular heights (`base × height`) rather than slanted side lengths.
- **Quadrilateral Math, Generators & Visuals (`src/algorithms/quadrilateralMath.ts`, `src/algorithms/quadrilateralQuestionGenerator.ts`, `src/constants/quadrilateralContent.ts`, `src/components/activities/SvgQuadrilateralDiagram.tsx`, `src/components/activities/QuadrilateralConstructionWorkbench.tsx`, `src/components/activities/QuadrilateralQuestionBody.tsx`)**:
  - Deterministic 4-vertex geometric classifier (`classifyQuadrilateral`), rigid/uniform-scale invariance, construction verifier (`validateQuadrilateralConstruction`) requiring explicit student submission, and 9 deterministic generators across 3 difficulty tiers.
- **Playable Stage 10 Activities (`src/components/activities/stages/Stage10Router.tsx`)**:
  - **Discover (`QuadrilateralDiscoverPlayer`)**: 9 progressive lessons (`mm-10-discover`) with TTS Read Aloud, 3-tier hints, and `lesson-completion` reward.
  - **Explore (`ExploreQuadrilateralLab`)**: 5 interactive labs (`quad-transform-lab`, `parallelogram-family-lab`, `diagonal-lab`, `quad-area-lab`, `hierarchy-tree-lab`) with `customState` persistence (`geometric-construction` reward).
  - **Practice (`PracticeQuadrilateralSuite`)**: 8 mini-games (`Quadrilateral Sorter`, `Shape Architect` as `'geometric-construction'`, `Diagonal Detective`, `Angle Hunter (360°)`, `Area Expedition`, `Perimeter Quest`, `Family Tree Challenge`, `Quadrilateral Reasoning`) across 3 difficulty tiers (reserving `'mathematical-proof'` for Stage 11).
  - **Challenge (`QuadrilateralChallengeRunner`)**: Untimed 3-tier Stage 10 Challenge (`mm-10-challenge`) passing at `>= 70%` (`{ completesLevel: true }`) to complete `mm-10-quadrilaterals` and unlock `mm-11-proofs`.

---

## 16. Phase 8: Mathematical Proofs, Stage Boss Battles & Final Summit (`v0.8.0`)
- **Stage 11 Implementation (`mm-11-proofs` — Hall of Mathematical Proofs, prerequisite `mm-10-quadrilaterals`)**:
  - Covers formal deductive reasoning vs visual assumptions, two-column proof dependency chains, proving triangle angle sum (`DE ∥ BC`), triangle congruence proofs (`SSS`/`SAS`/`ASA`/`RHS` + `CPCTC`), `AA` similarity proofs, isosceles/parallelogram proofs, Pythagorean Converse proof, and flaw detection (circular citations, `SSA`/`AAA` traps, Given contradictions, scrambled vertex correspondence).
- **Deductive Proof Engine & Visuals (`src/algorithms/proofEngine.ts`, `src/algorithms/proofQuestionGenerator.ts`, `src/constants/proofContent.ts`, `src/components/activities/SvgProofDiagram.tsx`, `src/components/activities/ProofBuilderWorkspace.tsx`, `src/components/activities/ProofQuestionBody.tsx`)**:
  - `validateProofSubmission` normalizes symmetric equalities (`AM = MC` ≡ `MC = AM`, `∠ABC = ∠DEF` ≡ `∠FED = ∠CBA`) while strictly preserving triangle vertex correspondence (`△AMB ≅ △CMD` ≠ `△CDM`), validates forward premise DAG dependencies, supports alternative valid orderings/proof routes, and rejects circular, visual-only, missing-premise, contradicting, or invalid-rule steps.
  - **Playable Stage 11 (`src/components/activities/stages/Stage11Router.tsx`)**: 7 `ProofDiscoverPlayer` lessons (`mm-11-discover`), 4 `ExploreProofLab` inspectors (`mm-11-explore-missions`), 7 `PracticeProofSuite` games (`Statement-Reason Match`, `Missing Proof Step`, `Proof Sequence`, `Proof Detective`, `Congruence Proof Builder`, `Similarity Proof Builder`, `Independent Geometry Proof`) across 3 tiers, and `ProofChallengeRunner` (`activityType: 'mathematical-proof'`, unlocking `ach-proof-detective` & `mm-12-summit-boss` at `>= 70%`).
- **Stage-Specific Boss Battles (`mm-01`–`mm-11`) & Stage 12 Final Summit (`mm-12-summit-boss`)**:
  - **Stage 01–11 Optional Boss Battles (`src/constants/bossContent.ts`, `src/components/activities/BossBattleRunner.tsx`, `UnifiedBossRoundBody.tsx`, `BossGuardianCrest.tsx`)**: 4-round synthesis encounters per stage passing `{ completesLevel: false }` so Challenges remain educational gatekeepers while awarding `boss-battle` (`500 XP / 150 Coins`) once without stacking `level-completion`.
  - **Stage 12 Final Summit (`src/components/activities/stages/Stage12Router.tsx`, `SummitDiscoverPlayer.tsx`, `ExploreSummitLab.tsx`, `FinalSummitBossRunner.tsx`, `SummitCompletionCertificate.tsx`)**: Exposes `Discover` (6 chapter briefings), `Explore` (cross-topic synthesis lab), and the 6-Chapter / 12-Checkpoint cumulative **Summit Warden** encounter (`mm-12-boss`) with pause/resume recovery, `{ completesLevel: passed }` completion, printable/accessible completion certificate, and `ach-geometry-champion` unlock (`12/12` Math Mountain stages).

---

## 17. Phase 9: Adventure Features, Companion Evolution, Shop & Quests (`v0.9.0`)
- **Adventure Milestones Registry (`src/constants/adventureMilestones.ts`, `src/algorithms/milestoneEngine.ts`, `src/components/adventure/MilestoneBadgeSvg.tsx`)**: 10 deterministic educational milestones evaluated strictly from verified learning history, backfilling historical progress without double-counting completions or granting prerequisite bypasses.
- **Modular Layered SVG Explorer Avatar (`src/constants/avatarCustomization.ts`, `src/algorithms/customizationEngine.ts`, `src/components/ui/ExplorerAvatar.tsx`)**: Layered SVG character system (skin tone, hairstyle, hair color, outfit, hat, backpack, accessory, badge, background, emblem, frame) with inclusive free starter options, ownership verification, and `Reset Appearance (Keep Purchases)`. Cosmetic items never modify math difficulty or scores.
- **Companion Evolution & Gear (`src/constants/companions.ts`, `src/algorithms/companionEngine.ts`, `src/components/ui/CompanionAvatar.tsx`)**: Centralized `COMPANION_EVOLUTION_CONFIG` defining Forms 1–3 (`Starter Companion`, `Adventuring Companion`, `Summit Guardian`) for `Axis`, `Vex`, `Cadence`, and `Lumen`, unlocked purely through educational accomplishments, preserved monotonically across breaks and companion switching, plus equippable hats, scarves, gear, badges, and environments, and deterministic guilt-free `selectCompanionMessage` respecting Calm Focus Mode.
- **Expanded Expedition Shop & Atomic Transactions (`src/constants/shopItems.ts`, `src/algorithms/shopEngine.ts`, `src/storage/shopRepository.ts`, `src/pages/ShopPage.tsx`)**: Expanded to 41 items across 9 categories preserving all 9 legacy item IDs, transparent coin pricing, milestone-gated cosmetics, live SVG preview (`ShopItemPreviewSvg.tsx`), atomic IndexedDB `commitShopPurchaseAtomic`, and double-click purchase locking.
- **Expanded Quests & Adventure Collection Book (`src/constants/quests.ts`, `src/algorithms/questEngine.ts`, `src/pages/QuestsPage.tsx`, `src/components/adventure/CollectionBookPanel.tsx`, `src/pages/AchievementsPage.tsx`, `src/pages/HomePage.tsx`, `src/components/ui/RewardFeedbackModal.tsx`)**: 17 quest templates (`7` daily, `7` weekly, `3` long-term adventure quests) filtered by stage unlock eligibility with local-calendar rollover preserving previously completed unclaimed rewards (`commitQuestClaimAtomic`), Collection Book filtering, HQ shortcuts & quest summaries, and consolidated single-modal reward presentation. *(Note: local client calendar rollover documents the lack of a trusted server clock rather than claiming server anti-cheat enforcement.)*

---

## 18. Phase 10: Adaptive Learning, Concept Mastery & Targeted Spaced Revision (`v0.10.0`)
- **Curriculum Concept Registry & Misconceptions (`src/constants/conceptRegistry.ts`, `src/constants/adaptiveConfig.ts`, `src/algorithms/misconceptionEngine.ts`)**: Consolidated **85 `GeometryConceptId` definitions** covering all 12 Math Mountain stages with prerequisites, generators, activity links, and **25 non-shaming misconception definitions** detected only from verified answer diagnostics.
- **Mastery & Evidence Engine (`src/algorithms/conceptMasteryEngine.ts`)**: Configurable engineering-default mastery scores (`0–100`), separate confidence & evidence tracking (`Unassessed`, `Needs Practice` `0–39`, `Developing` `40–69`, `Proficient` `70–84`, `Mastered` `85–100` requiring `>= 3` evidence and `>= 2` independent successes), evidence weighting (`Strong +14`, `Moderate +8`, `Limited +4`, worked-solution reproduction `+2` exposure only without independent mastery credit), repeated identical question dampening (`0.35x`), and isolated-mistake protection (`-5` cap at mastery `>= 80`). Accessibility accommodations (`TTS`, fonts, spacing, reduced motion, Focus Mode, movement breaks) never reduce mastery, difficulty, or rewards; pausing or abandoning without submitting an incorrect answer incurs zero penalty.
- **Adaptive Difficulty, Question Selector & Recommendations (`src/algorithms/adaptiveDifficulty.ts`, `src/algorithms/adaptiveQuestionSelector.ts`, `src/algorithms/recommendationEngine.ts`)**: Rolling-evidence `Adaptive Practice` (`3` consecutive strong/independent successes -> `+1` tier; `2` misses -> `-1` tier; `2`-question cooldown hysteresis) alongside student-controlled `Manual Practice`, deterministic seeded question selection avoiding identical repeats and excluding locked stages, priority-ranked recommendations (`unfinished -> prerequisite support -> scheduled revision -> misconception practice -> curriculum next -> stretch`), and bounded `1–60` day spaced-revision intervals (`[1, 3, 7, 14, 30, 60]`) capped at `<= 5` active backlog items after breaks.
- **My Learning Path & Playable Revision Camp (`src/pages/LearningPathPage.tsx`, `src/pages/RevisionCampPage.tsx`, `src/components/activities/RevisionQuestionRenderer.tsx`, `src/pages/SettingsPage.tsx`, `src/pages/HomePage.tsx`)**: Lazy-loaded `LearningPathPage` featuring top recommendation + explainable `"Why this is recommended"` rationale, accessible dual-coded mastery band counts, Spaced Revision Queue, and interactive Stage 01–12 Concept Map Inspector; lazy-loaded `RevisionCampPage` delivering `Quick (3)`, `Standard (5)`, and `Extended (10)` untimed zero-penalty sessions across 5 modes using real stage SVG diagrammers, constructions, and proofs (`RevisionQuestionRenderer.tsx`), worked solutions paired with `"Try Equivalent Problem"`, `"Pause & Save"` recovery, atomic `recordConceptAttempt`, and daily-capped `targeted-revision` rewards; plus `SettingsPage` adaptive preferences preserving existing mastery/accessibility controls.

---

## 19. Authoritative Development Roadmap
### Completed Phases (v0.1.0 – v0.10.0)
- **Phase 1 (`v0.1.0`) — Complete**: Modular project architecture, design system, main navigation, basic home screen, IndexedDB v1 storage, and placeholder pages.
- **Phase 2 (`v0.2.0`) — Complete**: Student onboarding, multi-profile management, extended accessibility controls, IndexedDB v2 schema (`v1 -> v2`), and conflict-safe JSON backup/restoration.
- **Phase 3 (`v0.3.0`) — Complete**: Centralized reward engine, XP/level/title progression, separate educational prerequisite progression, achievement registry & auto-unlocking, atomic `ActivityCompletionEvent` persistence (`v3` schema), accessible reward/level-up notifications, and dev-only isolated progression sandbox.
- **Phase 4 (`v0.4.0`) — Complete**: Adventure Headquarters, Interactive Learning Universe world map, Math Mountain climbing trail map, reusable multi-stage Level Briefing interface, and per-profile Continue Learning persistence.
- **Phase 5 (`v0.5.0–v0.5.2`) — Complete**: Math Mountain Stages 01 (`mm-01-angles`), 02 (`mm-02-triangle-classification`), and 03 (`mm-03-triangle-properties`), computational geometry/angle/property engines, SVG diagrammers, interactive labs, mini-games, Challenges, and IndexedDB v4.
- **Phase 6 (`v0.6.0–v0.6.1`) — Complete**: Math Mountain Stages 04 (`mm-04-altitudes-medians`), 05 (`mm-05-bisectors`), and 06 (`mm-06-triangle-centers`) plus lazy stage routing (`stageRegistry.ts`, `StageActivityRouter.tsx`).
- **Phase 7 (`v0.7.0–v0.7.3`) — Complete**: Math Mountain Stages 07 (`mm-07-congruence`), 08 (`mm-08-similarity`), 09 (`mm-09-pythagorean`), and 10 (`mm-10-quadrilaterals`).
- **Phase 8 (`v0.8.0`) — Complete**: Math Mountain Stage 11 (`mm-11-proofs` with formal two-column Proof Engine & `ach-proof-detective`), optional Stage 01–11 `BossBattleRunner` encounters, and Math Mountain Stage 12 (`mm-12-summit-boss` — 6-Chapter Final Summit Boss, completion certificate & `ach-geometry-champion`).
- **Phase 9 (`v0.9.0`) — Complete**: 10 Adventure Milestones, layered SVG Explorer Avatar customization, Forms 1–3 Companion Evolution & accessories, 41-item Expedition Shop across 9 categories with atomic `commitShopPurchaseAtomic`, 17 daily/weekly/adventure quests (`QuestsPage`), Adventure Collection Book, and consolidated reward presentation.
- **Phase 10 (`v0.10.0`) — Complete**: IndexedDB v5 (`performanceEvents` + `adaptivePreferences`), JSON backup `schemaVersion: 3`, 85-concept Registry & 25 Misconceptions, bounded Mastery/Difficulty/Recommendation/Spaced-Revision engines, `LearningPathPage`, playable multi-format `RevisionCampPage` (`RevisionQuestionRenderer`), and `SettingsPage` adaptive preferences.

- **Phase 11 (`v0.11.0`) — Complete**: All 5 supportive cognitive & literacy worlds activated (`sound-island`, `word-forest`, `memory-valley`, `story-kingdom`, `focus-city` — 25 stages, 40 mini-games, 5 Stage-05 capstone assessments, 47 supportive concepts = 132 total concepts), cross-world Revision Camp, domain-isolated recommendations, quests, world champion achievements, and Word Forest dataset validation.
- **Phase 12 (`v0.12.0`) — Complete**: Read-only **Expanded Educator Dashboard** (`src/algorithms/educatorAnalytics.ts`, `src/pages/EducatorDashboardPage.tsx`, `src/components/educator/EducatorCharts.tsx`, `src/components/educator/PrintableStudentReport.tsx`) covering all 6 worlds & 132 concepts across 8 sections with strict per-profile read-only isolation and formula-safe RFC-4180 CSV & single-profile v3 JSON exports.
- **Phase 13 (`v0.13.0`) — Complete**: **Comprehensive Visual Redesign & Graphical Polish** establishing cohesive **Adventure Mode** (`sq-topo-backdrop`, `Card variant="adventure"`) vs. calm **Learning Mode** (`sq-learning-workspace`, `Card variant="learning"`), centralized CSS world accent tokens (`--world-math`, `--world-sound`, `--world-word`, `--world-memory`, `--world-story`, `--world-focus`) harmonized across `Soft Light`, `Warm Paper`, and `Calm Dark` themes, custom brand emblem & favicon (`SummitLogo`), bundled local JPEG world biome artwork (`WorldArtwork`), interactive SVG expedition trail maps for all 6 worlds (`WorldProgressionMap` + `worldMapHelpers.ts`), enhanced layered SVG avatars/companions/crests/certificates/badges, responsive Shop card try-on & footer layout, and clean dual-mode styling across all math & supportive learning workspaces.

- **Phase 14 (`v0.14.0`) — Complete**: Hash routing (`src/utils/routing.ts`), Vite manual chunk optimization (`< 500 kB`), WebP world artwork, offline precaching Workbox PWA (`dist/sw.js`, `dist/manifest.webmanifest`), and `phase14.test.ts`.
- **Phase 15A (`v0.15.1`) — Complete**: Map-only `WorldsPage` (`LearningUniverseMap` desktop & mobile SVGs), focal node-centered zoom transitions (`480ms` via `mapTransition.ts` & `useMapZoomTransition.ts`), direct unlocked stage checkpoint entry into `level-detail` (`WorldProgressionMap`), locked-stage prerequisite guards, coherent return navigation with `#main-content` focus transfer, and `reducedMotion` / `prefers-reduced-motion` bypasses.
- **Phase 15B (`v0.15.2`) — Complete**: Prominent progress visualization on `LearningPathPage` reusing `LearningUniverseMap` (`variant="progress"`), stage-weighted overall journey summary (`computeLearningJourneySummary` / `computeWorldProgressMetrics` deriving dynamic totals across all 6 worlds / 37 stages), clockwise 12-o'clock circular SVG completion rings (`computeCircularRingDashGeometry`) in each world's `accentColor` with non-color state badges (`○`, `◐`, `✓`), unclipped desktop/mobile 3-line plaques, and preserved Phase 15A focal zoom & accessibility guarantees.
- **Phase 14.1 (`v0.15.3`) — Complete**: Cognitive accessibility & progressive disclosure (`Calm Adventure` default vs. optional `Full Adventure` via `PresentationStyle` and `ExpandableSection`), simplified `HomePage`/`TopNav`/`MyAdventurePage`, calm `LevelDetailPage` + cross-world/proof/boss activity workspaces keeping one task in focus, simplified secondary pages (`ShopPage`, `QuestsPage`, `AchievementsPage`, `CollectionBookPanel`, `ProfilePage`, `LearningPathPage`, `RevisionCampPage`, `SettingsPage`), consolidated `RewardFeedbackModal`, preserved adult-oriented `EducatorDashboardPage` and Phase 15A/15B interactive maps, and `phase14_1.test.ts` regression tests.

### Remaining Roadmap
- **Phase 15C**: Pending future progression & companion visual polish.
