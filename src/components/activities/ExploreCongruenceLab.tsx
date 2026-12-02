import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Compass, RotateCcw } from 'lucide-react';
import {
  applyRigidTransform,
  getTriangleSideAngleMetrics,
  reconstructTriangleAAS,
  reconstructTriangleASA,
  reconstructTriangleRHS,
  reconstructTriangleSAS,
  reconstructTriangleSSA,
  reconstructTriangleSSS,
  validateSuperpositionOverlap,
} from '../../algorithms/congruenceMath';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import { scaleTriangleAroundCentroid } from '../../algorithms/triangleMath';
import {
  CONGRUENCE_EXPLORE_MISSIONS,
  CONGRUENCE_PRESETS,
} from '../../constants/congruenceContent';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  RigidTransformSpec,
  TriangleVertices,
  WorldId,
} from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExpandableSection } from '../ui/ExpandableSection';
import { RangeSlider } from '../ui/RangeSlider';
import { ReadAloudButton } from '../ui/ReadAloudButton';

export interface ExploreCongruenceLabProps {
  profileId: string;
  worldId: WorldId;
  levelId: string;
  existingSession?: ActivitySessionRecord;
  ttsEnabled: boolean;
  ttsRate: number;
  onSaveSession: (session: ActivitySessionRecord) => Promise<void>;
  onCompleteActivity: (
    event: ActivityCompletionEvent,
    options?: CompletionExecutionOptions
  ) => Promise<ActivityCompletionOutcome>;
  onGoToPractice: () => void;
  reducedMotion?: boolean;
  isFullAdventure?: boolean;
}

type CongruenceLabId = 'superposition-lab' | 'criteria-lab' | 'insufficient-lab';
type CriteriaBuilderMode = 'SSS' | 'SAS' | 'ASA' | 'AAS' | 'RHS';

const ACTIVITY_ID = 'mm-07-explore-missions';

