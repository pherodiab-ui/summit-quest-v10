import React from 'react';
import { BossBattleRunner } from '../BossBattleRunner';
import { ExploreSpecialLinesLab } from '../ExploreSpecialLinesLab';
import { PracticeSpecialLinesSuite } from '../PracticeSpecialLinesSuite';
import { SpecialLinesChallengeRunner } from '../SpecialLinesChallengeRunner';
import { SpecialLinesDiscoverPlayer } from '../SpecialLinesDiscoverPlayer';
import type { StageRouterProps } from '../stageRegistry';

export const Stage45Router: React.FC<StageRouterProps> = ({
  profileId,
  worldId,
  levelId,
  stageType,
  isLevelCompleted,
  activitySessions,
  ttsEnabled,
  ttsRate,
  reducedMotion,
  calmFocusMode,
  isFullAdventure = false,
  onSaveSession,
  onRecordConceptAttempt,
  onCompleteActivity,
  onSelectStageType,
  onReturnToWorldMap,
}) => {
  if (levelId !== 'mm-04-altitudes-medians' && levelId !== 'mm-05-bisectors') {
    return null;
  }

  const prefix = levelId === 'mm-04-altitudes-medians' ? 'mm-04' : 'mm-05';

  return (
    <div className="space-y-8">
      {stageType === 'discover' ? (
        <SpecialLinesDiscoverPlayer
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          existingSession={activitySessions[`${prefix}-discover`]}
          ttsEnabled={ttsEnabled}
          ttsRate={ttsRate}
          reducedMotion={reducedMotion}
          isFullAdventure={isFullAdventure}
          onSaveSession={onSaveSession}
          onRecordConceptAttempt={onRecordConceptAttempt}
          onCompleteActivity={onCompleteActivity}
          onGoToExplore={() => onSelectStageType('explore')}
        />
      ) : null}

      {stageType === 'explore' ? (
        <ExploreSpecialLinesLab
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          existingSession={activitySessions[`${prefix}-explore-missions`]}
          ttsEnabled={ttsEnabled}
          ttsRate={ttsRate}
          reducedMotion={reducedMotion}
          isFullAdventure={isFullAdventure}
          onSaveSession={onSaveSession}
          onCompleteActivity={onCompleteActivity}
          onGoToPractice={() => onSelectStageType('practice')}
        />
      ) : null}

      {stageType === 'practice' ? (
        <PracticeSpecialLinesSuite
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          activitySessions={activitySessions}
          ttsEnabled={ttsEnabled}
          ttsRate={ttsRate}
          reducedMotion={reducedMotion}
          isFullAdventure={isFullAdventure}
          onSaveSession={onSaveSession}
          onRecordConceptAttempt={onRecordConceptAttempt}
          onCompleteActivity={onCompleteActivity}
          onGoToChallenge={() => onSelectStageType('challenge')}
        />
      ) : null}

      {stageType === 'challenge' ? (
        <SpecialLinesChallengeRunner
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          isLevelAlreadyCompleted={isLevelCompleted}
          existingSession={activitySessions[`${prefix}-challenge`]}
          ttsEnabled={ttsEnabled}
          ttsRate={ttsRate}
          reducedMotion={reducedMotion}
          isFullAdventure={isFullAdventure}
          onSaveSession={onSaveSession}
          onRecordConceptAttempt={onRecordConceptAttempt}
          onCompleteActivity={onCompleteActivity}
          onReturnToWorldMap={onReturnToWorldMap}
        />
      ) : null}

      {stageType === 'boss-battle' ? (
        <BossBattleRunner
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          prefix={prefix}
          isLevelAlreadyCompleted={isLevelCompleted}
          existingSession={activitySessions[`${prefix}-boss`]}
          ttsEnabled={ttsEnabled}
          ttsRate={ttsRate}
          reducedMotion={reducedMotion}
          calmFocusMode={calmFocusMode}
          isFullAdventure={isFullAdventure}
          onSaveSession={onSaveSession}
          onRecordConceptAttempt={onRecordConceptAttempt}
          onCompleteActivity={onCompleteActivity}
          onReturnToWorldMap={onReturnToWorldMap}
        />
      ) : null}
    </div>
  );
};
