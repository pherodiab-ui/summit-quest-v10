import {
  CompanionBadgeId,
  CompanionCustomization,
  CompanionDefinition,
  CompanionEnvironmentId,
  CompanionEvolutionForm,
  CompanionGearId,
  CompanionHatId,
  CompanionId,
  CompanionScarfId,
} from '../types';

export const COMPANIONS: CompanionDefinition[] = [
  {
    id: 'compass-owl',
    name: 'Axis',
    role: 'Geometry Navigator',
    specialty: 'Highlights angle clues and vertex labels clearly',
    description:
      'A calm alpine owl equipped with brass surveying calipers. Ideal for breaking multi-step geometry diagrams into single clear steps.',
    accentHex: '#1d4ed8',
  },
  {
    id: 'vector-fox',
    name: 'Vex',
    role: 'Pathfinder Scout',
    specialty: 'Organizes proof steps and checks triangle congruence',
    description:
      'An analytical ridge fox who keeps your deductive steps ordered and flags missing measurements before you submit.',
    accentHex: '#b45309',
  },
  {
    id: 'tempo-otter',
    name: 'Cadence',
    role: 'Rhythm & Memory Guide',
    specialty: 'Supports steady pacing and auditory syllable cues',
    description:
      'A patient coastal otter who sets calm sprint timers and turns long instructions into concise step checklists.',
    accentHex: '#0f766e',
  },
  {
    id: 'prism-lynx',
    name: 'Lumen',
    role: 'Pattern & Focus Sentinel',
    specialty: 'Reduces visual clutter during high-focus challenges',
    description:
      'A keen-eyed mountain lynx built for pattern recognition across similarity ratios, quadrilaterals, and spatial grids.',
    accentHex: '#4338ca',
  },
];

export function getCompanionById(id: CompanionId): CompanionDefinition {
  return COMPANIONS.find((companion) => companion.id === id) ?? COMPANIONS[0];
}

export interface CompanionEvolutionThreshold {
  minActivitiesCompleted: number;
  minStagesCompleted: number;
  minDistinctConcepts: number;
  minConstructionsOrProofs: number;
  minBossBattlesCompleted: number;
  minRevisionsCompleted: number;
  /** True if Form unlocks when ANY educational path requirement is satisfied, or specify exact criteria. */
  mode: 'all' | 'any-milestone-group';
}

export interface CompanionEvolutionFormSpec {
  form: CompanionEvolutionForm;
  formId: string;
  tierLabel: 'Starter Companion' | 'Adventuring Companion' | 'Summit Guardian';
  title: string;
  description: string;
  milestoneId: string;
  requirementSummary: string;
  thresholds: {
    activitiesCompleted: number;
    stagesCompleted: number;
    distinctConcepts: number;
    constructionsOrProofs: number;
    bossOrRevisionCount: number;
  };
}

/**
 * Centralized Companion Evolution Configuration.
 * Purely earned through genuine educational accomplishments:
 * - Zero coin cost
 * - Zero consecutive-day or streak requirements
 * - Monotonic: once unlocked, evolution forms are never lost on breaks or switching companions.
 */
