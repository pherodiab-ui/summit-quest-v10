import { getStagesForLevel } from '../constants/levelStages';
import { WORLDS } from '../constants/worlds';
import {
  LastAccessedLocation,
  LearningStageType,
  LevelActivitySlot,
  LevelNodeDefinition,
  WorldId,
  WorldNodeProgress,
} from '../types';

/**
 * Evaluates whether a curriculum node is unlocked based on deterministic prerequisites.
 */
export function isNodeUnlocked(
  node: LevelNodeDefinition,
  progressMap: Record<string, WorldNodeProgress>
): boolean {
  if (node.prerequisiteIds.length === 0) return true;
  return node.prerequisiteIds.every((prereqId) => {
    const progress = progressMap[prereqId];
    return progress?.status === 'completed';
  });
}

/**
 * Returns the next actionable node for a given world using deterministic order.
 */
export function getNextRecommendedNode(
  worldId: WorldId,
  progressMap: Record<string, WorldNodeProgress>
): LevelNodeDefinition | null {
  const world = WORLDS.find((item) => item.id === worldId);
  if (!world) return null;

  const sortedNodes = [...world.nodes].sort((a, b) => a.order - b.order);
  const inProgress = sortedNodes.find((n) => progressMap[n.id]?.status === 'in_progress');
  if (inProgress) return inProgress;

  const nextAvailable = sortedNodes.find(
    (n) => progressMap[n.id]?.status !== 'completed' && isNodeUnlocked(n, progressMap)
  );
  return nextAvailable ?? sortedNodes[0] ?? null;
}

export function getWorldCompletionStats(
  worldId: WorldId,
  progressMap: Record<string, WorldNodeProgress>
): {
  completed: number;
  total: number;
  percent: number;
  averageMastery: number;
  starsEarned: number;
  maxStars: number;
} {
  const world = WORLDS.find((item) => item.id === worldId);
  if (!world || world.nodes.length === 0) {
    return {
      completed: 0,
      total: 0,
      percent: 0,
      averageMastery: 0,
      starsEarned: 0,
      maxStars: 0,
    };
  }

  let completed = 0;
  let masterySum = 0;
  let practicedCount = 0;
  let starsEarned = 0;

  for (const node of world.nodes) {
    const entry = progressMap[node.id];
    if (entry?.status === 'completed') completed += 1;
    if (entry && entry.attempts > 0) {
      masterySum += entry.masteryScore;
      practicedCount += 1;
    }
    starsEarned += entry?.starsEarned ?? 0;
  }

  return {
    completed,
    total: world.nodes.length,
    percent: Math.round((completed / world.nodes.length) * 100),
    averageMastery: practicedCount > 0 ? Math.round(masterySum / practicedCount) : 0,
    starsEarned,
    maxStars: world.nodes.length * 3,
  };
}

export function getOverallCurriculumStats(
  progressMap: Record<string, WorldNodeProgress>
): {
  completed: number;
  total: number;
  percent: number;
  starsEarned: number;
  maxStars: number;
} {
  let completed = 0;
  let total = 0;
  let starsEarned = 0;
  let maxStars = 0;

  for (const world of WORLDS) {
    const stats = getWorldCompletionStats(world.id, progressMap);
    completed += stats.completed;
    total += stats.total;
    starsEarned += stats.starsEarned;
    maxStars += stats.maxStars;
  }

  return {
    completed,
    total,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
    starsEarned,
    maxStars,
  };
}

export interface ContinueLearningResolution {
  worldId: WorldId;
  worldName: string;
  levelId: string;
  levelTitle: string;
  stageType: LearningStageType;
  resolutionKind: 'resumed-recent' | 'recommended-default' | 'safe-fallback';
  fallbackReason?: string;
}

/**
 * Safely resolves the Continue Learning destination for a student profile.
 * - Resumes the most recently accessed world/stage when valid and unlocked.
 * - Recommends the first available Math Mountain stage for new profiles.
 * - Falls back safely if the stored world, level, or stage is missing, outdated, or locked.
 */
