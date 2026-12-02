import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  findDownstreamDependentSteps,
  normalizeProofStatement,
  removeStepAndRevalidate,
  validateProofConstruction,
  validateProofQuestionAnswer,
  validateProofSequenceOrder,
} from '../algorithms/proofEngine';
import {
  generateCongruenceProofBuilderQuestions,
  generateIndependentProofQuestions,
  generateMissingProofStepQuestions,
  generateProofDetectiveQuestions,
  generateProofSequenceQuestions,
  generateSimilarityProofBuilderQuestions,
  generateStage11ChallengeQuestions,
  generateStatementReasonQuestions,
} from '../algorithms/proofQuestionGenerator';
import {
  STAGE_BOSS_ENCOUNTERS,
  SUMMIT_CHAPTERS,
  getBossRoundsForStage,
  getSummitChapterRounds,
  validateUnifiedBossRound,
} from '../constants/bossContent';
import {
  PROOF_DISCOVER_LESSONS,
  PROOF_EXPLORE_MISSIONS,
  PROOF_PUZZLES,
} from '../constants/proofContent';
import {
  computeNextRevisionSchedule,
  createInitialAdaptiveState,
  updateAdaptiveDifficulty,
} from '../algorithms/adaptiveDifficulty';
import {
  canExecuteLevelStage,
  getNextRecommendedNode,
  getOverallCurriculumStats,
  getWorldCompletionStats,
  isNodeUnlocked,
  resolveContinueLearningDestination,
} from '../algorithms/curriculum';
import {
  classifyAngle,
  computeComplement,
  computeRemainingAroundPoint,
  computeSupplement,
  computeTransversalAngles,
  computeVerticallyOpposite,
  degreesToSvgPoint,
  normalizeAngleDegrees,
  parseNumericInput,
  validateGeometryQuestionAnswer,
  validateNumericAnswer,
  validateProtractorAngle,
} from '../algorithms/geometryMath';
import {
  generateAngleSorterQuestions,
  generateFoundationsChallengeQuestions,
  generateMissingAngleQuestions,
  generateParallelDetectiveQuestions,
  generateProtractorQuestions,
} from '../algorithms/geometryQuestionGenerator';
import {
  calculateDeterministicReward,
  calculateLevelProgress,
  xpRequiredForLevel,
} from '../algorithms/progression';
import { EngineStateBundle, processActivityCompletion } from '../algorithms/rewardEngine';
import { buildSettingsForPreset } from '../constants/designTokens';
import {
  DISCOVER_LESSONS,
  EXPLORE_MISSIONS,
  GEOMETRY_MATCH_PAIRS,
} from '../constants/geometryFoundationsContent';
import { getStagesForLevel } from '../constants/levelStages';
import { getTitleForLevel } from '../constants/progressionConfig';
import { createInitialQuestsForProfile, createInitialSkillMasteryForProfile } from '../constants/quests';
import { REWARD_CONFIG } from '../constants/rewards';
import { WORLDS } from '../constants/worlds';
import { normalizeProfileRecord } from '../storage/db';
import { inspectBackupPayload, serializeSingleProfileBackup } from '../storage/exportImport';
import {
  applyConstrainedVertexMove,
  classifyTriangleFromValues,
  computeTriangleMeasurements,
  isValidTriangleCombination,
  reflectTriangle,
  rotateTriangleAroundCentroid,
  scaleTriangleAroundCentroid,
  translateTriangle,
  validateTriangleConstruction,
  validateTriangleQuestionAnswer,
} from '../algorithms/triangleMath';
import {
  generateDoubleClassificationQuestions,
  generateShapeShifterQuestions,
  generateTriangleChallengeQuestions,
  generateTriangleDetectiveQuestions,
  generateTriangleSorterQuestions,
} from '../algorithms/triangleQuestionGenerator';
import {
  buildEquilateralVertices,
  buildIsoscelesVertices,
  buildRightTriangleVertices,
  TRIANGLE_DISCOVER_LESSONS,
  TRIANGLE_EXPLORE_MISSIONS,
} from '../constants/triangleClassificationContent';
import {
  computeBrokenSegmentGeometry,
  computeExtensionRayGeometry,
  computeSideAngleRanking,
  computeSideAngleRankingFromAngles,
  computeValidThirdSideInterval,
  constructTriangleVerticesFromAngles,
  constructTriangleVerticesFromSides,
  evaluateTriangleInequality,
  parseIntervalString,
  solveExteriorAngle,
  solveIsoscelesAngles,
  solveLinearAngleEquation,
  solveMissingInteriorAngle,
  validateTrianglePropertyAnswer,
  validateTrianglePropertyStepAnswer,
} from '../algorithms/trianglePropertiesMath';
import {
  generateExteriorAngleDetectiveQuestions,
  generateGeometryPuzzleLabQuestions,
  generateIsoscelesMysteryQuestions,
  generateSideAngleDetectiveQuestions,
  generateTriangleAngleHunterQuestions,
  generateTriangleBuilderQuestions,
  generateTrianglePropertiesChallengeQuestions,
} from '../algorithms/trianglePropertiesQuestionGenerator';
import {
  PROPERTIES_DEFAULT_TRIANGLE,
  TRIANGLE_PROPERTIES_DISCOVER_LESSONS,
  TRIANGLE_PROPERTIES_EXPLORE_MISSIONS,
} from '../constants/trianglePropertiesContent';
import {
  createDefaultAchievements,
  createDefaultNodeProgress,
  createDefaultProfile,
  createDefaultRevisionQueue,
} from '../storage/studentRepository';
import {
  areLinesEquivalent,
  areVectorsPerpendicular,
  classifySegmentInTriangle,
  computeAngleBetweenVectorsDeg,
  computeAngleBisectorTheoremSplit,
  computeInternalAngleBisector,
  computeMidpoint,
  computePerpendicularFoot,
  computeTriangleAltitude,
  computeTriangleAreaFromBaseHeight,
  computeTriangleAreaFromCoordinates,
  computeTriangleMedian,
  computeTrianglePerpendicularBisector,
  getSideVertices,
  intersectLines,
  intersectSegments,
  pointToLineDistance,
  projectPointOntoLine,
  validateAltitudeConstruction,
  validateAngleBisectorConstruction,
  validateMedianConstruction,
  validateMultiConstructionTask,
  validatePerpendicularBisectorConstruction,
  validateSpecialLineQuestionAnswer,
  vecDistance,
  vecNormalize,
} from '../algorithms/specialLinesMath';
import {
  generateAltitudeArchitectQuestions,
  generateAngleSplitterQuestions,
  generateConstructionMasterQuestions,
  generateGeometryInvestigatorQuestions,
  generateMedianBuilderQuestions,
  generatePerpBisectorBuilderQuestions,
  generatePropertyDetectiveStage4Questions,
  generatePropertyDetectiveStage5Questions,
  generateStage4ChallengeQuestions,
  generateStage5ChallengeQuestions,
} from '../algorithms/specialLinesQuestionGenerator';
import {
  SPECIAL_LINES_PRESETS,
  STAGE4_DISCOVER_LESSONS,
  STAGE4_EXPLORE_MISSIONS,
  STAGE5_DISCOVER_LESSONS,
  STAGE5_EXPLORE_MISSIONS,
} from '../constants/specialLinesContent';
import {
  isStageRendererRegistered,
  REGISTERED_STAGE_LEVEL_IDS,
  STAGE_RENDERER_META,
} from '../components/activities/stageRegistry';
import {
  CENTERS_TOLERANCES,
  classifyPointInTriangle,
  computeCentroid,
  computeCircumcenter,
  computeEulerLine,
  computeIncenter,
  computeOrthocenter,
  computeTriangleCentersSummary,
  isTriangleNonDegenerate,
  validateCenterPointPlacement,
  validateCircumcircleConstruction,
  validateIncircleConstruction,
  validateCenterQuestionAnswer,
} from '../algorithms/triangleCentersMath';
import {
  generateBalancePointQuestions,
  generateCenterConstructionMasterQuestions,
  generateCenterDetectiveQuestions,
  generateCentroidHunterQuestions,
  generateCircumcircleBuilderQuestions,
  generateIncircleBuilderQuestions,
  generateOrthocenterExplorerQuestions,
  generateStage6ChallengeQuestions,
} from '../algorithms/triangleCentersQuestionGenerator';
import {
  CENTERS_DISCOVER_LESSONS,
  CENTERS_EXPLORE_MISSIONS,
  CENTERS_PRESETS,
} from '../constants/triangleCentersContent';
import {
  applyRigidTransform,
  areTrianglesCongruent,
  evaluateCongruenceCriterionFromEvidence,
  findValidVertexCorrespondences,
  formatTargetLabelTriple,
  getTriangleSideAngleMetrics,
  reconstructTriangleAAS,
  reconstructTriangleASA,
  reconstructTriangleRHS,
  reconstructTriangleSAS,
  reconstructTriangleSSA,
  reconstructTriangleSSS,
  validateCongruenceQuestionAnswer,
  validateSuperpositionOverlap,
} from '../algorithms/congruenceMath';
import {
  generateCongruenceDetectiveQuestions,
  generateCongruencePuzzleQuestions,
  generateCorrespondenceQuestQuestions,
  generateFalseEvidenceQuestions,
  generateReasoningMasterQuestions,
  generateStage7ChallengeQuestions,
  generateSuperpositionQuestions,
  generateTriangleReplicaQuestions,
  generateTriangleTwinQuestions,
} from '../algorithms/congruenceQuestionGenerator';
import {
  CONGRUENCE_DISCOVER_LESSONS,
  CONGRUENCE_EXPLORE_MISSIONS,
  CONGRUENCE_PRESETS,
} from '../constants/congruenceContent';
import {
  areTrianglesSimilar,
  checkAASimilarity,
  checkSASSimilarity,
  checkSSSimilarity,
  computeParallelSplitGeometry,
  computeScaledPerimeterAndArea,
  evaluateSimilarityCriterionFromEvidence,
  findSimilarVertexCorrespondences,
  parseRatioOrNumericInput,
  scaleTriangleByFactor,
  solveIndirectShadowHeight,
  stretchTriangleNonUniform,
  validateSimilarityQuestionAnswer,
} from '../algorithms/similarityMath';
import {
  generateAreaScalingQuestions,
  generateMissingSideHunterQuestions,
  generateParallelPathQuestions,
  generateRatioDetectiveQuestions,
  generateScaleMasterQuestions,
  generateShadowExplorerQuestions,
  generateSimilarityInspectorQuestions,
  generateSimilarityMatcherQuestions,
  generateSimilarityReasoningQuestions,
  generateStage8ChallengeQuestions,
} from '../algorithms/similarityQuestionGenerator';
import {
  SIMILARITY_DISCOVER_LESSONS,
  SIMILARITY_EXPLORE_MISSIONS,
  SIMILARITY_PRESETS,
} from '../constants/similarityContent';
import {
  calculateHypotenuse,
  calculateMissingLeg,
  classifyTriangleBySquaredSides,
  computeCoordinateDistance,
  computeRectangleDiagonal,
  computeSquareDiagonal,
  isPythagoreanTriple,
  parseRadicalOrNumericInput,
  simplifySquareRoot,
  validatePythagoreanQuestionAnswer,
} from '../algorithms/pythagoreanMath';
import {
  generateDistanceExplorerQuestions,
  generateHypotenuseHunterQuestions,
  generateMissingLegQuestions,
  generatePythagoreanReasoningQuestions,
  generateRealWorldRescueQuestions,
  generateRightTriangleDetectiveQuestions,
  generateSquarePuzzleQuestions,
  generateStage9ChallengeQuestions,
  generateTripleMatchQuestions,
} from '../algorithms/pythagoreanQuestionGenerator';
import {
  PYTHAGOREAN_DISCOVER_LESSONS,
  PYTHAGOREAN_EXPLORE_MISSIONS,
} from '../constants/pythagoreanContent';
import {
  analyzeQuadrilateral,
  computeKiteArea,
  computeParallelogramArea,
  computeRectangleAreaPerimeter,
  computeRhombusFromDiagonals,
  computeTrapezoidArea,
  reflectQuadrilateralX,
  rotateQuadrilateral,
  scaleQuadrilateral,
  solveFourthQuadAngle,
  translateQuadrilateral,
  validateQuadrilateralConstruction,
  validateQuadrilateralQuestionAnswer,
} from '../algorithms/quadrilateralMath';
import {
  generateAreaExpeditionQuestions,
  generateDiagonalDetectiveQuestions,
  generateFamilyTreeQuestions,
  generatePerimeterQuestQuestions,
  generateQuadAngleHunterQuestions,
  generateQuadReasoningQuestions,
  generateQuadrilateralSorterQuestions,
  generateShapeArchitectQuestions,
  generateStage10ChallengeQuestions,
} from '../algorithms/quadrilateralQuestionGenerator';
import {
  QUAD_PRESETS,
  QUADRILATERAL_DISCOVER_LESSONS,
  QUADRILATERAL_EXPLORE_MISSIONS,
} from '../constants/quadrilateralContent';
import {
  ActivityCompletionEvent,
  ActivitySessionRecord,
  ConceptPerformanceRecord,
  TriangleVertices,
} from '../types';

function makeTestBundle(profileId: string, displayName = 'Test Explorer'): EngineStateBundle {
  const nodeProgress: EngineStateBundle['workspace']['nodeProgress'] = {};
  for (const row of createDefaultNodeProgress(profileId)) {
    nodeProgress[row.nodeId] = row;
  }
  const achievements: EngineStateBundle['workspace']['achievements'] = {};
  for (const row of createDefaultAchievements(profileId)) {
    achievements[row.achievementId] = row;
  }
  return {
    workspace: {
      profile: createDefaultProfile({ id: profileId, displayName }),
      nodeProgress,
      achievements,
      revisionQueue: createDefaultRevisionQueue(profileId),
      skillMastery: createInitialSkillMasteryForProfile(profileId),
      quests: createInitialQuestsForProfile(profileId),
      learningHistory: [],
    },
    processedCompletions: [],
  };
}

describe('Deterministic Progression & Adaptive Difficulty', () => {
  it('computes level thresholds and progress deterministically', () => {
    assert.equal(xpRequiredForLevel(1), 0);
    assert.equal(xpRequiredForLevel(2), 250);
    assert.equal(xpRequiredForLevel(3), 625);

    const lvl1 = calculateLevelProgress(180);
    assert.equal(lvl1.level, 1);
    assert.equal(lvl1.currentLevelXp, 180);
    assert.equal(lvl1.xpForNextLevel, 250);

    const lvl2 = calculateLevelProgress(260);
    assert.equal(lvl2.level, 2);
    assert.equal(lvl2.currentLevelXp, 10);
    assert.equal(getTitleForLevel(1), 'Trail Apprentice');
    assert.equal(getTitleForLevel(5), 'Rising Explorer');
  });

  it('scales rewards deterministically by accuracy bands', () => {
    assert.deepEqual(calculateDeterministicReward(100, 40, 0.95), {
      xpEarned: 125,
      coinsEarned: 50,
    });
    assert.deepEqual(calculateDeterministicReward(100, 40, 0.8), {
      xpEarned: 100,
      coinsEarned: 40,
    });
    assert.deepEqual(calculateDeterministicReward(100, 40, 0.5), {
      xpEarned: 75,
      coinsEarned: 30,
    });
  });

  it('steps adaptive difficulty up after 3 correct and down after 2 misses', () => {
    let state = createInitialAdaptiveState('math-mountain');
    state = updateAdaptiveDifficulty(state, true);
    state = updateAdaptiveDifficulty(state, true);
    assert.equal(state.tier, 1);
    state = updateAdaptiveDifficulty(state, true);
    assert.equal(state.tier, 2);

    state = updateAdaptiveDifficulty(state, false);
    state = updateAdaptiveDifficulty(state, false);
    assert.equal(state.tier, 1);
    assert.equal(state.recommendedScaffold, 'visual-guided');
  });

  it('computes SM-2 revision intervals deterministically', () => {
    const next = computeNextRevisionSchedule(
      {
        id: 'rev-1',
        worldId: 'math-mountain',
        nodeId: 'mm-01-angles',
        topicTitle: 'Angles',
        intervalDays: 1,
        easeFactor: 2.5,
        dueDate: '2026-11-28T00:00:00.000Z',
        lastMasteryScore: 0,
      },
      90,
      '2026-11-28T00:00:00.000Z'
    );
    assert.equal(next.intervalDays, 3);
    assert.equal(next.lastMasteryScore, 90);
  });
});

describe('Curriculum Unlock Graph', () => {
  it('unlocks Stage 1 and locks Stage 2 until Stage 1 completes', () => {
    const math = WORLDS[0];
    const progressRows = createDefaultNodeProgress('p1');
    const progressMap = Object.fromEntries(progressRows.map((r) => [r.nodeId, r]));

    assert.equal(isNodeUnlocked(math.nodes[0], progressMap), true);
    assert.equal(isNodeUnlocked(math.nodes[1], progressMap), false);
    assert.equal(getNextRecommendedNode('math-mountain', progressMap)?.id, 'mm-01-angles');

    progressMap['mm-01-angles'] = {
      ...progressMap['mm-01-angles'],
      status: 'completed',
      masteryScore: 95,
      attempts: 1,
    };

    assert.equal(isNodeUnlocked(math.nodes[1], progressMap), true);
    assert.equal(
      getNextRecommendedNode('math-mountain', progressMap)?.id,
      'mm-02-triangle-classification'
    );
    const stats = getWorldCompletionStats('math-mountain', progressMap);
    assert.equal(stats.completed, 1);
    assert.equal(stats.averageMastery, 95);
  });
});

describe('Accessibility Presets & Backward-Compatible Normalization', () => {
  it('builds distinct settings for standard, ADHD, dyslexia, and combined presets', () => {
    const adhd = buildSettingsForPreset('adhd-friendly');
    assert.equal(adhd.calmFocusMode, true);
    assert.equal(adhd.reducedMotion, true);
    assert.equal(adhd.movementBreakEnabled, true);

    const dyslexia = buildSettingsForPreset('dyslexia-friendly');
    assert.equal(dyslexia.dyslexiaFont, true);
    assert.equal(dyslexia.theme, 'warm-paper');
    assert.ok(dyslexia.letterSpacingEm >= 0.025);

    const combined = buildSettingsForPreset('combined');
    assert.equal(combined.dyslexiaFont, true);
    assert.equal(combined.calmFocusMode, true);
    assert.equal(combined.movementBreakEnabled, true);
  });

  it('normalizes legacy v1 profiles without losing existing progress or settings', () => {
    const migrated = normalizeProfileRecord({
      id: 'default-student',
      displayName: 'Alex Rivera',
      xp: 420,
      coins: 310,
      settings: {
        theme: 'dark',
        dyslexiaFont: true,
        largeText: true,
        reducedMotion: true,
        calmFocusMode: false,
        soundEffectsEnabled: true,
        sessionGoalMinutes: 20,
      } as never,
    });

    assert.equal(migrated.xp, 420);
    assert.equal(migrated.coins, 310);
    assert.equal(migrated.stars, 0);
    assert.equal(migrated.settings.theme, 'dark');
    assert.equal(migrated.settings.dyslexiaFont, true);
    assert.equal(migrated.settings.fontSizePx, 17.5);
    assert.equal(migrated.onboardingCompleted, true);
  });
});

describe('Backup Validation & Conflict Detection', () => {
  it('rejects malformed or unsupported backup payloads safely', () => {
    const badJson = inspectBackupPayload('{ not valid json', []);
    assert.equal(badJson.ok, false);

    const badSchema = inspectBackupPayload(JSON.stringify({ schemaVersion: 99 }), []);
    assert.equal(badSchema.ok, false);
  });

  it('validates v2 backup, preserves processedCompletions, and flags conflicts cleanly', () => {
    const bundle = makeTestBundle('p-existing', 'Maya');
    const res = processActivityCompletion(bundle, {
      completionEventId: 'evt-backup-1',
      profileId: 'p-existing',
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      activityId: 'mm-01-lesson-a',
      conceptId: 'missing-angles',
      activityType: 'lesson',
      difficulty: 1,
      correctAnswers: 8,
      incorrectAnswers: 2,
      attempts: 1,
      status: 'completed',
      completedAt: '2026-11-28T10:00:00.000Z',
    });

    const json = serializeSingleProfileBackup(
      res.nextState.workspace,
      res.nextState.processedCompletions
    );

    const noConflict = inspectBackupPayload(json, []);
    assert.equal(noConflict.ok, true);
    if (noConflict.ok) {
      assert.equal(noConflict.conflicts.length, 0);
      assert.equal(noConflict.bundles[0].profile.displayName, 'Maya');
      assert.equal(noConflict.bundles[0].processedCompletions?.length, 1);
      assert.equal(noConflict.bundles[0].processedCompletions?.[0].completionEventId, 'evt-backup-1');
    }

    const withConflict = inspectBackupPayload(json, [res.nextState.workspace.profile]);
    assert.equal(withConflict.ok, true);
    if (withConflict.ok) {
      assert.equal(withConflict.conflicts.length, 1);
      assert.equal(withConflict.conflicts[0].reason, 'id-match');
    }
  });
});

