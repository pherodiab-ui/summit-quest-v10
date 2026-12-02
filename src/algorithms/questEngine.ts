import {
  getLocalEndOfDayIso,
  getLocalEndOfWeekIso,
  getLocalWeekKey,
  QUEST_TEMPLATES,
  QuestTemplate,
  toLocalDateKey,
} from '../constants/quests';
import { REWARD_CONFIG } from '../constants/rewards';
import { WORLDS } from '../constants/worlds';
import {
  ActivityCompletionEvent,
  ActivitySessionRecord,
  AppRoute,
  LearningStageType,
  ProcessedCompletionRecord,
  QuestRecord,
  RewardGrantItem,
  SkillMasteryRecord,
  WorldId,
  WorldNodeProgress,
} from '../types';
import { getNextRecommendedNode, isNodeUnlocked } from './curriculum';

export interface QuestEligibilityContext {
  nodeProgress: Record<string, WorldNodeProgress>;
  skillMastery: SkillMasteryRecord[];
  activitySessions?: Record<string, ActivitySessionRecord>;
  maxUnlockedMathOrder: number;
  hasPriorPractice: boolean;
  hasUnfinishedSession: boolean;
  isProofUnlocked: boolean;
  hasSupportiveActivity: boolean;
}

export function buildQuestEligibilityContext(input: {
  nodeProgress: Record<string, WorldNodeProgress>;
  skillMastery: SkillMasteryRecord[];
  activitySessions?: Record<string, ActivitySessionRecord>;
}): QuestEligibilityContext {
  const mathWorld = WORLDS.find((w) => w.id === 'math-mountain')!;
  let maxUnlockedMathOrder = 1;

  for (const node of mathWorld.nodes) {
    if (isNodeUnlocked(node, input.nodeProgress)) {
      if (node.order > maxUnlockedMathOrder) {
        maxUnlockedMathOrder = node.order;
      }
    }
  }

  const hasPriorPractice =
    input.skillMastery.some((s) => s.practiceCount > 0) ||
    Object.values(input.nodeProgress).some((n) => n.attempts > 0 || n.status === 'completed');

  const hasSupportiveActivity =
    input.skillMastery.some((s) => s.worldId !== 'math-mountain' && s.practiceCount > 0) ||
    Object.values(input.nodeProgress).some(
      (n) => n.worldId !== 'math-mountain' && (n.attempts > 0 || n.status === 'completed')
    );

  const hasUnfinishedSession = Object.values(input.activitySessions ?? {}).some(
    (s) => s.status === 'paused' || s.status === 'in_progress'
  );

  const proofNode = mathWorld.nodes.find((n) => n.id === 'mm-11-proofs');
  const isProofUnlocked = proofNode ? isNodeUnlocked(proofNode, input.nodeProgress) : false;

  return {
    nodeProgress: input.nodeProgress,
    skillMastery: input.skillMastery,
    activitySessions: input.activitySessions,
    maxUnlockedMathOrder,
    hasPriorPractice,
    hasUnfinishedSession,
    isProofUnlocked,
    hasSupportiveActivity,
  };
}

export function isQuestTemplateEligible(
  tpl: QuestTemplate,
  ctx: QuestEligibilityContext
): boolean {
  if (tpl.minUnlockedStageOrder && ctx.maxUnlockedMathOrder < tpl.minUnlockedStageOrder) {
    return false;
  }
  if (tpl.requiresPriorPractice && !ctx.hasPriorPractice) {
    return false;
  }
  if (tpl.requiresUnfinishedSession && !ctx.hasUnfinishedSession) {
    return false;
  }
  if (tpl.requiresProofUnlocked && !ctx.isProofUnlocked) {
    return false;
  }
  if (tpl.requiresSupportiveActivity && !ctx.hasSupportiveActivity) {
    return false;
  }
  return true;
}

