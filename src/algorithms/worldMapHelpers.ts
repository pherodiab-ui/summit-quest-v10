import { WORLDS } from '../constants/worlds';
import { getNextRecommendedNode, isNodeUnlocked } from './curriculum';
import { LevelNodeDefinition, WorldDefinition, WorldId, WorldNodeProgress } from '../types';

export type StageTrailState = 'completed' | 'recommended' | 'available' | 'locked';

export interface StageTrailNodeMeta {
  state: StageTrailState;
  stateLabel: string;
  symbol: string;
  isBoss: boolean;
  isCapstone: boolean;
  specialRoleLabel: string | null;
}

export interface WorldEnvironmentTheme {
  worldId: WorldId;
  trailTitle: string;
  trailSubtitle: string;
  biomeLabel: string;
  cssVarColor: string;
}

export const WORLD_ENVIRONMENT_THEMES: Record<WorldId, WorldEnvironmentTheme> = {
  'math-mountain': {
    worldId: 'math-mountain',
    trailTitle: 'Math Mountain Climbing Trail',
    trailSubtitle: '12 Grade 8 geometry checkpoints from Basecamp Angles to the Summit Warden',
    biomeLabel: 'Alpine Ridge',
    cssVarColor: 'var(--world-math)',
  },
  'sound-island': {
    worldId: 'sound-island',
    trailTitle: 'Sound Island Archipelago Route',
    trailSubtitle: '5 acoustic cove & lighthouse checkpoints from Syllable Harbor to Acoustic Summit',
    biomeLabel: 'Coastal Cove',
    cssVarColor: 'var(--world-sound)',
  },
  'word-forest': {
    worldId: 'word-forest',
    trailTitle: 'Word Forest Canopy Trail',
    trailSubtitle: '5 woodland lexicon stations from Geometry Roots to Lexicon Guardian',
    biomeLabel: 'Emerald Canopy',
    cssVarColor: 'var(--world-word)',
  },
  'memory-valley': {
    worldId: 'memory-valley',
    trailTitle: 'Memory Valley Crystal Path',
    trailSubtitle: '5 sunlit valley bridges from Spatial Grid to the Memory Citadel',
    biomeLabel: 'Crystal Valley',
    cssVarColor: 'var(--world-memory)',
  },
  'story-kingdom': {
    worldId: 'story-kingdom',
    trailTitle: 'Story Kingdom Chronicle Trail',
    trailSubtitle: '5 royal archive checkpoints from Word-Problem Map to Chronicle Crown',
    biomeLabel: 'Royal Archives',
    cssVarColor: 'var(--world-story)',
  },
  'focus-city': {
    worldId: 'focus-city',
    trailTitle: 'Focus City Skyline Grid',
    trailSubtitle: '5 metro observatory towers from Rule Switch to Observatory Capstone',
    biomeLabel: 'Skyline Grid',
    cssVarColor: 'var(--world-focus)',
  },
};

export function isCapstoneStage(node: LevelNodeDefinition, totalStagesInWorld: number): boolean {
  if (node.isBossBattle) return false;
  return node.order === totalStagesInWorld && totalStagesInWorld > 1;
}

export function getStageTrailNodeMeta(
  worldId: WorldId,
  node: LevelNodeDefinition,
  allWorldNodes: LevelNodeDefinition[],
  nodeProgress: Record<string, WorldNodeProgress>
): StageTrailNodeMeta {
  const progress = nodeProgress[node.id];
  const isCompleted = progress?.status === 'completed';
  const unlocked = isNodeUnlocked(node, nodeProgress);
  const recommended = getNextRecommendedNode(worldId, nodeProgress);
  const isRecommended = Boolean(recommended && recommended.id === node.id && unlocked && !isCompleted);

  const isBoss = Boolean(node.isBossBattle);
  const isCapstone = isCapstoneStage(node, allWorldNodes.length);
  const specialRoleLabel = isBoss ? 'Boss Encounter' : isCapstone ? 'Capstone' : null;

  if (isCompleted) {
    return {
      state: 'completed',
      stateLabel: 'Completed',
      symbol: '✓',
      isBoss,
      isCapstone,
      specialRoleLabel,
    };
  }
  if (isRecommended) {
    return {
      state: 'recommended',
      stateLabel: 'Next Recommended',
      symbol: '▶',
      isBoss,
      isCapstone,
      specialRoleLabel,
    };
  }
  if (unlocked) {
    return {
      state: 'available',
      stateLabel: 'Available',
      symbol: '○',
      isBoss,
      isCapstone,
      specialRoleLabel,
    };
  }
  return {
    state: 'locked',
    stateLabel: 'Locked',
    symbol: '✕',
    isBoss,
    isCapstone,
    specialRoleLabel,
  };
}

