import React from 'react';
import { BossBattleRunner } from '../BossBattleRunner';
import { ExploreProofLab } from '../ExploreProofLab';
import { PracticeProofSuite } from '../PracticeProofSuite';
import { ProofChallengeRunner } from '../ProofChallengeRunner';
import { ProofDiscoverPlayer } from '../ProofDiscoverPlayer';
import type { StageRouterProps } from '../stageRegistry';

export const Stage11Router: React.FC<StageRouterProps> = ({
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
        <ProofDiscoverPlayer
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          existingSession={activitySessions['mm-11-discover']}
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
        <ExploreProofLab
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          existingSession={activitySessions['mm-11-explore-missions']}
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
        <PracticeProofSuite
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
        <ProofChallengeRunner
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          isLevelAlreadyCompleted={isLevelCompleted}
          existingSession={activitySessions['mm-11-challenge']}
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
          prefix="mm-11"
          isLevelAlreadyCompleted={isLevelCompleted}
          existingSession={activitySessions['mm-11-boss']}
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
