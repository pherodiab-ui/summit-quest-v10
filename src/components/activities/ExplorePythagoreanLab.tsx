import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Compass } from 'lucide-react';
import {
  calculateHypotenuse,
  calculateMissingLeg,
  classifyTriangleBySquaredSides,
  computeCoordinateDistance,
  computeRectangleDiagonal,
  formatCleanNumber,
} from '../../algorithms/pythagoreanMath';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import { PYTHAGOREAN_EXPLORE_MISSIONS } from '../../constants/pythagoreanContent';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  WorldId,
} from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExpandableSection } from '../ui/ExpandableSection';
import { RangeSlider } from '../ui/RangeSlider';
import { ReadAloudButton } from '../ui/ReadAloudButton';
import { SvgPythagoreanDiagram } from './SvgPythagoreanDiagram';

export interface ExplorePythagoreanLabProps {
  profileId: string;
  worldId: WorldId;
  levelId: string;
  existingSession?: ActivitySessionRecord;
  ttsEnabled: boolean;
  ttsRate: number;
  reducedMotion: boolean;
  onSaveSession: (session: ActivitySessionRecord) => Promise<void>;
  onCompleteActivity: (
    event: ActivityCompletionEvent,
    options?: CompletionExecutionOptions
  ) => Promise<ActivityCompletionOutcome>;
  onGoToPractice: () => void;
  isFullAdventure?: boolean;
}

type PythagoreanLabId =
  | 'pythagorean-area-lab'
  | 'right-triangle-lab'
  | 'converse-lab'
  | 'distance-diagonal-lab';

const ACTIVITY_ID = 'mm-09-explore-missions';