export interface UniverseMapNodeCoordinate {
  worldId: WorldId;
  x: number;
  y: number;
  shortTag: string;
}

export const UNIVERSE_DESKTOP_VIEWBOX = { width: 960, height: 500 } as const;

export const UNIVERSE_DESKTOP_COORDINATES: Record<WorldId, UniverseMapNodeCoordinate> = {
  'math-mountain': {
    worldId: 'math-mountain',
    x: 480,
    y: 122,
    shortTag: 'Primary World',
  },
  'word-forest': {
    worldId: 'word-forest',
    x: 185,
    y: 155,
    shortTag: 'Literacy',
  },
  'sound-island': {
    worldId: 'sound-island',
    x: 185,
    y: 365,
    shortTag: 'Auditory',
  },
  'memory-valley': {
    worldId: 'memory-valley',
    x: 480,
    y: 345,
    shortTag: 'Memory',
  },
  'story-kingdom': {
    worldId: 'story-kingdom',
    x: 775,
    y: 155,
    shortTag: 'Comprehension',
  },
  'focus-city': {
    worldId: 'focus-city',
    x: 775,
    y: 365,
    shortTag: 'Executive Focus',
  },
};

export const UNIVERSE_MOBILE_VIEWBOX = { width: 420, height: 580 } as const;

export const UNIVERSE_MOBILE_COORDINATES: Record<WorldId, UniverseMapNodeCoordinate> = {
  'math-mountain': {
    worldId: 'math-mountain',
    x: 112,
    y: 94,
    shortTag: 'Primary World',
  },
  'word-forest': {
    worldId: 'word-forest',
    x: 308,
    y: 110,
    shortTag: 'Literacy',
  },
  'sound-island': {
    worldId: 'sound-island',
    x: 112,
    y: 274,
    shortTag: 'Auditory',
  },
  'memory-valley': {
    worldId: 'memory-valley',
    x: 308,
    y: 290,
    shortTag: 'Memory',
  },
  'story-kingdom': {
    worldId: 'story-kingdom',
    x: 112,
    y: 454,
    shortTag: 'Comprehension',
  },
  'focus-city': {
    worldId: 'focus-city',
    x: 308,
    y: 470,
    shortTag: 'Executive Focus',
  },
};

export interface TrailPoint {
  x: number;
  y: number;
}

export const WORLD_DESKTOP_TRAIL_LAYOUTS: Record<WorldId, { viewBox: { width: number; height: number }; points: TrailPoint[] }> = {
  'math-mountain': {
    viewBox: { width: 900, height: 560 },
    points: [
      { x: 105, y: 495 },
      { x: 265, y: 472 },
      { x: 445, y: 448 },
      { x: 645, y: 422 },
      { x: 755, y: 345 },
      { x: 590, y: 312 },
      { x: 385, y: 292 },
      { x: 185, y: 265 },
      { x: 245, y: 185 },
      { x: 460, y: 158 },
      { x: 650, y: 130 },
      { x: 455, y: 64 },
    ],
  },
  'sound-island': {
    viewBox: { width: 900, height: 420 },
    points: [
      { x: 120, y: 315 },
      { x: 280, y: 215 },
      { x: 455, y: 290 },
      { x: 625, y: 185 },
      { x: 780, y: 115 },
    ],
  },
  'word-forest': {
    viewBox: { width: 900, height: 420 },
    points: [
      { x: 115, y: 310 },
      { x: 285, y: 255 },
      { x: 455, y: 175 },
      { x: 635, y: 230 },
      { x: 785, y: 115 },
    ],
  },
  'memory-valley': {
    viewBox: { width: 900, height: 420 },
    points: [
      { x: 115, y: 270 },
      { x: 280, y: 185 },
      { x: 450, y: 245 },
      { x: 625, y: 165 },
      { x: 785, y: 118 },
    ],
  },
  'story-kingdom': {
    viewBox: { width: 900, height: 420 },
    points: [
      { x: 115, y: 315 },
      { x: 280, y: 250 },
      { x: 455, y: 205 },
      { x: 630, y: 155 },
      { x: 785, y: 105 },
    ],
  },
  'focus-city': {
    viewBox: { width: 900, height: 420 },
    points: [
      { x: 120, y: 300 },
      { x: 285, y: 240 },
      { x: 455, y: 240 },
      { x: 625, y: 175 },
      { x: 780, y: 110 },
    ],
  },
};

