import { ADVENTURE_MILESTONES, AdventureMilestoneDefinition } from '../constants/adventureMilestones';
import { SHOP_ITEMS } from '../constants/shopItems';
import { WORLDS } from '../constants/worlds';
import {
  AdventureMilestoneUnlock,
  ConceptPerformanceRecord,
  InventoryItemRecord,
  LearningHistoryEntry,
  ProcessedCompletionRecord,
  SkillMasteryRecord,
  StudentProfile,
  WorldNodeProgress,
} from '../types';

export interface EducationalMetricsSnapshot {
  activitiesCompleted: number;
  stagesCompleted: number;
  mathMountainStagesCompleted: number;
  constructionsCompleted: number;
  proofsCompleted: number;
  bossBattlesCompleted: number;
  distinctConceptsPracticed: number;
  revisionSessionsCompleted: number;
  starsEarned: number;
}

export interface EvaluatedMilestoneStatus {
  definition: AdventureMilestoneDefinition;
  currentCount: number;
  unlocked: boolean;
  unlockedAt: string | null;
}

export function computeEducationalMetricsSnapshot(input: {
  profile: StudentProfile;
  nodeProgress: Record<string, WorldNodeProgress>;
  learningHistory: LearningHistoryEntry[];
  processedCompletions: ProcessedCompletionRecord[];
  skillMastery?: SkillMasteryRecord[];
  conceptMastery?: Record<string, ConceptPerformanceRecord>;
}): EducationalMetricsSnapshot {
  const {
    profile,
    nodeProgress,
    learningHistory,
    processedCompletions,
    skillMastery = [],
    conceptMastery = {},
  } = input;

  const mathMountainWorld = WORLDS.find((w) => w.id === 'math-mountain');
  const mathMountainNodeIds = new Set((mathMountainWorld?.nodes ?? []).map((n) => n.id));
  const bossNodeIds = new Set(
    WORLDS.flatMap((w) => w.nodes.filter((n) => n.isBossBattle).map((n) => n.id))
  );

  const completedNodes = Object.values(nodeProgress).filter((n) => n.status === 'completed');
  const mathCompletedNodes = completedNodes.filter((n) => mathMountainNodeIds.has(n.nodeId));

  // Deduplicate completed activities across processedCompletions + historical learningHistory
  const completedActivityIds = new Set<string>();
  const completedConstructionIds = new Set<string>();
  const completedProofIds = new Set<string>();
  const completedBossIds = new Set<string>();
  const revisionIds = new Set<string>();
  const distinctConcepts = new Set<string>();

  for (const rec of processedCompletions) {
    if ((rec.status ?? 'completed') === 'completed') {
      completedActivityIds.add(rec.activityId);
      if (rec.conceptId) distinctConcepts.add(rec.conceptId);
      if (rec.activityType === 'geometric-construction') {
        completedConstructionIds.add(rec.activityId);
      }
      if (rec.activityType === 'mathematical-proof') {
        completedProofIds.add(rec.activityId);
      }
      if (rec.activityType === 'boss-battle') {
        completedBossIds.add(rec.levelId);
      }
      if (rec.activityType === 'targeted-revision') {
        revisionIds.add(rec.completionEventId);
      }
    }
  }

  const coveredHistoryIds = new Set<string>(
    processedCompletions.map((rec) => `${profile.id}::hist::${rec.completionEventId}`)
  );

  for (const h of learningHistory) {
    if (coveredHistoryIds.has(h.id)) continue;
    completedActivityIds.add(h.id);
    if (h.nodeId) distinctConcepts.add(h.nodeId);
    if (h.activityType === 'boss') {
      completedBossIds.add(h.nodeId);
    }
    if (h.activityType === 'revision') {
      revisionIds.add(h.id);
    }
  }

  const coveredLevelIds = new Set<string>([
    ...processedCompletions.map((rec) => rec.levelId),
    ...learningHistory.map((h) => h.nodeId),
  ]);

  for (const node of completedNodes) {
    if (!coveredLevelIds.has(node.nodeId)) {
      completedActivityIds.add(node.nodeId);
      distinctConcepts.add(node.nodeId);
    }
    if (bossNodeIds.has(node.nodeId)) {
      completedBossIds.add(node.nodeId);
    }
  }

  for (const sk of skillMastery) {
    if (sk.practiceCount > 0) {
      distinctConcepts.add(sk.skillId);
    }
  }

  for (const cm of Object.values(conceptMastery)) {
    if (cm.correctCount + cm.incorrectCount > 0) {
      distinctConcepts.add(cm.conceptId);
    }
  }

  const starsFromNodes = Object.values(nodeProgress).reduce(
    (sum, n) => sum + (n.starsEarned ?? 0),
    0
  );

  return {
    activitiesCompleted: completedActivityIds.size,
    stagesCompleted: completedNodes.length,
    mathMountainStagesCompleted: mathCompletedNodes.length,
    constructionsCompleted: completedConstructionIds.size,
    proofsCompleted: completedProofIds.size,
    bossBattlesCompleted: completedBossIds.size,
    distinctConceptsPracticed: distinctConcepts.size,
    revisionSessionsCompleted: revisionIds.size,
    starsEarned: Math.max(profile.stars, starsFromNodes),
  };
}