describe('Phase 3 Reward Engine, Progression & Integrity Guards', () => {
  it('awards exact configured rewards for each activity type and blocks invalid combinations', () => {
    assert.equal(REWARD_CONFIG['lesson-completion'].xp, 50);
    assert.equal(REWARD_CONFIG['lesson-completion'].coins, 10);
    assert.equal(REWARD_CONFIG['geometry-problem'].xp, 25);
    assert.equal(REWARD_CONFIG['geometry-problem'].coins, 5);
    assert.equal(REWARD_CONFIG['geometric-construction'].xp, 75);
    assert.equal(REWARD_CONFIG['geometric-construction'].coins, 15);
    assert.equal(REWARD_CONFIG['mathematical-proof'].xp, 100);
    assert.equal(REWARD_CONFIG['mathematical-proof'].coins, 20);
    assert.equal(REWARD_CONFIG['targeted-revision'].xp, 30);
    assert.equal(REWARD_CONFIG['targeted-revision'].coins, 5);
    assert.equal(REWARD_CONFIG['performance-improvement'].xp, 50);
    assert.equal(REWARD_CONFIG['performance-improvement'].coins, 10);
    assert.equal(REWARD_CONFIG['daily-quest'].xp, 100);
    assert.equal(REWARD_CONFIG['daily-quest'].coins, 25);
    assert.equal(REWARD_CONFIG['boss-battle'].xp, 500);
    assert.equal(REWARD_CONFIG['boss-battle'].coins, 150);
    assert.equal(REWARD_CONFIG['level-completion'].xp, 250);
    assert.equal(REWARD_CONFIG['level-completion'].coins, 75);

    let bundle = makeTestBundle('p-rewards');

    // Activity 1: lesson (+50/+10) + level-completion (+250/+75) + daily-quest (+100/+25) + First Steps achievement (+50/+15)
    const r1 = processActivityCompletion(
      bundle,
      {
        completionEventId: 'e1',
        profileId: 'p-rewards',
        worldId: 'math-mountain',
        levelId: 'mm-01-angles',
        activityId: 'mm-01-angles',
        conceptId: 'missing-angles',
        activityType: 'lesson',
        difficulty: 1,
        correctAnswers: 9,
        incorrectAnswers: 1,
        attempts: 1,
        status: 'completed',
        completedAt: '2026-11-28T10:00:00.000Z',
      },
      { completesLevel: true }
    );
    assert.equal(r1.outcome.ok, true);
    assert.equal(r1.outcome.leveledUp, true);
    assert.equal(r1.outcome.newLevel, 2);
    assert.equal(r1.outcome.rewards.starsEarned, 3);
    assert.deepEqual(
      r1.outcome.rewards.grants.map((g) => g.source),
      ['lesson-completion', 'level-completion', 'daily-quest']
    );
    assert.equal(r1.outcome.rewards.xpEarned, 50 + 250 + 100 + 50); // includes +50 from First Steps
    assert.equal(r1.outcome.rewards.coinsEarned, 10 + 75 + 25 + 15);
    assert.ok(r1.outcome.unlockedNextLevelIds.includes('mm-02-triangle-classification'));
    bundle = r1.nextState;

    // Repeating level completion on same level must NOT re-grant level-completion or stars
    const r2 = processActivityCompletion(
      bundle,
      {
        completionEventId: 'e2',
        profileId: 'p-rewards',
        worldId: 'math-mountain',
        levelId: 'mm-01-angles',
        activityId: 'mm-01-construction',
        conceptId: 'missing-angles',
        activityType: 'geometric-construction',
        difficulty: 2,
        correctAnswers: 5,
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: '2026-11-28T10:05:00.000Z',
      },
      { completesLevel: true }
    );
    assert.deepEqual(
      r2.outcome.rewards.grants.map((g) => g.source),
      ['geometric-construction']
    );
    assert.equal(r2.outcome.rewards.starsEarned, 0);
  });

  it('prevents duplicate completionEventId and duplicate primary activity rewards', () => {
    let bundle = makeTestBundle('p-dup');
    const baseEvent: ActivityCompletionEvent = {
      completionEventId: 'dup-evt-1',
      profileId: 'p-dup',
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      activityId: 'mm-01-quiz-1',
      conceptId: 'missing-angles',
      activityType: 'geometry-problem',
      difficulty: 1,
      correctAnswers: 6,
      incorrectAnswers: 4,
      attempts: 1,
      status: 'completed',
      completedAt: '2026-11-28T10:00:00.000Z',
    };

    const first = processActivityCompletion(bundle, baseEvent);
    assert.equal(first.outcome.ok, true);
    assert.equal(first.outcome.rewards.xpEarned, 25 + 100 + 50); // geometry-problem + daily-quest + First Steps
    bundle = first.nextState;

    // Exact same completionEventId rejected
    const replay = processActivityCompletion(bundle, baseEvent);
    assert.equal(replay.outcome.ok, false);
    assert.equal(replay.outcome.duplicateEvent, true);
    assert.equal(replay.outcome.rewards.xpEarned, 0);

    // Different completionEventId for SAME activityId without score improvement -> no primary reward
    const sameActivity = processActivityCompletion(bundle, {
      ...baseEvent,
      completionEventId: 'dup-evt-2',
      completedAt: '2026-11-28T10:05:00.000Z',
    });
    assert.equal(sameActivity.outcome.ok, true);
    assert.equal(sameActivity.outcome.rewards.grants.length, 0);
    assert.equal(sameActivity.outcome.rewards.xpEarned, 0);
  });

  it('enforces prerequisite locking regardless of player XP or level', () => {
    const bundle = makeTestBundle('p-prereq');
    // Inflate XP & coins directly to simulate high player level/cosmetic wealth
    bundle.workspace.profile.xp = 15000;
    bundle.workspace.profile.coins = 5000;

    const lockedAttempt = processActivityCompletion(bundle, {
      completionEventId: 'locked-stage-2',
      profileId: 'p-prereq',
      worldId: 'math-mountain',
      levelId: 'mm-02-triangle-classification',
      activityId: 'mm-02-lesson',
      conceptId: 'triangle-classification',
      activityType: 'lesson',
      difficulty: 2,
      correctAnswers: 5,
      incorrectAnswers: 0,
      attempts: 1,
      status: 'completed',
      completedAt: '2026-11-28T10:00:00.000Z',
    });

    assert.equal(lockedAttempt.outcome.ok, false);
    assert.match(lockedAttempt.outcome.error ?? '', /locked until its prerequisites/i);
  });

  it('evaluates and auto-unlocks achievements deterministically without duplicates', () => {
    let bundle = makeTestBundle('p-ach');

    // Stage 1: complete with 15 missing angles across 2 problem sets + level completion
    const s1a = processActivityCompletion(
      bundle,
      {
        completionEventId: 'ach-1',
        profileId: 'p-ach',
        worldId: 'math-mountain',
        levelId: 'mm-01-angles',
        activityId: 'mm-01-angles',
        conceptId: 'missing-angles',
        activityType: 'geometry-problem',
        difficulty: 1,
        correctAnswers: 15,
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: '2026-11-28T10:00:00.000Z',
      },
      { completesLevel: true }
    );
    bundle = s1a.nextState;
    const unlockedIds1 = s1a.outcome.newlyUnlockedAchievements.map((a) => a.id);
    assert.ok(unlockedIds1.includes('ach-first-steps'));
    assert.ok(unlockedIds1.includes('ach-angle-master'));

    // Next event must not re-unlock First Steps or Angle Master
    const s2 = processActivityCompletion(
      bundle,
      {
        completionEventId: 'ach-2',
        profileId: 'p-ach',
        worldId: 'math-mountain',
        levelId: 'mm-02-triangle-classification',
        activityId: 'mm-02-triangle-classification',
        conceptId: 'triangle-classification',
        activityType: 'geometry-problem',
        difficulty: 2,
        correctAnswers: 20,
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: '2026-11-28T10:05:00.000Z',
      },
      { completesLevel: true }
    );
    bundle = s2.nextState;
    const unlockedIds2 = s2.outcome.newlyUnlockedAchievements.map((a) => a.id);
    assert.ok(unlockedIds2.includes('ach-triangle-explorer'));
    assert.equal(unlockedIds2.includes('ach-first-steps'), false);
    assert.equal(unlockedIds2.includes('ach-angle-master'), false);

    // Complete remaining stages through Stage 12 (Boss Battle) to verify Boss reward + Geometry Champion + Rising Explorer
    const mathNodes = WORLDS[0].nodes.slice(2);
    for (let i = 0; i < mathNodes.length; i++) {
      const node = mathNodes[i];
      const step = processActivityCompletion(
        bundle,
        {
          completionEventId: `ach-stage-${node.id}`,
          profileId: 'p-ach',
          worldId: 'math-mountain',
          levelId: node.id,
          activityId: node.id,
          conceptId: node.id.includes('medians') ? 'medians' : node.id,
          activityType: node.isBossBattle ? 'boss-battle' : 'lesson',
          difficulty: 3,
          correctAnswers: 9,
          incorrectAnswers: 1,
          attempts: 1,
          status: 'completed',
          completedAt: `2026-11-28T11:${String(i).padStart(2, '0')}:00.000Z`,
        },
        { completesLevel: true }
      );
      assert.equal(step.outcome.ok, true);
      if (node.isBossBattle) {
        // Boss battle must NOT stack level-completion
        assert.deepEqual(
          step.outcome.rewards.grants.map((g) => g.source),
          ['boss-battle']
        );
      }
      bundle = step.nextState;
    }

    assert.ok(bundle.workspace.achievements['ach-geometry-champion'].unlockedAt !== null);
    assert.ok(bundle.workspace.achievements['ach-rising-explorer'].unlockedAt !== null);
    assert.ok(bundle.workspace.achievements['ach-median-master'].unlockedAt !== null);
  });

  it('caps targeted revision rewards per concept/day and never deducts on incomplete attempts', () => {
    let bundle = makeTestBundle('p-rev');

    // First practice at 50% (attempted, incomplete -> no XP deduction, creates low mastery exposure)
    const initial = processActivityCompletion(bundle, {
      completionEventId: 'rev-init',
      profileId: 'p-rev',
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      activityId: 'mm-01-practice',
      conceptId: 'missing-angles',
      activityType: 'geometry-problem',
      difficulty: 1,
      correctAnswers: 5,
      incorrectAnswers: 5,
      attempts: 1,
      status: 'attempted',
      completedAt: '2026-11-28T09:00:00.000Z',
    });
    assert.equal(initial.outcome.ok, true);
    assert.equal(initial.outcome.rewards.xpEarned, 0);
    assert.equal(initial.nextState.workspace.profile.xp, 0);
    assert.equal(initial.nextState.workspace.profile.coins, 0);
    bundle = initial.nextState;

    // Targeted revision #1 raises mastery from 50% -> 90%: grants targeted-revision + performance-improvement + unlocks Persistence Champion
    const rev1 = processActivityCompletion(bundle, {
      completionEventId: 'rev-1',
      profileId: 'p-rev',
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      activityId: 'mm-01-rev-1',
      conceptId: 'missing-angles',
      activityType: 'targeted-revision',
      difficulty: 1,
      correctAnswers: 9,
      incorrectAnswers: 1,
      attempts: 1,
      status: 'completed',
      completedAt: '2026-11-28T10:00:00.000Z',
    });
    assert.ok(rev1.outcome.rewards.grants.some((g) => g.source === 'targeted-revision'));
    assert.ok(rev1.outcome.rewards.grants.some((g) => g.source === 'performance-improvement'));
    assert.ok(
      rev1.outcome.newlyUnlockedAchievements.some((a) => a.id === 'ach-persistence-champion')
    );
    bundle = rev1.nextState;

    // Targeted revision #2 same day allowed
    const rev2 = processActivityCompletion(bundle, {
      completionEventId: 'rev-2',
      profileId: 'p-rev',
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      activityId: 'mm-01-rev-2',
      conceptId: 'missing-angles',
      activityType: 'targeted-revision',
      difficulty: 1,
      correctAnswers: 8,
      incorrectAnswers: 2,
      attempts: 1,
      status: 'completed',
      completedAt: '2026-11-28T11:00:00.000Z',
    });
    assert.ok(rev2.outcome.rewards.grants.some((g) => g.source === 'targeted-revision'));
    bundle = rev2.nextState;

    // Targeted revision #3 same day capped
    const rev3 = processActivityCompletion(bundle, {
      completionEventId: 'rev-3',
      profileId: 'p-rev',
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      activityId: 'mm-01-rev-3',
      conceptId: 'missing-angles',
      activityType: 'targeted-revision',
      difficulty: 1,
      correctAnswers: 10,
      incorrectAnswers: 0,
      attempts: 1,
      status: 'completed',
      completedAt: '2026-11-28T12:00:00.000Z',
    });
    assert.equal(
      rev3.outcome.rewards.grants.some((g) => g.source === 'targeted-revision'),
      false
    );
    assert.ok(rev3.outcome.notes.some((n) => /limit/i.test(n)));
  });

  it('isolates profiles and rejects invalid completion event payloads', () => {
    const profileA = makeTestBundle('profile-a', 'Jordan');
    const profileB = makeTestBundle('profile-b', 'Sam');

    const resA = processActivityCompletion(profileA, {
      completionEventId: 'iso-1',
      profileId: 'profile-a',
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      activityId: 'mm-01-angles',
      conceptId: 'missing-angles',
      activityType: 'lesson',
      difficulty: 1,
      correctAnswers: 8,
      incorrectAnswers: 2,
      attempts: 1,
      status: 'completed',
      completedAt: '2026-11-28T10:00:00.000Z',
    });

    assert.ok(resA.nextState.workspace.profile.xp > 0);
    assert.equal(profileB.workspace.profile.xp, 0);
    assert.equal(profileB.processedCompletions.length, 0);

    // Mismatched profileId rejected
    const wrongProfile = processActivityCompletion(profileB, {
      completionEventId: 'iso-wrong',
      profileId: 'profile-a',
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      activityId: 'mm-01-angles',
      conceptId: 'missing-angles',
      activityType: 'lesson',
      difficulty: 1,
      correctAnswers: 5,
      incorrectAnswers: 0,
      attempts: 1,
      status: 'completed',
      completedAt: '2026-11-28T10:00:00.000Z',
    });
    assert.equal(wrongProfile.outcome.ok, false);

    // Negative answers & zero total answers rejected
    const negativeCounts = processActivityCompletion(profileB, {
      completionEventId: 'bad-counts',
      profileId: 'profile-b',
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      activityId: 'mm-01-angles',
      conceptId: 'missing-angles',
      activityType: 'lesson',
      difficulty: 1,
      correctAnswers: -1,
      incorrectAnswers: 2,
      attempts: 1,
      status: 'completed',
      completedAt: '2026-11-28T10:00:00.000Z',
    });
    assert.equal(negativeCounts.outcome.ok, false);
  });
});

describe('Phase 4 Adventure HQ, World Map, Level Stages & Continue Learning', () => {
  it('computes world stars, overall curriculum stats, and independent world availability', () => {
    const progressRows = createDefaultNodeProgress('p-phase4');
    const progressMap = Object.fromEntries(progressRows.map((r) => [r.nodeId, r]));

    // Every world's Stage 01 must be unlocked independently without finishing other worlds
    for (const world of WORLDS) {
      assert.equal(isNodeUnlocked(world.nodes[0], progressMap), true);
    }

    // Completing mm-01-angles grants stars & advances Math Mountain and overall curriculum stats
    progressMap['mm-01-angles'] = {
      ...progressMap['mm-01-angles'],
      status: 'completed',
      masteryScore: 92,
      starsEarned: 3,
      attempts: 1,
    };

    const mathStats = getWorldCompletionStats('math-mountain', progressMap);
    assert.equal(mathStats.completed, 1);
    assert.equal(mathStats.total, 12);
    assert.equal(mathStats.starsEarned, 3);
    assert.equal(mathStats.maxStars, 36);

    const overall = getOverallCurriculumStats(progressMap);
    assert.equal(overall.completed, 1);
    assert.ok(overall.total >= 20);
    assert.equal(overall.starsEarned, 3);
  });

  it('marks implemented stages playable across all worlds while guarding unimplemented slots and locked prerequisites', () => {
    const math = WORLDS[0];
    const implementedNode = math.nodes[0]; // mm-01-angles (Phase 5A)
    const supportiveUnlockedNode = WORLDS[1].nodes[0]; // first supportive world stage (Phase 11)
    const bossNode = math.nodes[math.nodes.length - 1]; // mm-12-summit-boss
    const progressRows = createDefaultNodeProgress('p-slots');
    const progressMap = Object.fromEntries(progressRows.map((r) => [r.nodeId, r]));

    const foundationsStages = getStagesForLevel(implementedNode);
    assert.deepEqual(
      foundationsStages.map((s) => s.stageType),
      ['discover', 'explore', 'practice', 'challenge', 'boss-battle']
    );
    assert.ok(foundationsStages.every((s) => s.isImplemented === true));
    assert.equal(canExecuteLevelStage(implementedNode, foundationsStages[0], progressMap).allowed, true);

    const supportiveStages = getStagesForLevel(supportiveUnlockedNode);
    assert.ok(supportiveStages.every((s) => s.isImplemented === true));
    assert.equal(canExecuteLevelStage(supportiveUnlockedNode, supportiveStages[0], progressMap).allowed, true);

    const syntheticComingSoonSlot = {
      ...foundationsStages[0],
      isImplemented: false,
      plannedPhase: 99,
    };
    const unlockedPlaceholderGuard = canExecuteLevelStage(
      implementedNode,
      syntheticComingSoonSlot,
      progressMap
    );
    assert.equal(unlockedPlaceholderGuard.allowed, false);
    assert.match(unlockedPlaceholderGuard.reason ?? '', /coming soon/i);

    const bossStages = getStagesForLevel(bossNode);
    assert.deepEqual(
      bossStages.map((s) => s.stageType),
      ['discover', 'explore', 'boss-battle']
    );
    assert.equal(bossStages[2].rewardKey, 'boss-battle');

    const lockedBossGuard = canExecuteLevelStage(bossNode, bossStages[2], progressMap);
    assert.equal(lockedBossGuard.allowed, false);
    assert.match(lockedBossGuard.reason ?? '', /prerequisite/i);
  });

  it('resolves Continue Learning safely for new profiles, valid history, and locked/outdated targets', () => {
    const progressRows = createDefaultNodeProgress('p-continue');
    const progressMap = Object.fromEntries(progressRows.map((r) => [r.nodeId, r]));

    // 1. New profile defaults cleanly to Math Mountain Stage 01
    const freshTarget = resolveContinueLearningDestination(null, progressMap);
    assert.equal(freshTarget.worldId, 'math-mountain');
    assert.equal(freshTarget.levelId, 'mm-01-angles');
    assert.equal(freshTarget.stageType, 'discover');
    assert.equal(freshTarget.resolutionKind, 'recommended-default');

    // 2. Valid recently accessed location resumes directly
    const validTarget = resolveContinueLearningDestination(
      {
        worldId: 'word-forest',
        levelId: 'wf-01-geometry-roots',
        stageType: 'explore',
        accessedAt: '2026-11-28T12:00:00.000Z',
      },
      progressMap
    );
    assert.equal(validTarget.worldId, 'word-forest');
    assert.equal(validTarget.levelId, 'wf-01-geometry-roots');
    assert.equal(validTarget.stageType, 'explore');
    assert.equal(validTarget.resolutionKind, 'resumed-recent');

    // 3. Locked stored stage falls back safely to unlocked recommended stage
    const lockedTarget = resolveContinueLearningDestination(
      {
        worldId: 'math-mountain',
        levelId: 'mm-06-triangle-centers',
        stageType: 'practice',
        accessedAt: '2026-11-28T12:00:00.000Z',
      },
      progressMap
    );
    assert.equal(lockedTarget.worldId, 'math-mountain');
    assert.equal(lockedTarget.levelId, 'mm-01-angles');
    assert.equal(lockedTarget.resolutionKind, 'safe-fallback');

    // 4. Outdated levelId falls back safely without throwing
    const outdatedTarget = resolveContinueLearningDestination(
      {
        worldId: 'math-mountain',
        levelId: 'mm-99-removed-stage',
        accessedAt: '2026-11-28T12:00:00.000Z',
      },
      progressMap
    );
    assert.equal(outdatedTarget.worldId, 'math-mountain');
    assert.equal(outdatedTarget.levelId, 'mm-01-angles');
    assert.equal(outdatedTarget.resolutionKind, 'safe-fallback');

    // 5. Unknown worldId falls back cleanly
    const unknownWorldTarget = resolveContinueLearningDestination(
      {
        worldId: 'nonexistent-world' as never,
        levelId: 'x',
        accessedAt: '2026-11-28T12:00:00.000Z',
      },
      progressMap
    );
    assert.equal(unknownWorldTarget.worldId, 'math-mountain');
    assert.equal(unknownWorldTarget.levelId, 'mm-01-angles');
    assert.equal(unknownWorldTarget.resolutionKind, 'safe-fallback');
  });

  it('normalizes and isolates per-profile lastAccessed across migrations and backups', () => {
    const bundleA = makeTestBundle('p-nav-a', 'Ari');
    bundleA.workspace.profile.lastAccessed = {
      worldId: 'memory-valley',
      levelId: 'mv-01-spatial-grid',
      stageType: 'practice',
      accessedAt: '2026-11-28T12:15:00.000Z',
    };

    const bundleB = makeTestBundle('p-nav-b', 'Bo');
    assert.equal(bundleB.workspace.profile.lastAccessed, null);

    const backupA = serializeSingleProfileBackup(bundleA.workspace, bundleA.processedCompletions);
    const inspectedA = inspectBackupPayload(backupA, [bundleB.workspace.profile]);
    assert.equal(inspectedA.ok, true);
    if (inspectedA.ok) {
      assert.equal(inspectedA.bundles[0].profile.lastAccessed?.worldId, 'memory-valley');
      assert.equal(inspectedA.bundles[0].profile.lastAccessed?.levelId, 'mv-01-spatial-grid');
      assert.equal(inspectedA.bundles[0].profile.lastAccessed?.stageType, 'practice');
    }

    const malformedNav = normalizeProfileRecord({
      id: 'p-bad-nav',
      lastAccessed: { worldId: 123, levelId: null } as never,
    });
    assert.equal(malformedNav.lastAccessed, null);
  });
});

describe('Phase 5A Geometry Foundations & Interactive Angle Activities', () => {
  it('classifies angles accurately across exact boundary measures', () => {
    assert.equal(normalizeAngleDegrees(-45), 315);
    assert.equal(normalizeAngleDegrees(450), 90);

    assert.equal(classifyAngle(1), 'acute');
    assert.equal(classifyAngle(89), 'acute');
    assert.equal(classifyAngle(90), 'right');
    assert.equal(classifyAngle(91), 'obtuse');
    assert.equal(classifyAngle(179), 'obtuse');
    assert.equal(classifyAngle(180), 'straight');
    assert.equal(classifyAngle(181), 'reflex');
    assert.equal(classifyAngle(359), 'reflex');
  });

  it('computes complementary, supplementary, vertically opposite, point-sum, and parallel transversal angles', () => {
    assert.equal(computeComplement(34), 56);
    assert.equal(computeSupplement(125), 55);
    assert.equal(computeVerticallyOpposite(65), 65);
    assert.equal(computeRemainingAroundPoint([95, 115]), 150);
    assert.equal(computeRemainingAroundPoint([80, 110, 75]), 95);

    const t = computeTransversalAngles(64);
    assert.equal(t.corresponding, 64);
    assert.equal(t.alternateInterior, 64);
    assert.equal(t.coInterior, 116);
    assert.equal(t.supplementary, 116);

    const p90 = degreesToSvgPoint(100, 100, 50, 90);
    assert.equal(p90.x, 100);
    assert.equal(p90.y, 50);
  });

  it('validates numeric inputs, degree suffixes, and protractor precision tolerances', () => {
    assert.equal(parseNumericInput('56°'), 56);
    assert.equal(parseNumericInput('abc'), null);

    assert.deepEqual(validateNumericAnswer('61°', 61, 0), {
      valid: true,
      isCorrect: true,
      parsedValue: 61,
    });
    assert.deepEqual(validateNumericAnswer('60', 61, 0), {
      valid: true,
      isCorrect: false,
      parsedValue: 60,
    });

    assert.equal(validateProtractorAngle(66, 68, 3), true);
    assert.equal(validateProtractorAngle(71, 68, 3), true);
    assert.equal(validateProtractorAngle(72, 68, 3), false);
    assert.equal(validateProtractorAngle(66, 68, 2), true);
    assert.equal(validateProtractorAngle(65, 68, 2), false);
  });

  it('validates all 12 Discover lessons, 6 Explore missions, 5 mini-games across tiers, and 8 Challenge problems', () => {
    assert.equal(DISCOVER_LESSONS.length, 12);
    assert.equal(EXPLORE_MISSIONS.length, 6);
    assert.equal(GEOMETRY_MATCH_PAIRS.length, 12);

    for (const lesson of DISCOVER_LESSONS) {
      assert.equal(lesson.checkQuestion.hints.length, 3);
      const res = validateGeometryQuestionAnswer(
        lesson.checkQuestion,
        lesson.checkQuestion.correctValue
      );
      assert.equal(res.validInput, true);
      assert.equal(res.isCorrect, true);
    }

    const tiers = ['beginner', 'intermediate', 'advanced'] as const;
    for (const tier of tiers) {
      const sorter = generateAngleSorterQuestions(tier);
      const protractor = generateProtractorQuestions(tier);
      const missing = generateMissingAngleQuestions(tier);
      const parallel = generateParallelDetectiveQuestions(tier);

      assert.ok(sorter.length >= 4);
      assert.ok(protractor.length >= 4);
      assert.ok(missing.length >= 4);
      assert.ok(parallel.length >= 3);

      for (const q of [...sorter, ...protractor, ...missing, ...parallel]) {
        assert.equal(q.hints.length, 3);
        const check = validateGeometryQuestionAnswer(q, q.correctValue);
        assert.equal(check.validInput, true);
        assert.equal(check.isCorrect, true);
      }

      // Missing Angle and Parallel Detective feed 'missing-angles' for ach-angle-master
      assert.ok(missing.every((q) => q.rewardConceptId === 'missing-angles'));
      assert.ok(parallel.every((q) => q.rewardConceptId === 'missing-angles'));
    }

    const challenge = generateFoundationsChallengeQuestions();
    assert.equal(challenge.length, 8);
    for (const q of challenge) {
      assert.equal(q.hints.length, 3);
      const check = validateGeometryQuestionAnswer(q, q.correctValue);
      assert.equal(check.validInput, true);
      assert.equal(check.isCorrect, true);
    }
  });

  it('completes mm-01-angles on Challenge pass, unlocks mm-02, enforces zero deductions on retry, and isolates session backups', () => {
    let bundle = makeTestBundle('p-geom-1', 'Maya');

    // 1. Failing Challenge attempt records no XP/coin deduction and keeps mm-02 locked
    const failedChallenge = processActivityCompletion(
      bundle,
      {
        completionEventId: 'evt-chal-fail',
        profileId: 'p-geom-1',
        worldId: 'math-mountain',
        levelId: 'mm-01-angles',
        activityId: 'mm-01-challenge',
        conceptId: 'geometry-foundations-challenge',
        activityType: 'geometry-problem',
        difficulty: 2,
        correctAnswers: 4,
        incorrectAnswers: 4,
        attempts: 8,
        status: 'attempted',
        completedAt: '2026-11-30T09:00:00.000Z',
      },
      { completesLevel: false }
    );
    assert.equal(failedChallenge.outcome.ok, true);
    assert.equal(failedChallenge.outcome.rewards.xpEarned, 0);
    assert.equal(failedChallenge.outcome.rewards.coinsEarned, 0);
    assert.equal(failedChallenge.nextState.workspace.nodeProgress['mm-02-triangle-classification'].status, 'locked');
    bundle = failedChallenge.nextState;

    // 2. Completing Missing Angle + Parallel Detective increments ach-angle-master accurately
    const missingWin = processActivityCompletion(bundle, {
      completionEventId: 'evt-missing-b',
      profileId: 'p-geom-1',
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      activityId: 'mm-01-practice-missing-angle-beginner',
      conceptId: 'missing-angles',
      activityType: 'geometry-problem',
      difficulty: 1,
      correctAnswers: 4,
      incorrectAnswers: 0,
      attempts: 4,
      status: 'completed',
      completedAt: '2026-11-30T09:05:00.000Z',
    });
    assert.equal(missingWin.outcome.ok, true);
    assert.equal(missingWin.nextState.workspace.achievements['ach-angle-master'].currentCount, 4);
    bundle = missingWin.nextState;

    // 3. Non-missing-angles Discover lesson must NOT increment ach-angle-master
    const discoverWin = processActivityCompletion(bundle, {
      completionEventId: 'evt-discover',
      profileId: 'p-geom-1',
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      activityId: 'mm-01-discover',
      conceptId: 'geometry-foundations',
      activityType: 'lesson',
      difficulty: 1,
      correctAnswers: 12,
      incorrectAnswers: 0,
      attempts: 12,
      status: 'completed',
      completedAt: '2026-11-30T09:10:00.000Z',
    });
    assert.equal(discoverWin.nextState.workspace.achievements['ach-angle-master'].currentCount, 4);
    bundle = discoverWin.nextState;

    // 4. Passing Stage 1 Challenge marks mm-01-angles complete, unlocks mm-02, keeps boss locked
    const passChallenge = processActivityCompletion(
      bundle,
      {
        completionEventId: 'evt-chal-pass',
        profileId: 'p-geom-1',
        worldId: 'math-mountain',
        levelId: 'mm-01-angles',
        activityId: 'mm-01-challenge',
        conceptId: 'geometry-foundations-challenge',
        activityType: 'geometry-problem',
        difficulty: 2,
        correctAnswers: 8,
        incorrectAnswers: 0,
        attempts: 8,
        status: 'completed',
        completedAt: '2026-11-30T09:20:00.000Z',
      },
      { completesLevel: true }
    );
    assert.equal(passChallenge.outcome.ok, true);
    assert.equal(passChallenge.nextState.workspace.nodeProgress['mm-01-angles'].status, 'completed');
    assert.equal(passChallenge.nextState.workspace.nodeProgress['mm-02-triangle-classification'].status, 'available');
    assert.equal(passChallenge.nextState.workspace.nodeProgress['mm-12-summit-boss'].status, 'locked');
    assert.ok(passChallenge.outcome.unlockedNextLevelIds.includes('mm-02-triangle-classification'));

    // 5. Session & concept performance backup round-trip + profile isolation
    const session: ActivitySessionRecord = {
      compositeId: 'p-geom-1::mm-01-discover',
      profileId: 'p-geom-1',
      activityId: 'mm-01-discover',
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      stageType: 'discover',
      currentStepIndex: 5,
      difficulty: 'beginner',
      questionIds: ['disc-01-points-lines-rays'],
      selectedAnswers: { 'disc-01-points-lines-rays': 'ray' },
      resultsByStep: { 'disc-01-points-lines-rays': true },
      hintTiersUsed: { 'disc-01-points-lines-rays': 1 },
      attemptsByStep: { 'disc-01-points-lines-rays': 1 },
      completionEventId: 'evt-discover',
      activityType: 'lesson',
      status: 'paused',
      startedAt: '2026-11-30T09:00:00.000Z',
      updatedAt: '2026-11-30T09:02:00.000Z',
    };
    const conceptPerf: ConceptPerformanceRecord = {
      compositeId: 'p-geom-1::complementary-angles',
      profileId: 'p-geom-1',
      conceptId: 'complementary-angles',
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      bestDifficulty: 'intermediate',
      correctCount: 5,
      incorrectCount: 1,
      masteryPercent: 83,
      adaptiveState: createInitialAdaptiveState('math-mountain'),
      lastPracticedAt: '2026-11-30T09:20:00.000Z',
    };

    const wsWithSessions = {
      ...passChallenge.nextState.workspace,
      activitySessions: { [session.activityId]: session },
      conceptMastery: { [conceptPerf.conceptId]: conceptPerf },
    };

    const jsonBackup = serializeSingleProfileBackup(wsWithSessions, passChallenge.nextState.processedCompletions);
    const otherProfile = createDefaultProfile({ id: 'p-other', displayName: 'Other' });
    const inspected = inspectBackupPayload(jsonBackup, [otherProfile]);
    assert.equal(inspected.ok, true);
    if (inspected.ok) {
      const restoredSession = inspected.bundles[0].activitySessions?.find(
        (s) => s.activityId === 'mm-01-discover'
      );
      const restoredConcept = inspected.bundles[0].conceptMastery?.find(
        (c) => c.conceptId === 'complementary-angles'
      );
      assert.equal(restoredSession?.currentStepIndex, 5);
      assert.equal(restoredConcept?.masteryPercent, 83);
    }
  });
});

