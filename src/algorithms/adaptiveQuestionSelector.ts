import { SPACED_REVISION_CONFIG } from '../constants/adaptiveConfig';
import {
  ALL_CONCEPT_IDS,
  getConceptDefinition,
  getUnlockedConceptDefinitions,
  isRegisteredConceptId,
} from '../constants/conceptRegistry';
import { WORLDS } from '../constants/worlds';
import type {
  AdaptivePreferences,
  MisconceptionId,
  RevisionItemRef,
  RevisionSessionMode,
  RevisionSessionSize,
  RevisionSessionState,
} from '../types/adaptive';
import type {
  ConceptPerformanceRecord,
  CongruenceQuestion,
  DifficultyTier,
  GeometryQuestion,
  ProofQuestion,
  PythagoreanQuestion,
  QuadrilateralQuestion,
  SimilarityQuestion,
  SpecialLineQuestion,
  TriangleCenterQuestion,
  TrianglePropertyQuestion,
  TriangleQuestion,
} from '../types/activity';
import type { RevisionQueueItem } from '../types/progression';
import type {
  EducationalConceptId,
  FocusCityMiniGameId,
  MemoryValleyMiniGameId,
  SoundIslandMiniGameId,
  StoryKingdomMiniGameId,
  SupportiveQuestion,
  WordForestMiniGameId,
} from '../types/supportive';
import type { WorldId, WorldNodeProgress } from '../types/world';
import {
  buildManageableRevisionQueue,
  recommendConceptDifficulty,
} from './adaptiveDifficulty';
import { validateCongruenceQuestionAnswer } from './congruenceMath';
import {
  generateCongruenceDetectiveQuestions,
  generateCongruencePuzzleQuestions,
  generateCorrespondenceQuestQuestions,
  generateFalseEvidenceQuestions,
  generateReasoningMasterQuestions,
  generateSuperpositionQuestions,
  generateTriangleReplicaQuestions,
  generateTriangleTwinQuestions,
} from './congruenceQuestionGenerator';
import { generateFocusCityAssessment, generateFocusCityQuestions } from './focusCityEngine';
import { validateGeometryQuestionAnswer } from './geometryMath';
import {
  generateAngleSorterQuestions,
  generateMissingAngleQuestions,
  generateParallelDetectiveQuestions,
  generateProtractorQuestions,
} from './geometryQuestionGenerator';
import { generateMemoryValleyAssessment, generateMemoryValleyQuestions } from './memoryValleyEngine';
import { getActiveMisconceptions } from './misconceptionEngine';
import { validateProofQuestionAnswer } from './proofEngine';
import {
  generateCongruenceProofBuilderQuestions,
  generateIndependentProofQuestions,
  generateMissingProofStepQuestions,
  generateProofDetectiveQuestions,
  generateProofSequenceQuestions,
  generateSimilarityProofBuilderQuestions,
  generateStatementReasonQuestions,
} from './proofQuestionGenerator';
import { validatePythagoreanQuestionAnswer } from './pythagoreanMath';
import {
  generateDistanceExplorerQuestions,
  generateHypotenuseHunterQuestions,
  generateMissingLegQuestions,
  generatePythagoreanReasoningQuestions,
  generateRealWorldRescueQuestions,
  generateRightTriangleDetectiveQuestions,
  generateSquarePuzzleQuestions,
  generateTripleMatchQuestions,
} from './pythagoreanQuestionGenerator';
import { validateQuadrilateralQuestionAnswer } from './quadrilateralMath';
import {
  generateAreaExpeditionQuestions,
  generateDiagonalDetectiveQuestions,
  generateFamilyTreeQuestions,
  generatePerimeterQuestQuestions,
  generateQuadAngleHunterQuestions,
  generateQuadReasoningQuestions,
  generateQuadrilateralSorterQuestions,
  generateShapeArchitectQuestions,
} from './quadrilateralQuestionGenerator';
import { validateSimilarityQuestionAnswer } from './similarityMath';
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
} from './similarityQuestionGenerator';
import { generateSoundIslandAssessment, generateSoundIslandQuestions } from './soundIslandEngine';
import { validateSpecialLineQuestionAnswer } from './specialLinesMath';
import {
  generateAltitudeArchitectQuestions,
  generateAngleSplitterQuestions,
  generateConstructionMasterQuestions,
  generateGeometryInvestigatorQuestions,
  generateMedianBuilderQuestions,
  generatePerpBisectorBuilderQuestions,
  generatePropertyDetectiveStage4Questions,
  generatePropertyDetectiveStage5Questions,
} from './specialLinesQuestionGenerator';
import { generateStoryKingdomAssessment, generateStoryKingdomQuestions } from './storyKingdomEngine';
import { validateSupportiveAnswer } from './supportiveValidator';
import { validateCenterQuestionAnswer } from './triangleCentersMath';
import {
  generateBalancePointQuestions,
  generateCenterConstructionMasterQuestions,
  generateCenterDetectiveQuestions,
  generateCentroidHunterQuestions,
  generateCircumcircleBuilderQuestions,
  generateIncircleBuilderQuestions,
  generateOrthocenterExplorerQuestions,
} from './triangleCentersQuestionGenerator';
import { validateTriangleQuestionAnswer } from './triangleMath';
import {
  generateDoubleClassificationQuestions,
  generateShapeShifterQuestions,
  generateTriangleDetectiveQuestions,
  generateTriangleSorterQuestions,
} from './triangleQuestionGenerator';
import { validateTrianglePropertyAnswer } from './trianglePropertiesMath';
import {
  generateExteriorAngleDetectiveQuestions,
  generateGeometryPuzzleLabQuestions,
  generateIsoscelesMysteryQuestions,
  generateSideAngleDetectiveQuestions,
  generateTriangleAngleHunterQuestions,
  generateTriangleBuilderQuestions,
} from './trianglePropertiesQuestionGenerator';
import { generateWordForestAssessment, generateWordForestQuestions } from './wordForestEngine';

