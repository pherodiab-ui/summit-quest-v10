import React from 'react';
import { ExploreSummitLab } from '../ExploreSummitLab';
import { FinalSummitBossRunner } from '../FinalSummitBossRunner';
import { SummitDiscoverPlayer } from '../SummitDiscoverPlayer';
import type { StageRouterProps } from '../stageRegistry';

export const Stage12Router: React.FC<StageRouterProps> = ({
  profileId,
  studentNickname,
  skillMastery,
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
        <SummitDiscoverPlayer
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          existingSession={activitySessions['mm-12-discover']}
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
        <ExploreSummitLab
          profileId={profileId}
          worldId={worldId}
          levelId={levelId}
          existingSession={activitySessions['mm-12-explore-missions']}
          ttsEnabled={ttsEnabled}
          ttsRate={ttsRate}
          reducedMotion={reducedMotion}
          isFullAdventure={isFullAdventure}
          onSaveSession={onSaveSession}
          onCompleteActivity={onCompleteActivity}
          onGoToBoss={() => onSelectStageType('boss-battle')}
        />
      ) : null}

      {stageType === 'boss-battle' ? (
        <FinalSummitBossRunner
          profileId={profileId}
          studentNickname={studentNickname}
          skillMastery={skillMastery}
          worldId={worldId}
          levelId={levelId}
          isLevelAlreadyCompleted={isLevelCompleted}
          existingSession={activitySessions['mm-12-boss']}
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
