import { ADAPTIVE_DIFFICULTY_CONFIG, DEFAULT_ADAPTIVE_PREFERENCES, SPACED_REVISION_CONFIG } from '../constants/adaptiveConfig';
import { getConceptDefinition, isRegisteredConceptId } from '../constants/conceptRegistry';
import type {
  AdaptivePreferences,
  EvidenceQualityTier,
  MisconceptionId,
} from '../types/adaptive';
import type { ConceptPerformanceRecord, DifficultyTier } from '../types/activity';
import type { AdaptiveDifficultyState, RevisionQueueItem } from '../types/progression';
import type { WorldId, WorldNodeProgress } from '../types/world';

/**
 * Legacy Tier 1..5 deterministic adaptive difficulty controller (preserved for backward compatibility).
 */
export function updateAdaptiveDifficulty(
  current: AdaptiveDifficultyState,
  isCorrect: boolean
): AdaptiveDifficultyState {
  if (isCorrect) {
    const nextStreak = current.consecutiveCorrect + 1;
    const shouldStepUp = nextStreak >= 3 && current.tier < 5;
    const nextTier = (shouldStepUp ? current.tier + 1 : current.tier) as 1 | 2 | 3 | 4 | 5;
    return {
      ...current,
      tier: nextTier,
      consecutiveCorrect: shouldStepUp ? 0 : nextStreak,
      consecutiveMisses: 0,
      recommendedScaffold: nextTier <= 2 ? 'visual-guided' : nextTier <= 4 ? 'standard' : 'challenge',
    };
  }

  const nextMisses = current.consecutiveMisses + 1;
  const shouldStepDown = nextMisses >= 2 && current.tier > 1;
  const nextTier = (shouldStepDown ? current.tier - 1 : current.tier) as 1 | 2 | 3 | 4 | 5;
  return {
    ...current,
    tier: nextTier,
    consecutiveCorrect: 0,
    consecutiveMisses: shouldStepDown ? 0 : nextMisses,
    recommendedScaffold: nextTier <= 2 ? 'visual-guided' : 'standard',
  };
}

export function createInitialAdaptiveState(worldId: WorldId): AdaptiveDifficultyState {
  return {
    worldId,
    tier: 1,
    consecutiveCorrect: 0,
    consecutiveMisses: 0,
    recommendedScaffold: 'visual-guided',
    recommendedDifficulty: 'beginner',
    difficultyCooldownRemaining: 0,
  };
}

/**
 * Phase 10 rolling 3-tier difficulty recommender respecting:
 * - Adaptive vs Manual Practice mode.
 * - Single-tier max change per step (beginner <-> intermediate <-> advanced).
 * - Cooldown / hysteresis to prevent rapid oscillation.
 * - Accessibility settings NEVER reduce recommended difficulty.
 */
export function recommendConceptDifficulty(options: {
  conceptRecord?: ConceptPerformanceRecord;
  preferences?: AdaptivePreferences;
  manualOverride?: DifficultyTier;
}): {
  difficulty: DifficultyTier;
  mode: 'adaptive' | 'manual';
  reason: string;
} {
  const prefs = options.preferences ?? DEFAULT_ADAPTIVE_PREFERENCES;

  if (options.manualOverride) {
    return {
      difficulty: options.manualOverride,
      mode: 'manual',
      reason: `Using your selected ${options.manualOverride} difficulty tier.`,
    };
  }

  if (prefs.practiceMode === 'manual' || !prefs.autoDifficultyEnabled) {
    return {
      difficulty: prefs.preferredDifficulty,
      mode: 'manual',
      reason: `Manual practice mode selected (${prefs.preferredDifficulty}).`,
    };
  }

  const rec = options.conceptRecord;
  if (!rec) {
    return {
      difficulty: prefs.preferredDifficulty ?? 'beginner',
      mode: 'adaptive',
      reason: 'Starting with foundational examples to gauge comfort with this concept.',
    };
  }

  const evidence = rec.evidenceCount ?? rec.correctCount + rec.incorrectCount;
  const recommended = rec.recommendedDifficulty ?? rec.adaptiveState?.recommendedDifficulty ?? 'beginner';

  if (evidence < ADAPTIVE_DIFFICULTY_CONFIG.minEvidenceForPromotion && recommended !== 'beginner') {
    return {
      difficulty: 'beginner',
      mode: 'adaptive',
      reason: 'Gathering initial evidence before raising challenge difficulty.',
    };
  }

  return {
    difficulty: recommended,
    mode: 'adaptive',
    reason:
      recommended === 'advanced'
        ? 'Strong consistent accuracy supports trying advanced variations.'
        : recommended === 'intermediate'
        ? 'Steady understanding supports intermediate problems.'
        : 'Focused foundational practice strengthens core confidence.',
  };
}