export function resolveContinueLearningDestination(
  lastAccessed: LastAccessedLocation | null | undefined,
  progressMap: Record<string, WorldNodeProgress>
): ContinueLearningResolution {
  const defaultWorld = WORLDS[0];
  const recommendedNode =
    getNextRecommendedNode('math-mountain', progressMap) ?? defaultWorld.nodes[0];
  const recommendedStages = getStagesForLevel(recommendedNode);

  if (!lastAccessed) {
    return {
      worldId: defaultWorld.id,
      worldName: defaultWorld.name,
      levelId: recommendedNode.id,
      levelTitle: recommendedNode.title,
      stageType: recommendedStages[0]?.stageType ?? 'discover',
      resolutionKind: 'recommended-default',
    };
  }

  const targetWorld = WORLDS.find((w) => w.id === lastAccessed.worldId);
  if (!targetWorld) {
    return {
      worldId: defaultWorld.id,
      worldName: defaultWorld.name,
      levelId: recommendedNode.id,
      levelTitle: recommendedNode.title,
      stageType: recommendedStages[0]?.stageType ?? 'discover',
      resolutionKind: 'safe-fallback',
      fallbackReason: 'Previous world reference was unavailable; routed to recommended stage.',
    };
  }

  const targetNode = targetWorld.nodes.find((n) => n.id === lastAccessed.levelId);
  if (!targetNode) {
    const worldFallback =
      getNextRecommendedNode(targetWorld.id, progressMap) ?? targetWorld.nodes[0];
    const stages = getStagesForLevel(worldFallback);
    return {
      worldId: targetWorld.id,
      worldName: targetWorld.name,
      levelId: worldFallback.id,
      levelTitle: worldFallback.title,
      stageType: stages[0]?.stageType ?? 'discover',
      resolutionKind: 'safe-fallback',
      fallbackReason: 'Previous stage identifier was outdated; routed to next available stage.',
    };
  }

  if (!isNodeUnlocked(targetNode, progressMap)) {
    const worldFallback =
      getNextRecommendedNode(targetWorld.id, progressMap) ?? recommendedNode;
    const stages = getStagesForLevel(worldFallback);
    return {
      worldId: worldFallback.worldId,
      worldName:
        WORLDS.find((w) => w.id === worldFallback.worldId)?.name ?? defaultWorld.name,
      levelId: worldFallback.id,
      levelTitle: worldFallback.title,
      stageType: stages[0]?.stageType ?? 'discover',
      resolutionKind: 'safe-fallback',
      fallbackReason: 'Saved stage is locked by prerequisites; routed to next unlocked stage.',
    };
  }

  const nodeStages = getStagesForLevel(targetNode);
  const validStage = nodeStages.find((s) => s.stageType === lastAccessed.stageType);

  return {
    worldId: targetWorld.id,
    worldName: targetWorld.name,
    levelId: targetNode.id,
    levelTitle: targetNode.title,
    stageType: validStage?.stageType ?? nodeStages[0]?.stageType ?? 'discover',
    resolutionKind: 'resumed-recent',
  };
}

/**
 * Guards against unimplemented ("Coming Soon") activities ever granting progression rewards.
 */
export function canExecuteLevelStage(
  node: LevelNodeDefinition,
  slot: LevelActivitySlot,
  progressMap: Record<string, WorldNodeProgress>
): { allowed: boolean; reason?: string } {
  if (!isNodeUnlocked(node, progressMap)) {
    return {
      allowed: false,
      reason: 'Complete the required prerequisite stage before accessing this level.',
    };
  }
  if (!slot.isImplemented) {
    return {
      allowed: false,
      reason: `Coming Soon in Phase ${slot.plannedPhase}. Placeholder activities never grant XP, coins, stars, or mastery.`,
    };
  }
  return { allowed: true };
}
