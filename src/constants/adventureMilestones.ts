export type AdventureMilestoneRule =
  | { type: 'activities-completed'; target: number }
  | { type: 'stages-completed'; target: number }
  | { type: 'constructions-completed'; target: number }
  | { type: 'proofs-completed'; target: number }
  | { type: 'boss-battles-completed'; target: number }
  | { type: 'distinct-concepts-practiced'; target: number }
  | { type: 'revision-sessions-completed'; target: number }
  | { type: 'stars-earned'; target: number }
  | { type: 'world-completed'; worldId: string };

export type MilestoneIconKey =
  | 'trail-boot'
  | 'summit-flag'
  | 'compass-draft'
  | 'proof-scroll'
  | 'guardian-shield'
  | 'concept-prism'
  | 'revision-lantern'
  | 'star-constellation'
  | 'mountain-crown';

export interface AdventureMilestoneDefinition {
  id: string;
  name: string;
  description: string;
  requirementLabel: string;
  accomplishmentTag: string;
  iconKey: MilestoneIconKey;
  targetCount: number;
  optionalCosmeticItemId?: string;
  optionalCosmeticName?: string;
  rule: AdventureMilestoneRule;
}

/**
 * Centralized Adventure Milestone Registry.
 * Evaluated deterministically from genuine historical and ongoing educational accomplishments.
 * Milestones never grant prerequisite bypasses and never require coins or daily streaks.
 */
export const ADVENTURE_MILESTONES: AdventureMilestoneDefinition[] = [
  {
    id: 'ms-first-activity',
    name: 'First Field Log',
    description: 'Complete your first interactive lesson, practice set, or construction.',
    requirementLabel: 'Complete 1 educational activity',
    accomplishmentTag: 'Getting Started',
    iconKey: 'trail-boot',
    targetCount: 1,
    optionalCosmeticItemId: 'badge-first-trail',
    optionalCosmeticName: 'First Trail Pin Badge',
    rule: { type: 'activities-completed', target: 1 },
  },
  {
    id: 'ms-first-stage',
    name: 'Ridge Pioneer',
    description: 'Complete all requirements for your first full Math Mountain curriculum stage.',
    requirementLabel: 'Complete 1 curriculum stage',
    accomplishmentTag: 'Curriculum Milestone',
    iconKey: 'summit-flag',
    targetCount: 1,
    rule: { type: 'stages-completed', target: 1 },
  },
  {
    id: 'ms-first-construction',
    name: 'Straightedge Apprentice',
    description: 'Successfully construct and validate your first geometric figure.',
    requirementLabel: 'Complete 1 geometric construction activity',
    accomplishmentTag: 'Geometric Construction',
    iconKey: 'compass-draft',
    targetCount: 1,
    rule: { type: 'constructions-completed', target: 1 },
  },
  {
    id: 'ms-first-proof',
    name: 'Deductive Reasoner',
    description: 'Complete your first structured mathematical proof activity.',
    requirementLabel: 'Complete 1 mathematical proof activity',
    accomplishmentTag: 'Deductive Proof',
    iconKey: 'proof-scroll',
    targetCount: 1,
    optionalCosmeticItemId: 'badge-proof-seal',
    optionalCosmeticName: 'Deductive Proof Seal Badge',
    rule: { type: 'proofs-completed', target: 1 },
  },
  {
    id: 'ms-first-boss',
    name: 'Guardian Challenger',
    description: 'Defeat a stage Boss Battle using verified geometry mastery.',
    requirementLabel: 'Complete 1 Boss Battle',
    accomplishmentTag: 'Boss Challenge',
    iconKey: 'guardian-shield',
    targetCount: 1,
    optionalCosmeticItemId: 'comp-badge-guardian-seal',
    optionalCosmeticName: 'Guardian Seal Companion Badge',
    rule: { type: 'boss-battles-completed', target: 1 },
  },
  {
    id: 'ms-concept-explorer-4',
    name: 'Geometry Field Surveyor',
    description: 'Practice 4 distinct mathematical concepts across Math Mountain.',
    requirementLabel: 'Practice 4 distinct concepts',
    accomplishmentTag: 'Breadth of Study',
    iconKey: 'concept-prism',
    targetCount: 4,
    rule: { type: 'distinct-concepts-practiced', target: 4 },
  },
  {
    id: 'ms-concept-scholar-8',
    name: 'Theorem Cartographer',
    description: 'Practice 8 distinct mathematical concepts across Math Mountain.',
    requirementLabel: 'Practice 8 distinct concepts',
    accomplishmentTag: 'Deep Exploration',
    iconKey: 'concept-prism',
    targetCount: 8,
    optionalCosmeticItemId: 'milestone-cosmetic-summit-crest',
    optionalCosmeticName: 'Summit Crest Avatar Badge',
    rule: { type: 'distinct-concepts-practiced', target: 8 },
  },
  {
    id: 'ms-revision-keeper',
    name: 'Steady Reviser',
    description: 'Strengthen long-term recall by completing targeted revision practice.',
    requirementLabel: 'Complete 2 targeted revision sessions',
    accomplishmentTag: 'Spaced Revision',
    iconKey: 'revision-lantern',
    targetCount: 2,
    optionalCosmeticItemId: 'comp-badge-proof-emblem',
    optionalCosmeticName: 'Proof Emblem Companion Badge',
    rule: { type: 'revision-sessions-completed', target: 2 },
  },
  {
    id: 'ms-star-scholar',
    name: 'Eighteen-Star Navigator',
    description: 'Earn 18 mastery stars across completed curriculum stages.',
    requirementLabel: 'Earn 18 curriculum stars',
    accomplishmentTag: 'Mastery Stars',
    iconKey: 'star-constellation',
    targetCount: 18,
    optionalCosmeticItemId: 'milestone-cosmetic-starlight-cape',
    optionalCosmeticName: 'Guardian Starlight Cape',
    rule: { type: 'stars-earned', target: 18 },
  },
  {
    id: 'ms-math-mountain-summit',
    name: 'Math Mountain Summit Finisher',
    description: 'Complete all 12 Grade 8 geometry stages on Math Mountain.',
    requirementLabel: 'Complete all 12 Math Mountain stages',
    accomplishmentTag: 'World Completion',
    iconKey: 'mountain-crown',
    targetCount: 12,
    optionalCosmeticItemId: 'milestone-cosmetic-summit-crown',
    optionalCosmeticName: 'Summit Compass Circlet',
    rule: { type: 'world-completed', worldId: 'math-mountain' },
  },
];
