import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Compass,
  Move,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import {
  applyConstrainedVertexMove,
  computeTriangleMeasurements,
  TRIANGLE_CANVAS_BOUNDS,
} from '../../algorithms/triangleMath';
import {
  computeExtensionRayGeometry,
  computeSideAngleRanking,
  computeValidThirdSideInterval,
  evaluateTriangleInequality,
} from '../../algorithms/trianglePropertiesMath';
import {
  PROPERTIES_DEFAULT_TRIANGLE,
  TRIANGLE_PROPERTIES_EXPLORE_MISSIONS,
} from '../../constants/trianglePropertiesContent';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  Point2D,
  TriangleExtensionRay,
  TriangleVertices,
  WorldId,
} from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExpandableSection } from '../ui/ExpandableSection';
import { ReadAloudButton } from '../ui/ReadAloudButton';
import { DifficultySelectorBar } from './DifficultySelectorBar';
import { SvgTrianglePropertyDiagram } from './SvgTrianglePropertyDiagram';

export interface ExploreTrianglePropertiesLabProps {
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

const EXPLORE_ACTIVITY_ID = 'mm-03-explore-missions';

type PropertyLabId = 'interior-sum' | 'exterior-angle' | 'isosceles' | 'inequality' | 'side-angle';

const LAB_TABS: { id: PropertyLabId; label: string; shortDesc: string }[] = [
  { id: 'interior-sum', label: 'A. Interior Sum', shortDesc: '180° & Corner Alignment' },
  { id: 'exterior-angle', label: 'B. Exterior Angle', shortDesc: 'Remote Sum = Exterior' },
  { id: 'isosceles', label: 'C. Isosceles Lab', shortDesc: 'Equal Sides ↔ Angles' },
  { id: 'inequality', label: 'D. Inequality Lab', shortDesc: 'a + b > c & Boundaries' },
  { id: 'side-angle', label: 'E. Side–Angle Rank', shortDesc: 'Longest ↔ Largest' },
];

const EXTENSION_RAYS: { id: TriangleExtensionRay; label: string }[] = [
  { id: 'bc-past-c', label: 'Extend BC past C' },
  { id: 'cb-past-b', label: 'Extend CB past B' },
  { id: 'ba-past-a', label: 'Extend BA past A' },
  { id: 'ac-past-c', label: 'Extend AC past C' },
];

function makeExploreEventId(profileId: string): string {
  return `evt-${profileId}-${EXPLORE_ACTIVITY_ID}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function isValidStoredVertices(raw: unknown): raw is TriangleVertices {
  if (!raw || typeof raw !== 'object') return false;
  const v = raw as Record<string, unknown>;
  const okPt = (p: unknown): p is Point2D =>
    Boolean(
      p &&
        typeof p === 'object' &&
        typeof (p as Point2D).x === 'number' &&
        typeof (p as Point2D).y === 'number'
    );
  return okPt(v.a) && okPt(v.b) && okPt(v.c);
}

function buildStraightAngleWedgesSvg(
  angles: { a: number; b: number; c: number },
  reducedMotion: boolean
): React.ReactNode {
  const cx = 180;
  const cy = 112;
  const r = 68;
  const rad = Math.PI / 180;
  // Lay ∠A, ∠B, ∠C from 180° (left) to 0° (right) along the straight line
  const aStart = Math.PI;
  const aEnd = Math.PI - angles.a * rad;
  const bStart = aEnd;
  const bEnd = bStart - angles.b * rad;
  const cStart = bEnd;
  const cEnd = 0;

  const arcSector = (s: number, e: number) => {
    const x1 = cx + r * Math.cos(s);
    const y1 = cy - r * Math.sin(s);
    const x2 = cx + r * Math.cos(e);
    const y2 = cy - r * Math.sin(e);
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`;
  };

  const midLabel = (s: number, e: number, dist = 42) => {
    const m = (s + e) / 2;
    return { x: cx + dist * Math.cos(m), y: cy - dist * Math.sin(m) };
  };

  const posA = midLabel(aStart, aEnd);
  const posB = midLabel(bStart, bEnd);
  const posC = midLabel(cStart, cEnd);