export function resolveSafeQuestTargetRoute(
  quest: Pick<QuestRecord, 'questType' | 'questId'>,
  nodeProgress: Record<string, WorldNodeProgress>,
  activitySessions?: Record<string, ActivitySessionRecord>
): {
  route: AppRoute;
  worldId?: WorldId;
  levelId?: string;
  stageType?: LearningStageType;
} {
  const nextMathNode = getNextRecommendedNode('math-mountain', nodeProgress);
  const fallbackLevel = nextMathNode?.id ?? 'mm-01-angles';

  const tpl = QUEST_TEMPLATES.find((t) => t.questId === quest.questId);
  if (tpl?.requiresSupportiveActivity) {
    const preferredWorldId = tpl.targetWorldId ?? 'sound-island';
    const nextSupportNode =
      getNextRecommendedNode(preferredWorldId, nodeProgress) ??
      WORLDS.slice(1)
        .map((w) => getNextRecommendedNode(w.id, nodeProgress))
        .find(Boolean);
    if (nextSupportNode) {
      return {
        route: 'level-detail',
        worldId: nextSupportNode.worldId,
        levelId: nextSupportNode.id,
        stageType: quest.questType === 'explore-lab' ? 'explore' : 'practice',
      };
    }
  }

  if (quest.questType === 'revision-count') {
    return { route: 'revision-camp', worldId: 'math-mountain' };
  }

  if (quest.questType === 'resume-activity') {
    const unfinished = Object.values(activitySessions ?? {}).find(
      (s) => s.status === 'paused' || s.status === 'in_progress'
    );
    if (unfinished) {
      const world = WORLDS.find((w) => w.id === unfinished.worldId);
      const node = world?.nodes.find((n) => n.id === unfinished.levelId);
      if (node && isNodeUnlocked(node, nodeProgress)) {
        return {
          route: 'level-detail',
          worldId: unfinished.worldId,
          levelId: unfinished.levelId,
          stageType: unfinished.stageType,
        };
      }
    }
  }

  if (quest.questType === 'proof-count') {
    return {
      route: 'level-detail',
      worldId: 'math-mountain',
      levelId: 'mm-11-proofs',
      stageType: 'practice',
    };
  }

  if (quest.questType === 'explore-lab') {
    return {
      route: 'level-detail',
      worldId: 'math-mountain',
      levelId: fallbackLevel,
      stageType: 'explore',
    };
  }

  if (quest.questType === 'challenge-count' || quest.questType === 'boss-battle') {
    return {
      route: 'level-detail',
      worldId: 'math-mountain',
      levelId: fallbackLevel,
      stageType: quest.questType === 'boss-battle' ? 'boss-battle' : 'challenge',
    };
  }

  return {
    route: 'level-detail',
    worldId: 'math-mountain',
    levelId: fallbackLevel,
    stageType: 'practice',
  };
}

