import {
  QuestCadence,
  QuestObjectiveKind,
  QuestRecord,
  SkillMasteryRecord,
  WorldId,
} from '../types';
import { WORLDS } from './worlds';

export interface QuestTemplate {
  questId: string;
  cadence: QuestCadence;
  questType: QuestObjectiveKind;
  title: string;
  description: string;
  targetCount: number;
  rewardCoins: number;
  rewardXp: number;
  rewardStars: number;
  /** Minimum stage number in Math Mountain that must be unlocked (1-indexed) before eligible */
  minUnlockedStageOrder?: number;
  /** Optional prerequisite: requires an unfinished activity or prior practiced concepts */
  requiresPriorPractice?: boolean;
  requiresUnfinishedSession?: boolean;
  requiresProofUnlocked?: boolean;
  /** Optional prerequisite: requires prior exploration in one of the 5 supportive worlds */
  requiresSupportiveActivity?: boolean;
  targetWorldId?: WorldId;
  /** True for legacy Phase 3 daily sprint that auto-grants daily-quest reward upon activity completion */
  autoGrantOnComplete?: boolean;
}

export const QUEST_TEMPLATES: QuestTemplate[] = [
  // =========================================================================
  // Daily Quests (preserves 'daily-geometry-sprint' ID & existing contract)
  // =========================================================================
  {
    questId: 'daily-geometry-sprint',
    cadence: 'daily',
    questType: 'practice-count',
    title: 'Steady Ascent Sprint',
    description: 'Complete 1 calm geometry practice or lesson activity today.',
    targetCount: 1,
    rewardCoins: 25,
    rewardXp: 60,
    rewardStars: 1,
    minUnlockedStageOrder: 1,
    autoGrantOnComplete: true,
  },
  {
    questId: 'daily-practice-pair',
    cadence: 'daily',
    questType: 'practice-count',
    title: 'Two-Step Field Practice',
    description: 'Complete 2 geometry practice or lesson activities today.',
    targetCount: 2,
    rewardCoins: 35,
    rewardXp: 80,
    rewardStars: 1,
    minUnlockedStageOrder: 1,
  },
  {
    questId: 'daily-accurate-answers',
    cadence: 'daily',
    questType: 'correct-answers',
    title: 'Careful Problem Solver',
    description: 'Answer 6 geometry questions correctly across any unlocked stage.',
    targetCount: 6,
    rewardCoins: 30,
    rewardXp: 75,
    rewardStars: 1,
    minUnlockedStageOrder: 1,
  },
  {
    questId: 'daily-explore-lab',
    cadence: 'daily',
    questType: 'explore-lab',
    title: 'Interactive Lab Explorer',
    description: 'Complete an interactive Explore lab or Discover lesson today.',
    targetCount: 1,
    rewardCoins: 25,
    rewardXp: 65,
    rewardStars: 1,
    minUnlockedStageOrder: 1,
  },
  {
    questId: 'daily-revision-refresh',
    cadence: 'daily',
    questType: 'revision-count',
    title: 'Recall Refresh',
    description: 'Revise 1 previously practiced mathematical concept today.',
    targetCount: 1,
    rewardCoins: 35,
    rewardXp: 80,
    rewardStars: 1,
    minUnlockedStageOrder: 1,
    requiresPriorPractice: true,
  },
  {
    questId: 'daily-construction-builder',
    cadence: 'daily',
    questType: 'construction-count',
    title: 'Precision Construction',
    description: 'Complete 1 geometric construction activity in any unlocked stage.',
    targetCount: 1,
    rewardCoins: 40,
    rewardXp: 90,
    rewardStars: 1,
    minUnlockedStageOrder: 1,
  },
  {
    questId: 'daily-resume-unfinished',
    cadence: 'daily',
    questType: 'resume-activity',
    title: 'Pick Up the Trail',
    description: 'Finish an activity session that was previously paused or in progress.',
    targetCount: 1,
    rewardCoins: 30,
    rewardXp: 70,
    rewardStars: 1,
    minUnlockedStageOrder: 1,
    requiresUnfinishedSession: true,
  },
  {
    questId: 'daily-supportive-explorer',
    cadence: 'daily',
    questType: 'practice-count',
    title: 'Cross-World Practice',
    description: 'Complete 1 learning activity across any of the 6 SummitQuest worlds today.',
    targetCount: 1,
    rewardCoins: 30,
    rewardXp: 70,
    rewardStars: 1,
    minUnlockedStageOrder: 1,
    requiresSupportiveActivity: true,
    targetWorldId: 'sound-island',
  },
  {
    questId: 'daily-supportive-lab',
    cadence: 'daily',
    questType: 'explore-lab',
    title: 'Supportive Discovery Lab',
    description: 'Complete an interactive Explore lab or Discover lesson in any world today.',
    targetCount: 1,
    rewardCoins: 30,
    rewardXp: 75,
    rewardStars: 1,
    minUnlockedStageOrder: 1,
    requiresSupportiveActivity: true,
    targetWorldId: 'word-forest',
  },

  // =========================================================================
  // Weekly Quests (preserves 'weekly-math-mountain-3' ID)
  // =========================================================================
  {
    questId: 'weekly-math-mountain-3',
    cadence: 'weekly',
    questType: 'weekly-stages',
    title: 'Three Stages on Math Mountain',
    description: 'Finish 3 geometry stages across Math Mountain.',
    targetCount: 3,
    rewardCoins: 90,
    rewardXp: 200,
    rewardStars: 3,
    minUnlockedStageOrder: 1,
  },
  {
    questId: 'weekly-concept-variety-3',
    cadence: 'weekly',
    questType: 'concept-variety',
    title: 'Three-Concept Survey',
    description: 'Complete activities covering 3 different geometry concepts this week.',
    targetCount: 3,
    rewardCoins: 75,
    rewardXp: 160,
    rewardStars: 2,
    minUnlockedStageOrder: 1,
  },
  {
    questId: 'weekly-challenge-2',
    cadence: 'weekly',
    questType: 'challenge-count',
    title: 'Challenge Trailblazer',
    description: 'Complete 2 stage Challenge or Boss activities this week.',
    targetCount: 2,
    rewardCoins: 85,
    rewardXp: 180,
    rewardStars: 2,
    minUnlockedStageOrder: 1,
  },
  {
    questId: 'weekly-boss-victor',
    cadence: 'weekly',
    questType: 'boss-battle',
    title: 'Guardian Summit Duel',
    description: 'Complete 1 stage Boss Battle challenge this week.',
    targetCount: 1,
    rewardCoins: 100,
    rewardXp: 220,
    rewardStars: 2,
    minUnlockedStageOrder: 1,
  },
  {
    questId: 'weekly-revision-3',
    cadence: 'weekly',
    questType: 'revision-count',
    title: 'Spaced Revision Builder',
    description: 'Complete 2 targeted revision reviews on previously practiced topics.',
    targetCount: 2,
    rewardCoins: 70,
    rewardXp: 150,
    rewardStars: 2,
    minUnlockedStageOrder: 1,
    requiresPriorPractice: true,
  },
  {
    questId: 'weekly-construction-2',
    cadence: 'weekly',
    questType: 'construction-count',
    title: 'Compass & Straightedge Craft',
    description: 'Complete 2 valid geometric construction activities this week.',
    targetCount: 2,
    rewardCoins: 80,
    rewardXp: 170,
    rewardStars: 2,
    minUnlockedStageOrder: 2,
  },
  {
    questId: 'weekly-proof-1',
    cadence: 'weekly',
    questType: 'proof-count',
    title: 'Deductive Proof Milestone',
    description: 'Complete 1 structured mathematical proof in Stage 11 or Boss synthesis.',
    targetCount: 1,
    rewardCoins: 110,
    rewardXp: 240,
    rewardStars: 2,
    minUnlockedStageOrder: 11,
    requiresProofUnlocked: true,
  },
  {
    questId: 'weekly-supportive-worlds-2',
    cadence: 'weekly',
    questType: 'weekly-stages',
    title: 'Cross-World Journey',
    description: 'Complete 2 stages across any SummitQuest educational worlds this week.',
    targetCount: 2,
    rewardCoins: 95,
    rewardXp: 210,
    rewardStars: 3,
    minUnlockedStageOrder: 1,
    requiresSupportiveActivity: true,
    targetWorldId: 'story-kingdom',
  },

  // =========================================================================
  // Long-Term Adventure Quests
  // =========================================================================
  {
    questId: 'adventure-foundation-climb',
    cadence: 'adventure',
    questType: 'milestone-stage',
    title: 'Foundations of the Mountain',
    description: 'Complete the first 3 stages of Math Mountain (Angles, Triangles, Properties).',
    targetCount: 3,
    rewardCoins: 120,
    rewardXp: 250,
    rewardStars: 3,
    minUnlockedStageOrder: 1,
  },
  {
    questId: 'adventure-midslope-mastery',
    cadence: 'adventure',
    questType: 'milestone-stage',
    title: 'Mid-Slope Expedition',
    description: 'Complete 6 curriculum stages along Math Mountain.',
    targetCount: 6,
    rewardCoins: 180,
    rewardXp: 350,
    rewardStars: 3,
    minUnlockedStageOrder: 1,
  },
  {
    questId: 'adventure-summit-ascension',
    cadence: 'adventure',
    questType: 'milestone-stage',
    title: 'Reach the Geometry Summit',
    description: 'Complete all 12 stages on Math Mountain from Angles to Final Summit Boss.',
    targetCount: 12,
    rewardCoins: 300,
    rewardXp: 600,
    rewardStars: 5,
    minUnlockedStageOrder: 1,
  },
];

