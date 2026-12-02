import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Compass } from 'lucide-react';
import {
  analyzeQuadrilateral,
  reflectQuadrilateralX,
  rotateQuadrilateral,
  scaleQuadrilateral,
} from '../../algorithms/quadrilateralMath';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import {
  QUAD_PRESETS,
  QUADRILATERAL_EXPLORE_MISSIONS,
} from '../../constants/quadrilateralContent';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  QuadrilateralFamily,
  QuadrilateralVertices,
  WorldId,
} from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExpandableSection } from '../ui/ExpandableSection';
import { RangeSlider } from '../ui/RangeSlider';
import { ReadAloudButton } from '../ui/ReadAloudButton';
import { QuadrilateralConstructionWorkbench } from './QuadrilateralConstructionWorkbench';
import { SvgQuadrilateralDiagram } from './SvgQuadrilateralDiagram';

export interface ExploreQuadrilateralLabProps {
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

type QuadLabId =
  | 'quad-transform-lab'
  | 'parallelogram-family-lab'
  | 'diagonal-lab'
  | 'quad-area-lab'
  | 'hierarchy-tree-lab';

const ACTIVITY_ID = 'mm-10-explore-missions';

export const ExploreQuadrilateralLab: React.FC<ExploreQuadrilateralLabProps> = ({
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
  const missions = QUADRILATERAL_EXPLORE_MISSIONS;
  const savedCustom = (existingSession?.customState ?? {}) as Record<string, unknown>;

  const [activeLab, setActiveLab] = useState<QuadLabId>(
    (savedCustom.activeLab as QuadLabId) ?? 'quad-transform-lab'
  );
  const [completedMissions, setCompletedMissions] = useState<string[]>(
    existingSession?.completedMissionIds ?? []
  );
  const completedRef = useRef<string[]>(completedMissions);
  useEffect(() => {
    completedRef.current = completedMissions;
  }, [completedMissions]);

  // Lab 1: Interactive transform + bowtie guard
  const [verts, setVerts] = useState<QuadrilateralVertices>(QUAD_PRESETS.rectangle);
  const [testedTransformOps, setTestedTransformOps] = useState<string[]>(
    (savedCustom.testedTransformOps as string[]) ?? []
  );

  // Lab 2: Family Explorer
  const [selectedFamilyPreset, setSelectedFamilyPreset] = useState<
    'parallelogram' | 'rectangle' | 'rhombus' | 'square' | 'isosceles-trapezoid'
  >('parallelogram');
  const [seenPresets, setSeenPresets] = useState<string[]>(
    (savedCustom.seenPresets as string[]) ?? ['parallelogram']
  );

  // Lab 3: Diagonal Explorer
  const [diagPreset, setDiagPreset] = useState<
    'parallelogram' | 'rectangle' | 'rhombus' | 'square' | 'kite' | 'isosceles-trapezoid'
  >('rectangle');
  const [seenDiags, setSeenDiags] = useState<string[]>(
    (savedCustom.seenDiags as string[]) ?? ['rectangle']
  );

  // Lab 4: Shear Area vs Perimeter + Decomposition proof
  const [shearOffset, setShearOffset] = useState<number>(30);
  const [showAreaSlice, setShowAreaSlice] = useState<boolean>(false);
  const [movedShear, setMovedShear] = useState<boolean>(Boolean(savedCustom.movedShear));

  // Lab 5: Hierarchy Tree Explorer
  const [treeNode, setTreeNode] = useState<QuadrilateralFamily>('square');
  const [seenTreeNodes, setSeenTreeNodes] = useState<string[]>(
    (savedCustom.seenTreeNodes as string[]) ?? ['square']
  );

  const [completionEventId] = useState<string>(
    existingSession?.completionEventId ?? `evt-${profileId}-${ACTIVITY_ID}-${Date.now()}`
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
        testedTransformOps,
        seenPresets,
        seenDiags,
        movedShear,
        seenTreeNodes,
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
        conceptId: 'quadrilateral-hierarchy',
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
          `All 5 Quadrilateral Explore missions complete! Earned +${outcome.rewards.xpEarned} XP and +${outcome.rewards.coinsEarned} Coins.`
        );
      }
    }
  };

  const diagAnalysis = analyzeQuadrilateral(QUAD_PRESETS[diagPreset]);
  const familyAnalysis = analyzeQuadrilateral(QUAD_PRESETS[selectedFamilyPreset]);

  // Shear parallelogram metrics (base = 120px = 12u, height = 80px = 8u -> area always 96u²)
  const shearSlantUnits = Math.hypot(shearOffset / 10, 8);
  const shearPerimUnits = 2 * (12 + shearSlantUnits);

  const treeInherited: Record<QuadrilateralFamily, string> = {
    quadrilateral: 'Root polygon with 4 non-crossing edges and 360° interior angle sum.',
    trapezoid: 'At least 1 pair of parallel sides (inclusive definition). Parent: Quadrilateral.',
    'isosceles-trapezoid': 'Trapezoid with congruent legs, base angles, and equal diagonals.',
    parallelogram: '2 pairs of parallel sides → ALSO a Trapezoid & Quadrilateral.',
    rectangle: '4 right angles + equal bisecting diagonals → ALSO Parallelogram, Trapezoid, Quadrilateral.',
    rhombus: '4 equal sides + perpendicular bisecting diagonals → ALSO Parallelogram, Kite, Trapezoid, Quadrilateral.',
    square: '4 equal sides AND 4 right angles → Inherits Rectangle, Rhombus, Parallelogram, Kite, Trapezoid, Quadrilateral.',
    kite: '2 distinct pairs of adjacent equal sides + perpendicular diagonals.',
  };

  const nextMission = missions.find((m) => !completedMissions.includes(m.id));

  return (
    <div className="space-y-6">
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Compass className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Explore: Quadrilateral Sandbox &amp; Family Tree
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {completedMissions.length}/{missions.length} missions verified · Inclusive trapezoid convention active
              </p>
            </div>
          </div>
          <ReadAloudButton
            text="Experiment with rotating and scaling quadrilaterals, inspect diagonal signatures, shear parallelograms to see area invariance, and trace the inclusive family tree."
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

        {!isFullAdventure && nextMission ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--accent-primary)]/30 bg-[var(--accent-soft)]/50 px-3.5 py-2.5 text-xs">
            <div>
              <span className="font-semibold text-[var(--accent-primary)]">Next Mission: </span>
              <span className="font-semibold text-[var(--text-primary)]">{nextMission.title}</span>
              <span className="text-[var(--text-secondary)]"> — {nextMission.targetDescription}</span>
            </div>
            {activeLab !== nextMission.labId ? (
              <Button variant="primary" size="sm" onClick={() => setActiveLab(nextMission.labId)}>
                Open Lab
              </Button>
            ) : null}
          </div>
        ) : null}

        <ExpandableSection
          title={`Switch Explore Lab (${missions.length} missions)`}
          summary={`${completedMissions.length}/${missions.length} verified`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {missions.map((m) => {
              const done = completedMissions.includes(m.id);
              const active = activeLab === m.labId;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveLab(m.labId)}
                  className={`min-h-[60px] rounded-xl border p-2.5 text-left text-xs cursor-pointer ${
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

      {activeLab === 'quad-transform-lab' ? (
        <Card padding="lg" className="space-y-4">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            Lab 1 — Transform Invariance &amp; Bowtie Guard
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">{missions[0].instruction}</p>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={async () => {
                setVerts((v) => rotateQuadrilateral(v, 45));
                const ops = Array.from(new Set([...testedTransformOps, 'rotate']));
                setTestedTransformOps(ops);
                await unlockMissions(
                  ops.includes('bowtie') ? [...completedRef.current, 'quad-exp-01-transform'] : completedRef.current,
                  { testedTransformOps: ops, activeLab }
                );
              }}
            >
              Rotate 45°
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={async () => {
                setVerts((v) => reflectQuadrilateralX(v));
                const ops = Array.from(new Set([...testedTransformOps, 'reflect']));
                setTestedTransformOps(ops);
                await unlockMissions(
                  ops.includes('bowtie') ? [...completedRef.current, 'quad-exp-01-transform'] : completedRef.current,
                  { testedTransformOps: ops, activeLab }
                );
              }}
            >
              Reflect
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setVerts((v) => scaleQuadrilateral(v, 0.85))}
            >
              Scale 0.85×
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={async () => {
                setVerts(QUAD_PRESETS.bowtie);
                const ops = Array.from(new Set([...testedTransformOps, 'bowtie']));
                setTestedTransformOps(ops);
                await unlockMissions(
                  ops.includes('rotate') || ops.includes('reflect')
                    ? [...completedRef.current, 'quad-exp-01-transform']
                    : completedRef.current,
                  { testedTransformOps: ops, activeLab }
                );
              }}
            >
              Test Bowtie Self-Crossing Guard
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setVerts(QUAD_PRESETS.square)}>
              Load Square
            </Button>
          </div>

          <QuadrilateralConstructionWorkbench
            vertices={verts}
            initialVertices={QUAD_PRESETS.rectangle}
            onChange={setVerts}
          />
        </Card>
      ) : null}

      {activeLab === 'parallelogram-family-lab' ? (
        <Card padding="lg" className="space-y-4">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            Lab 2 — Parallelogram Family &amp; Non-Parallelogram Comparison
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">{missions[1].instruction}</p>

          <div className="flex flex-wrap gap-2">
            {(['parallelogram', 'rectangle', 'rhombus', 'square', 'isosceles-trapezoid'] as const).map((p) => (
              <Button
                key={p}
                variant={selectedFamilyPreset === p ? 'primary' : 'secondary'}
                size="sm"
                onClick={async () => {
                  setSelectedFamilyPreset(p);
                  const nextSeen = Array.from(new Set([...seenPresets, p]));
                  setSeenPresets(nextSeen);
                  await unlockMissions(
                    nextSeen.length >= 3 ? [...completedRef.current, 'quad-exp-02-family'] : completedRef.current,
                    { seenPresets: nextSeen, activeLab }
                  );
                }}
              >
                {p.replace('-', ' ').toUpperCase()}
              </Button>
            ))}
          </div>

          <SvgQuadrilateralDiagram
            spec={{
              mode: 'quad-polygon',
              vertices: QUAD_PRESETS[selectedFamilyPreset],
              rightAngles:
                selectedFamilyPreset === 'rectangle' || selectedFamilyPreset === 'square'
                  ? { a: true, b: true, c: true, d: true }
                  : {},
              sideMarks:
                selectedFamilyPreset === 'rhombus' || selectedFamilyPreset === 'square'
                  ? { ab: 1, bc: 1, cd: 1, da: 1 }
                  : selectedFamilyPreset === 'isosceles-trapezoid'
                  ? { bc: 1, da: 1 }
                  : { ab: 1, cd: 1, bc: 2, da: 2 },
              parallelMarks:
                selectedFamilyPreset === 'isosceles-trapezoid'
                  ? { ab: 1, cd: 1 }
                  : { ab: 1, cd: 1, bc: 2, da: 2 },
            }}
          />

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-sm space-y-1">
            <p>
              <strong>Parallel Pairs:</strong> {familyAnalysis.parallelPairsCount} ·{' '}
              <strong>All Sides Equal:</strong> {familyAnalysis.allSidesEqual ? 'Yes' : 'No'} ·{' '}
              <strong>All 90° Corners:</strong> {familyAnalysis.allAnglesRight ? 'Yes' : 'No'}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Valid Classifications: {familyAnalysis.classifications.join(' · ')}
            </p>
          </div>
        </Card>
      ) : null}

      {activeLab === 'diagonal-lab' ? (
        <Card padding="lg" className="space-y-4">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            Lab 3 — Diagonal Fingerprint Explorer
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">{missions[2].instruction}</p>

          <div className="flex flex-wrap gap-2">
            {(['parallelogram', 'rectangle', 'rhombus', 'square', 'kite', 'isosceles-trapezoid'] as const).map((p) => (
              <Button
                key={p}
                variant={diagPreset === p ? 'primary' : 'secondary'}
                size="sm"
                onClick={async () => {
                  setDiagPreset(p);
                  const nextSeen = Array.from(new Set([...seenDiags, p]));
                  setSeenDiags(nextSeen);
                  const hasEqualExample = nextSeen.includes('rectangle') || nextSeen.includes('isosceles-trapezoid');
                  const hasPerpExample = nextSeen.includes('rhombus') || nextSeen.includes('kite');
                  await unlockMissions(
                    hasEqualExample && hasPerpExample
                      ? [...completedRef.current, 'quad-exp-03-diagonals']
                      : completedRef.current,
                    { seenDiags: nextSeen, activeLab }
                  );
                }}
              >
                {p.replace('-', ' ')}
              </Button>
            ))}
          </div>

          <SvgQuadrilateralDiagram
            spec={{
              mode: 'diagonal-overlay',
              vertices: QUAD_PRESETS[diagPreset],
              showDiagonals: true,
              rightAngles: {
                center: diagAnalysis.diagonals.arePerpendicular,
                a: diagAnalysis.allAnglesRight,
                b: diagAnalysis.allAnglesRight,
                c: diagAnalysis.allAnglesRight,
                d: diagAnalysis.allAnglesRight,
              },
            }}
          />

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2.5">
              <strong>Bisect Each Other?</strong>{' '}
              {diagAnalysis.diagonals.doBisectEachOther ? 'Yes (both halves match)' : 'No'}
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2.5">
              <strong>Equal Lengths (AC = BD)?</strong>{' '}
              {diagAnalysis.diagonals.areEqualLength ? 'Yes' : 'No'}
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2.5">
              <strong>Perpendicular (90°)?</strong>{' '}
              {diagAnalysis.diagonals.arePerpendicular ? 'Yes (90°)' : 'No'}
            </div>
          </div>
        </Card>
      ) : null}

      {activeLab === 'quad-area-lab' ? (
        <Card padding="lg" className="space-y-4">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            Lab 4 — Shear Area vs. Perimeter &amp; Decomposition Proof
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">{missions[3].instruction}</p>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
            <svg viewBox="0 0 340 190" className="w-full h-auto max-h-[220px]" role="img" aria-label="Sheared parallelogram area invariance diagram">
              <polygon
                points={`${70 + shearOffset},45 ${190 + shearOffset},45 190,145 70,145`}
                fill="rgba(15, 118, 110, 0.14)"
                stroke="var(--text-primary)"
                strokeWidth={2.2}
              />
              {/* Left cut triangle & shifted right position for rearrangement proof */}
              {showAreaSlice && shearOffset > 0 ? (
                <g className={reducedMotion ? '' : 'transition-opacity duration-300'}>
                  <polygon
                    points={`70,45 ${70 + shearOffset},45 70,145`}
                    fill="rgba(217, 119, 6, 0.25)"
                    stroke="#b45309"
                    strokeDasharray="4 3"
                  />
                  <polygon
                    points={`190,45 ${190 + shearOffset},45 190,145`}
                    fill="rgba(29, 78, 216, 0.24)"
                    stroke="#1d4ed8"
                    strokeDasharray="4 3"
                  />
                  <rect
                    x="70"
                    y="45"
                    width="120"
                    height="100"
                    fill="none"
                    stroke="#0f766e"
                    strokeWidth={2}
                    strokeDasharray="5 3"
                  />
                </g>
              ) : null}
              <line x1={70 + shearOffset} y1="45" x2={70 + shearOffset} y2="145" stroke="#b45309" strokeWidth={2} strokeDasharray="4 3" />
              <text x="130" y="164" fontSize="11" fontWeight="700" fill="var(--text-primary)" textAnchor="middle">
                Base b = 12 units
              </text>
              <text x={70 + shearOffset + 8} y="95" fontSize="11" fontWeight="700" fill="#b45309">
                h = 8 units
              </text>
            </svg>
          </div>

          <RangeSlider
            id="shear-slider"
            label="Horizontal Shear Slant"
            min={0}
            max={80}
            step={10}
            value={shearOffset}
            valueLabel={`${shearOffset / 10} units`}
            onChange={async (val) => {
              setShearOffset(val);
              setMovedShear(true);
              if (showAreaSlice) {
                await unlockMissions([...completedRef.current, 'quad-exp-04-area'], {
                  movedShear: true,
                  activeLab,
                });
              }
            }}
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
            <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-emerald-900">
              <strong>Area = 12 × 8 = 96 units²</strong> (Invariant! Perpendicular height never changed)
            </div>
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-950">
              <strong>Perimeter = {shearPerimUnits.toFixed(1)} units</strong> (Changes as slant stretches!)
            </div>
          </div>

          <Button
            variant={showAreaSlice ? 'primary' : 'secondary'}
            size="md"
            onClick={async () => {
              const nextShow = !showAreaSlice;
              setShowAreaSlice(nextShow);
              if (movedShear || nextShow) {
                await unlockMissions([...completedRef.current, 'quad-exp-04-area'], {
                  movedShear: true,
                  activeLab,
                });
              }
            }}
          >
            {showAreaSlice ? 'Hide Triangle-to-Rectangle Decomposition' : 'Show Triangle-to-Rectangle Proof'}
          </Button>
        </Card>
      ) : null}

      {activeLab === 'hierarchy-tree-lab' ? (
        <Card padding="lg" className="space-y-4">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            Lab 5 — Interactive Inclusive Family Tree
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">{missions[4].instruction}</p>

          <div className="flex flex-wrap gap-2">
            {(['quadrilateral', 'trapezoid', 'parallelogram', 'rectangle', 'rhombus', 'square', 'kite'] as QuadrilateralFamily[]).map((fam) => (
              <Button
                key={fam}
                variant={treeNode === fam ? 'primary' : 'secondary'}
                size="sm"
                onClick={async () => {
                  setTreeNode(fam);
                  const nextSeen = Array.from(new Set([...seenTreeNodes, fam]));
                  setSeenTreeNodes(nextSeen);
                  const hasKiteOrTrap = nextSeen.includes('kite') || nextSeen.includes('trapezoid');
                  await unlockMissions(
                    hasKiteOrTrap && nextSeen.includes('square')
                      ? [...completedRef.current, 'quad-exp-05-hierarchy']
                      : completedRef.current,
                    { seenTreeNodes: nextSeen, activeLab }
                  );
                }}
              >
                {fam.toUpperCase()}
              </Button>
            ))}
          </div>

          <SvgQuadrilateralDiagram spec={{ mode: 'hierarchy-tree', highlightFamily: treeNode }} />

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-sm text-[var(--text-primary)]">
            <strong>{treeNode.toUpperCase()}:</strong> {treeInherited[treeNode]}
          </div>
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
