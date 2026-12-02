import React, { useState } from 'react';
import { ArrowRight, Brain, CheckCircle2, Layers } from 'lucide-react';
import { CHUNKING_LAB_DATASETS } from '../../../constants/memoryValleyContent';
import type { ActivitySessionRecord } from '../../../types';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { ExpandableSection } from '../../ui/ExpandableSection';
import { StageRouterProps } from '../stageRegistry';

export interface MemoryValleyExploreLabProps {
  routerProps: StageRouterProps;
  prefix: string;
  onContinueToPractice: () => void;
}

export const MemoryValleyExploreLab: React.FC<MemoryValleyExploreLabProps> = ({
  routerProps,
  prefix,
  onContinueToPractice,
}) => {
  const {
    profileId,
    worldId,
    levelId,
    activitySessions,
    reducedMotion,
    isFullAdventure,
    onSaveSession,
    onCompleteActivity,
  } = routerProps;
  const fullAdventure = Boolean(isFullAdventure);
  const activityId = `${prefix}-explore-missions`;
  const existing = activitySessions[activityId];

  const [selectedPackId, setSelectedPackId] = useState<string>(CHUNKING_LAB_DATASETS[0].id);
  const [groupedMode, setGroupedMode] = useState<boolean>(false);
  const [hideItemsCheck, setHideItemsCheck] = useState<boolean>(false);
  const [visitedPacks, setVisitedPacks] = useState<string[]>(
    () => existing?.completedMissionIds ?? [CHUNKING_LAB_DATASETS[0].id]
  );
  const [labDone, setLabDone] = useState<boolean>(() => existing?.status === 'completed');

  const activePack =
    CHUNKING_LAB_DATASETS.find((p) => p.id === selectedPackId) ?? CHUNKING_LAB_DATASETS[0];

  const handleSelectPack = async (packId: string) => {
    setSelectedPackId(packId);
    setGroupedMode(false);
    setHideItemsCheck(false);
    const nextVisited = visitedPacks.includes(packId) ? visitedPacks : [...visitedPacks, packId];
    setVisitedPacks(nextVisited);

    const nowIso = new Date().toISOString();
    const record: ActivitySessionRecord = {
      compositeId: `${profileId}::${activityId}`,
      profileId,
      activityId,
      worldId,
      levelId,
      stageType: 'explore',
      currentStepIndex: nextVisited.length,
      totalSteps: CHUNKING_LAB_DATASETS.length,
      difficulty: 'beginner',
      questionIds: [],
      selectedAnswers: {},
      resultsByStep: {},
      hintTiersUsed: {},
      attemptsByStep: {},
      completedMissionIds: nextVisited,
      completionEventId: existing?.completionEventId ?? `${activityId}-${profileId}`,
      activityType: 'supportive-lab',
      status: labDone ? 'completed' : 'in_progress',
      startedAt: existing?.startedAt ?? nowIso,
      updatedAt: nowIso,
    };
    await onSaveSession(record);
  };

  const handleCompleteLab = async () => {
    const nowIso = new Date().toISOString();
    const session: ActivitySessionRecord = {
      compositeId: `${profileId}::${activityId}`,
      profileId,
      activityId,
      worldId,
      levelId,
      stageType: 'explore',
      currentStepIndex: CHUNKING_LAB_DATASETS.length,
      totalSteps: CHUNKING_LAB_DATASETS.length,
      difficulty: 'beginner',
      questionIds: [],
      selectedAnswers: {},
      resultsByStep: {},
      hintTiersUsed: {},
      attemptsByStep: {},
      completedMissionIds: visitedPacks,
      completionEventId: existing?.completionEventId ?? `${activityId}-${profileId}`,
      activityType: 'supportive-lab',
      status: 'completed',
      startedAt: existing?.startedAt ?? nowIso,
      updatedAt: nowIso,
    };
    await onSaveSession(session);
    await onCompleteActivity(
      {
        completionEventId: session.completionEventId,
        profileId,
        worldId,
        levelId,
        activityId,
        conceptId: 'semantic-chunking-strategy',
        activityType: 'supportive-lab',
        difficulty: 1,
        correctAnswers: Math.max(1, visitedPacks.length),
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: nowIso,
      },
      { completesLevel: false }
    );
    setLabDone(true);
  };

  return (
    <div className="space-y-6">
      <Card
        variant="learning"
        padding="lg"
        className="space-y-5 border-t-[3px] border-t-[var(--world-memory)]"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--world-memory)]">
              <Brain className="h-4 w-4" aria-hidden="true" />
              <span>Untimed Chunking &amp; Strategy Lab</span>
            </div>
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
              Compare Ungrouped Lists vs. Semantic Chunks
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {fullAdventure
                ? 'Inspect at least 2 memory packs below and switch between Raw Unordered View and Semantic Chunk View to experience how grouping reduces working-memory load without any timer pressure.'
                : 'Inspect 2+ packs and switch between Ungrouped and Semantic Chunks (untimed).'}
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-[var(--text-muted)]">
            {visitedPacks.length} / {CHUNKING_LAB_DATASETS.length} inspected
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {CHUNKING_LAB_DATASETS.map((pack) => {
            const active = pack.id === activePack.id;
            const visited = visitedPacks.includes(pack.id);
            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => handleSelectPack(pack.id)}
                className={`min-h-[42px] rounded-xl border px-3.5 py-2 text-sm font-medium cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold'
                    : visited
                    ? 'border-emerald-300 dark:border-emerald-800 bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {pack.title.split('(')[0].trim()} {visited ? '✓' : ''}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={!groupedMode ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setGroupedMode(false)}
          >
            Ungrouped List ({activePack.rawItems.length} separate slots)
          </Button>
          <Button
            type="button"
            variant={groupedMode ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setGroupedMode(true)}
          >
            <Layers className="h-4 w-4" aria-hidden="true" />
            <span>Semantic Chunks ({activePack.categories.length} themes)</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setHideItemsCheck((h) => !h)}
          >
            {hideItemsCheck ? 'Reveal Items Again' : 'Self-Test: Cover Cards'}
          </Button>
        </div>

        {hideItemsCheck ? (
          <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-5 text-sm text-[var(--text-secondary)]">
            Cards tucked away calmly — try naming each {groupedMode ? `of the ${activePack.categories.length} category groups (${activePack.categories.join(', ')})` : `${activePack.rawItems.length} items`} from memory, then reveal anytime to check yourself!
          </div>
        ) : groupedMode ? (
          <div className="grid gap-3 sm:grid-cols-3">
            {activePack.categories.map((category) => (
              <div
                key={category}
                className="rounded-xl border border-[var(--accent-primary)] bg-[var(--accent-soft)]/50 p-3.5 space-y-2"
              >
                <p className="text-xs font-bold uppercase tracking-wide text-[var(--accent-primary)]">
                  {category}
                </p>
                <ul className="space-y-1.5">
                  {activePack.rawItems
                    .filter((item) => item.category === category)
                    .map((item) => (
                      <li
                        key={item.id}
                        className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2.5 py-1.5 text-sm text-[var(--text-primary)]"
                      >
                        {item.label}
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-2 sm:grid-cols-3">
            {activePack.rawItems.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2.5 text-sm text-[var(--text-primary)]"
              >
                <span className="font-mono-tabular text-xs text-[var(--text-muted)] mr-2">
                  #{idx + 1}
                </span>
                {item.label}
              </div>
            ))}
          </div>
        )}

        <ExpandableSection
          title="Strategy Takeaway"
          defaultOpen={fullAdventure}
          reducedMotion={reducedMotion}
        >
          <p className="text-xs text-[var(--text-secondary)]">{activePack.strategyTip}</p>
        </ExpandableSection>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={visitedPacks.length < 2}
            onClick={handleCompleteLab}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{labDone ? 'Explore Lab Completed' : 'Complete Explore Lab (Inspect 2+ Packs)'}</span>
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={onContinueToPractice}>
            <span>Continue to Practice / Capstone</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </Card>
    </div>
  );
};