export type StageQuestionWrapper =
  | { stageNumber: 1; levelId: string; question: GeometryQuestion }
  | { stageNumber: 2; levelId: string; question: TriangleQuestion }
  | { stageNumber: 3; levelId: string; question: TrianglePropertyQuestion }
  | { stageNumber: 4 | 5; levelId: string; question: SpecialLineQuestion }
  | { stageNumber: 6; levelId: string; question: TriangleCenterQuestion }
  | { stageNumber: 7; levelId: string; question: CongruenceQuestion }
  | { stageNumber: 8; levelId: string; question: SimilarityQuestion }
  | { stageNumber: 9; levelId: string; question: PythagoreanQuestion }
  | { stageNumber: 10; levelId: string; question: QuadrilateralQuestion }
  | { stageNumber: 11; levelId: string; question: ProofQuestion }
  | {
      stageNumber: number;
      worldId: Exclude<WorldId, 'math-mountain'>;
      levelId: string;
      question: SupportiveQuestion;
    };

/**
 * Deterministic PRNG (Mulberry32) ensuring identical seeded sessions across reloads.
 */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getSupportiveLevelId(
  worldId: Exclude<WorldId, 'math-mountain'>,
  stageNumber: number
): string {
  const world = WORLDS.find((w) => w.id === worldId);
  const node = world?.nodes.find((n) => n.order === stageNumber);
  return node?.id ?? world?.nodes[0]?.id ?? `${worldId}-01`;
}