describe('Phase 5B Triangle Classification & Interactive Manipulation', () => {
  it('computes side lengths, interior angles, classifications, tolerances, and degenerate rejection accurately', () => {
    const eq = buildEquilateralVertices(180, 140, 150, 0);
    const eqM = computeTriangleMeasurements(eq);
    assert.equal(eqM.isValid, true);
    assert.equal(eqM.isEquilateral, true);
    assert.equal(eqM.hasAtLeastTwoEqualSides, true);
    assert.equal(eqM.sideClassExclusive, 'equilateral');
    assert.equal(eqM.angleClass, 'acute');
    assert.equal(eqM.combinedClass, 'acute-equilateral');
    assert.equal(eqM.angles.a, 60);
    assert.equal(eqM.angles.b, 60);
    assert.equal(eqM.angles.c, 60);
    assert.equal(eqM.angles.a + eqM.angles.b + eqM.angles.c, 180);

    const rightIso = buildRightTriangleVertices(180, 140, 120, 120, 0);
    const riM = computeTriangleMeasurements(rightIso);
    assert.equal(riM.isValid, true);
    assert.equal(riM.sideClassExclusive, 'isosceles-exact');
    assert.equal(riM.hasAtLeastTwoEqualSides, true);
    assert.equal(riM.angleClass, 'right');
    assert.equal(riM.combinedClass, 'right-isosceles');
    assert.equal(riM.rightAngleVertex, 'B');
    assert.equal(riM.angles.b, 90);
    assert.equal(riM.angles.a, 45);
    assert.equal(riM.angles.c, 45);

    const obtuseScalene: TriangleVertices = {
      a: { x: 162, y: 122 },
      b: { x: 64, y: 204 },
      c: { x: 294, y: 184 },
    };
    const osM = computeTriangleMeasurements(obtuseScalene);
    assert.equal(osM.isValid, true);
    assert.equal(osM.sideClassExclusive, 'scalene');
    assert.equal(osM.hasAtLeastTwoEqualSides, false);
    assert.equal(osM.angleClass, 'obtuse');
    assert.equal(osM.combinedClass, 'obtuse-scalene');
    assert.equal(osM.angles.a + osM.angles.b + osM.angles.c, 180);

    // Impossible combinations
    assert.equal(isValidTriangleCombination('equilateral', 'right').valid, false);
    assert.equal(isValidTriangleCombination('equilateral', 'obtuse').valid, false);
    assert.equal(isValidTriangleCombination('equilateral', 'acute').valid, true);
    assert.equal(isValidTriangleCombination('isosceles-exact', 'right').valid, true);
    assert.equal(isValidTriangleCombination('scalene', 'obtuse').valid, true);

    // Collinear / degenerate rejection
    const flat: TriangleVertices = {
      a: { x: 60, y: 100 },
      b: { x: 160, y: 100 },
      c: { x: 260, y: 100 },
    };
    const flatM = computeTriangleMeasurements(flat);
    assert.equal(flatM.isValid, false);
    assert.equal(flatM.isDegenerate, true);

    // Tolerance consistency: slight difference within 2.5% still matches, > 2.5% separates cleanly
    const tolEq = classifyTriangleFromValues([6.0, 6.1, 8.0], [45, 45, 90]);
    assert.equal(tolEq.sideClassExclusive, 'isosceles-exact');
    const tolDiff = classifyTriangleFromValues([6.0, 6.4, 8.0], [44, 48, 88]);
    assert.equal(tolDiff.sideClassExclusive, 'scalene');
  });

  it('preserves triangle classification and interior angles under translation, rotation, reflection, and uniform scaling', () => {
    const samples: TriangleVertices[] = [
      buildEquilateralVertices(180, 140, 140, 0),
      buildIsoscelesVertices(180, 140, 108, 136, 0),
      buildRightTriangleVertices(180, 140, 120, 120, 0),
      buildIsoscelesVertices(180, 138, 185, 66, 0),
      { a: { x: 214, y: 54 }, b: { x: 86, y: 186 }, c: { x: 278, y: 208 } },
      buildRightTriangleVertices(180, 140, 96, 152, 0),
      { a: { x: 162, y: 122 }, b: { x: 64, y: 204 }, c: { x: 294, y: 184 } },
    ];

    for (const base of samples) {
      const baseM = computeTriangleMeasurements(base);
      assert.equal(baseM.isValid, true);

      const transformedVariants = [
        translateTriangle(base, 18, -14),
        rotateTriangleAroundCentroid(base, 37),
        rotateTriangleAroundCentroid(base, 142),
        reflectTriangle(base, 'vertical'),
        reflectTriangle(base, 'horizontal'),
        scaleTriangleAroundCentroid(base, 0.72),
        scaleTriangleAroundCentroid(base, 1.35),
      ];

      for (const variant of transformedVariants) {
        const varM = computeTriangleMeasurements(variant);
        assert.equal(varM.sideClassExclusive, baseM.sideClassExclusive);
        assert.equal(varM.hasAtLeastTwoEqualSides, baseM.hasAtLeastTwoEqualSides);
        assert.equal(varM.isEquilateral, baseM.isEquilateral);
        assert.equal(varM.angleClass, baseM.angleClass);
        assert.equal(varM.combinedClass, baseM.combinedClass);
        assert.ok(Math.abs(varM.anglesRaw.a - baseM.anglesRaw.a) < 0.05);
        assert.ok(Math.abs(varM.anglesRaw.b - baseM.anglesRaw.b) < 0.05);
        assert.ok(Math.abs(varM.anglesRaw.c - baseM.anglesRaw.c) < 0.05);
      }
    }
  });

  it('maintains mathematical invariants during constrained Explore dragging and validates Shape Shifter constructions', () => {
    const startIso = buildIsoscelesVertices(180, 140, 120, 130, 0);
    const movedApex = applyConstrainedVertexMove(startIso, 'a', { x: 225, y: 80 }, 'preserve-isosceles');
    assert.ok(movedApex !== null);
    if (movedApex) {
      const m = computeTriangleMeasurements(movedApex);
      assert.equal(m.hasAtLeastTwoEqualSides, true);
      assert.ok(Math.abs(m.sides.ab - m.sides.ca) < 0.05);
    }

    const startRight = buildRightTriangleVertices(180, 140, 110, 140, 0);
    const movedLeg = applyConstrainedVertexMove(startRight, 'a', { x: 210, y: 72 }, 'preserve-right');
    assert.ok(movedLeg !== null);
    if (movedLeg) {
      const m = computeTriangleMeasurements(movedLeg);
      assert.equal(m.angleClass, 'right');
      assert.equal(m.rightAngleVertex, 'B');
    }

    // Construction missions positive & negative checks
    assert.equal(
      validateTriangleConstruction(buildEquilateralVertices(180, 140, 145, 25), 'build-equilateral').matched,
      true
    );
    assert.equal(
      validateTriangleConstruction(buildRightTriangleVertices(180, 140, 120, 120, 0), 'build-equilateral').matched,
      false
    );
    assert.equal(
      validateTriangleConstruction(buildRightTriangleVertices(180, 140, 120, 120, -35), 'build-right-isosceles').matched,
      true
    );
    assert.equal(
      validateTriangleConstruction(buildIsoscelesVertices(180, 138, 190, 68, 15), 'build-obtuse-isosceles').matched,
      true
    );
    assert.equal(
      validateTriangleConstruction(
        { a: { x: 50, y: 120 }, b: { x: 150, y: 120 }, c: { x: 260, y: 120 } },
        'build-scalene'
      ).validTriangle,
      false
    );
  });

  it('validates all 9 Discover lessons, 6 Explore missions, 4 mini-games across tiers, and 9 Challenge problems cleanly', () => {
    assert.equal(TRIANGLE_DISCOVER_LESSONS.length, 9);
    assert.equal(TRIANGLE_EXPLORE_MISSIONS.length, 6);

    for (const lesson of TRIANGLE_DISCOVER_LESSONS) {
      assert.equal(lesson.checkQuestion.hints.length, 3);
      assert.equal(computeTriangleMeasurements(lesson.primaryVertices).isValid, true);
      const res = validateTriangleQuestionAnswer(lesson.checkQuestion, lesson.checkQuestion.correctValue);
      assert.equal(res.validInput, true);
      assert.equal(res.isCorrect, true);
    }

    const tiers = ['beginner', 'intermediate', 'advanced'] as const;
    for (const tier of tiers) {
      const sorter = generateTriangleSorterQuestions(tier);
      const shifter = generateShapeShifterQuestions(tier);
      const doubleCls = generateDoubleClassificationQuestions(tier);
      const detective = generateTriangleDetectiveQuestions(tier);

      assert.ok(sorter.length >= 5);
      assert.ok(shifter.length >= 4);
      assert.ok(doubleCls.length >= 5);
      assert.ok(detective.length >= 4);

      for (const q of [...sorter, ...doubleCls, ...detective]) {
        assert.equal(q.hints.length, 3);
        if (q.vertices) {
          const m = computeTriangleMeasurements(q.vertices);
          assert.equal(m.isValid, true);
          // Verify Sorter diagrams align strictly with underlying geometry
          if (q.miniGameId === 'triangle-sorter') {
            if (q.sorterAxis === 'sides') assert.equal(m.sideClassExclusive, q.correctValue);
            if (q.sorterAxis === 'angles') assert.equal(m.angleClass, q.correctValue);
            if (q.sorterAxis === 'both') assert.equal(m.combinedClass, q.correctValue);
          }
        }
        const check = validateTriangleQuestionAnswer(q, q.correctValue);
        assert.equal(check.validInput, true);
        assert.equal(check.isCorrect, true);

        if (q.acceptedValues) {
          for (const alt of q.acceptedValues) {
            assert.equal(validateTriangleQuestionAnswer(q, alt).isCorrect, true);
          }
        }
      }
    }

    // Verify Shape Shifter construction validation rejects unmodified wrong shapes & passes valid targets
    const b1 = generateShapeShifterQuestions('beginner')[0];
    assert.equal(
      validateTriangleQuestionAnswer(b1, JSON.stringify(buildEquilateralVertices(180, 140, 145, 0))).isCorrect,
      true
    );

    const challenge = generateTriangleChallengeQuestions();
    assert.equal(challenge.length, 9);
    for (const q of challenge) {
      assert.equal(q.hints.length, 3);
      if (q.inputMode === 'triangle-construct') {
        assert.equal(
          validateTriangleQuestionAnswer(
            q,
            JSON.stringify(buildRightTriangleVertices(180, 140, 120, 120, 10))
          ).isCorrect,
          true
        );
      } else {
        assert.equal(validateTriangleQuestionAnswer(q, q.correctValue).isCorrect, true);
      }
    }
  });

  it('enforces Stage 2 prerequisites, completes mm-02 to unlock mm-03, deduplicates Triangle Explorer counts, and preserves vertex session backups', () => {
    let bundle = makeTestBundle('p-tri-1', 'Elena');

    // 1. Stage 2 (mm-02) is locked & unexecutable until mm-01 completes
    const stage2Node = WORLDS[0].nodes[1];
    const stage2Slots = getStagesForLevel(stage2Node);
    assert.ok(stage2Slots.every((s) => s.isImplemented === true));
    assert.equal(canExecuteLevelStage(stage2Node, stage2Slots[0], bundle.workspace.nodeProgress).allowed, false);

    // Complete Stage 1 first
    const passStage1 = processActivityCompletion(
      bundle,
      {
        completionEventId: 'tri-s1-pass',
        profileId: 'p-tri-1',
        worldId: 'math-mountain',
        levelId: 'mm-01-angles',
        activityId: 'mm-01-challenge',
        conceptId: 'geometry-foundations-challenge',
        activityType: 'geometry-problem',
        difficulty: 2,
        correctAnswers: 8,
        incorrectAnswers: 0,
        attempts: 8,
        status: 'completed',
        completedAt: '2026-11-30T10:00:00.000Z',
      },
      { completesLevel: true }
    );
    assert.equal(passStage1.outcome.ok, true);
    bundle = passStage1.nextState;
    assert.equal(canExecuteLevelStage(stage2Node, stage2Slots[0], bundle.workspace.nodeProgress).allowed, true);

    // 2. Complete Triangle Sorter Beginner (5 correct) -> ach-triangle-explorer = 5
    const sorterWin = processActivityCompletion(bundle, {
      completionEventId: 'tri-sort-b-1',
      profileId: 'p-tri-1',
      worldId: 'math-mountain',
      levelId: 'mm-02-triangle-classification',
      activityId: 'mm-02-practice-triangle-sorter-beginner',
      conceptId: 'triangle-classification',
      activityType: 'geometry-problem',
      difficulty: 1,
      correctAnswers: 5,
      incorrectAnswers: 0,
      attempts: 5,
      status: 'completed',
      completedAt: '2026-11-30T10:05:00.000Z',
    });
    assert.equal(sorterWin.nextState.workspace.achievements['ach-triangle-explorer'].currentCount, 5);
    bundle = sorterWin.nextState;

    // 3. Replaying the exact same activityId must NOT inflate ach-triangle-explorer or duplicate primary XP
    const sorterReplay = processActivityCompletion(bundle, {
      completionEventId: 'tri-sort-b-replay',
      profileId: 'p-tri-1',
      worldId: 'math-mountain',
      levelId: 'mm-02-triangle-classification',
      activityId: 'mm-02-practice-triangle-sorter-beginner',
      conceptId: 'triangle-classification',
      activityType: 'geometry-problem',
      difficulty: 1,
      correctAnswers: 5,
      incorrectAnswers: 0,
      attempts: 5,
      status: 'completed',
      completedAt: '2026-11-30T10:06:00.000Z',
    });
    assert.equal(sorterReplay.outcome.rewards.xpEarned, 0);
    assert.equal(sorterReplay.nextState.workspace.achievements['ach-triangle-explorer'].currentCount, 5);
    bundle = sorterReplay.nextState;

    // 4. Complete Explore Triangle Lab + Shape Shifter (feeds ach-geometry-architect) & remaining triangle activities -> unlocks ach-triangle-explorer at 20
    const exploreWin = processActivityCompletion(bundle, {
      completionEventId: 'tri-exp-1',
      profileId: 'p-tri-1',
      worldId: 'math-mountain',
      levelId: 'mm-02-triangle-classification',
      activityId: 'mm-02-explore-missions',
      conceptId: 'triangle-constructions',
      activityType: 'geometric-construction',
      difficulty: 2,
      correctAnswers: 6,
      incorrectAnswers: 0,
      attempts: 1,
      status: 'completed',
      completedAt: '2026-11-30T10:08:00.000Z',
    });
    assert.equal(exploreWin.nextState.workspace.achievements['ach-geometry-architect'].currentCount, 1);
    bundle = exploreWin.nextState;

    const doubleWin = processActivityCompletion(bundle, {
      completionEventId: 'tri-dbl-1',
      profileId: 'p-tri-1',
      worldId: 'math-mountain',
      levelId: 'mm-02-triangle-classification',
      activityId: 'mm-02-practice-double-classification-beginner',
      conceptId: 'triangle-classification',
      activityType: 'geometry-problem',
      difficulty: 1,
      correctAnswers: 5,
      incorrectAnswers: 0,
      attempts: 5,
      status: 'completed',
      completedAt: '2026-11-30T10:10:00.000Z',
    });
    bundle = doubleWin.nextState;

    const detectiveWin = processActivityCompletion(bundle, {
      completionEventId: 'tri-det-1',
      profileId: 'p-tri-1',
      worldId: 'math-mountain',
      levelId: 'mm-02-triangle-classification',
      activityId: 'mm-02-practice-triangle-detective-beginner',
      conceptId: 'triangle-classification',
      activityType: 'geometry-problem',
      difficulty: 1,
      correctAnswers: 4,
      incorrectAnswers: 0,
      attempts: 4,
      status: 'completed',
      completedAt: '2026-11-30T10:12:00.000Z',
    });
    bundle = detectiveWin.nextState;

    const passStage2 = processActivityCompletion(
      bundle,
      {
        completionEventId: 'tri-s2-chal-pass',
        profileId: 'p-tri-1',
        worldId: 'math-mountain',
        levelId: 'mm-02-triangle-classification',
        activityId: 'mm-02-challenge',
        conceptId: 'triangle-classification',
        activityType: 'geometry-problem',
        difficulty: 2,
        correctAnswers: 8,
        incorrectAnswers: 1,
        attempts: 9,
        status: 'completed',
        completedAt: '2026-11-30T10:20:00.000Z',
      },
      { completesLevel: true }
    );
    assert.equal(passStage2.outcome.ok, true);
    assert.equal(passStage2.nextState.workspace.nodeProgress['mm-02-triangle-classification'].status, 'completed');
    assert.equal(passStage2.nextState.workspace.nodeProgress['mm-03-triangle-properties'].status, 'available');
    assert.ok(passStage2.outcome.unlockedNextLevelIds.includes('mm-03-triangle-properties'));
    assert.ok(passStage2.nextState.workspace.achievements['ach-triangle-explorer'].unlockedAt !== null);

    // 5. Saved Explore Triangle Lab vertex coordinates in customState survive JSON backup round-trip
    const triExploreSession: ActivitySessionRecord = {
      compositeId: 'p-tri-1::mm-02-explore-missions',
      profileId: 'p-tri-1',
      activityId: 'mm-02-explore-missions',
      worldId: 'math-mountain',
      levelId: 'mm-02-triangle-classification',
      stageType: 'explore',
      currentStepIndex: 3,
      difficulty: 'beginner',
      questionIds: TRIANGLE_EXPLORE_MISSIONS.map((m) => m.id),
      selectedAnswers: {},
      resultsByStep: { 'exp-tri-equilateral': true },
      hintTiersUsed: {},
      attemptsByStep: {},
      completedMissionIds: ['exp-tri-equilateral'],
      customState: {
        vertices: buildRightTriangleVertices(180, 140, 120, 120, 15),
        labMode: 'preserve-isosceles',
      },
      completionEventId: 'tri-exp-1',
      activityType: 'geometric-construction',
      status: 'paused',
      startedAt: '2026-11-30T10:07:00.000Z',
      updatedAt: '2026-11-30T10:08:00.000Z',
    };

    const backupJson = serializeSingleProfileBackup(
      {
        ...passStage2.nextState.workspace,
        activitySessions: { [triExploreSession.activityId]: triExploreSession },
      },
      passStage2.nextState.processedCompletions
    );
    const inspected = inspectBackupPayload(backupJson, []);
    assert.equal(inspected.ok, true);
    if (inspected.ok) {
      const restored = inspected.bundles[0].activitySessions?.find(
        (s) => s.activityId === 'mm-02-explore-missions'
      );
      assert.equal((restored?.customState as { labMode?: string } | undefined)?.labMode, 'preserve-isosceles');
      assert.ok(Boolean((restored?.customState as { vertices?: TriangleVertices } | undefined)?.vertices?.a));
    }
  });
});

