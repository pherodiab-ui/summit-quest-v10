import { ActivityType, RewardSourceKey } from '../types';

export interface RewardRuleConfig {
  key: RewardSourceKey;
  label: string;
  xp: number;
  coins: number;
  category: 'primary' | 'milestone-bonus';
  description: string;
}

/**
 * Centralized reward configuration table.
 * All gamification payouts read exclusively from this registry.
 */
export const REWARD_CONFIG: Record<RewardSourceKey, RewardRuleConfig> = {
  'lesson-completion': {
    key: 'lesson-completion',
    label: 'Lesson Completion',
    xp: 50,
    coins: 10,
    category: 'primary',
    description: 'Awarded once when completing an instructional lesson activity.',
  },
  'geometry-problem': {
    key: 'geometry-problem',
    label: 'Geometry Problem Completion',
    xp: 25,
    coins: 5,
    category: 'primary',
    description: 'Awarded once per unique geometry problem set completion.',
  },
  'geometric-construction': {
    key: 'geometric-construction',
    label: 'Geometric Construction',
    xp: 75,
    coins: 15,
    category: 'primary',
    description: 'Awarded once per completed compass/straightedge/SVG construction task.',
  },
  'mathematical-proof': {
    key: 'mathematical-proof',
    label: 'Mathematical Proof Completion',
    xp: 100,
    coins: 20,
    category: 'primary',
    description: 'Awarded once per completed structured geometric proof.',
  },
  'supportive-lab': {
    key: 'supportive-lab',
    label: 'Interactive Exploration Lab',
    xp: 50,
    coins: 10,
    category: 'primary',
    description: 'Awarded once per completed interactive exploration lab across supportive worlds.',
  },
  'supportive-exercise': {
    key: 'supportive-exercise',
    label: 'Skill Practice & Challenge',
    xp: 25,
    coins: 5,
    category: 'primary',
    description: 'Awarded once per completed supportive world practice or challenge exercise.',
  },
  'targeted-revision': {
    key: 'targeted-revision',
    label: 'Targeted Revision',
    xp: 30,
    coins: 5,
    category: 'primary',
    description: 'Controlled reward for reviewing a previously practiced concept.',
  },
  'performance-improvement': {
    key: 'performance-improvement',
    label: 'Performance Improvement',
    xp: 50,
    coins: 10,
    category: 'milestone-bonus',
    description: 'Bonus awarded when raising a previously below-mastery concept or beating prior best accuracy.',
  },
  'daily-quest': {
    key: 'daily-quest',
    label: 'Daily Quest Completion',
    xp: 100,
    coins: 25,
    category: 'milestone-bonus',
    description: 'Awarded once when a daily quest target is reached.',
  },
  'boss-battle': {
    key: 'boss-battle',
    label: 'Boss Battle Completion',
    xp: 500,
    coins: 150,
    category: 'primary',
    description: 'Awarded once upon defeating a world summit boss challenge.',
  },
  'level-completion': {
    key: 'level-completion',
    label: 'Educational Level Completion',
    xp: 250,
    coins: 75,
    category: 'milestone-bonus',
    description: 'Awarded once per educational level on first completion of a standard level.',
  },
};

export const ACTIVITY_TYPE_TO_REWARD_KEY: Record<ActivityType, RewardSourceKey> = {
  lesson: 'lesson-completion',
  'geometry-problem': 'geometry-problem',
  'geometric-construction': 'geometric-construction',
  'mathematical-proof': 'mathematical-proof',
  'supportive-lab': 'supportive-lab',
  'supportive-exercise': 'supportive-exercise',
  'targeted-revision': 'targeted-revision',
  'boss-battle': 'boss-battle',
};

/**
 * Reward Combination & Anti-Farming Policy:
 * - Only ONE primary reward may be granted per completion event.
 * - `level-completion` stacks only with non-boss primary activities on the FIRST time a level is completed.
 * - `boss-battle` serves as its own capstone reward and does not stack with `level-completion`.
 * - `performance-improvement` stacks at most once per activity when accuracy improves over a prior attempt (<100% -> higher score).
 * - `daily-quest` stacks when the event satisfies an active daily quest's target count (once per quest instance).
 * - `targeted-revision` is capped per concept per UTC day to prevent unlimited reward farming.
 */
export const REWARD_INTEGRITY_LIMITS = {
  maxRewardedRevisionsPerConceptPerDay: 2,
  minMasteryImprovementDeltaPercent: 10,
  masteryThresholdPercent: 80,
} as const;