export function getSupportiveQuestionPoolForStage(
  worldId: Exclude<WorldId, 'math-mountain'>,
  stageNumber: number,
  difficulty: DifficultyTier,
  seed = 101
): StageQuestionWrapper[] {
  const levelId = getSupportiveLevelId(worldId, stageNumber);

  if (worldId === 'sound-island') {
    if (stageNumber === 5) {
      return generateSoundIslandAssessment(levelId, 'boss-battle', seed).map((question) => ({
        stageNumber,
        worldId,
        levelId,
        question,
      }));
    }
    const gamesByStage: Record<number, SoundIslandMiniGameId[]> = {
      1: ['syllable-sailor', 'sound-detective'],
      2: ['sound-pattern-explorer', 'sound-detective'],
      3: ['rhyme-harbor', 'sound-match'],
      4: ['blend-builder', 'sound-splitter', 'first-last-sound'],
    };
    const games = gamesByStage[stageNumber] ?? gamesByStage[1];
    return games.flatMap((g, idx) =>
      generateSoundIslandQuestions(g, difficulty, seed + idx * 17, 4).map((question) => ({
        stageNumber,
        worldId,
        levelId,
        question: { ...question, levelId },
      }))
    );
  }

  if (worldId === 'word-forest') {
    if (stageNumber === 5) {
      return generateWordForestAssessment(levelId, 'boss-battle', seed).map((question) => ({
        stageNumber,
        worldId,
        levelId,
        question,
      }));
    }
    const gamesByStage: Record<number, WordForestMiniGameId[]> = {
      1: ['word-builder', 'vocabulary-explorer', 'prefix-suffix-workshop'],
      2: ['spelling-trail', 'context-clues', 'vocabulary-explorer'],
      3: ['prefix-suffix-workshop', 'word-repair', 'spelling-trail'],
      4: ['homophone-detective', 'synonym-antonym-quest', 'context-clues'],
    };
    const games = gamesByStage[stageNumber] ?? gamesByStage[1];
    return games.flatMap((g, idx) =>
      generateWordForestQuestions(g, difficulty, seed + idx * 19, 4).map((question) => ({
        stageNumber,
        worldId,
        levelId,
        question: { ...question, levelId },
      }))
    );
  }

  if (worldId === 'memory-valley') {
    if (stageNumber === 5) {
      return generateMemoryValleyAssessment(levelId, 'boss-battle', seed).map((question) => ({
        stageNumber,
        worldId,
        levelId,
        question,
      }));
    }
    const gamesByStage: Record<number, MemoryValleyMiniGameId[]> = {
      1: ['spatial-explorer', 'memory-match'],
      2: ['sequence-bridge', 'word-basket'],
      3: ['pattern-keeper', 'memory-detective'],
      4: ['chunking-workshop', 'story-sequence-memory'],
    };
    const games = gamesByStage[stageNumber] ?? gamesByStage[1];
    return games.flatMap((g, idx) =>
      generateMemoryValleyQuestions(g, difficulty, seed + idx * 23, 3).map((question) => ({
        stageNumber,
        worldId,
        levelId,
        question: { ...question, levelId },
      }))
    );
  }

  if (worldId === 'story-kingdom') {
    if (stageNumber === 5) {
      return generateStoryKingdomAssessment(levelId, 'boss-battle', seed).map((question) => ({
        stageNumber,
        worldId,
        levelId,
        question,
      }));
    }
    const gamesByStage: Record<number, StoryKingdomMiniGameId[]> = {
      1: ['detail-detective'],
      2: ['main-idea-quest', 'story-sequencer'],
      3: ['inference-explorer', 'character-detective'],
      4: ['cause-effect-castle', 'fact-or-opinion', 'summary-builder'],
    };
    const games = gamesByStage[stageNumber] ?? gamesByStage[1];
    return games.flatMap((g, idx) =>
      generateStoryKingdomQuestions(g, difficulty, seed + idx * 29, 4).map((question) => ({
        stageNumber,
        worldId,
        levelId,
        question: { ...question, levelId },
      }))
    );
  }

  // focus-city
  if (stageNumber === 5) {
    return generateFocusCityAssessment(levelId, 'boss-battle', seed).map((question) => ({
      stageNumber,
      worldId,
      levelId,
      question,
    }));
  }
  const gamesByStage: Record<number, FocusCityMiniGameId[]> = {
    1: ['rule-switch', 'relevant-info-detective'],
    2: ['task-planner', 'priority-puzzle'],
    3: ['instruction-navigator', 'organization-workshop'],
    4: ['goal-builder', 'checkpoint-challenge'],
  };
  const games = gamesByStage[stageNumber] ?? gamesByStage[1];
  return games.flatMap((g, idx) =>
    generateFocusCityQuestions(g, difficulty, seed + idx * 31, 4).map((question) => ({
      stageNumber,
      worldId,
      levelId,
      question: { ...question, levelId },
    }))
  );
}

/**
 * Gathers all validated questions for a stage and difficulty tier
 * directly from existing world generators (zero duplicated question logic).
 */