describe('Phase 5C Triangle Properties, Geometric Relationships & Problem-Solving', () => {
  it('solves interior sums, exterior angles, isosceles triangles, and algebraic angle equations accurately', () => {
    assert.equal(solveMissingInteriorAngle(68, 47), 65);
    assert.equal(solveMissingInteriorAngle(90, 38), 52);
    assert.throws(() => solveMissingInteriorAngle(120, 70));
    assert.throws(() => solveMissingInteriorAngle(-10, 60));

    const ext1 = solveExteriorAngle({ remoteA: 45, remoteB: 62 });
    assert.equal(ext1.exterior, 107);
    assert.equal(ext1.adjacentInterior, 73);
    assert.equal(ext1.exterior + ext1.adjacentInterior, 180);

    const ext2 = solveExteriorAngle({ exterior: 128, remoteA: 53 });
    assert.equal(ext2.missingRemote, 75);
    assert.equal(ext2.adjacentInterior, 52);

    const isoFromVertex = solveIsoscelesAngles({ vertexAngleDeg: 46 });
    assert.equal(isoFromVertex.baseAngle, 67);
    const isoFromBase = solveIsoscelesAngles({ baseAngleDeg: 68 });
    assert.equal(isoFromBase.vertexAngle, 44);
    assert.throws(() => solveIsoscelesAngles({ baseAngleDeg: 90 }));

    // Algebraic sum (2x+10) + (3x-5) + (x+7) = 180 -> 6x + 12 = 180 -> x = 28
    assert.equal(solveLinearAngleEquation(6, 12, 180), 28);
  });

  it('distinguishes strict valid, degenerate boundary (3,4,7), and impossible gaps in Triangle Inequality checks', () => {
    const valid = evaluateTriangleInequality(4, 6, 9);
    assert.equal(valid.valid, true);
    assert.equal(valid.status, 'valid');
    assert.ok(valid.checks.every((c) => c.passed));

    // Classic degenerate boundary: 3 + 4 === 7
    const degenerate = evaluateTriangleInequality(3, 4, 7);
    assert.equal(degenerate.valid, false);
    assert.equal(degenerate.status, 'degenerate');
    assert.ok(degenerate.failingReason?.toLowerCase().includes('degenerate'));

    // Nearly degenerate boundary cases
    const justValid = evaluateTriangleInequality(3, 4, 6.9);
    assert.equal(justValid.valid, true);
    assert.equal(justValid.status, 'valid');

    const impossible = evaluateTriangleInequality(3, 4, 9);
    assert.equal(impossible.valid, false);
    assert.equal(impossible.status, 'impossible');

    const zeroSide = evaluateTriangleInequality(0, 4, 5);
    assert.equal(zeroSide.valid, false);
    assert.equal(zeroSide.status, 'impossible');

    const interval = computeValidThirdSideInterval(4, 7);
    assert.equal(interval.minExclusive, 3);
    assert.equal(interval.maxExclusive, 11);
    assert.equal(interval.formattedInterval, '3 < c < 11');
    assert.deepEqual(interval.integerCandidates, [4, 5, 6, 7, 8, 9, 10]);
  });

  it('computes side-angle ordering including equal-value ties and generates accurate SVG geometry', () => {
    const scaleneRank = computeSideAngleRanking({ ab: 6, bc: 10, ca: 8 });
    assert.deepEqual(scaleneRank.sidesDescending, ['BC', 'CA', 'AB']);
    assert.deepEqual(scaleneRank.anglesDescending, ['∠A', '∠B', '∠C']);
    assert.equal(scaleneRank.hasEqualValues, false);

    // Equal-side tie: AB = 9, BC = 9, CA = 13 -> CA > AB = BC -> ∠B > ∠C = ∠A
    const tieRank = computeSideAngleRanking({ ab: 9, bc: 9, ca: 13 });
    assert.equal(tieRank.hasEqualValues, true);
    assert.deepEqual(tieRank.sideGroupsDescending, [['CA'], ['AB', 'BC']]);
    assert.deepEqual(tieRank.angleGroupsDescending, [['∠B'], ['∠C', '∠A']]);

    const fromAngles = computeSideAngleRankingFromAngles({ a: 44, b: 72, c: 64 });
    assert.deepEqual(fromAngles.sidesAscending, ['BC', 'AB', 'CA']);

    // Construct SVG vertices from exact interior angles and verify measurements align
    const builtFromAngles = constructTriangleVerticesFromAngles(52, 63, 65, 18);
    const mAngles = computeTriangleMeasurements(builtFromAngles);
    assert.equal(mAngles.isValid, true);
    assert.equal(mAngles.angles.a, 52);
    assert.equal(mAngles.angles.b, 63);
    assert.equal(mAngles.angles.c, 65);

    const builtFromSides = constructTriangleVerticesFromSides(5, 8, 6);
    assert.equal(builtFromSides.valid, true);
    assert.ok(builtFromSides.vertices !== null);

    const brokenDeg = computeBrokenSegmentGeometry(3, 7, 4);
    assert.equal(brokenDeg.status, 'degenerate');

    const extRay = computeExtensionRayGeometry(PROPERTIES_DEFAULT_TRIANGLE, 'bc-past-c', 78);
    assert.equal(extRay.extVertexKey, 'c');
    assert.deepEqual(extRay.remoteVertices, ['a', 'b']);
    assert.ok(extRay.rayEnd.x > PROPERTIES_DEFAULT_TRIANGLE.c.x);
  });

  it('validates Discover, 6 Practice mini-games across all 3 tiers, and Challenge across all 3 tiers', () => {
    assert.equal(TRIANGLE_PROPERTIES_DISCOVER_LESSONS.length, 7);
    assert.equal(TRIANGLE_PROPERTIES_EXPLORE_MISSIONS.length, 5);

    for (const lesson of TRIANGLE_PROPERTIES_DISCOVER_LESSONS) {
      assert.equal(lesson.checkQuestion.hints.length, 3);
      const res = validateTrianglePropertyAnswer(
        lesson.checkQuestion,
        lesson.checkQuestion.correctValue
      );
      assert.equal(res.validInput, true);
      assert.equal(res.isCorrect, true);
    }

    // Numeric unit stripping, interval strictness, and multi-select integer validation
    const parsedInt = parseIntervalString(' 3 < c < 11 ');
    assert.ok(parsedInt && !parsedInt.usedNonStrict && parsedInt.minExclusive === 3 && parsedInt.maxExclusive === 11);
    const nonStrictInt = parseIntervalString('3 <= c <= 11');
    assert.equal(nonStrictInt?.usedNonStrict, true);

    const tiers = ['beginner', 'intermediate', 'advanced'] as const;
    for (const tier of tiers) {
      const hunter = generateTriangleAngleHunterQuestions(tier);
      const extDet = generateExteriorAngleDetectiveQuestions(tier);
      const isoMyst = generateIsoscelesMysteryQuestions(tier);
      const builder = generateTriangleBuilderQuestions(tier);
      const saDet = generateSideAngleDetectiveQuestions(tier);
      const puzzleLab = generateGeometryPuzzleLabQuestions(tier);
      const challenge = generateTrianglePropertiesChallengeQuestions(tier);

      assert.ok(hunter.length >= 3);
      assert.ok(extDet.length >= 3);
      assert.ok(isoMyst.length >= 2);
      assert.ok(builder.length >= 3);
      assert.ok(saDet.length >= 2);
      assert.ok(puzzleLab.length >= 1);
      assert.ok(challenge.length >= 7);

      for (const q of [...hunter, ...extDet, ...isoMyst, ...builder, ...saDet, ...puzzleLab, ...challenge]) {
        assert.equal(q.hints.length, 3);
        if (q.inputMode === 'side-lengths-build') {
          // Reject degenerate (3,4,7)
          assert.equal(
            validateTrianglePropertyAnswer(q, JSON.stringify({ a: 3, b: 4, c: 7 })).isCorrect,
            false
          );
          const c = q.sideBuildConstraints!;
          const validTriplet = c.requireIsosceles
            ? { a: c.fixedA ?? 5, b: c.fixedA ?? 5, c: 6 }
            : c.requireScalene
            ? { a: c.fixedA ?? 8, b: 5, c: 6 }
            : { a: c.fixedA ?? 4, b: c.fixedB ?? 5, c: 7 };
          assert.equal(validateTrianglePropertyAnswer(q, JSON.stringify(validTriplet)).isCorrect, true);
        } else if (q.inputMode === 'multi-step') {
          assert.ok(q.steps && q.steps.length >= 2);
          for (const st of q.steps!) {
            assert.equal(
              validateTrianglePropertyStepAnswer(st, st.correctProperty, st.correctValue).isCorrect,
              true
            );
            if (st.acceptedProperties && st.acceptedProperties.length > 1) {
              assert.equal(
                validateTrianglePropertyStepAnswer(st, st.acceptedProperties[1], st.correctValue).isCorrect,
                true
              );
            }
          }
          assert.equal(validateTrianglePropertyAnswer(q, q.correctValue).isCorrect, true);
        } else {
          assert.equal(validateTrianglePropertyAnswer(q, q.correctValue).isCorrect, true);
        }
      }
    }

    // Specific check: interval rejects <= boundaries
    const intQ = generateTriangleBuilderQuestions('intermediate')[0];
    assert.equal(validateTrianglePropertyAnswer(intQ, '3 <= c <= 11').isCorrect, false);
    assert.equal(validateTrianglePropertyAnswer(intQ, '3 < c < 11').isCorrect, true);

    // Numeric strips degree/unit symbols cleanly
    const numQ = generateIsoscelesMysteryQuestions('beginner')[1]; // 9.5 cm
    assert.equal(validateTrianglePropertyAnswer(numQ, '9.5 cm').isCorrect, true);
  });

  it('enforces Stage 3 prerequisites, updates missing-angles & geometry-architect achievements, prevents duplicates, and preserves customState', () => {
    let bundle = makeTestBundle('p-prop-1', 'Maya');
    const stage3Node = WORLDS[0].nodes[2];
    const stage3Slots = getStagesForLevel(stage3Node);
    assert.equal(stage3Node.id, 'mm-03-triangle-properties');
    assert.ok(stage3Slots.every((s) => s.isImplemented === true));
    assert.equal(canExecuteLevelStage(stage3Node, stage3Slots[0], bundle.workspace.nodeProgress).allowed, false);

    // Complete Stage 1 and Stage 2 in prerequisite order
    bundle = processActivityCompletion(
      bundle,
      {
        completionEventId: 'p3-s1-pass',
        profileId: 'p-prop-1',
        worldId: 'math-mountain',
        levelId: 'mm-01-angles',
        activityId: 'mm-01-challenge',
        conceptId: 'geometry-foundations-challenge',
        activityType: 'geometry-problem',
        difficulty: 2,
        correctAnswers: 8,
        incorrectAnswers: 0,
        attempts: 8,
        status: 'completed',
        completedAt: '2026-11-30T11:00:00.000Z',
      },
      { completesLevel: true }
    ).nextState;

    bundle = processActivityCompletion(
      bundle,
      {
        completionEventId: 'p3-s2-pass',
        profileId: 'p-prop-1',
        worldId: 'math-mountain',
        levelId: 'mm-02-triangle-classification',
        activityId: 'mm-02-challenge',
        conceptId: 'triangle-classification',
        activityType: 'geometry-problem',
        difficulty: 2,
        correctAnswers: 8,
        incorrectAnswers: 1,
        attempts: 9,
        status: 'completed',
        completedAt: '2026-11-30T11:05:00.000Z',
      },
      { completesLevel: true }
    ).nextState;

    assert.equal(canExecuteLevelStage(stage3Node, stage3Slots[0], bundle.workspace.nodeProgress).allowed, true);

    // Triangle Angle Hunter + Exterior Angle Detective advance ach-angle-master (missing-angles)
    const hunterRes = processActivityCompletion(bundle, {
      completionEventId: 'p3-hunter-1',
      profileId: 'p-prop-1',
      worldId: 'math-mountain',
      levelId: 'mm-03-triangle-properties',
      activityId: 'mm-03-practice-triangle-angle-hunter-beginner',
      conceptId: 'missing-angles',
      activityType: 'geometry-problem',
      difficulty: 1,
      correctAnswers: 4,
      incorrectAnswers: 0,
      attempts: 4,
      status: 'completed',
      completedAt: '2026-11-30T11:10:00.000Z',
    });
    assert.equal(hunterRes.nextState.workspace.achievements['ach-angle-master'].currentCount, 4);
    bundle = hunterRes.nextState;

    // Duplicate completionEventId prevention
    const dupAttempt = processActivityCompletion(bundle, {
      completionEventId: 'p3-hunter-1',
      profileId: 'p-prop-1',
      worldId: 'math-mountain',
      levelId: 'mm-03-triangle-properties',
      activityId: 'mm-03-practice-triangle-angle-hunter-beginner',
      conceptId: 'missing-angles',
      activityType: 'geometry-problem',
      difficulty: 1,
      correctAnswers: 4,
      incorrectAnswers: 0,
      attempts: 4,
      status: 'completed',
      completedAt: '2026-11-30T11:11:00.000Z',
    });
    assert.equal(dupAttempt.outcome.duplicateEvent, true);
    assert.equal(dupAttempt.outcome.rewards.xpEarned, 0);

    // Triangle Builder (geometric-construction) advances ach-geometry-architect
    const builderRes = processActivityCompletion(bundle, {
      completionEventId: 'p3-builder-1',
      profileId: 'p-prop-1',
      worldId: 'math-mountain',
      levelId: 'mm-03-triangle-properties',
      activityId: 'mm-03-practice-triangle-builder-beginner',
      conceptId: 'triangle-inequality',
      activityType: 'geometric-construction',
      difficulty: 1,
      correctAnswers: 3,
      incorrectAnswers: 0,
      attempts: 3,
      status: 'completed',
      completedAt: '2026-11-30T11:12:00.000Z',
    });
    assert.equal(builderRes.nextState.workspace.achievements['ach-geometry-architect'].currentCount, 1);
    bundle = builderRes.nextState;

    // Passing Stage 3 Challenge unlocks Stage 04 (mm-04-altitudes-medians)
    const chalPass = processActivityCompletion(
      bundle,
      {
        completionEventId: 'p3-chal-pass',
        profileId: 'p-prop-1',
        worldId: 'math-mountain',
        levelId: 'mm-03-triangle-properties',
        activityId: 'mm-03-challenge',
        conceptId: 'triangle-properties',
        activityType: 'geometry-problem',
        difficulty: 2,
        correctAnswers: 7,
        incorrectAnswers: 1,
        attempts: 8,
        status: 'completed',
        completedAt: '2026-11-30T11:20:00.000Z',
      },
      { completesLevel: true }
    );
    assert.equal(chalPass.outcome.ok, true);
    assert.equal(chalPass.nextState.workspace.nodeProgress['mm-03-triangle-properties'].status, 'completed');
    assert.equal(chalPass.nextState.workspace.nodeProgress['mm-04-altitudes-medians'].status, 'available');
    assert.ok(chalPass.outcome.unlockedNextLevelIds.includes('mm-04-altitudes-medians'));

    // Session customState persistence (Explore properties lab + Geometry Puzzle Lab)
    const propSession: ActivitySessionRecord = {
      compositeId: 'p-prop-1::mm-03-explore-missions',
      profileId: 'p-prop-1',
      activityId: 'mm-03-explore-missions',
      worldId: 'math-mountain',
      levelId: 'mm-03-triangle-properties',
      stageType: 'explore',
      currentStepIndex: 2,
      difficulty: 'beginner',
      questionIds: TRIANGLE_PROPERTIES_EXPLORE_MISSIONS.map((m) => m.id),
      selectedAnswers: {},
      resultsByStep: { 'exp-prop-interior-straight': true },
      hintTiersUsed: {},
      attemptsByStep: {},
      completedMissionIds: ['exp-prop-interior-straight'],
      customState: {
        activeLab: 'inequality',
        ineqSides: { a: 3, b: 4, c: 7 },
      },
      completionEventId: 'p3-exp-1',
      activityType: 'geometric-construction',
      status: 'paused',
      startedAt: '2026-11-30T11:07:00.000Z',
      updatedAt: '2026-11-30T11:08:00.000Z',
    };

    const backup = serializeSingleProfileBackup(
      {
        ...chalPass.nextState.workspace,
        activitySessions: { [propSession.activityId]: propSession },
      },
      chalPass.nextState.processedCompletions
    );
    const inspected = inspectBackupPayload(backup, []);
    assert.equal(inspected.ok, true);
    if (inspected.ok) {
      const restored = inspected.bundles[0].activitySessions?.find(
        (s) => s.activityId === 'mm-03-explore-missions'
      );
      assert.equal((restored?.customState as { activeLab?: string } | undefined)?.activeLab, 'inequality');
      assert.deepEqual(
        (restored?.customState as { ineqSides?: { a: number; b: number; c: number } } | undefined)?.ineqSides,
        { a: 3, b: 4, c: 7 }
      );
    }
  });
});