function measureMilestoneProgress(
  def: AdventureMilestoneDefinition,
  metrics: EducationalMetricsSnapshot,
  nodeProgress: Record<string, WorldNodeProgress>
): number {
  switch (def.rule.type) {
    case 'activities-completed':
      return metrics.activitiesCompleted;
    case 'stages-completed':
      return metrics.stagesCompleted;
    case 'constructions-completed':
      return metrics.constructionsCompleted;
    case 'proofs-completed':
      return metrics.proofsCompleted;
    case 'boss-battles-completed':
      return metrics.bossBattlesCompleted;
    case 'distinct-concepts-practiced':
      return metrics.distinctConceptsPracticed;
    case 'revision-sessions-completed':
      return metrics.revisionSessionsCompleted;
    case 'stars-earned':
      return metrics.starsEarned;
    case 'world-completed': {
      const targetWorldId = def.rule.worldId;
      const world = WORLDS.find((w) => w.id === targetWorldId);
      if (!world) return 0;
      return world.nodes.filter((n) => nodeProgress[n.id]?.status === 'completed').length;
    }
  }
}

export interface MilestoneEvaluationResult {
  statuses: EvaluatedMilestoneStatus[];
  unlockedMilestoneIds: string[];
  milestoneUnlockedAt: Record<string, string>;
  newlyUnlockedMilestones: AdventureMilestoneUnlock[];
  newlyUnlockedCosmeticIds: string[];
  updatedOwnedItemIds: string[];
  updatedInventory: InventoryItemRecord[];
}

export function evaluateAdventureMilestones(input: {
  profile: StudentProfile;
  nodeProgress: Record<string, WorldNodeProgress>;
  learningHistory: LearningHistoryEntry[];
  processedCompletions: ProcessedCompletionRecord[];
  skillMastery?: SkillMasteryRecord[];
  conceptMastery?: Record<string, ConceptPerformanceRecord>;
  timestampIso: string;
}): MilestoneEvaluationResult {
  const { profile, nodeProgress, timestampIso } = input;
  const metrics = computeEducationalMetricsSnapshot(input);

  const existingIds = new Set(profile.customization.unlockedMilestoneIds ?? []);
  const milestoneUnlockedAt: Record<string, string> = {
    ...(profile.customization.milestoneUnlockedAt ?? {}),
  };
  const ownedSet = new Set(profile.customization.ownedItemIds ?? []);
  const updatedInventory = [...(profile.customization.inventory ?? [])];
  const newlyUnlockedMilestones: AdventureMilestoneUnlock[] = [];
  const newlyUnlockedCosmeticIds: string[] = [];
  const statuses: EvaluatedMilestoneStatus[] = [];

  for (const def of ADVENTURE_MILESTONES) {
    const rawCount = measureMilestoneProgress(def, metrics, nodeProgress);
    const alreadyUnlocked = existingIds.has(def.id);
    const qualifiedNow = rawCount >= def.targetCount;
    const isUnlocked = alreadyUnlocked || qualifiedNow;

    if (isUnlocked && !alreadyUnlocked) {
      existingIds.add(def.id);
      milestoneUnlockedAt[def.id] = timestampIso;

      let cosmeticName: string | undefined;
      if (def.optionalCosmeticItemId) {
        const shopItem = SHOP_ITEMS.find((i) => i.id === def.optionalCosmeticItemId);
        cosmeticName = shopItem?.name ?? def.optionalCosmeticName;
      }

      newlyUnlockedMilestones.push({
        id: def.id,
        name: def.name,
        description: def.description,
        cosmeticItemId: def.optionalCosmeticItemId,
        cosmeticName,
      });
    }

    // Grant optional cosmetic safely without duplication (even if milestone was unlocked earlier before cosmetic was backfilled)
    if (isUnlocked && def.optionalCosmeticItemId && !ownedSet.has(def.optionalCosmeticItemId)) {
      const shopItem = SHOP_ITEMS.find((i) => i.id === def.optionalCosmeticItemId);
      if (shopItem) {
        ownedSet.add(def.optionalCosmeticItemId);
        updatedInventory.push({
          itemId: def.optionalCosmeticItemId,
          acquiredAt: milestoneUnlockedAt[def.id] ?? timestampIso,
          quantity: 1,
        });
        newlyUnlockedCosmeticIds.push(def.optionalCosmeticItemId);
      }
    }

    statuses.push({
      definition: def,
      currentCount: Math.min(def.targetCount, isUnlocked ? def.targetCount : rawCount),
      unlocked: isUnlocked,
      unlockedAt: isUnlocked ? milestoneUnlockedAt[def.id] ?? timestampIso : null,
    });
  }

  return {
    statuses,
    unlockedMilestoneIds: Array.from(existingIds),
    milestoneUnlockedAt,
    newlyUnlockedMilestones,
    newlyUnlockedCosmeticIds,
    updatedOwnedItemIds: Array.from(ownedSet),
    updatedInventory,
  };
}
