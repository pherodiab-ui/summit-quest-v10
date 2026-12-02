import React from 'react';
import { BossBattleRunner } from '../BossBattleRunner';
import { ExploreTriangleLab } from '../ExploreTriangleLab';
import { PracticeTriangleSuite } from '../PracticeTriangleSuite';
import { TriangleChallengeRunner } from '../TriangleChallengeRunner';
import { TriangleDiscoverPlayer } from '../TriangleDiscoverPlayer';
import type { StageRouterProps } from '../stageRegistry';

export const Stage02Router: React.FC<StageRouterProps> = ({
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
        <TriangleDiscoverPlayer
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          existingSession={activitySessions['mm-02-discover']}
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
        <ExploreTriangleLab
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          existingSession={activitySessions['mm-02-explore-missions']}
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
        <PracticeTriangleSuite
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
        <TriangleChallengeRunner
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          isLevelAlreadyCompleted={isLevelCompleted}
          existingSession={activitySessions['mm-02-challenge']}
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
          prefix="mm-02"
          isLevelAlreadyCompleted={isLevelCompleted}
          existingSession={activitySessions['mm-02-boss']}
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
