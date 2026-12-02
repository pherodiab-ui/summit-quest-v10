import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Compass } from 'lucide-react';
import { getTriangleSideAngleMetrics } from '../../algorithms/congruenceMath';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import {
  areTrianglesSimilar,
  checkAASimilarity,
  checkSASSimilarity,
  checkSSSimilarity,
  computeParallelSplitGeometry,
  computeScaledPerimeterAndArea,
  scaleTriangleByFactor,
  stretchTriangleNonUniform,
} from '../../algorithms/similarityMath';
import {
  SIMILARITY_EXPLORE_MISSIONS,
  SIMILARITY_PRESETS,
} from '../../constants/similarityContent';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  TriangleVertices,
  WorldId,
} from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExpandableSection } from '../ui/ExpandableSection';
import { RangeSlider } from '../ui/RangeSlider';
import { ReadAloudButton } from '../ui/ReadAloudButton';
import { SvgSimilarityDiagram } from './SvgSimilarityDiagram';

export interface ExploreSimilarityLabProps {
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

type SimilarityLabId =
  | 'similarity-transform-lab'
  | 'similarity-criteria-lab'
  | 'parallel-line-lab'
  | 'area-scaling-lab';

const ACTIVITY_ID = 'mm-08-explore-missions';

function makeEventId(profileId: string): string {
  return `evt-${profileId}-${ACTIVITY_ID}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export const ExploreSimilarityLab: React.FC<ExploreSimilarityLabProps> = ({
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
  const missions = SIMILARITY_EXPLORE_MISSIONS;
  const savedCustom = (existingSession?.customState ?? {}) as Record<string, unknown>;

  const [activeLab, setActiveLab] = useState<SimilarityLabId>(
    (savedCustom.activeLab as SimilarityLabId) ?? 'similarity-transform-lab'
  );
  const [completedMissions, setCompletedMissions] = useState<string[]>(
    existingSession?.completedMissionIds ?? []
  );
  const completedRef = useRef<string[]>(completedMissions);
  useEffect(() => {
    completedRef.current = completedMissions;
  }, [completedMissions]);

  // Lab 1: Uniform Scale vs Non-uniform stretch
  const [kx, setKx] = useState<number>(1.5);
  const [ky, setKy] = useState<number>(1.5);
  const [testedUniform, setTestedUniform] = useState<boolean>(Boolean(savedCustom.testedUniform));
  const [testedStretch, setTestedStretch] = useState<boolean>(Boolean(savedCustom.testedStretch));

  // Lab 2: AA / SAS / SSS / SSA Trap
  const [criteriaChoice, setCriteriaChoice] = useState<'AA' | 'SAS' | 'SSS' | 'SSA'>('AA');
  const [visitedCriteria, setVisitedCriteria] = useState<string[]>(
    (savedCustom.visitedCriteria as string[]) ?? ['AA']
  );

  // Lab 3: Parallel line split vs tilt
  const [splitT, setSplitT] = useState<number>(0.4);
  const [tilted, setTilted] = useState<boolean>(false);
  const [testedParallel, setTestedParallel] = useState<boolean>(Boolean(savedCustom.testedParallel));
  const [testedTilt, setTestedTilt] = useState<boolean>(Boolean(savedCustom.testedTilt));

  // Lab 4: Area scaling k vs k^2
  const [areaK, setAreaK] = useState<number>(2);
  const [testedAreaKs, setTestedAreaKs] = useState<number[]>(
    (savedCustom.testedAreaKs as number[]) ?? [2]
  );

  const [completionEventId] = useState<string>(
    existingSession?.completionEventId ?? makeEventId(profileId)
  );
  const [startedAt] = useState<string>(existingSession?.startedAt ?? new Date().toISOString());
  const [status, setStatus] = useState<ActivitySessionRecord['status']>(
    existingSession?.status ?? 'in_progress'
  );
  const [rewardBanner, setRewardBanner] = useState<string | null>(null);

  const unlockMissions = async (nextCompleted: string[], customExtra?: Record<string, unknown>) => {
    const dedup = Array.from(new Set(nextCompleted));
    completedRef.current = dedup;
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
        testedUniform,
        testedStretch,
        visitedCriteria,
        testedParallel,
        testedTilt,
        testedAreaKs,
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
        conceptId: 'similarity-definition',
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
          ? 'All 4 Explore Similarity Laboratories mastered!'
          : `All 4 Explore Labs Complete! Earned +${outcome.rewards.xpEarned} XP & +${outcome.rewards.coinsEarned} Coins.`
      );
    }
  };

  const baseTri = SIMILARITY_PRESETS.tri345;
  const transformedTri: TriangleVertices =
    stretchTriangleNonUniform(baseTri, kx, ky) ?? scaleTriangleByFactor(baseTri, 1) ?? baseTri;
  const simOutcome = areTrianglesSimilar(baseTri, transformedTri);
  const baseMetrics = getTriangleSideAngleMetrics(baseTri);
  const transMetrics = getTriangleSideAngleMetrics(transformedTri);
  const poly = (v: TriangleVertices) => `${v.a.x},${v.a.y} ${v.b.x},${v.b.y} ${v.c.x},${v.c.y}`;

  const parallelSplitRes = computeParallelSplitGeometry(
    SIMILARITY_PRESETS.parallelHost,
    splitT,
    tilted ? 0.14 : 0
  );
  const areaMetrics = computeScaledPerimeterAndArea(12, 6, areaK);

  const handleLab1Change = (nextKx: number, nextKy: number) => {
    setKx(nextKx);
    setKy(nextKy);
    const isUniform = Math.abs(nextKx - nextKy) <= 0.02 && Math.abs(nextKx - 1) > 0.1;
    const isStretch = Math.abs(nextKx - nextKy) >= 0.2;
    const nextU = testedUniform || isUniform;
    const nextS = testedStretch || isStretch;
    if (nextU && !testedUniform) setTestedUniform(true);
    if (nextS && !testedStretch) setTestedStretch(true);

    const nextComp = [...completedRef.current];
    if (nextU && nextS && !nextComp.includes('sim-explore-01-transform')) {
      nextComp.push('sim-explore-01-transform');
    }
    void unlockMissions(nextComp, { testedUniform: nextU, testedStretch: nextS });
  };

  return (
    <div className="space-y-6">
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[var(--text-primary)]">
            <Compass className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="text-lg font-bold">Stage 08 Explore — Interactive Similarity Laboratories</h2>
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
          title={`Switch Similarity Laboratory (${missions.length} missions)`}
          summary={`Current: ${missions.find((m) => m.labId === activeLab)?.title ?? activeLab}`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {missions.map((m) => {
              const done = completedMissions.includes(m.id);
              const active = activeLab === m.labId;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveLab(m.labId)}
                  className={`min-h-[56px] rounded-xl border px-3 py-2 text-left cursor-pointer transition-colors ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : done
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  <p className="text-xs font-mono-tabular">{done ? '✓ Complete' : 'Explore Mission'}</p>
                  <p className="text-xs font-semibold">{m.title}</p>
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

      {activeLab === 'similarity-transform-lab' ? (
        <Card padding="lg" className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-[var(--text-primary)]">
                Lab 1: Uniform Scaling vs. Non-Uniform Stretch
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Try BOTH equal scaling (e.g., kx = ky = 1.5) and a non-uniform stretch (e.g., kx = 1.8, ky = 1.0) to see how angles behave!
              </p>
            </div>
            <ReadAloudButton
              text="Compare uniform scaling against non-uniform stretching. Notice that uniform scaling keeps every angle locked, while stretching one axis distorts angles and breaks similarity."
              enabled={ttsEnabled}
              rate={ttsRate}
              label="Read Lab"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 space-y-2">
              <svg viewBox="0 0 280 230" className="w-full h-auto max-h-[220px]">
                <polygon points={poly(baseTri)} fill="rgba(99,102,241,0.12)" stroke="#4338ca" strokeWidth={2} strokeDasharray="5 4" />
                <polygon
                  points={poly(transformedTri)}
                  fill={simOutcome.similar ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)'}
                  stroke={simOutcome.similar ? '#047857' : '#b45309'}
                  strokeWidth={2.5}
                />
              </svg>
              <p className="text-xs font-mono-tabular text-[var(--text-secondary)]">
                Base Angles: {baseMetrics.angles.map((a) => `${a.toFixed(0)}°`).join(', ')} · Image Angles:{' '}
                {transMetrics.angles.map((a) => `${a.toFixed(0)}°`).join(', ')}
              </p>
            </div>

            <div className="space-y-4">
              <RangeSlider
                id="lab1-kx"
                label="Horizontal Scale (kx)"
                min={0.6}
                max={2.0}
                step={0.1}
                value={kx}
                valueLabel={`${kx.toFixed(1)}×`}
                onChange={(nextKx) => handleLab1Change(nextKx, ky)}
              />
              <RangeSlider
                id="lab1-ky"
                label="Vertical Scale (ky)"
                min={0.6}
                max={2.0}
                step={0.1}
                value={ky}
                valueLabel={`${ky.toFixed(1)}×`}
                onChange={(nextKy) => handleLab1Change(kx, nextKy)}
              />
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={() => handleLab1Change(1.5, 1.5)}>
                  Preset Uniform (1.5×, 1.5×)
                </Button>
                <Button variant="secondary" size="sm" onClick={() => handleLab1Change(1.8, 0.9)}>
                  Preset Stretch Trap (1.8×, 0.9×)
                </Button>
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {simOutcome.similar
                  ? `✓ SIMILAR! Angles preserved and scale factor k = ${simOutcome.scaleFactor?.toFixed(2)}.`
                  : '✕ NOT SIMILAR! Non-uniform stretch distorted the angles.'}
              </p>
            </div>
          </div>
        </Card>
      ) : null}

      {activeLab === 'similarity-criteria-lab' ? (
        <Card padding="lg" className="space-y-5">
          <div>
            <h3 className="text-xl font-bold text-[var(--text-primary)]">
              Lab 2: Similarity Criteria vs. SSA Counterexample
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Inspect AA, SAS, SSS, and the SSA Trap below to complete this mission.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['AA', 'SAS', 'SSS', 'SSA'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setCriteriaChoice(mode);
                  const nextVisited = Array.from(new Set([...visitedCriteria, mode]));
                  setVisitedCriteria(nextVisited);
                  const nextComp = [...completedRef.current];
                  if (
                    nextVisited.includes('SSA') &&
                    nextVisited.filter((m) => m !== 'SSA').length >= 2 &&
                    !nextComp.includes('sim-explore-02-criteria')
                  ) {
                    nextComp.push('sim-explore-02-criteria');
                  }
                  void unlockMissions(nextComp, { visitedCriteria: nextVisited });
                }}
                className={`min-h-[44px] rounded-lg border px-4 text-sm font-semibold cursor-pointer ${
                  criteriaChoice === mode
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                {visitedCriteria.includes(mode) ? '✓ ' : ''}
                {mode === 'SSA' ? 'SSA Trap' : `${mode} Similarity`}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-sm text-[var(--text-primary)]">
            {criteriaChoice === 'AA' ? checkAASimilarity([50, 60], [50, 70]).reason : null}
            {criteriaChoice === 'SAS' ? checkSASSimilarity(6, 42, 9, 4, 42, 6).reason : null}
            {criteriaChoice === 'SSS' ? checkSSSimilarity([4, 5, 6], [6, 7.5, 9]).reason : null}
            {criteriaChoice === 'SSA'
              ? 'SSA Trap: Two proportional sides (6 & 8 vs. 9 & 12) with a NON-included 35° angle can still swing into two non-similar shapes → Insufficient!'
              : null}
          </div>
        </Card>
      ) : null}

      {activeLab === 'parallel-line-lab' ? (
        <Card padding="lg" className="space-y-5">
          <div>
            <h3 className="text-xl font-bold text-[var(--text-primary)]">
              Lab 3: Parallel Cut (DE ∥ BC) vs. Tilted Cut
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Slide D along AB while DE stays parallel, then toggle "Tilt Segment" to observe how AD/DB ≠ AE/EC breaks similarity.
            </p>
          </div>

          <SvgSimilarityDiagram
            spec={{
              mode: 'parallel-split',
              primary: { vertices: SIMILARITY_PRESETS.parallelHost, vertexLabels: ['A', 'B', 'C'] },
              parallelSplit: {
                vertices: SIMILARITY_PRESETS.parallelHost,
                splitRatioT: splitT,
                nonParallelDelta: tilted ? 0.14 : 0,
                vertexLabels: ['A', 'B', 'C'],
                cutLabels: ['D', 'E'],
                showParallelArrows: !tilted,
                segmentLabels: {
                  ad: `AD/DB=${parallelSplitRes.ratioADtoDB.toFixed(2)}`,
                  ae: `AE/EC=${parallelSplitRes.ratioAEtoEC.toFixed(2)}`,
                },
              },
              caption: tilted
                ? 'Tilted DE is NOT parallel to BC: AD/DB ≠ AE/EC!'
                : 'DE ∥ BC locks △ADE ~ △ABC (AA) and AD/DB = AE/EC!',
            }}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <RangeSlider
              id="lab3-split"
              label="Position along AB (t = AD/AB)"
              min={0.2}
              max={0.75}
              step={0.05}
              value={splitT}
              valueLabel={`${(splitT * 100).toFixed(0)}%`}
              onChange={(val) => {
                setSplitT(val);
                const nextP = testedParallel || !tilted;
                if (nextP && !testedParallel) setTestedParallel(true);
                const nextComp = [...completedRef.current];
                if (nextP && testedTilt && !nextComp.includes('sim-explore-03-parallel')) {
                  nextComp.push('sim-explore-03-parallel');
                }
                void unlockMissions(nextComp, { testedParallel: nextP });
              }}
            />
            <div className="flex items-end">
              <Button
                variant={tilted ? 'primary' : 'secondary'}
                onClick={() => {
                  const nextTilted = !tilted;
                  setTilted(nextTilted);
                  const nextT = testedTilt || nextTilted;
                  const nextP = testedParallel || !nextTilted;
                  if (nextT && !testedTilt) setTestedTilt(true);
                  if (nextP && !testedParallel) setTestedParallel(true);
                  const nextComp = [...completedRef.current];
                  if (nextP && nextT && !nextComp.includes('sim-explore-03-parallel')) {
                    nextComp.push('sim-explore-03-parallel');
                  }
                  void unlockMissions(nextComp, { testedParallel: nextP, testedTilt: nextT });
                }}
              >
                {tilted ? 'Restore Parallel (DE ∥ BC)' : 'Tilt Segment (Break Parallel)'}
              </Button>
            </div>
          </div>
        </Card>
      ) : null}

      {activeLab === 'area-scaling-lab' ? (
        <Card padding="lg" className="space-y-5">
          <div>
            <h3 className="text-xl font-bold text-[var(--text-primary)]">
              Lab 4: Why Perimeter Scales by k &amp; Area Scales by k²
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Test at least k = 2 and k = 3 to watch perimeter grow linearly (k×) while area tiles grow quadratically (k²×).
            </p>
          </div>

          <SvgSimilarityDiagram
            spec={{
              mode: 'area-grid',
              primary: { vertices: SIMILARITY_PRESETS.tri345 },
              areaGrid: {
                k: areaK,
                unitLabel: `Perimeter ×${areaK} · Area ×${areaK * areaK}`,
              },
            }}
          />

          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4].map((kVal) => (
              <Button
                key={kVal}
                variant={areaK === kVal ? 'primary' : 'secondary'}
                onClick={() => {
                  setAreaK(kVal);
                  const nextKs = Array.from(new Set([...testedAreaKs, kVal]));
                  setTestedAreaKs(nextKs);
                  const nextComp = [...completedRef.current];
                  if (nextKs.includes(2) && nextKs.includes(3) && !nextComp.includes('sim-explore-04-area')) {
                    nextComp.push('sim-explore-04-area');
                  }
                  void unlockMissions(nextComp, { testedAreaKs: nextKs });
                }}
              >
                k = {kVal}
              </Button>
            ))}
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-sm font-mono-tabular text-[var(--text-primary)]">
            Base P = 12, A = 6 → At k = {areaK}: Perimeter = {areaMetrics.scaledPerimeter} ({areaMetrics.perimeterRatio}×), Area ={' '}
            {areaMetrics.scaledArea} ({areaMetrics.areaRatio}× = {areaK}²)
          </div>
        </Card>
      ) : null}
    </div>
  );
};
