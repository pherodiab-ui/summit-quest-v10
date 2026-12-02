import React, { useMemo } from 'react';
import {
  generateFocusCityAssessment,
  generateFocusCityQuestions,
} from '../../../algorithms/focusCityEngine';
import {
  FOCUS_CITY_DISCOVER_CARDS,
  FOCUS_CITY_MINI_GAME_LIST,
} from '../../../constants/focusCityContent';
import type { FocusCityMiniGameId } from '../../../types/supportive';
import { STAGE_RENDERER_META, StageRouterProps } from '../stageRegistry';
import { SupportiveAssessmentRunner } from './shared/SupportiveAssessmentRunner';
import { SupportiveDiscoverView } from './shared/SupportiveDiscoverView';
import { SupportivePracticeHub } from './shared/SupportivePracticeHub';
import { FocusCityExploreLab } from './FocusCityExploreLab';

export const FocusCityRouter: React.FC<StageRouterProps> = (props) => {
  const { levelId, stageType, onSelectStageType } = props;
  const prefix = STAGE_RENDERER_META[levelId].prefix;
  const isBossStage = levelId === 'fc-05-observatory-capstone';

  const discoverCards =
    FOCUS_CITY_DISCOVER_CARDS[levelId] ?? FOCUS_CITY_DISCOVER_CARDS['fc-01-impulse-gate'];

  const challengeQuestions = useMemo(
    () =>
      generateFocusCityAssessment(
        levelId,
        isBossStage ? 'boss-battle' : 'challenge',
        5500 + STAGE_RENDERER_META[levelId].stageNumber * 31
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
      <FocusCityExploreLab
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
        worldLabel="Focus City"
        miniGames={FOCUS_CITY_MINI_GAME_LIST}
        generateQuestions={(gameId, tier, seed) =>
          generateFocusCityQuestions(gameId as FocusCityMiniGameId, tier, seed)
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
        isBossStage ? 'Observatory Planner Capstone Encounter' : 'Focus City Stage Challenge'
      }
      subtitle={
        isBossStage
          ? 'Coordinate rule switching, relevant-info filtering, dependency planning, instruction navigation, and pre-submission self-checking.'
          : 'Apply structured planning, filtering, and self-checking calmly at your own pace.'
      }
      questions={challengeQuestions}
    />
  );
};