export function getQuestionPoolForStage(
  stageNumber: number,
  difficulty: DifficultyTier,
  worldId: WorldId = 'math-mountain',
  seed = 101
): StageQuestionWrapper[] {
  if (worldId !== 'math-mountain') {
    return getSupportiveQuestionPoolForStage(worldId, stageNumber, difficulty, seed);
  }

  switch (stageNumber) {
    case 1:
      return [
        ...generateAngleSorterQuestions(difficulty),
        ...generateProtractorQuestions(difficulty),
        ...generateMissingAngleQuestions(difficulty),
        ...generateParallelDetectiveQuestions(difficulty),
      ].map((question) => ({ stageNumber: 1, levelId: 'mm-01-angles', question }));
    case 2:
      return [
        ...generateTriangleSorterQuestions(difficulty),
        ...generateShapeShifterQuestions(difficulty),
        ...generateDoubleClassificationQuestions(difficulty),
        ...generateTriangleDetectiveQuestions(difficulty),
      ].map((question) => ({
        stageNumber: 2,
        levelId: 'mm-02-triangle-classification',
        question,
      }));
    case 3:
      return [
        ...generateTriangleAngleHunterQuestions(difficulty),
        ...generateExteriorAngleDetectiveQuestions(difficulty),
        ...generateIsoscelesMysteryQuestions(difficulty),
        ...generateTriangleBuilderQuestions(difficulty),
        ...generateSideAngleDetectiveQuestions(difficulty),
        ...generateGeometryPuzzleLabQuestions(difficulty),
      ].map((question) => ({ stageNumber: 3, levelId: 'mm-03-triangle-properties', question }));
    case 4:
      return [
        ...generateAltitudeArchitectQuestions(difficulty),
        ...generateMedianBuilderQuestions(difficulty),
        ...generatePropertyDetectiveStage4Questions(difficulty),
      ].map((question) => ({ stageNumber: 4, levelId: 'mm-04-altitudes-medians', question }));
    case 5:
      return [
        ...generateAngleSplitterQuestions(difficulty),
        ...generatePerpBisectorBuilderQuestions(difficulty),
        ...generateGeometryInvestigatorQuestions(difficulty),
        ...generateConstructionMasterQuestions(difficulty),
        ...generatePropertyDetectiveStage5Questions(difficulty),
      ].map((question) => ({ stageNumber: 5, levelId: 'mm-05-bisectors', question }));
    case 6:
      return [
        ...generateCentroidHunterQuestions(difficulty),
        ...generateOrthocenterExplorerQuestions(difficulty),
        ...generateCircumcircleBuilderQuestions(difficulty),
        ...generateIncircleBuilderQuestions(difficulty),
        ...generateCenterDetectiveQuestions(difficulty),
        ...generateBalancePointQuestions(difficulty),
        ...generateCenterConstructionMasterQuestions(difficulty),
      ].map((question) => ({ stageNumber: 6, levelId: 'mm-06-triangle-centers', question }));
    case 7:
      return [
        ...generateTriangleTwinQuestions(difficulty),
        ...generateSuperpositionQuestions(difficulty),
        ...generateCongruenceDetectiveQuestions(difficulty),
        ...generateTriangleReplicaQuestions(difficulty),
        ...generateCorrespondenceQuestQuestions(difficulty),
        ...generateFalseEvidenceQuestions(difficulty),
        ...generateCongruencePuzzleQuestions(difficulty),
        ...generateReasoningMasterQuestions(difficulty),
      ].map((question) => ({ stageNumber: 7, levelId: 'mm-07-congruence', question }));
    case 8:
      return [
        ...generateSimilarityMatcherQuestions(difficulty),
        ...generateScaleMasterQuestions(difficulty),
        ...generateRatioDetectiveQuestions(difficulty),
        ...generateSimilarityInspectorQuestions(difficulty),
        ...generateMissingSideHunterQuestions(difficulty),
        ...generateParallelPathQuestions(difficulty),
        ...generateShadowExplorerQuestions(difficulty),
        ...generateAreaScalingQuestions(difficulty),
        ...generateSimilarityReasoningQuestions(difficulty),
      ].map((question) => ({ stageNumber: 8, levelId: 'mm-08-similarity', question }));
    case 9:
      return [
        ...generateHypotenuseHunterQuestions(difficulty),
        ...generateMissingLegQuestions(difficulty),
        ...generateTripleMatchQuestions(difficulty),
        ...generateRightTriangleDetectiveQuestions(difficulty),
        ...generateSquarePuzzleQuestions(difficulty),
        ...generateDistanceExplorerQuestions(difficulty),
        ...generateRealWorldRescueQuestions(difficulty),
        ...generatePythagoreanReasoningQuestions(difficulty),
      ].map((question) => ({ stageNumber: 9, levelId: 'mm-09-pythagorean', question }));
    case 10:
      return [
        ...generateQuadrilateralSorterQuestions(difficulty),
        ...generateShapeArchitectQuestions(difficulty),
        ...generateDiagonalDetectiveQuestions(difficulty),
        ...generateQuadAngleHunterQuestions(difficulty),
        ...generateAreaExpeditionQuestions(difficulty),
        ...generatePerimeterQuestQuestions(difficulty),
        ...generateFamilyTreeQuestions(difficulty),
        ...generateQuadReasoningQuestions(difficulty),
      ].map((question) => ({ stageNumber: 10, levelId: 'mm-10-quadrilaterals', question }));
    case 11:
      return [
        ...generateStatementReasonQuestions(difficulty),
        ...generateMissingProofStepQuestions(difficulty),
        ...generateProofSequenceQuestions(difficulty),
        ...generateProofDetectiveQuestions(difficulty),
        ...generateCongruenceProofBuilderQuestions(difficulty),
        ...generateSimilarityProofBuilderQuestions(difficulty),
        ...generateIndependentProofQuestions(difficulty),
      ].map((question) => ({ stageNumber: 11, levelId: 'mm-11-proofs', question }));
    default:
      return [];
  }
}

function inferWorldIdFromRef(ref: RevisionItemRef): WorldId {
  if (ref.worldId) return ref.worldId;
  if (isRegisteredConceptId(ref.conceptId)) {
    return getConceptDefinition(ref.conceptId).worldId;
  }
  if (ref.levelId.startsWith('si-')) return 'sound-island';
  if (ref.levelId.startsWith('wf-')) return 'word-forest';
  if (ref.levelId.startsWith('mv-')) return 'memory-valley';
  if (ref.levelId.startsWith('sk-')) return 'story-kingdom';
  if (ref.levelId.startsWith('fc-')) return 'focus-city';
  return 'math-mountain';
}