export function toLocalDateKey(dateInput: Date | string = new Date()): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return '1970-01-01';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getLocalWeekKey(dateInput: Date | string = new Date()): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : new Date(dateInput.getTime());
  if (Number.isNaN(d.getTime())) return '1970-W01';
  // Anchor to Monday of local week
  const dayOfWeek = d.getDay(); // 0 = Sun ... 6 = Sat
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() + diffToMonday);
  return `W-${toLocalDateKey(monday)}`;
}

export function getLocalEndOfDayIso(dateInput: Date | string = new Date()): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : new Date(dateInput.getTime());
  const end = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
  return end.toISOString();
}

export function getLocalEndOfWeekIso(dateInput: Date | string = new Date()): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : new Date(dateInput.getTime());
  const dayOfWeek = d.getDay();
  const daysToSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
  const end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + daysToSunday, 23, 59, 59, 999);
  return end.toISOString();
}

export function createInitialQuestsForProfile(
  profileId: string,
  referenceDate: Date = new Date()
): QuestRecord[] {
  const dayKey = toLocalDateKey(referenceDate);
  const weekKey = getLocalWeekKey(referenceDate);
  const dailyExpiry = getLocalEndOfDayIso(referenceDate);
  const weeklyExpiry = getLocalEndOfWeekIso(referenceDate);

  // Initial starter selection includes the preserved baseline templates plus starter daily & adventure quests
  const starterIds = new Set([
    'daily-geometry-sprint',
    'daily-accurate-answers',
    'weekly-math-mountain-3',
    'weekly-concept-variety-3',
    'adventure-foundation-climb',
    'adventure-midslope-mastery',
    'adventure-summit-ascension',
  ]);

  return QUEST_TEMPLATES.filter((tpl) => starterIds.has(tpl.questId)).map((tpl) => ({
    compositeId: `${profileId}::${tpl.questId}`,
    profileId,
    questId: tpl.questId,
    cadence: tpl.cadence,
    questType: tpl.questType,
    periodKey:
      tpl.cadence === 'daily' ? dayKey : tpl.cadence === 'weekly' ? weekKey : 'adventure',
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
    expiresAt:
      tpl.cadence === 'daily'
        ? dailyExpiry
        : tpl.cadence === 'weekly'
        ? weeklyExpiry
        : '2099-12-31T23:59:59.999Z',
    targetRoute: {
      route: 'level-detail',
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      stageType: tpl.questType === 'explore-lab' ? 'explore' : 'discover',
    },
  }));
}

export function createInitialSkillMasteryForProfile(profileId: string): SkillMasteryRecord[] {
  const records: SkillMasteryRecord[] = [];
  for (const world of WORLDS) {
    for (const node of world.nodes) {
      records.push({
        compositeId: `${profileId}::${node.id}`,
        profileId,
        skillId: node.id,
        worldId: world.id as WorldId,
        skillName: node.title,
        masteryPercent: 0,
        practiceCount: 0,
        lastReviewedAt: null,
      });
    }
  }
  return records;
}
