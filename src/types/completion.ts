import { AchievementDefinition, QuestRecord } from './progression';
import { CompanionEvolutionForm, CompanionId } from './student';
import { WorldId } from './world';

export type ActivityType =
  | 'lesson'
  | 'geometry-problem'
  | 'geometric-construction'
  | 'mathematical-proof'
  | 'supportive-lab'
  | 'supportive-exercise'
  | 'targeted-revision'
  | 'boss-battle';

export type CompletionStatus = 'completed' | 'attempted';

export type RewardSourceKey =
  | 'lesson-completion'
  | 'geometry-problem'
  | 'geometric-construction'
  | 'mathematical-proof'
  | 'supportive-lab'
  | 'supportive-exercise'
  | 'targeted-revision'
  | 'performance-improvement'
  | 'daily-quest'
  | 'boss-battle'
  | 'level-completion';

export interface RewardGrantItem {
  source: RewardSourceKey;
  label: string;
  xp: number;
  coins: number;
}

export interface RewardBreakdown {
  xpEarned: number;
  coinsEarned: number;
  starsEarned: number;
  grants: RewardGrantItem[];
}

export interface AdventureMilestoneUnlock {
  id: string;
  name: string;
  description: string;
  cosmeticItemId?: string;
  cosmeticName?: string;
}

export interface CompanionEvolutionUnlock {
  companionId: CompanionId;
  companionName: string;
  form: CompanionEvolutionForm;
  formTitle: string;
  requirementSummary: string;
}

export interface ActivityCompletionEvent {
  completionEventId: string;
  profileId: string;
  worldId: WorldId;
  levelId: string;
  activityId: string;
  conceptId: string;
  activityType: ActivityType;
  difficulty: 1 | 2 | 3 | 4 | 5;
  correctAnswers: number;
  incorrectAnswers: number;
  attempts: number;
  status: CompletionStatus;
  completedAt: string;
  earnedRewards?: RewardBreakdown;
}

export interface ProcessedCompletionRecord {
  compositeId: string;
  profileId: string;
  completionEventId: string;
  activityId: string;
  conceptId: string;
  activityType: ActivityType;
  levelId: string;
  correctAnswers?: number;
  status?: CompletionStatus;
  recordedAt: string;
  rewardGranted: boolean;
  xpEarned: number;
  coinsEarned: number;
}

export interface ActivityCompletionOutcome {
  ok: boolean;
  duplicateEvent?: boolean;
  error?: string;
  rewards: RewardBreakdown;
  previousLevel: number;
  newLevel: number;
  leveledUp: boolean;
  newRankTitle: string;
  newlyUnlockedAchievements: AchievementDefinition[];
  completedQuests: QuestRecord[];
  unlockedNextLevelIds: string[];
  unlockedMilestones?: AdventureMilestoneUnlock[];
  companionEvolutions?: CompanionEvolutionUnlock[];
  newlyUnlockedCosmetics?: string[];
  notes: string[];
}