export const COMPANION_EVOLUTION_CONFIG: Record<CompanionId, CompanionEvolutionFormSpec[]> = {
  'compass-owl': [
    {
      form: 1,
      formId: 'compass-owl-form-1',
      tierLabel: 'Starter Companion',
      title: 'Basecamp Axis',
      description: 'Steady alpine owl ready to survey angles and triangles alongside you.',
      milestoneId: 'ms-companion-starter',
      requirementSummary: 'Unlocked automatically with Axis at Basecamp.',
      thresholds: { activitiesCompleted: 0, stagesCompleted: 0, distinctConcepts: 0, constructionsOrProofs: 0, bossOrRevisionCount: 0 },
    },
    {
      form: 2,
      formId: 'compass-owl-form-2',
      tierLabel: 'Adventuring Companion',
      title: 'Ridge Surveyor Axis',
      description: 'Equips twin brass wing-calipers after sustained stage and concept progress.',
      milestoneId: 'ms-companion-form-2',
      requirementSummary: 'Complete 3 activities, 1 curriculum stage, and practice 2 distinct concepts.',
      thresholds: { activitiesCompleted: 3, stagesCompleted: 1, distinctConcepts: 2, constructionsOrProofs: 0, bossOrRevisionCount: 0 },
    },
    {
      form: 3,
      formId: 'compass-owl-form-3',
      tierLabel: 'Summit Guardian',
      title: 'Summit Horizon Axis',
      description: 'Wears the gilded protractor halo earned through mastery, constructions/proofs, and boss victories.',
      milestoneId: 'ms-companion-form-3',
      requirementSummary: 'Complete 4 stages, 5 distinct concepts, 2 constructions/proofs, and 1 Boss Battle or Revision session.',
      thresholds: { activitiesCompleted: 6, stagesCompleted: 4, distinctConcepts: 5, constructionsOrProofs: 2, bossOrRevisionCount: 1 },
    },
  ],
  'vector-fox': [
    {
      form: 1,
      formId: 'vector-fox-form-1',
      tierLabel: 'Starter Companion',
      title: 'Trail Scout Vex',
      description: 'Observant ridge fox keeping given facts and measurements organized.',
      milestoneId: 'ms-companion-starter',
      requirementSummary: 'Unlocked automatically when recruiting Vex.',
      thresholds: { activitiesCompleted: 0, stagesCompleted: 0, distinctConcepts: 0, constructionsOrProofs: 0, bossOrRevisionCount: 0 },
    },
    {
      form: 2,
      formId: 'vector-fox-form-2',
      tierLabel: 'Adventuring Companion',
      title: 'Theorem Pathfinder Vex',
      description: 'Dons a map-pack and silver collar after proving consistency across stages.',
      milestoneId: 'ms-companion-form-2',
      requirementSummary: 'Complete 3 activities, 1 curriculum stage, and practice 2 distinct concepts.',
      thresholds: { activitiesCompleted: 3, stagesCompleted: 1, distinctConcepts: 2, constructionsOrProofs: 0, bossOrRevisionCount: 0 },
    },
    {
      form: 3,
      formId: 'vector-fox-form-3',
      tierLabel: 'Summit Guardian',
      title: 'Grand Proofkeeper Vex',
      description: 'Surrounded by geometric vector emblems after conquering theorems and boss challenges.',
      milestoneId: 'ms-companion-form-3',
      requirementSummary: 'Complete 4 stages, 5 distinct concepts, 2 constructions/proofs, and 1 Boss Battle or Revision session.',
      thresholds: { activitiesCompleted: 6, stagesCompleted: 4, distinctConcepts: 5, constructionsOrProofs: 2, bossOrRevisionCount: 1 },
    },
  ],
  'tempo-otter': [
    {
      form: 1,
      formId: 'tempo-otter-form-1',
      tierLabel: 'Starter Companion',
      title: 'Harbor Guide Cadence',
      description: 'Patient coastal otter supporting calm pacing and clear checklists.',
      milestoneId: 'ms-companion-starter',
      requirementSummary: 'Unlocked automatically when recruiting Cadence.',
      thresholds: { activitiesCompleted: 0, stagesCompleted: 0, distinctConcepts: 0, constructionsOrProofs: 0, bossOrRevisionCount: 0 },
    },
    {
      form: 2,
      formId: 'tempo-otter-form-2',
      tierLabel: 'Adventuring Companion',
      title: 'Rhythm Navigator Cadence',
      description: 'Carries an expedition chronometer after steady progress across concepts.',
      milestoneId: 'ms-companion-form-2',
      requirementSummary: 'Complete 3 activities, 1 curriculum stage, and practice 2 distinct concepts.',
      thresholds: { activitiesCompleted: 3, stagesCompleted: 1, distinctConcepts: 2, constructionsOrProofs: 0, bossOrRevisionCount: 0 },
    },
    {
      form: 3,
      formId: 'tempo-otter-form-3',
      tierLabel: 'Summit Guardian',
      title: 'High-Tide Guardian Cadence',
      description: 'Bears radiant wave-crest markings for long-term persistence and concept mastery.',
      milestoneId: 'ms-companion-form-3',
      requirementSummary: 'Complete 4 stages, 5 distinct concepts, 2 constructions/proofs, and 1 Boss Battle or Revision session.',
      thresholds: { activitiesCompleted: 6, stagesCompleted: 4, distinctConcepts: 5, constructionsOrProofs: 2, bossOrRevisionCount: 1 },
    },
  ],
  'prism-lynx': [
    {
      form: 1,
      formId: 'prism-lynx-form-1',
      tierLabel: 'Starter Companion',
      title: 'Focus Lynx Lumen',
      description: 'Sharp-eyed lynx trained to spot congruent angles and symmetry patterns.',
      milestoneId: 'ms-companion-starter',
      requirementSummary: 'Unlocked automatically when recruiting Lumen.',
      thresholds: { activitiesCompleted: 0, stagesCompleted: 0, distinctConcepts: 0, constructionsOrProofs: 0, bossOrRevisionCount: 0 },
    },
    {
      form: 2,
      formId: 'prism-lynx-form-2',
      tierLabel: 'Adventuring Companion',
      title: 'Prism Sentinel Lumen',
      description: 'Equips a crystal lens collar after unlocking early stages and multiple concepts.',
      milestoneId: 'ms-companion-form-2',
      requirementSummary: 'Complete 3 activities, 1 curriculum stage, and practice 2 distinct concepts.',
      thresholds: { activitiesCompleted: 3, stagesCompleted: 1, distinctConcepts: 2, constructionsOrProofs: 0, bossOrRevisionCount: 0 },
    },
    {
      form: 3,
      formId: 'prism-lynx-form-3',
      tierLabel: 'Summit Guardian',
      title: 'Apex Prism Lumen',
      description: 'Radiates geometric triangle constellations after mastering constructions, proofs, and bosses.',
      milestoneId: 'ms-companion-form-3',
      requirementSummary: 'Complete 4 stages, 5 distinct concepts, 2 constructions/proofs, and 1 Boss Battle or Revision session.',
      thresholds: { activitiesCompleted: 6, stagesCompleted: 4, distinctConcepts: 5, constructionsOrProofs: 2, bossOrRevisionCount: 1 },
    },
  ],
};

