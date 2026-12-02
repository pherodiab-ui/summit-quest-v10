import type { DifficultyTier } from './activity';
import type { EvidenceQualityTier, MisconceptionId } from './adaptive';
import type { AppRoute } from './navigation';
import type { CompanionId } from './student';
import type { EducationalConceptId } from './supportive';
import type { LearningStageType, WorldId } from './world';

export type ShopCategory =
  | 'companions'
  | 'avatar-outfits'
  | 'avatar-accessories'
  | 'avatar-frames'
  | 'companion-gear'
  | 'adventure-backgrounds'
  | 'titles'
  | 'collectibles'
  | 'milestone-cosmetics';

export type ShopSlotTarget =
  | 'companion'
  | 'avatar-frame'
  | 'title'
  | 'avatar-outfit'
  | 'avatar-hat'
  | 'avatar-backpack'
  | 'avatar-accessory'
  | 'avatar-badge'
  | 'avatar-background'
  | 'companion-hat'
  | 'companion-scarf'
  | 'companion-gear'
  | 'companion-badge'
  | 'companion-environment'
  | 'collectible';

export interface ShopItem {
  id: string;
  name: string;
  category: ShopCategory;
  costCoins: number;
  description: string;
  unlockRequirement?: string;
  milestoneRequirementId?: string;
  slot?: ShopSlotTarget;
  compatibleWith?: 'avatar' | 'companion' | 'both' | CompanionId[];
  rewardValue: string;
}

export type AchievementCategory = 'mastery' | 'consistency' | 'exploration' | 'focus';

export interface AchievementDefinition {
  id: string;
  title: string;
  category: AchievementCategory;
  description: string;
  targetCount: number;
  coinBonus: number;
  xpBonus: number;
}

export interface AchievementProgress {
  compositeId?: string;
  profileId?: string;
  achievementId: string;
  currentCount: number;
  unlockedAt: string | null;
}

export interface SkillMasteryRecord {
  compositeId: string;
  profileId: string;
  skillId: string;
  worldId: WorldId;
  skillName: string;
  masteryPercent: number;
  practiceCount: number;
  lastReviewedAt: string | null;
}

export type QuestCadence = 'daily' | 'weekly' | 'adventure';

export type QuestObjectiveKind =
  | 'practice-count'
  | 'revision-count'
  | 'construction-count'
  | 'correct-answers'
  | 'explore-lab'
  | 'resume-activity'
  | 'weekly-stages'
  | 'concept-variety'
  | 'challenge-count'
  | 'boss-battle'
  | 'mastery-gain'
  | 'proof-count'
  | 'milestone-stage';

export interface QuestRecord {
  compositeId: string;
  profileId: string;
  questId: string;
  cadence: QuestCadence;
  questType?: QuestObjectiveKind;
  periodKey?: string;
  title: string;
  description: string;
  targetCount: number;
  currentCount: number;
  rewardCoins: number;
  rewardXp: number;
  rewardStars: number;
  status: 'active' | 'completed' | 'claimed';
  completedAt?: string | null;
  claimedAt?: string | null;
  expiresAt: string;
  targetRoute?: {
    route: AppRoute;
    worldId?: WorldId;
    levelId?: string;
    stageType?: LearningStageType;
  };
}

export interface LearningHistoryEntry {
  id: string;
  profileId: string;
  worldId: WorldId;
  nodeId: string;
  activityType: 'lesson' | 'revision' | 'boss';
  durationMinutes: number;
  xpEarned: number;
  coinsEarned: number;
  starsEarned: number;
  accuracyPercent: number;
  recordedAt: string;
}

export interface RevisionQueueItem {
  id: string;
  profileId?: string;
  worldId: WorldId;
  nodeId: string;
  topicTitle: string;
  intervalDays: number;
  easeFactor: number;
  dueDate: string;
  lastMasteryScore: number;
  conceptId?: EducationalConceptId;
  lastReviewedAt?: string | null;
  successfulReviewCount?: number;
  recentPerformance?: number[];
  misconceptionIds?: MisconceptionId[];
  targetStageType?: LearningStageType;
  lastQualityTier?: EvidenceQualityTier;
}

export interface AdaptiveDifficultyState {
  worldId: WorldId;
  tier: 1 | 2 | 3 | 4 | 5;
  consecutiveCorrect: number;
  consecutiveMisses: number;
  recommendedScaffold: 'visual-guided' | 'standard' | 'challenge';
  recommendedDifficulty?: DifficultyTier;
  difficultyCooldownRemaining?: number;
  recentIndependentCorrect?: number;
  recentStruggleCount?: number;
}