  return (
    <svg
      viewBox="0 0 360 135"
      className="w-full max-w-[380px] h-auto"
      role="img"
      aria-label={`Corner angles ${angles.a} degrees, ${angles.b} degrees, and ${angles.c} degrees arranged along a 180 degree straight line`}
    >
      <line
        x1={26}
        y1={cy}
        x2={334}
        y2={cy}
        stroke="var(--text-primary)"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <path
        d={arcSector(aStart, aEnd)}
        fill="var(--accent-soft)"
        stroke="var(--accent-primary)"
        strokeWidth={2}
        className={reducedMotion ? '' : 'transition-all duration-150'}
      />
      <path
        d={arcSector(bStart, bEnd)}
        fill="rgba(16, 185, 129, 0.22)"
        stroke="#047857"
        strokeWidth={2}
        className={reducedMotion ? '' : 'transition-all duration-150'}
      />
      <path
        d={arcSector(cStart, cEnd)}
        fill="rgba(217, 119, 6, 0.2)"
        stroke="#b45309"
        strokeWidth={2}
        className={reducedMotion ? '' : 'transition-all duration-150'}
      />
      <circle cx={cx} cy={cy} r={4} fill="var(--text-primary)" />
      <text
        x={posA.x}
        y={posA.y + 4}
        textAnchor="middle"
        className="fill-[var(--accent-primary)] font-mono-tabular text-[11px] font-bold"
      >
        A:{angles.a}°
      </text>
      <text
        x={posB.x}
        y={posB.y + 4}
        textAnchor="middle"
        className="fill-emerald-800 dark:fill-emerald-300 font-mono-tabular text-[11px] font-bold"
      >
        B:{angles.b}°
      </text>
      <text
        x={posC.x}
        y={posC.y + 4}
        textAnchor="middle"
        className="fill-amber-800 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold"
      >
        C:{angles.c}°
      </text>
      <text
        x={cx}
        y={128}
        textAnchor="middle"
        className="fill-[var(--text-secondary)] font-mono-tabular text-[11px] font-semibold"
      >
        Straight Line = {angles.a}° + {angles.b}° + {angles.c}° = 180°
      </text>
    </svg>
  );
}