describe('Phase 6A Special Triangle Lines & Interactive Geometric Constructions', () => {
  it('computes slope-free vector ops, projections, perpendicular feet, intersections, and handles degenerate inputs safely', () => {
    assert.deepEqual(computeMidpoint({ x: 10, y: 20 }, { x: 50, y: 80 }), { x: 30, y: 50 });

    // Near-zero vector normalization returns null rather than NaN
    assert.equal(vecNormalize({ x: 0, y: 0 }), null);
    assert.equal(vecNormalize({ x: 1e-9, y: -1e-9 }), null);

    // Vertical, horizontal, and inclined line perpendicular feet (no divide-by-zero on vertical!)
    const vertFoot = computePerpendicularFoot({ x: 80, y: 50 }, { x: 140, y: 20 }, { x: 140, y: 220 });
    assert.ok(vertFoot !== null);
    assert.ok(Math.abs(vertFoot.x - 140) < 1e-6 && Math.abs(vertFoot.y - 50) < 1e-6);

    const horizFoot = computePerpendicularFoot({ x: 75, y: 40 }, { x: 20, y: 180 }, { x: 260, y: 180 });
    assert.ok(horizFoot !== null);
    assert.ok(Math.abs(horizFoot.x - 75) < 1e-6 && Math.abs(horizFoot.y - 180) < 1e-6);

    const incProj = projectPointOntoLine({ x: 100, y: 40 }, { x: 40, y: 200 }, { x: 280, y: 120 });
    assert.ok(incProj !== null);
    assert.equal(
      areVectorsPerpendicular(
        { x: 100 - incProj.foot.x, y: 40 - incProj.foot.y },
        { x: 280 - 40, y: 120 - 200 },
        0.05
      ),
      true
    );

    // Line & segment intersections + parallel safe null
    const cross = intersectLines(
      { x: 0, y: 0 },
      { x: 100, y: 100 },
      { x: 0, y: 100 },
      { x: 100, y: 0 }
    );
    assert.ok(cross && Math.abs(cross.point.x - 50) < 1e-6 && Math.abs(cross.point.y - 50) < 1e-6);
    assert.equal(
      intersectLines({ x: 0, y: 10 }, { x: 100, y: 10 }, { x: 0, y: 50 }, { x: 100, y: 50 }),
      null
    );
    assert.equal(
      intersectSegments({ x: 0, y: 0 }, { x: 20, y: 20 }, { x: 50, y: 0 }, { x: 50, y: 100 }),
      null
    );

    // Degenerate triangle safety
    const degenerateTri: TriangleVertices = {
      a: { x: 50, y: 120 },
      b: { x: 150, y: 120 },
      c: { x: 260, y: 120 },
    };
    assert.equal(validateAltitudeConstruction(degenerateTri, 'A', { x: 50, y: 120 }, { x: 50, y: 180 }).valid, false);
    assert.equal(computeTriangleAreaFromCoordinates(degenerateTri).areaPx2, 0);
  });

  it('validates internal, coinciding right-leg, and external obtuse altitudes plus area invariance across all 3 bases', () => {
    // 1. Acute triangle: all 3 bases yield identical area = base * height / 2
    const acute = SPECIAL_LINES_PRESETS['acute-scalene'];
    const coordArea = computeTriangleAreaFromCoordinates(acute);
    for (const vKey of ['A', 'B', 'C'] as const) {
      const alt = computeTriangleAltitude(acute, vKey);
      assert.ok(alt !== null);
      assert.equal(alt.isExternal, false);
      const areaFromBaseHeight = computeTriangleAreaFromBaseHeight(alt.baseUnits, alt.heightUnits);
      assert.ok(Math.abs(areaFromBaseHeight - coordArea.areaUnits2) < 0.05);
      assert.equal(validateAltitudeConstruction(acute, vKey, alt.vertex, alt.foot).valid, true);
    }

    // 2. Right triangle (6-8-10, ∠B = 90°): altitude from A coincides with AB; from C coincides with CB; from B hits AC
    const right = SPECIAL_LINES_PRESETS['right-6-8-10'];
    const altA = computeTriangleAltitude(right, 'A');
    const altC = computeTriangleAltitude(right, 'C');
    const altB = computeTriangleAltitude(right, 'B');
    assert.ok(altA?.coincidesWithSide && altC?.coincidesWithSide);
    assert.ok(altB && !altB.coincidesWithSide && !altB.isExternal);
    assert.equal(validateAltitudeConstruction(right, 'A', right.a, right.b).valid, true);

    // 3. Obtuse triangle: external altitude from A drops onto BC extension (t < 0 or t > 1)
    const obtuse = SPECIAL_LINES_PRESETS['obtuse-external'];
    const extAlt = computeTriangleAltitude(obtuse, 'A');
    assert.ok(extAlt !== null && extAlt.isExternal && extAlt.extensionSegment !== null);
    assert.equal(validateAltitudeConstruction(obtuse, 'A', extAlt.vertex, extAlt.foot).valid, true);
    // Reject segment ending at midpoint when non-perpendicular
    const bcMid = computeMidpoint(obtuse.b, obtuse.c);
    assert.equal(validateAltitudeConstruction(obtuse, 'A', obtuse.a, bcMid).valid, false);
  });

  it('validates medians (vertex to exact midpoint) and equal sub-triangle areas across acute and obtuse triangles', () => {
    for (const key of ['acute-scalene', 'rotated-acute', 'obtuse-external'] as const) {
      const tri = SPECIAL_LINES_PRESETS[key];
      for (const vKey of ['A', 'B', 'C'] as const) {
        const med = computeTriangleMedian(tri, vKey);
        assert.ok(med !== null);
        assert.ok(Math.abs(med.subTriangle1AreaUnits2 - med.subTriangle2AreaUnits2) < 0.02);
        assert.equal(validateMedianConstruction(tri, vKey, med.vertex, med.midpoint).valid, true);
      }
      // Reject segment passing near triangle center that misses midpoint of BC
      const shiftedFoot = { x: (tri.b.x + tri.c.x) / 2 + 24, y: (tri.b.y + tri.c.y) / 2 };
      assert.equal(validateMedianConstruction(tri, 'A', tri.a, shiftedFoot).valid, false);
    }
  });

  it('validates internal angle bisectors, rejects external rays, verifies Angle Bisector Theorem, and validates perpendicular bisectors', () => {
    const tri = SPECIAL_LINES_PRESETS['rotated-acute'];
    for (const vKey of ['A', 'B', 'C'] as const) {
      const ab = computeInternalAngleBisector(tri, vKey);
      assert.ok(ab !== null);
      const deg1 = computeAngleBetweenVectorsDeg(
        { x: ab.intersectionPoint.x - ab.vertex.x, y: ab.intersectionPoint.y - ab.vertex.y },
        { x: ab.adj1.x - ab.vertex.x, y: ab.adj1.y - ab.vertex.y }
      )!;
      const deg2 = computeAngleBetweenVectorsDeg(
        { x: ab.intersectionPoint.x - ab.vertex.x, y: ab.intersectionPoint.y - ab.vertex.y },
        { x: ab.adj2.x - ab.vertex.x, y: ab.adj2.y - ab.vertex.y }
      )!;
      assert.ok(Math.abs(deg1 - deg2) < 0.05);
      assert.equal(validateAngleBisectorConstruction(tri, vKey, ab.vertex, ab.intersectionPoint).valid, true);
    }

    // Reject external ray (opposite direction from internal bisector)
    const abA = computeInternalAngleBisector(tri, 'A')!;
    const externalPt = {
      x: tri.a.x - (abA.intersectionPoint.x - tri.a.x),
      y: tri.a.y - (abA.intersectionPoint.y - tri.a.y),
    };
    assert.equal(validateAngleBisectorConstruction(tri, 'A', tri.a, externalPt).valid, false);

    // Angle Bisector Theorem numerical split: AB = 6, AC = 9, BC = 10 -> BD = 4, DC = 6
    const split = computeAngleBisectorTheoremSplit(6, 9, 10);
    assert.ok(Math.abs(split.segNearSide1 - 4) < 1e-6);
    assert.ok(Math.abs(split.segNearSide2 - 6) < 1e-6);

    // Perpendicular bisector tests
    const sideBC = getSideVertices(tri, 'BC');
    const pbBC = computeTrianglePerpendicularBisector(tri, 'BC')!;
    assert.equal(pbBC.passesThroughOppositeVertex, false);
    assert.equal(
      validatePerpendicularBisectorConstruction(sideBC.p1, sideBC.p2, pbBC.lineStart, pbBC.lineEnd, 'BC').valid,
      true
    );
    // Accept any two equivalent points along the same perpendicular bisector line
    const partialA = pbBC.midpoint;
    const partialB = {
      x: (pbBC.midpoint.x + pbBC.lineEnd.x) / 2,
      y: (pbBC.midpoint.y + pbBC.lineEnd.y) / 2,
    };
    assert.equal(
      validatePerpendicularBisectorConstruction(sideBC.p1, sideBC.p2, partialA, partialB, 'BC').valid,
      true
    );
    assert.equal(areLinesEquivalent(pbBC.lineStart, pbBC.lineEnd, partialA, partialB), true);

    // Equidistance theorem check for perpendicular bisector points
    assert.ok(Math.abs(vecDistance(pbBC.lineStart, sideBC.p1) - vecDistance(pbBC.lineStart, sideBC.p2)) < 0.05);

    // Reject perpendicular line missing midpoint
    const offMid = { x: sideBC.p1.x + 12, y: sideBC.p1.y + 4 };
    const offEnd = {
      x: offMid.x + (pbBC.lineEnd.x - pbBC.midpoint.x),
      y: offMid.y + (pbBC.lineEnd.y - pbBC.midpoint.y),
    };
    assert.equal(
      validatePerpendicularBisectorConstruction(sideBC.p1, sideBC.p2, offMid, offEnd, 'BC').valid,
      false
    );

    // Reject median-like line through midpoint that is NOT perpendicular
    assert.equal(
      validatePerpendicularBisectorConstruction(sideBC.p1, sideBC.p2, tri.a, pbBC.midpoint, 'BC').valid,
      false
    );
  });

  it('preserves altitudes, medians, angle bisectors, and perpendicular bisectors under rotation, reflection, translation, and scaling', () => {
    const base = SPECIAL_LINES_PRESETS['acute-scalene'];
    const baseAlt = computeTriangleAltitude(base, 'A')!;
    const baseMed = computeTriangleMedian(base, 'B')!;
    const baseAng = computeInternalAngleBisector(base, 'C')!;
    const basePb = computeTrianglePerpendicularBisector(base, 'BC')!;

    const transforms: Array<{ name: string; fn: (p: { x: number; y: number }) => { x: number; y: number } }> = [
      {
        name: 'translate',
        fn: (p) => ({ x: p.x + 25, y: p.y - 18 }),
      },
      {
        name: 'rotate37',
        fn: (p) => {
          const r = (37 * Math.PI) / 180;
          const cx = 180;
          const cy = 140;
          return {
            x: cx + (p.x - cx) * Math.cos(r) - (p.y - cy) * Math.sin(r),
            y: cy + (p.x - cx) * Math.sin(r) + (p.y - cy) * Math.cos(r),
          };
        },
      },
      {
        name: 'reflectX',
        fn: (p) => ({ x: 360 - p.x, y: p.y }),
      },
      {
        name: 'scale1.3',
        fn: (p) => ({ x: 180 + (p.x - 180) * 1.3, y: 140 + (p.y - 140) * 1.3 }),
      },
    ];

    for (const tr of transforms) {
      const tTri: TriangleVertices = { a: tr.fn(base.a), b: tr.fn(base.b), c: tr.fn(base.c) };
      assert.equal(validateAltitudeConstruction(tTri, 'A', tr.fn(baseAlt.vertex), tr.fn(baseAlt.foot)).valid, true);
      assert.equal(validateMedianConstruction(tTri, 'B', tr.fn(baseMed.vertex), tr.fn(baseMed.midpoint)).valid, true);
      assert.equal(
        validateAngleBisectorConstruction(tTri, 'C', tr.fn(baseAng.vertex), tr.fn(baseAng.intersectionPoint)).valid,
        true
      );
      const tBC = getSideVertices(tTri, 'BC');
      assert.equal(
        validatePerpendicularBisectorConstruction(
          tBC.p1,
          tBC.p2,
          tr.fn(basePb.lineStart),
          tr.fn(basePb.lineEnd),
          'BC'
        ).valid,
        true
      );
    }
  });

  it('classifies coinciding special lines on isosceles and equilateral triangles accurately', () => {
    const iso = SPECIAL_LINES_PRESETS.isosceles; // AB = AC
    const isoA = computeTriangleAltitude(iso, 'A')!;
    const rolesIsoA = classifySegmentInTriangle(iso, isoA.vertex, isoA.foot);
    assert.deepEqual(
      rolesIsoA.sort(),
      ['altitude', 'angle-bisector', 'median', 'perpendicular-bisector']
    );

    // From base vertex B in non-equilateral isosceles, altitude != median
    const isoAltB = computeTriangleAltitude(iso, 'B')!;
    const rolesIsoB = classifySegmentInTriangle(iso, isoAltB.vertex, isoAltB.foot);
    assert.deepEqual(rolesIsoB, ['altitude']);

    // Equilateral: all 4 coincide from every vertex
    const eq = SPECIAL_LINES_PRESETS.equilateral;
    for (const vKey of ['A', 'B', 'C'] as const) {
      const eqAlt = computeTriangleAltitude(eq, vKey)!;
      const rolesEq = classifySegmentInTriangle(eq, eqAlt.vertex, eqAlt.foot);
      assert.deepEqual(
        rolesEq.sort(),
        ['altitude', 'angle-bisector', 'median', 'perpendicular-bisector']
      );
    }

    // Multi-line construction validator accepts segments in any order and rejects empty submissions
    const multiTask = generateConstructionMasterQuestions('beginner')[0].constructionTask!;
    const verts = multiTask.initialVertices;
    const reqMedianA = computeTriangleMedian(verts, 'A')!;
    const reqAltitudeB = computeTriangleAltitude(verts, 'B')!;
    assert.equal(validateMultiConstructionTask(multiTask, [], verts).isComplete, false);
    assert.equal(
      validateMultiConstructionTask(
        multiTask,
        [
          { id: 'b1', p1: reqAltitudeB.vertex, p2: reqAltitudeB.foot, tool: 'altitude' },
          { id: 'm1', p1: reqMedianA.vertex, p2: reqMedianA.midpoint, tool: 'median' },
        ],
        verts
      ).isComplete,
      true
    );
  });

  it('validates all Stage 04 & Stage 05 Discover lessons, Explore missions, 8 mini-games across 3 tiers, and Challenges', () => {
    assert.equal(STAGE4_DISCOVER_LESSONS.length, 8);
    assert.equal(STAGE4_EXPLORE_MISSIONS.length, 4);
    assert.equal(STAGE5_DISCOVER_LESSONS.length, 8);
    assert.equal(STAGE5_EXPLORE_MISSIONS.length, 5);

    for (const lesson of [...STAGE4_DISCOVER_LESSONS, ...STAGE5_DISCOVER_LESSONS]) {
      assert.equal(lesson.checkQuestion.hints.length, 3);
      const res = validateSpecialLineQuestionAnswer(
        lesson.checkQuestion,
        lesson.checkQuestion.correctValue
      );
      assert.equal(res.validInput, true);
      assert.equal(res.isCorrect, true);
    }

    const tiers = ['beginner', 'intermediate', 'advanced'] as const;
    for (const tier of tiers) {
      const allQs = [
        ...generateAltitudeArchitectQuestions(tier),
        ...generateMedianBuilderQuestions(tier),
        ...generatePropertyDetectiveStage4Questions(tier),
        ...generateAngleSplitterQuestions(tier),
        ...generatePerpBisectorBuilderQuestions(tier),
        ...generateGeometryInvestigatorQuestions(tier),
        ...generateConstructionMasterQuestions(tier),
        ...generatePropertyDetectiveStage5Questions(tier),
        ...generateStage4ChallengeQuestions(tier),
        ...generateStage5ChallengeQuestions(tier),
      ];

      for (const q of allQs) {
        assert.equal(q.hints.length, 3);
        if (q.inputMode === 'special-line-construct' && q.constructionTask) {
          const verts = q.constructionTask.initialVertices;
          // Reject empty segments
          assert.equal(
            validateSpecialLineQuestionAnswer(q, JSON.stringify({ vertices: verts, segments: [] })).validInput,
            false
          );
          // Build exact satisfying segments for every requirement
          const segs = q.constructionTask.requirements.map((req, idx) => {
            if (req.kind === 'altitude') {
              const a = computeTriangleAltitude(verts, req.vertex ?? 'A')!;
              return { id: `ok-${idx}`, p1: a.vertex, p2: a.foot, tool: 'altitude' as const };
            }
            if (req.kind === 'median') {
              const m = computeTriangleMedian(verts, req.vertex ?? 'A')!;
              return { id: `ok-${idx}`, p1: m.vertex, p2: m.midpoint, tool: 'median' as const };
            }
            if (req.kind === 'angle-bisector') {
              const ab = computeInternalAngleBisector(verts, req.vertex ?? 'A')!;
              return {
                id: `ok-${idx}`,
                p1: ab.vertex,
                p2: ab.intersectionPoint,
                tool: 'angle-bisector' as const,
              };
            }
            const pb = computeTrianglePerpendicularBisector(verts, req.side ?? 'BC')!;
            return {
              id: `ok-${idx}`,
              p1: pb.lineStart,
              p2: pb.lineEnd,
              tool: 'perpendicular-bisector' as const,
            };
          });
          const res = validateSpecialLineQuestionAnswer(
            q,
            JSON.stringify({ vertices: verts, segments: segs })
          );
          assert.equal(res.validInput, true);
          assert.equal(res.isCorrect, true, `Expected construction pass for ${q.id}`);
        } else {
          const res = validateSpecialLineQuestionAnswer(q, q.correctValue);
          assert.equal(res.validInput, true, `Expected validInput for ${q.id}`);
          assert.equal(res.isCorrect, true, `Expected correct for ${q.id}`);
        }
      }
    }
  });

  it('enforces Stage 04 -> Stage 05 -> Stage 06 prerequisites, unlocks Median Master & Geometry Architect, prevents duplicates, and persists construction backups', () => {
    let bundle = makeTestBundle('p-sline-1', 'Nadia');
    const stage4Node = WORLDS[0].nodes[3]; // mm-04-altitudes-medians
    const stage5Node = WORLDS[0].nodes[4]; // mm-05-bisectors
    const stage6Node = WORLDS[0].nodes[5]; // mm-06-triangle-centers (Phase 6B Implemented)

    assert.equal(stage4Node.id, 'mm-04-altitudes-medians');
    assert.equal(stage5Node.id, 'mm-05-bisectors');
    assert.ok(getStagesForLevel(stage4Node).every((s) => s.isImplemented === true));
    assert.ok(getStagesForLevel(stage5Node).every((s) => s.isImplemented === true));
    assert.ok(getStagesForLevel(stage6Node).every((s) => s.isImplemented === true));

    // Stage 04 locked until Stages 01-03 complete
    assert.equal(
      canExecuteLevelStage(stage4Node, getStagesForLevel(stage4Node)[0], bundle.workspace.nodeProgress).allowed,
      false
    );

    const passStage = (
      eventId: string,
      levelId: string,
      activityId: string,
      conceptId: string
    ) => {
      bundle = processActivityCompletion(
        bundle,
        {
          completionEventId: eventId,
          profileId: 'p-sline-1',
          worldId: 'math-mountain',
          levelId,
          activityId,
          conceptId,
          activityType: 'geometry-problem',
          difficulty: 2,
          correctAnswers: 7,
          incorrectAnswers: 1,
          attempts: 8,
          status: 'completed',
          completedAt: '2026-11-30T12:00:00.000Z',
        },
        { completesLevel: true }
      ).nextState;
    };

    passStage('p6-s1', 'mm-01-angles', 'mm-01-challenge', 'geometry-foundations-challenge');
    passStage('p6-s2', 'mm-02-triangle-classification', 'mm-02-challenge', 'triangle-classification');
    passStage('p6-s3', 'mm-03-triangle-properties', 'mm-03-challenge', 'triangle-properties');

    assert.equal(
      canExecuteLevelStage(stage4Node, getStagesForLevel(stage4Node)[0], bundle.workspace.nodeProgress).allowed,
      true
    );
    assert.equal(
      canExecuteLevelStage(stage5Node, getStagesForLevel(stage5Node)[0], bundle.workspace.nodeProgress).allowed,
      false
    );

    // Median Builder (geometric-construction) unlocks ach-median-master and increments ach-geometry-architect
    const medRes = processActivityCompletion(bundle, {
      completionEventId: 'p6-med-build-1',
      profileId: 'p-sline-1',
      worldId: 'math-mountain',
      levelId: 'mm-04-altitudes-medians',
      activityId: 'mm-04-practice-median-builder-beginner',
      conceptId: 'medians',
      activityType: 'geometric-construction',
      difficulty: 1,
      correctAnswers: 4,
      incorrectAnswers: 0,
      attempts: 4,
      status: 'completed',
      completedAt: '2026-11-30T12:05:00.000Z',
    });
    assert.equal(medRes.nextState.workspace.achievements['ach-geometry-architect'].currentCount, 1);
    assert.ok(medRes.nextState.workspace.achievements['ach-median-master'].unlockedAt !== null);
    bundle = medRes.nextState;

    // Duplicate event protection
    const dupMed = processActivityCompletion(bundle, {
      completionEventId: 'p6-med-build-1',
      profileId: 'p-sline-1',
      worldId: 'math-mountain',
      levelId: 'mm-04-altitudes-medians',
      activityId: 'mm-04-practice-median-builder-beginner',
      conceptId: 'medians',
      activityType: 'geometric-construction',
      difficulty: 1,
      correctAnswers: 4,
      incorrectAnswers: 0,
      attempts: 4,
      status: 'completed',
      completedAt: '2026-11-30T12:06:00.000Z',
    });
    assert.equal(dupMed.outcome.duplicateEvent, true);
    assert.equal(dupMed.outcome.rewards.xpEarned, 0);

    // Pass Stage 04 Challenge -> unlocks Stage 05
    passStage('p6-s4', 'mm-04-altitudes-medians', 'mm-04-challenge', 'medians');
    assert.equal(
      canExecuteLevelStage(stage5Node, getStagesForLevel(stage5Node)[0], bundle.workspace.nodeProgress).allowed,
      true
    );

    // Pass Stage 05 Challenge -> unlocks Stage 06 (which is now playable in Phase 6B)
    passStage('p6-s5', 'mm-05-bisectors', 'mm-05-challenge', 'special-lines-comparison');
    assert.equal(bundle.workspace.nodeProgress['mm-06-triangle-centers'].status, 'available');
    assert.equal(
      canExecuteLevelStage(stage6Node, getStagesForLevel(stage6Node)[0], bundle.workspace.nodeProgress).allowed,
      true
    );

    // Verify customState construction session persists safely across backup round-trip
    const s5PracticeSession: ActivitySessionRecord = {
      compositeId: 'p-sline-1::mm-05-practice-construction-master-beginner',
      profileId: 'p-sline-1',
      activityId: 'mm-05-practice-construction-master-beginner',
      worldId: 'math-mountain',
      levelId: 'mm-05-bisectors',
      stageType: 'practice',
      miniGameId: 'construction-master',
      currentStepIndex: 1,
      difficulty: 'beginner',
      questionIds: ['con-master-beginner-1', 'con-master-beginner-2'],
      selectedAnswers: {},
      resultsByStep: {},
      hintTiersUsed: {},
      attemptsByStep: {},
      customState: {
        constructionDrafts: {
          'con-master-beginner-1': {
            vertices: SPECIAL_LINES_PRESETS['acute-scalene'],
            segments: [
              {
                id: 'seg-saved-1',
                p1: { x: 140, y: 50 },
                p2: { x: 140, y: 204 },
                tool: 'altitude',
              },
            ],
            draftSegment: { p1: { x: 80, y: 204 }, p2: { x: 215, y: 127 }, tool: 'median' },
          },
        },
      },
      completionEventId: 'p6-con-draft',
      activityType: 'geometric-construction',
      status: 'paused',
      startedAt: '2026-11-30T12:10:00.000Z',
      updatedAt: '2026-11-30T12:12:00.000Z',
    };

    const backup = serializeSingleProfileBackup(
      {
        ...bundle.workspace,
        activitySessions: { [s5PracticeSession.activityId]: s5PracticeSession },
      },
      bundle.processedCompletions
    );
    const inspected = inspectBackupPayload(backup, []);
    assert.equal(inspected.ok, true);
    if (inspected.ok) {
      const restored = inspected.bundles[0].activitySessions?.find(
        (s) => s.activityId === 'mm-05-practice-construction-master-beginner'
      );
      const drafts = (restored?.customState as { constructionDrafts?: Record<string, { segments?: unknown[] }> } | undefined)?.constructionDrafts;
      assert.equal(drafts?.['con-master-beginner-1']?.segments?.length, 1);
    }
  });
});