export function resolveQuestionByRef(ref: RevisionItemRef): StageQuestionWrapper | null {
  const worldId = inferWorldIdFromRef(ref);
  const seed = ref.seed ?? 101;
  const pool = getQuestionPoolForStage(ref.stageNumber, ref.difficulty, worldId, seed);
  const exact = pool.find((item) => item.question.id === ref.questionId);
  if (exact) return exact;

  // Fallback across all tiers/seeds if ID belongs to another tier or legacy backup
  const tiers: DifficultyTier[] = ['beginner', 'intermediate', 'advanced'];
  for (const tier of tiers) {
    const tierPool = getQuestionPoolForStage(ref.stageNumber, tier, worldId, seed);
    const match = tierPool.find((item) => item.question.id === ref.questionId);
    if (match) return match;
  }

  return pool[0] ?? null;
}

export function validateRevisionItemAnswer(
  wrapper: StageQuestionWrapper,
  rawSubmission: string
): {
  validInput: boolean;
  isCorrect: boolean;
  feedbackTitle: string;
  feedbackBody: string;
  workedSolution: string;
  expectedValue: string;
  detectedMisconceptionIds?: MisconceptionId[];
} {
  if ('worldId' in wrapper) {
    const trimmed = rawSubmission.trim();
    if (!trimmed) {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Answer needed',
        feedbackBody: 'Select or enter an answer before checking.',
        workedSolution: wrapper.question.workedSolution,
        expectedValue: wrapper.question.validAnswers[0] ?? '',
      };
    }
    const r = validateSupportiveAnswer(wrapper.question, rawSubmission);
    return {
      validInput: true,
      isCorrect: r.isCorrect,
      feedbackTitle: r.isCorrect ? 'Well reasoned!' : 'Not quite yet — take another look',
      feedbackBody: r.feedback,
      workedSolution: wrapper.question.workedSolution,
      expectedValue: wrapper.question.validAnswers[0] ?? '',
      detectedMisconceptionIds: r.detectedMisconceptionIds,
    };
  }

  switch (wrapper.stageNumber) {
    case 1: {
      const r = validateGeometryQuestionAnswer(wrapper.question, rawSubmission);
      return {
        validInput: r.validInput,
        isCorrect: r.isCorrect,
        feedbackTitle: r.feedbackTitle,
        feedbackBody: r.feedbackBody,
        workedSolution: r.workedSolution,
        expectedValue: wrapper.question.correctValue,
      };
    }
    case 2: {
      const r = validateTriangleQuestionAnswer(wrapper.question, rawSubmission);
      return {
        validInput: r.validInput,
        isCorrect: r.isCorrect,
        feedbackTitle: r.feedbackTitle,
        feedbackBody: r.feedbackBody,
        workedSolution: r.workedSolution,
        expectedValue: wrapper.question.correctValue,
      };
    }
    case 3: {
      const r = validateTrianglePropertyAnswer(wrapper.question, rawSubmission);
      return {
        validInput: r.validInput,
        isCorrect: r.isCorrect,
        feedbackTitle: r.feedbackTitle,
        feedbackBody: r.feedbackBody,
        workedSolution: r.workedSolution,
        expectedValue: wrapper.question.correctValue,
      };
    }
    case 4:
    case 5: {
      const r = validateSpecialLineQuestionAnswer(wrapper.question, rawSubmission);
      return {
        validInput: r.validInput,
        isCorrect: r.isCorrect,
        feedbackTitle: r.feedbackTitle,
        feedbackBody: r.feedbackBody,
        workedSolution: r.workedSolution,
        expectedValue: wrapper.question.correctValue,
      };
    }
    case 6: {
      const r = validateCenterQuestionAnswer(wrapper.question, rawSubmission);
      return {
        validInput: r.validInput,
        isCorrect: r.isCorrect,
        feedbackTitle: r.feedbackTitle,
        feedbackBody: r.feedbackBody,
        workedSolution: r.workedSolution,
        expectedValue: wrapper.question.correctValue,
      };
    }
    case 7: {
      const r = validateCongruenceQuestionAnswer(wrapper.question, rawSubmission);
      return {
        validInput: r.validInput,
        isCorrect: r.isCorrect,
        feedbackTitle: r.feedbackTitle,
        feedbackBody: r.feedbackBody,
        workedSolution: r.workedSolution,
        expectedValue: wrapper.question.correctValue,
      };
    }
    case 8: {
      const r = validateSimilarityQuestionAnswer(wrapper.question, rawSubmission);
      return {
        validInput: r.validInput,
        isCorrect: r.isCorrect,
        feedbackTitle: r.feedbackTitle,
        feedbackBody: r.feedbackBody,
        workedSolution: r.workedSolution,
        expectedValue: wrapper.question.correctValue,
      };
    }
    case 9: {
      const r = validatePythagoreanQuestionAnswer(wrapper.question, rawSubmission);
      return {
        validInput: r.validInput,
        isCorrect: r.correct,
        feedbackTitle: r.feedbackTitle,
        feedbackBody: r.feedbackBody,
        workedSolution: wrapper.question.workedSolution,
        expectedValue: wrapper.question.correctValue,
      };
    }
    case 10: {
      const r = validateQuadrilateralQuestionAnswer(wrapper.question, rawSubmission);
      return {
        validInput: r.validInput,
        isCorrect: r.correct,
        feedbackTitle: r.feedbackTitle,
        feedbackBody: r.feedbackBody,
        workedSolution: wrapper.question.workedSolution,
        expectedValue: wrapper.question.correctValue,
      };
    }
    case 11: {
      const r = validateProofQuestionAnswer(wrapper.question, rawSubmission);
      return {
        validInput: rawSubmission.trim().length > 0,
        isCorrect: r.isCorrect,
        feedbackTitle: r.feedbackTitle,
        feedbackBody: r.feedbackBody,
        workedSolution: wrapper.question.workedSolution,
        expectedValue: wrapper.question.correctValue,
      };
    }
  }
}

