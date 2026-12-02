import {
  REGISTERED_STAGE_LEVEL_IDS,
  STAGE_RENDERER_META,
  isStageRendererRegistered,
} from '../components/activities/stageRegistry';
import { LearningStageType, LevelActivitySlot, LevelNodeDefinition } from '../types';

export interface LearningStageDefinition {
  type: LearningStageType;
  label: string;
  purpose: string;
  defaultRewardKey: LevelActivitySlot['rewardKey'];
}

export const LEARNING_STAGE_ORDER: LearningStageDefinition[] = [
  {
    type: 'discover',
    label: 'Discover',
    purpose: 'Clear visual introduction to core concepts, vocabulary, and worked examples.',
    defaultRewardKey: 'lesson-completion',
  },
  {
    type: 'explore',
    label: 'Explore',
    purpose: 'Interactive visual demonstrations where manipulating shapes reveals patterns.',
    defaultRewardKey: 'geometric-construction',
  },
  {
    type: 'practice',
    label: 'Practice',
    purpose: 'Guided step-by-step exercises with calm scaffolding and non-punitive feedback.',
    defaultRewardKey: 'geometry-problem',
  },
  {
    type: 'challenge',
    label: 'Challenge',
    purpose: 'Independent multi-step problem-solving and reasoning checks.',
    defaultRewardKey: 'geometry-problem',
  },
  {
    type: 'boss-battle',
    label: 'Boss Battle',
    purpose: 'Combined multi-concept summit assessment synthesizing the unit.',
    defaultRewardKey: 'boss-battle',
  },
];

/**
 * Generates deterministic stage definitions for any curriculum level.
 * Implemented level IDs are derived directly from `stageRegistry.ts` so stage data
 * and lazy component routing stay strictly synchronized.
 */
const IMPLEMENTED_LEVEL_IDS = new Set<string>(REGISTERED_STAGE_LEVEL_IDS);

export function getStagesForLevel(node: LevelNodeDefinition): LevelActivitySlot[] {
  const isProofNode = node.id.includes('proof');
  const isSupportiveWorld = node.worldId !== 'math-mountain';
  const isNodeImplemented = IMPLEMENTED_LEVEL_IDS.has(node.id);
  const meta = isStageRendererRegistered(node.id) ? STAGE_RENDERER_META[node.id] : null;
  const standardStages = LEARNING_STAGE_ORDER.filter((stage) =>
    node.isBossBattle
      ? stage.type === 'discover' || stage.type === 'explore' || stage.type === 'boss-battle'
      : stage.type !== 'boss-battle' || isNodeImplemented
  );

  return standardStages.map((stage) => {
    let rewardKey = stage.defaultRewardKey;
    if (isSupportiveWorld) {
      if (stage.type === 'explore') {
        rewardKey = 'supportive-lab';
      } else if (stage.type === 'practice' || stage.type === 'challenge') {
        rewardKey = 'supportive-exercise';
      }
    } else if (stage.type === 'challenge' && isProofNode) {
      rewardKey = 'mathematical-proof';
    }

    const isSlotImplemented = isNodeImplemented;
    const plannedPhase = isSupportiveWorld
      ? 11
      : stage.type === 'boss-battle'
      ? 8
      : meta
      ? meta.plannedPhase
      : 7;

    const description =
      isSupportiveWorld && stage.type === 'explore'
        ? 'Interactive educational demonstration and calm hands-on strategy workspace.'
        : stage.purpose;

    return {
      id: `${node.id}::${stage.type}`,
      stageType: stage.type,
      label: stage.label,
      description,
      isImplemented: isSlotImplemented,
      plannedPhase,
      rewardKey,
      estimatedMinutes: Math.max(
        2,
        Math.round(node.estimatedMinutes / standardStages.length)
      ),
    };
  });
}
