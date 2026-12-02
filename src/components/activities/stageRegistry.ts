import type { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import type {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  ConceptAttemptMeta,
  DifficultyTier,
  EducationalConceptId,
  LearningStageType,
  SkillMasteryRecord,
  WorldId,
} from '../../types';

export interface StageRendererMeta {
  prefix: string;
  stageNumber: number;
  plannedPhase: number;
}

export const STAGE_RENDERER_META = {
  'mm-01-angles': { prefix: 'mm-01', stageNumber: 1, plannedPhase: 5 },
  'mm-02-triangle-classification': { prefix: 'mm-02', stageNumber: 2, plannedPhase: 5 },
  'mm-03-triangle-properties': { prefix: 'mm-03', stageNumber: 3, plannedPhase: 5 },
  'mm-04-altitudes-medians': { prefix: 'mm-04', stageNumber: 4, plannedPhase: 6 },
  'mm-05-bisectors': { prefix: 'mm-05', stageNumber: 5, plannedPhase: 6 },
  'mm-06-triangle-centers': { prefix: 'mm-06', stageNumber: 6, plannedPhase: 6 },
  'mm-07-congruence': { prefix: 'mm-07', stageNumber: 7, plannedPhase: 7 },
  'mm-08-similarity': { prefix: 'mm-08', stageNumber: 8, plannedPhase: 7 },
  'mm-09-pythagorean': { prefix: 'mm-09', stageNumber: 9, plannedPhase: 7 },
  'mm-10-quadrilaterals': { prefix: 'mm-10', stageNumber: 10, plannedPhase: 7 },
  'mm-11-proofs': { prefix: 'mm-11', stageNumber: 11, plannedPhase: 8 },
  'mm-12-summit-boss': { prefix: 'mm-12', stageNumber: 12, plannedPhase: 8 },
  // World 1: Sound Island (Phase 11A)
  'si-01-syllables': { prefix: 'si-01', stageNumber: 1, plannedPhase: 11 },
  'si-02-phoneme-patterns': { prefix: 'si-02', stageNumber: 2, plannedPhase: 11 },
  'si-03-rhymes-blends': { prefix: 'si-03', stageNumber: 3, plannedPhase: 11 },
  'si-04-phoneme-manipulation': { prefix: 'si-04', stageNumber: 4, plannedPhase: 11 },
  'si-05-acoustic-summit': { prefix: 'si-05', stageNumber: 5, plannedPhase: 11 },
  // World 2: Word Forest (Phase 11B)
  'wf-01-geometry-roots': { prefix: 'wf-01', stageNumber: 1, plannedPhase: 11 },
  'wf-02-fluency-trails': { prefix: 'wf-02', stageNumber: 2, plannedPhase: 11 },
  'wf-03-spelling-patterns': { prefix: 'wf-03', stageNumber: 3, plannedPhase: 11 },
  'wf-04-homophones-context': { prefix: 'wf-04', stageNumber: 4, plannedPhase: 11 },
  'wf-05-lexicon-guardian': { prefix: 'wf-05', stageNumber: 5, plannedPhase: 11 },
  // World 3: Memory Valley (Phase 11C)
  'mv-01-spatial-grid': { prefix: 'mv-01', stageNumber: 1, plannedPhase: 11 },
  'mv-02-rule-sequence': { prefix: 'mv-02', stageNumber: 2, plannedPhase: 11 },
  'mv-03-pattern-matching': { prefix: 'mv-03', stageNumber: 3, plannedPhase: 11 },
  'mv-04-chunking-recall': { prefix: 'mv-04', stageNumber: 4, plannedPhase: 11 },
  'mv-05-memory-citadel': { prefix: 'mv-05', stageNumber: 5, plannedPhase: 11 },
  // World 4: Story Kingdom (Phase 11D)
  'sk-01-word-problem-map': { prefix: 'sk-01', stageNumber: 1, plannedPhase: 11 },
  'sk-02-main-idea-details': { prefix: 'sk-02', stageNumber: 2, plannedPhase: 11 },
  'sk-03-inference-character': { prefix: 'sk-03', stageNumber: 3, plannedPhase: 11 },
  'sk-04-cause-fact-summary': { prefix: 'sk-04', stageNumber: 4, plannedPhase: 11 },
  'sk-05-chronicle-crown': { prefix: 'sk-05', stageNumber: 5, plannedPhase: 11 },
  // World 5: Focus City (Phase 11E)
  'fc-01-impulse-gate': { prefix: 'fc-01', stageNumber: 1, plannedPhase: 11 },
  'fc-02-task-planning': { prefix: 'fc-02', stageNumber: 2, plannedPhase: 11 },
  'fc-03-instruction-filtering': { prefix: 'fc-03', stageNumber: 3, plannedPhase: 11 },
  'fc-04-goal-organization': { prefix: 'fc-04', stageNumber: 4, plannedPhase: 11 },
  'fc-05-observatory-capstone': { prefix: 'fc-05', stageNumber: 5, plannedPhase: 11 },
} as const satisfies Record<string, StageRendererMeta>;

export type RegisteredStageLevelId = keyof typeof STAGE_RENDERER_META;

export const REGISTERED_STAGE_LEVEL_IDS: RegisteredStageLevelId[] = Object.keys(
  STAGE_RENDERER_META
) as RegisteredStageLevelId[];

export function isStageRendererRegistered(levelId: string): levelId is RegisteredStageLevelId {
  return Object.prototype.hasOwnProperty.call(STAGE_RENDERER_META, levelId);
}

export interface StageRouterProps {
  profileId: string;
  studentNickname?: string;
  skillMastery?: SkillMasteryRecord[];
  worldId: WorldId;
  levelId: RegisteredStageLevelId;
  stageType: LearningStageType;
  isLevelCompleted: boolean;
  activitySessions: Record<string, ActivitySessionRecord>;
  ttsEnabled: boolean;
  ttsRate: number;
  reducedMotion: boolean;
  calmFocusMode?: boolean;
  isFullAdventure?: boolean;
  onSaveSession: (session: ActivitySessionRecord) => Promise<void>;
  onRecordConceptAttempt: (
    conceptId: EducationalConceptId,
    worldId: WorldId,
    levelId: string,
    difficulty: DifficultyTier,
    isCorrect: boolean,
    meta?: ConceptAttemptMeta
  ) => Promise<void>;
  onCompleteActivity: (
    event: ActivityCompletionEvent,
    options?: CompletionExecutionOptions
  ) => Promise<ActivityCompletionOutcome>;
  onSelectStageType: (stageType: LearningStageType) => void;
  onReturnToWorldMap: () => void;
}
