# SummitQuest — Development Rules

These rules are permanent across all development phases of SummitQuest.

## 1. Zero-Cost & Static Runtime Mandate
1. **Zero Financial Cost**: Development, deployment, and operation must remain at zero financial cost using only free open-source libraries and free static website hosting.
2. **No Runtime AI, Keys, or Backend**: Never introduce runtime AI/LLM integrations, `@google/genai` calls, API keys, paid services, cloud databases, or required backend servers.
3. **Deterministic Logic Only**: All educational logic, geometry calculations, adaptive difficulty adjustments, XP curves, coin payouts, and spaced-revision intervals must use pure deterministic TypeScript functions.
4. **Privacy-by-Design**: Never collect medical diagnoses or unnecessary personal data. Use nicknames and optional visual/pacing comfort preferences only.

## 2. Persistence, Data Safety & Backward Compatibility
1. **IndexedDB Persistence**: All mutable student state must persist through `src/storage/db.ts`, `src/storage/studentRepository.ts`, `src/storage/completionRepository.ts`, `src/storage/shopRepository.ts`, and `src/storage/adaptiveRepository.ts` (`summitquest-local-db`, schema v5) with graceful in-memory fallback if browser storage is restricted.
2. **Preserve Student Progress & Settings**: Never wipe, overwrite, or invalidate existing student XP, coins, stars, node mastery, skill mastery, concept mastery, performance events, achievements, companion unlocks/evolution, quests, history, completion records, purchases, or accessibility settings during feature updates.
3. **Backward-Compatible IndexedDB Migrations**: Every `DB_VERSION` increment in `src/storage/db.ts` must handle `oldVersion` incrementally inside `onupgradeneeded`, migrating or backfilling existing records without clearing or deleting prior stores.
4. **Safe Backup Restoration**: Backup imports must validate schema structure, catch malformed/corrupted files cleanly, support prior schema versions (`v1`, `v2`, and `v3`), preserve `processedCompletions` and `performanceEvents`, and present explicit conflict resolution (`import-as-copy` vs `replace-existing`) before modifying existing profiles.

## 3. Centralized Gamification Integrity & Dev Isolation
1. **Centralized Reward Registry**: All XP, coin, and level-threshold values must live in `src/constants/rewards.ts` and `src/constants/progressionConfig.ts`—never hardcode reward payouts in pages or mini-games.
2. **Event Deduplication & Anti-Farming**: All educational activities must submit a typed `ActivityCompletionEvent` through `commitActivityCompletionAtomic` (`processActivityCompletion`). Duplicate `completionEventId` values must be ignored, primary activity rewards must not duplicate, `concept-correct-count` achievement rules (`Triangle Explorer`, `Angle Master`) must deduplicate per `activityId`, targeted revision rewards must respect daily per-concept caps, and boss battles must not stack `level-completion` payouts.
3. **Zero Negative Penalties**: Never deduct XP, coins, stars, or achievements for incorrect answers, retries, hint usage, movement breaks, or accessibility accommodations.
4. **Prerequisite Separation**: Player XP, level, coins, and cosmetic shop unlocks must never bypass educational prerequisite locking in `src/algorithms/curriculum.ts`.
5. **Dev-Only Testing Isolation**: Any developer testing harness (`src/components/dev/`) must be strictly gated behind `import.meta.env.DEV && !import.meta.env.PROD && import.meta.env.MODE === 'development'` and operate exclusively on an isolated in-memory fictional profile—never reading from or mutating real student IndexedDB stores. The `build` script must force `NODE_ENV=production` cross-platform (`cross-env`) and `clean` must use Node `fs.rmSync` so production builds work identically on Windows, Linux, and macOS.