describe('Phase 6B — Renderer Registry Synchronization & Stage 06 Triangle Centers', () => {
  it('keeps curriculum stage availability strictly synchronized with StageActivityRouter registry', () => {
    const allNodes = WORLDS.flatMap((w) => w.nodes);
    const implementedNodeIds = allNodes
      .filter((node) => getStagesForLevel(node).some((slot) => slot.isImplemented))
      .map((node) => node.id);

    assert.deepEqual(
      [...implementedNodeIds].sort(),
      [...REGISTERED_STAGE_LEVEL_IDS].sort(),
      'Every implemented curriculum level must have a registered UI router'
    );

    for (const regId of REGISTERED_STAGE_LEVEL_IDS) {
      assert.equal(isStageRendererRegistered(regId), true);
      assert.ok(
        ['mm-', 'si-', 'wf-', 'mv-', 'sk-', 'fc-'].some((p) =>
          STAGE_RENDERER_META[regId].prefix.startsWith(p)
        )
      );
      const node = allNodes.find((n) => n.id === regId);
      assert.ok(node, `Registered level ${regId} must exist in WORLDS`);
      assert.ok(getStagesForLevel(node!).every((s) => s.isImplemented === true));
    }

    // All 6 worlds (37 total curriculum nodes) are active and implemented
    assert.equal(allNodes.length, 37);
    assert.ok(allNodes.every((n) => getStagesForLevel(n).every((s) => s.isImplemented === true)));
    const bossNode = WORLDS[0].nodes.find((n) => n.isBossBattle)!;
    assert.ok(getStagesForLevel(bossNode).every((s) => s.isImplemented === true));
  });

  it('computes exact analytical Centroid, Orthocenter, Circumcenter, Incenter & Euler line for 6-8-10 right triangle A=(0,0), B=(6,0), C=(0,8)', () => {
    const tri = { a: { x: 0, y: 0 }, b: { x: 6, y: 0 }, c: { x: 0, y: 8 } };
    const summary = computeTriangleCentersSummary(tri, 1);
    assert.equal(summary.isNonDegenerate, true);
    assert.equal(summary.angleClass, 'right');
    assert.ok(Math.abs(summary.areaUnits2 - 24) < 1e-6);

    // Centroid G = (2, 8/3)
    const g = computeCentroid(tri, 1)!;
    assert.ok(Math.abs(g.point.x - 2) < 1e-6);
    assert.ok(Math.abs(g.point.y - 8 / 3) < 1e-6);
    assert.equal(g.locationClass, 'inside');
    for (const seg of g.segments) {
      assert.ok(Math.abs(seg.ratioVGtoGM - 2) < 1e-4, `Expected 2:1 ratio on median from ${seg.vertexKey}`);
    }
    assert.equal(g.subdivisionTriangles.length, 6);
    for (const sub of g.subdivisionTriangles) {
      assert.ok(Math.abs(sub.areaUnits2 - 4) < 1e-5, `Expected each sub-triangle area = 4, got ${sub.areaUnits2}`);
    }

    // Orthocenter H = (0,0) (right-angle vertex A)
    const h = computeOrthocenter(tri, 1)!;
    assert.equal(h.locationClass, 'on-vertex');
    assert.equal(h.rightAngleVertex, 'A');
    assert.ok(Math.abs(h.point.x - 0) < 1e-6);
    assert.ok(Math.abs(h.point.y - 0) < 1e-6);

    // Circumcenter O = (3,4) (midpoint of hypotenuse BC), R = 5
    const o = computeCircumcenter(tri, 1)!;
    assert.equal(o.locationClass, 'on-hypotenuse-midpoint');
    assert.equal(o.hypotenuseSideKey, 'BC');
    assert.ok(Math.abs(o.center.x - 3) < 1e-6);
    assert.ok(Math.abs(o.center.y - 4) < 1e-6);
    assert.ok(Math.abs(o.radius - 5) < 1e-6);

    // Incenter I = (2,2), r = 2
    const inc = computeIncenter(tri, 1)!;
    assert.equal(inc.locationClass, 'inside');
    assert.ok(Math.abs(inc.center.x - 2) < 1e-6);
    assert.ok(Math.abs(inc.center.y - 2) < 1e-6);
    assert.ok(Math.abs(inc.inradius - 2) < 1e-6);
    assert.ok(Math.abs(inc.sideDistances.ab - 2) < 1e-6);
    assert.ok(Math.abs(inc.sideDistances.bc - 2) < 1e-6);
    assert.ok(Math.abs(inc.sideDistances.ca - 2) < 1e-6);

    // Euler line: H=(0,0), G=(2,8/3), O=(3,4) collinear with GH:GO = 2:1
    const euler = computeEulerLine(tri, 1)!;
    assert.equal(euler.defined, true);
    assert.ok(euler.collinearityResidual < 1e-6);
    assert.ok(Math.abs((euler.ratioGHtoGO ?? 0) - 2) < 1e-5);
  });

  it('verifies equilateral coincidence, isosceles symmetry, obtuse external centers, degenerate guard & circle construction tolerances', () => {
    // Analytical exact equilateral coincidence: G = H = O = I (< 1e-6) and Euler line undefined
    const exactEq = {
      a: { x: 100, y: 0 },
      b: { x: 0, y: 100 * Math.sqrt(3) },
      c: { x: 200, y: 100 * Math.sqrt(3) },
    };
    const exactEqSummary = computeTriangleCentersSummary(exactEq, 1);
    assert.equal(exactEqSummary.isEquilateral, true);
    assert.equal(exactEqSummary.eulerLine?.defined, false);
    assert.ok(vecDistance(exactEqSummary.centroid!.point, exactEqSummary.orthocenter!.point) < 1e-6);
    assert.ok(vecDistance(exactEqSummary.centroid!.point, exactEqSummary.circumcenter!.center) < 1e-6);
    assert.ok(vecDistance(exactEqSummary.centroid!.point, exactEqSummary.incenter!.center) < 1e-6);

    // Preset equilateral (< 0.05 px rounding)
    const eq = CENTERS_PRESETS.equilateral;
    const eqSummary = computeTriangleCentersSummary(eq, 25);
    assert.equal(eqSummary.isEquilateral, true);
    assert.equal(eqSummary.eulerLine?.defined, false);
    assert.ok(vecDistance(eqSummary.centroid!.point, eqSummary.orthocenter!.point) < 0.05);
    assert.ok(vecDistance(eqSummary.centroid!.point, eqSummary.circumcenter!.center) < 0.05);
    assert.ok(vecDistance(eqSummary.centroid!.point, eqSummary.incenter!.center) < 0.05);

    // Isosceles collinearity on symmetry axis
    const iso = CENTERS_PRESETS.isosceles;
    const isoSummary = computeTriangleCentersSummary(iso, 25);
    assert.equal(isoSummary.isIsosceles, true);
    assert.ok(isoSummary.eulerLine?.defined);
    assert.ok((isoSummary.eulerLine?.incenterDistanceToEulerLine ?? 99) < 0.05);

    // Obtuse triangle: H and O outside, G and I inside
    const obt = CENTERS_PRESETS['obtuse-external'];
    const obtSummary = computeTriangleCentersSummary(obt, 25);
    assert.equal(obtSummary.angleClass, 'obtuse');
    assert.equal(obtSummary.centroid?.locationClass, 'inside');
    assert.equal(obtSummary.incenter?.locationClass, 'inside');
    assert.equal(obtSummary.orthocenter?.locationClass, 'outside');
    assert.equal(obtSummary.circumcenter?.locationClass, 'outside');
    assert.equal(classifyPointInTriangle(obtSummary.orthocenter!.point, obt).location, 'outside');
    assert.equal(classifyPointInTriangle(obtSummary.circumcenter!.center, obt).location, 'outside');

    // Degenerate collinear guard
    assert.equal(
      isTriangleNonDegenerate({ a: { x: 0, y: 0 }, b: { x: 100, y: 0 }, c: { x: 250, y: 0 } }),
      false
    );

    // Tolerance boundary checks for center marker & circumcircle / incircle validators
    const acute = CENTERS_PRESETS['acute-scalene'];
    const exactG = computeCentroid(acute, 25)!.point;
    assert.equal(validateCenterPointPlacement(acute, 'centroid', exactG).valid, true);
    assert.equal(
      validateCenterPointPlacement(acute, 'centroid', {
        x: exactG.x + CENTERS_TOLERANCES.centerPointSnapPx + 5,
        y: exactG.y,
      }).valid,
      false
    );

    const exactO = computeCircumcenter(acute, 25)!;
    assert.equal(
      validateCircumcircleConstruction(acute, exactO.center, exactO.radius * 25).valid,
      true
    );
    assert.equal(
      validateCircumcircleConstruction(acute, exactO.center, exactO.radius * 25 + 30).valid,
      false
    );

    const exactI = computeIncenter(acute, 25)!;
    assert.equal(
      validateIncircleConstruction(acute, exactI.center, exactI.inradius * 25).valid,
      true
    );
    assert.equal(
      validateIncircleConstruction(acute, exactI.center, exactI.inradius * 25 + 24).valid,
      false
    );
  });

  it('validates all 8 Stage 06 Discover lessons, 5 Explore missions, 7 mini-games across 3 tiers, and Challenge decks (keeping Euler optional)', () => {
    assert.equal(CENTERS_DISCOVER_LESSONS.length, 8);
    assert.equal(CENTERS_EXPLORE_MISSIONS.length, 5);
    assert.equal(CENTERS_DISCOVER_LESSONS[7].conceptId, 'euler-line');

    for (const lesson of CENTERS_DISCOVER_LESSONS) {
      assert.equal(lesson.checkQuestion.hints.length, 3);
      const res = validateCenterQuestionAnswer(lesson.checkQuestion, lesson.checkQuestion.correctValue);
      assert.equal(res.validInput, true);
      assert.equal(res.isCorrect, true);
    }

    const tiers = ['beginner', 'intermediate', 'advanced'] as const;
    for (const tier of tiers) {
      const qs = [
        ...generateCentroidHunterQuestions(tier),
        ...generateOrthocenterExplorerQuestions(tier),
        ...generateCircumcircleBuilderQuestions(tier),
        ...generateIncircleBuilderQuestions(tier),
        ...generateCenterDetectiveQuestions(tier),
        ...generateBalancePointQuestions(tier),
        ...generateCenterConstructionMasterQuestions(tier),
        ...generateStage6ChallengeQuestions(tier),
      ];

      if (tier === 'beginner' || tier === 'intermediate') {
        const chal = generateStage6ChallengeQuestions(tier);
        assert.equal(
          chal.some((q) => q.conceptId === 'euler-line'),
          false,
          `Euler line must stay optional and not block ${tier} Stage 06 Challenge`
        );
      }

      for (const q of qs) {
        assert.equal(q.hints.length, 3);
        if (q.inputMode === 'center-construct' && q.constructionTask) {
          const verts = q.constructionTask.initialVertices;
          // Reject empty construction payload
          assert.equal(
            validateCenterQuestionAnswer(q, JSON.stringify({ vertices: verts, segments: [] })).validInput,
            false
          );

          const segments = (q.constructionTask.requiredLines ?? []).map((req, idx) => {
            if (req.kind === 'altitude') {
              const a = computeTriangleAltitude(verts, req.vertex ?? (['A', 'B', 'C'][idx % 3] as 'A' | 'B' | 'C'))!;
              return { id: `c-seg-${idx}`, p1: a.vertex, p2: a.foot, tool: 'altitude' as const };
            }
            if (req.kind === 'median') {
              const m = computeTriangleMedian(verts, req.vertex ?? (['A', 'B', 'C'][idx % 3] as 'A' | 'B' | 'C'))!;
              return { id: `c-seg-${idx}`, p1: m.vertex, p2: m.midpoint, tool: 'median' as const };
            }
            if (req.kind === 'angle-bisector') {
              const ab = computeInternalAngleBisector(verts, req.vertex ?? (['A', 'B', 'C'][idx % 3] as 'A' | 'B' | 'C'))!;
              return {
                id: `c-seg-${idx}`,
                p1: ab.vertex,
                p2: ab.intersectionPoint,
                tool: 'angle-bisector' as const,
              };
            }
            const side = req.side ?? (['AB', 'BC', 'CA'][idx % 3] as 'AB' | 'BC' | 'CA');
            const pb = computeTrianglePerpendicularBisector(verts, side)!;
            return {
              id: `c-seg-${idx}`,
              p1: pb.lineStart,
              p2: pb.lineEnd,
              tool: 'perpendicular-bisector' as const,
            };
          });

          const placedPoint = q.constructionTask.requireCenterPoint
            ? q.constructionTask.requireCenterPoint === 'centroid'
              ? computeCentroid(verts, 25)!.point
              : q.constructionTask.requireCenterPoint === 'orthocenter'
              ? computeOrthocenter(verts, 25)!.point
              : q.constructionTask.requireCenterPoint === 'circumcenter'
              ? computeCircumcenter(verts, 25)!.center
              : computeIncenter(verts, 25)!.center
            : null;

          const circle = q.constructionTask.requireCircumcircle
            ? (() => {
                const c = computeCircumcenter(verts, 25)!;
                return { center: c.center, radiusPx: c.radius * 25 };
              })()
            : q.constructionTask.requireIncircle
            ? (() => {
                const inc = computeIncenter(verts, 25)!;
                return { center: inc.center, radiusPx: inc.inradius * 25 };
              })()
            : null;

          const res = validateCenterQuestionAnswer(
            q,
            JSON.stringify({ vertices: verts, segments, placedPoint, circle })
          );
          assert.equal(res.validInput, true);
          assert.equal(res.isCorrect, true, `Expected valid center construction for ${q.id}: ${res.feedbackBody}`);
        } else {
          const res = validateCenterQuestionAnswer(q, q.correctValue);
          assert.equal(res.validInput, true);
          assert.equal(res.isCorrect, true, `Expected correct answer for ${q.id}`);
        }
      }
    }
  });

  it('unlocks Stage 07 when Stage 06 Challenge passes (>=70%), increments ach-geometry-architect, and keeps Stage 07 Coming Soon until Phase 7A', () => {
    let bundle = makeTestBundle('p-s6-unlock', 'Sora');
    const stage6Node = WORLDS[0].nodes[5];
    const stage7Node = WORLDS[0].nodes[6];
    assert.equal(stage6Node.id, 'mm-06-triangle-centers');
    assert.equal(stage7Node.id, 'mm-07-congruence');

    const pass = (eventId: string, levelId: string, activityId: string, conceptId: string) => {
      bundle = processActivityCompletion(
        bundle,
        {
          completionEventId: eventId,
          profileId: 'p-s6-unlock',
          worldId: 'math-mountain',
          levelId,
          activityId,
          conceptId,
          activityType: 'geometry-problem',
          difficulty: 2,
          correctAnswers: 7,
          incorrectAnswers: 1,
          attempts: 8,
          status: 'completed',
          completedAt: '2026-11-30T13:00:00.000Z',
        },
        { completesLevel: true }
      ).nextState;
    };

    pass('p6b-s1', 'mm-01-angles', 'mm-01-challenge', 'geometry-foundations-challenge');
    pass('p6b-s2', 'mm-02-triangle-classification', 'mm-02-challenge', 'triangle-classification');
    pass('p6b-s3', 'mm-03-triangle-properties', 'mm-03-challenge', 'triangle-properties');
    pass('p6b-s4', 'mm-04-altitudes-medians', 'mm-04-challenge', 'medians');
    pass('p6b-s5', 'mm-05-bisectors', 'mm-05-challenge', 'special-lines-comparison');

    const ccBuild = processActivityCompletion(bundle, {
      completionEventId: 'p6b-cc-build',
      profileId: 'p-s6-unlock',
      worldId: 'math-mountain',
      levelId: 'mm-06-triangle-centers',
      activityId: 'mm-06-practice-circumcircle-builder-beginner',
      conceptId: 'circumcenter',
      activityType: 'geometric-construction',
      difficulty: 1,
      correctAnswers: 3,
      incorrectAnswers: 0,
      attempts: 3,
      status: 'completed',
      completedAt: '2026-11-30T13:02:00.000Z',
    });
    assert.equal(ccBuild.nextState.workspace.achievements['ach-geometry-architect'].currentCount, 1);
    bundle = ccBuild.nextState;

    // Pass Stage 06 Challenge -> completes Stage 06 and unlocks Stage 07
    pass('p6b-s6', 'mm-06-triangle-centers', 'mm-06-challenge', 'triangle-centers-comparison');
    assert.equal(bundle.workspace.nodeProgress['mm-06-triangle-centers'].status, 'completed');
    assert.equal(bundle.workspace.nodeProgress['mm-07-congruence'].status, 'available');

    // Stage 07 is now playable in Phase 7A (while Stage 08 waits for Phase 7B)
    assert.equal(
      canExecuteLevelStage(stage7Node, getStagesForLevel(stage7Node)[0], bundle.workspace.nodeProgress).allowed,
      true
    );
  });
});

describe('Phase 7A — Stage 07 Triangle Congruence (v0.7.0)', () => {
  it('handles analytical Cases A–E: rigid congruence vs 6-8-10 scaling, AAA rejection, SAS 5/7/60°, RHS 10/6->8, and SSA 30°/7/10 two-solution ambiguity', () => {
    // Case A: 3-4-5 rigid congruence across translate, rotate, reflect vs 6-8-10 rejection
    const base345 = CONGRUENCE_PRESETS['right-345'];
    const moved345 = applyRigidTransform(base345, {
      dx: 75,
      dy: -30,
      rotationDeg: 112,
      reflectX: true,
    });
    assert.equal(areTrianglesCongruent(base345, moved345), true);
    assert.equal(areTrianglesCongruent(base345, CONGRUENCE_PRESETS['scaled-6810']), false);

    // Superposition check verifies reverse rigid transform snaps back within tolerance
    const supOk = validateSuperpositionOverlap(moved345, base345, {
      dx: 75,
      dy: -30,
      rotationDeg: 112,
      reflectX: true,
    });
    assert.equal(supOk.aligned, true);
    assert.ok(supOk.maxVertexErrorPx < 1e-4);

    // Case B: AAA (50-60-70) insufficient for congruence
    const aaaEval = evaluateCongruenceCriterionFromEvidence({
      sidesMatched: 0,
      anglesMatched: 3,
    });
    assert.equal(aaaEval.congruent, false);
    assert.equal(aaaEval.criterion, 'insufficient');

    // Case C: SAS 5, 60°, 7 reconstructor & criterion vs non-included SSA
    const sasTri = reconstructTriangleSAS(5, 60, 7, { x: 0, y: 0 }, 1)!;
    const sasMetrics = getTriangleSideAngleMetrics(sasTri);
    assert.ok(Math.abs(sasMetrics.angles[0] - 60) < 1e-4);
    assert.ok(Math.abs(sasMetrics.sides[2] - 5) < 1e-4);
    assert.ok(Math.abs(sasMetrics.sides[1] - 7) < 1e-4);
    assert.equal(
      evaluateCongruenceCriterionFromEvidence({
        sidesMatched: 2,
        anglesMatched: 1,
        angleIsIncludedBetweenTwoSides: true,
      }).criterion,
      'SAS'
    );
    assert.equal(
      evaluateCongruenceCriterionFromEvidence({
        sidesMatched: 2,
        anglesMatched: 1,
        angleIsIncludedBetweenTwoSides: false,
      }).congruent,
      false
    );

    // Case D: RHS hypotenuse 10, leg 6 -> other leg = 8
    const rhsTri = reconstructTriangleRHS(10, 6, { x: 0, y: 0 }, 1)!;
    const rhsMetrics = getTriangleSideAngleMetrics(rhsTri);
    const sortedRhsSides = [...rhsMetrics.sides].sort((a, b) => a - b);
    assert.ok(Math.abs(sortedRhsSides[0] - 6) < 1e-5);
    assert.ok(Math.abs(sortedRhsSides[1] - 8) < 1e-5);
    assert.ok(Math.abs(sortedRhsSides[2] - 10) < 1e-5);
    assert.equal(
      evaluateCongruenceCriterionFromEvidence({
        sidesMatched: 2,
        anglesMatched: 1,
        isRightTriangleWithHypotenuseAndLeg: true,
      }).criterion,
      'RHS'
    );

    // Also verify SSS, ASA, AAS valid reconstructions & invalid degenerate rejections
    assert.ok(reconstructTriangleSSS(5, 7, 9));
    assert.equal(reconstructTriangleSSS(2, 3, 6), null);
    assert.ok(reconstructTriangleASA(45, 8, 70));
    assert.equal(reconstructTriangleASA(100, 8, 90), null);
    assert.ok(reconstructTriangleAAS(40, 75, 10));

    // Case E: SSA ambiguous two-solution hinge (A=30°, a=7, b=10)
    const ssa = reconstructTriangleSSA(30, 7, 10, { x: 0, y: 0 }, 1);
    assert.equal(ssa.status, 'ambiguous-two');
    assert.equal(ssa.solutions.length, 2);
    assert.equal(areTrianglesCongruent(ssa.solutions[0], ssa.solutions[1]), false);
    assert.ok(Math.abs(ssa.thirdSideUnits[0] - (5 * Math.sqrt(3) + Math.sqrt(24))) < 1e-4);
    assert.ok(Math.abs(ssa.thirdSideUnits[1] - (5 * Math.sqrt(3) - Math.sqrt(24))) < 1e-4);
  });

  it('handles Case F (equilateral 6 correspondences & isosceles 2 correspondences) and Case G (all Stage 07 lessons, 8 mini-games x 3 tiers, Challenges, equivalence & proof guard)', () => {
    // Case F: Equilateral has 6 correspondences, Isosceles has 2, Scalene has 1
    const eqPerms = findValidVertexCorrespondences(
      CONGRUENCE_PRESETS.equilateral,
      CONGRUENCE_PRESETS.equilateral
    );
    assert.equal(eqPerms.length, 6);

    const isoPerms = findValidVertexCorrespondences(
      CONGRUENCE_PRESETS['isosceles-acute'],
      CONGRUENCE_PRESETS['isosceles-acute']
    );
    assert.equal(isoPerms.length, 2);
    const isoNames = isoPerms.map((p) => formatTargetLabelTriple(['P', 'Q', 'R'], p));
    assert.ok(isoNames.includes('PQR'));
    assert.ok(isoNames.includes('PRQ'));

    const scalenePerms = findValidVertexCorrespondences(
      CONGRUENCE_PRESETS['right-345'],
      CONGRUENCE_PRESETS['right-345-reflected']
    );
    assert.equal(scalenePerms.length, 1);

    // Case G: Validate all 10 Discover lessons, 3 Explore missions, 8 mini-games x 3 tiers, Challenge x 3 tiers
    assert.equal(CONGRUENCE_DISCOVER_LESSONS.length, 10);
    assert.equal(CONGRUENCE_EXPLORE_MISSIONS.length, 3);

    for (const lesson of CONGRUENCE_DISCOVER_LESSONS) {
      assert.equal(lesson.checkQuestion.hints.length, 3);
      const res = validateCongruenceQuestionAnswer(
        lesson.checkQuestion,
        lesson.checkQuestion.correctValue
      );
      assert.equal(res.validInput, true);
      assert.equal(res.isCorrect, true);
    }

    const tiers = ['beginner', 'intermediate', 'advanced'] as const;
    for (const tier of tiers) {
      const qs = [
        ...generateTriangleTwinQuestions(tier),
        ...generateSuperpositionQuestions(tier),
        ...generateCongruenceDetectiveQuestions(tier),
        ...generateTriangleReplicaQuestions(tier),
        ...generateCorrespondenceQuestQuestions(tier),
        ...generateFalseEvidenceQuestions(tier),
        ...generateCongruencePuzzleQuestions(tier),
        ...generateReasoningMasterQuestions(tier),
        ...generateStage7ChallengeQuestions(tier),
      ];

      for (const q of qs) {
        assert.equal(q.hints.length, 3);
        if (q.inputMode === 'superposition-align' && q.superpositionConfig) {
          // Reject empty & misaligned
          assert.equal(validateCongruenceQuestionAnswer(q, '').validInput, false);
          assert.equal(
            validateCongruenceQuestionAnswer(
              q,
              JSON.stringify({ dx: 0, dy: 0, rotationDeg: 0, reflectX: false })
            ).isCorrect,
            false
          );
          // Match exact target vertices via solved transform
          const solved =
            q.id.includes('s7-sup-b1')
              ? { dx: -90, dy: 40, rotationDeg: 0, reflectX: false }
              : q.id.includes('s7-sup-b2')
              ? { dx: -70, dy: 20, rotationDeg: -90, reflectX: false }
              : q.id.includes('s7-sup-i1')
              ? { dx: -85, dy: 15, rotationDeg: 0, reflectX: true }
              : { dx: -60, dy: 25, rotationDeg: 45, reflectX: true };
          const res = validateCongruenceQuestionAnswer(q, JSON.stringify(solved));
          assert.equal(res.validInput, true);
          assert.equal(res.isCorrect, true, `Expected superposition pass for ${q.id}: ${res.feedbackBody}`);
        } else if (q.inputMode === 'triangle-replica' && q.replicaConfig) {
          assert.equal(
            validateCongruenceQuestionAnswer(
              q,
              JSON.stringify(CONGRUENCE_PRESETS['scaled-6810'])
            ).isCorrect,
            false
          );
          const rotatedReplica = applyRigidTransform(q.replicaConfig.referenceVertices, {
            dx: 12,
            dy: -8,
            rotationDeg: 35,
            reflectX: true,
          });
          const res = validateCongruenceQuestionAnswer(q, JSON.stringify(rotatedReplica));
          assert.equal(res.validInput, true);
          assert.equal(res.isCorrect, true, `Expected replica pass for ${q.id}`);
        } else if (q.inputMode === 'reasoning-steps' && q.reasoningSteps) {
          const validPayload = Object.fromEntries(
            q.reasoningSteps.map((s) => [s.id, s.correctValue])
          );
          const res = validateCongruenceQuestionAnswer(q, JSON.stringify(validPayload));
          assert.equal(res.validInput, true);
          assert.equal(res.isCorrect, true, `Expected reasoning chain pass for ${q.id}`);

          // Verify alternative valid path on s7-rm-a1 (AAS instead of ASA)
          if (q.id.includes('s7-rm-a1')) {
            const altRes = validateCongruenceQuestionAnswer(
              q,
              JSON.stringify({
                'step-1': 'alt-int-a-c',
                'step-2': 'vert-e',
                'step-3': 'AAS',
              })
            );
            assert.equal(altRes.isCorrect, true);
          }
        } else {
          const res = validateCongruenceQuestionAnswer(q, q.correctValue);
          assert.equal(res.validInput, true);
          assert.equal(res.isCorrect, true, `Expected pass for ${q.id}`);
        }
      }
    }

    // Progression & proof-achievement guard: Reasoning Master uses 'geometry-problem', NOT 'mathematical-proof'
    let bundle = makeTestBundle('p-s7-prog', 'Kai');
    const pass = (eventId: string, levelId: string, activityId: string, conceptId: string) => {
      bundle = processActivityCompletion(
        bundle,
        {
          completionEventId: eventId,
          profileId: 'p-s7-prog',
          worldId: 'math-mountain',
          levelId,
          activityId,
          conceptId,
          activityType: 'geometry-problem',
          difficulty: 2,
          correctAnswers: 7,
          incorrectAnswers: 1,
          attempts: 8,
          status: 'completed',
          completedAt: '2026-11-30T13:15:00.000Z',
        },
        { completesLevel: true }
      ).nextState;
    };

    pass('p7-s1', 'mm-01-angles', 'mm-01-challenge', 'geometry-foundations-challenge');
    pass('p7-s2', 'mm-02-triangle-classification', 'mm-02-challenge', 'triangle-classification');
    pass('p7-s3', 'mm-03-triangle-properties', 'mm-03-challenge', 'triangle-properties');
    pass('p7-s4', 'mm-04-altitudes-medians', 'mm-04-challenge', 'medians');
    pass('p7-s5', 'mm-05-bisectors', 'mm-05-challenge', 'special-lines-comparison');
    pass('p7-s6', 'mm-06-triangle-centers', 'mm-06-challenge', 'triangle-centers-comparison');

    // Complete Reasoning Master as geometry-problem -> ach-proof-detective stays 0!
    bundle = processActivityCompletion(bundle, {
      completionEventId: 'p7-rm-1',
      profileId: 'p-s7-prog',
      worldId: 'math-mountain',
      levelId: 'mm-07-congruence',
      activityId: 'mm-07-practice-reasoning-master-beginner',
      conceptId: 'cpctc-reasoning',
      activityType: 'geometry-problem',
      difficulty: 1,
      correctAnswers: 3,
      incorrectAnswers: 0,
      attempts: 3,
      status: 'completed',
      completedAt: '2026-11-30T13:16:00.000Z',
    }).nextState;
    assert.equal(bundle.workspace.achievements['ach-proof-detective'].currentCount, 0);

    // Complete Triangle Replica as geometric-construction -> increments ach-geometry-architect
    bundle = processActivityCompletion(bundle, {
      completionEventId: 'p7-rep-1',
      profileId: 'p-s7-prog',
      worldId: 'math-mountain',
      levelId: 'mm-07-congruence',
      activityId: 'mm-07-practice-triangle-replica-beginner',
      conceptId: 'congruence-sss',
      activityType: 'geometric-construction',
      difficulty: 1,
      correctAnswers: 3,
      incorrectAnswers: 0,
      attempts: 3,
      status: 'completed',
      completedAt: '2026-11-30T13:17:00.000Z',
    }).nextState;
    assert.equal(bundle.workspace.achievements['ach-geometry-architect'].currentCount, 1);

    // Pass Stage 07 Challenge -> unlocks Stage 08 (mm-08-similarity)
    pass('p7-s7', 'mm-07-congruence', 'mm-07-challenge', 'cpctc-reasoning');
    assert.equal(bundle.workspace.nodeProgress['mm-07-congruence'].status, 'completed');
    assert.equal(bundle.workspace.nodeProgress['mm-08-similarity'].status, 'available');
  });
});

