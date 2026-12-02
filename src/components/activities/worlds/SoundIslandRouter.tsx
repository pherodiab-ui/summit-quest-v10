import React, { useMemo } from 'react';
import {
  generateSoundIslandAssessment,
  generateSoundIslandQuestions,
} from '../../../algorithms/soundIslandEngine';
import {
  SOUND_ISLAND_DISCOVER_CARDS,
  SOUND_ISLAND_MINI_GAME_LIST,
} from '../../../constants/soundIslandContent';
import type { SoundIslandMiniGameId } from '../../../types/supportive';
import { STAGE_RENDERER_META, StageRouterProps } from '../stageRegistry';
import { SupportiveAssessmentRunner } from './shared/SupportiveAssessmentRunner';
import { SupportiveDiscoverView } from './shared/SupportiveDiscoverView';
import { SupportivePracticeHub } from './shared/SupportivePracticeHub';
import { SoundIslandExploreLab } from './SoundIslandExploreLab';

export const SoundIslandRouter: React.FC<StageRouterProps> = (props) => {
  const { levelId, stageType, onSelectStageType } = props;
  const prefix = STAGE_RENDERER_META[levelId].prefix;
  const isBossStage = levelId === 'si-05-acoustic-summit';

  const discoverCards =
    SOUND_ISLAND_DISCOVER_CARDS[levelId] ?? SOUND_ISLAND_DISCOVER_CARDS['si-01-syllables'];

  const challengeQuestions = useMemo(
    () =>
      generateSoundIslandAssessment(
        levelId,
        isBossStage ? 'boss-battle' : 'challenge',
        1100 + STAGE_RENDERER_META[levelId].stageNumber * 17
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
      <SoundIslandExploreLab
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
        worldLabel="Sound Island"
        miniGames={SOUND_ISLAND_MINI_GAME_LIST}
        generateQuestions={(gameId, tier, seed) =>
          generateSoundIslandQuestions(gameId as SoundIslandMiniGameId, tier, seed)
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
        isBossStage
          ? 'Acoustic Beacon Capstone Encounter'
          : `Sound Island Stage Challenge`
      }
      subtitle={
        isBossStage
          ? 'Synthesize syllables, rhyme families, phoneme blending, and sound segmentation calmly.'
          : 'Demonstrate independent phonological awareness across Sound Island tasks.'
      }
      questions={challengeQuestions}
    />
  );
};
