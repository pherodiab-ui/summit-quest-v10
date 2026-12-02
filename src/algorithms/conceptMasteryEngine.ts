import {
  EVIDENCE_WEIGHT_CONFIG,
  MASTERY_BAND_LABELS,
  MASTERY_THRESHOLD_CONFIG,
} from '../constants/adaptiveConfig';
import {
  getConceptDefinition,
  getConceptDomain,
  isRegisteredConceptId,
} from '../constants/conceptRegistry';
import type {
  ConceptAttemptMeta,
  EvidenceQualityTier,
  MasteryClassificationBand,
  MisconceptionId,
  PerformanceEvidenceEvent,
} from '../types/adaptive';
import type {
  ConceptPerformanceRecord,
  DifficultyTier,
} from '../types/activity';
import type { EducationalConceptId } from '../types/supportive';
import type { WorldId } from '../types/world';
import { createInitialAdaptiveState, updateAdaptiveDifficulty } from './adaptiveDifficulty';
import {
  detectMisconceptionsFromAttempt,
  updateMisconceptionRecords,
} from './misconceptionEngine';

export interface EvaluateEvidenceQualityInput {
  isCorrect: boolean;
  firstAttemptCorrect?: boolean;
  attempts?: number;
  hintsUsed?: number;
  viewedWorkedSolution?: boolean;
  isPausedOrAbandoned?: boolean;
  isRepeatedQuestion?: boolean;
  activityType?: string;
}

export function evaluateEvidenceQuality(
  input: EvaluateEvidenceQualityInput
): EvidenceQualityTier {
  if (input.isPausedOrAbandoned) return 'none';

  const hints = input.hintsUsed ?? 0;
  const attempts = input.attempts ?? 1;

  if (!input.isCorrect) {
    // Valid submitted incorrect responses provide genuine diagnostic evidence
    return attempts <= 1 && hints === 0 ? 'strong' : 'moderate';
  }

  // Reproducing after viewing the full worked solution is learning exposure, not independent mastery
  if (input.viewedWorkedSolution || input.isRepeatedQuestion) {
    return 'limited';
  }

  if (hints === 0 && (input.firstAttemptCorrect ?? attempts <= 1)) {
    return 'strong';
  }

  if (hints <= 1 && attempts <= 2) {
    return 'moderate';
  }

  return 'limited';
}

export const evaluateEvidenceQualitySafe = evaluateEvidenceQuality;

export function classifyMasteryBand(
  masteryPercent: number,
  evidenceCount: number,
  independentSuccessCount: number
): MasteryClassificationBand {
  if (evidenceCount < MASTERY_THRESHOLD_CONFIG.minEvidenceForAssessment) {
    return 'unassessed';
  }
  if (
    masteryPercent >= MASTERY_THRESHOLD_CONFIG.masteredMinScore &&
    evidenceCount >= MASTERY_THRESHOLD_CONFIG.masteredMinEvidence &&
    independentSuccessCount >= MASTERY_THRESHOLD_CONFIG.masteredMinIndependentSuccesses
  ) {
    return 'mastered';
  }
  if (masteryPercent >= MASTERY_THRESHOLD_CONFIG.proficientMax + 1) {
    return 'proficient';
  }
  if (masteryPercent >= MASTERY_THRESHOLD_CONFIG.needsPracticeMax + 1) {
    return 'developing';
  }
  return 'needs-practice';
}

export function getMasteryBandMeta(band: MasteryClassificationBand) {
  return MASTERY_BAND_LABELS[band];
}

export interface ConceptMasteryUpdateResult {
  record: ConceptPerformanceRecord;
  evidenceEvent: PerformanceEvidenceEvent | null;
  evidenceTier: EvidenceQualityTier;
  detectedMisconceptions: MisconceptionId[];
  duplicateIgnored: boolean;
  pausedIgnored: boolean;
}

const TIER_RANK: Record<DifficultyTier, number> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
};

export function createInitialConceptRecord(
  profileId: string,
  conceptId: EducationalConceptId,
  worldId: WorldId,
  levelId: string,
  timestampIso: string
): ConceptPerformanceRecord {
  return {
    compositeId: `${profileId}::${conceptId}`,
    profileId,
    conceptId,
    worldId,
    levelId,
    bestDifficulty: 'beginner',
    correctCount: 0,
    incorrectCount: 0,
    masteryPercent: 0,
    adaptiveState: createInitialAdaptiveState(worldId),
    lastPracticedAt: timestampIso,
    confidencePercent: 0,
    evidenceCount: 0,
    independentSuccessCount: 0,
    assistedSuccessCount: 0,
    statusBand: 'unassessed',
    recentQuestionIds: [],
    activeMisconceptions: [],
    recommendedDifficulty: 'beginner',
    difficultyCooldownRemaining: 0,
    processedEventIds: [],
  };
}