export interface SelectQuestionsForRevisionInput {
  profileId: string;
  mode: RevisionSessionMode;
  size: RevisionSessionSize;
  worldFilter?: WorldId | 'all';
  targetConceptId?: EducationalConceptId;
  manualDifficulty?: DifficultyTier;
  nodeProgress: Record<string, WorldNodeProgress>;
  conceptMastery?: Record<string, ConceptPerformanceRecord>;
  revisionQueue: RevisionQueueItem[];
  preferences?: AdaptivePreferences;
  seed?: number;
  referenceDateIso?: string;
}

function getWrapperConceptId(wrapper: StageQuestionWrapper): EducationalConceptId {
  return 'worldId' in wrapper ? wrapper.question.primaryConceptId : wrapper.question.conceptId;
}

function getWrapperWorldId(wrapper: StageQuestionWrapper): WorldId {
  return 'worldId' in wrapper ? wrapper.worldId : 'math-mountain';
}

function isWrapperMcq(wrapper: StageQuestionWrapper): boolean {
  return 'worldId' in wrapper
    ? wrapper.question.answerFormat === 'multiple-choice'
    : wrapper.question.inputMode === 'multiple-choice';
}

function matchesWrapperConcept(
  wrapper: StageQuestionWrapper,
  conceptId: EducationalConceptId
): boolean {
  if ('worldId' in wrapper) {
    return (
      wrapper.question.primaryConceptId === conceptId ||
      (wrapper.question.conceptIds as string[]).includes(conceptId)
    );
  }
  return wrapper.question.conceptId === conceptId;
}

/**
 * Selects a varied, non-MCQ-only, seeded deterministic sequence of questions from unlocked stages.
 * Defaults worldFilter to 'math-mountain' when omitted (preserving Math Mountain Revision Camp APIs)
 * while inferring non-math targetConceptId worlds and supporting explicit 'all' or any supportive world.
 */
