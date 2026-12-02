import React, { useState } from 'react';
import { ArrowRight, Compass, Sparkles } from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import { ActivityCompletionEvent, ActivityCompletionOutcome, ActivitySessionRecord, WorldId } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExpandableSection } from '../ui/ExpandableSection';
import { ProgressBar } from '../ui/ProgressBar';
import { RangeSlider } from '../ui/RangeSlider';
import { ReadAloudButton } from '../ui/ReadAloudButton';

export interface ExploreSummitLabProps {
  profileId: string;
  worldId: WorldId;
  levelId: string;
  existingSession?: ActivitySessionRecord;
  ttsEnabled: boolean;
  ttsRate: number;
  reducedMotion?: boolean;
  isFullAdventure?: boolean;
  onSaveSession: (session: ActivitySessionRecord) => Promise<void>;
  onCompleteActivity: (
    event: ActivityCompletionEvent,
    options?: CompletionExecutionOptions
  ) => Promise<ActivityCompletionOutcome>;
  onGoToBoss: () => void;
}

const ACTIVITY_ID = 'mm-12-explore-missions';
const MISSIONS = [
  'summit-lab-pyth-rect',
  'summit-lab-scale-area',
  'summit-lab-proof-chain',
];

export const ExploreSummitLab: React.FC<ExploreSummitLabProps> = ({
  profileId,
  worldId,
  levelId,
  existingSession,
  ttsEnabled,
  ttsRate,
  reducedMotion = false,
  isFullAdventure = false,
  onSaveSession,
  onCompleteActivity,
  onGoToBoss,
}) => {
  const [completed, setCompleted] = useState<string[]>(existingSession?.completedMissionIds ?? []);
  const [activeLabIdx, setActiveLabIdx] = useState<number>(() => {
    const firstIncomplete = MISSIONS.findIndex((m) => !(existingSession?.completedMissionIds ?? []).includes(m));
    return firstIncomplete >= 0 ? firstIncomplete : 0;
  });
  const [rectW, setRectW] = useState<number>(6);
  const [rectH, setRectH] = useState<number>(8);
  const [scaleK, setScaleK] = useState<number>(2);
  const [chainReady, setChainReady] = useState<boolean>(false);
  const [startedAt] = useState<string>(existingSession?.startedAt ?? new Date().toISOString());
  const [eventId] = useState<string>(
    existingSession?.completionEventId ?? `evt-${profileId}-${ACTIVITY_ID}-${Date.now()}`
  );
  const [isDone, setIsDone] = useState<boolean>(existingSession?.status === 'completed');

  const diag = Math.hypot(rectW, rectH);

  const recordLab = async (missionId: string) => {
    const next = completed.includes(missionId) ? completed : [...completed, missionId];
    setCompleted(next);
    const allDone = MISSIONS.every((m) => next.includes(m));
    await onSaveSession({
      compositeId: `${profileId}::${ACTIVITY_ID}`,
      profileId,
      activityId: ACTIVITY_ID,
      worldId,
      levelId,
      stageType: 'explore',
      currentStepIndex: 0,
      difficulty: 'advanced',
      questionIds: MISSIONS,
      selectedAnswers: {},
      resultsByStep: {},
      hintTiersUsed: {},
      attemptsByStep: {},
      completedMissionIds: next,
      completionEventId: eventId,
      activityType: 'geometric-construction',
      status: allDone ? 'completed' : 'in_progress',
      startedAt,
      updatedAt: new Date().toISOString(),
    });
    if (allDone && !isDone) {
      setIsDone(true);
      await onCompleteActivity(
        {
          completionEventId: eventId,
          profileId,
          worldId,
          levelId,
          activityId: ACTIVITY_ID,
          conceptId: 'summit-synthesis',
          activityType: 'geometric-construction',
          difficulty: 3,
          correctAnswers: MISSIONS.length,
          incorrectAnswers: 0,
          attempts: 1,
          status: 'completed',
          completedAt: new Date().toISOString(),
        },
        { completesLevel: false }
      );
    }
  };

  return (
    <Card padding="lg" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Stage 12 Summit Explore · Cross-Topic Geometry Workbench</span>
          </p>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">
            Unify Congruence, Similarity, Pythagoras, Quadrilaterals &amp; Proofs
          </h2>
        </div>
        <ReadAloudButton
          text="Summit Explore Workbench. Test how a rectangle splits into congruent right triangles, how area scales by k squared, and how proofs unify every theorem."
          enabled={ttsEnabled}
          rate={ttsRate}
          label="Read Workbench"
        />
      </div>

      <ProgressBar
        value={Math.round((completed.length / MISSIONS.length) * 100)}
        max={100}
        label={`Summit Synthesis Labs (${completed.length} / ${MISSIONS.length})`}
      />

      {!isFullAdventure ? (
        <div className="space-y-3">
          {(() => {
            const labMeta = [
              { id: 'summit-lab-pyth-rect', label: '1. Rectangle Diagonal + Pythagoras' },
              { id: 'summit-lab-scale-area', label: '2. Similarity Scale k vs. Area' },
              { id: 'summit-lab-proof-chain', label: '3. Inclusive Hierarchy + Proof Chain' },
            ];
            const nextIdx = MISSIONS.findIndex((m) => !completed.includes(m));
            return (
              <>
                {nextIdx >= 0 ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--accent-primary)]/30 bg-[var(--accent-soft)]/50 px-3.5 py-2.5 text-xs">
                    <div>
                      <span className="font-semibold text-[var(--accent-primary)]">Next Mission: </span>
                      <span className="font-semibold text-[var(--text-primary)]">{labMeta[nextIdx].label}</span>
                    </div>
                    {activeLabIdx !== nextIdx ? (
                      <Button variant="primary" size="sm" onClick={() => setActiveLabIdx(nextIdx)}>
                        Open Lab
                      </Button>
                    ) : null}
                  </div>
                ) : null}
                <ExpandableSection
                  title={`Switch Summit Lab (${MISSIONS.length} labs)`}
                  summary={`Current: ${labMeta[activeLabIdx].label}`}
                  defaultOpen={false}
                  reducedMotion={reducedMotion}
                >
                  <div className="flex flex-wrap gap-2">
                    {labMeta.map((item, idx) => (
                      <Button
                        key={item.id}
                        variant={activeLabIdx === idx ? 'primary' : 'secondary'}
                        size="sm"
                        onClick={() => setActiveLabIdx(idx)}
                      >
                        {completed.includes(item.id) ? '✓ ' : ''}
                        {item.label}
                      </Button>
                    ))}
                  </div>
                </ExpandableSection>
              </>
            );
          })()}
        </div>
      ) : null}

      <div className={`grid grid-cols-1 gap-4 ${isFullAdventure ? 'lg:grid-cols-3' : ''}`}>
        {/* Connection 1: Rectangle + Congruence + Pythagoras */}
        {isFullAdventure || activeLabIdx === 0 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
            <p className="text-sm font-bold text-[var(--text-primary)]">
              1. Rectangle Diagonal + Pythagoras + RHS Congruence
            </p>
            <RangeSlider
              id="sum-w"
              label="Width w"
              valueLabel={`${rectW}`}
              min={3}
              max={12}
              step={1}
              value={rectW}
              onChange={(v) => {
                setRectW(v);
                void recordLab('summit-lab-pyth-rect');
              }}
            />
            <RangeSlider
              id="sum-h"
              label="Height h"
              valueLabel={`${rectH}`}
              min={4}
              max={16}
              step={1}
              value={rectH}
              onChange={(v) => {
                setRectH(v);
                void recordLab('summit-lab-pyth-rect');
              }}
            />
            <p className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)]">
              Diagonal d = √({rectW}² + {rectH}²) = {diag.toFixed(2)} · Area = {rectW * rectH}
            </p>
          </div>
        ) : null}

        {/* Connection 2: Similarity Scale vs Area */}
        {isFullAdventure || activeLabIdx === 1 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
            <p className="text-sm font-bold text-[var(--text-primary)]">
              2. Similarity Scale k vs. Area Scale k²
            </p>
            <RangeSlider
              id="sum-k"
              label="Scale Factor k"
              valueLabel={`${scaleK}×`}
              min={1}
              max={5}
              step={1}
              value={scaleK}
              onChange={(v) => {
                setScaleK(v);
                void recordLab('summit-lab-scale-area');
              }}
            />
            <p className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)]">
              Side lengths multiply by {scaleK}×, while area multiplies by {scaleK * scaleK}×!
            </p>
          </div>
        ) : null}

        {/* Connection 3: Deductive Chain */}
        {isFullAdventure || activeLabIdx === 2 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
            <p className="text-sm font-bold text-[var(--text-primary)]">
              3. Inclusive Hierarchy + Proof Chain
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Square ⊂ Rectangle ⊂ Parallelogram ⊂ Trapezoid ⊂ Quadrilateral. A diagonal proves opposite sides equal via ASA + CPCTC!
            </p>
            <Button
              variant={chainReady ? 'secondary' : 'primary'}
              size="sm"
              onClick={() => {
                setChainReady(true);
                void recordLab('summit-lab-proof-chain');
              }}
            >
              {chainReady ? 'Chain Verified ✓' : 'Verify Synthesis Chain'}
            </Button>
          </div>
        ) : null}
      </div>

      {isDone ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Ready for the Final 6-Chapter Math Mountain Summit Boss!</span>
          </div>
          <Button variant="primary" size="sm" onClick={onGoToBoss}>
            <span>Enter Summit Boss</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      ) : null}
    </Card>
  );
};
