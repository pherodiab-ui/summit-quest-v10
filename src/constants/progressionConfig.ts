export interface PlayerTitleTier {
  minLevel: number;
  title: string;
}

/**
 * Configurable progression thresholds and player titles.
 * Level 1->2 requires 250 XP, increasing by +125 XP per level.
 */
export const PROGRESSION_CONFIG = {
  baseXpToLevel2: 250,
  xpIncrementPerLevel: 125,
  maxConfiguredLevel: 50,
} as const;

export const PLAYER_RANK_TITLES: PlayerTitleTier[] = [
  { minLevel: 1, title: 'Trail Apprentice' },
  { minLevel: 2, title: 'Ridge Scout' },
  { minLevel: 3, title: 'Angle Surveyor' },
  { minLevel: 4, title: 'Polygon Mapper' },
  { minLevel: 5, title: 'Rising Explorer' },
  { minLevel: 6, title: 'Vector Pathfinder' },
  { minLevel: 7, title: 'Theorem Keeper' },
  { minLevel: 8, title: 'Summit Architect' },
  { minLevel: 10, title: 'Geometry Master' },
];

export function getTitleForLevel(level: number): string {
  let matched = PLAYER_RANK_TITLES[0].title;
  for (const tier of PLAYER_RANK_TITLES) {
    if (level >= tier.minLevel) {
      matched = tier.title;
    }
  }
  return matched;
}
