import type { DifficultyTier } from './activity';
import type { ActivityType } from './completion';
import type { EducationalConceptId, EducationalDomain } from './supportive';
import type { LearningStageType, WorldId } from './world';

export type MasteryClassificationBand =
  | 'unassessed'
  | 'needs-practice'
  | 'developing'
  | 'proficient'
  | 'mastered';

export type EvidenceQualityTier = 'strong' | 'moderate' | 'limited' | 'none';

export type AdaptivePracticeMode = 'adaptive' | 'manual';

export type AssistanceType = 'none' | 'tts' | 'visual-fallback' | 'hints' | 'worked-solution';

export type MisconceptionId =
  | 'acute-obtuse-swap'
  | 'complementary-supplementary-swap'
  | 'vertical-adjacent-swap'
  | 'parallel-transversal-mixup'
  | 'equilateral-not-isosceles'
  | 'angle-sum-180-error'
  | 'exterior-adjacent-confusion'
  | 'triangle-inequality-equality'
  | 'median-altitude-swap'
  | 'bisector-swap'
  | 'incenter-circumcenter-swap'
  | 'correspondence-order-error'
  | 'sas-non-included-angle'
  | 'congruence-similarity-confusion'
  | 'ssa-aaa-invalid-evidence'
  | 'scale-factor-inversion'
  | 'area-linear-scaling-error'
  | 'hypotenuse-leg-confusion'
  | 'pythagorean-non-right-application'
  | 'inclined-side-height-confusion'
  | 'quadrilateral-hierarchy-exclusion'
  | 'rectangle-diagonals-alone'
  | 'visual-diagram-assumption'
  | 'unsupported-theorem-premise'
  | 'circular-proof-dependency'
  | 'letter-vs-phoneme-count-confusion'
  | 'spelling-over-sound-rhyme'
  | 'homophone-context-swap'
  | 'affix-root-meaning-mixup'
  | 'sequence-order-reversal'
  | 'unsupported-passage-inference'
  | 'fact-opinion-blur'
  | 'dependency-order-violation'
  | 'irrelevant-detail-selection';

export interface MisconceptionDefinition {
  id: MisconceptionId;
  label: string;
  studentSummary: string;
  supportiveGuidance: string;
  conceptIds: EducationalConceptId[];
  levelId: string;
  recommendedIntervention: 'lesson' | 'explore' | 'guided-practice' | 'worked-example' | 'revision';
}

export interface MisconceptionRecord {
  misconceptionId: MisconceptionId;
  conceptId: EducationalConceptId;
  count: number;
  firstDetectedAt: string;
  lastDetectedAt: string;
  resolvedAt?: string | null;
  evidenceQuestionIds: string[];
}

export interface ConceptRegistryEntry {
  conceptId: EducationalConceptId;
  domain?: EducationalDomain;
  displayName: string;
  shortDescription: string;
  worldId: WorldId;
  levelId: string;
  stageNumber: number;
  prerequisiteConceptIds: EducationalConceptId[];
  availableActivities: {
    stageType: LearningStageType;
    label: string;
  }[];
  supportedDifficulties: DifficultyTier[];
  generatorSupport: boolean;
  isCoreAssessed: boolean;
}

export interface PerformanceEvidenceEvent {
  compositeId: string;
  eventId: string;
  profileId: string;
  worldId: WorldId;
  levelId: string;
  activityId: string;
  questionId: string;
  conceptIds: EducationalConceptId[];
  domain?: EducationalDomain;
  difficulty: DifficultyTier;
  activityType: ActivityType;
  firstAttemptCorrect: boolean;
  finalCorrect: boolean;
  attempts: number;
  hintsUsed: number;
  viewedWorkedSolution: boolean;
  isIndependentlyDemonstrated: boolean;
  isPausedOrAbandoned: boolean;
  evidenceTier: EvidenceQualityTier;
  detectedMisconceptionIds: MisconceptionId[];
  assistanceType?: AssistanceType;
  readingSupportUsed?: boolean;
  isVisualFallbackForAudio?: boolean;
  presentationMode?: 'single-pass' | 'repeated';
  seed?: number;
  recordedAt: string;
}

export interface ConceptAttemptMeta {
  eventId?: string;
  activityId?: string;
  questionId?: string;
  activityType?: ActivityType;
  domain?: EducationalDomain;
  hintsUsed?: number;
  attempts?: number;
  firstAttemptCorrect?: boolean;
  viewedWorkedSolution?: boolean;
  isPausedOrAbandoned?: boolean;
  isEquivalentFollowUp?: boolean;
  submittedValue?: string;
  detectedMisconceptionIds?: MisconceptionId[];
  assistanceType?: AssistanceType;
  readingSupportUsed?: boolean;
  isVisualFallbackForAudio?: boolean;
  presentationMode?: 'single-pass' | 'repeated';
  seed?: number;
  timestampIso?: string;
  revisionIntervalDays?: number;
}

export type RevisionSessionSize = 'quick' | 'standard' | 'extended';
export type RevisionSessionMode =
  | 'recommended'
  | 'concept'
  | 'mixed'
  | 'misconception'
  | 'challenging';

export interface AdaptivePreferences {
  autoDifficultyEnabled: boolean;
  practiceMode: AdaptivePracticeMode;
  preferredDifficulty: DifficultyTier;
  preferredRevisionSize: RevisionSessionSize;
  showRevisionRecommendations: boolean;
  companionSuggestionsEnabled: boolean;
}

export type RecommendationKind =
  | 'resume-unfinished'
  | 'prerequisite-support'
  | 'due-revision'
  | 'misconception-practice'
  | 'continue-progression'
  | 'stretch-challenge';

export interface LearningRecommendation {
  id: string;
  kind: RecommendationKind;
  conceptId?: EducationalConceptId;
  worldId: WorldId;
  levelId: string;
  stageType: LearningStageType | 'revision-camp';
  revisionMode?: RevisionSessionMode;
  title: string;
  reason: string;
  details: string;
  suggestedDifficulty: DifficultyTier;
  estimatedMinutes: number;
  available: boolean;
  priorityScore: number;
}

export interface RevisionItemRef {
  itemIndex: number;
  worldId?: WorldId;
  stageNumber: number;
  levelId: string;
  conceptId: EducationalConceptId;
  difficulty: DifficultyTier;
  questionId: string;
  seed: number;
  promptSummary: string;
  isEquivalentFollowUp?: boolean;
}

export interface RevisionSessionState {
  sessionId: string;
  profileId: string;
  mode: RevisionSessionMode;
  size: RevisionSessionSize;
  worldFilter?: WorldId | 'all';
  targetConceptId?: EducationalConceptId;
  seed: number;
  items: RevisionItemRef[];
  currentIndex: number;
  submittedAnswers: Record<string, string>;
  resultsByItem: Record<string, boolean>;
  hintsByItem: Record<string, number>;
  workedSolutionViewedByItem: Record<string, boolean>;
  attemptsByItem: Record<string, number>;
  completedEventIds: string[];
  startedAt: string;
  updatedAt: string;
  status: 'in_progress' | 'paused' | 'completed';
}