export interface UpdateConceptMasteryInput {
  profileId: string;
  conceptId: EducationalConceptId;
  worldId: WorldId;
  levelId: string;
  difficulty: DifficultyTier;
  isCorrect: boolean;
  existingRecord?: ConceptPerformanceRecord;
  meta?: ConceptAttemptMeta;
  expectedValue?: string;
}

/**
 * Pure bounded Concept Mastery updater:
 * - Bounded 0–100 score.
 * - Tracks evidenceCount & confidencePercent separately from masteryPercent.
 * - Single successful answer never marks a new concept as mastered.
 * - Attenuates repeated identical questions.
 * - Protects paused/abandoned tasks and accessibility usage from penalty.
 * - Deduplicates identical eventIds safely.
 */
export function updateConceptMasteryRecord(
  input: UpdateConceptMasteryInput
): ConceptMasteryUpdateResult {
  const timestampIso = input.meta?.timestampIso ?? new Date().toISOString();
  const conceptDef = isRegisteredConceptId(input.conceptId)
    ? getConceptDefinition(input.conceptId)
    : null;
  const resolvedLevelId = conceptDef?.levelId ?? input.levelId;

  const base =
    input.existingRecord ??
    createInitialConceptRecord(
      input.profileId,
      input.conceptId,
      input.worldId,
      resolvedLevelId,
      timestampIso
    );

  const eventId = input.meta?.eventId?.trim();
  const processedIds = base.processedEventIds ?? [];
  if (eventId && processedIds.includes(eventId)) {
    return {
      record: base,
      evidenceEvent: null,
      evidenceTier: 'none',
      detectedMisconceptions: [],
      duplicateIgnored: true,
      pausedIgnored: false,
    };
  }

  if (input.meta?.isPausedOrAbandoned) {
    return {
      record: base,
      evidenceEvent: null,
      evidenceTier: 'none',
      detectedMisconceptions: [],
      duplicateIgnored: false,
      pausedIgnored: true,
    };
  }

  const questionId = input.meta?.questionId?.trim();
  const recentQs = base.recentQuestionIds ?? [];
  const isRepeatedQuestion = Boolean(questionId && recentQs.includes(questionId));
  const viewedWorkedSolution = Boolean(input.meta?.viewedWorkedSolution);
  const hintsUsed = Math.max(0, input.meta?.hintsUsed ?? 0);
  const attempts = Math.max(1, input.meta?.attempts ?? 1);
  const firstAttemptCorrect =
    input.meta?.firstAttemptCorrect ?? (input.isCorrect && attempts === 1 && hintsUsed === 0);

  const evidenceTier = evaluateEvidenceQualitySafe({
    isCorrect: input.isCorrect,
    firstAttemptCorrect,
    attempts,
    hintsUsed,
    viewedWorkedSolution,
    isPausedOrAbandoned: false,
    isRepeatedQuestion,
    activityType: input.meta?.activityType,
  });

  const isIndependent =
    input.isCorrect && !viewedWorkedSolution && hintsUsed === 0 && !isRepeatedQuestion;

  const detectedMisconceptions = detectMisconceptionsFromAttempt({
    conceptId: input.conceptId,
    isCorrect: input.isCorrect,
    questionId,
    submittedValue: input.meta?.submittedValue,
    expectedValue: input.expectedValue,
    extraMisconceptionIds: input.meta?.detectedMisconceptionIds,
  });

  // Compute bounded mastery delta
  const prevEvidence = base.evidenceCount ?? base.correctCount + base.incorrectCount;
  const currentScore =
    prevEvidence === 0
      ? MASTERY_THRESHOLD_CONFIG.firstExposureAnchor
      : base.masteryPercent;

  let rawDelta = 0;
  if (input.isCorrect) {
    if (viewedWorkedSolution) {
      rawDelta = EVIDENCE_WEIGHT_CONFIG.workedSolutionExposureDelta;
    } else if (evidenceTier === 'strong') {
      rawDelta = EVIDENCE_WEIGHT_CONFIG.strongCorrectDelta;
    } else if (evidenceTier === 'moderate') {
      rawDelta = EVIDENCE_WEIGHT_CONFIG.moderateCorrectDelta;
    } else {
      rawDelta = EVIDENCE_WEIGHT_CONFIG.limitedCorrectDelta;
    }
    if (isRepeatedQuestion && !input.meta?.isEquivalentFollowUp) {
      rawDelta = Math.max(1, Math.round(rawDelta * EVIDENCE_WEIGHT_CONFIG.repeatedIdenticalQuestionMultiplier));
    }
  } else {
    if (base.masteryPercent >= EVIDENCE_WEIGHT_CONFIG.highMasteryGuardThreshold && prevEvidence >= 3) {
      rawDelta = EVIDENCE_WEIGHT_CONFIG.isolatedErrorHighMasteryCap;
    } else {
      rawDelta = EVIDENCE_WEIGHT_CONFIG.incorrectDelta;
    }
  }

  const nextMasteryPercent = Math.max(0, Math.min(100, currentScore + rawDelta));

  // Separate evidence & confidence updates
  const evidenceIncrement = viewedWorkedSolution
    ? 0
    : isRepeatedQuestion && !input.meta?.isEquivalentFollowUp
    ? 0.35
    : 1;
  const nextEvidenceCount = Number((prevEvidence + evidenceIncrement).toFixed(2));
  const nextIndependentSuccesses =
    (base.independentSuccessCount ?? (base.correctCount > 0 ? Math.min(base.correctCount, 1) : 0)) +
    (isIndependent ? 1 : 0);
  const nextAssistedSuccesses =
    (base.assistedSuccessCount ?? 0) + (input.isCorrect && !isIndependent ? 1 : 0);

  const confidenceGain = viewedWorkedSolution
    ? 0
    : Math.round(
        EVIDENCE_WEIGHT_CONFIG.confidenceDelta[evidenceTier] *
          (isRepeatedQuestion ? EVIDENCE_WEIGHT_CONFIG.repeatedIdenticalQuestionMultiplier : 1)
      );
  const nextConfidence = Math.max(
    0,
    Math.min(100, (base.confidencePercent ?? Math.min(80, prevEvidence * 20)) + confidenceGain)
  );

  // Adaptive difficulty rolling tracker (single tier step max + hysteresis)
  const nextAdaptiveBase = updateAdaptiveDifficulty(
    base.adaptiveState ?? createInitialAdaptiveState(input.worldId),
    input.isCorrect && !viewedWorkedSolution
  );
  const prevRecDiff: DifficultyTier =
    base.recommendedDifficulty ?? base.adaptiveState?.recommendedDifficulty ?? 'beginner';
  let nextRecDiff: DifficultyTier = prevRecDiff;
  let nextCooldown = Math.max(0, (base.difficultyCooldownRemaining ?? 0) - 1);

  if (nextCooldown === 0 && !viewedWorkedSolution) {
    const streak = nextAdaptiveBase.consecutiveCorrect;
    const misses = nextAdaptiveBase.consecutiveMisses;
    if (
      input.isCorrect &&
      isIndependent &&
      nextEvidenceCount >= 3 &&
      (streak === 0 || streak >= 3) &&
      base.adaptiveState.consecutiveCorrect + 1 >= 3
    ) {
      if (prevRecDiff === 'beginner') {
        nextRecDiff = 'intermediate';
        nextCooldown = 2;
      } else if (prevRecDiff === 'intermediate') {
        nextRecDiff = 'advanced';
        nextCooldown = 2;
      }
    } else if (
      !input.isCorrect &&
      (misses === 0 || misses >= 2) &&
      base.adaptiveState.consecutiveMisses + 1 >= 2
    ) {
      if (prevRecDiff === 'advanced') {
        nextRecDiff = 'intermediate';
        nextCooldown = 2;
      } else if (prevRecDiff === 'intermediate') {
        nextRecDiff = 'beginner';
        nextCooldown = 2;
      }
    }
  }

  const nextBestDifficulty: DifficultyTier =
    isIndependent && TIER_RANK[input.difficulty] > TIER_RANK[base.bestDifficulty]
      ? input.difficulty
      : base.bestDifficulty;

  const nextRecentQuestions = questionId
    ? Array.from(new Set([...recentQs, questionId])).slice(
        -EVIDENCE_WEIGHT_CONFIG.maxRecentQuestionsTracked
      )
    : recentQs;

  const nextProcessedIds = eventId
    ? [...processedIds, eventId].slice(-EVIDENCE_WEIGHT_CONFIG.maxProcessedEventHistory)
    : processedIds;

  const nextMisconceptions = updateMisconceptionRecords(
    base.activeMisconceptions,
    input.conceptId,
    detectedMisconceptions,
    questionId,
    input.isCorrect,
    isIndependent,
    timestampIso
  );

  const nextBand = classifyMasteryBand(
    nextMasteryPercent,
    nextEvidenceCount,
    nextIndependentSuccesses
  );

  const updatedRecord: ConceptPerformanceRecord = {
    ...base,
    compositeId: `${input.profileId}::${input.conceptId}`,
    profileId: input.profileId,
    conceptId: input.conceptId,
    worldId: input.worldId,
    levelId: resolvedLevelId,
    bestDifficulty: nextBestDifficulty,
    correctCount: base.correctCount + (input.isCorrect ? 1 : 0),
    incorrectCount: base.incorrectCount + (input.isCorrect ? 0 : 1),
    masteryPercent: nextMasteryPercent,
    adaptiveState: {
      ...nextAdaptiveBase,
      recommendedDifficulty: nextRecDiff,
      difficultyCooldownRemaining: nextCooldown,
    },
    lastPracticedAt: timestampIso,
    confidencePercent: nextConfidence,
    evidenceCount: nextEvidenceCount,
    independentSuccessCount: nextIndependentSuccesses,
    assistedSuccessCount: nextAssistedSuccesses,
    statusBand: nextBand,
    recentQuestionIds: nextRecentQuestions,
    activeMisconceptions: nextMisconceptions,
    recommendedDifficulty: nextRecDiff,
    difficultyCooldownRemaining: nextCooldown,
    processedEventIds: nextProcessedIds,
  };

  const resolvedEventId =
    eventId ?? `pevt-${input.profileId}-${input.conceptId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const resolvedDomain =
    input.meta?.domain ??
    (isRegisteredConceptId(input.conceptId) ? getConceptDomain(input.conceptId) : undefined);
  const resolvedAssistanceType =
    input.meta?.assistanceType ??
    (viewedWorkedSolution
      ? 'worked-solution'
      : hintsUsed > 0
      ? 'hints'
      : input.meta?.isVisualFallbackForAudio
      ? 'visual-fallback'
      : input.meta?.readingSupportUsed
      ? 'tts'
      : 'none');

  const evidenceEvent: PerformanceEvidenceEvent = {
    compositeId: `${input.profileId}::${resolvedEventId}`,
    eventId: resolvedEventId,
    profileId: input.profileId,
    worldId: input.worldId,
    levelId: resolvedLevelId,
    activityId: input.meta?.activityId ?? `${resolvedLevelId}-practice`,
    questionId: questionId ?? `q-${input.conceptId}`,
    conceptIds: [input.conceptId],
    domain: resolvedDomain,
    difficulty: input.difficulty,
    activityType:
      input.meta?.activityType ??
      (input.worldId === 'math-mountain' ? 'geometry-problem' : 'supportive-exercise'),
    firstAttemptCorrect,
    finalCorrect: input.isCorrect,
    attempts,
    hintsUsed,
    viewedWorkedSolution,
    isIndependentlyDemonstrated: isIndependent,
    isPausedOrAbandoned: false,
    evidenceTier,
    detectedMisconceptionIds: detectedMisconceptions,
    assistanceType: resolvedAssistanceType,
    readingSupportUsed: input.meta?.readingSupportUsed,
    isVisualFallbackForAudio: input.meta?.isVisualFallbackForAudio,
    presentationMode: input.meta?.presentationMode,
    seed: input.meta?.seed,
    recordedAt: timestampIso,
  };

  return {
    record: updatedRecord,
    evidenceEvent,
    evidenceTier,
    detectedMisconceptions,
    duplicateIgnored: false,
    pausedIgnored: false,
  };
}

export function resolveConceptStatusBand(
  record: ConceptPerformanceRecord | undefined
): MasteryClassificationBand {
  if (!record) return 'unassessed';
  if (record.statusBand) return record.statusBand;
  const evidence = record.evidenceCount ?? record.correctCount + record.incorrectCount;
  const indep = record.independentSuccessCount ?? record.correctCount;
  return classifyMasteryBand(record.masteryPercent, evidence, indep);
}