function makeEventId(profileId: string): string {
  return `evt-${profileId}-${ACTIVITY_ID}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export const ExploreCongruenceLab: React.FC<ExploreCongruenceLabProps> = ({
  profileId,
  worldId,
  levelId,
  existingSession,
  ttsEnabled,
  ttsRate,
  onSaveSession,
  onCompleteActivity,
  onGoToPractice,
  reducedMotion = false,
  isFullAdventure = false,
}) => {
  const missions = CONGRUENCE_EXPLORE_MISSIONS;
  const savedCustom = (existingSession?.customState ?? {}) as Record<string, unknown>;

  const [activeLab, setActiveLab] = useState<CongruenceLabId>(
    (savedCustom.activeLab as CongruenceLabId) ?? 'superposition-lab'
  );
  const [completedMissions, setCompletedMissions] = useState<string[]>(
    existingSession?.completedMissionIds ?? []
  );
  const completedMissionsRef = useRef<string[]>(completedMissions);
  useEffect(() => {
    completedMissionsRef.current = completedMissions;
  }, [completedMissions]);

  // Lab 1: Superposition + Scaling Counterexample
  const targetTri = CONGRUENCE_PRESETS['right-345'];
  const baseMovableTri = applyRigidTransform(targetTri, {
    dx: 95,
    dy: -25,
    rotationDeg: 45,
    reflectX: true,
  });
  const [transform, setTransform] = useState<RigidTransformSpec>(
    (savedCustom.transform as RigidTransformSpec) ?? {
      dx: 0,
      dy: 0,
      rotationDeg: 0,
      reflectX: false,
    }
  );
  const [scaleDemoFactor, setScaleDemoFactor] = useState<number>(1);
  const [testedScaleDemo, setTestedScaleDemo] = useState<boolean>(
    Boolean(savedCustom.testedScaleDemo)
  );
  const [alignedOnce, setAlignedOnce] = useState<boolean>(Boolean(savedCustom.alignedOnce));

  // Lab 2: Criteria Builder
  const [criteriaMode, setCriteriaMode] = useState<CriteriaBuilderMode>('SSS');
  const [visitedCriteria, setVisitedCriteria] = useState<CriteriaBuilderMode[]>(
    (savedCustom.visitedCriteria as CriteriaBuilderMode[]) ?? ['SSS']
  );
  const [sssSides, setSssSides] = useState<[number, number, number]>([5, 7, 8]);
  const [sasParams, setSasParams] = useState<[number, number, number]>([5, 60, 7]);
  const [asaParams, setAsaParams] = useState<[number, number, number]>([45, 7, 65]);
  const [aasParams, setAasParams] = useState<[number, number, number]>([40, 75, 6]);
  const [rhsParams, setRhsParams] = useState<[number, number]>([10, 6]);

  // Lab 3: Insufficient Info (AAA & SSA 2-triangle)
  const [aaaScale, setAaaScale] = useState<number>(1.3);
  const [testedAAA, setTestedAAA] = useState<boolean>(Boolean(savedCustom.testedAAA));
  const [ssaChoice, setSsaChoice] = useState<0 | 1>(0);
  const [testedSSA, setTestedSSA] = useState<boolean>(Boolean(savedCustom.testedSSA));

  const [completionEventId] = useState<string>(
    existingSession?.completionEventId ?? makeEventId(profileId)
  );
  const [startedAt] = useState<string>(existingSession?.startedAt ?? new Date().toISOString());
  const [status, setStatus] = useState<ActivitySessionRecord['status']>(
    existingSession?.status ?? 'in_progress'
  );
  const [rewardBanner, setRewardBanner] = useState<string | null>(null);

  const superResult = validateSuperpositionOverlap(targetTri, baseMovableTri, transform, 14);
  const scaledCounterTri = scaleTriangleAroundCentroid(baseMovableTri, scaleDemoFactor);

  // Criteria built triangle
  const criteriaBuilt: TriangleVertices | null =
    criteriaMode === 'SSS'
      ? reconstructTriangleSSS(sssSides[0], sssSides[1], sssSides[2], { x: 80, y: 200 }, 20)
      : criteriaMode === 'SAS'
      ? reconstructTriangleSAS(sasParams[0], sasParams[1], sasParams[2], { x: 80, y: 200 }, 20)
      : criteriaMode === 'ASA'
      ? reconstructTriangleASA(asaParams[0], asaParams[1], asaParams[2], { x: 80, y: 200 }, 20)
      : criteriaMode === 'AAS'
      ? reconstructTriangleAAS(aasParams[0], aasParams[1], aasParams[2], { x: 80, y: 200 }, 20)
      : reconstructTriangleRHS(rhsParams[0], rhsParams[1], { x: 95, y: 200 }, 16);

  const ssaOutcome = reconstructTriangleSSA(30, 7, 10, { x: 50, y: 205 }, 16);

  const unlockMissions = async (nextCompleted: string[], customExtra?: Record<string, unknown>) => {
    const dedup = Array.from(new Set(nextCompleted));
    completedMissionsRef.current = dedup;
    setCompletedMissions(dedup);
    const allDone = missions.every((m) => dedup.includes(m.id));
    const nextStatus: ActivitySessionRecord['status'] = allDone ? 'completed' : 'in_progress';
    setStatus(nextStatus);

    await onSaveSession({
      compositeId: `${profileId}::${ACTIVITY_ID}`,
      profileId,
      activityId: ACTIVITY_ID,
      worldId,
      levelId,
      stageType: 'explore',
      currentStepIndex: dedup.length,
      difficulty: 'beginner',
      questionIds: missions.map((m) => m.id),
      selectedAnswers: {},
      resultsByStep: Object.fromEntries(dedup.map((id) => [id, true])),
      hintTiersUsed: {},
      attemptsByStep: {},
      completedMissionIds: dedup,
      customState: {
        activeLab,
        transform,
        testedScaleDemo,
        alignedOnce,
        visitedCriteria,
        testedAAA,
        testedSSA,
        ...customExtra,
      },
      completionEventId,
      activityType: 'geometric-construction',
      status: nextStatus,
      startedAt,
      updatedAt: new Date().toISOString(),
    });

    if (allDone && status !== 'completed') {
      const outcome = await onCompleteActivity({
        completionEventId,
        profileId,
        worldId,
        levelId,
        activityId: ACTIVITY_ID,
        conceptId: 'rigid-transformations',
        activityType: 'geometric-construction',
        difficulty: 1,
        correctAnswers: missions.length,
        incorrectAnswers: 0,
        attempts: missions.length,
        status: 'completed',
        completedAt: new Date().toISOString(),
      });
      setRewardBanner(
        outcome.duplicateEvent
          ? 'All 3 Explore Congruence Laboratories mastered!'
          : `All 3 Explore Labs Complete! Earned +${outcome.rewards.xpEarned} XP & +${outcome.rewards.coinsEarned} Coins.`
      );
    }
  };

  const handleUpdateTransform = (nextT: RigidTransformSpec) => {
    setTransform(nextT);
    const check = validateSuperpositionOverlap(targetTri, baseMovableTri, nextT, 14);
    const nowAligned = alignedOnce || check.aligned;
    if (check.aligned && !alignedOnce) setAlignedOnce(true);
    const nextCompleted = [...completedMissionsRef.current];
    if (nowAligned && testedScaleDemo && !nextCompleted.includes('s7-exp-superposition')) {
      nextCompleted.push('s7-exp-superposition');
    }
    void unlockMissions(nextCompleted, { transform: nextT, alignedOnce: nowAligned });
  };

  const renderPoints = (v: TriangleVertices) => `${v.a.x},${v.a.y} ${v.b.x},${v.b.y} ${v.c.x},${v.c.y}`;

  return (
    <div className="space-y-6">
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[var(--text-primary)]">
            <Compass className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="text-lg font-bold">Stage 07 Explore — Interactive Congruence Laboratories</h2>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-[var(--text-secondary)]">
            {completedMissions.length} / {missions.length} Missions Complete
          </span>
        </div>

        {(() => {
          const nextMission = missions.find((m) => !completedMissions.includes(m.id));
          if (!isFullAdventure && nextMission) {
            return (
              <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] p-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--accent-primary)]">
                    Next Mission ({completedMissions.length}/{missions.length} done)
                  </p>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{nextMission.title}</p>
                </div>
                {activeLab !== nextMission.labId ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setActiveLab(nextMission.labId)}
                  >
                    Open Lab
                  </Button>
                ) : null}
              </div>
            );
          }
          return null;
        })()}

        <ExpandableSection
          title={`Switch Congruence Laboratory (${missions.length} missions)`}
          summary={`Current: ${missions.find((m) => m.labId === activeLab)?.title ?? activeLab}`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {missions.map((m) => {
              const done = completedMissions.includes(m.id);
              const active = activeLab === m.labId;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveLab(m.labId)}
                  className={`min-h-[56px] rounded-xl border px-3.5 py-2 text-left cursor-pointer transition-colors ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : done
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  <p className="text-xs font-mono-tabular">{done ? '✓ Complete' : 'Explore Mission'}</p>
                  <p className="text-sm font-semibold">{m.title}</p>
                </button>
              );
            })}
          </div>
        </ExpandableSection>
      </Card>

      {rewardBanner ? (
        <Card padding="md" className="border-emerald-500/40 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            <span>{rewardBanner}</span>
          </div>
          <Button variant="primary" onClick={onGoToPractice}>
            Go to Practice Mini-Games
          </Button>
        </Card>
      ) : null}

      {activeLab === 'superposition-lab' ? (
        <Card padding="lg" className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-[var(--text-primary)]">
                Lab 1: Rigid Superposition vs. Non-Congruent Scaling
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Align the green movable triangle onto dashed target △ABC using rigid motions, AND test the non-congruent scale slider to verify scaling breaks congruence.
              </p>
            </div>
            <ReadAloudButton
              text="Use translation, rotation, and mirror flip to align the movable triangle on top of triangle ABC. Then test the separate scale factor slider to see why scaling breaks congruence."
              enabled={ttsEnabled}
              rate={ttsRate}
              label="Read Lab"
            />
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
            <svg viewBox="0 0 360 250" className="w-full h-auto max-h-[260px] mx-auto">
              <polygon
                points={renderPoints(targetTri)}
                fill="rgba(99,102,241,0.1)"
                stroke="#4338ca"
                strokeWidth={2.5}
                strokeDasharray="6 4"
              />
              <text x={targetTri.a.x - 12} y={targetTri.a.y + 10} className="fill-indigo-700 text-xs font-bold">A</text>
              <text x={targetTri.b.x + 8} y={targetTri.b.y + 10} className="fill-indigo-700 text-xs font-bold">B</text>
              <text x={targetTri.c.x - 10} y={targetTri.c.y - 8} className="fill-indigo-700 text-xs font-bold">C</text>

              {scaleDemoFactor === 1 ? (
                <polygon
                  points={renderPoints(superResult.transformedVertices)}
                  fill="rgba(16,185,129,0.22)"
                  stroke="#047857"
                  strokeWidth={2.5}
                />
              ) : (
                <polygon
                  points={renderPoints(scaledCounterTri)}
                  fill="rgba(217,119,6,0.18)"
                  stroke="#b45309"
                  strokeWidth={2.5}
                />
              )}
            </svg>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] p-4">
              <p className="text-xs font-semibold uppercase text-[var(--text-muted)]">
                Rigid Motion Controls (Congruent Moves)
              </p>
              <RangeSlider
                id="sup-dx"
                label="Translate X (dx)"
                min={-140}
                max={140}
                step={5}
                value={transform.dx}
                valueLabel={`${transform.dx} px`}
                onChange={(v) => handleUpdateTransform({ ...transform, dx: v })}
              />
              <RangeSlider
                id="sup-dy"
                label="Translate Y (dy)"
                min={-100}
                max={100}
                step={5}
                value={transform.dy}
                valueLabel={`${transform.dy} px`}
                onChange={(v) => handleUpdateTransform({ ...transform, dy: v })}
              />
              <RangeSlider
                id="sup-rot"
                label="Rotate"
                min={-180}
                max={180}
                step={5}
                value={transform.rotationDeg}
                valueLabel={`${transform.rotationDeg}°`}
                onChange={(v) => handleUpdateTransform({ ...transform, rotationDeg: v })}
              />
              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  variant={transform.reflectX ? 'primary' : 'secondary'}
                  onClick={() => handleUpdateTransform({ ...transform, reflectX: !transform.reflectX })}
                >
                  {transform.reflectX ? 'Mirror Flip: ON' : 'Mirror Flip: OFF'}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => handleUpdateTransform({ dx: 0, dy: 0, rotationDeg: 0, reflectX: false })}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Reset</span>
                </Button>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                {superResult.aligned || alignedOnce
                  ? '✓ Rigid alignment verified! Side lengths stayed 3, 4, 5.'
                  : superResult.feedback}
              </p>
            </div>

            <div className="space-y-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
              <p className="text-xs font-semibold uppercase text-amber-800 dark:text-amber-200">
                Counterexample: Scaling Breaks Congruence!
              </p>
              <RangeSlider
                id="sup-scale-demo"
                label="Scale Factor (k)"
                min={0.6}
                max={1.6}
                step={0.1}
                value={scaleDemoFactor}
                valueLabel={`×${scaleDemoFactor.toFixed(1)}`}
                onChange={(val) => {
                  setScaleDemoFactor(val);
                  const tested = testedScaleDemo || Math.abs(val - 1) > 0.05;
                  if (tested && !testedScaleDemo) setTestedScaleDemo(true);
                  const nextComp = [...completedMissionsRef.current];
                  if (alignedOnce && tested && !nextComp.includes('s7-exp-superposition')) {
                    nextComp.push('s7-exp-superposition');
                  }
                  void unlockMissions(nextComp, { testedScaleDemo: tested });
                }}
              />
              <p className="text-sm text-[var(--text-secondary)]">
                {Math.abs(scaleDemoFactor - 1) > 0.05
                  ? `Scale ×${scaleDemoFactor.toFixed(1)}: Angles stay 90°-37°-53°, but side lengths multiplied by ${scaleDemoFactor.toFixed(1)} → SIMILAR, NOT Congruent!`
                  : 'Drag k away from 1.0 to see how dilation preserves angles while breaking size congruence.'}
              </p>
              {scaleDemoFactor !== 1 ? (
                <Button variant="secondary" size="sm" onClick={() => setScaleDemoFactor(1)}>
                  Return to Rigid Scale (1.0)
                </Button>
              ) : null}
            </div>
          </div>
        </Card>
      ) : null}

      {activeLab === 'criteria-lab' ? (
        <Card padding="lg" className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-[var(--text-primary)]">
                Lab 2: Congruence Criteria Builder (SSS · SAS · ASA · AAS · RHS)
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Inspect at least 3 valid congruence modes and vary the measurements — each valid rule locks one unique rigid triangle.
              </p>
            </div>
            <ReadAloudButton
              text="Choose SSS, SAS, ASA, AAS, or RHS and adjust measurements to observe how each valid criterion uniquely locks the triangle."
              enabled={ttsEnabled}
              rate={ttsRate}
              label="Read Lab"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(['SSS', 'SAS', 'ASA', 'AAS', 'RHS'] as CriteriaBuilderMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setCriteriaMode(mode);
                  const nextVisited = Array.from(new Set([...visitedCriteria, mode]));
                  setVisitedCriteria(nextVisited);
                  const nextComp = [...completedMissionsRef.current];
                  if (nextVisited.length >= 3 && !nextComp.includes('s7-exp-criteria')) {
                    nextComp.push('s7-exp-criteria');
                  }
                  void unlockMissions(nextComp, { visitedCriteria: nextVisited });
                }}
                className={`min-h-[44px] rounded-lg border px-4 text-sm font-semibold cursor-pointer ${
                  criteriaMode === mode
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                {visitedCriteria.includes(mode) ? '✓ ' : ''}
                {mode}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
              <svg viewBox="0 0 320 240" className="w-full h-auto max-h-[250px] mx-auto">
                {criteriaBuilt ? (
                  <>
                    <polygon
                      points={renderPoints(criteriaBuilt)}
                      fill="rgba(20,184,166,0.16)"
                      stroke="#0f766e"
                      strokeWidth={2.5}
                    />
                    <text x={criteriaBuilt.a.x - 10} y={criteriaBuilt.a.y + 12} className="text-xs font-bold fill-slate-800 dark:fill-slate-100">A</text>
                    <text x={criteriaBuilt.b.x + 8} y={criteriaBuilt.b.y + 12} className="text-xs font-bold fill-slate-800 dark:fill-slate-100">B</text>
                    <text x={criteriaBuilt.c.x} y={criteriaBuilt.c.y - 10} textAnchor="middle" className="text-xs font-bold fill-slate-800 dark:fill-slate-100">C</text>
                  </>
                ) : (
                  <text x={160} y={120} textAnchor="middle" className="text-sm fill-rose-600 font-semibold">
                    Sides violate Triangle Inequality / Angle sum ≥ 180°
                  </text>
                )}
              </svg>
            </div>

            <div className="space-y-3">
              {criteriaMode === 'SSS' ? (
                <>
                  <RangeSlider id="c-sss-1" label="Side AB" min={3} max={10} step={0.5} value={sssSides[0]} valueLabel={`${sssSides[0]}`} onChange={(v) => setSssSides([v, sssSides[1], sssSides[2]])} />
                  <RangeSlider id="c-sss-2" label="Side BC" min={3} max={10} step={0.5} value={sssSides[1]} valueLabel={`${sssSides[1]}`} onChange={(v) => setSssSides([sssSides[0], v, sssSides[2]])} />
                  <RangeSlider id="c-sss-3" label="Side CA" min={3} max={10} step={0.5} value={sssSides[2]} valueLabel={`${sssSides[2]}`} onChange={(v) => setSssSides([sssSides[0], sssSides[1], v])} />
                </>
              ) : null}
              {criteriaMode === 'SAS' ? (
                <>
                  <RangeSlider id="c-sas-1" label="Side AB" min={3} max={9} step={0.5} value={sasParams[0]} valueLabel={`${sasParams[0]}`} onChange={(v) => setSasParams([v, sasParams[1], sasParams[2]])} />
                  <RangeSlider id="c-sas-2" label="Included ∠A" min={25} max={130} step={5} value={sasParams[1]} valueLabel={`${sasParams[1]}°`} onChange={(v) => setSasParams([sasParams[0], v, sasParams[2]])} />
                  <RangeSlider id="c-sas-3" label="Side AC" min={3} max={9} step={0.5} value={sasParams[2]} valueLabel={`${sasParams[2]}`} onChange={(v) => setSasParams([sasParams[0], sasParams[1], v])} />
                </>
              ) : null}
              {criteriaMode === 'ASA' ? (
                <>
                  <RangeSlider id="c-asa-1" label="∠A" min={25} max={90} step={5} value={asaParams[0]} valueLabel={`${asaParams[0]}°`} onChange={(v) => setAsaParams([v, asaParams[1], asaParams[2]])} />
                  <RangeSlider id="c-asa-2" label="Included Side AB" min={4} max={10} step={0.5} value={asaParams[1]} valueLabel={`${asaParams[1]}`} onChange={(v) => setAsaParams([asaParams[0], v, asaParams[2]])} />
                  <RangeSlider id="c-asa-3" label="∠B" min={25} max={85} step={5} value={asaParams[2]} valueLabel={`${asaParams[2]}°`} onChange={(v) => setAsaParams([asaParams[0], asaParams[1], v])} />
                </>
              ) : null}
              {criteriaMode === 'AAS' ? (
                <>
                  <RangeSlider id="c-aas-1" label="∠A" min={25} max={85} step={5} value={aasParams[0]} valueLabel={`${aasParams[0]}°`} onChange={(v) => setAasParams([v, aasParams[1], aasParams[2]])} />
                  <RangeSlider id="c-aas-2" label="∠B" min={25} max={85} step={5} value={aasParams[1]} valueLabel={`${aasParams[1]}°`} onChange={(v) => setAasParams([aasParams[0], v, aasParams[2]])} />
                  <RangeSlider id="c-aas-3" label="Non-included BC" min={3} max={9} step={0.5} value={aasParams[2]} valueLabel={`${aasParams[2]}`} onChange={(v) => setAasParams([aasParams[0], aasParams[1], v])} />
                </>
              ) : null}
              {criteriaMode === 'RHS' ? (
                <>
                  <RangeSlider id="c-rhs-1" label="Hypotenuse BC" min={6} max={13} step={0.5} value={rhsParams[0]} valueLabel={`${rhsParams[0]}`} onChange={(v) => setRhsParams([v, Math.min(rhsParams[1], v - 1)])} />
                  <RangeSlider id="c-rhs-2" label="Leg AB" min={3} max={11} step={0.5} value={rhsParams[1]} valueLabel={`${rhsParams[1]}`} onChange={(v) => setRhsParams([Math.max(rhsParams[0], v + 1), v])} />
                </>
              ) : null}

              {criteriaBuilt ? (
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-xs font-mono-tabular text-[var(--text-secondary)]">
                  {(() => {
                    const m = getTriangleSideAngleMetrics(criteriaBuilt);
                    const s = criteriaMode === 'RHS' ? 16 : 20;
                    return `Unique triangle locked! Sides: ${(m.sides[0] / s).toFixed(1)}, ${(
                      m.sides[1] / s
                    ).toFixed(1)}, ${(m.sides[2] / s).toFixed(1)} · Angles: ${Math.round(
                      m.angles[0]
                    )}°, ${Math.round(m.angles[1])}°, ${Math.round(m.angles[2])}°`;
                  })()}
                </div>
              ) : null}
            </div>
          </div>
        </Card>
      ) : null}

      {activeLab === 'insufficient-lab' ? (
        <Card padding="lg" className="space-y-6">
          <div>
            <h3 className="text-xl font-bold text-[var(--text-primary)]">
              Lab 3: Why AAA &amp; SSA Are Insufficient for Congruence
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Explore BOTH traps below: drag AAA scaling to see infinitely many non-congruent sizes, and switch between the two non-congruent SSA triangles!
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* AAA Trap */}
            <div className="rounded-xl border border-[var(--border-subtle)] p-4 space-y-3">
              <p className="text-sm font-bold text-[var(--text-primary)]">
                Trap 1: AAA (Equal Angles 37°–53°–90°, Different Sizes)
              </p>
              <svg viewBox="0 0 280 210" className="w-full h-auto max-h-[200px] bg-[var(--bg-subtle)] rounded-lg">
                <polygon
                  points={renderPoints(CONGRUENCE_PRESETS['right-345'])}
                  fill="none"
                  stroke="#4338ca"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                />
                <polygon
                  points={renderPoints(scaleTriangleAroundCentroid(CONGRUENCE_PRESETS['right-345'], aaaScale))}
                  fill="rgba(217,119,6,0.16)"
                  stroke="#b45309"
                  strokeWidth={2.5}
                />
              </svg>
              <RangeSlider
                id="aaa-scale-slider"
                label="AAA Triangle Scale"
                min={0.6}
                max={1.6}
                step={0.1}
                value={aaaScale}
                valueLabel={`×${aaaScale.toFixed(1)}`}
                onChange={(v) => {
                  setAaaScale(v);
                  if (!testedAAA) setTestedAAA(true);
                  const nextComp = [...completedMissionsRef.current];
                  if (testedSSA && !nextComp.includes('s7-exp-insufficient')) {
                    nextComp.push('s7-exp-insufficient');
                  }
                  void unlockMissions(nextComp, { testedAAA: true });
                }}
              />
              <p className="text-xs text-[var(--text-secondary)]">
                Angles remain 37°–53°–90° at every scale, so AAA does NOT prove congruence!
              </p>
            </div>

            {/* SSA Ambiguous Trap */}
            <div className="rounded-xl border border-[var(--border-subtle)] p-4 space-y-3">
              <p className="text-sm font-bold text-[var(--text-primary)]">
                Trap 2: SSA Ambiguous Hinge (∠A=30°, b=10, a=7)
              </p>
              <svg viewBox="0 0 300 220" className="w-full h-auto max-h-[200px] bg-[var(--bg-subtle)] rounded-lg">
                {ssaOutcome.solutions.map((sol, idx) => (
                  <polygon
                    key={idx}
                    points={renderPoints(sol)}
                    fill={idx === ssaChoice ? 'rgba(15,118,110,0.2)' : 'none'}
                    stroke={idx === ssaChoice ? '#0f766e' : '#94a3b8'}
                    strokeWidth={idx === ssaChoice ? 2.5 : 1.5}
                    strokeDasharray={idx === ssaChoice ? undefined : '4 4'}
                  />
                ))}
              </svg>
              <div className="flex flex-wrap gap-2">
                {([0, 1] as const).map((idx) => (
                  <Button
                    key={idx}
                    variant={ssaChoice === idx ? 'primary' : 'secondary'}
                    onClick={() => {
                      setSsaChoice(idx);
                      if (!testedSSA) setTestedSSA(true);
                      const nextComp = [...completedMissionsRef.current];
                      if (testedAAA && !nextComp.includes('s7-exp-insufficient')) {
                        nextComp.push('s7-exp-insufficient');
                      }
                      void unlockMissions(nextComp, { testedSSA: true });
                    }}
                  >
                    Solution {idx + 1} (AB ≈ {ssaOutcome.thirdSideUnits[idx]?.toFixed(2)})
                  </Button>
                ))}
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{ssaOutcome.reason}</p>
            </div>
          </div>
        </Card>
      ) : null}
    </div>
  );
};