export const WORLD_MOBILE_TRAIL_LAYOUTS: Record<WorldId, { viewBox: { width: number; height: number }; points: TrailPoint[] }> = {
  'math-mountain': {
    viewBox: { width: 420, height: 1080 },
    points: [
      { x: 114, y: 990 }, // 01
      { x: 306, y: 920 }, // 02
      { x: 114, y: 840 }, // 03
      { x: 306, y: 760 }, // 04
      { x: 114, y: 680 }, // 05
      { x: 306, y: 600 }, // 06
      { x: 114, y: 520 }, // 07
      { x: 306, y: 440 }, // 08
      { x: 114, y: 360 }, // 09
      { x: 306, y: 280 }, // 10
      { x: 114, y: 195 }, // 11
      { x: 210, y: 82 },  // 12 Summit Boss
    ],
  },
  'sound-island': {
    viewBox: { width: 420, height: 590 },
    points: [
      { x: 115, y: 495 },
      { x: 305, y: 400 },
      { x: 115, y: 300 },
      { x: 305, y: 200 },
      { x: 210, y: 92 },
    ],
  },
  'word-forest': {
    viewBox: { width: 420, height: 590 },
    points: [
      { x: 115, y: 495 },
      { x: 305, y: 400 },
      { x: 115, y: 300 },
      { x: 305, y: 200 },
      { x: 210, y: 92 },
    ],
  },
  'memory-valley': {
    viewBox: { width: 420, height: 590 },
    points: [
      { x: 115, y: 495 },
      { x: 305, y: 400 },
      { x: 115, y: 300 },
      { x: 305, y: 200 },
      { x: 210, y: 92 },
    ],
  },
  'story-kingdom': {
    viewBox: { width: 420, height: 590 },
    points: [
      { x: 115, y: 495 },
      { x: 305, y: 400 },
      { x: 115, y: 300 },
      { x: 305, y: 200 },
      { x: 210, y: 92 },
    ],
  },
  'focus-city': {
    viewBox: { width: 420, height: 590 },
    points: [
      { x: 115, y: 495 },
      { x: 305, y: 400 },
      { x: 115, y: 300 },
      { x: 305, y: 200 },
      { x: 210, y: 92 },
    ],
  },
};

export type WorldProgressVisualState = 'unstarted' | 'in-progress' | 'completed';

export interface WorldProgressRingMetrics {
  worldId: WorldId;
  worldName: string;
  accentColor: string;
  completedStages: number;
  totalStages: number;
  completionPercent: number;
  starsEarned: number;
  maxStars: number;
  visualState: WorldProgressVisualState;
  statusLabel: string;
  statusSymbol: string;
}

export interface OverallLearningJourneySummary {
  completedStages: number;
  totalStages: number;
  weightedPercent: number;
  weightedPercentLabel: string;
  starsEarned: number;
  maxStars: number;
  completedWorldsCount: number;
  totalWorldsCount: number;
  worlds: WorldProgressRingMetrics[];
}

export interface CircularRingDashGeometry {
  clampedPercent: number;
  circumference: number;
  strokeDasharray: number;
  strokeDashoffset: number;
}

