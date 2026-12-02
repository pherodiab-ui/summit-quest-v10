import React from 'react';
import { BossBattleRunner } from '../BossBattleRunner';
import { CongruenceChallengeRunner } from '../CongruenceChallengeRunner';
import { CongruenceDiscoverPlayer } from '../CongruenceDiscoverPlayer';
import { ExploreCongruenceLab } from '../ExploreCongruenceLab';
import { PracticeCongruenceSuite } from '../PracticeCongruenceSuite';
import type { StageRouterProps } from '../stageRegistry';

export const Stage07Router: React.FC<StageRouterProps> = ({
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
  return (
    <div className="space-y-8">
      {stageType === 'discover' ? (
        <CongruenceDiscoverPlayer
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          existingSession={activitySessions['mm-07-discover']}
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
        <ExploreCongruenceLab
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          existingSession={activitySessions['mm-07-explore-missions']}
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
        <PracticeCongruenceSuite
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
        <CongruenceChallengeRunner
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          isLevelAlreadyCompleted={isLevelCompleted}
          existingSession={activitySessions['mm-07-challenge']}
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
          prefix="mm-07"
          isLevelAlreadyCompleted={isLevelCompleted}
          existingSession={activitySessions['mm-07-boss']}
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