export const ExploreTrianglePropertiesLab: React.FC<ExploreTrianglePropertiesLabProps> = ({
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
  const savedCustom = (existingSession?.customState ?? {}) as Record<string, unknown>;

  const [activeLab, setActiveLab] = useState<PropertyLabId>(
    (savedCustom.activeLab as PropertyLabId) ?? 'interior-sum'
  );
  const [vertices, setVertices] = useState<TriangleVertices>(
    isValidStoredVertices(savedCustom.vertices) ? savedCustom.vertices : PROPERTIES_DEFAULT_TRIANGLE
  );
  const [selectedVertex, setSelectedVertex] = useState<'a' | 'b' | 'c'>('a');
  const [showStraightAngleDemo, setShowStraightAngleDemo] = useState<boolean>(
    Boolean(savedCustom.showStraightAngleDemo ?? false)
  );
  const [movedInLabA, setMovedInLabA] = useState<boolean>(Boolean(savedCustom.movedInLabA ?? false));

  const [extendRay, setExtendRay] = useState<TriangleExtensionRay>(
    (savedCustom.extendRay as TriangleExtensionRay) ?? 'bc-past-c'
  );
  const [switchedRay, setSwitchedRay] = useState<boolean>(Boolean(savedCustom.switchedRay ?? false));
  const [movedInLabB, setMovedInLabB] = useState<boolean>(Boolean(savedCustom.movedInLabB ?? false));

  const [compareScalene, setCompareScalene] = useState<boolean>(
    Boolean(savedCustom.compareScalene ?? false)
  );
  const [isoVertices, setIsoVertices] = useState<TriangleVertices>(
    isValidStoredVertices(savedCustom.isoVertices)
      ? savedCustom.isoVertices
      : PROPERTIES_DEFAULT_TRIANGLE
  );
  const [scaleneVertices, setScaleneVertices] = useState<TriangleVertices>({
    a: { x: 132, y: 66 },
    b: { x: 74, y: 205 },
    c: { x: 294, y: 192 },
  });
  const [movedIsoA, setMovedIsoA] = useState<boolean>(Boolean(savedCustom.movedIsoA ?? false));
  const [toggledScalene, setToggledScalene] = useState<boolean>(
    Boolean(savedCustom.toggledScalene ?? false)
  );

  const restoredSides = (savedCustom.ineqSides as { a?: number; b?: number; c?: number }) ?? {};
  const [ineqA, setIneqA] = useState<number>(restoredSides.a ?? 5);
  const [ineqB, setIneqB] = useState<number>(restoredSides.b ?? 7);
  const [ineqC, setIneqC] = useState<number>(restoredSides.c ?? 6);
  const [sawInvalidIneq, setSawInvalidIneq] = useState<boolean>(
    Boolean(savedCustom.sawInvalidIneq ?? false)
  );
  const [sawValidIneq, setSawValidIneq] = useState<boolean>(
    Boolean(savedCustom.sawValidIneq ?? true)
  );

  const [saVertices, setSaVertices] = useState<TriangleVertices>(
    isValidStoredVertices(savedCustom.saVertices)
      ? savedCustom.saVertices
      : {
          a: { x: 162, y: 60 },
          b: { x: 74, y: 204 },
          c: { x: 296, y: 186 },
        }
  );
  const initialSaLongestRef = useRef<string>(
    (savedCustom.initialLongestSide as string) ||
      computeSideAngleRanking(computeTriangleMeasurements(saVertices).sides).sidesDescending[0]
  );

  const [statusNotice, setStatusNotice] = useState<string | null>(null);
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

  const labMeasurements = computeTriangleMeasurements(vertices);
  const isoDisplayVertices = compareScalene ? scaleneVertices : isoVertices;
  const isoMeasurements = computeTriangleMeasurements(isoDisplayVertices);
  const extGeom = computeExtensionRayGeometry(vertices, extendRay, 76);
  const ineqEval = evaluateTriangleInequality(ineqA, ineqB, ineqC);
  const ineqInterval = computeValidThirdSideInterval(ineqA, ineqB);
  const saMeasurements = computeTriangleMeasurements(saVertices);
  const saRanking = computeSideAngleRanking(saMeasurements.sides);

  const buildCustomState = (overrides?: Record<string, unknown>): Record<string, unknown> => ({
    activeLab,
    vertices,
    showStraightAngleDemo,
    movedInLabA,
    extendRay,
    switchedRay,
    movedInLabB,
    compareScalene,
    isoVertices,
    movedIsoA,
    toggledScalene,
    ineqSides: { a: ineqA, b: ineqB, c: ineqC },
    sawInvalidIneq,
    sawValidIneq,
    saVertices,
    initialLongestSide: initialSaLongestRef.current,
    ...overrides,
  });

  const persistSession = async (
    missions: string[],
    customOverrides?: Record<string, unknown>,
    statusOverride?: ActivitySessionRecord['status']
  ) => {
    const record: ActivitySessionRecord = {
      compositeId: `${profileId}::${EXPLORE_ACTIVITY_ID}`,
      profileId,
      activityId: EXPLORE_ACTIVITY_ID,
      worldId,
      levelId,
      stageType: 'explore',
      currentStepIndex: missions.length,
      difficulty: 'beginner',
      questionIds: TRIANGLE_PROPERTIES_EXPLORE_MISSIONS.map((m) => m.id),
      selectedAnswers: {},
      resultsByStep: Object.fromEntries(missions.map((id) => [id, true])),
      hintTiersUsed: {},
      attemptsByStep: {},
      completedMissionIds: missions,
      customState: buildCustomState(customOverrides),
      completionEventId,
      activityType: 'geometric-construction',
      status: statusOverride ?? sessionStatus,
      startedAt,
      updatedAt: new Date().toISOString(),
    };
    await onSaveSession(record);
  };

  const unlockMissions = (missionIds: string[], customOverrides?: Record<string, unknown>) => {
    const missing = missionIds.filter((id) => !completedMissionsRef.current.includes(id));
    if (missing.length === 0) return;
    const next = [...completedMissionsRef.current, ...missing];
    completedMissionsRef.current = next;
    setCompletedMissions(next);
    void persistSession(next, customOverrides);
  };

  // Detect explore mission triggers safely inside useEffect (never inside setState updaters)
  useEffect(() => {
    const matched: string[] = [];
    if (showStraightAngleDemo && movedInLabA) {
      matched.push('exp-prop-interior-straight');
    }
    if (switchedRay && movedInLabB) {
      matched.push('exp-prop-exterior-match');
    }
    if (movedIsoA && toggledScalene) {
      matched.push('exp-prop-isosceles-compare');
    }
    if (!ineqEval.valid) {
      if (!sawInvalidIneq) setSawInvalidIneq(true);
    } else if (!sawValidIneq) {
      setSawValidIneq(true);
    }
    if ((sawInvalidIneq || !ineqEval.valid) && (sawValidIneq || ineqEval.valid)) {
      matched.push('exp-prop-inequality-boundary');
    }
    if (saRanking.sidesDescending[0] !== initialSaLongestRef.current) {
      matched.push('exp-prop-side-angle-rank');
    }
    if (matched.length > 0) {
      unlockMissions(matched);
    }
  }, [
    showStraightAngleDemo,
    movedInLabA,
    switchedRay,
    movedInLabB,
    movedIsoA,
    toggledScalene,
    ineqEval.valid,
    sawInvalidIneq,
    sawValidIneq,
    saRanking.sidesDescending[0],
  ]);

  const handleMoveFreeVertex = (vertexKey: 'a' | 'b' | 'c', nextPoint: Point2D) => {
    const updated = applyConstrainedVertexMove(vertices, vertexKey, nextPoint, 'free');
    if (!updated) {
      setStatusNotice('Vertices cannot be collinear or collapsed onto each other.');
      return;
    }
    setStatusNotice(null);
    setVertices(updated);
    if (activeLab === 'interior-sum') setMovedInLabA(true);
    if (activeLab === 'exterior-angle') setMovedInLabB(true);
  };

  const handleMoveIsoVertex = (vertexKey: 'a' | 'b' | 'c', nextPoint: Point2D) => {
    if (compareScalene) {
      const updated = applyConstrainedVertexMove(scaleneVertices, vertexKey, nextPoint, 'free');
      if (!updated) {
        setStatusNotice('Vertices cannot collapse onto a line.');
        return;
      }
      setStatusNotice(null);
      setScaleneVertices(updated);
      return;
    }
    const updated = applyConstrainedVertexMove(
      isoVertices,
      vertexKey,
      nextPoint,
      'preserve-isosceles'
    );
    if (!updated) {
      setStatusNotice('Cannot collapse vertex onto the opposite side.');
      return;
    }
    setStatusNotice(null);
    setIsoVertices(updated);
    if (vertexKey === 'a') setMovedIsoA(true);
  };

  const handleMoveSaVertex = (vertexKey: 'a' | 'b' | 'c', nextPoint: Point2D) => {
    const updated = applyConstrainedVertexMove(saVertices, vertexKey, nextPoint, 'free');
    if (!updated) {
      setStatusNotice('Keep vertices non-collinear to preserve triangle angles.');
      return;
    }
    setStatusNotice(null);
    setSaVertices(updated);
  };

  const nudgeActiveLabVertex = (dx: number, dy: number) => {
    if (activeLab === 'isosceles') {
      const pt = isoDisplayVertices[selectedVertex];
      handleMoveIsoVertex(selectedVertex, { x: pt.x + dx, y: pt.y + dy });
      return;
    }
    if (activeLab === 'side-angle') {
      const pt = saVertices[selectedVertex];
      handleMoveSaVertex(selectedVertex, { x: pt.x + dx, y: pt.y + dy });
      return;
    }
    const pt = vertices[selectedVertex];
    handleMoveFreeVertex(selectedVertex, { x: pt.x + dx, y: pt.y + dy });
  };

  const handlePauseAndSave = async () => {
    const nextStatus = sessionStatus === 'completed' ? 'completed' : 'paused';
    setSessionStatus(nextStatus);
    await persistSession(completedMissions, undefined, nextStatus);
    setPauseMessage('Triangle Properties Lab state saved locally.');
  };

  const allMissionsDone = completedMissions.length >= TRIANGLE_PROPERTIES_EXPLORE_MISSIONS.length;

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
        conceptId: 'triangle-properties',
        activityType: 'geometric-construction',
        difficulty: 2,
        correctAnswers: completedMissions.length,
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: new Date().toISOString(),
      });
      setSessionStatus('completed');
      await persistSession(completedMissions, undefined, 'completed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const activePoint =
    activeLab === 'isosceles'
      ? isoDisplayVertices[selectedVertex]
      : activeLab === 'side-angle'
      ? saVertices[selectedVertex]
      : vertices[selectedVertex];

  // Live Exterior angle arithmetic check based on extended ray vertex
  const extAdjAngle =
    extGeom.extVertexKey === 'a'
      ? labMeasurements.angles.a
      : extGeom.extVertexKey === 'b'
      ? labMeasurements.angles.b
      : labMeasurements.angles.c;
  const extRemoteSum = 180 - extAdjAngle;
  const remotePairs = extGeom.remoteVertices.map((rk) => ({
    label: `∠${rk.toUpperCase()}`,
    deg: labMeasurements.angles[rk],
  }));

  const readAloudSummary =
    activeLab === 'inequality'
      ? `Triangle Inequality Lab. Sides a=${ineqA}, b=${ineqB}, c=${ineqC}. Status is ${ineqEval.status}. Valid third side range is ${ineqInterval.formattedInterval}.`
      : activeLab === 'side-angle'
      ? `Side-Angle Lab. ${saRanking.summaryText}.`
      : activeLab === 'exterior-angle'
      ? `Exterior Angle Lab at vertex ${extGeom.extVertexKey.toUpperCase()}. Remote angles ${remotePairs[0].label} equals ${remotePairs[0].deg} degrees and ${remotePairs[1].label} equals ${remotePairs[1].deg} degrees, giving exterior angle ${extRemoteSum} degrees.`
      : `Triangle Properties Laboratory. Angles A=${labMeasurements.angles.a}, B=${labMeasurements.angles.b}, C=${labMeasurements.angles.c} degrees summing to 180 degrees.`;

  return (
    <div className="space-y-6">
      <DifficultySelectorBar
        difficulty="beginner"
        stepLabel={`Properties Lab Missions: ${completedMissions.length} / ${TRIANGLE_PROPERTIES_EXPLORE_MISSIONS.length} Complete`}
        onPauseAndSave={handlePauseAndSave}
        pauseStatusMessage={pauseMessage}
      />

      <Card padding="lg" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              Interactive Triangle Properties Laboratory
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Explore all 5 property sandboxes with pointer dragging, sliders, or keyboard arrow keys.
            </p>
          </div>
          <ReadAloudButton
            text={readAloudSummary}
            enabled={ttsEnabled}
            rate={ttsRate}
            label="Read Live Lab"
          />
        </div>

        {/* 5 Lab Tabs */}
        <div
          className="grid grid-cols-2 sm:grid-cols-5 gap-2"
          role="tablist"
          aria-label="Triangle property laboratories"
        >
          {LAB_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeLab === tab.id}
              onClick={() => {
                setActiveLab(tab.id);
                setStatusNotice(null);
              }}
              className={`min-h-[48px] rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                activeLab === tab.id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <span className="block text-xs font-bold">{tab.label}</span>
              <span className="block text-[11px] text-[var(--text-secondary)]">
                {tab.shortDesc}
              </span>
            </button>
          ))}
        </div>

        {/* LAB D: Triangle Inequality Side-Length Sandbox */}
        {activeLab === 'inequality' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 space-y-3">
              <SvgTrianglePropertyDiagram
                spec={{
                  kind: 'triangle-sides',
                  sideAB: ineqA,
                  sideBC: ineqC,
                  sideCA: ineqB,
                  labels: { ab: `a = ${ineqA}`, bc: `c = ${ineqC}`, ca: `b = ${ineqB}` },
                  unitLabel: 'u',
                }}
              />

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setIneqA(5);
                    setIneqB(7);
                    setIneqC(6);
                    setSawValidIneq(true);
                  }}
                >
                  Preset: Valid (5, 7, 6)
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setIneqA(3);
                    setIneqB(4);
                    setIneqC(7);
                    setSawInvalidIneq(true);
                  }}
                >
                  Preset: Degenerate (3, 4, 7)
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setIneqA(3);
                    setIneqB(4);
                    setIneqC(9);
                    setSawInvalidIneq(true);
                  }}
                >
                  Preset: Impossible (3, 4, 9)
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Triangle Inequality Check
                  </p>
                  <span
                    className={`font-mono-tabular text-xs font-bold ${
                      ineqEval.valid
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {ineqEval.status === 'valid'
                      ? 'VALID TRIANGLE'
                      : ineqEval.status === 'degenerate'
                      ? 'DEGENERATE (0 AREA)'
                      : 'IMPOSSIBLE GAP'}
                  </span>
                </div>

                <div className="space-y-1.5 font-mono-tabular text-xs">
                  {ineqEval.checks.map((chk) => (
                    <div
                      key={chk.lhsLabel}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
                        chk.passed
                          ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-200'
                          : 'border-amber-300 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200'
                      }`}
                    >
                      <span>
                        {chk.lhsLabel} ({chk.lhsValue}) {chk.passed ? '>' : '≤'} {chk.rhsLabel} (
                        {chk.rhsValue})
                      </span>
                      <span className="font-bold">{chk.passed ? 'PASS' : 'FAIL'}</span>
                    </div>
                  ))}
                </div>

                <p className="text-xs text-[var(--text-secondary)]">
                  Given a = <span className="font-mono-tabular font-bold">{ineqA}</span> and b ={' '}
                  <span className="font-mono-tabular font-bold">{ineqB}</span>, strict third-side
                  range is:{' '}
                  <span className="font-mono-tabular font-bold text-[var(--accent-primary)]">
                    {ineqInterval.formattedInterval}
                  </span>
                </p>
              </div>

              {/* 3 Side Sliders + Steppers */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
                {[
                  { id: 'a', label: 'Side a (AB)', val: ineqA, set: setIneqA },
                  { id: 'b', label: 'Side b (CA)', val: ineqB, set: setIneqB },
                  { id: 'c', label: 'Side c (BC)', val: ineqC, set: setIneqC },
                ].map((side) => (
                  <div key={side.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <label
                        htmlFor={`ineq-slider-${side.id}`}
                        className="font-semibold text-[var(--text-primary)]"
                      >
                        {side.label}:{' '}
                        <span className="font-mono-tabular text-[var(--accent-primary)]">
                          {side.val} u
                        </span>
                      </label>
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          aria-label={`Decrease ${side.label}`}
                          onClick={() => side.set(Math.max(1, Math.round((side.val - 0.5) * 2) / 2))}
                        >
                          -0.5
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          aria-label={`Increase ${side.label}`}
                          onClick={() => side.set(Math.min(12, Math.round((side.val + 0.5) * 2) / 2))}
                        >
                          +0.5
                        </Button>
                      </div>
                    </div>
                    <input
                      id={`ineq-slider-${side.id}`}
                      type="range"
                      min={1}
                      max={12}
                      step={0.5}
                      value={side.val}
                      onChange={(e) => side.set(Number(e.target.value))}
                      className="w-full accent-[var(--accent-primary)] min-h-[36px]"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* LABS A, B, C, E: Interactive Triangle Vertex Stage + Lab-Specific Controls */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              <div
                tabIndex={0}
                aria-label="Interactive triangle canvas. Use arrow keys to nudge the selected vertex."
                onKeyDown={(e) => {
                  const step = e.shiftKey ? 12 : 4;
                  if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    nudgeActiveLabVertex(0, -step);
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    nudgeActiveLabVertex(0, step);
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    nudgeActiveLabVertex(-step, 0);
                  } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    nudgeActiveLabVertex(step, 0);
                  }
                }}
                className="focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] rounded-xl"
              >
                {activeLab === 'exterior-angle' ? (
                  <SvgTrianglePropertyDiagram
                    interactive
                    selectedVertex={selectedVertex}
                    onSelectVertex={setSelectedVertex}
                    onMoveVertex={handleMoveFreeVertex}
                    spec={{
                      kind: 'exterior-angle',
                      vertices,
                      extendRay,
                      highlightRole: 'all',
                      angleLabels: {
                        a: `${labMeasurements.angles.a}°`,
                        b: `${labMeasurements.angles.b}°`,
                        c: `${labMeasurements.angles.c}°`,
                        exterior: `${extRemoteSum}°`,
                      },
                    }}
                  />
                ) : activeLab === 'isosceles' ? (
                  <SvgTrianglePropertyDiagram
                    interactive
                    selectedVertex={selectedVertex}
                    onSelectVertex={setSelectedVertex}
                    onMoveVertex={handleMoveIsoVertex}
                    spec={{
                      kind: 'interior-angles',
                      vertices: isoDisplayVertices,
                      equalSideTicks: compareScalene ? undefined : ['ab', 'ca'],
                      equalAngleArcs: compareScalene ? undefined : ['B', 'C'],
                      angleLabels: {
                        a: `${isoMeasurements.angles.a}°`,
                        b: `${isoMeasurements.angles.b}°`,
                        c: `${isoMeasurements.angles.c}°`,
                      },
                      sideLabels: {
                        ab: `${isoMeasurements.formattedSides.ab} u`,
                        bc: `${isoMeasurements.formattedSides.bc} u`,
                        ca: `${isoMeasurements.formattedSides.ca} u`,
                      },
                    }}
                  />
                ) : activeLab === 'side-angle' ? (
                  <SvgTrianglePropertyDiagram
                    interactive
                    selectedVertex={selectedVertex}
                    onSelectVertex={setSelectedVertex}
                    onMoveVertex={handleMoveSaVertex}
                    spec={{
                      kind: 'interior-angles',
                      vertices: saVertices,
                      angleLabels: {
                        a: `${saMeasurements.angles.a}°`,
                        b: `${saMeasurements.angles.b}°`,
                        c: `${saMeasurements.angles.c}°`,
                      },
                      sideLabels: {
                        ab: `${saMeasurements.formattedSides.ab} u`,
                        bc: `${saMeasurements.formattedSides.bc} u`,
                        ca: `${saMeasurements.formattedSides.ca} u`,
                      },
                    }}
                  />
                ) : (
                  <SvgTrianglePropertyDiagram
                    interactive
                    selectedVertex={selectedVertex}
                    onSelectVertex={setSelectedVertex}
                    onMoveVertex={handleMoveFreeVertex}
                    spec={{
                      kind: 'interior-angles',
                      vertices,
                      angleLabels: {
                        a: `${labMeasurements.angles.a}°`,
                        b: `${labMeasurements.angles.b}°`,
                        c: `${labMeasurements.angles.c}°`,
                      },
                    }}
                  />
                )}
              </div>

              {statusNotice ? (
                <p role="status" className="text-xs font-medium text-amber-700 dark:text-amber-300">
                  {statusNotice}
                </p>
              ) : null}

              {/* Lab-Specific Toolbar */}
              {activeLab === 'interior-sum' ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant={showStraightAngleDemo ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => setShowStraightAngleDemo((v) => !v)}
                    >
                      {showStraightAngleDemo
                        ? 'Hide 180° Straight-Line Demo'
                        : 'Arrange Corners Along 180° Straight Line'}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setVertices(PROPERTIES_DEFAULT_TRIANGLE);
                        setStatusNotice(null);
                      }}
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset Triangle</span>
                    </Button>
                  </div>

                  {showStraightAngleDemo ? (
                    <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--bg-subtle)] p-3 flex flex-col items-center">
                      <p className="text-xs font-semibold text-[var(--accent-primary)] mb-1">
                        Corner Arrangement Proof: ∠A + ∠B + ∠C Form a Straight Line
                      </p>
                      {buildStraightAngleWedgesSvg(labMeasurements.angles, reducedMotion)}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {activeLab === 'exterior-angle' ? (
                <div className="flex flex-wrap items-center gap-2">
                  {EXTENSION_RAYS.map((ray) => (
                    <Button
                      key={ray.id}
                      variant={extendRay === ray.id ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => {
                        setExtendRay(ray.id);
                        if (ray.id !== 'bc-past-c') setSwitchedRay(true);
                      }}
                    >
                      {ray.label}
                    </Button>
                  ))}
                </div>
              ) : null}

              {activeLab === 'isosceles' ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant={!compareScalene ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => setCompareScalene(false)}
                  >
                    Lock Isosceles (AB = AC)
                  </Button>
                  <Button
                    variant={compareScalene ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => {
                      setCompareScalene(true);
                      setToggledScalene(true);
                    }}
                  >
                    Compare Scalene Triangle
                  </Button>
                </div>
              ) : null}

              {activeLab === 'side-angle' ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setSaVertices({
                        a: { x: 180, y: 58 },
                        b: { x: 86, y: 204 },
                        c: { x: 274, y: 204 },
                      })
                    }
                  >
                    Preset: Isosceles Tie
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setSaVertices({
                        a: { x: 245, y: 74 },
                        b: { x: 64, y: 204 },
                        c: { x: 288, y: 196 },
                      })
                    }
                  >
                    Preset: Flip Longest Side
                  </Button>
                </div>
              ) : null}
            </div>

            {/* Right Deck: Live Property Verification & Vertex Precision Controls */}
            <div className="lg:col-span-5 space-y-4">
              {activeLab === 'interior-sum' ? (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Live Interior Angle Sum
                  </p>
                  <p className="font-mono-tabular text-lg font-bold text-[var(--accent-primary)]">
                    {labMeasurements.angles.a}° + {labMeasurements.angles.b}° +{' '}
                    {labMeasurements.angles.c}° = 180°
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Shape: {labMeasurements.combinedLabel}. Regardless of dragging, all three angles
                    always add up to 180°.
                  </p>
                </div>
              ) : null}

              {activeLab === 'exterior-angle' ? (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2.5 font-mono-tabular text-xs">
                  <p className="font-sans text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Live Exterior Angle Theorem (Vertex {extGeom.extVertexKey.toUpperCase()})
                  </p>
                  <p className="text-sm font-bold text-[var(--accent-primary)]">
                    Exterior Angle = {extRemoteSum}°
                  </p>
                  <p className="text-[var(--text-primary)]">
                    Remote Sum: {remotePairs[0].label} ({remotePairs[0].deg}°) +{' '}
                    {remotePairs[1].label} ({remotePairs[1].deg}°) = {extRemoteSum}°
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    Linear Pair: {extRemoteSum}° + Adjacent ({extAdjAngle}°) = 180°
                  </p>
                </div>
              ) : null}

              {activeLab === 'isosceles' ? (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2 font-mono-tabular text-xs">
                  <p className="font-sans text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    {compareScalene ? 'Scalene Comparison Mode' : 'Isosceles Symmetry Locked'}
                  </p>
                  <p className="text-[var(--text-primary)]">
                    Sides: AB = {isoMeasurements.formattedSides.ab} u · CA ={' '}
                    {isoMeasurements.formattedSides.ca} u · BC = {isoMeasurements.formattedSides.bc} u
                  </p>
                  <p className="text-[var(--accent-primary)] font-bold">
                    Opposite Angles: ∠C = {isoMeasurements.angles.c}° · ∠B ={' '}
                    {isoMeasurements.angles.b}° (∠A = {isoMeasurements.angles.a}°)
                  </p>
                  <p className="font-sans text-xs text-[var(--text-secondary)]">
                    {compareScalene
                      ? 'When sides are all different, no opposite angles are forced to be equal.'
                      : 'When AB = AC stays locked, base angles ∠B and ∠C always match exactly.'}
                  </p>
                </div>
              ) : null}

              {activeLab === 'side-angle' ? (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Live Side–Angle Order Pairing
                  </p>
                  <p className="font-mono-tabular text-xs font-bold text-[var(--accent-primary)]">
                    {saRanking.summaryText}
                  </p>
                  <div className="grid grid-cols-3 gap-2 font-mono-tabular text-xs pt-1">
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-center">
                      <p className="text-[var(--text-muted)]">BC ↔ ∠A</p>
                      <p className="font-bold text-[var(--text-primary)]">
                        {saMeasurements.formattedSides.bc} u ↔ {saMeasurements.angles.a}°
                      </p>
                    </div>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-center">
                      <p className="text-[var(--text-muted)]">CA ↔ ∠B</p>
                      <p className="font-bold text-[var(--text-primary)]">
                        {saMeasurements.formattedSides.ca} u ↔ {saMeasurements.angles.b}°
                      </p>
                    </div>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-center">
                      <p className="text-[var(--text-muted)]">AB ↔ ∠C</p>
                      <p className="font-bold text-[var(--text-primary)]">
                        {saMeasurements.formattedSides.ab} u ↔ {saMeasurements.angles.c}°
                      </p>
                    </div>
                  </div>
                  {saRanking.hasEqualValues ? (
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      Equal sides detected — their opposite angles tie cleanly!
                    </p>
                  ) : null}
                </div>
              ) : null}

              {/* Shared Vertex Precision Sliders & Steppers */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    Selected Vertex Control
                  </span>
                  <div className="flex gap-1.5" role="group" aria-label="Select vertex">
                    {(['a', 'b', 'c'] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setSelectedVertex(k)}
                        className={`min-h-[36px] min-w-[36px] rounded-lg border font-bold text-xs cursor-pointer ${
                          selectedVertex === k
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                        }`}
                      >
                        {k.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="prop-vertex-x"
                    className="block text-xs text-[var(--text-secondary)]"
                  >
                    Vertex {selectedVertex.toUpperCase()} Horizontal (X):{' '}
                    <span className="font-mono-tabular font-semibold">
                      {Math.round(activePoint.x)} px
                    </span>
                  </label>
                  <input
                    id="prop-vertex-x"
                    type="range"
                    min={TRIANGLE_CANVAS_BOUNDS.padding}
                    max={TRIANGLE_CANVAS_BOUNDS.width - TRIANGLE_CANVAS_BOUNDS.padding}
                    value={Math.round(activePoint.x)}
                    onChange={(e) => {
                      const nx = Number(e.target.value);
                      if (activeLab === 'isosceles') {
                        handleMoveIsoVertex(selectedVertex, { x: nx, y: activePoint.y });
                      } else if (activeLab === 'side-angle') {
                        handleMoveSaVertex(selectedVertex, { x: nx, y: activePoint.y });
                      } else {
                        handleMoveFreeVertex(selectedVertex, { x: nx, y: activePoint.y });
                      }
                    }}
                    className="w-full accent-[var(--accent-primary)] min-h-[36px]"
                  />

                  <label
                    htmlFor="prop-vertex-y"
                    className="block text-xs text-[var(--text-secondary)]"
                  >
                    Vertex {selectedVertex.toUpperCase()} Vertical (Y):{' '}
                    <span className="font-mono-tabular font-semibold">
                      {Math.round(activePoint.y)} px
                    </span>
                  </label>
                  <input
                    id="prop-vertex-y"
                    type="range"
                    min={TRIANGLE_CANVAS_BOUNDS.padding}
                    max={TRIANGLE_CANVAS_BOUNDS.height - TRIANGLE_CANVAS_BOUNDS.padding}
                    value={Math.round(activePoint.y)}
                    onChange={(e) => {
                      const ny = Number(e.target.value);
                      if (activeLab === 'isosceles') {
                        handleMoveIsoVertex(selectedVertex, { x: activePoint.x, y: ny });
                      } else if (activeLab === 'side-angle') {
                        handleMoveSaVertex(selectedVertex, { x: activePoint.x, y: ny });
                      } else {
                        handleMoveFreeVertex(selectedVertex, { x: activePoint.x, y: ny });
                      }
                    }}
                    className="w-full accent-[var(--accent-primary)] min-h-[36px]"
                  />
                </div>

                <div className="grid grid-cols-4 gap-2 pt-1">
                  <Button
                    variant="secondary"
                    size="sm"
                    aria-label="Move vertex left"
                    onClick={() => nudgeActiveLabVertex(-8, 0)}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    aria-label="Move vertex up"
                    onClick={() => nudgeActiveLabVertex(0, -8)}
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    aria-label="Move vertex down"
                    onClick={() => nudgeActiveLabVertex(0, 8)}
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    aria-label="Move vertex right"
                    onClick={() => nudgeActiveLabVertex(8, 0)}
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Interactive Explore Missions Checklist */}
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-[var(--text-primary)]">
            <Compass className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h3 className="text-base font-bold">Properties Laboratory Missions</h3>
          </div>
          <span className="text-xs font-mono-tabular text-[var(--text-secondary)]">
            {completedMissions.length} / {TRIANGLE_PROPERTIES_EXPLORE_MISSIONS.length} achieved
          </span>
        </div>

        {!isFullAdventure ? (() => {
          const nextMission = TRIANGLE_PROPERTIES_EXPLORE_MISSIONS.find(
            (m) => !completedMissions.includes(m.id)
          );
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
          title="Properties Laboratory Missions Checklist"
          summary={`${completedMissions.length} / ${TRIANGLE_PROPERTIES_EXPLORE_MISSIONS.length} achieved`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {TRIANGLE_PROPERTIES_EXPLORE_MISSIONS.map((mission) => {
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
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                        aria-hidden="true"
                      />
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
              <span>Continue to Triangle Properties Practice</span>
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
                  : `Complete ${
                      TRIANGLE_PROPERTIES_EXPLORE_MISSIONS.length - completedMissions.length
                    } more mission(s)`}
              </span>
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};
