import React, { useMemo } from 'react';
import {
  generateStoryKingdomAssessment,
  generateStoryKingdomQuestions,
} from '../../../algorithms/storyKingdomEngine';
import {
  STORY_KINGDOM_DISCOVER_CARDS,
  STORY_KINGDOM_MINI_GAME_LIST,
} from '../../../constants/storyKingdomContent';
import type { StoryKingdomMiniGameId } from '../../../types/supportive';
import { STAGE_RENDERER_META, StageRouterProps } from '../stageRegistry';
import { SupportiveAssessmentRunner } from './shared/SupportiveAssessmentRunner';
import { SupportiveDiscoverView } from './shared/SupportiveDiscoverView';
import { SupportivePracticeHub } from './shared/SupportivePracticeHub';
import { StoryKingdomExploreLab } from './StoryKingdomExploreLab';

export const StoryKingdomRouter: React.FC<StageRouterProps> = (props) => {
  const { levelId, stageType, onSelectStageType } = props;
  const prefix = STAGE_RENDERER_META[levelId].prefix;
  const isBossStage = levelId === 'sk-05-chronicle-crown';

  const discoverCards =
    STORY_KINGDOM_DISCOVER_CARDS[levelId] ?? STORY_KINGDOM_DISCOVER_CARDS['sk-01-word-problem-map'];

  const challengeQuestions = useMemo(
    () =>
      generateStoryKingdomAssessment(
        levelId,
        isBossStage ? 'boss-battle' : 'challenge',
        4400 + STAGE_RENDERER_META[levelId].stageNumber * 29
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
      <StoryKingdomExploreLab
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
        worldLabel="Story Kingdom"
        miniGames={STORY_KINGDOM_MINI_GAME_LIST}
        generateQuestions={(gameId, tier, seed) =>
          generateStoryKingdomQuestions(gameId as StoryKingdomMiniGameId, tier, seed)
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
        isBossStage ? 'Chronicle Crown Capstone Encounter' : 'Story Kingdom Stage Challenge'
      }
      subtitle={
        isBossStage
          ? 'Synthesize literal evidence, main idea, chronological order, inference, fact vs. opinion, and concise summary.'
          : 'Demonstrate thoughtful reading comprehension anchored in passage evidence.'
      }
      questions={challengeQuestions}
    />
  );
};
