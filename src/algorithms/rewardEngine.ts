import { isRegisteredConceptId } from '../constants/conceptRegistry';
import { PLAYER_RANK_TITLES } from '../constants/progressionConfig';
import {
  ACTIVITY_TYPE_TO_REWARD_KEY,
  REWARD_CONFIG,
  REWARD_INTEGRITY_LIMITS,
} from '../constants/rewards';
import { WORLDS } from '../constants/worlds';
import { StudentWorkspaceSnapshot } from '../storage/studentRepository';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  LearningHistoryEntry,
  ProcessedCompletionRecord,
  RewardGrantItem,
  SkillMasteryRecord,
  WorldNodeProgress,
} from '../types';
import { evaluateAchievements } from './achievementEngine';
import { computeNextRevisionSchedule } from './adaptiveDifficulty';
import { evaluateCompanionEvolution } from './companionEngine';
import { isNodeUnlocked } from './curriculum';
import { evaluateAdventureMilestones } from './milestoneEngine';
import { calculateLevelProgress } from './progression';
import { updateQuestsOnCompletion } from './questEngine';

export interface EngineStateBundle {
  workspace: StudentWorkspaceSnapshot;
  processedCompletions: ProcessedCompletionRecord[];
}

export interface EngineExecutionResult {
  outcome: ActivityCompletionOutcome;
  nextState: EngineStateBundle;
}

export interface CompletionExecutionOptions {
  /**
   * Explicitly marks whether finishing this activity completes the parent educational level.
   * Boss battles and activities matching levelId complete the level automatically.
   */
  completesLevel?: boolean;
}

function emptyOutcome(
  level: number,
  rankTitle: string,
  error?: string,
  duplicateEvent = false
): ActivityCompletionOutcome {
  return {
    ok: false,
    duplicateEvent,
    error,
    rewards: { xpEarned: 0, coinsEarned: 0, starsEarned: 0, grants: [] },
    previousLevel: level,
    newLevel: level,
    leveledUp: false,
    newRankTitle: rankTitle,
    newlyUnlockedAchievements: [],
    completedQuests: [],
    unlockedNextLevelIds: [],
    unlockedMilestones: [],
    companionEvolutions: [],
    newlyUnlockedCosmetics: [],
    notes: [],
  };
}

export function validateCompletionEvent(
  event: ActivityCompletionEvent,
  expectedProfileId: string
): string | null {
  if (!event || typeof event !== 'object') return 'Completion event payload is missing.';
  if (!event.completionEventId?.trim()) return 'Unique completionEventId is required.';
  if (!event.profileId?.trim()) return 'profileId is required.';
  if (event.profileId !== expectedProfileId) {
    return 'Completion event profileId does not match the active student profile.';
  }
  if (!event.activityId?.trim()) return 'activityId is required.';
  if (!event.conceptId?.trim()) return 'conceptId is required.';

  const world = WORLDS.find((w) => w.id === event.worldId);
  if (!world) return `Unknown worldId: ${event.worldId}`;
  const levelNode = world.nodes.find((n) => n.id === event.levelId);
  if (!levelNode) return `Unknown levelId ${event.levelId} for world ${event.worldId}.`;

  if (
    !Number.isInteger(event.correctAnswers) ||
    event.correctAnswers < 0 ||
    !Number.isInteger(event.incorrectAnswers) ||
    event.incorrectAnswers < 0 ||
    !Number.isInteger(event.attempts) ||
    event.attempts < 1
  ) {
    return 'Answer counts and attempts must be valid non-negative integers (attempts >= 1).';
  }

  if (event.correctAnswers + event.incorrectAnswers === 0) {
    return 'At least one answered item (correct or incorrect) is required.';
  }

  if (!event.completedAt || Number.isNaN(Date.parse(event.completedAt))) {
    return 'Valid ISO completedAt timestamp is required.';
  }

  if (!ACTIVITY_TYPE_TO_REWARD_KEY[event.activityType]) {
    return `Unsupported activityType: ${event.activityType}`;
  }

  return null;
}

export function computeStarsForAccuracy(accuracyPercent: number, isLevelCompleted: boolean): number {
  if (!isLevelCompleted) return 0;
  if (accuracyPercent >= 90) return 3;
  if (accuracyPercent >= 75) return 2;
  if (accuracyPercent >= 50) return 1;
  return 0;
}

