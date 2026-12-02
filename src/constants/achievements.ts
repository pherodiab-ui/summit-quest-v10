import { AchievementDefinition } from '../types';

export type AchievementMetricRule =
  | { type: 'profile-initialized' }
  | { type: 'activities-completed' }
  | { type: 'player-level' }
  | { type: 'concept-correct-count'; conceptId: string }
  | { type: 'activity-type-count'; activityType: string }
  | { type: 'concept-mastery'; conceptId: string; minMasteryPercent: number }
  | { type: 'revised-difficult-concept' }
  | { type: 'world-all-levels-completed'; worldId: string }
  | { type: 'worlds-completed-count' };

export interface RegisteredAchievement extends AchievementDefinition {
  rule: AchievementMetricRule;
}

export const ACHIEVEMENTS: RegisteredAchievement[] = [
  {
    id: 'ach-first-camp',
    title: 'Basecamp Ready',
    category: 'exploration',
    description: 'Initialize your explorer profile and calibrate your reading preferences.',
    targetCount: 1,
    coinBonus: 40,
    xpBonus: 50,
    rule: { type: 'profile-initialized' },
  },
  {
    id: 'ach-first-steps',
    title: 'First Steps',
    category: 'exploration',
    description: 'Complete your first educational activity in any world.',
    targetCount: 1,
    coinBonus: 15,
    xpBonus: 50,
    rule: { type: 'activities-completed' },
  },
  {
    id: 'ach-rising-explorer',
    title: 'Rising Explorer',
    category: 'consistency',
    description: 'Reach Player Level 5 through steady learning progress.',
    targetCount: 5,
    coinBonus: 75,
    xpBonus: 120,
    rule: { type: 'player-level' },
  },
  {
    id: 'ach-triangle-explorer',
    title: 'Triangle Explorer',
    category: 'mastery',
    description: 'Correctly classify 20 triangles in triangle classification challenges.',
    targetCount: 20,
    coinBonus: 60,
    xpBonus: 120,
    rule: { type: 'concept-correct-count', conceptId: 'triangle-classification' },
  },
  {
    id: 'ach-angle-master',
    title: 'Angle Master',
    category: 'mastery',
    description: 'Solve 15 missing-angle problems accurately.',
    targetCount: 15,
    coinBonus: 60,
    xpBonus: 120,
    rule: { type: 'concept-correct-count', conceptId: 'missing-angles' },
  },
  {
    id: 'ach-geometry-architect',
    title: 'Geometry Architect',
    category: 'mastery',
    description: 'Complete 10 geometric construction challenges.',
    targetCount: 10,
    coinBonus: 90,
    xpBonus: 180,
    rule: { type: 'activity-type-count', activityType: 'geometric-construction' },
  },
  {
    id: 'ach-median-master',
    title: 'Median Master',
    category: 'mastery',
    description: 'Demonstrate 80% mastery or higher on triangle medians.',
    targetCount: 1,
    coinBonus: 50,
    xpBonus: 100,
    rule: { type: 'concept-mastery', conceptId: 'medians', minMasteryPercent: 80 },
  },
  {
    id: 'ach-proof-detective',
    title: 'Proof Detective',
    category: 'mastery',
    description: 'Complete 10 mathematical proof activities.',
    targetCount: 10,
    coinBonus: 120,
    xpBonus: 220,
    rule: { type: 'activity-type-count', activityType: 'mathematical-proof' },
  },
  {
    id: 'ach-persistence-champion',
    title: 'Persistence Champion',
    category: 'focus',
    description: 'Successfully revise and master a previously difficult concept.',
    targetCount: 1,
    coinBonus: 50,
    xpBonus: 110,
    rule: { type: 'revised-difficult-concept' },
  },
  {
    id: 'ach-geometry-champion',
    title: 'Geometry Champion',
    category: 'mastery',
    description: 'Complete all 12 Math Mountain Grade 8 geometry stages.',
    targetCount: 12,
    coinBonus: 250,
    xpBonus: 400,
    rule: { type: 'world-all-levels-completed', worldId: 'math-mountain' },
  },
  {
    id: 'ach-sound-island-champion',
    title: 'Sound Island Navigator',
    category: 'mastery',
    description: 'Complete all 5 Sound Island phonics and phonological awareness stages.',
    targetCount: 5,
    coinBonus: 120,
    xpBonus: 220,
    rule: { type: 'world-all-levels-completed', worldId: 'sound-island' },
  },
  {
    id: 'ach-word-forest-champion',
    title: 'Word Forest Lexicon Keeper',
    category: 'mastery',
    description: 'Complete all 5 Word Forest morphology, spelling, and vocabulary stages.',
    targetCount: 5,
    coinBonus: 120,
    xpBonus: 220,
    rule: { type: 'world-all-levels-completed', worldId: 'word-forest' },
  },
  {
    id: 'ach-memory-valley-champion',
    title: 'Memory Valley Sentinel',
    category: 'focus',
    description: 'Complete all 5 Memory Valley working memory and sequencing stages.',
    targetCount: 5,
    coinBonus: 120,
    xpBonus: 220,
    rule: { type: 'world-all-levels-completed', worldId: 'memory-valley' },
  },
  {
    id: 'ach-story-kingdom-champion',
    title: 'Story Kingdom Chronicler',
    category: 'mastery',
    description: 'Complete all 5 Story Kingdom reading comprehension and inference stages.',
    targetCount: 5,
    coinBonus: 120,
    xpBonus: 220,
    rule: { type: 'world-all-levels-completed', worldId: 'story-kingdom' },
  },
  {
    id: 'ach-focus-city-champion',
    title: 'Focus City Architect',
    category: 'focus',
    description: 'Complete all 5 Focus City planning, organization, and executive function stages.',
    targetCount: 5,
    coinBonus: 120,
    xpBonus: 220,
    rule: { type: 'world-all-levels-completed', worldId: 'focus-city' },
  },
  {
    id: 'ach-universe-explorer',
    title: 'SummitQuest World Explorer',
    category: 'exploration',
    description: 'Complete every stage in 2 or more educational worlds across SummitQuest.',
    targetCount: 2,
    coinBonus: 180,
    xpBonus: 320,
    rule: { type: 'worlds-completed-count' },
  },
];
