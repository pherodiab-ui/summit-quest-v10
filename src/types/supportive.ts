import type { DifficultyTier, GeometryConceptId, HintLadder } from './activity';
import type { WorldId } from './world';

export type EducationalDomain =
  | 'geometry'
  | 'phonics'
  | 'literacy'
  | 'memory'
  | 'comprehension'
  | 'executive-function';

export type SoundIslandConceptId =
  | 'syllable-segmentation'
  | 'stress-syllable-patterns'
  | 'vowel-team-patterns'
  | 'consonant-blends-digraphs'
  | 'rhyme-discrimination'
  | 'sound-letter-correspondence'
  | 'phoneme-blending'
  | 'phoneme-segmentation'
  | 'initial-final-phonemes'
  | 'acoustic-summit-synthesis';

export type WordForestConceptId =
  | 'greek-latin-roots'
  | 'affixes-prefixes-suffixes'
  | 'compound-word-structure'
  | 'context-vocabulary'
  | 'english-spelling-patterns'
  | 'orthographic-repair'
  | 'homophones-usage'
  | 'synonyms-antonyms-nuance'
  | 'lexicon-synthesis';

export type MemoryValleyConceptId =
  | 'spatial-position-recall'
  | 'visual-pair-matching'
  | 'sequence-order-recall'
  | 'verbal-list-recall'
  | 'pattern-reproduction'
  | 'change-detection-recall'
  | 'semantic-chunking-strategy'
  | 'narrative-order-memory'
  | 'memory-citadel-synthesis';

export type StoryKingdomConceptId =
  | 'literal-detail-location'
  | 'passage-evidence-mapping'
  | 'main-idea-identification'
  | 'chronological-sequencing'
  | 'textual-inference'
  | 'character-motivation'
  | 'cause-effect-relations'
  | 'fact-vs-opinion'
  | 'concise-summarization'
  | 'chronicle-crown-synthesis';

export type FocusCityConceptId =
  | 'rule-switching-flexibility'
  | 'relevant-info-filtering'
  | 'task-sequencing-steps'
  | 'priority-dependency-ordering'
  | 'multistep-instruction-following'
  | 'information-categorization'
  | 'goal-decomposition'
  | 'self-checking-review'
  | 'observatory-capstone-synthesis';

export type SupportiveConceptId =
  | SoundIslandConceptId
  | WordForestConceptId
  | MemoryValleyConceptId
  | StoryKingdomConceptId
  | FocusCityConceptId;

export type EducationalConceptId = GeometryConceptId | SupportiveConceptId;

export type SoundIslandMiniGameId =
  | 'sound-match'
  | 'rhyme-harbor'
  | 'syllable-sailor'
  | 'blend-builder'
  | 'sound-splitter'
  | 'first-last-sound'
  | 'sound-pattern-explorer'
  | 'sound-detective';

export type WordForestMiniGameId =
  | 'word-builder'
  | 'spelling-trail'
  | 'vocabulary-explorer'
  | 'prefix-suffix-workshop'
  | 'synonym-antonym-quest'
  | 'homophone-detective'
  | 'context-clues'
  | 'word-repair';

export type MemoryValleyMiniGameId =
  | 'memory-match'
  | 'sequence-bridge'
  | 'pattern-keeper'
  | 'spatial-explorer'
  | 'story-sequence-memory'
  | 'word-basket'
  | 'chunking-workshop'
  | 'memory-detective';

export type StoryKingdomMiniGameId =
  | 'main-idea-quest'
  | 'detail-detective'
  | 'story-sequencer'
  | 'inference-explorer'
  | 'cause-effect-castle'
  | 'character-detective'
  | 'fact-or-opinion'
  | 'summary-builder';

export type FocusCityMiniGameId =
  | 'task-planner'
  | 'priority-puzzle'
  | 'instruction-navigator'
  | 'organization-workshop'
  | 'rule-switch'
  | 'relevant-info-detective'
  | 'goal-builder'
  | 'checkpoint-challenge';

export type SupportiveMiniGameId =
  | SoundIslandMiniGameId
  | WordForestMiniGameId
  | MemoryValleyMiniGameId
  | StoryKingdomMiniGameId
  | FocusCityMiniGameId;

export type SupportiveAnswerFormat =
  | 'multiple-choice'
  | 'multi-select'
  | 'matching'
  | 'ordering'
  | 'typed-input'
  | 'word-construction'
  | 'spatial-grid'
  | 'memory-recall'
  | 'text-evidence'
  | 'task-dag-plan';

export interface SupportiveChoiceOption {
  value: string;
  label: string;
  hintNote?: string;
}

export interface SupportiveStimulusItem {
  id: string;
  label: string;
  sublabel?: string;
  category?: string;
  row?: number;
  col?: number;
}

export interface SupportiveDependencyNode {
  id: string;
  label: string;
  dependsOn: string[];
  deadlineNote?: string;
  isEssential?: boolean;
}

export interface SupportiveQuestion {
  id: string;
  worldId: Exclude<WorldId, 'math-mountain'>;
  levelId: string;
  domain: Exclude<EducationalDomain, 'geometry'>;
  conceptIds: SupportiveConceptId[];
  primaryConceptId: SupportiveConceptId;
  difficulty: DifficultyTier;
  miniGameId: SupportiveMiniGameId | 'world-challenge' | 'world-boss' | 'discover-check';
  educationalObjective: string;
  prompt: string;
  speakableText?: string;
  answerFormat: SupportiveAnswerFormat;
  validationMethod:
    | 'exact-value'
    | 'accepted-set'
    | 'exact-sequence'
    | 'dag-topological'
    | 'pair-matching'
    | 'coordinate-set'
    | 'multi-select-set';
  validAnswers: string[];
  choices?: SupportiveChoiceOption[];
  distractors?: string[];
  tileBank?: string[];
  orderedItems?: { id: string; text: string }[];
  matchingPairs?: { id: string; left: string; right: string }[];
  dependencyNodes?: SupportiveDependencyNode[];
  gridSpec?: {
    rows: number;
    cols: number;
    targetCells: { row: number; col: number; label: string }[];
  };
  stimulusItems?: SupportiveStimulusItem[];
  passageRef?: {
    passageId: string;
    title: string;
    paragraphs: string[];
    evidenceHighlight?: string;
    vocabularyNotes?: { term: string; definition: string }[];
  };
  contextSentence?: string;
  activeRuleLabel?: string;
  pronunciationMetadata?: {
    phonemes: string[];
    syllables: string[];
    rhymeGroup: string;
    dialectNote?: string;
  };
  hints: HintLadder;
  workedSolution: string;
  feedbackCorrect: string;
  feedbackRetry: string;
  stimulusRef: string;
  seed: number;
  allowVisualFallback?: boolean;
}

export interface SupportiveDiscoverCard {
  id: string;
  worldId: Exclude<WorldId, 'math-mountain'>;
  levelId: string;
  order: number;
  conceptId: SupportiveConceptId;
  title: string;
  explanation: string;
  keyTakeaways: string[];
  workedExample: string;
  pronunciationNote?: string;
  dialectNote?: string;
  readAloudText: string;
  checkQuestion: SupportiveQuestion;
}
