import React, { useMemo } from 'react';
import {
  generateMemoryValleyAssessment,
  generateMemoryValleyQuestions,
} from '../../../algorithms/memoryValleyEngine';
import {
  MEMORY_VALLEY_DISCOVER_CARDS,
  MEMORY_VALLEY_MINI_GAME_LIST,
} from '../../../constants/memoryValleyContent';
import type { MemoryValleyMiniGameId } from '../../../types/supportive';
import { STAGE_RENDERER_META, StageRouterProps } from '../stageRegistry';
import { MemoryValleyExploreLab } from './MemoryValleyExploreLab';
import { SupportiveAssessmentRunner } from './shared/SupportiveAssessmentRunner';
import { SupportiveDiscoverView } from './shared/SupportiveDiscoverView';
import { SupportivePracticeHub } from './shared/SupportivePracticeHub';

export const MemoryValleyRouter: React.FC<StageRouterProps> = (props) => {
  const { levelId, stageType, onSelectStageType } = props;
  const prefix = STAGE_RENDERER_META[levelId].prefix;
  const isBossStage = levelId === 'mv-05-memory-citadel';

  const discoverCards =
    MEMORY_VALLEY_DISCOVER_CARDS[levelId] ?? MEMORY_VALLEY_DISCOVER_CARDS['mv-01-spatial-grid'];

  const challengeQuestions = useMemo(
    () =>
      generateMemoryValleyAssessment(
        levelId,
        isBossStage ? 'boss-battle' : 'challenge',
        3300 + STAGE_RENDERER_META[levelId].stageNumber * 23
      ),
    [levelId, isBossStage]
  );

  if (stageType === 'discover') {
    return (
      <SupportiveDiscoverView
        routerProps={props}
        prefix={prefix}
        cards={discoverCards}
        isBossStage={isBossStage}
        onContinueToExplore={() => onSelectStageType('explore')}
      />
    );
  }

  if (stageType === 'explore') {
    return (
      <MemoryValleyExploreLab
        routerProps={props}
        prefix={prefix}
        onContinueToPractice={() => onSelectStageType(isBossStage ? 'boss-battle' : 'practice')}
      />
    );
  }

  if (stageType === 'practice' && !isBossStage) {
    return (
      <SupportivePracticeHub
        routerProps={props}
        prefix={prefix}
        worldLabel="Memory Valley"
        miniGames={MEMORY_VALLEY_MINI_GAME_LIST}
        generateQuestions={(gameId, tier, seed) =>
          generateMemoryValleyQuestions(gameId as MemoryValleyMiniGameId, tier, seed)
        }
        onContinueToChallenge={() => onSelectStageType('challenge')}
      />
    );
  }

  return (
    <SupportiveAssessmentRunner
      routerProps={props}
      prefix={prefix}
      mode={isBossStage ? 'boss-battle' : 'challenge'}
      title={
        isBossStage ? 'Memory Citadel Capstone Encounter' : 'Memory Valley Stage Challenge'
      }
      subtitle={
        isBossStage
          ? 'Apply spatial anchors, sequence linking, pattern rules, and chunking calmly at your own pace.'
          : 'Demonstrate untimed recall strategies across Memory Valley tasks.'
      }
      questions={challengeQuestions}
    />
  );
};