/**
 * Adds whole days cleanly in UTC without fractional millisecond drift across DST transitions.
 */
export function addCalendarDaysIso(referenceDateIso: string, daysToAdd: number): string {
  const parsed = new Date(referenceDateIso);
  if (Number.isNaN(parsed.getTime())) {
    const fallback = new Date();
    fallback.setUTCDate(fallback.getUTCDate() + daysToAdd);
    return fallback.toISOString();
  }
  const result = new Date(parsed.getTime());
  result.setUTCDate(result.getUTCDate() + daysToAdd);
  return result.toISOString();
}

export function diffWholeDaysBetween(fromIso: string, toIso: string): number {
  const a = Date.parse(fromIso);
  const b = Date.parse(toIso);
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  // Compare UTC calendar dates cleanly so time-of-day shifts don't distort due boundaries
  const aDay = Date.UTC(
    new Date(a).getUTCFullYear(),
    new Date(a).getUTCMonth(),
    new Date(a).getUTCDate()
  );
  const bDay = Date.UTC(
    new Date(b).getUTCFullYear(),
    new Date(b).getUTCMonth(),
    new Date(b).getUTCDate()
  );
  return Math.round((bDay - aDay) / 86_400_000);
}

/**
 * Legacy-compatible SM-2 entry point extended with configurable ladder bounds.
 */
export function computeNextRevisionSchedule(
  item: RevisionQueueItem,
  masteryScore: number,
  referenceDateIso: string,
  options?: {
    evidenceTier?: EvidenceQualityTier;
    misconceptionIds?: MisconceptionId[];
    isCorrect?: boolean;
  }
): RevisionQueueItem {
  const clampedScore = Math.max(0, Math.min(100, masteryScore));
  const ladder = SPACED_REVISION_CONFIG.intervalLadderDays;
  const currentIdx = ladder.reduce(
    (bestIdx, val, idx) => (val <= item.intervalDays ? idx : bestIdx),
    0
  );

  let nextInterval: number;
  let nextEase = item.easeFactor;
  const successCount = item.successfulReviewCount ?? (item.lastMasteryScore >= 75 ? 1 : 0);
  let nextSuccessCount = successCount;

  const isIndependentStrong =
    (options?.isCorrect ?? clampedScore >= 70) &&
    (options?.evidenceTier ?? 'strong') === 'strong' &&
    clampedScore >= SPACED_REVISION_CONFIG.minScoreForLongIntervalJump;

  const isAssistedOrModerateSuccess =
    (options?.isCorrect ?? clampedScore >= 60) && !isIndependentStrong;

  if ((options?.isCorrect === false) || clampedScore < 60 || (options?.misconceptionIds?.length ?? 0) > 0) {
    // Earlier review after incorrect or misconception — gradual step back (avoid wild oscillation after solid history)
    const stepBackIdx = successCount >= 3 ? Math.max(0, currentIdx - 2) : 0;
    nextInterval = ladder[stepBackIdx];
    nextEase = Math.max(1.3, Number((item.easeFactor - 0.2).toFixed(2)));
    nextSuccessCount = Math.max(0, successCount - 1);
  } else if (isIndependentStrong) {
    const nextIdx = Math.min(ladder.length - 1, currentIdx + 1);
    nextInterval = ladder[nextIdx];
    const quality = Math.round((clampedScore / 100) * 5);
    nextEase = Math.max(
      1.3,
      Number((item.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2))
    );
    nextSuccessCount = successCount + 1;
  } else if (isAssistedOrModerateSuccess) {
    // Assisted / moderate recall keeps current interval or advances one step gently once score >= 80
    const nextIdx = clampedScore >= 85 ? Math.min(ladder.length - 1, currentIdx + 1) : currentIdx;
    nextInterval = ladder[nextIdx];
    nextSuccessCount = successCount + (clampedScore >= 70 ? 1 : 0);
  } else {
    nextInterval = ladder[0];
  }

  nextInterval = Math.max(
    SPACED_REVISION_CONFIG.minIntervalDays,
    Math.min(SPACED_REVISION_CONFIG.maxIntervalDays, nextInterval)
  );

  const nextRecentPerf = [...(item.recentPerformance ?? []), clampedScore].slice(-6);
  const dueDate = addCalendarDaysIso(referenceDateIso, nextInterval);

  return {
    ...item,
    intervalDays: nextInterval,
    easeFactor: nextEase,
    dueDate,
    lastReviewedAt: referenceDateIso,
    lastMasteryScore: clampedScore,
    successfulReviewCount: nextSuccessCount,
    recentPerformance: nextRecentPerf,
    misconceptionIds:
      options?.misconceptionIds && options.misconceptionIds.length > 0
        ? Array.from(new Set([...(item.misconceptionIds ?? []), ...options.misconceptionIds]))
        : options?.isCorrect
        ? []
        : item.misconceptionIds,
    lastQualityTier: options?.evidenceTier ?? item.lastQualityTier,
  };
}