describe('Phase 7B — Stage 08 Triangle Similarity (v0.7.1)', () => {
  it('handles analytical Cases A–E: 3-4-5 vs 6-8-10 scaling & non-congruence, AA 50-60-70, SSS 4-5-6 vs 6-7.5-9 vs 6-8-11, SAS vs SSA, and perimeter k vs area k²', () => {
    // Case A: 3-4-5 vs 6-8-10 (similar k = 2 & inverse 0.5, NOT congruent)
    const t345 = reconstructTriangleSSS(4, 5, 3, { x: 0, y: 0 }, 10)!;
    const t6810 = scaleTriangleByFactor(t345, 2)!;
    const simA = areTrianglesSimilar(t345, t6810);
    assert.equal(simA.similar, true);
    assert.equal(simA.isCongruent, false);
    assert.ok(Math.abs((simA.scaleFactor ?? 0) - 2) < 1e-4);
    assert.ok(Math.abs((simA.inverseScaleFactor ?? 0) - 0.5) < 1e-4);
    assert.equal(areTrianglesCongruent(t345, t6810), false);

    // Case B: AA 50-60-70 similarity
    const aaYes = checkAASimilarity([50, 60], [50, 70]);
    assert.equal(aaYes.similar, true);
    const aaNo = checkAASimilarity([50, 60], [50, 55]);
    assert.equal(aaNo.similar, false);

    // Case C: SSS 4-5-6 vs 6-7.5-9 (k = 1.5) vs mismatched 3-4-5 vs 6-8-11
    const sssOk = checkSSSimilarity([4, 5, 6], [6, 7.5, 9]);
    assert.equal(sssOk.similar, true);
    assert.ok(Math.abs((sssOk.scaleFactor ?? 0) - 1.5) < 1e-4);
    assert.ok(Math.abs((sssOk.inverseScaleFactor ?? 0) - 2 / 3) < 1e-4);

    const sssFail = checkSSSimilarity([3, 4, 5], [6, 8, 11]);
    assert.equal(sssFail.similar, false);

    // Case D: SAS included angle similarity vs non-included SSA failure
    const sasOk = checkSASSimilarity(6, 42, 9, 4, 42, 6);
    assert.equal(sasOk.similar, true);
    assert.ok(Math.abs((sasOk.scaleFactor ?? 0) - 2 / 3) < 1e-4);

    assert.equal(
      evaluateSimilarityCriterionFromEvidence({
        equalAnglesCount: 1,
        proportionalSidePairsCount: 2,
        angleIsIncludedBetweenProportionalSides: false,
      }).similar,
      false
    );

    // Case E: Perimeter scales by k = 3, Area scales by k^2 = 9
    const pa = computeScaledPerimeterAndArea(12, 6, 3);
    assert.equal(pa.perimeterRatio, 3);
    assert.equal(pa.areaRatio, 9);
    assert.equal(pa.scaledPerimeter, 36);
    assert.equal(pa.scaledArea, 54);
  });

  it('handles analytical Cases F–J: parallel split DE || BC vs tilt, shadow height 6/4 = h/12 -> 18 ft, congruence k=1, non-uniform stretch rejection & degenerate guard', () => {
    // Case F: Parallel split AD=4, DB=6 (t=0.4) -> AD/DB = AE/EC = 2/3, DE/BC = 0.4; tilt breaks equality
    const par = computeParallelSplitGeometry(SIMILARITY_PRESETS.parallelHost, 0.4, 0);
    assert.equal(par.isParallel, true);
    assert.equal(par.trianglesSimilar, true);
    assert.ok(Math.abs(par.ratioADtoDB - par.ratioAEtoEC) < 1e-6);
    assert.ok(Math.abs(par.ratioDEtoBC - 0.4) < 1e-6);
    // Solving EC from AD=4, DB=6, AE=6 => EC = 9
    assert.ok(Math.abs((6 * 6) / 4 - 9) < 1e-6);

    const tilted = computeParallelSplitGeometry(SIMILARITY_PRESETS.parallelHost, 0.4, 0.14);
    assert.equal(tilted.isParallel, false);
    assert.equal(tilted.trianglesSimilar, false);
    assert.ok(Math.abs(tilted.ratioADtoDB - tilted.ratioAEtoEC) > 0.1);

    // Case G: Indirect shadow measurement 6 ft / 4 ft = h / 12 ft -> 18 ft
    assert.equal(solveIndirectShadowHeight(6, 4, 12), 18);
    assert.equal(solveIndirectShadowHeight(6, 0, 12), null);

    // Case H: Congruence k = 1 special case of similarity & vertex correspondence counts
    const triA = reconstructTriangleSSS(4, 5, 3, { x: 0, y: 0 }, 10)!;
    const simCong = areTrianglesSimilar(triA, triA);
    assert.equal(simCong.similar, true);
    assert.equal(simCong.isCongruent, true);
    assert.ok(Math.abs((simCong.scaleFactor ?? 0) - 1) < 1e-6);
    assert.equal(
      evaluateSimilarityCriterionFromEvidence({
        equalAnglesCount: 2,
        proportionalSidePairsCount: 3,
        scaleFactorIfKnown: 1,
      }).criterion,
      'congruent-k1'
    );
    assert.equal(
      findSimilarVertexCorrespondences(CONGRUENCE_PRESETS.equilateral, CONGRUENCE_PRESETS.equilateral)
        .length,
      6
    );

    // Case I: Non-uniform stretch (kx=1.8, ky=1.0) destroys similarity
    const stretched = stretchTriangleNonUniform(triA, 1.8, 1.0)!;
    assert.equal(areTrianglesSimilar(triA, stretched).similar, false);

    // Case J: Degenerate rejection + fraction/ratio parser
    const flatTri: TriangleVertices = {
      a: { x: 0, y: 0 },
      b: { x: 50, y: 0 },
      c: { x: 100, y: 0 },
    };
    assert.equal(scaleTriangleByFactor(flatTri, 2), null);
    assert.equal(areTrianglesSimilar(flatTri, triA).similar, false);
    assert.equal(parseRatioOrNumericInput('3/2'), 1.5);
    assert.equal(parseRatioOrNumericInput('3:2'), 1.5);
    assert.equal(parseRatioOrNumericInput('2.5x'), 2.5);
    assert.equal(parseRatioOrNumericInput('3/0'), null);
  });

  it('validates all 10 Stage 08 Discover lessons, 4 Explore missions, 9 mini-games x 3 tiers, Challenge x 3 tiers, proof guard & Stage 09 unlock (keeping Stage 09 Coming Soon)', () => {
    assert.equal(SIMILARITY_DISCOVER_LESSONS.length, 10);
    assert.equal(SIMILARITY_EXPLORE_MISSIONS.length, 4);

    for (const lesson of SIMILARITY_DISCOVER_LESSONS) {
      assert.equal(lesson.checkQuestion.hints.length, 3);
      const res = validateSimilarityQuestionAnswer(
        lesson.checkQuestion,
        lesson.checkQuestion.correctValue
      );
      assert.equal(res.validInput, true);
      assert.equal(res.isCorrect, true);
    }

    const tiers = ['beginner', 'intermediate', 'advanced'] as const;
    for (const tier of tiers) {
      const qs = [
        ...generateSimilarityMatcherQuestions(tier),
        ...generateScaleMasterQuestions(tier),
        ...generateRatioDetectiveQuestions(tier),
        ...generateSimilarityInspectorQuestions(tier),
        ...generateMissingSideHunterQuestions(tier),
        ...generateParallelPathQuestions(tier),
        ...generateShadowExplorerQuestions(tier),
        ...generateAreaScalingQuestions(tier),
        ...generateSimilarityReasoningQuestions(tier),
        ...generateStage8ChallengeQuestions(tier),
      ];

      for (const q of qs) {
        assert.equal(q.hints.length, 3);
        if (q.inputMode === 'scale-construct' && q.scaleConstructConfig) {
          // Reject non-uniform stretch trap
          assert.equal(
            validateSimilarityQuestionAnswer(q, JSON.stringify({ kx: 1.8, ky: 1.0 })).isCorrect,
            false
          );
          const built = scaleTriangleByFactor(
            q.scaleConstructConfig.referenceVertices,
            q.scaleConstructConfig.targetScaleFactor
          )!;
          const res = validateSimilarityQuestionAnswer(
            q,
            JSON.stringify({
              kx: q.scaleConstructConfig.targetScaleFactor,
              ky: q.scaleConstructConfig.targetScaleFactor,
              vertices: built,
            })
          );
          assert.equal(res.validInput, true);
          assert.equal(res.isCorrect, true, `Expected scale-construct pass for ${q.id}`);
        } else if (q.inputMode === 'reasoning-steps' && q.reasoningSteps) {
          const payload = Object.fromEntries(q.reasoningSteps.map((s) => [s.id, s.correctValue]));
          const res = validateSimilarityQuestionAnswer(q, JSON.stringify(payload));
          assert.equal(res.validInput, true);
          assert.equal(res.isCorrect, true, `Expected reasoning pass for ${q.id}`);
        } else {
          const res = validateSimilarityQuestionAnswer(q, q.correctValue);
          assert.equal(res.validInput, true);
          assert.equal(res.isCorrect, true, `Expected pass for ${q.id}`);
        }
      }
    }

    // Progression, proof-achievement guard & Stage 09 Coming Soon verification
    let bundle = makeTestBundle('p-s8-prog', 'Lina');
    const pass = (eventId: string, levelId: string, activityId: string, conceptId: string) => {
      bundle = processActivityCompletion(
        bundle,
        {
          completionEventId: eventId,
          profileId: 'p-s8-prog',
          worldId: 'math-mountain',
          levelId,
          activityId,
          conceptId,
          activityType: 'geometry-problem',
          difficulty: 2,
          correctAnswers: 6,
          incorrectAnswers: 0,
          attempts: 6,
          status: 'completed',
          completedAt: '2026-11-30T14:00:00.000Z',
        },
        { completesLevel: true }
      ).nextState;
    };

    pass('p8-s1', 'mm-01-angles', 'mm-01-challenge', 'geometry-foundations-challenge');
    pass('p8-s2', 'mm-02-triangle-classification', 'mm-02-challenge', 'triangle-classification');
    pass('p8-s3', 'mm-03-triangle-properties', 'mm-03-challenge', 'triangle-properties');
    pass('p8-s4', 'mm-04-altitudes-medians', 'mm-04-challenge', 'medians');
    pass('p8-s5', 'mm-05-bisectors', 'mm-05-challenge', 'special-lines-comparison');
    pass('p8-s6', 'mm-06-triangle-centers', 'mm-06-challenge', 'triangle-centers-comparison');
    pass('p8-s7', 'mm-07-congruence', 'mm-07-challenge', 'cpctc-reasoning');

    // Similarity Reasoning must NOT unlock or increment ach-proof-detective
    bundle = processActivityCompletion(bundle, {
      completionEventId: 'p8-sr-1',
      profileId: 'p-s8-prog',
      worldId: 'math-mountain',
      levelId: 'mm-08-similarity',
      activityId: 'mm-08-practice-similarity-reasoning-beginner',
      conceptId: 'similarity-reasoning',
      activityType: 'geometry-problem',
      difficulty: 1,
      correctAnswers: 1,
      incorrectAnswers: 0,
      attempts: 1,
      status: 'completed',
      completedAt: '2026-11-30T14:01:00.000Z',
    }).nextState;
    assert.equal(bundle.workspace.achievements['ach-proof-detective'].currentCount, 0);

    // Scale Master increments ach-geometry-architect
    bundle = processActivityCompletion(bundle, {
      completionEventId: 'p8-sm-1',
      profileId: 'p-s8-prog',
      worldId: 'math-mountain',
      levelId: 'mm-08-similarity',
      activityId: 'mm-08-practice-scale-master-beginner',
      conceptId: 'scale-factor',
      activityType: 'geometric-construction',
      difficulty: 1,
      correctAnswers: 2,
      incorrectAnswers: 0,
      attempts: 2,
      status: 'completed',
      completedAt: '2026-11-30T14:02:00.000Z',
    }).nextState;
    assert.equal(bundle.workspace.achievements['ach-geometry-architect'].currentCount, 1);

    // Pass Stage 08 Challenge -> unlocks Stage 09 while mm-09-pythagorean stays Coming Soon
    pass('p8-s8', 'mm-08-similarity', 'mm-08-challenge', 'similarity-reasoning');
    assert.equal(bundle.workspace.nodeProgress['mm-08-similarity'].status, 'completed');
    assert.equal(bundle.workspace.nodeProgress['mm-09-pythagorean'].status, 'available');

    const stage9Node = WORLDS[0].nodes.find((n) => n.id === 'mm-09-pythagorean')!;
    assert.ok(getStagesForLevel(stage9Node).filter((s) => s.isImplemented).length === 5);
  });
});

describe('Phase 7C (v0.7.2) — Stage 09 Pythagorean Theorem (mm-09-pythagorean)', () => {
  it('verifies all 12 analytical Pythagorean & converse geometry cases, radicals, and guards', () => {
    // 1. 3-4-5 hypotenuse = 5
    const h345 = calculateHypotenuse(3, 4);
    assert.equal(h345.valid, true);
    assert.equal(h345.hypotenuse, 5);

    // 2. hyp=13, leg=5 -> leg=12
    const leg13 = calculateMissingLeg(13, 5);
    assert.equal(leg13.valid, true);
    assert.equal(leg13.missingLeg, 12);

    // 3. hyp=17, leg=8 -> leg=15
    const leg17 = calculateMissingLeg(17, 8);
    assert.equal(leg17.valid, true);
    assert.equal(leg17.missingLeg, 15);

    // 4. Converse (6,8,10) -> valid right triangle
    const conv6810 = classifyTriangleBySquaredSides(6, 8, 10);
    assert.equal(conv6810.validTriangle, true);
    assert.equal(conv6810.classification, 'right');
    assert.equal(conv6810.isRight, true);

    // 5. (4,5,6) -> acute
    const acute456 = classifyTriangleBySquaredSides(4, 5, 6);
    assert.equal(acute456.validTriangle, true);
    assert.equal(acute456.classification, 'acute');

    // 6. (3,4,6) -> obtuse
    const obtuse346 = classifyTriangleBySquaredSides(3, 4, 6);
    assert.equal(obtuse346.validTriangle, true);
    assert.equal(obtuse346.classification, 'obtuse');

    // 7. (3,4,7) -> degenerate triangle inequality failure rejected
    const deg347 = classifyTriangleBySquaredSides(3, 4, 7);
    assert.equal(deg347.validTriangle, false);
    assert.equal(deg347.classification, 'degenerate');
    assert.equal(deg347.isRight, false);

    // 8. Missing leg hyp=5, leg=6 -> rejected
    const impLeg = calculateMissingLeg(5, 6);
    assert.equal(impLeg.valid, false);

    // 9. Rectangle 9x12 diagonal -> 15
    const rect912 = computeRectangleDiagonal(9, 12);
    assert.equal(rect912.valid, true);
    assert.equal(rect912.hypotenuse, 15);

    // 10. Square side 6 diagonal -> 6√2 ≈ 8.485
    const sq6 = computeSquareDiagonal(6);
    assert.equal(sq6.valid, true);
    assert.equal(sq6.radical?.formattedExact, '6√2');
    assert.ok(Math.abs(sq6.hypotenuse - 6 * Math.SQRT2) < 1e-6);

    // 11. Coordinate distance (-2, 3) to (4, 11) -> 10
    const dist = computeCoordinateDistance({ x: -2, y: 3 }, { x: 4, y: 11 });
    assert.equal(dist.valid, true);
    assert.equal(dist.dx, 6);
    assert.equal(dist.dy, 8);
    assert.equal(dist.distance, 10);

    // 12. Radical parser equivalence & invalid guards
    const r1 = parseRadicalOrNumericInput('6√2');
    const r2 = parseRadicalOrNumericInput('6sqrt(2)');
    const r3 = parseRadicalOrNumericInput('√72');
    assert.equal(r1.valid, true);
    assert.equal(r2.valid, true);
    assert.equal(r3.valid, true);
    assert.ok(Math.abs(r1.value - r2.value) < 1e-9);
    assert.ok(Math.abs(r1.value - r3.value) < 1e-9);
    assert.equal(parseRadicalOrNumericInput('5/0').valid, false);
    assert.equal(parseRadicalOrNumericInput('sqrt(-9)').valid, false);

    assert.equal(simplifySquareRoot(72).formattedExact, '6√2');
    assert.equal(isPythagoreanTriple(8, 15, 17).isPrimitive, true);
    assert.equal(isPythagoreanTriple(1, 1, Math.SQRT2).isTriple, false);
  });

  it('validates all 8 Stage 09 Discover lessons, 4 Explore missions, 8 mini-games x 3 tiers, Challenge x 3 tiers, proof guard & Stage 10 unlock', () => {
    assert.equal(PYTHAGOREAN_DISCOVER_LESSONS.length, 8);
    for (const lesson of PYTHAGOREAN_DISCOVER_LESSONS) {
      assert.equal(lesson.stageLevelId, 'mm-09-pythagorean');
      assert.equal(lesson.checkQuestion.hints.length, 3);
      const ok = validatePythagoreanQuestionAnswer(lesson.checkQuestion, lesson.checkQuestion.correctValue);
      assert.equal(ok.validInput, true);
      assert.equal(ok.correct, true, `Expected checkQuestion pass on ${lesson.id}`);
    }

    assert.equal(PYTHAGOREAN_EXPLORE_MISSIONS.length, 4);

    const tiers = ['beginner', 'intermediate', 'advanced'] as const;
    for (const tier of tiers) {
      const qs = [
        ...generateHypotenuseHunterQuestions(tier),
        ...generateMissingLegQuestions(tier),
        ...generateTripleMatchQuestions(tier),
        ...generateRightTriangleDetectiveQuestions(tier),
        ...generateSquarePuzzleQuestions(tier),
        ...generateDistanceExplorerQuestions(tier),
        ...generateRealWorldRescueQuestions(tier),
        ...generatePythagoreanReasoningQuestions(tier),
        ...generateStage9ChallengeQuestions(tier),
      ];

      for (const q of qs) {
        assert.equal(q.hints.length, 3);
        if (q.inputMode === 'reasoning-steps' && q.reasoningSteps) {
          const payload = Object.fromEntries(q.reasoningSteps.map((s) => [s.id, s.correctValue]));
          const res = validatePythagoreanQuestionAnswer(q, JSON.stringify(payload));
          assert.equal(res.validInput, true);
          assert.equal(res.correct, true, `Expected reasoning pass on ${q.id}`);
        } else {
          const res = validatePythagoreanQuestionAnswer(q, q.correctValue);
          assert.equal(res.validInput, true);
          assert.equal(res.correct, true, `Expected pass on ${q.id}`);
        }
      }
    }

    // Verify exact radical enforcement rejects plain decimal approximation when requireExactRadical is true
    const squareDiagQ = generateRealWorldRescueQuestions('intermediate').find((q) => q.requireExactRadical)!;
    assert.ok(squareDiagQ);
    assert.equal(validatePythagoreanQuestionAnswer(squareDiagQ, '8.49').correct, false);
    assert.equal(validatePythagoreanQuestionAnswer(squareDiagQ, '6√2').correct, true);
    assert.equal(validatePythagoreanQuestionAnswer(squareDiagQ, '6sqrt(2)').correct, true);
    assert.equal(validatePythagoreanQuestionAnswer(squareDiagQ, '√72').correct, true);

    // Progression: complete 01..08 -> 09 unlocked -> pythagorean-reasoning does NOT increment ach-proof-detective -> Challenge unlocks 10 (Coming Soon)
    let bundle = makeTestBundle('p-s9-prog', 'Maya');
    const pass = (eventId: string, levelId: string, activityId: string, conceptId: string) => {
      bundle = processActivityCompletion(
        bundle,
        {
          completionEventId: eventId,
          profileId: 'p-s9-prog',
          worldId: 'math-mountain',
          levelId,
          activityId,
          conceptId,
          activityType: 'geometry-problem',
          difficulty: 2,
          correctAnswers: 6,
          incorrectAnswers: 0,
          attempts: 6,
          status: 'completed',
          completedAt: '2026-11-30T14:10:00.000Z',
        },
        { completesLevel: true }
      ).nextState;
    };

    pass('p9-s1', 'mm-01-angles', 'mm-01-challenge', 'geometry-foundations-challenge');
    pass('p9-s2', 'mm-02-triangle-classification', 'mm-02-challenge', 'triangle-classification');
    pass('p9-s3', 'mm-03-triangle-properties', 'mm-03-challenge', 'triangle-properties');
    pass('p9-s4', 'mm-04-altitudes-medians', 'mm-04-challenge', 'medians');
    pass('p9-s5', 'mm-05-bisectors', 'mm-05-challenge', 'special-lines-comparison');
    pass('p9-s6', 'mm-06-triangle-centers', 'mm-06-challenge', 'triangle-centers-comparison');
    pass('p9-s7', 'mm-07-congruence', 'mm-07-challenge', 'cpctc-reasoning');
    pass('p9-s8', 'mm-08-similarity', 'mm-08-challenge', 'similarity-reasoning');

    bundle = processActivityCompletion(bundle, {
      completionEventId: 'p9-reason-1',
      profileId: 'p-s9-prog',
      worldId: 'math-mountain',
      levelId: 'mm-09-pythagorean',
      activityId: 'mm-09-practice-pythagorean-reasoning',
      conceptId: 'pythagorean-applications',
      activityType: 'geometry-problem',
      difficulty: 1,
      correctAnswers: 1,
      incorrectAnswers: 0,
      attempts: 1,
      status: 'completed',
      completedAt: '2026-11-30T14:11:00.000Z',
    }).nextState;
    assert.equal(bundle.workspace.achievements['ach-proof-detective'].currentCount, 0);

    pass('p9-s9', 'mm-09-pythagorean', 'mm-09-challenge', 'pythagorean-theorem');
    assert.equal(bundle.workspace.nodeProgress['mm-09-pythagorean'].status, 'completed');
    assert.equal(bundle.workspace.nodeProgress['mm-10-quadrilaterals'].status, 'available');

    const stage10Node = WORLDS[0].nodes.find((n) => n.id === 'mm-10-quadrilaterals')!;
    assert.ok(getStagesForLevel(stage10Node).filter((s) => s.isImplemented).length === 5);
  });
});

