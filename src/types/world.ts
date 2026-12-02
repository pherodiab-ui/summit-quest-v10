export type WorldId =
  | 'math-mountain'
  | 'sound-island'
  | 'word-forest'
  | 'memory-valley'
  | 'story-kingdom'
  | 'focus-city';

export type WorldCategory = 'Mathematics' | 'Language & Literacy' | 'Cognitive & Focus';

export type LearningStageType =
  | 'discover'
  | 'explore'
  | 'practice'
  | 'challenge'
  | 'boss-battle';

export interface LevelActivitySlot {
  id: string;
  stageType: LearningStageType;
  label: string;
  description: string;
  isImplemented: boolean;
  plannedPhase: number;
  rewardKey:
    | 'lesson-completion'
    | 'geometric-construction'
    | 'geometry-problem'
    | 'mathematical-proof'
    | 'supportive-lab'
    | 'supportive-exercise'
    | 'boss-battle';
  estimatedMinutes: number;
}

export interface LevelNodeDefinition {
  id: string;
  worldId: WorldId;
  order: number;
  title: string;
  subtitle: string;
  isBossBattle: boolean;
  estimatedMinutes: number;
  xpReward: number;
  coinReward: number;
  prerequisiteIds: string[];
  learningObjectives: string[];
}

export interface WorldDefinition {
  id: WorldId;
  name: string;
  category: WorldCategory;
  focusDomain: string;
  summary: string;
  gradeTarget: string;
  artworkPath: string;
  accentColor: string;
  surfaceTintClass: string;
  isPrimaryWorld: boolean;
  plannedModuleCount: number;
  nodes: LevelNodeDefinition[];
}

export interface WorldNodeProgress {
  compositeId?: string;
  profileId?: string;
  nodeId: string;
  worldId: WorldId;
  status: 'locked' | 'available' | 'in_progress' | 'completed';
  masteryScore: number; // 0 to 100 deterministic score
  starsEarned?: number; // 0 to 3 stars per level
  attempts: number;
  lastPracticedAt: string | null;
}