export interface CompanionCosmeticOption<T extends string> {
  id: T;
  label: string;
  swatchHex?: string;
  isStarterFree: boolean;
  shopItemId?: string;
}

export const COMPANION_HATS: CompanionCosmeticOption<CompanionHatId>[] = [
  { id: 'none', label: 'No Hat', isStarterFree: true },
  { id: 'scout-cap', label: 'Starter Scout Cap', swatchHex: '#2563eb', isStarterFree: true },
  { id: 'scholar-beret', label: 'Theorem Beret', swatchHex: '#4338ca', isStarterFree: false, shopItemId: 'comp-hat-scholar-beret' },
  { id: 'summit-circlet', label: 'Alpine Circlet', swatchHex: '#d97706', isStarterFree: false, shopItemId: 'comp-hat-summit-circlet' },
];

export const COMPANION_SCARVES: CompanionCosmeticOption<CompanionScarfId>[] = [
  { id: 'none', label: 'No Scarf', isStarterFree: true },
  { id: 'cobalt-scarf', label: 'Cobalt Trail Scarf', swatchHex: '#2563eb', isStarterFree: true },
  { id: 'amber-scarf', label: 'Amber Sun Scarf', swatchHex: '#d97706', isStarterFree: false, shopItemId: 'comp-scarf-amber' },
  { id: 'emerald-scarf', label: 'Evergreen Scarf', swatchHex: '#047857', isStarterFree: false, shopItemId: 'comp-scarf-emerald' },
];