export interface PrioritizedRevisionEntry {
  item: RevisionQueueItem;
  isDue: boolean;
  daysOverdue: number;
  priorityScore: number;
  reason: string;
}

/**
 * Deterministic Revision Priority Engine:
 * Balances due status, bounded overdue age, lower mastery need, active misconceptions,
 * and prerequisite utility without creating overwhelming backlogs after absences.
 */
export function calculateRevisionPriority(
  item: RevisionQueueItem,
  conceptRecord: ConceptPerformanceRecord | undefined,
  nodeProgress: Record<string, WorldNodeProgress>,
  referenceDateIso: string
): PrioritizedRevisionEntry {
  const daysOverdue = diffWholeDaysBetween(item.dueDate, referenceDateIso);
  const isDue = daysOverdue >= 0;

  // Bounded overdue score so returning after weeks doesn't create extreme distortions
  const boundedOverdue = Math.max(0, Math.min(SPACED_REVISION_CONFIG.overdueScoreCapDays, daysOverdue));
  const duePoints = isDue ? 35 + boundedOverdue * 1.5 : Math.max(0, 10 + daysOverdue);

  const mastery = conceptRecord?.masteryPercent ?? item.lastMasteryScore ?? 50;
  const masteryNeedPoints = Math.max(0, (100 - mastery) * 0.45);

  const misconceptionCount =
    (conceptRecord?.activeMisconceptions?.filter((m) => !m.resolvedAt).length ?? 0) +
    (item.misconceptionIds?.length ?? 0);
  const misconceptionPoints = misconceptionCount * 18;

  const conceptDef =
    item.conceptId && isRegisteredConceptId(item.conceptId)
      ? getConceptDefinition(item.conceptId)
      : null;
  const prereqPoints = conceptDef && conceptDef.stageNumber <= 6 ? 6 : 2;

  const levelUnlocked = nodeProgress[item.nodeId] && nodeProgress[item.nodeId].status !== 'locked';
  const availabilityPenalty = levelUnlocked ? 0 : -1000;

  const priorityScore = Number(
    (duePoints + masteryNeedPoints + misconceptionPoints + prereqPoints + availabilityPenalty).toFixed(1)
  );

  let reason = 'Scheduled revisit to keep this relationship fresh.';
  if (misconceptionCount > 0) {
    reason = 'Quick guided check on an idea that tripped up a recent attempt.';
  } else if (isDue) {
    reason = 'Ready for a calm refresher to extend memory interval.';
  } else if (mastery < 70) {
    reason = 'A short practice check will boost confidence on this concept.';
  }

  return {
    item,
    isDue,
    daysOverdue,
    priorityScore,
    reason,
  };
}

export function buildManageableRevisionQueue(
  items: RevisionQueueItem[],
  conceptMastery: Record<string, ConceptPerformanceRecord> | undefined,
  nodeProgress: Record<string, WorldNodeProgress>,
  referenceDateIso: string = new Date().toISOString()
): PrioritizedRevisionEntry[] {
  return items
    .filter((item) => {
      const node = nodeProgress[item.nodeId];
      return Boolean(node && node.status !== 'locked');
    })
    .map((item) =>
      calculateRevisionPriority(
        item,
        item.conceptId ? conceptMastery?.[item.conceptId] : undefined,
        nodeProgress,
        referenceDateIso
      )
    )
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .slice(0, SPACED_REVISION_CONFIG.maxBacklogRecommendations);
}
