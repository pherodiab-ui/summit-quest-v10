import React from 'react';
import { getOverallCurriculumStats } from '../algorithms/curriculum';
import { LearningUniverseMap } from '../components/adventure/LearningUniverseMap';
import { StudentWorkspaceSnapshot } from '../storage/studentRepository';
import { AppRoute, LearningStageType, WorldId } from '../types';

export interface WorldsPageProps {
  workspace: StudentWorkspaceSnapshot;
  onNavigate: (
    route: AppRoute,
    worldId?: WorldId,
    levelId?: string,
    stageType?: LearningStageType
  ) => void;
}

export const WorldsPage: React.FC<WorldsPageProps> = ({ workspace, onNavigate }) => {
  const { profile, nodeProgress } = workspace;
  const overall = getOverallCurriculumStats(nodeProgress);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="space-y-0.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Worlds
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Choose a world to start learning.
          </p>
        </div>
      </div>

      <LearningUniverseMap
        nodeProgress={nodeProgress}
        recentWorldId={profile.lastAccessed?.worldId}
        overallCompleted={overall.completed}
        overallTotal={overall.total}
        overallStars={overall.starsEarned}
        overallMaxStars={overall.maxStars}
        calmFocusMode={profile.settings.calmFocusMode}
        reducedMotion={profile.settings.reducedMotion}
        presentationStyle={profile.settings.presentationStyle}
        onEnterWorld={(worldId) => onNavigate('world-detail', worldId)}
      />
    </div>
  );
};