export function computeWorldProgressMetrics(
  world: WorldDefinition,
  nodeProgress: Record<string, WorldNodeProgress> | null | undefined
): WorldProgressRingMetrics {
  const safeProgress = nodeProgress ?? {};
  const totalStages = world.nodes.length;
  let completedStages = 0;
  let starsEarned = 0;

  for (const node of world.nodes) {
    const entry = safeProgress[node.id];
    if (entry?.status === 'completed') {
      completedStages += 1;
    }
    if (typeof entry?.starsEarned === 'number' && Number.isFinite(entry.starsEarned)) {
      starsEarned += Math.max(0, Math.min(3, entry.starsEarned));
    }
  }

  const rawPercent = totalStages > 0 ? (completedStages / totalStages) * 100 : 0;
  const completionPercent = Math.max(0, Math.min(100, Math.round(rawPercent)));
  const maxStars = totalStages * 3;

  const visualState: WorldProgressVisualState =
    completedStages === 0
      ? 'unstarted'
      : totalStages > 0 && completedStages >= totalStages
      ? 'completed'
      : 'in-progress';

  const statusLabel =
    visualState === 'completed'
      ? 'Completed'
      : visualState === 'in-progress'
      ? 'In Progress'
      : 'Unstarted';

  const statusSymbol =
    visualState === 'completed' ? '✓' : visualState === 'in-progress' ? '◐' : '○';

  return {
    worldId: world.id,
    worldName: world.name,
    accentColor: world.accentColor,
    completedStages,
    totalStages,
    completionPercent,
    starsEarned,
    maxStars,
    visualState,
    statusLabel,
    statusSymbol,
  };
}

export function computeLearningJourneySummary(
  nodeProgress: Record<string, WorldNodeProgress> | null | undefined
): OverallLearningJourneySummary {
  const worlds = WORLDS.map((world) => computeWorldProgressMetrics(world, nodeProgress));

  let completedStages = 0;
  let totalStages = 0;
  let starsEarned = 0;
  let maxStars = 0;
  let completedWorldsCount = 0;

  for (const w of worlds) {
    completedStages += w.completedStages;
    totalStages += w.totalStages;
    starsEarned += w.starsEarned;
    maxStars += w.maxStars;
    if (w.visualState === 'completed') {
      completedWorldsCount += 1;
    }
  }

  const rawWeighted = totalStages > 0 ? (completedStages / totalStages) * 100 : 0;
  const clampedWeighted = Math.max(0, Math.min(100, rawWeighted));
  const weightedPercent = Math.round(clampedWeighted * 10) / 10;
  const weightedPercentLabel = Number.isInteger(weightedPercent)
    ? `${weightedPercent}%`
    : `${weightedPercent.toFixed(1)}%`;

  return {
    completedStages,
    totalStages,
    weightedPercent,
    weightedPercentLabel,
    starsEarned,
    maxStars,
    completedWorldsCount,
    totalWorldsCount: worlds.length,
    worlds,
  };
}

export function computeCircularRingDashGeometry(
  completionPercent: number,
  radius: number
): CircularRingDashGeometry {
  const safePercent = Number.isFinite(completionPercent) ? completionPercent : 0;
  const clampedPercent = Math.max(0, Math.min(100, safePercent));
  const safeRadius = Math.max(1, radius);
  const circumference = Number((2 * Math.PI * safeRadius).toFixed(3));
  const strokeDashoffset = Number(
    (circumference * (1 - clampedPercent / 100)).toFixed(3)
  );

  return {
    clampedPercent,
    circumference,
    strokeDasharray: circumference,
    strokeDashoffset,
  };
}

export function buildWorldTrailPath(worldId: WorldId, points: TrailPoint[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  // Focus City uses clean rounded-corner urban transit corridors
  if (worldId === 'focus-city') {
    const segments: string[] = [`M ${points[0].x} ${points[0].y}`];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const midX = (a.x + b.x) / 2;
      segments.push(`Q ${midX} ${a.y} ${midX} ${(a.y + b.y) / 2}`);
      segments.push(`T ${b.x} ${b.y}`);
    }
    return segments.join(' ');
  }

  // Smooth Catmull-Rom cubic Bezier curves for natural island, forest, valley, mountain, and kingdom paths
  const tension = worldId === 'math-mountain' ? 0.45 : 0.65;
  const parts: string[] = [`M ${points[0].x} ${points[0].y}`];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? points[i + 1];

    const cp1x = p1.x + ((p2.x - p0.x) / 6) * tension;
    const cp1y = p1.y + ((p2.y - p0.y) / 6) * tension;
    const cp2x = p2.x - ((p3.x - p1.x) / 6) * tension;
    const cp2y = p2.y - ((p3.y - p1.y) / 6) * tension;

    parts.push(
      `C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x} ${p2.y}`
    );
  }
  return parts.join(' ');
}