## 4. Incremental Engineering & Feature Preservation
1. **Implement Only the Requested Phase**: Deliver strictly the scope of the active phase; do not jump ahead into unrequested future-phase features.
2. **Preserve Existing Functionality**: When adding new features, keep all previously working navigation, IndexedDB persistence, accessibility toggles, and views intact.
3. **Never Regenerate Unnecessarily**: Make targeted, surgical modifications to existing modules rather than rewriting or regenerating the entire application.
4. **Maintain Visual Identity & Modular Architecture**:
   - `src/types/`: Shared TypeScript interfaces and union types only.
   - `src/constants/`: Immutable curriculum roadmaps, `conceptRegistry.ts` (`UNIVERSE_CONCEPT_REGISTRY`: 132 concepts across 6 worlds + 34 misconceptions), `adaptiveConfig.ts`, `adventureMilestones.ts`, `avatarCustomization.ts`, `quests.ts`, `companions.ts`, `shopItems.ts` (41 items), `rewards.ts`, `progressionConfig.ts`, and `achievements.ts`.
   - `src/algorithms/`: Pure deterministic functions with zero DOM or React dependencies (including all Stage 01–11 math/proof engines & generators, supportive world engines, `worldMapHelpers.ts` trail coordinates & stage-weighted progress/SVG ring math, `educatorAnalytics.ts`, `conceptMasteryEngine.ts`, `misconceptionEngine.ts`, `adaptiveDifficulty.ts`, `adaptiveQuestionSelector.ts`, `recommendationEngine.ts`, `milestoneEngine.ts`, `customizationEngine.ts`, `companionEngine.ts`, `shopEngine.ts`, and `questEngine.ts`).
   - `src/utils/`: Browser utility wrappers (e.g., native Web Speech TTS, deterministic SVG focal zoom helpers in `mapTransition.ts`, hash routing in `routing.ts`).
   - `src/storage/`: IndexedDB connection (`db.ts`), migrations, atomic completion & shop/quest transactions (`completionRepository.ts`, `shopRepository.ts`), adaptive & performance event persistence (`adaptiveRepository.ts`), repository CRUD (`studentRepository.ts`), and JSON import/export utilities (`exportImport.ts`).
   - `src/hooks/`: State synchronization, movement-break timer, map zoom transitions (`useMapZoomTransition.ts`), PWA registration (`usePWA.ts`), and DOM accessibility side-effect hooks.
   - `src/components/ui/`: Reusable, domain-agnostic design system primitives (including `Card` variants `default`/`adventure`/`learning`/`subtle`, `SummitLogo`, `SectionHeader`, modular SVG `ExplorerAvatar`, `CompanionAvatar`, and consolidated `RewardFeedbackModal`).
   - `src/components/adventure/`: Original SVG illustrations, bundled static JPEG biome visuals (`WorldArtwork`), and interactive world/mountain expedition maps (`HeadquartersBannerSvg`, `LearningUniverseMap` supporting `'navigation'` & `'progress'` circular-ring variants, `MathMountainMap`, `WorldProgressionMap`, `MilestoneBadgeSvg`, `ShopItemPreviewSvg`, `CollectionBookPanel`).
   - `src/components/educator/`: Read-only Parent & Educator reporting modules (`EducatorCharts`, `PrintableStudentReport`) enforcing formula-safe CSV export, non-clinical recommendations, and explicit non-authentication local profile isolation.
   - `src/components/activities/`: Modular reusable stage registry & lazy activity routers (`stageRegistry.ts`, `StageActivityRouter.tsx`, `stages/Stage01Router.tsx`–`Stage12Router.tsx`), dynamic SVG diagrammers (`SvgGeometryDiagram`, `SvgTriangleDiagram`, `SvgTrianglePropertyDiagram`, `SvgSpecialLinesDiagram`, `SvgTriangleCentersDiagram`, `SvgCongruenceDiagram`, `SvgSimilarityDiagram`, `SvgPythagoreanDiagram`, `SvgQuadrilateralDiagram`, `SvgProofDiagram`), interactive construction & proof workbenches (`TriangleConstructionWorkbench`, `SpecialLinesConstructionWorkspace`, `CenterConstructionWorkspace`, `QuadrilateralConstructionWorkbench`, `ProofBuilderWorkspace`), `RevisionQuestionRenderer` (shared cross-stage revision question presenter), optional Stage 01–11 `BossBattleRunner`, Stage 12 `FinalSummitBossRunner` + `SummitCompletionCertificate`, hint/feedback panels, virtual protractor, and mini-game boards (constructions require explicit student submission and never auto-complete on pointer drag; Stage 01–11 optional bosses pass `{ completesLevel: false }` so Challenges stay gatekeepers; `'mathematical-proof'` `activityType` and `ach-proof-detective` apply strictly to formal deductive proof activities).
   - `src/components/layout/`: Navigation shell, responsive container, and footer.
   - `src/components/dev/`: Development-only isolated testing harnesses (`import.meta.env.DEV` gated).
   - `src/pages/`: Route-level view compositions (including `EducatorDashboardPage`, `LearningPathPage`, `RevisionCampPage`, `QuestsPage`, `ShopPage`, `AchievementsPage`, `ProfilePage`, `SettingsPage`, `HomePage`).
   - `src/tests/`: Automated unit tests executed via `npm test`.

## 5. Accessibility & UX Standards (ADHD & Dyslexia)
1. **Touch Targets**: Interactive buttons and switches must maintain at least `40px` height (`44px` minimum on mobile navigation and primary controls).
2. **Contrast & Color**: Never signal status by hue alone—always pair status colors with explicit text labels or icons.
3. **Typography & Spacing Independence**: All individual accessibility controls (font size, letter/word/line spacing, dyslexia font, theme, motion, focus mode, TTS, session length, break reminders) must remain customizable regardless of selected learning preference preset.
4. **Typography Alignment**: Use `tabular-nums` (`font-mono-tabular`) for all XP, coins, stars, progress ratios, slider values, and table metrics.
5. **Motion Restraint**: Animate only compositor properties (`transform`, `opacity`) — keeping UI micro-transitions within `<= 220ms` and focal map-entry zooms within `400–650ms` (`480ms`) — and always respect/bypass animations under both `prefers-reduced-motion` and the in-app `reducedMotion` setting.
6. **No Browser Dialogs**: Never use `window.alert`, `window.confirm`, or `window.open`. Use inline accessible confirmations instead.

## 6. Verification & Documentation Workflow
1. **Test After Every Modification**: After every code change, verify both new and existing functionality (`npm test`, `npm run lint`, `npm run build`, and regression checks listed in `TESTING.md`).
2. **Update Documentation After Every Phase**: Keep `PROJECT_SPEC.md`, `DEVELOPMENT_RULES.md`, `PROGRESS.md`, `CHANGELOG.md`, and `TESTING.md` synchronized at the close of every phase.
