import { getTitleForLevel, PROGRESSION_CONFIG } from '../constants/progressionConfig';

export interface LevelProgressSummary {
  level: number;
  rankTitle: string;
  currentLevelXp: number;
  xpForNextLevel: number;
  progressPercent: number;
  totalXp: number;
}

/**
 * Deterministic quadratic XP curve:
 * Level 1 -> 2 requires 250 XP, scaling smoothly by +125 XP per level.
 */
export function xpRequiredForLevel(level: number): number {
  if (level <= 1) return 0;
  let total = 0;
  for (let i = 1; i < level; i += 1) {
    total += PROGRESSION_CONFIG.baseXpToLevel2 + (i - 1) * PROGRESSION_CONFIG.xpIncrementPerLevel;
  }
  return total;
}

export function calculateLevelProgress(totalXp: number): LevelProgressSummary {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  while (
    level < PROGRESSION_CONFIG.maxConfiguredLevel &&
    safeXp >= xpRequiredForLevel(level + 1)
  ) {
    level += 1;
  }

  const levelFloor = xpRequiredForLevel(level);
  const nextFloor = xpRequiredForLevel(level + 1);
  const span = Math.max(1, nextFloor - levelFloor);
  const currentLevelXp = safeXp - levelFloor;
  const progressPercent = Math.min(100, Math.round((currentLevelXp / span) * 100));
  const rankTitle = getTitleForLevel(level);

  return {
    level,
    rankTitle,
    currentLevelXp,
    xpForNextLevel: span,
    progressPercent,
    totalXp: safeXp,
  };
}

/**
 * Deterministic reward multiplier helper used for accuracy-scaled bonus calculations.
 */
export function calculateDeterministicReward(
  baseXp: number,
  baseCoins: number,
  accuracyRatio: number
): { xpEarned: number; coinsEarned: number } {
  const clamped = Math.max(0, Math.min(1, accuracyRatio));
  const multiplier = clamped >= 0.9 ? 1.25 : clamped >= 0.75 ? 1.0 : 0.75;
  return {
    xpEarned: Math.round(baseXp * multiplier),
    coinsEarned: Math.round(baseCoins * multiplier),
  };
}
