import type { AdaptivePreferences, MasteryClassificationBand } from '../types/adaptive';

/**
 * Centralized Phase 10 Adaptive Learning & Spaced Revision engineering defaults.
 *
 * NOTE: These thresholds, evidence weights, cooldown counts, and review interval
 * ladders are configurable software engineering defaults for local personalization—not
 * a clinically validated psychometric model or formal academic grading standard.
 */

export const DEFAULT_ADAPTIVE_PREFERENCES: AdaptivePreferences = {
  autoDifficultyEnabled: true,
  practiceMode: 'adaptive',
  preferredDifficulty: 'beginner',
  preferredRevisionSize: 'standard',
  showRevisionRecommendations: true,
  companionSuggestionsEnabled: true,
};

export const MASTERY_THRESHOLD_CONFIG = {
  /** Initial score for a concept with no prior evidence */
  initialBaselineScore: 0,
  /** Score anchor applied when transitioning from 0 evidence to first assessment */
  firstExposureAnchor: 50,
  /** Classification bands (engineering defaults, 0–100 scale) */
  needsPracticeMax: 39,
  developingMax: 69,
  proficientMax: 84,
  masteredMinScore: 85,
  /** Minimum total weighted evidence count before "mastered" can be awarded */
  masteredMinEvidence: 3,
  /** Minimum independent successes before "mastered" can be awarded */
  masteredMinIndependentSuccesses: 2,
  /** Minimum evidence before moving out of 'unassessed' */
  minEvidenceForAssessment: 1,
} as const;

export const EVIDENCE_WEIGHT_CONFIG = {
  strongCorrectDelta: 14,
  moderateCorrectDelta: 8,
  limitedCorrectDelta: 4,
  /** Maximum learning-exposure gain when reproducing after a worked solution (does not grant mastery alone) */
  workedSolutionExposureDelta: 2,
  /** Gradual drop for an incorrect answer (softened further when high prior mastery shows an isolated error) */
  incorrectDelta: -7,
  isolatedErrorHighMasteryCap: -5,
  highMasteryGuardThreshold: 80,
  /** Weight multiplier when encountering the exact same question ID already seen recently */
  repeatedIdenticalQuestionMultiplier: 0.35,
  /** Confidence gain per evidence tier */
  confidenceDelta: {
    strong: 28,
    moderate: 18,
    limited: 8,
    none: 0,
  },
  maxProcessedEventHistory: 80,
  maxRecentQuestionsTracked: 24,
} as const;

export const ADAPTIVE_DIFFICULTY_CONFIG = {
  /** Minimum independent/assessed evidence before recommending a step UP */
  minEvidenceForPromotion: 3,
  /** Consecutive strong/independent correct items needed to step UP by 1 tier */
  promoteConsecutiveCorrect: 3,
  /** Consecutive missed items needed to step DOWN by 1 tier */
  demoteConsecutiveMisses: 2,
  /** Number of subsequent questions to hold steady after any tier transition (prevents rapid oscillation) */
  hysteresisCooldownQuestions: 2,
  /** Maximum difficulty step change at one time */
  maxTierStepPerChange: 1,
} as const;

export const SPACED_REVISION_CONFIG = {
  /** Configurable initial interval ladder (days) */
  intervalLadderDays: [1, 3, 7, 14, 30, 60] as const,
  minIntervalDays: 1,
  maxIntervalDays: 60,
  /** Maximum active revision recommendations surfaced so students aren't overwhelmed after an absence */
  maxBacklogRecommendations: 5,
  /** Overdue days cap in priority scoring so weeks away doesn't bury other concepts */
  overdueScoreCapDays: 21,
  /** Question counts per configurable Revision Camp size */
  sessionQuestionCounts: {
    quick: 3,
    standard: 5,
    extended: 10,
  } as const,
  /** Minimum evidence count required to consider a concept strongly overdue vs first-time practice */
  minScoreForLongIntervalJump: 75,
} as const;

export const MASTERY_BAND_LABELS: Record<
  MasteryClassificationBand,
  { studentLabel: string; shortTag: string; description: string }
> = {
  unassessed: {
    studentLabel: 'Not Explored Yet',
    shortTag: 'Not explored',
    description: 'Try a lesson or practice round to gather learning evidence here.',
  },
  'needs-practice': {
    studentLabel: 'Ready for More Practice',
    shortTag: 'More practice',
    description: 'Guided examples and a quick review will help strengthen this relationship.',
  },
  developing: {
    studentLabel: 'Currently Learning',
    shortTag: 'Learning',
    description: 'You are building familiarity—steady practice will grow your confidence.',
  },
  proficient: {
    studentLabel: 'Well Understood',
    shortTag: 'Understood',
    description: 'Consistent accuracy across recent problems.',
  },
  mastered: {
    studentLabel: 'Demonstrated Mastery',
    shortTag: 'Mastered',
    description: 'Multiple independent problems solved cleanly across varied tasks.',
  },
};
