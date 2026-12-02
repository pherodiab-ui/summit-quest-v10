import React, { useMemo } from 'react';
import {
  generateWordForestAssessment,
  generateWordForestQuestions,
} from '../../../algorithms/wordForestEngine';
import {
  WORD_FOREST_DISCOVER_CARDS,
  WORD_FOREST_MINI_GAME_LIST,
} from '../../../constants/wordForestContent';
import type { WordForestMiniGameId } from '../../../types/supportive';
import { STAGE_RENDERER_META, StageRouterProps } from '../stageRegistry';
import { SupportiveAssessmentRunner } from './shared/SupportiveAssessmentRunner';
import { SupportiveDiscoverView } from './shared/SupportiveDiscoverView';
import { SupportivePracticeHub } from './shared/SupportivePracticeHub';
import { WordForestExploreLab } from './WordForestExploreLab';

export const WordForestRouter: React.FC<StageRouterProps> = (props) => {
  const { levelId, stageType, onSelectStageType } = props;
  const prefix = STAGE_RENDERER_META[levelId].prefix;
  const isBossStage = levelId === 'wf-05-lexicon-guardian';

  const discoverCards =
    WORD_FOREST_DISCOVER_CARDS[levelId] ?? WORD_FOREST_DISCOVER_CARDS['wf-01-geometry-roots'];

  const challengeQuestions = useMemo(
    () =>
      generateWordForestAssessment(
        levelId,
        isBossStage ? 'boss-battle' : 'challenge',
        2200 + STAGE_RENDERER_META[levelId].stageNumber * 19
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
      <WordForestExploreLab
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
        worldLabel="Word Forest"
        miniGames={WORD_FOREST_MINI_GAME_LIST}
        generateQuestions={(gameId, tier, seed) =>
          generateWordForestQuestions(gameId as WordForestMiniGameId, tier, seed)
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
        isBossStage ? 'Lexicon Guardian Capstone Encounter' : 'Word Forest Stage Challenge'
      }
      subtitle={
        isBossStage
          ? 'Synthesize Greek/Latin roots, homophones, spelling repair, and context clues.'
          : 'Demonstrate independent vocabulary and spelling mastery across Word Forest tasks.'
      }
      questions={challengeQuestions}
    />
  );
};