function deterministicHash(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

/**
 * Deterministic quest scheduler & rollover using local calendar dates.
 * - Preserves completed-but-unclaimed quests across daily/weekly rollovers so rewards are never lost.
 * - Preserves already-claimed records for the active day/week to guard against clock rollback / refresh duplicates.
 * - Filters strictly to unlocked and implemented curriculum destinations.
 */
export function rolloverAndSelectQuests(params: {
  profileId: string;
  existingQuests: QuestRecord[];
  nodeProgress: Record<string, WorldNodeProgress>;
  skillMastery: SkillMasteryRecord[];
  activitySessions?: Record<string, ActivitySessionRecord>;
  now?: Date;
}): QuestRecord[] {
  const { profileId, existingQuests, nodeProgress, skillMastery, activitySessions } = params;
  const now = params.now ?? new Date();
  const dayKey = toLocalDateKey(now);
  const weekKey = getLocalWeekKey(now);
  const dailyExpiry = getLocalEndOfDayIso(now);
  const weeklyExpiry = getLocalEndOfWeekIso(now);

  const ctx = buildQuestEligibilityContext({ nodeProgress, skillMastery, activitySessions });

  const preservedRecords: QuestRecord[] = [];
  const seenKeys = new Set<string>();

  for (const q of existingQuests) {
    const qPeriod = q.periodKey ?? (q.cadence === 'daily' ? dayKey : q.cadence === 'weekly' ? weekKey : 'adventure');

    // Keep adventure quests always
    if (q.cadence === 'adventure') {
      const updatedTarget = resolveSafeQuestTargetRoute(q, nodeProgress, activitySessions);
      preservedRecords.push({ ...q, periodKey: 'adventure', targetRoute: updatedTarget });
      seenKeys.add(`${q.questId}::adventure`);
      continue;
    }

    // Keep quests matching the current local day/week
    const isCurrentPeriod =
      (q.cadence === 'daily' && qPeriod === dayKey) ||
      (q.cadence === 'weekly' && qPeriod === weekKey);

    if (isCurrentPeriod) {
      preservedRecords.push({
        ...q,
        periodKey: qPeriod,
        targetRoute: resolveSafeQuestTargetRoute(q, nodeProgress, activitySessions),
      });
      seenKeys.add(`${q.questId}::${qPeriod}`);
      continue;
    }

    // Preserve completed-but-unclaimed quests from past periods so students never lose earned rewards!
    if (q.status === 'completed' && !q.claimedAt) {
      preservedRecords.push(q);
      seenKeys.add(`${q.questId}::${qPeriod}`);
    }
  }

  // Ensure daily-geometry-sprint + 2 deterministic eligible daily quests exist for today
  const dailyEligible = QUEST_TEMPLATES.filter(
    (tpl) => tpl.cadence === 'daily' && isQuestTemplateEligible(tpl, ctx)
  );
  const selectedDaily: QuestTemplate[] = [];
  const sprint = dailyEligible.find((t) => t.questId === 'daily-geometry-sprint');
  if (sprint) selectedDaily.push(sprint);

  const rotatedDaily = dailyEligible
    .filter((t) => t.questId !== 'daily-geometry-sprint')
    .sort(
      (a, b) =>
        deterministicHash(`${profileId}:${dayKey}:${a.questId}`) -
        deterministicHash(`${profileId}:${dayKey}:${b.questId}`)
    );

  for (const tpl of rotatedDaily) {
    if (selectedDaily.length >= 3) break;
    selectedDaily.push(tpl);
  }

  for (const tpl of selectedDaily) {
    const samePeriodExists = preservedRecords.some(
      (q) => q.questId === tpl.questId && (q.periodKey ?? dayKey) === dayKey
    );
    if (!samePeriodExists) {
      // For current period daily, use deterministic compositeId per dayKey (except legacy daily-geometry-sprint keeps stable active slot or rolls cleanly per day)
      const compId =
        tpl.questId === 'daily-geometry-sprint'
          ? `${profileId}::${tpl.questId}`
          : `${profileId}::${tpl.questId}::${dayKey}`;
      // Replace expired/claimed legacy daily-geometry-sprint on rollover cleanly if different period
      const existingLegacyIdx = preservedRecords.findIndex((q) => q.compositeId === compId);
      const newRecord: QuestRecord = {
        compositeId: compId,
        profileId,
        questId: tpl.questId,
        cadence: 'daily',
        questType: tpl.questType,
        periodKey: dayKey,
        title: tpl.title,
        description: tpl.description,
        targetCount: tpl.targetCount,
        currentCount: 0,
        rewardCoins: tpl.rewardCoins,
        rewardXp: tpl.rewardXp,
        rewardStars: tpl.rewardStars,
        status: 'active',
        completedAt: null,
        claimedAt: null,
        expiresAt: dailyExpiry,
        targetRoute: resolveSafeQuestTargetRoute(tpl, nodeProgress, activitySessions),
      };
      if (existingLegacyIdx >= 0) {
        if (preservedRecords[existingLegacyIdx].periodKey !== dayKey) {
          preservedRecords[existingLegacyIdx] = newRecord;
        }
      } else {
        preservedRecords.push(newRecord);
      }
    }
  }

  // Ensure weekly-math-mountain-3 + 2 deterministic eligible weekly quests exist for current week
  const weeklyEligible = QUEST_TEMPLATES.filter(
    (tpl) => tpl.cadence === 'weekly' && isQuestTemplateEligible(tpl, ctx)
  );
  const selectedWeekly: QuestTemplate[] = [];
  const weeklyCore = weeklyEligible.find((t) => t.questId === 'weekly-math-mountain-3');
  if (weeklyCore) selectedWeekly.push(weeklyCore);

  const rotatedWeekly = weeklyEligible
    .filter((t) => t.questId !== 'weekly-math-mountain-3')
    .sort(
      (a, b) =>
        deterministicHash(`${profileId}:${weekKey}:${a.questId}`) -
        deterministicHash(`${profileId}:${weekKey}:${b.questId}`)
    );

  for (const tpl of rotatedWeekly) {
    if (selectedWeekly.length >= 3) break;
    selectedWeekly.push(tpl);
  }

  for (const tpl of selectedWeekly) {
    const existsForWeek = preservedRecords.some(
      (q) => q.questId === tpl.questId && (q.periodKey ?? weekKey) === weekKey
    );
    if (!existsForWeek) {
      const compId =
        tpl.questId === 'weekly-math-mountain-3'
          ? `${profileId}::${tpl.questId}`
          : `${profileId}::${tpl.questId}::${weekKey}`;
      const existingIdx = preservedRecords.findIndex((q) => q.compositeId === compId);
      const newRecord: QuestRecord = {
        compositeId: compId,
        profileId,
        questId: tpl.questId,
        cadence: 'weekly',
        questType: tpl.questType,
        periodKey: weekKey,
        title: tpl.title,
        description: tpl.description,
        targetCount: tpl.targetCount,
        currentCount: 0,
        rewardCoins: tpl.rewardCoins,
        rewardXp: tpl.rewardXp,
        rewardStars: tpl.rewardStars,
        status: 'active',
        completedAt: null,
        claimedAt: null,
        expiresAt: weeklyExpiry,
        targetRoute: resolveSafeQuestTargetRoute(tpl, nodeProgress, activitySessions),
      };
      if (existingIdx >= 0) {
        if (preservedRecords[existingIdx].periodKey !== weekKey) {
          preservedRecords[existingIdx] = newRecord;
        }
      } else {
        preservedRecords.push(newRecord);
      }
    }
  }

  // Ensure all adventure long-term quests exist
  const completedStagesCount = Object.values(nodeProgress).filter(
    (n) => n.worldId === 'math-mountain' && n.status === 'completed'
  ).length;
  for (const tpl of QUEST_TEMPLATES.filter((t) => t.cadence === 'adventure')) {
    const existing = preservedRecords.find((q) => q.questId === tpl.questId);
    if (!existing) {
      const reached = completedStagesCount >= tpl.targetCount;
      preservedRecords.push({
        compositeId: `${profileId}::${tpl.questId}`,
        profileId,
        questId: tpl.questId,
        cadence: 'adventure',
        questType: tpl.questType,
        periodKey: 'adventure',
        title: tpl.title,
        description: tpl.description,
        targetCount: tpl.targetCount,
        currentCount: Math.min(tpl.targetCount, completedStagesCount),
        rewardCoins: tpl.rewardCoins,
        rewardXp: tpl.rewardXp,
        rewardStars: tpl.rewardStars,
        status: reached ? 'completed' : 'active',
        completedAt: reached ? now.toISOString() : null,
        claimedAt: null,
        expiresAt: '2099-12-31T23:59:59.999Z',
        targetRoute: resolveSafeQuestTargetRoute(tpl, nodeProgress, activitySessions),
      });
    } else if (existing.status === 'active' && completedStagesCount > existing.currentCount) {
      existing.currentCount = Math.min(existing.targetCount, completedStagesCount);
      if (existing.currentCount >= existing.targetCount) {
        existing.status = 'completed';
        existing.completedAt = now.toISOString();
      }
    }
  }

  return preservedRecords;
}

export function updateQuestsOnCompletion(params: {
  quests: QuestRecord[];
  event: ActivityCompletionEvent;
  isFirstLevelCompletion: boolean;
  mathStagesCompletedCount: number;
  priorProcessedCompletions: ProcessedCompletionRecord[];
}): {
  updatedQuests: QuestRecord[];
  newlyCompletedQuests: QuestRecord[];
  autoQuestGrants: RewardGrantItem[];
} {
  const { quests, event, isFirstLevelCompletion, mathStagesCompletedCount, priorProcessedCompletions } =
    params;
  const newlyCompletedQuests: QuestRecord[] = [];
  const autoQuestGrants: RewardGrantItem[] = [];

  if (event.status !== 'completed') {
    return { updatedQuests: quests, newlyCompletedQuests, autoQuestGrants };
  }

  const eventWeekKey = getLocalWeekKey(event.completedAt);
  const conceptsThisWeek = new Set<string>(
    priorProcessedCompletions
      .filter((r) => (r.status ?? 'completed') === 'completed' && getLocalWeekKey(r.recordedAt) === eventWeekKey)
      .map((r) => r.conceptId)
  );
  conceptsThisWeek.add(event.conceptId);

  const updatedQuests = quests.map((quest) => {
    if (quest.status !== 'active') return quest;

    const inferredType =
      quest.questType ??
      (quest.questId === 'daily-geometry-sprint'
        ? 'practice-count'
        : quest.questId === 'weekly-math-mountain-3'
        ? 'weekly-stages'
        : 'practice-count');

    let nextCount = quest.currentCount;

    switch (inferredType) {
      case 'practice-count':
        nextCount = quest.currentCount + 1;
        break;
      case 'correct-answers':
        nextCount = quest.currentCount + Math.max(0, event.correctAnswers);
        break;
      case 'explore-lab':
        if (
          event.activityType === 'lesson' ||
          event.activityType === 'supportive-lab' ||
          event.activityId.includes('explore')
        ) {
          nextCount = quest.currentCount + 1;
        }
        break;
      case 'revision-count':
        if (event.activityType === 'targeted-revision') {
          nextCount = quest.currentCount + 1;
        }
        break;
      case 'construction-count':
        if (event.activityType === 'geometric-construction') {
          nextCount = quest.currentCount + 1;
        }
        break;
      case 'resume-activity':
        if (event.attempts >= 1 && (event.activityId.includes('practice') || event.activityId.includes('discover'))) {
          nextCount = quest.currentCount + 1;
        }
        break;
      case 'weekly-stages':
        if (isFirstLevelCompletion) {
          nextCount = quest.currentCount + 1;
        }
        break;
      case 'concept-variety':
        nextCount = Math.max(quest.currentCount, conceptsThisWeek.size);
        break;
      case 'challenge-count':
        if (event.activityId.includes('challenge') || event.activityType === 'boss-battle') {
          nextCount = quest.currentCount + 1;
        }
        break;
      case 'boss-battle':
        if (event.activityType === 'boss-battle') {
          nextCount = quest.currentCount + 1;
        }
        break;
      case 'proof-count':
        if (event.activityType === 'mathematical-proof') {
          nextCount = quest.currentCount + 1;
        }
        break;
      case 'milestone-stage':
        nextCount = Math.max(quest.currentCount, mathStagesCompletedCount);
        break;
      default:
        break;
    }

    if (nextCount === quest.currentCount) {
      return quest;
    }

    const capped = Math.min(quest.targetCount, nextCount);
    const nowDone = capped >= quest.targetCount;
    const isLegacyAutoGrant = quest.questId === 'daily-geometry-sprint';

    const updatedQuest: QuestRecord = {
      ...quest,
      currentCount: capped,
      status: nowDone ? (isLegacyAutoGrant ? 'completed' : 'completed') : 'active',
      completedAt: nowDone ? event.completedAt : quest.completedAt ?? null,
      claimedAt: nowDone && isLegacyAutoGrant ? event.completedAt : quest.claimedAt ?? null,
    };

    if (nowDone) {
      newlyCompletedQuests.push(updatedQuest);
      if (isLegacyAutoGrant) {
        const qRule = REWARD_CONFIG['daily-quest'];
        autoQuestGrants.push({
          source: qRule.key,
          label: qRule.label,
          xp: qRule.xp,
          coins: qRule.coins,
        });
      }
    }

    return updatedQuest;
  });

  return { updatedQuests, newlyCompletedQuests, autoQuestGrants };
}

export function claimQuestRewardPure(params: {
  quest: QuestRecord;
  expectedProfileId: string;
  claimedAtIso?: string;
}): {
  ok: boolean;
  message: string;
  updatedQuest?: QuestRecord;
  xpGranted: number;
  coinsGranted: number;
  starsGranted: number;
} {
  const { quest, expectedProfileId, claimedAtIso = new Date().toISOString() } = params;
  if (quest.profileId !== expectedProfileId) {
    return {
      ok: false,
      message: 'Quest belongs to a different student profile.',
      xpGranted: 0,
      coinsGranted: 0,
      starsGranted: 0,
    };
  }
  if (quest.status === 'active') {
    return {
      ok: false,
      message: 'Quest objective is not yet complete.',
      xpGranted: 0,
      coinsGranted: 0,
      starsGranted: 0,
    };
  }
  if (quest.status === 'claimed' || quest.claimedAt) {
    return {
      ok: false,
      message: 'Quest reward has already been claimed.',
      xpGranted: 0,
      coinsGranted: 0,
      starsGranted: 0,
    };
  }

  return {
    ok: true,
    message: `Claimed +${quest.rewardXp} XP, +${quest.rewardCoins} Coins, +${quest.rewardStars} Star(s) for "${quest.title}".`,
    updatedQuest: {
      ...quest,
      status: 'claimed',
      claimedAt: claimedAtIso,
    },
    xpGranted: quest.rewardXp,
    coinsGranted: quest.rewardCoins,
    starsGranted: quest.rewardStars,
  };
}
