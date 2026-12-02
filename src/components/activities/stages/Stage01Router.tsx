import React from 'react';
import { BossBattleRunner } from '../BossBattleRunner';
import { ChallengeAssessmentRunner } from '../ChallengeAssessmentRunner';
import { DiscoverLessonPlayer } from '../DiscoverLessonPlayer';
import { ExploreGeometryLab } from '../ExploreGeometryLab';
import { PracticeMiniGameSuite } from '../PracticeMiniGameSuite';
import type { StageRouterProps } from '../stageRegistry';

export const Stage01Router: React.FC<StageRouterProps> = ({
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
        <DiscoverLessonPlayer
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          existingSession={activitySessions['mm-01-discover']}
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
        <ExploreGeometryLab
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          existingSession={activitySessions['mm-01-explore-missions']}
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
        <PracticeMiniGameSuite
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
        <ChallengeAssessmentRunner
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          isLevelAlreadyCompleted={isLevelCompleted}
          existingSession={activitySessions['mm-01-challenge']}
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
          prefix="mm-01"
          isLevelAlreadyCompleted={isLevelCompleted}
          existingSession={activitySessions['mm-01-boss']}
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