function makeEventId(profileId: string): string {
  return `evt-${profileId}-${ACTIVITY_ID}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export const ExplorePythagoreanLab: React.FC<ExplorePythagoreanLabProps> = ({
  profileId,
  worldId,
  levelId,
  existingSession,
  ttsEnabled,
  ttsRate,
  reducedMotion,
  onSaveSession,
  onCompleteActivity,
  onGoToPractice,
  isFullAdventure = false,
}) => {
  const missions = PYTHAGOREAN_EXPLORE_MISSIONS;
  const savedCustom = (existingSession?.customState ?? {}) as Record<string, unknown>;

  const [activeLab, setActiveLab] = useState<PythagoreanLabId>(
    (savedCustom.activeLab as PythagoreanLabId) ?? 'pythagorean-area-lab'
  );
  const [completedMissions, setCompletedMissions] = useState<string[]>(
    existingSession?.completedMissionIds ?? []
  );
  const completedRef = useRef<string[]>(completedMissions);
  useEffect(() => {
    completedRef.current = completedMissions;
  }, [completedMissions]);

  const [areaA, setAreaA] = useState<number>(3);
  const [areaB, setAreaB] = useState<number>(4);
  const [showRearrange, setShowRearrange] = useState<boolean>(Boolean(savedCustom.showRearrange));
  const [adjustedAreaSides, setAdjustedAreaSides] = useState<boolean>(
    Boolean(savedCustom.adjustedAreaSides)
  );

  const [solveMode, setSolveMode] = useState<'hypotenuse' | 'missing-leg'>('hypotenuse');
  const [legAInput, setLegAInput] = useState<number>(5);
  const [legBInput, setLegBInput] = useState<number>(12);
  const [hypInput, setHypInput] = useState<number>(13);
  const [testedModes, setTestedModes] = useState<string[]>(
    (savedCustom.testedModes as string[]) ?? ['hypotenuse']
  );

  const [convA, setConvA] = useState<number>(6);
  const [convB, setConvB] = useState<number>(8);
  const [convC, setConvC] = useState<number>(10);
  const [seenConverseKinds, setSeenConverseKinds] = useState<string[]>(
    (savedCustom.seenConverseKinds as string[]) ?? ['right']
  );

  const [distMode, setDistMode] = useState<'coordinate' | 'diagonal'>('coordinate');
  const [x1, setX1] = useState<number>(-2);
  const [y1, setY1] = useState<number>(3);
  const [x2, setX2] = useState<number>(4);
  const [y2, setY2] = useState<number>(11);
  const [rectW, setRectW] = useState<number>(6);
  const [rectH, setRectH] = useState<number>(6);
  const [visitedDistModes, setVisitedDistModes] = useState<string[]>(
    (savedCustom.visitedDistModes as string[]) ?? ['coordinate']
  );

  const [completionEventId] = useState<string>(
    existingSession?.completionEventId ?? makeEventId(profileId)
  );
  const [startedAt] = useState<string>(existingSession?.startedAt ?? new Date().toISOString());
  const [status, setStatus] = useState<ActivitySessionRecord['status']>(
    existingSession?.status ?? 'in_progress'
  );
  const [rewardBanner, setRewardBanner] = useState<string | null>(null);

  const areaResult = calculateHypotenuse(areaA, areaB);
  const solverResult =
    solveMode === 'hypotenuse'
      ? calculateHypotenuse(legAInput, legBInput)
      : calculateMissingLeg(hypInput, legBInput);
  const converseResult = classifyTriangleBySquaredSides(convA, convB, convC);
  const coordDistResult = computeCoordinateDistance({ x: x1, y: y1 }, { x: x2, y: y2 });
  const diagResult = computeRectangleDiagonal(rectW, rectH);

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
        showRearrange,
        adjustedAreaSides,
        testedModes,
        seenConverseKinds,
        visitedDistModes,
        ...customExtra,
      },
      completionEventId,
      activityType: 'geometric-construction',
      status: nextStatus,
      startedAt,
      updatedAt: new Date().toISOString(),
    });

    if (allDone) {
      const outcome = await onCompleteActivity({
        completionEventId,
        profileId,
        worldId,
        levelId,
        activityId: ACTIVITY_ID,
        conceptId: 'pythagorean-theorem',
        activityType: 'geometric-construction',
        difficulty: 1,
        correctAnswers: missions.length,
        incorrectAnswers: 0,
        attempts: missions.length,
        status: 'completed',
        completedAt: new Date().toISOString(),
      });
      if (outcome.ok && !outcome.duplicateEvent) {
        setRewardBanner(
          `All 4 Pythagorean Explore missions complete! Earned +${outcome.rewards.xpEarned} XP and +${outcome.rewards.coinsEarned} Coins.`
        );
      }
    }
  };

  return (
    <div className="space-y-6">
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Compass className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Explore: Pythagorean Theorem Sandbox
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {completedMissions.length}/{missions.length} missions verified · Experiment freely without penalty
              </p>
            </div>
          </div>
          <ReadAloudButton
            text="Explore the Pythagorean area proof, missing leg rearrangement, converse triangle classifier, and coordinate distance labs."
            enabled={ttsEnabled}
            rate={ttsRate}
            label="Read Guide"
          />
        </div>

        {rewardBanner ? (
          <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
            {rewardBanner}
          </div>
        ) : null}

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
          title={`Switch Pythagorean Laboratory (${missions.length} missions)`}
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
                  className={`min-h-[60px] rounded-xl border p-3 text-left text-xs cursor-pointer ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : done
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 font-semibold">
                    <span>{m.title}</span>
                    {done ? <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> : null}
                  </div>
                  <p className="mt-1 opacity-90">{m.targetDescription}</p>
                </button>
              );
            })}
          </div>
        </ExpandableSection>
      </Card>

      {activeLab === 'pythagorean-area-lab' ? (
        <Card padding="lg" className="space-y-4">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            Lab 1 — Area Squares &amp; Visual Proof
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">{missions[0].instruction}</p>

          <SvgPythagoreanDiagram
            spec={{
              mode: 'side-squares',
              legA: areaA,
              legB: areaB,
              hypotenuseC: areaResult.hypotenuse,
              squareDisplay: showRearrange ? 'rearrangement' : 'square-areas',
              labels: {
                areaA: `a²=${areaA * areaA}`,
                areaB: `b²=${areaB * areaB}`,
                areaC: `c²=${areaResult.sumOfSquares}`,
              },
              caption: `a² (${areaA * areaA}) + b² (${areaB * areaB}) = c² (${areaResult.sumOfSquares}) ⇒ c = ${
                areaResult.radical?.formattedExact ?? formatCleanNumber(areaResult.hypotenuse)
              } (≈ ${formatCleanNumber(areaResult.hypotenuse)})`,
            }}
            showRearrangement={showRearrange}
            reducedMotion={reducedMotion}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <RangeSlider
              id="explore-area-a"
              label="Leg a"
              min={2}
              max={10}
              step={1}
              value={areaA}
              valueLabel={`${areaA}`}
              onChange={async (val) => {
                setAreaA(val);
                setAdjustedAreaSides(true);
                const next = showRearrange
                  ? [...completedRef.current, 'pyth-exp-01-area']
                  : completedRef.current;
                await unlockMissions(next, { adjustedAreaSides: true, activeLab });
              }}
            />
            <RangeSlider
              id="explore-area-b"
              label="Leg b"
              min={2}
              max={10}
              step={1}
              value={areaB}
              valueLabel={`${areaB}`}
              onChange={async (val) => {
                setAreaB(val);
                setAdjustedAreaSides(true);
                const next = showRearrange
                  ? [...completedRef.current, 'pyth-exp-01-area']
                  : completedRef.current;
                await unlockMissions(next, { adjustedAreaSides: true, activeLab });
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant={showRearrange ? 'primary' : 'secondary'}
              size="md"
              onClick={async () => {
                const nextShow = !showRearrange;
                setShowRearrange(nextShow);
                const next =
                  adjustedAreaSides || nextShow
                    ? [...completedRef.current, 'pyth-exp-01-area']
                    : completedRef.current;
                await unlockMissions(next, { showRearrange: nextShow, activeLab });
              }}
            >
              {showRearrange ? 'Hide Geometric Rearrangement Proof' : 'Show Geometric Rearrangement Proof'}
            </Button>
            <Button variant="secondary" size="md" onClick={() => setActiveLab('right-triangle-lab')}>
              Next Lab: Missing Side Solver →
            </Button>
          </div>
        </Card>
      ) : null}

      {activeLab === 'right-triangle-lab' ? (
        <Card padding="lg" className="space-y-4">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            Lab 2 — Solve for Hypotenuse or Missing Leg
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">{missions[1].instruction}</p>

          <div className="flex flex-wrap gap-2">
            <Button
              variant={solveMode === 'hypotenuse' ? 'primary' : 'secondary'}
              size="sm"
              onClick={async () => {
                setSolveMode('hypotenuse');
                const nextModes = Array.from(new Set([...testedModes, 'hypotenuse']));
                setTestedModes(nextModes);
                const next =
                  nextModes.length >= 2
                    ? [...completedRef.current, 'pyth-exp-02-solve']
                    : completedRef.current;
                await unlockMissions(next, { testedModes: nextModes, activeLab });
              }}
            >
              Find Hypotenuse (c² = a² + b²)
            </Button>
            <Button
              variant={solveMode === 'missing-leg' ? 'primary' : 'secondary'}
              size="sm"
              onClick={async () => {
                setSolveMode('missing-leg');
                const nextModes = Array.from(new Set([...testedModes, 'missing-leg']));
                setTestedModes(nextModes);
                const next =
                  nextModes.length >= 2
                    ? [...completedRef.current, 'pyth-exp-02-solve']
                    : completedRef.current;
                await unlockMissions(next, { testedModes: nextModes, activeLab });
              }}
            >
              Find Missing Leg (a² = c² − b²)
            </Button>
            {solveMode === 'missing-leg' ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={async () => {
                  setHypInput(5);
                  setLegBInput(6);
                  const nextModes = Array.from(new Set([...testedModes, 'missing-leg', 'guard']));
                  setTestedModes(nextModes);
                  await unlockMissions([...completedRef.current, 'pyth-exp-02-solve'], {
                    testedModes: nextModes,
                    activeLab,
                  });
                }}
              >
                Test Impossible Case (c=5, b=6)
              </Button>
            ) : null}
          </div>

          {solverResult.valid ? (
            <SvgPythagoreanDiagram
              spec={{
                mode: 'right-triangle',
                legA:
                  solveMode === 'hypotenuse'
                    ? legAInput
                    : 'missingLeg' in solverResult
                    ? solverResult.missingLeg
                    : 4,
                legB: legBInput,
                hypotenuseC:
                  solveMode === 'hypotenuse'
                    ? 'hypotenuse' in solverResult
                      ? solverResult.hypotenuse
                      : 5
                    : hypInput,
                highlightHypotenuse: solveMode === 'hypotenuse',
                labels: {
                  a:
                    solveMode === 'hypotenuse'
                      ? `a = ${legAInput}`
                      : `a = ${
                          solverResult.radical
                            ? solverResult.radical.formattedExact
                            : 'missingLeg' in solverResult
                            ? formatCleanNumber(solverResult.missingLeg)
                            : '?'
                        }`,
                  b: `b = ${legBInput}`,
                  c:
                    solveMode === 'hypotenuse'
                      ? `c = ${
                          solverResult.radical
                            ? solverResult.radical.formattedExact
                            : 'hypotenuse' in solverResult
                            ? formatCleanNumber(solverResult.hypotenuse)
                            : '?'
                        }`
                      : `c = ${hypInput}`,
                },
              }}
              reducedMotion={reducedMotion}
            />
          ) : (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm font-semibold text-rose-900">
              {solverResult.reason}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {solveMode === 'hypotenuse' ? (
              <RangeSlider
                id="solver-leg-a"
                label="Leg a"
                min={1}
                max={20}
                step={1}
                value={legAInput}
                valueLabel={`${legAInput}`}
                onChange={setLegAInput}
              />
            ) : (
              <RangeSlider
                id="solver-hyp-c"
                label="Hypotenuse c"
                min={3}
                max={25}
                step={1}
                value={hypInput}
                valueLabel={`${hypInput}`}
                onChange={async (val) => {
                  setHypInput(val);
                  if (val <= legBInput) {
                    const nextModes = Array.from(new Set([...testedModes, 'missing-leg', 'guard']));
                    setTestedModes(nextModes);
                    await unlockMissions([...completedRef.current, 'pyth-exp-02-solve'], {
                      testedModes: nextModes,
                      activeLab,
                    });
                  }
                }}
              />
            )}
            <RangeSlider
              id="solver-leg-b"
              label="Known Leg b"
              min={1}
              max={24}
              step={1}
              value={legBInput}
              valueLabel={`${legBInput}`}
              onChange={setLegBInput}
            />
          </div>
        </Card>
      ) : null}

      {activeLab === 'converse-lab' ? (
        <Card padding="lg" className="space-y-4">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            Lab 3 — Converse Explorer (Acute, Right, Obtuse &amp; Degenerate)
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">{missions[2].instruction}</p>

          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Acute (4, 5, 6)', a: 4, b: 5, c: 6 },
              { label: 'Right (6, 8, 10)', a: 6, b: 8, c: 10 },
              { label: 'Obtuse (3, 4, 6)', a: 3, b: 4, c: 6 },
              { label: 'Degenerate (3, 4, 7)', a: 3, b: 4, c: 7 },
              { label: 'Impossible (2, 5, 9)', a: 2, b: 5, c: 9 },
            ].map((p) => (
              <Button
                key={p.label}
                variant="secondary"
                size="sm"
                onClick={async () => {
                  setConvA(p.a);
                  setConvB(p.b);
                  setConvC(p.c);
                  const evalP = classifyTriangleBySquaredSides(p.a, p.b, p.c);
                  const kindKey =
                    evalP.classification === 'degenerate' || evalP.classification === 'impossible'
                      ? 'invalid'
                      : evalP.classification;
                  const nextSeen = Array.from(new Set([...seenConverseKinds, kindKey]));
                  setSeenConverseKinds(nextSeen);
                  const allSeen =
                    nextSeen.includes('acute') &&
                    nextSeen.includes('right') &&
                    nextSeen.includes('obtuse') &&
                    nextSeen.includes('invalid');
                  await unlockMissions(
                    allSeen ? [...completedRef.current, 'pyth-exp-03-converse'] : completedRef.current,
                    { seenConverseKinds: nextSeen, activeLab }
                  );
                }}
              >
                {p.label}
              </Button>
            ))}
          </div>

          <SvgPythagoreanDiagram
            spec={{
              mode: 'converse-triangle',
              sideA: convA,
              sideB: convB,
              sideC: convC,
              caption: converseResult.explanation,
            }}
            reducedMotion={reducedMotion}
          />

          <div className="grid grid-cols-3 gap-3">
            <RangeSlider id="conv-a" label="Side 1" min={2} max={15} step={1} value={convA} valueLabel={`${convA}`} onChange={setConvA} />
            <RangeSlider id="conv-b" label="Side 2" min={2} max={15} step={1} value={convB} valueLabel={`${convB}`} onChange={setConvB} />
            <RangeSlider id="conv-c" label="Side 3" min={2} max={15} step={1} value={convC} valueLabel={`${convC}`} onChange={setConvC} />
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-sm">
            <strong>Verdict:</strong> {converseResult.explanation}
          </div>
        </Card>
      ) : null}

      {activeLab === 'distance-diagonal-lab' ? (
        <Card padding="lg" className="space-y-4">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            Lab 4 — Coordinate Distance &amp; Diagonal Explorer
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">{missions[3].instruction}</p>

          <div className="flex flex-wrap gap-2">
            <Button
              variant={distMode === 'coordinate' ? 'primary' : 'secondary'}
              size="sm"
              onClick={async () => {
                setDistMode('coordinate');
                const nextVisited = Array.from(new Set([...visitedDistModes, 'coordinate']));
                setVisitedDistModes(nextVisited);
                await unlockMissions(
                  nextVisited.length >= 2 ? [...completedRef.current, 'pyth-exp-04-distance'] : completedRef.current,
                  { visitedDistModes: nextVisited, activeLab }
                );
              }}
            >
              Coordinate Distance (Δx, Δy)
            </Button>
            <Button
              variant={distMode === 'diagonal' ? 'primary' : 'secondary'}
              size="sm"
              onClick={async () => {
                setDistMode('diagonal');
                const nextVisited = Array.from(new Set([...visitedDistModes, 'diagonal']));
                setVisitedDistModes(nextVisited);
                await unlockMissions(
                  nextVisited.length >= 2 ? [...completedRef.current, 'pyth-exp-04-distance'] : completedRef.current,
                  { visitedDistModes: nextVisited, activeLab }
                );
              }}
            >
              Rectangle &amp; Square Diagonals
            </Button>
          </div>

          {distMode === 'coordinate' ? (
            <>
              <SvgPythagoreanDiagram
                spec={{
                  mode: 'coordinate-distance',
                  points: {
                    p1: { x: x1, y: y1 },
                    p2: { x: x2, y: y2 },
                    label1: `P(${x1}, ${y1})`,
                    label2: `Q(${x2}, ${y2})`,
                  },
                  caption: `d = √(${coordDistResult.dx}² + ${coordDistResult.dy}²) = √${coordDistResult.sumOfSquares} = ${
                    coordDistResult.radical?.formattedExact ?? formatCleanNumber(coordDistResult.distance)
                  } (≈ ${formatCleanNumber(coordDistResult.distance)})`,
                }}
                reducedMotion={reducedMotion}
              />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <RangeSlider id="x1" label="x₁" min={-6} max={6} step={1} value={x1} valueLabel={`${x1}`} onChange={setX1} />
                <RangeSlider id="y1" label="y₁" min={-4} max={10} step={1} value={y1} valueLabel={`${y1}`} onChange={setY1} />
                <RangeSlider id="x2" label="x₂" min={-4} max={8} step={1} value={x2} valueLabel={`${x2}`} onChange={setX2} />
                <RangeSlider id="y2" label="y₂" min={-4} max={12} step={1} value={y2} valueLabel={`${y2}`} onChange={setY2} />
              </div>
            </>
          ) : (
            <>
              <SvgPythagoreanDiagram
                spec={{
                  mode: 'rectangle-diagonal',
                  legA: rectW,
                  legB: rectH,
                  hypotenuseC: diagResult.hypotenuse,
                  labels: {
                    a: `${rectW} cm`,
                    b: `${rectH} cm`,
                    c: `d = ${diagResult.radical?.formattedExact ?? formatCleanNumber(diagResult.hypotenuse)} cm`,
                  },
                  caption: `Diagonal = √(${rectW}² + ${rectH}²) = ${
                    diagResult.radical?.formattedExact ?? formatCleanNumber(diagResult.hypotenuse)
                  } cm (≈ ${formatCleanNumber(diagResult.hypotenuse)} cm)`,
                }}
                reducedMotion={reducedMotion}
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <RangeSlider id="rw" label="Width" min={3} max={16} step={1} value={rectW} valueLabel={`${rectW}`} onChange={setRectW} />
                <RangeSlider id="rh" label="Height" min={3} max={16} step={1} value={rectH} valueLabel={`${rectH}`} onChange={setRectH} />
              </div>
            </>
          )}
        </Card>
      ) : null}

      <div className="flex justify-end">
        <Button variant={status === 'completed' ? 'primary' : 'secondary'} size="md" onClick={onGoToPractice}>
          {status === 'completed' ? 'Continue to Practice Mini-Games →' : 'Go to Practice Mini-Games →'}
        </Button>
      </div>
    </div>
  );
};