export function buildRevisionSessionPlan(
  input: SelectQuestionsForRevisionInput
): RevisionSessionState {
  const nowIso = input.referenceDateIso ?? new Date().toISOString();
  const baseSeed =
    typeof input.seed === 'number'
      ? input.seed
      : Math.abs(
          Math.floor(Date.parse(nowIso) / 1000) ^
            input.profileId.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7)
        );
  const rng = mulberry32(baseSeed);
  const targetCount = SPACED_REVISION_CONFIG.sessionQuestionCounts[input.size];

  let effectiveWorldFilter: WorldId | 'all' = input.worldFilter ?? 'math-mountain';
  if (
    !input.worldFilter &&
    input.mode === 'concept' &&
    input.targetConceptId &&
    isRegisteredConceptId(input.targetConceptId)
  ) {
    effectiveWorldFilter = getConceptDefinition(input.targetConceptId).worldId;
  }

  // Collect unlocked concepts cleanly (never pick locked concepts!)
  const unlockedConcepts = getUnlockedConceptDefinitions(
    input.nodeProgress,
    effectiveWorldFilter
  ).filter(
    (c) =>
      c.generatorSupport &&
      (c.worldId !== 'math-mountain' || (c.stageNumber >= 1 && c.stageNumber <= 11))
  );

  const fallbackPool =
    unlockedConcepts.length > 0
      ? unlockedConcepts
      : effectiveWorldFilter === 'all' || effectiveWorldFilter === 'math-mountain'
      ? ALL_CONCEPT_IDS.map((id) => getConceptDefinition(id)).filter((c) => c.stageNumber === 1)
      : getUnlockedConceptDefinitions(
          Object.fromEntries(
            WORLDS.find((w) => w.id === effectiveWorldFilter)?.nodes.map((n) => [
              n.id,
              {
                compositeId: `${input.profileId}::${n.id}`,
                profileId: input.profileId,
                worldId: effectiveWorldFilter,
                nodeId: n.id,
                status: (n.order === 1 ? 'available' : 'locked') as WorldNodeProgress['status'],
                starsEarned: 0,
                masteryScore: 0,
                attempts: 0,
                lastPracticedAt: null,
              },
            ]) ?? []
          ),
          effectiveWorldFilter
        );

  const prioritizedQueue = buildManageableRevisionQueue(
    input.revisionQueue,
    input.conceptMastery,
    input.nodeProgress,
    nowIso
  );

  // Pick candidate concept list based on selected mode
  let candidateConcepts: EducationalConceptId[] = [];

  if (
    input.mode === 'concept' &&
    input.targetConceptId &&
    isRegisteredConceptId(input.targetConceptId)
  ) {
    const def = getConceptDefinition(input.targetConceptId);
    const unlocked = unlockedConcepts.some((c) => c.levelId === def.levelId);
    if (unlocked && def.generatorSupport) {
      candidateConcepts = [def.conceptId];
    }
  } else if (input.mode === 'misconception') {
    candidateConcepts = Object.values(input.conceptMastery ?? {})
      .filter((rec) => getActiveMisconceptions(rec.activeMisconceptions).length > 0)
      .map((rec) => rec.conceptId)
      .filter((cid) => unlockedConcepts.some((u) => u.conceptId === cid));
  } else if (input.mode === 'challenging') {
    candidateConcepts = Object.values(input.conceptMastery ?? {})
      .filter((rec) => rec.masteryPercent >= 65)
      .map((rec) => rec.conceptId)
      .filter((cid) => unlockedConcepts.some((u) => u.conceptId === cid));
  } else if (input.mode === 'recommended') {
    for (const qEntry of prioritizedQueue) {
      if (
        qEntry.item.conceptId &&
        unlockedConcepts.some((u) => u.conceptId === qEntry.item.conceptId)
      ) {
        candidateConcepts.push(qEntry.item.conceptId);
      } else {
        const match = unlockedConcepts.find((u) => u.levelId === qEntry.item.nodeId);
        if (match) candidateConcepts.push(match.conceptId);
      }
    }
  }

  if (candidateConcepts.length === 0) {
    candidateConcepts = fallbackPool.map((c) => c.conceptId);
  }

  if (effectiveWorldFilter === 'all' && input.mode !== 'concept' && candidateConcepts.length > 1) {
    const byWorld = new Map<WorldId, EducationalConceptId[]>();
    for (const cid of candidateConcepts) {
      const wId = getConceptDefinition(cid).worldId;
      const list = byWorld.get(wId) ?? [];
      list.push(cid);
      byWorld.set(wId, list);
    }
    const worldQueues = Array.from(byWorld.values());
    const interleaved: EducationalConceptId[] = [];
    let added = true;
    while (added) {
      added = false;
      for (const q of worldQueues) {
        const next = q.shift();
        if (next) {
          interleaved.push(next);
          added = true;
        }
      }
    }
    candidateConcepts = interleaved;
  }

  // Spread across concepts deterministically and avoid repeating exact recent questions
  const usedQuestionIds = new Set<string>();
  const items: RevisionItemRef[] = [];
  let cursor = 0;
  let guard = 0;

  while (items.length < targetCount && guard < targetCount * 8) {
    guard += 1;
    const conceptId = candidateConcepts[cursor % candidateConcepts.length];
    cursor += 1;

    const conceptDef = getConceptDefinition(conceptId);
    const conceptRec = input.conceptMastery?.[conceptId];
    const diffDecision =
      input.mode === 'challenging'
        ? { difficulty: 'advanced' as DifficultyTier }
        : recommendConceptDifficulty({
            conceptRecord: conceptRec,
            preferences: input.preferences,
            manualOverride: input.manualDifficulty,
          });

    const stageSeed = baseSeed + guard * 7;
    const stagePool = getQuestionPoolForStage(
      conceptDef.stageNumber,
      diffDecision.difficulty,
      conceptDef.worldId,
      stageSeed
    );
    const recentIds = new Set(conceptRec?.recentQuestionIds ?? []);

    // Prefer matching exact concept first, else any question from that stage
    let conceptMatches = stagePool.filter((w) => matchesWrapperConcept(w, conceptId));
    if (conceptMatches.length === 0) {
      conceptMatches = stagePool;
    }

    // Encourage interactive construction/numeric/proof/planning variety when available
    const unseen = conceptMatches.filter(
      (w) => !usedQuestionIds.has(w.question.id) && !recentIds.has(w.question.id)
    );
    const nonDuplicate = conceptMatches.filter((w) => !usedQuestionIds.has(w.question.id));
    const bucket = unseen.length > 0 ? unseen : nonDuplicate.length > 0 ? nonDuplicate : conceptMatches;
    if (bucket.length === 0) continue;

    // Sort bucket gently so non-MCQ formats have fair representation before seeded selection
    const interactiveOrNonMcq = bucket.filter((w) => !isWrapperMcq(w));
    const sourcePool =
      interactiveOrNonMcq.length > 0 && items.length % 2 === 1 ? interactiveOrNonMcq : bucket;

    const pickIdx = Math.floor(rng() * sourcePool.length);
    const picked = sourcePool[pickIdx];
    usedQuestionIds.add(picked.question.id);

    items.push({
      itemIndex: items.length,
      worldId: getWrapperWorldId(picked),
      stageNumber: picked.stageNumber,
      levelId: picked.levelId,
      conceptId: getWrapperConceptId(picked),
      difficulty: picked.question.difficulty,
      questionId: picked.question.id,
      seed: stageSeed,
      promptSummary: picked.question.prompt,
    });

    // If concept-specific mode only has 1 concept, fill remaining slots safely from same stage
    if (input.mode === 'concept' && candidateConcepts.length === 1 && guard >= targetCount) {
      const stageSiblings = unlockedConcepts
        .filter((u) => u.levelId === conceptDef.levelId)
        .map((u) => u.conceptId);
      if (stageSiblings.length > 1) {
        candidateConcepts = Array.from(new Set([...candidateConcepts, ...stageSiblings]));
      }
    }
  }

  return {
    sessionId: `rev-${input.profileId}-${baseSeed}`,
    profileId: input.profileId,
    mode: input.mode,
    size: input.size,
    worldFilter: effectiveWorldFilter,
    targetConceptId: input.targetConceptId,
    seed: baseSeed,
    items,
    currentIndex: 0,
    submittedAnswers: {},
    resultsByItem: {},
    hintsByItem: {},
    workedSolutionViewedByItem: {},
    attemptsByItem: {},
    completedEventIds: [],
    startedAt: nowIso,
    updatedAt: nowIso,
    status: 'in_progress',
  };
}