/**
 * Pure deterministic progression & reward engine.
 * Evaluates a single ActivityCompletionEvent against an isolated profile workspace bundle.
 */
export function processActivityCompletion(
  bundle: EngineStateBundle,
  event: ActivityCompletionEvent,
  options?: CompletionExecutionOptions
): EngineExecutionResult {
  const { workspace, processedCompletions } = bundle;
  const { profile } = workspace;
  const prevSummary = calculateLevelProgress(profile.xp);

  const validationError = validateCompletionEvent(event, profile.id);
  if (validationError) {
    return {
      outcome: emptyOutcome(prevSummary.level, prevSummary.rankTitle, validationError, false),
      nextState: bundle,
    };
  }

  // Duplicate event ID guard
  const alreadyProcessed = processedCompletions.some(
    (entry) =>
      entry.profileId === profile.id && entry.completionEventId === event.completionEventId
  );
  if (alreadyProcessed) {
    return {
      outcome: emptyOutcome(
        prevSummary.level,
        prevSummary.rankTitle,
        'Duplicate completionEventId ignored to prevent double rewards.',
        true
      ),
      nextState: bundle,
    };
  }

  const world = WORLDS.find((w) => w.id === event.worldId)!;
  const levelNode = world.nodes.find((n) => n.id === event.levelId)!;

  // Educational prerequisite check (XP or cosmetics never bypass educational prerequisites)
  if (!isNodeUnlocked(levelNode, workspace.nodeProgress)) {
    return {
      outcome: emptyOutcome(
        prevSummary.level,
        prevSummary.rankTitle,
        `Level "${levelNode.title}" is locked until its prerequisites are completed.`,
        false
      ),
      nextState: bundle,
    };
  }

  const totalAnswered = Math.max(1, event.correctAnswers + event.incorrectAnswers);
  const accuracyPercent = Math.round((event.correctAnswers / totalAnswered) * 100);
  const notes: string[] = [];
  const grants: RewardGrantItem[] = [];

  const prevNode = workspace.nodeProgress[event.levelId] ?? {
    compositeId: `${profile.id}::${event.levelId}`,
    profileId: profile.id,
    nodeId: event.levelId,
    worldId: event.worldId,
    status: 'available',
    masteryScore: 0,
    starsEarned: 0,
    attempts: 0,
    lastPracticedAt: null,
  };

  // Existing history & completions for this activity/concept
  const priorActivityCompletions = processedCompletions.filter(
    (rec) => rec.profileId === profile.id && rec.activityId === event.activityId
  );
  const priorHistoryForActivity = workspace.learningHistory.filter(
    (h) => h.profileId === profile.id && h.nodeId === event.levelId
  );
  const priorBestAccuracy =
    priorHistoryForActivity.length > 0
      ? Math.max(...priorHistoryForActivity.map((h) => h.accuracyPercent))
      : null;

  const existingSkillIndex = workspace.skillMastery.findIndex(
    (s) => s.skillId === event.conceptId || s.skillId === event.levelId
  );
  const existingSkill: SkillMasteryRecord =
    existingSkillIndex >= 0
      ? workspace.skillMastery[existingSkillIndex]
      : {
          compositeId: `${profile.id}::${event.conceptId}`,
          profileId: profile.id,
          skillId: event.conceptId,
          worldId: event.worldId,
          skillName: levelNode.title,
          masteryPercent: 0,
          practiceCount: 0,
          lastReviewedAt: null,
        };

  let primaryGranted = false;
  let revisedDifficultConceptDelta = 0;

  if (event.status === 'completed') {
    if (event.activityType === 'targeted-revision') {
      const eventDate = event.completedAt.slice(0, 10);
      const revisionsToday = processedCompletions.filter(
        (rec) =>
          rec.profileId === profile.id &&
          rec.activityType === 'targeted-revision' &&
          rec.conceptId === event.conceptId &&
          rec.rewardGranted &&
          rec.recordedAt.slice(0, 10) === eventDate
      ).length;

      const hasPriorExposure =
        existingSkill.practiceCount > 0 ||
        prevNode.attempts > 0 ||
        Boolean(
          isRegisteredConceptId(event.conceptId) &&
            workspace.conceptMastery?.[event.conceptId] &&
            (workspace.conceptMastery[event.conceptId].evidenceCount ??
              workspace.conceptMastery[event.conceptId].correctCount +
                workspace.conceptMastery[event.conceptId].incorrectCount) > 0
        );
      if (!hasPriorExposure) {
        notes.push('Targeted revision rewards apply only to previously practiced concepts.');
      } else if (revisionsToday >= REWARD_INTEGRITY_LIMITS.maxRewardedRevisionsPerConceptPerDay) {
        notes.push(
          `Daily targeted revision reward limit (${REWARD_INTEGRITY_LIMITS.maxRewardedRevisionsPerConceptPerDay}/day) reached for this concept.`
        );
      } else {
        const rule = REWARD_CONFIG['targeted-revision'];
        grants.push({
          source: rule.key,
          label: rule.label,
          xp: rule.xp,
          coins: rule.coins,
        });
        primaryGranted = true;
      }

      if (
        existingSkill.practiceCount > 0 &&
        existingSkill.masteryPercent < 75 &&
        accuracyPercent >= 75
      ) {
        revisedDifficultConceptDelta = 1;
        const impRule = REWARD_CONFIG['performance-improvement'];
        grants.push({
          source: impRule.key,
          label: impRule.label,
          xp: impRule.xp,
          coins: impRule.coins,
        });
      }
    } else {
      const alreadyCompletedActivity = priorActivityCompletions.some((rec) => rec.rewardGranted);
      if (alreadyCompletedActivity) {
        notes.push('Activity already completed; primary reward is not duplicated.');
        if (
          priorBestAccuracy !== null &&
          accuracyPercent >=
            priorBestAccuracy + REWARD_INTEGRITY_LIMITS.minMasteryImprovementDeltaPercent &&
          existingSkill.masteryPercent < REWARD_INTEGRITY_LIMITS.masteryThresholdPercent
        ) {
          const impRule = REWARD_CONFIG['performance-improvement'];
          grants.push({
            source: impRule.key,
            label: impRule.label,
            xp: impRule.xp,
            coins: impRule.coins,
          });
        }
      } else {
        const rewardKey = ACTIVITY_TYPE_TO_REWARD_KEY[event.activityType];
        const rule = REWARD_CONFIG[rewardKey];
        grants.push({
          source: rule.key,
          label: rule.label,
          xp: rule.xp,
          coins: rule.coins,
        });
        primaryGranted = true;

        if (
          priorBestAccuracy !== null &&
          priorBestAccuracy < 75 &&
          accuracyPercent >= 75
        ) {
          const impRule = REWARD_CONFIG['performance-improvement'];
          grants.push({
            source: impRule.key,
            label: impRule.label,
            xp: impRule.xp,
            coins: impRule.coins,
          });
        }
      }
    }
  } else {
    notes.push('Attempt recorded cleanly without any XP or coin deduction.');
  }

  // Determine level completion transition
  const marksLevelComplete =
    event.status === 'completed' &&
    options?.completesLevel !== false &&
    (options?.completesLevel === true ||
      event.activityType === 'boss-battle' ||
      event.activityId === event.levelId ||
      event.activityId.endsWith('-level-complete'));

  const isFirstLevelCompletion = marksLevelComplete && prevNode.status !== 'completed';
  if (isFirstLevelCompletion && event.activityType !== 'boss-battle') {
    const levelRule = REWARD_CONFIG['level-completion'];
    grants.push({
      source: levelRule.key,
      label: levelRule.label,
      xp: levelRule.xp,
      coins: levelRule.coins,
    });
  }

  const nextLevelStatus: WorldNodeProgress['status'] =
    prevNode.status === 'completed' || marksLevelComplete ? 'completed' : 'in_progress';

  const earnedStarsTotal = computeStarsForAccuracy(
    accuracyPercent,
    nextLevelStatus === 'completed'
  );
  const nextNodeStars = Math.max(prevNode.starsEarned ?? 0, earnedStarsTotal);
  const deltaStars = Math.max(0, nextNodeStars - (prevNode.starsEarned ?? 0));

  const nextNodeProgress: Record<string, WorldNodeProgress> = {
    ...workspace.nodeProgress,
    [event.levelId]: {
      ...prevNode,
      compositeId: `${profile.id}::${event.levelId}`,
      profileId: profile.id,
      status: nextLevelStatus,
      masteryScore: Math.max(prevNode.masteryScore, accuracyPercent),
      starsEarned: nextNodeStars,
      attempts: prevNode.attempts + event.attempts,
      lastPracticedAt: event.completedAt,
    },
  };

  // Prerequisite-driven unlocking of downstream levels
  const unlockedNextLevelIds: string[] = [];
  if (nextLevelStatus === 'completed') {
    for (const candidate of world.nodes) {
      const existingProgress = nextNodeProgress[candidate.id];
      if (
        (!existingProgress || existingProgress.status === 'locked') &&
        isNodeUnlocked(candidate, nextNodeProgress)
      ) {
        nextNodeProgress[candidate.id] = {
          compositeId: `${profile.id}::${candidate.id}`,
          profileId: profile.id,
          nodeId: candidate.id,
          worldId: world.id,
          status: 'available',
          masteryScore: existingProgress?.masteryScore ?? 0,
          starsEarned: existingProgress?.starsEarned ?? 0,
          attempts: existingProgress?.attempts ?? 0,
          lastPracticedAt: existingProgress?.lastPracticedAt ?? null,
        };
        unlockedNextLevelIds.push(candidate.id);
      }
    }
  }

  // Update skill mastery record (monotonically or weighted upward, never deducting)
  const updatedSkillMastery = [...workspace.skillMastery];
  const nextMasteryPercent =
    existingSkill.practiceCount === 0
      ? accuracyPercent
      : Math.max(
          existingSkill.masteryPercent,
          Math.round(existingSkill.masteryPercent * 0.4 + accuracyPercent * 0.6)
        );
  const updatedSkillRecord: SkillMasteryRecord = {
    ...existingSkill,
    masteryPercent: nextMasteryPercent,
    practiceCount: existingSkill.practiceCount + 1,
    lastReviewedAt: event.completedAt,
  };
  if (existingSkillIndex >= 0) {
    updatedSkillMastery[existingSkillIndex] = updatedSkillRecord;
  } else {
    updatedSkillMastery.push(updatedSkillRecord);
  }

  const mathStagesCompletedCount = Object.values(nextNodeProgress).filter(
    (n) => n.worldId === 'math-mountain' && n.status === 'completed'
  ).length;

  const questUpdate = updateQuestsOnCompletion({
    quests: workspace.quests,
    event,
    isFirstLevelCompletion,
    mathStagesCompletedCount,
    priorProcessedCompletions: processedCompletions,
  });
  const nextQuests = questUpdate.updatedQuests;
  const completedQuests = questUpdate.newlyCompletedQuests;
  if (questUpdate.autoQuestGrants.length > 0) {
    grants.push(...questUpdate.autoQuestGrants);
  }

  // Update revision schedule
  const registeredConcept = isRegisteredConceptId(event.conceptId) ? event.conceptId : undefined;
  const existingRevIndex = workspace.revisionQueue.findIndex((item) =>
    registeredConcept && item.conceptId
      ? item.conceptId === registeredConcept
      : item.nodeId === event.levelId
  );
  const nextRevisionQueue = [...workspace.revisionQueue];
  if (existingRevIndex >= 0) {
    const updatedItem = computeNextRevisionSchedule(
      nextRevisionQueue[existingRevIndex],
      accuracyPercent,
      event.completedAt,
      { isCorrect: accuracyPercent >= 60 }
    );
    nextRevisionQueue[existingRevIndex] = {
      ...updatedItem,
      conceptId: updatedItem.conceptId ?? registeredConcept,
    };
  } else if (accuracyPercent < 80 || event.activityType === 'targeted-revision') {
    nextRevisionQueue.push(
      computeNextRevisionSchedule(
        {
          id: `${profile.id}::rev-${registeredConcept ?? event.levelId}`,
          profileId: profile.id,
          worldId: event.worldId,
          nodeId: event.levelId,
          conceptId: registeredConcept,
          topicTitle: levelNode.title,
          intervalDays: 1,
          easeFactor: 2.5,
          dueDate: event.completedAt,
          lastMasteryScore: accuracyPercent,
        },
        accuracyPercent,
        event.completedAt,
        { isCorrect: accuracyPercent >= 60 }
      )
    );
  }

  // Sum activity + quest grants before checking level-up & achievements
  const baseXpEarned = grants.reduce((sum, item) => sum + item.xp, 0);
  const baseCoinsEarned = grants.reduce((sum, item) => sum + item.coins, 0);

  const completionRecord: ProcessedCompletionRecord = {
    compositeId: `${profile.id}::${event.completionEventId}`,
    profileId: profile.id,
    completionEventId: event.completionEventId,
    activityId: event.activityId,
    conceptId: event.conceptId,
    activityType: event.activityType,
    levelId: event.levelId,
    correctAnswers: event.correctAnswers,
    status: event.status,
    recordedAt: event.completedAt,
    rewardGranted: primaryGranted || baseXpEarned > 0,
    xpEarned: baseXpEarned,
    coinsEarned: baseCoinsEarned,
  };

  const nextProcessedCompletions = [...processedCompletions, completionRecord];
  const provisionalXp = profile.xp + baseXpEarned;
  const provisionalLevel = calculateLevelProgress(provisionalXp).level;

  const priorRevisedCount =
    workspace.achievements['ach-persistence-champion']?.currentCount ?? 0;

  const historyEvents: ActivityCompletionEvent[] = [
    ...workspace.learningHistory.map((h) => ({
      completionEventId: h.id,
      profileId: h.profileId,
      worldId: h.worldId,
      levelId: h.nodeId,
      activityId: h.nodeId,
      conceptId: h.nodeId,
      activityType: 'geometry-problem' as const,
      difficulty: 1 as const,
      correctAnswers: Math.round(h.accuracyPercent / 10),
      incorrectAnswers: 10 - Math.round(h.accuracyPercent / 10),
      attempts: 1,
      status: 'completed' as const,
      completedAt: h.recordedAt,
    })),
    event,
  ];

  // Also count concept correct answers accurately from completion history
  const conceptHistoryEvents = [
    ...priorActivityCompletions.map((rec) => ({
      completionEventId: rec.completionEventId,
      profileId: rec.profileId,
      worldId: event.worldId,
      levelId: rec.levelId,
      activityId: rec.activityId,
      conceptId: rec.conceptId,
      activityType: rec.activityType,
      difficulty: event.difficulty,
      correctAnswers: 0,
      incorrectAnswers: 0,
      attempts: 1,
      status: 'completed' as const,
      completedAt: rec.recordedAt,
    })),
    ...historyEvents,
  ];

  const achResultPass1 = evaluateAchievements({
    profileId: profile.id,
    playerLevel: provisionalLevel,
    nodeProgress: nextNodeProgress,
    skillMastery: updatedSkillMastery,
    processedCompletions: nextProcessedCompletions,
    completionEvents: conceptHistoryEvents,
    existingAchievements: workspace.achievements,
    revisedDifficultConceptCount: priorRevisedCount + revisedDifficultConceptDelta,
    timestampIso: event.completedAt,
  });

  const postAchLevel = calculateLevelProgress(provisionalXp + achResultPass1.bonusXp).level;
  const achResult =
    achResultPass1.bonusXp > 0 && postAchLevel > provisionalLevel
      ? (() => {
          const achResultPass2 = evaluateAchievements({
            profileId: profile.id,
            playerLevel: postAchLevel,
            nodeProgress: nextNodeProgress,
            skillMastery: updatedSkillMastery,
            processedCompletions: nextProcessedCompletions,
            completionEvents: conceptHistoryEvents,
            existingAchievements: achResultPass1.updatedAchievements,
            revisedDifficultConceptCount: priorRevisedCount + revisedDifficultConceptDelta,
            timestampIso: event.completedAt,
          });
          return {
            updatedAchievements: achResultPass2.updatedAchievements,
            newlyUnlocked: [...achResultPass1.newlyUnlocked, ...achResultPass2.newlyUnlocked],
            bonusXp: achResultPass1.bonusXp + achResultPass2.bonusXp,
            bonusCoins: achResultPass1.bonusCoins + achResultPass2.bonusCoins,
          };
        })()
      : achResultPass1;

  const totalXpEarned = baseXpEarned + achResult.bonusXp;
  const totalCoinsEarned = baseCoinsEarned + achResult.bonusCoins;

  const finalXp = profile.xp + totalXpEarned;
  const finalCoins = profile.coins + totalCoinsEarned;
  const finalStars = profile.stars + deltaStars;
  const nextSummary = calculateLevelProgress(finalXp);
  const leveledUp = nextSummary.level > prevSummary.level;

  const isProgressionTitle = PLAYER_RANK_TITLES.some(
    (tier) => tier.title === profile.customization.equippedTitle
  );
  const nextEquippedTitle = isProgressionTitle
    ? nextSummary.rankTitle
    : profile.customization.equippedTitle;

  const rewards = {
    xpEarned: totalXpEarned,
    coinsEarned: totalCoinsEarned,
    starsEarned: deltaStars,
    grants,
  };

  const historyEntry: LearningHistoryEntry = {
    id: `${profile.id}::hist::${event.completionEventId}`,
    profileId: profile.id,
    worldId: event.worldId,
    nodeId: event.levelId,
    activityType:
      event.activityType === 'boss-battle'
        ? 'boss'
        : event.activityType === 'targeted-revision'
        ? 'revision'
        : 'lesson',
    durationMinutes: Math.max(1, Math.min(30, event.attempts * 2)),
    xpEarned: totalXpEarned,
    coinsEarned: totalCoinsEarned,
    starsEarned: deltaStars,
    accuracyPercent,
    recordedAt: event.completedAt,
  };

  const nextLearningHistory = [...workspace.learningHistory, historyEntry];

  // Evaluate Adventure Milestones & Companion Evolution monotonically without extra XP/coin exploits
  const provisionalProfileForMilestones = {
    ...profile,
    xp: finalXp,
    coins: finalCoins,
    stars: finalStars,
  };

  const milestoneResult = evaluateAdventureMilestones({
    profile: provisionalProfileForMilestones,
    nodeProgress: nextNodeProgress,
    learningHistory: nextLearningHistory,
    processedCompletions: nextProcessedCompletions,
    skillMastery: updatedSkillMastery,
    conceptMastery: workspace.conceptMastery,
    timestampIso: event.completedAt,
  });

  const evolutionResult = evaluateCompanionEvolution({
    profile: provisionalProfileForMilestones,
    nodeProgress: nextNodeProgress,
    learningHistory: nextLearningHistory,
    processedCompletions: nextProcessedCompletions,
    skillMastery: updatedSkillMastery,
    conceptMastery: workspace.conceptMastery,
    timestampIso: event.completedAt,
  });

  const newlyUnlockedCosmetics = milestoneResult.newlyUnlockedCosmeticIds;

  const nextWorkspace: StudentWorkspaceSnapshot = {
    ...workspace,
    profile: {
      ...profile,
      xp: finalXp,
      coins: finalCoins,
      stars: finalStars,
      totalMinutesPracticed: profile.totalMinutesPracticed + historyEntry.durationMinutes,
      customization: {
        ...profile.customization,
        equippedTitle: nextEquippedTitle,
        ownedItemIds: milestoneResult.updatedOwnedItemIds,
        inventory: milestoneResult.updatedInventory,
        unlockedMilestoneIds: milestoneResult.unlockedMilestoneIds,
        milestoneUnlockedAt: milestoneResult.milestoneUnlockedAt,
        companionEvolution: evolutionResult.updatedEvolution,
      },
      updatedAt: event.completedAt,
    },
    nodeProgress: nextNodeProgress,
    achievements: achResult.updatedAchievements,
    revisionQueue: nextRevisionQueue,
    skillMastery: updatedSkillMastery,
    quests: nextQuests,
    learningHistory: nextLearningHistory,
  };

  return {
    outcome: {
      ok: true,
      rewards,
      previousLevel: prevSummary.level,
      newLevel: nextSummary.level,
      leveledUp,
      newRankTitle: nextSummary.rankTitle,
      newlyUnlockedAchievements: achResult.newlyUnlocked,
      completedQuests,
      unlockedNextLevelIds,
      unlockedMilestones: milestoneResult.newlyUnlockedMilestones,
      companionEvolutions: evolutionResult.newlyUnlockedEvolutions,
      newlyUnlockedCosmetics,
      notes,
    },
    nextState: {
      workspace: nextWorkspace,
      processedCompletions: nextProcessedCompletions,
    },
  };
}
