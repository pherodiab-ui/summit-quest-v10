import { ACHIEVEMENTS, RegisteredAchievement } from '../constants/achievements';
import { WORLDS } from '../constants/worlds';
import {
  AchievementDefinition,
  AchievementProgress,
  ActivityCompletionEvent,
  ProcessedCompletionRecord,
  SkillMasteryRecord,
  WorldNodeProgress,
} from '../types';

export interface AchievementEvaluationContext {
  profileId: string;
  playerLevel: number;
  nodeProgress: Record<string, WorldNodeProgress>;
  skillMastery: SkillMasteryRecord[];
  processedCompletions: ProcessedCompletionRecord[];
  completionEvents: ActivityCompletionEvent[];
  existingAchievements: Record<string, AchievementProgress>;
  revisedDifficultConceptCount: number;
  timestampIso: string;
}

export interface AchievementEvaluationResult {
  updatedAchievements: Record<string, AchievementProgress>;
  newlyUnlocked: AchievementDefinition[];
  bonusXp: number;
  bonusCoins: number;
}

function computeMetricProgress(
  achievement: RegisteredAchievement,
  ctx: AchievementEvaluationContext
): number {
  const { rule } = achievement;

  switch (rule.type) {
    case 'profile-initialized':
      return 1;

    case 'activities-completed': {
      return ctx.processedCompletions.filter((record) => record.rewardGranted).length;
    }

    case 'player-level':
      return ctx.playerLevel;

    case 'concept-correct-count': {
      const bestByActivity = new Map<string, number>();
      for (const rec of ctx.processedCompletions) {
        if (rec.conceptId === rule.conceptId && (rec.status ?? 'completed') === 'completed') {
          const prev = bestByActivity.get(rec.activityId) ?? 0;
          bestByActivity.set(rec.activityId, Math.max(prev, rec.correctAnswers ?? 0));
        }
      }
      let totalCorrect = 0;
      for (const count of bestByActivity.values()) {
        totalCorrect += count;
      }
      return totalCorrect;
    }

    case 'activity-type-count': {
      const uniqueActivities = new Set(
        ctx.processedCompletions
          .filter((record) => record.activityType === rule.activityType && record.rewardGranted)
          .map((record) => record.activityId)
      );
      return uniqueActivities.size;
    }

    case 'concept-mastery': {
      const matched = ctx.skillMastery.some(
        (skill) =>
          (skill.skillId === rule.conceptId ||
            skill.skillName.toLowerCase().includes(rule.conceptId.toLowerCase())) &&
          skill.practiceCount > 0 &&
          skill.masteryPercent >= rule.minMasteryPercent
      );
      return matched ? 1 : 0;
    }

    case 'revised-difficult-concept':
      return ctx.revisedDifficultConceptCount;

    case 'world-all-levels-completed': {
      const world = WORLDS.find((w) => w.id === rule.worldId);
      if (!world) return 0;
      return world.nodes.filter((n) => ctx.nodeProgress[n.id]?.status === 'completed').length;
    }

    case 'worlds-completed-count': {
      return WORLDS.filter(
        (world) =>
          world.nodes.length > 0 &&
          world.nodes.every((n) => ctx.nodeProgress[n.id]?.status === 'completed')
      ).length;
    }
  }
}

export function evaluateAchievements(
  ctx: AchievementEvaluationContext
): AchievementEvaluationResult {
  const updatedAchievements: Record<string, AchievementProgress> = {
    ...ctx.existingAchievements,
  };
  const newlyUnlocked: AchievementDefinition[] = [];
  let bonusXp = 0;
  let bonusCoins = 0;

  for (const achievement of ACHIEVEMENTS) {
    const prev = updatedAchievements[achievement.id];
    const measuredCount = computeMetricProgress(achievement, ctx);
    const preservedMaxCount = Math.max(prev?.currentCount ?? 0, measuredCount);

    const alreadyUnlocked = Boolean(prev?.unlockedAt);
    const shouldUnlock = !alreadyUnlocked && preservedMaxCount >= achievement.targetCount;

    updatedAchievements[achievement.id] = {
      compositeId: prev?.compositeId ?? `${ctx.profileId}::${achievement.id}`,
      profileId: ctx.profileId,
      achievementId: achievement.id,
      currentCount: Math.min(achievement.targetCount, preservedMaxCount),
      unlockedAt: alreadyUnlocked
        ? prev!.unlockedAt
        : shouldUnlock
        ? ctx.timestampIso
        : null,
    };

    if (shouldUnlock) {
      newlyUnlocked.push(achievement);
      bonusXp += achievement.xpBonus;
      bonusCoins += achievement.coinBonus;
    }
  }

  return {
    updatedAchievements,
    newlyUnlocked,
    bonusXp,
    bonusCoins,
  };
}