/**
 * Selects an equivalent fresh question for a student who viewed a complete worked solution
 * so they can demonstrate independent understanding on a fresh problem.
 */
export function selectEquivalentFollowUpQuestion(
  currentItem: RevisionItemRef,
  excludeQuestionIds: string[] = []
): RevisionItemRef | null {
  const worldId = inferWorldIdFromRef(currentItem);
  const nextSeed = (currentItem.seed ?? 101) + 101;
  const pool = getQuestionPoolForStage(
    currentItem.stageNumber,
    currentItem.difficulty,
    worldId,
    nextSeed
  );
  const excluded = new Set([currentItem.questionId, ...excludeQuestionIds]);
  const sameConcept = pool.filter(
    (w) => matchesWrapperConcept(w, currentItem.conceptId) && !excluded.has(w.question.id)
  );
  const sameStage = pool.filter((w) => !excluded.has(w.question.id));
  const target = sameConcept[0] ?? sameStage[0] ?? null;
  if (!target) return null;

  return {
    itemIndex: currentItem.itemIndex,
    worldId: getWrapperWorldId(target),
    stageNumber: target.stageNumber,
    levelId: target.levelId,
    conceptId: getWrapperConceptId(target),
    difficulty: target.question.difficulty,
    questionId: target.question.id,
    seed: nextSeed,
    promptSummary: target.question.prompt,
    isEquivalentFollowUp: true,
  };
}

export function getUnlockedStageCount(
  nodeProgress: Record<string, WorldNodeProgress>,
  worldId: WorldId | 'all' = 'math-mountain'
): number {
  const worlds = worldId === 'all' ? WORLDS : WORLDS.filter((w) => w.id === worldId);
  return worlds.reduce(
    (count, w) =>
      count +
      w.nodes.filter(
        (n) =>
          (w.id !== 'math-mountain' || n.order <= 11) && isNodeUnlockedNode(n.id, nodeProgress)
      ).length,
    0
  );
}

function isNodeUnlockedNode(
  nodeId: string,
  nodeProgress: Record<string, WorldNodeProgress>
): boolean {
  const prog = nodeProgress[nodeId];
  return Boolean(prog && prog.status !== 'locked');
}