export const COMPANION_GEAR: CompanionCosmeticOption<CompanionGearId>[] = [
  { id: 'none', label: 'No Gear', isStarterFree: true },
  { id: 'brass-compass', label: 'Brass Drafting Set', swatchHex: '#b45309', isStarterFree: false, shopItemId: 'gear-brass-compass' },
  { id: 'caliper-kit', label: 'Alpine Caliper Kit', swatchHex: '#0f766e', isStarterFree: false, shopItemId: 'comp-gear-caliper-kit' },
  { id: 'theorem-satchel', label: 'Theorem Field Satchel', swatchHex: '#4338ca', isStarterFree: false, shopItemId: 'comp-gear-theorem-satchel' },
];

export const COMPANION_BADGES: CompanionCosmeticOption<CompanionBadgeId>[] = [
  { id: 'none', label: 'No Badge', isStarterFree: true },
  { id: 'navigator-star', label: 'Navigator Star Pin', swatchHex: '#1d4ed8', isStarterFree: true },
  { id: 'proof-emblem', label: 'Proof Emblem', swatchHex: '#047857', isStarterFree: false, shopItemId: 'comp-badge-proof-emblem' },
  { id: 'guardian-seal', label: 'Guardian Seal', swatchHex: '#b45309', isStarterFree: false, shopItemId: 'comp-badge-guardian-seal' },
];

export const COMPANION_ENVIRONMENTS: CompanionCosmeticOption<CompanionEnvironmentId>[] = [
  { id: 'basecamp', label: 'Basecamp Meadow', swatchHex: '#eff6ff', isStarterFree: true },
  { id: 'lookout-ridge', label: 'Lookout Ridge', swatchHex: '#ecfdf5', isStarterFree: false, shopItemId: 'comp-env-lookout-ridge' },
  { id: 'observatory', label: 'Summit Observatory', swatchHex: '#eef2ff', isStarterFree: false, shopItemId: 'comp-env-observatory' },
];

export const DEFAULT_COMPANION_CUSTOMIZATION: CompanionCustomization = {
  hat: 'none',
  scarf: 'cobalt-scarf',
  gear: 'none',
  badge: 'navigator-star',
  environment: 'basecamp',
};

export type CompanionMessageContext =
  | 'welcome-back'
  | 'activity-completed'
  | 'wrong-answer'
  | 'suggest-revision'
  | 'concept-mastered'
  | 'evolution-unlocked'
  | 'movement-break';

/**
 * Deterministic supportive message banks.
 * Zero conversational AI, zero guilt or abandonment framing, concise and nonjudgmental.
 */
export const COMPANION_MESSAGE_BANKS: Record<CompanionMessageContext, string[]> = {
  'welcome-back': [
    'Welcome back, {name}. Ready to pick up right where you left off?',
    'Glad you are here, {name}. Take your time and tackle one step at a time.',
    'Good to see you on the trail, {name}. Your saved progress is waiting cleanly.',
  ],
  'activity-completed': [
    'Nice steady work on {topic}. Every checked step builds lasting skill.',
    'Activity complete! Your reasoning across {topic} is logged safely.',
    'Solid focus on {topic}. Feel free to rest or try the next step when ready.',
  ],
  'wrong-answer': [
    'Not quite yet—take another look at the marked clues or open a hint anytime.',
    'Good try! Hints never cost points, and checking each angle clue helps.',
    'Let us examine the diagram labels carefully together on the next try.',
  ],
  'suggest-revision': [
    'A quick review of {topic} is ready whenever you want to refresh your recall.',
    'When you feel ready, a short revision session on {topic} can help keep it fresh.',
  ],
  'concept-mastered': [
    'You showed consistent independent understanding of {topic}!',
    'Strong work mastering {topic} through your own verified steps.',
  ],
  'evolution-unlocked': [
    '{companion} evolved to {formTitle} through your verified geometry progress!',
    'New companion form unlocked: {companion} is now {formTitle}.',
  ],
  'movement-break': [
    'You have been focusing steadily. Feel free to stretch your shoulders or grab water anytime.',
    'Optional break reminder: a brief stretch helps keep focus calm and comfortable.',
  ],
};