describe('Phase 7D (v0.7.3) — Stage 10 Quadrilaterals (mm-10-quadrilaterals)', () => {
  it('verifies all 12 analytical quadrilateral geometry cases, guards, and transformation invariance', () => {
    // 1. Square side 6 -> area 36, perimeter 24
    const sqMetrics = computeRectangleAreaPerimeter(6, 6);
    assert.equal(sqMetrics.area, 36);
    assert.equal(sqMetrics.perimeter, 24);

    // 2. Rectangle 6x8 -> area 48, diagonal 10
    const rectMetrics = computeRectangleAreaPerimeter(6, 8);
    assert.equal(rectMetrics.area, 48);
    assert.equal(rectMetrics.diagonal, 10);

    // 3. Parallelogram base=10, perp height=4 -> area 40
    assert.equal(computeParallelogramArea(10, 4).area, 40);

    // 4. Rhombus diagonals 6 & 8 -> area 24, side 5, perimeter 20
    const rhMetrics = computeRhombusFromDiagonals(6, 8);
    assert.equal(rhMetrics.area, 24);
    assert.equal(rhMetrics.sideLength, 5);
    assert.equal(rhMetrics.perimeter, 20);

    // 5. Trapezoid bases 6 & 10, height 5 -> area 40
    assert.equal(computeTrapezoidArea(6, 10, 5).area, 40);

    // 6. Kite diagonals 8 & 12 -> area 48
    assert.equal(computeKiteArea(8, 12).area, 48);

    // 7. Interior angles 70, 110, 80 -> 100
    assert.equal(solveFourthQuadAngle(70, 110, 80).fourthAngle, 100);
    assert.equal(solveFourthQuadAngle(120, 130, 110).valid, false);

    // 8. Square satisfies rectangle, rhombus, parallelogram & inclusive trapezoid
    const sqCheck = analyzeQuadrilateral(QUAD_PRESETS.square);
    assert.equal(sqCheck.valid, true);
    assert.equal(sqCheck.isSquare, true);
    assert.equal(sqCheck.isRectangle, true);
    assert.equal(sqCheck.isRhombus, true);
    assert.equal(sqCheck.isParallelogram, true);
    assert.equal(sqCheck.isInclusiveTrapezoid, true);

    // 9. Non-square rectangle satisfies rectangle & parallelogram, rejects rhombus
    const rectCheck = analyzeQuadrilateral(QUAD_PRESETS.rectangle);
    assert.equal(rectCheck.isRectangle, true);
    assert.equal(rectCheck.isParallelogram, true);
    assert.equal(rectCheck.isRhombus, false);
    assert.equal(
      validateQuadrilateralConstruction(QUAD_PRESETS.rectangle, 'rhombus').valid,
      false
    );

    // 10. Equal diagonals ALONE without bisecting diagonals (isosceles trapezoid) is NOT a rectangle
    const trapCheck = analyzeQuadrilateral(QUAD_PRESETS['isosceles-trapezoid']);
    assert.equal(trapCheck.valid, true);
    assert.equal(trapCheck.diagonals.areEqualLength, true);
    assert.equal(trapCheck.diagonals.doBisectEachOther, false);
    assert.equal(trapCheck.isRectangle, false);

    // 11. Self-intersecting bowtie & collinear degenerate configurations rejected
    const bowtieCheck = analyzeQuadrilateral(QUAD_PRESETS.bowtie);
    assert.equal(bowtieCheck.valid, false);
    assert.equal(bowtieCheck.isSelfIntersecting, true);

    const collinearCheck = analyzeQuadrilateral({
      a: { x: 0, y: 0 },
      b: { x: 50, y: 0 },
      c: { x: 100, y: 0 },
      d: { x: 50, y: 60 },
    });
    assert.equal(collinearCheck.valid, false);
    assert.equal(collinearCheck.isDegenerate, true);

    // 12. Invariance under rotation, reflection, translation, and uniform scaling
    const rotSq = rotateQuadrilateral(QUAD_PRESETS.square, 45);
    const refSq = reflectQuadrilateralX(rotSq);
    const trSq = translateQuadrilateral(refSq, 35, -18);
    const scSq = scaleQuadrilateral(trSq, 1.4);
    const invAnalysis = analyzeQuadrilateral(scSq);
    assert.equal(invAnalysis.valid, true);
    assert.equal(invAnalysis.isSquare, true);
    assert.equal(invAnalysis.isRectangle, true);
    assert.equal(invAnalysis.isRhombus, true);
  });

  it('validates all 9 Stage 10 Discover lessons, 5 Explore missions, 8 mini-games x 3 tiers, Challenge x 3 tiers, proof guard & Stage 11 unlock', () => {
    assert.equal(QUADRILATERAL_DISCOVER_LESSONS.length, 9);
    for (const lesson of QUADRILATERAL_DISCOVER_LESSONS) {
      assert.equal(lesson.stageLevelId, 'mm-10-quadrilaterals');
      assert.equal(lesson.checkQuestion.hints.length, 3);
      const res = validateQuadrilateralQuestionAnswer(lesson.checkQuestion, lesson.checkQuestion.correctValue);
      assert.equal(res.validInput, true);
      assert.equal(res.correct, true, `Expected checkQuestion pass on ${lesson.id}`);
    }

    assert.equal(QUADRILATERAL_EXPLORE_MISSIONS.length, 5);

    const tiers = ['beginner', 'intermediate', 'advanced'] as const;
    for (const tier of tiers) {
      const qs = [
        ...generateQuadrilateralSorterQuestions(tier),
        ...generateShapeArchitectQuestions(tier),
        ...generateDiagonalDetectiveQuestions(tier),
        ...generateQuadAngleHunterQuestions(tier),
        ...generateAreaExpeditionQuestions(tier),
        ...generatePerimeterQuestQuestions(tier),
        ...generateFamilyTreeQuestions(tier),
        ...generateQuadReasoningQuestions(tier),
        ...generateStage10ChallengeQuestions(tier),
      ];
      for (const q of qs) {
        assert.equal(q.hints.length, 3);
        if (q.inputMode === 'reasoning-steps' && q.reasoningSteps) {
          const payload = Object.fromEntries(q.reasoningSteps.map((s) => [s.id, s.correctValue]));
          const res = validateQuadrilateralQuestionAnswer(q, JSON.stringify(payload));
          assert.equal(res.validInput, true);
          assert.equal(res.correct, true, `Expected reasoning pass on ${q.id}`);
        } else {
          const res = validateQuadrilateralQuestionAnswer(q, q.correctValue);
          assert.equal(res.validInput, true);
          assert.equal(res.correct, true, `Expected pass on ${q.id}`);
        }
      }
    }

    // Progression: complete 01..09 -> Shape Architect increments architect -> quad-reasoning does NOT increment proof detective -> Stage 10 unlocks Stage 11 (Coming Soon)
    let bundle = makeTestBundle('p-s10-prog', 'Noah');
    const pass = (eventId: string, levelId: string, activityId: string, conceptId: string) => {
      bundle = processActivityCompletion(
        bundle,
        {
          completionEventId: eventId,
          profileId: 'p-s10-prog',
          worldId: 'math-mountain',
          levelId,
          activityId,
          conceptId,
          activityType: 'geometry-problem',
          difficulty: 2,
          correctAnswers: 6,
          incorrectAnswers: 0,
          attempts: 6,
          status: 'completed',
          completedAt: '2026-11-30T14:20:00.000Z',
        },
        { completesLevel: true }
      ).nextState;
    };

    pass('p10-s1', 'mm-01-angles', 'mm-01-challenge', 'geometry-foundations-challenge');
    pass('p10-s2', 'mm-02-triangle-classification', 'mm-02-challenge', 'triangle-classification');
    pass('p10-s3', 'mm-03-triangle-properties', 'mm-03-challenge', 'triangle-properties');
    pass('p10-s4', 'mm-04-altitudes-medians', 'mm-04-challenge', 'medians');
    pass('p10-s5', 'mm-05-bisectors', 'mm-05-challenge', 'special-lines-comparison');
    pass('p10-s6', 'mm-06-triangle-centers', 'mm-06-challenge', 'triangle-centers-comparison');
    pass('p10-s7', 'mm-07-congruence', 'mm-07-challenge', 'cpctc-reasoning');
    pass('p10-s8', 'mm-08-similarity', 'mm-08-challenge', 'similarity-reasoning');
    pass('p10-s9', 'mm-09-pythagorean', 'mm-09-challenge', 'pythagorean-theorem');

    bundle = processActivityCompletion(bundle, {
      completionEventId: 'p10-arch-1',
      profileId: 'p-s10-prog',
      worldId: 'math-mountain',
      levelId: 'mm-10-quadrilaterals',
      activityId: 'mm-10-practice-shape-architect',
      conceptId: 'quadrilateral-hierarchy',
      activityType: 'geometric-construction',
      difficulty: 1,
      correctAnswers: 2,
      incorrectAnswers: 0,
      attempts: 2,
      status: 'completed',
      completedAt: '2026-11-30T14:21:00.000Z',
    }).nextState;
    assert.equal(bundle.workspace.achievements['ach-geometry-architect'].currentCount, 1);

    bundle = processActivityCompletion(bundle, {
      completionEventId: 'p10-reason-1',
      profileId: 'p-s10-prog',
      worldId: 'math-mountain',
      levelId: 'mm-10-quadrilaterals',
      activityId: 'mm-10-practice-quadrilateral-reasoning',
      conceptId: 'quadrilateral-area-perimeter',
      activityType: 'geometry-problem',
      difficulty: 1,
      correctAnswers: 1,
      incorrectAnswers: 0,
      attempts: 1,
      status: 'completed',
      completedAt: '2026-11-30T14:22:00.000Z',
    }).nextState;
    assert.equal(bundle.workspace.achievements['ach-proof-detective'].currentCount, 0);

    pass('p10-s10', 'mm-10-quadrilaterals', 'mm-10-challenge', 'quadrilateral-hierarchy');
    assert.equal(bundle.workspace.nodeProgress['mm-10-quadrilaterals'].status, 'completed');
    assert.equal(bundle.workspace.nodeProgress['mm-11-proofs'].status, 'available');

    const stage11Node = WORLDS[0].nodes.find((n) => n.id === 'mm-11-proofs')!;
    assert.ok(getStagesForLevel(stage11Node).every((s) => s.isImplemented === true));
  });
});

describe('Phase 8 — Mathematical Proof Engine, Stage 11, Stage Bosses & Stage 12 Final Summit (v0.8.0)', () => {
  it('normalizes symmetric segment/angle statements while strictly preserving triangle vertex correspondence', () => {
    assert.equal(normalizeProofStatement('BA = CA'), normalizeProofStatement('AC = AB'));
    assert.equal(normalizeProofStatement('∠CBA = ∠DEF'), normalizeProofStatement('∠ABC = ∠FED'));
    assert.equal(normalizeProofStatement('BC ∥ DE'), normalizeProofStatement('DE ∥ BC'));

    // Correspondence MUST matter for congruence & similarity
    assert.notEqual(
      normalizeProofStatement('△AMB ≅ △CMD'),
      normalizeProofStatement('△AMB ≅ △CDM')
    );
    assert.equal(
      normalizeProofStatement('△CMD ≅ △AMB'),
      normalizeProofStatement('△AMB ≅ △CMD')
    );
  });

  it('validates multiple valid proof orders/routes while rejecting circular, visual, missing-premise, contradicting, and scrambled-vertex proofs', () => {
    const midPuzzle = PROOF_PUZZLES['puzzle-midpoint-congruence'];

    // Valid ordering 1: AM=MC, BM=MD, ∠AMB=∠CMD, SAS, CPCTC
    const validOrderA = validateProofConstruction(midPuzzle, [
      { stepId: 'a1', statement: 'AM = MC', ruleId: 'def-midpoint', premiseIds: ['g1'] },
      { stepId: 'a2', statement: 'BM = MD', ruleId: 'def-midpoint', premiseIds: ['g2'] },
      { stepId: 'a3', statement: '∠AMB = ∠CMD', ruleId: 'vertical-angles', premiseIds: [] },
      { stepId: 'a4', statement: '△AMB ≅ △CMD', ruleId: 'sas-congruence', premiseIds: ['a1', 'a2', 'a3'] },
      { stepId: 'a5', statement: 'AB = CD', ruleId: 'cpctc', premiseIds: ['a4'] },
    ]);
    assert.equal(validOrderA.isCompleteProof, true);

    // Valid alternative ordering 2 (reversed independent steps): ∠AMB=∠CMD first, BM=MD, AM=MC
    const validOrderB = validateProofConstruction(midPuzzle, [
      { stepId: 'b1', statement: '∠AMB = ∠CMD', ruleId: 'vertical-angles', premiseIds: [] },
      { stepId: 'b2', statement: 'BM = MD', ruleId: 'def-midpoint', premiseIds: ['g2'] },
      { stepId: 'b3', statement: 'AM = MC', ruleId: 'def-midpoint', premiseIds: ['g1'] },
      { stepId: 'b4', statement: '△AMB ≅ △CMD', ruleId: 'sas-congruence', premiseIds: ['b3', 'b2', 'b1'] },
      { stepId: 'b5', statement: 'AB = CD', ruleId: 'cpctc', premiseIds: ['b4'] },
    ]);
    assert.equal(validOrderB.isCompleteProof, true);

    // Reject missing premises
    const missingPremise = validateProofConstruction(midPuzzle, [
      { stepId: 'm1', statement: 'AM = MC', ruleId: 'def-midpoint', premiseIds: [] },
    ]);
    assert.equal(missingPremise.stepDiagnostics[0].errorCode, 'missing-premises');

    // Reject wrong vertex correspondence △AMB ≅ △CDM
    const wrongOrder = validateProofConstruction(midPuzzle, [
      { stepId: 'w1', statement: 'AM = MC', ruleId: 'def-midpoint', premiseIds: ['g1'] },
      { stepId: 'w2', statement: 'BM = MD', ruleId: 'def-midpoint', premiseIds: ['g2'] },
      { stepId: 'w3', statement: '∠AMB = ∠CMD', ruleId: 'vertical-angles', premiseIds: [] },
      { stepId: 'w4', statement: '△AMB ≅ △CDM', ruleId: 'sas-congruence', premiseIds: ['w1', 'w2', 'w3'] },
    ]);
    assert.equal(wrongOrder.stepDiagnostics[3].errorCode, 'wrong-correspondence');

    // Reject circular reasoning (citing future step or citing unproved target as given)
    const circular = validateProofConstruction(midPuzzle, [
      { stepId: 'c1', statement: 'AM = MC', ruleId: 'def-midpoint', premiseIds: ['c2'] },
      { stepId: 'c2', statement: 'AB = CD', ruleId: 'given', premiseIds: [] },
    ]);
    assert.equal(circular.stepDiagnostics[0].errorCode, 'circular-reasoning');
    assert.equal(circular.stepDiagnostics[1].errorCode, 'circular-reasoning');

    // Reject visual-only claims & contradicting givens
    const visualTrap = validateProofConstruction(midPuzzle, [
      { stepId: 'v1', statement: 'AB = CD (looks equal)', ruleId: 'visual-guess-invalid', premiseIds: [] },
    ]);
    assert.equal(visualTrap.stepDiagnostics[0].errorCode, 'visual-only-claim');

    const sharedPuzzle = PROOF_PUZZLES['puzzle-shared-edge-sas'];
    const contradiction = validateProofConstruction(sharedPuzzle, [
      { stepId: 'k1', statement: 'AB ≠ CD', ruleId: 'reflexive-property', premiseIds: [] },
    ]);
    assert.equal(contradiction.stepDiagnostics[0].errorCode, 'contradicts-given');

    // Downstream dependency invalidation upon step edit/deletion
    const stepsWithDeps = [
      { stepId: 'd1', statement: 'AM = MC', ruleId: 'def-midpoint' as const, premiseIds: ['g1'] },
      { stepId: 'd2', statement: 'BM = MD', ruleId: 'def-midpoint' as const, premiseIds: ['g2'] },
      { stepId: 'd3', statement: '∠AMB = ∠CMD', ruleId: 'vertical-angles' as const, premiseIds: [] },
      { stepId: 'd4', statement: '△AMB ≅ △CMD', ruleId: 'sas-congruence' as const, premiseIds: ['d1', 'd2', 'd3'] },
      { stepId: 'd5', statement: 'AB = CD', ruleId: 'cpctc' as const, premiseIds: ['d4'] },
    ];
    assert.deepEqual(findDownstreamDependentSteps(stepsWithDeps, 'd1'), ['d4', 'd5']);
    const afterRemove = removeStepAndRevalidate(midPuzzle, stepsWithDeps, 'd1');
    assert.equal(afterRemove.validation.isCompleteProof, false);
    assert.equal(afterRemove.validation.stepDiagnostics[2].errorCode, 'missing-premises');

    // Examples A, C, D, E valid proofs
    const parSumOk = validateProofConstruction(PROOF_PUZZLES['puzzle-parallel-sum'], [
      { stepId: 'p1', statement: '∠DAB = ∠ABC', ruleId: 'alternate-interior-angles', premiseIds: ['g1'] },
      { stepId: 'p2', statement: '∠EAC = ∠ACB', ruleId: 'alternate-interior-angles', premiseIds: ['g1'] },
      { stepId: 'p3', statement: '∠DAB + ∠BAC + ∠EAC = 180°', ruleId: 'linear-pair', premiseIds: ['g2'] },
      { stepId: 'p4', statement: '∠ABC + ∠BAC + ∠ACB = 180°', ruleId: 'transitive-substitution', premiseIds: ['p1', 'p2', 'p3'] },
    ]);
    assert.equal(parSumOk.isCompleteProof, true);

    // Parallel-sum rejects circular use of Triangle Angle Sum
    const parCircular = validateProofConstruction(PROOF_PUZZLES['puzzle-parallel-sum'], [
      { stepId: 'pc1', statement: '∠ABC + ∠BAC + ∠ACB = 180°', ruleId: 'triangle-angle-sum', premiseIds: [] },
    ]);
    assert.equal(parCircular.isCompleteProof, false);

    // Similarity AA alternative route (using ∠A=∠A instead of ∠AED=∠ACB)
    const simAlt = validateProofConstruction(PROOF_PUZZLES['puzzle-aa-similarity'], [
      { stepId: 's1', statement: '∠ADE = ∠ABC', ruleId: 'corresponding-angles', premiseIds: ['g1'] },
      { stepId: 's2', statement: '∠A = ∠A', ruleId: 'reflexive-property', premiseIds: [] },
      { stepId: 's3', statement: '△ADE ~ △ABC', ruleId: 'aa-similarity', premiseIds: ['s1', 's2'] },
      { stepId: 's4', statement: 'AD / AB = DE / BC', ruleId: 'similar-sides-proportional', premiseIds: ['s3'] },
      { stepId: 's5', statement: 'DE = 5', ruleId: 'algebraic-simplification', premiseIds: ['s4', 'g2'] },
    ]);
    assert.equal(simAlt.isCompleteProof, true);

    // Parallelogram opposite sides proof
    const paraOk = validateProofConstruction(PROOF_PUZZLES['puzzle-parallelogram-sides'], [
      { stepId: 'q1', statement: 'AB ∥ CD', ruleId: 'parallelogram-opposite-sides', premiseIds: ['g1'] },
      { stepId: 'q2', statement: 'AD ∥ BC', ruleId: 'parallelogram-opposite-sides', premiseIds: ['g1'] },
      { stepId: 'q3', statement: '∠BCA = ∠DAC', ruleId: 'alternate-interior-angles', premiseIds: ['q2'] },
      { stepId: 'q4', statement: '∠BAC = ∠DCA', ruleId: 'alternate-interior-angles', premiseIds: ['q1'] },
      { stepId: 'q5', statement: 'AC = AC', ruleId: 'reflexive-property', premiseIds: [] },
      { stepId: 'q6', statement: '△ABC ≅ △CDA', ruleId: 'asa-congruence', premiseIds: ['q3', 'q4', 'q5'] },
      { stepId: 'q7', statement: 'AB = CD', ruleId: 'cpctc', premiseIds: ['q6'] },
    ]);
    assert.equal(paraOk.isCompleteProof, true);
  });

  it('covers Stage 11 Discover (7), Explore (4), all 7 Proof Mini-Games across 3 tiers, Stage 11 Challenge, and unlocks ach-proof-detective cleanly', () => {
    assert.equal(PROOF_DISCOVER_LESSONS.length, 7);
    assert.equal(PROOF_EXPLORE_MISSIONS.length, 4);

    for (const tier of ['beginner', 'intermediate', 'advanced'] as const) {
      assert.ok(generateStatementReasonQuestions(tier).length >= 3);
      assert.ok(generateMissingProofStepQuestions(tier).length >= 3);
      const seqQs = generateProofSequenceQuestions(tier);
      assert.ok(seqQs.length >= 2);
      // Multiple topological orders accepted for sequence question 1
      assert.equal(
        validateProofSequenceOrder(seqQs[0].sequenceItems!, [
          'seq-vert',
          'seq-bm',
          'seq-am',
          'seq-sas',
          'seq-cpctc',
        ]).valid,
        true
      );
      assert.equal(
        validateProofSequenceOrder(seqQs[0].sequenceItems!, [
          'seq-sas',
          'seq-am',
          'seq-bm',
          'seq-vert',
          'seq-cpctc',
        ]).valid,
        false
      );
      assert.ok(generateProofDetectiveQuestions(tier).length >= 2);
      assert.ok(generateCongruenceProofBuilderQuestions(tier).length >= 1);
      assert.ok(generateSimilarityProofBuilderQuestions(tier).length >= 1);
      assert.ok(generateIndependentProofQuestions(tier).length >= 1);
      assert.equal(generateStage11ChallengeQuestions(tier).length, 6);
    }

    // Complete 10 distinct 'mathematical-proof' activities -> unlock ach-proof-detective
    let bundle = makeTestBundle('p-proof-ach', 'Euclid');
    const profile = bundle.workspace.profile;
    bundle.workspace.nodeProgress['mm-10-quadrilaterals'].status = 'completed';
    bundle.workspace.nodeProgress['mm-11-proofs'].status = 'available';

    const proofIds = [
      'mm-11-practice-statement-reason-match-beginner',
      'mm-11-practice-statement-reason-match-intermediate',
      'mm-11-practice-missing-proof-step-beginner',
      'mm-11-practice-missing-proof-step-intermediate',
      'mm-11-practice-proof-sequence-beginner',
      'mm-11-practice-proof-detective-beginner',
      'mm-11-practice-congruence-proof-builder-beginner',
      'mm-11-practice-similarity-proof-builder-beginner',
      'mm-11-practice-independent-geometry-proof-beginner',
      'mm-11-challenge',
    ];
    proofIds.forEach((actId, idx) => {
      const isChal = actId === 'mm-11-challenge';
      bundle = processActivityCompletion(
        bundle,
        {
          completionEventId: `p8-proof-${idx}`,
          profileId: profile.id,
          worldId: 'math-mountain',
          levelId: 'mm-11-proofs',
          activityId: actId,
          conceptId: 'congruence-proofs',
          activityType: 'mathematical-proof',
          difficulty: 2,
          correctAnswers: 4,
          incorrectAnswers: 0,
          attempts: 1,
          status: 'completed',
          completedAt: `2026-11-30T15:0${idx}:00.000Z`,
        },
        isChal ? { completesLevel: true } : undefined
      ).nextState;
    });

    assert.equal(bundle.workspace.achievements['ach-proof-detective'].currentCount, 10);
    assert.ok(bundle.workspace.achievements['ach-proof-detective'].unlockedAt);
    assert.equal(bundle.workspace.nodeProgress['mm-11-proofs'].status, 'completed');
    assert.equal(bundle.workspace.nodeProgress['mm-12-summit-boss'].status, 'available');
  });

  it('preserves stage gatekeeping on Stage 01-11 optional Boss Battles while enabling Stage 12 Summit completion & ach-geometry-champion', () => {
    let bundle = makeTestBundle('p-boss-summit', 'SummitHero');
    const profile = bundle.workspace.profile;

    // Every stage 01-12 has a defined Boss Encounter & deterministic rounds
    for (const node of WORLDS[0].nodes) {
      assert.ok(STAGE_BOSS_ENCOUNTERS[node.id], `Missing boss meta for ${node.id}`);
      const rounds = getBossRoundsForStage(node.id);
      assert.ok(rounds.length >= 4, `Expected >=4 rounds for ${node.id}`);
      // Validate answer adapter works on first round without throwing
      validateUnifiedBossRound(rounds[0], '');
    }

    // Beating Stage 01 optional Boss awards Boss XP/Coins WITHOUT prematurely completing Stage 01 or unlocking Stage 02
    const bossRes = processActivityCompletion(
      bundle,
      {
        completionEventId: 'p8-boss-s1',
        profileId: profile.id,
        worldId: 'math-mountain',
        levelId: 'mm-01-angles',
        activityId: 'mm-01-boss',
        conceptId: 'supplementary-angles',
        activityType: 'boss-battle',
        difficulty: 4,
        correctAnswers: 4,
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: '2026-11-30T15:20:00.000Z',
      },
      { completesLevel: false }
    );
    bundle = bossRes.nextState;
    assert.ok(bossRes.outcome.rewards.xpEarned >= REWARD_CONFIG['boss-battle'].xp);
    assert.notEqual(bundle.workspace.nodeProgress['mm-01-angles'].status, 'completed');
    assert.equal(bundle.workspace.nodeProgress['mm-02-triangle-classification'].status, 'locked');

    // Summit has all 6 cumulative chapters & 12 rounds
    assert.equal(SUMMIT_CHAPTERS.length, 6);
    const summitRounds = getSummitChapterRounds();
    assert.equal(summitRounds.length, 12);
    for (const ch of SUMMIT_CHAPTERS) {
      assert.equal(
        summitRounds.filter((r) => r.chapterId === ch.id).length,
        2,
        `Chapter ${ch.id} should have 2 checkpoints`
      );
    }

    // Complete Stages 01..11 challenges, then complete Stage 12 Summit Boss -> 12/12 + ach-geometry-champion
    const stageIds = WORLDS[0].nodes.slice(0, 11).map((n) => n.id);
    stageIds.forEach((lvlId, idx) => {
      bundle = processActivityCompletion(
        bundle,
        {
          completionEventId: `p8-chal-${lvlId}`,
          profileId: profile.id,
          worldId: 'math-mountain',
          levelId: lvlId,
          activityId: `${lvlId}-challenge`,
          conceptId: 'summit-synthesis',
          activityType: lvlId === 'mm-11-proofs' ? 'mathematical-proof' : 'geometry-problem',
          difficulty: 3,
          correctAnswers: 6,
          incorrectAnswers: 0,
          attempts: 1,
          status: 'completed',
          completedAt: `2026-11-30T16:${String(idx).padStart(2, '0')}:00.000Z`,
        },
        { completesLevel: true }
      ).nextState;
    });
    assert.equal(bundle.workspace.nodeProgress['mm-12-summit-boss'].status, 'available');

    // Summit Pause/Resume round serialization preserves activeChapterId & steps cleanly
    const summitBackup = serializeSingleProfileBackup(
      {
        ...bundle.workspace,
        activitySessions: {
          'mm-12-boss': {
            compositeId: `${profile.id}::mm-12-boss`,
            profileId: profile.id,
            activityId: 'mm-12-boss',
            worldId: 'math-mountain',
            levelId: 'mm-12-summit-boss',
            stageType: 'boss-battle',
            currentStepIndex: 6,
            difficulty: 'advanced',
            questionIds: summitRounds.map((r) => r.id),
            selectedAnswers: { 'sum-c1-1': '120' },
            resultsByStep: { 'sum-c1-1': true },
            hintTiersUsed: {},
            attemptsByStep: {},
            customState: { activeChapterId: 'summit-ch-4' },
            completionEventId: 'p8-sum-pause',
            activityType: 'boss-battle',
            status: 'paused',
            startedAt: '2026-11-30T16:30:00.000Z',
            updatedAt: '2026-11-30T16:32:00.000Z',
          },
        },
      },
      bundle.processedCompletions
    );
    const inspected = inspectBackupPayload(summitBackup, []);
    assert.equal(inspected.ok, true);

    // Complete Stage 12 Summit Boss -> 12/12 + Geometry Champion unlocked!
    bundle = processActivityCompletion(
      bundle,
      {
        completionEventId: 'p8-summit-clear',
        profileId: profile.id,
        worldId: 'math-mountain',
        levelId: 'mm-12-summit-boss',
        activityId: 'mm-12-boss',
        conceptId: 'summit-synthesis',
        activityType: 'boss-battle',
        difficulty: 5,
        correctAnswers: 11,
        incorrectAnswers: 1,
        attempts: 1,
        status: 'completed',
        completedAt: '2026-11-30T17:00:00.000Z',
      },
      { completesLevel: true }
    ).nextState;

    const finalStats = getWorldCompletionStats('math-mountain', bundle.workspace.nodeProgress);
    assert.equal(finalStats.completed, 12);
    assert.equal(finalStats.total, 12);
    assert.equal(bundle.workspace.achievements['ach-geometry-champion'].currentCount, 12);
    assert.ok(bundle.workspace.achievements['ach-geometry-champion'].unlockedAt);

    // Complete 6-World Curriculum Audit: all 12 Math Mountain stages + all 25 supportive world stages playable
    for (const world of WORLDS) {
      for (const node of world.nodes) {
        const slots = getStagesForLevel(node);
        assert.ok(slots.every((s) => s.isImplemented === true));
        assert.ok(isStageRendererRegistered(node.id));
      }
    }
  });
});









