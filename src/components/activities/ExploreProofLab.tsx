import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, Sparkles } from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import { PROOF_EXPLORE_MISSIONS } from '../../constants/proofContent';
import { ActivityCompletionEvent, ActivityCompletionOutcome, ActivitySessionRecord, WorldId } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExpandableSection } from '../ui/ExpandableSection';
import { ProgressBar } from '../ui/ProgressBar';
import { RangeSlider } from '../ui/RangeSlider';
import { ReadAloudButton } from '../ui/ReadAloudButton';

export interface ExploreProofLabProps {
  profileId: string;
  worldId: WorldId;
  levelId: string;
  existingSession?: ActivitySessionRecord;
  ttsEnabled: boolean;
  ttsRate: number;
  reducedMotion: boolean;
  isFullAdventure?: boolean;
  onSaveSession: (session: ActivitySessionRecord) => Promise<void>;
  onCompleteActivity: (
    event: ActivityCompletionEvent,
    options?: CompletionExecutionOptions
  ) => Promise<ActivityCompletionOutcome>;
  onGoToPractice: () => void;
}

const ACTIVITY_ID = 'mm-11-explore-missions';

export const ExploreProofLab: React.FC<ExploreProofLabProps> = ({
  profileId,
  worldId,
  levelId,
  existingSession,
  ttsEnabled,
  ttsRate,
  reducedMotion,
  isFullAdventure = false,
  onSaveSession,
  onCompleteActivity,
  onGoToPractice,
}) => {
  const [completedMissions, setCompletedMissions] = useState<string[]>(
    existingSession?.completedMissionIds ?? []
  );
  const [activeLabIdx, setActiveLabIdx] = useState<number>(0);

  // Lab 1: Dependency graph step ordering swap
  const [orderVariant, setOrderVariant] = useState<'standard' | 'swapped' | 'invalid'>('standard');

  // Lab 2: SAS vs SSA Ambiguity Simulator
  const [ssaSwingDeg, setSsaSwingDeg] = useState<number>(48);

  // Lab 3: Parallel-line angle sum slider
  const [angleB, setAngleB] = useState<number>(52);
  const [angleC, setAngleC] = useState<number>(64);

  // Lab 4: Flaw inspector toggles
  const [repairedFlaws, setRepairedFlaws] = useState<{
    circular: boolean;
    visual: boolean;
    correspondence: boolean;
  }>({ circular: false, visual: false, correspondence: false });

  const [startedAt] = useState<string>(existingSession?.startedAt ?? new Date().toISOString());
  const [eventId] = useState<string>(
    existingSession?.completionEventId ?? `evt-${profileId}-${ACTIVITY_ID}-${Date.now()}`
  );
  const [isDone, setIsDone] = useState<boolean>(existingSession?.status === 'completed');

  const mission = PROOF_EXPLORE_MISSIONS[activeLabIdx];
  const nextMissionIdx = PROOF_EXPLORE_MISSIONS.findIndex((m) => !completedMissions.includes(m.id));
  const nextMission = nextMissionIdx >= 0 ? PROOF_EXPLORE_MISSIONS[nextMissionIdx] : null;
  const angleA = 180 - angleB - angleC;

  const markMissionComplete = async (missionId: string) => {
    const next = completedMissions.includes(missionId)
      ? completedMissions
      : [...completedMissions, missionId];
    setCompletedMissions(next);

    const allDone = PROOF_EXPLORE_MISSIONS.every((m) => next.includes(m.id));
    await onSaveSession({
      compositeId: `${profileId}::${ACTIVITY_ID}`,
      profileId,
      activityId: ACTIVITY_ID,
      worldId,
      levelId,
      stageType: 'explore',
      currentStepIndex: activeLabIdx,
      difficulty: 'beginner',
      questionIds: PROOF_EXPLORE_MISSIONS.map((m) => m.id),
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
      await onCompleteActivity({
        completionEventId: eventId,
        profileId,
        worldId,
        levelId,
        activityId: ACTIVITY_ID,
        conceptId: 'proof-structure',
        activityType: 'geometric-construction',
        difficulty: 2,
        correctAnswers: PROOF_EXPLORE_MISSIONS.length,
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: new Date().toISOString(),
      });
    }
  };

  return (
    <Card padding="lg" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Stage 11 Explore · Interactive Proof &amp; Logic Labs</span>
          </p>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">{mission.title}</h2>
        </div>
        <ReadAloudButton
          text={`${mission.title}. ${mission.instruction}`}
          enabled={ttsEnabled}
          rate={ttsRate}
          label="Read Lab Guide"
        />
      </div>

      <ProgressBar
        value={Math.round((completedMissions.length / PROOF_EXPLORE_MISSIONS.length) * 100)}
        max={100}
        label={`Explore Proof Labs Completed (${completedMissions.length} / ${PROOF_EXPLORE_MISSIONS.length})`}
      />

      {!isFullAdventure && nextMission ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--accent-primary)]/30 bg-[var(--accent-soft)]/50 px-3.5 py-2.5 text-xs">
          <div>
            <span className="font-semibold text-[var(--accent-primary)]">Next Mission: </span>
            <span className="font-semibold text-[var(--text-primary)]">{nextMission.title}</span>
          </div>
          {activeLabIdx !== nextMissionIdx ? (
            <Button variant="primary" size="sm" onClick={() => setActiveLabIdx(nextMissionIdx)}>
              Open Lab
            </Button>
          ) : null}
        </div>
      ) : null}

      <ExpandableSection
        title={`Switch Explore Lab (${PROOF_EXPLORE_MISSIONS.length} labs)`}
        summary={`Lab ${activeLabIdx + 1}: ${mission.title}`}
        defaultOpen={isFullAdventure}
        reducedMotion={reducedMotion}
      >
        <div className="flex flex-wrap gap-2">
          {PROOF_EXPLORE_MISSIONS.map((m, idx) => {
            const done = completedMissions.includes(m.id);
            const active = idx === activeLabIdx;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveLabIdx(idx)}
                className={`min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : done
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {done ? '✓ ' : ''}Lab {idx + 1}
              </button>
            );
          })}
        </div>
      </ExpandableSection>

      <p className="text-sm text-[var(--text-secondary)]">{mission.instruction}</p>

      {/* Lab 1: Dependency Graph Inspector */}
      {mission.labId === 'dependency-graph-lab' ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button
              variant={orderVariant === 'standard' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setOrderVariant('standard')}
            >
              Standard Valid Order
            </Button>
            <Button
              variant={orderVariant === 'swapped' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => {
                setOrderVariant('swapped');
                void markMissionComplete(mission.id);
              }}
            >
              Swapped Prerequisites (Still Valid!)
            </Button>
            <Button
              variant={orderVariant === 'invalid' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setOrderVariant('invalid')}
            >
              Broken Premise Order (Rejected)
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {(orderVariant === 'standard'
              ? [
                  '1. AM = MC (Def. of Midpoint · cites g1)',
                  '2. BM = MD (Def. of Midpoint · cites g2)',
                  '3. ∠AMB = ∠CMD (Vertical Angles)',
                  '4. △AMB ≅ △CMD (SAS · cites Steps 1, 2, 3)',
                ]
              : orderVariant === 'swapped'
              ? [
                  '1. ∠AMB = ∠CMD (Vertical Angles)',
                  '2. BM = MD (Def. of Midpoint · cites g2)',
                  '3. AM = MC (Def. of Midpoint · cites g1)',
                  '4. △AMB ≅ △CMD (SAS · cites Steps 1, 2, 3)',
                ]
              : [
                  '1. △AMB ≅ △CMD (SAS · MISSING premises — INVALID!)',
                  '2. AM = MC (comes too late!)',
                  '3. BM = MD',
                  '4. ∠AMB = ∠CMD',
                ]
            ).map((row) => (
              <div
                key={row}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium ${
                  orderVariant === 'invalid' && row.includes('INVALID')
                    ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200'
                    : 'border-emerald-300 dark:border-emerald-800 bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                {row}
              </div>
            ))}
          </div>
          <Button variant="primary" size="sm" onClick={() => void markMissionComplete(mission.id)}>
            Verify Dependency Graph Insight
          </Button>
        </div>
      ) : null}

      {/* Lab 2: SSA vs SAS Ambiguity */}
      {mission.labId === 'congruence-ssa-lab' ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-5 space-y-4">
          <svg viewBox="0 0 340 190" className="w-full max-w-[420px] mx-auto block" role="img" aria-label="SSA ambiguity diagram">
            <rect x="4" y="4" width="332" height="182" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />
            <line x1="60" y1="150" x2="290" y2="150" stroke="var(--text-secondary)" strokeWidth="2" />
            <line x1="60" y1="150" x2="145" y2="55" stroke="#0f766e" strokeWidth="2.5" />
            <circle cx="145" cy="55" r="78" fill="none" stroke="#94a3b8" strokeDasharray="5 4" />
            <line
              x1="145"
              y1="55"
              x2={145 + 78 * Math.cos((ssaSwingDeg * Math.PI) / 180)}
              y2={55 + 78 * Math.sin((ssaSwingDeg * Math.PI) / 180)}
              stroke="#0284c7"
              strokeWidth="2.5"
              style={reducedMotion ? undefined : { transition: 'all 150ms ease' }}
            />
            <circle cx="96" cy="150" r="4" fill="#e11d48" />
            <circle cx="194" cy="150" r="4" fill="#e11d48" />
            <text x="52" y="166" fontSize="12" fontWeight="700" fill="var(--text-primary)">A</text>
            <text x="145" y="44" fontSize="12" fontWeight="700" fill="var(--text-primary)">B</text>
            <text x="90" y="168" fontSize="11" fontWeight="600" fill="#e11d48">C1 (Obtuse)</text>
            <text x="190" y="168" fontSize="11" fontWeight="600" fill="#e11d48">C2 (Acute)</text>
          </svg>
          <RangeSlider
            id="ssa-swing"
            label="Swing Second Leg Angle"
            valueLabel={`${ssaSwingDeg}°`}
            min={25}
            max={135}
            step={1}
            value={ssaSwingDeg}
            onChange={(val) => {
              setSsaSwingDeg(val);
              void markMissionComplete(mission.id);
            }}
          />
          <p className="text-xs text-[var(--text-secondary)]">
            Both C1 and C2 share the exact same ∠A, side AB, and swinging side BC—proving SSA cannot uniquely determine a triangle!
          </p>
        </div>
      ) : null}

      {/* Lab 3: Parallel-Line Angle Sum Proof */}
      {mission.labId === 'parallel-sum-proof-lab' ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <RangeSlider
              id="proof-ang-b"
              label="Base Angle ∠ABC"
              valueLabel={`${angleB}°`}
              min={25}
              max={80}
              step={1}
              value={angleB}
              onChange={(v) => {
                setAngleB(v);
                void markMissionComplete(mission.id);
              }}
            />
            <RangeSlider
              id="proof-ang-c"
              label="Base Angle ∠ACB"
              valueLabel={`${angleC}°`}
              min={25}
              max={80}
              step={1}
              value={angleC}
              onChange={(v) => {
                setAngleC(v);
                void markMissionComplete(mission.id);
              }}
            />
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm space-y-1">
            <p className="font-mono-tabular font-semibold text-[var(--text-primary)]">
              ∠DAB (= ∠ABC) = {angleB}° · ∠BAC = {angleA}° · ∠EAC (= ∠ACB) = {angleC}°
            </p>
            <p className="font-mono-tabular text-xs font-bold text-[var(--accent-primary)]">
              Straight Line DAE Total: {angleB}° + {angleA}° + {angleC}° = {angleB + angleA + angleC}°
            </p>
          </div>
        </div>
      ) : null}

      {/* Lab 4: Flaw Inspector Lab */}
      {mission.labId === 'flaw-inspector-lab' ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-5 space-y-3">
          {(
            [
              {
                key: 'circular',
                broken: 'Broken: "∠B = ∠C (Reason: Given)" inside proof of ∠B = ∠C',
                fixed: 'Fixed: "∠B = ∠C (Reason: CPCTC after △ABD ≅ △ACD)"',
              },
              {
                key: 'visual',
                broken: 'Broken: "AB = CD (Reason: Both sides look the same length)"',
                fixed: 'Fixed: "AB = CD (Reason: CPCTC from proved congruence)"',
              },
              {
                key: 'correspondence',
                broken: 'Broken: "△AMB ≅ △CDM (Vertex M paired with D!)"',
                fixed: 'Fixed: "△AMB ≅ △CMD (A↔C, M↔M, B↔D)"',
              },
            ] as const
          ).map((item) => {
            const isFixed = repairedFlaws[item.key];
            return (
              <div
                key={item.key}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5"
              >
                <span
                  className={`text-xs font-medium ${
                    isFixed
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {isFixed ? item.fixed : item.broken}
                </span>
                <Button
                  variant={isFixed ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={() => {
                    const next = { ...repairedFlaws, [item.key]: !isFixed };
                    setRepairedFlaws(next);
                    if (next.circular && next.visual && next.correspondence) {
                      void markMissionComplete(mission.id);
                    }
                  }}
                >
                  {isFixed ? 'Repaired ✓' : 'Repair Flaw'}
                </Button>
              </div>
            );
          })}
        </div>
      ) : null}

      {isDone ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>All 4 Explore Proof Labs Complete! Ready for Proof Practice Suite.</span>
          </div>
          <Button variant="primary" size="sm" onClick={onGoToPractice}>
            <span>Go to Practice Suite</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>Interact with all 4 Proof Labs above to complete Stage 11 Explore.</span>
        </div>
      )}
    </Card>
  );
};
