import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, Move, Sliders } from 'lucide-react';
import {
  classifyAngle,
  computeComplement,
  computeRemainingAroundPoint,
  computeSupplement,
  computeTransversalAngles,
  degreesToSvgPoint,
  getAngleClassificationLabel,
} from '../../algorithms/geometryMath';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import { EXPLORE_MISSIONS } from '../../constants/geometryFoundationsContent';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  WorldId,
} from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExpandableSection } from '../ui/ExpandableSection';
import { ReadAloudButton } from '../ui/ReadAloudButton';
import { DifficultySelectorBar } from './DifficultySelectorBar';
import { SvgGeometryDiagram } from './SvgGeometryDiagram';

export interface ExploreGeometryLabProps {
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
  onGoToPractice: () => void;
}

const EXPLORE_ACTIVITY_ID = 'mm-01-explore-missions';

function makeExploreEventId(profileId: string): string {
  return `evt-${profileId}-${EXPLORE_ACTIVITY_ID}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

type LabTabId = 'angle-explorer' | 'relationship-explorer' | 'parallel-explorer';
type RelationshipMode = 'complementary' | 'supplementary' | 'opposite' | 'around-point';
type ParallelFocusMode = 'corresponding' | 'alternate-interior' | 'co-interior';

export const ExploreGeometryLab: React.FC<ExploreGeometryLabProps> = ({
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
  onGoToPractice,
}) => {
  const [activeLab, setActiveLab] = useState<LabTabId>('angle-explorer');
  const [explorerAngle, setExplorerAngle] = useState<number>(48);
  const [relMode, setRelMode] = useState<RelationshipMode>('complementary');
  const [relAngle, setRelAngle] = useState<number>(38);
  const [transversalAngle, setTransversalAngle] = useState<number>(62);
  const [parallelFocus, setParallelFocus] = useState<ParallelFocusMode>('corresponding');

  const [completedMissions, setCompletedMissions] = useState<string[]>(
    existingSession?.completedMissionIds ?? []
  );
  const completedMissionsRef = useRef<string[]>(completedMissions);
  completedMissionsRef.current = completedMissions;

  const [sessionStatus, setSessionStatus] = useState<ActivitySessionRecord['status']>(
    existingSession?.status ?? 'in_progress'
  );
  const [completionEventId] = useState<string>(
    existingSession?.completionEventId ?? makeExploreEventId(profileId)
  );
  const [startedAt] = useState<string>(existingSession?.startedAt ?? new Date().toISOString());
  const [pauseMessage, setPauseMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const persistSession = async (missions: string[], statusOverride?: ActivitySessionRecord['status']) => {
    const record: ActivitySessionRecord = {
      compositeId: `${profileId}::${EXPLORE_ACTIVITY_ID}`,
      profileId,
      activityId: EXPLORE_ACTIVITY_ID,
      worldId,
      levelId,
      stageType: 'explore',
      currentStepIndex: missions.length,
      difficulty: 'beginner',
      questionIds: EXPLORE_MISSIONS.map((m) => m.id),
      selectedAnswers: {},
      resultsByStep: Object.fromEntries(missions.map((id) => [id, true])),
      hintTiersUsed: {},
      attemptsByStep: {},
      completedMissionIds: missions,
      completionEventId,
      activityType: 'geometric-construction',
      status: statusOverride ?? sessionStatus,
      startedAt,
      updatedAt: new Date().toISOString(),
    };
    await onSaveSession(record);
  };

  const unlockMissions = (missionIds: string[]) => {
    const missing = missionIds.filter((id) => !completedMissionsRef.current.includes(id));
    if (missing.length === 0) return;
    const next = [...completedMissionsRef.current, ...missing];
    completedMissionsRef.current = next;
    setCompletedMissions(next);
    void persistSession(next);
  };

  // Detect mission triggers deterministically from interactive controls
  useEffect(() => {
    const matched: string[] = [];
    if (activeLab === 'angle-explorer') {
      if (explorerAngle >= 30 && explorerAngle <= 60) matched.push('exp-angle-acute');
      if (explorerAngle === 90) matched.push('exp-angle-right');
      if (explorerAngle >= 210) matched.push('exp-angle-reflex');
    } else if (activeLab === 'relationship-explorer') {
      if (relMode === 'complementary' && relAngle === 45) matched.push('exp-rel-comp');
      if (relMode === 'around-point' && relAngle >= 100) matched.push('exp-rel-point');
    } else if (activeLab === 'parallel-explorer') {
      if (parallelFocus === 'co-interior' && transversalAngle === 60) {
        matched.push('exp-parallel-coint');
      }
    }
    if (matched.length > 0) {
      unlockMissions(matched);
    }
  }, [activeLab, explorerAngle, relMode, relAngle, parallelFocus, transversalAngle]);

  const updateAngleFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const scaleX = 320 / rect.width;
    const scaleY = 220 / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;
    const cx = 160;
    const cy = 115;
    const rawRad = Math.atan2(cy - y, x - cx);
    let deg = Math.round((rawRad * 180) / Math.PI);
    if (deg < 0) deg += 360;
    const clamped = Math.max(5, Math.min(355, deg));
    setExplorerAngle(clamped);
  };

  const handleRelModeChange = (nextMode: RelationshipMode) => {
    setRelMode(nextMode);
    if (nextMode === 'complementary' && (relAngle <= 5 || relAngle >= 85)) {
      setRelAngle(38);
    } else if (nextMode === 'around-point' && relAngle >= 160) {
      setRelAngle(110);
    } else if (relAngle >= 165) {
      setRelAngle(65);
    }
  };

  const handlePauseAndSave = async () => {
    const nextStatus = sessionStatus === 'completed' ? 'completed' : 'paused';
    setSessionStatus(nextStatus);
    await persistSession(completedMissions, nextStatus);
    setPauseMessage('Explore lab progress saved locally.');
  };

  const allMissionsDone = completedMissions.length >= EXPLORE_MISSIONS.length;

  const handleCompleteExplore = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onCompleteActivity({
        completionEventId,
        profileId,
        worldId,
        levelId,
        activityId: EXPLORE_ACTIVITY_ID,
        conceptId: 'angle-constructions',
        activityType: 'geometric-construction',
        difficulty: 2,
        correctAnswers: completedMissions.length,
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: new Date().toISOString(),
      });
      setSessionStatus('completed');
      await persistSession(completedMissions, 'completed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const classification = classifyAngle(explorerAngle);
  const classLabel = getAngleClassificationLabel(classification);

  // Interactive SVG geometry coordinates for Lab A
  const labACx = 160;
  const labACy = 115;
  const labAR = 82;
  const baseEnd = degreesToSvgPoint(labACx, labACy, labAR, 0);
  const dragHandle = degreesToSvgPoint(labACx, labACy, labAR, explorerAngle);
  const arcStart = degreesToSvgPoint(labACx, labACy, 32, 0);
  const arcEnd = degreesToSvgPoint(labACx, labACy, 32, explorerAngle);
  const largeArc = explorerAngle > 180 ? 1 : 0;

  // Relationship Lab values
  const safeCompA = Math.max(10, Math.min(80, relAngle));
  const safeSuppA = Math.max(15, Math.min(165, relAngle));
  const safePointA = Math.max(40, Math.min(160, relAngle));
  const pointB = 110;
  const pointC = computeRemainingAroundPoint([safePointA, pointB]);
  const transversalSet = computeTransversalAngles(transversalAngle);

  return (
    <div className="space-y-6">
      <DifficultySelectorBar
        difficulty="beginner"
        stepLabel={`Explore Missions: ${completedMissions.length} / ${EXPLORE_MISSIONS.length} Complete`}
        onPauseAndSave={handlePauseAndSave}
        pauseStatusMessage={pauseMessage}
      />

      {/* Lab Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="tablist" aria-label="Geometry exploration labs">
        {[
          { id: 'angle-explorer' as const, label: 'A. Angle Explorer', sub: 'Drag or step 5°–355°' },
          { id: 'relationship-explorer' as const, label: 'B. Relationships Lab', sub: 'Linked angle pairs' },
          { id: 'parallel-explorer' as const, label: 'C. Parallel Lines Lab', sub: 'F, Z & C transversal rules' },
        ].map((tab) => {
          const selected = activeLab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveLab(tab.id)}
              className={`min-h-[52px] rounded-xl border px-4 py-2.5 text-left transition-colors cursor-pointer ${
                selected
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <p className="text-sm font-bold">{tab.label}</p>
              <p className="text-xs text-[var(--text-secondary)]">{tab.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Lab A: Interactive Angle Explorer */}
      {activeLab === 'angle-explorer' ? (
        <Card padding="lg" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                Angle Explorer Workbench
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Drag the circular handle on the ray or use keyboard steppers to watch classification update live.
              </p>
            </div>
            <ReadAloudButton
              text={`Angle Explorer. Current angle is ${explorerAngle} degrees, classified as ${classLabel}.`}
              enabled={ttsEnabled}
              rate={ttsRate}
              label="Read Angle"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
              <svg
                ref={svgRef}
                viewBox="0 0 320 220"
                className="w-full h-auto touch-none select-none cursor-crosshair"
                role="img"
                aria-label={`Interactive angle measuring ${explorerAngle} degrees`}
                onPointerDown={(e) => {
                  setIsDragging(true);
                  e.currentTarget.setPointerCapture(e.pointerId);
                  updateAngleFromPointer(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (isDragging) updateAngleFromPointer(e.clientX, e.clientY);
                }}
                onPointerUp={() => setIsDragging(false)}
                onPointerCancel={() => setIsDragging(false)}
              >
                <circle
                  cx={labACx}
                  cy={labACy}
                  r={labAR}
                  fill="none"
                  stroke="var(--border-subtle)"
                  strokeDasharray="4 4"
                />
                <path
                  d={`M ${labACx} ${labACy} L ${arcStart.x} ${arcStart.y} A 32 32 0 ${largeArc} 0 ${arcEnd.x} ${arcEnd.y} Z`}
                  fill="var(--accent-soft)"
                />
                <path
                  d={`M ${arcStart.x} ${arcStart.y} A 32 32 0 ${largeArc} 0 ${arcEnd.x} ${arcEnd.y}`}
                  fill="none"
                  stroke="var(--accent-primary)"
                  strokeWidth={2.5}
                />
                <line
                  x1={labACx}
                  y1={labACy}
                  x2={baseEnd.x}
                  y2={baseEnd.y}
                  stroke="var(--text-primary)"
                  strokeWidth={3}
                />
                <line
                  x1={labACx}
                  y1={labACy}
                  x2={dragHandle.x}
                  y2={dragHandle.y}
                  stroke="var(--accent-primary)"
                  strokeWidth={3.5}
                />
                <circle cx={labACx} cy={labACy} r={5} fill="var(--text-primary)" />
                <circle
                  cx={dragHandle.x}
                  cy={dragHandle.y}
                  r={10}
                  fill="var(--accent-primary)"
                  stroke="var(--bg-surface)"
                  strokeWidth={2.5}
                />
              </svg>
            </div>

            <div className="md:col-span-5 space-y-4">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-1">
                <p className="text-xs font-medium text-[var(--text-muted)]">Live Angle Measurement</p>
                <p className="font-mono-tabular text-3xl font-bold text-[var(--accent-primary)]">
                  {explorerAngle}°
                </p>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{classLabel}</p>
              </div>

              <div className="space-y-2">
                <label htmlFor="explore-angle-slider" className="text-xs font-semibold text-[var(--text-secondary)]">
                  Slider &amp; Keyboard Angle Control
                </label>
                <input
                  id="explore-angle-slider"
                  type="range"
                  min={5}
                  max={355}
                  value={explorerAngle}
                  onChange={(e) => setExplorerAngle(Number(e.target.value))}
                  className="w-full accent-[var(--accent-primary)] min-h-[40px]"
                />
                <div className="grid grid-cols-4 gap-2">
                  {[-5, -1, 1, 5].map((delta) => (
                    <Button
                      key={delta}
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        setExplorerAngle((prev) => Math.max(5, Math.min(355, prev + delta)))
                      }
                    >
                      {delta > 0 ? `+${delta}°` : `${delta}°`}
                    </Button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button variant="ghost" size="sm" onClick={() => setExplorerAngle(45)}>
                    45°
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setExplorerAngle(90)}>
                    90°
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setExplorerAngle(180)}>
                    180°
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setExplorerAngle(225)}>
                    225°
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>
      ) : null}

      {/* Lab B: Angle Relationships Explorer */}
      {activeLab === 'relationship-explorer' ? (
        <Card padding="lg" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                Angle Relationships Explorer
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Adjust one angle and watch how complementary, supplementary, opposite, or full-turn partners change automatically.
              </p>
            </div>
            <ReadAloudButton
              text="Angle relationships explorer. Switch between complementary, supplementary, vertically opposite, and angles around a point."
              enabled={ttsEnabled}
              rate={ttsRate}
              label="Read Lab"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'complementary' as const, label: 'Complementary (90°)' },
              { id: 'supplementary' as const, label: 'Supplementary (180°)' },
              { id: 'opposite' as const, label: 'Vertically Opposite' },
              { id: 'around-point' as const, label: 'Around a Point (360°)' },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => handleRelModeChange(mode.id)}
                className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
                  relMode === mode.id
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7">
              {relMode === 'complementary' ? (
                <SvgGeometryDiagram
                  spec={{ kind: 'complementary-pair', angleADeg: safeCompA, unknownSide: 'none' }}
                />
              ) : relMode === 'supplementary' ? (
                <SvgGeometryDiagram
                  spec={{ kind: 'supplementary-pair', angleADeg: safeSuppA, unknownSide: 'none' }}
                />
              ) : relMode === 'opposite' ? (
                <SvgGeometryDiagram
                  spec={{
                    kind: 'vertically-opposite',
                    angleADeg: safeSuppA,
                    highlightPair: 'all',
                    askFor: 'none',
                  }}
                />
              ) : (
                <SvgGeometryDiagram
                  spec={{
                    kind: 'around-point',
                    anglesDeg: [safePointA, pointB, pointC],
                  }}
                />
              )}
            </div>

            <div className="md:col-span-5 space-y-4">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Live Geometric Rule
                </p>
                {relMode === 'complementary' ? (
                  <p className="font-mono-tabular text-lg font-bold text-[var(--text-primary)]">
                    {safeCompA}° + {computeComplement(safeCompA)}° = 90°
                  </p>
                ) : relMode === 'supplementary' ? (
                  <p className="font-mono-tabular text-lg font-bold text-[var(--text-primary)]">
                    {safeSuppA}° + {computeSupplement(safeSuppA)}° = 180°
                  </p>
                ) : relMode === 'opposite' ? (
                  <div className="space-y-1 font-mono-tabular text-sm font-bold text-[var(--text-primary)]">
                    <p>Opposite pair: {safeSuppA}° = {safeSuppA}°</p>
                    <p>Adjacent supplement: {computeSupplement(safeSuppA)}°</p>
                  </div>
                ) : (
                  <p className="font-mono-tabular text-lg font-bold text-[var(--text-primary)]">
                    {safePointA}° + {pointB}° + {pointC}° = 360°
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="rel-angle-slider" className="text-xs font-semibold text-[var(--text-secondary)]">
                  Adjust Primary Angle
                </label>
                <input
                  id="rel-angle-slider"
                  type="range"
                  min={relMode === 'around-point' ? 40 : 15}
                  max={relMode === 'complementary' ? 80 : 160}
                  value={relMode === 'complementary' ? safeCompA : relMode === 'around-point' ? safePointA : safeSuppA}
                  onChange={(e) => setRelAngle(Number(e.target.value))}
                  className="w-full accent-[var(--accent-primary)] min-h-[40px]"
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setRelAngle((v) => Math.max(15, v - 5))}
                  >
                    -5°
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setRelAngle((v) => Math.max(15, v - 1))}
                  >
                    -1°
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setRelAngle((v) => Math.min(160, v + 1))}
                  >
                    +1°
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setRelAngle((v) => Math.min(160, v + 5))}
                  >
                    +5°
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>
      ) : null}

      {/* Lab C: Parallel Line Explorer */}
      {activeLab === 'parallel-explorer' ? (
        <Card padding="lg" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                Parallel Lines &amp; Transversal Explorer
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Tilt the transversal across two parallel lines and switch focus patterns (F, Z, C).
              </p>
            </div>
            <ReadAloudButton
              text={`Parallel lines explorer. Transversal angle is ${transversalAngle} degrees. Corresponding equals ${transversalSet.corresponding} degrees. Alternate interior equals ${transversalSet.alternateInterior} degrees. Co-interior partner equals ${transversalSet.coInterior} degrees.`}
              enabled={ttsEnabled}
              rate={ttsRate}
              label="Read Pattern"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[
              { id: 'corresponding' as const, label: 'Corresponding (F-pattern)' },
              { id: 'alternate-interior' as const, label: 'Alternate Interior (Z-pattern)' },
              { id: 'co-interior' as const, label: 'Co-Interior (C-pattern)' },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setParallelFocus(mode.id)}
                className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
                  parallelFocus === mode.id
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7">
              <SvgGeometryDiagram
                spec={{
                  kind: 'parallel-transversal',
                  transversalDeg: transversalAngle,
                  focusRelation: parallelFocus,
                  showSecondAngle: true,
                  askForUnknown: false,
                }}
              />
            </div>

            <div className="md:col-span-5 space-y-4">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-1.5 font-mono-tabular text-sm">
                <p className="text-xs font-sans font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Calculated Angle Facts
                </p>
                <p className="text-[var(--text-primary)]">
                  Corresponding: <strong>{transversalSet.corresponding}° = {transversalSet.corresponding}°</strong>
                </p>
                <p className="text-[var(--text-primary)]">
                  Alternate Interior: <strong>{transversalSet.alternateInterior}° = {transversalSet.alternateInterior}°</strong>
                </p>
                <p className="text-[var(--text-primary)]">
                  Co-Interior: <strong>{transversalAngle}° + {transversalSet.coInterior}° = 180°</strong>
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="transversal-slider" className="text-xs font-semibold text-[var(--text-secondary)]">
                  Transversal Angle: <span className="font-mono-tabular">{transversalAngle}°</span>
                </label>
                <input
                  id="transversal-slider"
                  type="range"
                  min={25}
                  max={155}
                  value={transversalAngle}
                  onChange={(e) => setTransversalAngle(Number(e.target.value))}
                  className="w-full accent-[var(--accent-primary)] min-h-[40px]"
                />
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setTransversalAngle((v) => Math.max(25, v - 5))}
                  >
                    -5°
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setTransversalAngle((v) => Math.max(25, v - 1))}
                  >
                    -1°
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setTransversalAngle((v) => Math.min(155, v + 1))}
                  >
                    +1°
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setTransversalAngle((v) => Math.min(155, v + 5))}
                  >
                    +5°
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>
      ) : null}

      {/* Interactive Explore Missions Checklist */}
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-[var(--text-primary)]">
            <Compass className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h3 className="text-base font-bold">Interactive Exploration Missions</h3>
          </div>
          <span className="text-xs font-mono-tabular text-[var(--text-secondary)]">
            {completedMissions.length} / {EXPLORE_MISSIONS.length} achieved
          </span>
        </div>

        {!isFullAdventure ? (() => {
          const nextMission = EXPLORE_MISSIONS.find((m) => !completedMissions.includes(m.id));
          return nextMission ? (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
              <span className="text-[var(--text-primary)]">
                <strong>Next Mission:</strong> {nextMission.title} — {nextMission.targetDescription}
              </span>
              <button
                type="button"
                onClick={() => setActiveLab(nextMission.labId)}
                className="font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
              >
                Open Lab
              </button>
            </div>
          ) : null;
        })() : null}

        <ExpandableSection
          title="Exploration Missions Checklist"
          summary={`${completedMissions.length} / ${EXPLORE_MISSIONS.length} achieved`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {EXPLORE_MISSIONS.map((mission) => {
              const done = completedMissions.includes(mission.id);
              return (
                <div
                  key={mission.id}
                  className={`rounded-xl border p-3.5 space-y-1.5 ${
                    done
                      ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/30'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveLab(mission.labId)}
                      className="text-left text-sm font-semibold text-[var(--text-primary)] hover:underline cursor-pointer"
                    >
                      {mission.title}
                    </button>
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                    ) : (
                      <Move className="h-4 w-4 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{mission.instruction}</p>
                  <p className="font-mono-tabular text-xs text-[var(--accent-primary)]">
                    {mission.targetDescription}
                  </p>
                </div>
              );
            })}
          </div>
        </ExpandableSection>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <Sliders className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Completing missions awards Geometric Construction XP &amp; Coins.</span>
          </span>

          {sessionStatus === 'completed' ? (
            <Button variant="primary" onClick={onGoToPractice}>
              <span>Continue to Practice Mini-Games</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button
              variant="primary"
              disabled={!allMissionsDone || isSubmitting}
              onClick={handleCompleteExplore}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {isSubmitting
                  ? 'Saving...'
                  : allMissionsDone
                  ? 'Complete Explore Stage & Claim Rewards'
                  : `Complete ${EXPLORE_MISSIONS.length - completedMissions.length} more mission(s)`}
              </span>
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};
