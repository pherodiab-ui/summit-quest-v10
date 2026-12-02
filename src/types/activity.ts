import type { ActivityType } from './completion';
import type {
  MasteryClassificationBand,
  MisconceptionRecord,
} from './adaptive';
import type { AdaptiveDifficultyState } from './progression';
import type { EducationalConceptId } from './supportive';
import type { LearningStageType, WorldId } from './world';

export type DifficultyTier = 'beginner' | 'intermediate' | 'advanced';

export type GeometryConceptId =
  | 'points-lines-rays'
  | 'parallel-perpendicular'
  | 'vertices-and-angles'
  | 'angle-types'
  | 'complementary-angles'
  | 'supplementary-angles'
  | 'vertically-opposite-angles'
  | 'adjacent-angles'
  | 'angles-around-point'
  | 'corresponding-angles'
  | 'alternate-interior-angles'
  | 'co-interior-angles'
  | 'triangle-terminology'
  | 'equilateral-triangles'
  | 'isosceles-triangles'
  | 'scalene-triangles'
  | 'acute-triangles'
  | 'right-triangles'
  | 'obtuse-triangles'
  | 'triangle-double-classification'
  | 'triangle-invariance'
  | 'triangle-detective'
  | 'interior-angle-sum'
  | 'exterior-angle-theorem'
  | 'isosceles-properties'
  | 'equilateral-properties'
  | 'triangle-inequality'
  | 'side-angle-relationships'
  | 'combined-triangle-reasoning'
  | 'altitudes'
  | 'medians'
  | 'angle-bisectors'
  | 'perpendicular-bisectors'
  | 'special-lines-comparison'
  | 'centroid'
  | 'orthocenter'
  | 'circumcenter'
  | 'incenter'
  | 'triangle-centers-comparison'
  | 'euler-line'
  | 'congruence-definition'
  | 'rigid-transformations'
  | 'vertex-correspondence'
  | 'congruence-sss'
  | 'congruence-sas'
  | 'congruence-asa'
  | 'congruence-aas'
  | 'congruence-rhs'
  | 'insufficient-congruence'
  | 'cpctc-reasoning'
  | 'similarity-definition'
  | 'scale-factor'
  | 'aa-similarity'
  | 'sas-similarity'
  | 'sss-similarity'
  | 'corresponding-proportions'
  | 'parallel-line-proportionality'
  | 'indirect-measurement'
  | 'area-scaling'
  | 'similarity-reasoning'
  | 'right-triangle-terminology'
  | 'pythagorean-theorem'
  | 'missing-hypotenuse'
  | 'missing-leg'
  | 'pythagorean-converse'
  | 'squared-length-classification'
  | 'pythagorean-triples'
  | 'pythagorean-applications'
  | 'quadrilateral-basics'
  | 'parallelograms'
  | 'rectangles'
  | 'rhombuses'
  | 'squares'
  | 'trapezoids'
  | 'kites'
  | 'quadrilateral-hierarchy'
  | 'quadrilateral-area-perimeter'
  | 'proof-structure'
  | 'congruence-proofs'
  | 'similarity-proofs'
  | 'angle-theorem-proofs'
  | 'triangle-proofs'
  | 'quadrilateral-proofs'
  | 'pythagorean-proofs'
  | 'summit-synthesis';

export type AngleClassification = 'acute' | 'right' | 'obtuse' | 'straight' | 'reflex';

export type PracticeMiniGameId =
  | 'angle-sorter'
  | 'protractor-challenge'
  | 'missing-angle'
  | 'parallel-detective'
  | 'geometry-match'
  | 'triangle-sorter'
  | 'shape-shifter'
  | 'double-classification'
  | 'triangle-detective'
  | 'triangle-angle-hunter'
  | 'exterior-angle-detective'
  | 'isosceles-mystery'
  | 'triangle-builder'
  | 'side-angle-detective'
  | 'geometry-puzzle-lab'
  | 'altitude-architect'
  | 'median-builder'
  | 'angle-splitter'
  | 'perpendicular-bisector-builder'
  | 'geometry-investigator'
  | 'construction-master'
  | 'property-detective-s4'
  | 'property-detective'
  | 'centroid-hunter'
  | 'orthocenter-explorer'
  | 'circumcircle-builder'
  | 'incircle-builder'
  | 'center-detective'
  | 'balance-point'
  | 'center-construction-master'
  | 'triangle-twin'
  | 'superposition-challenge'
  | 'congruence-detective'
  | 'triangle-replica'
  | 'correspondence-quest'
  | 'false-evidence'
  | 'congruence-puzzle'
  | 'reasoning-master'
  | 'similarity-matcher'
  | 'scale-master'
  | 'ratio-detective'
  | 'similarity-inspector'
  | 'missing-side-hunter'
  | 'parallel-path'
  | 'shadow-explorer'
  | 'area-scaling-challenge'
  | 'similarity-reasoning'
  | 'hypotenuse-hunter'
  | 'missing-leg-mystery'
  | 'triple-match'
  | 'right-triangle-detective'
  | 'square-puzzle'
  | 'distance-explorer'
  | 'real-world-rescue'
  | 'pythagorean-reasoning'
  | 'quadrilateral-sorter'
  | 'shape-architect'
  | 'diagonal-detective'
  | 'quad-angle-hunter'
  | 'area-expedition'
  | 'perimeter-quest'
  | 'family-tree-challenge'
  | 'quadrilateral-reasoning'
  | 'statement-reason-match'
  | 'missing-proof-step'
  | 'proof-sequence'
  | 'proof-detective'
  | 'congruence-proof-builder'
  | 'similarity-proof-builder'
  | 'independent-geometry-proof';

export interface Point2D {
  x: number;
  y: number;
}

export interface TriangleVertices {
  a: Point2D;
  b: Point2D;
  c: Point2D;
}

export type TriangleSideClassExclusive = 'equilateral' | 'isosceles-exact' | 'scalene';
export type TriangleAngleClass = 'acute' | 'right' | 'obtuse';
export type TriangleCombinedClass =
  | 'acute-equilateral'
  | 'acute-isosceles'
  | 'right-isosceles'
  | 'obtuse-isosceles'
  | 'acute-scalene'
  | 'right-scalene'
  | 'obtuse-scalene';

export interface TriangleMeasurements {
  sidesPx: { ab: number; bc: number; ca: number };
  sides: { ab: number; bc: number; ca: number };
  formattedSides: { ab: string; bc: string; ca: string };
  anglesRaw: { a: number; b: number; c: number };
  angles: { a: number; b: number; c: number };
  areaPx2: number;
  minAngle: number;
  maxAngle: number;
  isValid: boolean;
  isDegenerate: boolean;
  degenerateReason?: string;
  isEquilateral: boolean;
  hasAtLeastTwoEqualSides: boolean;
  sideClassExclusive: TriangleSideClassExclusive;
  angleClass: TriangleAngleClass;
  combinedClass: TriangleCombinedClass;
  sideLabel: string;
  angleLabel: string;
  combinedLabel: string;
  equalSidePairs: ('ab-bc' | 'bc-ca' | 'ab-ca')[];
  rightAngleVertex: 'A' | 'B' | 'C' | null;
}

export type TriangleConstructionMissionId =
  | 'build-equilateral'
  | 'build-isosceles-ab-ac'
  | 'build-scalene'
  | 'build-right'
  | 'build-obtuse'
  | 'build-acute'
  | 'build-right-isosceles'
  | 'build-obtuse-isosceles';

export interface TriangleDiagramDisplayOptions {
  showVertices?: boolean;
  showSideLengths?: boolean | { ab?: boolean; bc?: boolean; ca?: boolean };
  showAngles?: boolean | { a?: boolean; b?: boolean; c?: boolean };
  showSideTicks?: boolean;
  showRightAngleBox?: boolean;
  highlightSides?: ('ab' | 'bc' | 'ca')[];
  highlightAngle?: 'A' | 'B' | 'C' | null;
  unitLabel?: string;
  unitScalePx?: number;
  caption?: string;
}

export type GeometryDiagramSpec =
  | {
      kind: 'basic-element';
      element: 'point' | 'line' | 'ray' | 'segment';
      labels?: [string, string?];
    }
  | {
      kind: 'line-pair';
      relation: 'parallel' | 'perpendicular';
      labels?: [string, string];
    }
  | {
      kind: 'single-angle';
      angleDeg: number;
      baseRotationDeg?: number;
      showMeasurement?: boolean;
      showVertexLabel?: boolean;
      unknownLabel?: string;
    }
  | {
      kind: 'complementary-pair';
      angleADeg: number;
      unknownSide?: 'a' | 'b' | 'none';
    }
  | {
      kind: 'supplementary-pair';
      angleADeg: number;
      unknownSide?: 'a' | 'b' | 'none';
    }
  | {
      kind: 'vertically-opposite';
      angleADeg: number;
      highlightPair?: 'opposite' | 'adjacent' | 'all';
      askFor?: 'opposite' | 'adjacent' | 'none';
    }
  | {
      kind: 'adjacent-pair';
      angleADeg: number;
      angleBDeg: number;
      askFor?: 'total' | 'part-b' | 'none';
    }
  | {
      kind: 'around-point';
      anglesDeg: number[];
      unknownIndex?: number;
    }
  | {
      kind: 'parallel-transversal';
      transversalDeg: number;
      focusRelation: 'corresponding' | 'alternate-interior' | 'co-interior';
      showSecondAngle?: boolean;
      askForUnknown?: boolean;
    };

export type HintLadder = [string, string, string];

export interface GeometryQuestion {
  id: string;
  conceptId: GeometryConceptId;
  rewardConceptId: string;
  difficulty: DifficultyTier;
  miniGameId: PracticeMiniGameId | 'discover-check' | 'challenge';
  inputMode: 'multiple-choice' | 'numeric' | 'protractor-measure' | 'protractor-construct';
  prompt: string;
  diagram: GeometryDiagramSpec;
  choices?: { value: string; label: string }[];
  correctValue: string;
  toleranceDeg?: number;
  hints: HintLadder;
  conceptExplanation: string;
  workedSolution: string;
}

export interface TriangleQuestion {
  id: string;
  conceptId: GeometryConceptId;
  rewardConceptId: string;
  difficulty: DifficultyTier;
  miniGameId:
    | 'triangle-sorter'
    | 'shape-shifter'
    | 'double-classification'
    | 'triangle-detective'
    | 'discover-check'
    | 'triangle-challenge';
  inputMode: 'multiple-choice' | 'sorter-bins' | 'triangle-construct';
  prompt: string;
  vertices?: TriangleVertices;
  diagramOptions?: TriangleDiagramDisplayOptions;
  evidenceNotes?: string[];
  sorterAxis?: 'sides' | 'angles' | 'both';
  choices?: { value: string; label: string }[];
  correctValue: string;
  acceptedValues?: string[];
  constructionTarget?: TriangleConstructionMissionId;
  hints: HintLadder;
  conceptExplanation: string;
  workedSolution: string;
}

export interface DiscoverConceptLesson {
  id: string;
  order: number;
  conceptId: GeometryConceptId;
  title: string;
  definition: string;
  keywords: { term: string; meaning: string }[];
  workedExample: string;
  readAloudText: string;
  diagram: GeometryDiagramSpec;
  checkQuestion: GeometryQuestion;
}

export interface TriangleDiscoverLesson {
  id: string;
  order: number;
  conceptId: GeometryConceptId;
  title: string;
  definition: string;
  keywords: { term: string; meaning: string }[];
  workedExample: string;
  readAloudText: string;
  primaryVertices: TriangleVertices;
  primaryDisplay: TriangleDiagramDisplayOptions;
  comparisonVertices?: TriangleVertices;
  comparisonDisplay?: TriangleDiagramDisplayOptions;
  checkQuestion: TriangleQuestion;
}

export interface ExploreMission {
  id: string;
  labId: 'angle-explorer' | 'relationship-explorer' | 'parallel-explorer';
  title: string;
  instruction: string;
  targetDescription: string;
}

export interface TriangleExploreMission {
  id: string;
  modeRequired?: 'free' | 'preserve-isosceles' | 'preserve-right' | 'rotate' | 'scale';
  title: string;
  instruction: string;
  targetDescription: string;
}

export interface TriangleInequalityCheck {
  lhsLabel: string;
  lhsValue: number;
  rhsLabel: string;
  rhsValue: number;
  passed: boolean;
  margin: number;
}

export interface TriangleInequalityEvaluation {
  valid: boolean;
  status: 'valid' | 'degenerate' | 'impossible';
  sideA: number;
  sideB: number;
  sideC: number;
  checks: TriangleInequalityCheck[];
  failingReason?: string;
  unknownRangeFromAB: {
    minExclusive: number;
    maxExclusive: number;
  };
}

export interface SideAngleRankingResult {
  sidesDescending: ('AB' | 'BC' | 'CA')[];
  anglesDescending: ('∠A' | '∠B' | '∠C')[];
  sidesAscending: ('AB' | 'BC' | 'CA')[];
  anglesAscending: ('∠A' | '∠B' | '∠C')[];
  hasEqualValues: boolean;
  sideGroupsDescending: ('AB' | 'BC' | 'CA')[][];
  angleGroupsDescending: ('∠A' | '∠B' | '∠C')[][];
  summaryText: string;
}

export type TriangleExtensionRay =
  | 'bc-past-c'
  | 'cb-past-b'
  | 'ba-past-a'
  | 'ab-past-b'
  | 'ca-past-a'
  | 'ac-past-c';

export type TrianglePropertyDiagramSpec =
  | {
      kind: 'interior-angles';
      vertices?: TriangleVertices;
      anglesDeg?: [number, number, number];
      rotationDeg?: number;
      angleLabels?: { a?: string; b?: string; c?: string };
      sideLabels?: { ab?: string; bc?: string; ca?: string };
      equalSideTicks?: ('ab' | 'bc' | 'ca')[];
      equalAngleArcs?: ('A' | 'B' | 'C')[];
      rightAngleVertex?: 'A' | 'B' | 'C' | null;
      notToScale?: boolean;
      caption?: string;
    }
  | {
      kind: 'exterior-angle';
      vertices?: TriangleVertices;
      anglesDeg?: [number, number, number];
      rotationDeg?: number;
      extendRay: TriangleExtensionRay;
      angleLabels?: { a?: string; b?: string; c?: string; exterior?: string };
      equalSideTicks?: ('ab' | 'bc' | 'ca')[];
      highlightRole?: 'exterior' | 'adjacent' | 'remote' | 'all';
      notToScale?: boolean;
      caption?: string;
    }
  | {
      kind: 'triangle-sides';
      sideAB: number;
      sideBC: number;
      sideCA: number;
      labels?: { ab?: string; bc?: string; ca?: string };
      angleLabels?: { a?: string; b?: string; c?: string };
      unitLabel?: string;
      notToScale?: boolean;
      caption?: string;
    }
  | {
      kind: 'parallel-triangle';
      topLeftAngleDeg: number;
      topRightAngleDeg: number;
      labels: {
        topLeft: string;
        topRight: string;
        apexInterior: string;
        leftBase: string;
        rightBase: string;
      };
      highlightLeftZ?: boolean;
      highlightRightZ?: boolean;
      notToScale?: boolean;
      caption?: string;
    };

export interface TrianglePropertyStep {
  id: string;
  prompt: string;
  propertyChoices: { value: string; label: string }[];
  correctProperty: string;
  acceptedProperties?: string[];
  answerPrompt: string;
  inputMode: 'multiple-choice' | 'numeric' | 'interval';
  choices?: { value: string; label: string }[];
  correctValue: string;
  acceptedValues?: string[];
  stepExplanation: string;
}

export interface TrianglePropertyQuestion {
  id: string;
  conceptId: GeometryConceptId;
  rewardConceptId: string;
  difficulty: DifficultyTier;
  miniGameId:
    | 'triangle-angle-hunter'
    | 'exterior-angle-detective'
    | 'isosceles-mystery'
    | 'triangle-builder'
    | 'side-angle-detective'
    | 'geometry-puzzle-lab'
    | 'discover-check'
    | 'properties-challenge';
  inputMode:
    | 'multiple-choice'
    | 'numeric'
    | 'interval'
    | 'side-lengths-build'
    | 'multi-select-integers'
    | 'multi-step';
  prompt: string;
  diagram: TrianglePropertyDiagramSpec;
  evidenceNotes?: string[];
  choices?: { value: string; label: string }[];
  integerOptions?: number[];
  sideBuildConstraints?: {
    fixedA?: number;
    fixedB?: number;
    minSide: number;
    maxSide: number;
    step: number;
    requireIsosceles?: boolean;
    requireScalene?: boolean;
    unitLabel?: string;
  };
  steps?: TrianglePropertyStep[];
  correctValue: string;
  acceptedValues?: string[];
  expectedInterval?: { minExclusive: number; maxExclusive: number };
  unitSuffix?: string;
  misconceptionHints?: { triggerValue: string; message: string }[];
  hints: HintLadder;
  conceptExplanation: string;
  workedSolution: string;
}

export interface TrianglePropertyDiscoverLesson {
  id: string;
  order: number;
  conceptId: GeometryConceptId;
  title: string;
  definition: string;
  formulaRule: string;
  keywords: { term: string; meaning: string }[];
  workedExample: string;
  readAloudText: string;
  diagram: TrianglePropertyDiagramSpec;
  checkQuestion: TrianglePropertyQuestion;
}

export interface TrianglePropertyExploreMission {
  id: string;
  labId: 'interior-sum' | 'exterior-angle' | 'isosceles' | 'inequality' | 'side-angle';
  title: string;
  instruction: string;
  targetDescription: string;
}

export interface GeometryMatchPair {
  id: string;
  conceptId: GeometryConceptId;
  difficulty: DifficultyTier;
  leftLabel: string;
  rightLabel: string;
  symbolTag: string;
}

export type SpecialLineKind =
  | 'altitude'
  | 'median'
  | 'angle-bisector'
  | 'perpendicular-bisector'
  | 'custom-segment';

export type TriangleVertexKey = 'A' | 'B' | 'C';
export type TriangleSideKey = 'AB' | 'BC' | 'CA';

export interface ConstructionSegment {
  id: string;
  p1: Point2D;
  p2: Point2D;
  tool: SpecialLineKind;
  originVertex?: TriangleVertexKey;
  targetSide?: TriangleSideKey;
  label?: string;
}

export interface SpecialLineOverlaySpec {
  id: string;
  kind: SpecialLineKind;
  /** If vertexKey is given for altitude/median/angle-bisector, or sideKey for perpendicular-bisector, SVG computes exact geometry from coordinates. */
  vertexKey?: TriangleVertexKey;
  sideKey?: TriangleSideKey;
  /** Optional explicit endpoints if showing an arbitrary/incorrect or custom segment */
  p1?: Point2D;
  p2?: Point2D;
  label?: string;
  showRightAngleBox?: boolean;
  showMidpointTicks?: boolean;
  showAngleArcs?: boolean;
  showExtensionLine?: boolean;
  showDistanceLabel?: boolean;
  /** Optional point along bisector for equidistance demonstration (0..1) */
  testPointT?: number;
  showEquidistantSegments?: boolean;
  dashedOverride?: string;
}

export interface SpecialLineDiagramSpec {
  vertices: TriangleVertices;
  overlays?: SpecialLineOverlaySpec[];
  showVertexLabels?: boolean;
  showSideLengths?: boolean | { ab?: boolean; bc?: boolean; ca?: boolean };
  showAngles?: boolean | { a?: boolean; b?: boolean; c?: boolean };
  showEqualSideTicks?: ('ab' | 'bc' | 'ca')[];
  showEqualAngleArcs?: ('A' | 'B' | 'C')[];
  /** Optional arbitrary point P + distances for converse/equidistance problems */
  markedPoint?: {
    point: Point2D;
    label: string;
    connectTo?: TriangleVertexKey[];
    distanceLabels?: string[];
  };
  customLabels?: { x: number; y: number; text: string }[];
  unitLabel?: string;
  unitScalePx?: number;
  notToScale?: boolean;
  caption?: string;
}

export interface ConstructionRequirement {
  kind: Exclude<SpecialLineKind, 'custom-segment'>;
  vertex?: TriangleVertexKey;
  side?: TriangleSideKey;
  label: string;
}

export interface ConstructionTaskSpec {
  mode: 'single' | 'multi';
  requirements: ConstructionRequirement[];
  allowedTools: SpecialLineKind[];
  initialVertices: TriangleVertices;
  allowSideExtensions?: boolean;
  allowMidpointHint?: boolean;
  unitScalePx?: number;
  unitLabel?: string;
}

export interface SpecialLineQuestion {
  id: string;
  stageLevelId: 'mm-04-altitudes-medians' | 'mm-05-bisectors';
  conceptId: GeometryConceptId;
  rewardConceptId: string;
  difficulty: DifficultyTier;
  miniGameId:
    | 'altitude-architect'
    | 'median-builder'
    | 'angle-splitter'
    | 'perpendicular-bisector-builder'
    | 'geometry-investigator'
    | 'construction-master'
    | 'property-detective-s4'
    | 'property-detective'
    | 'discover-check'
    | 'special-lines-challenge';
  inputMode:
    | 'multiple-choice'
    | 'multi-select-classifications'
    | 'numeric'
    | 'special-line-construct';
  prompt: string;
  diagram: SpecialLineDiagramSpec;
  evidenceNotes?: string[];
  choices?: { value: string; label: string }[];
  constructionTask?: ConstructionTaskSpec;
  correctValue: string;
  acceptedValues?: string[];
  unitSuffix?: string;
  numericTolerance?: number;
  misconceptionHints?: { triggerValue: string; message: string }[];
  hints: HintLadder;
  conceptExplanation: string;
  workedSolution: string;
}

export interface SpecialLineDiscoverLesson {
  id: string;
  stageLevelId: 'mm-04-altitudes-medians' | 'mm-05-bisectors';
  order: number;
  conceptId: GeometryConceptId;
  title: string;
  definition: string;
  keyConditions: string[];
  workedExample: string;
  readAloudText: string;
  diagram: SpecialLineDiagramSpec;
  comparisonDiagram?: SpecialLineDiagramSpec;
  checkQuestion: SpecialLineQuestion;
}

export interface SpecialLineExploreMission {
  id: string;
  stageLevelId: 'mm-04-altitudes-medians' | 'mm-05-bisectors';
  labId:
    | 'altitude-lab'
    | 'median-lab'
    | 'angle-bisector-lab'
    | 'perp-bisector-lab'
    | 'comparison-lab';
  title: string;
  instruction: string;
  targetDescription: string;
}

export type TriangleCenterKind = 'centroid' | 'orthocenter' | 'circumcenter' | 'incenter';

export type CenterLocationClass =
  | 'inside'
  | 'on-vertex'
  | 'on-hypotenuse-midpoint'
  | 'on-side'
  | 'outside';

export interface PointMarkerDraft {
  id: string;
  point: Point2D;
  label?: string;
}

export interface CircleDraft {
  center: Point2D;
  radiusPx: number;
}

export interface TriangleCentersDiagramSpec {
  vertices: TriangleVertices;
  showCenters?: TriangleCenterKind[];
  focusCenter?: TriangleCenterKind | null;
  showConstructionLines?: {
    medians?: boolean;
    altitudes?: boolean;
    perpendicularBisectors?: boolean;
    angleBisectors?: boolean;
  };
  showCircumcircle?: boolean;
  showIncircle?: boolean;
  showCircumradiusSegments?: boolean;
  showInradiusSegments?: boolean;
  showCentroidSubdivision?: boolean;
  showCentroidRatios?: boolean;
  showLaminaBalance?: boolean;
  showEulerLine?: boolean;
  showTangencyPoints?: boolean;
  showEqualVertexTangents?: boolean;
  showExternalExtensions?: boolean;
  showVertexLabels?: boolean;
  showSideLengths?: boolean | { ab?: boolean; bc?: boolean; ca?: boolean };
  showAngles?: boolean | { a?: boolean; b?: boolean; c?: boolean };
  showEqualSideTicks?: ('ab' | 'bc' | 'ca')[];
  customSegments?: SpecialLineOverlaySpec[];
  markedPoint?: {
    point: Point2D;
    label: string;
    connectTo?: TriangleVertexKey[];
    distanceLabels?: string[];
  };
  customLabels?: { x: number; y: number; text: string }[];
  unitLabel?: string;
  unitScalePx?: number;
  notToScale?: boolean;
  caption?: string;
}

export interface CenterConstructionTaskSpec {
  mode:
    | 'place-center'
    | 'lines-and-center'
    | 'circumcircle'
    | 'incircle'
    | 'multi-center';
  targetCenters: TriangleCenterKind[];
  requiredLines?: ConstructionRequirement[];
  requireCenterPoint?: TriangleCenterKind;
  requireCircumcircle?: boolean;
  requireIncircle?: boolean;
  allowedTools: SpecialLineKind[];
  allowPointTool?: boolean;
  allowCircleTool?: boolean;
  initialVertices: TriangleVertices;
  allowSideExtensions?: boolean;
  unitScalePx?: number;
  unitLabel?: string;
}

export interface TriangleCenterQuestion {
  id: string;
  stageLevelId: 'mm-06-triangle-centers';
  conceptId: GeometryConceptId;
  rewardConceptId: string;
  difficulty: DifficultyTier;
  miniGameId:
    | 'centroid-hunter'
    | 'orthocenter-explorer'
    | 'circumcircle-builder'
    | 'incircle-builder'
    | 'center-detective'
    | 'balance-point'
    | 'center-construction-master'
    | 'discover-check'
    | 'centers-challenge';
  inputMode:
    | 'multiple-choice'
    | 'multi-select-centers'
    | 'numeric'
    | 'center-construct';
  prompt: string;
  diagram: TriangleCentersDiagramSpec;
  evidenceNotes?: string[];
  choices?: { value: string; label: string }[];
  constructionTask?: CenterConstructionTaskSpec;
  correctValue: string;
  acceptedValues?: string[];
  unitSuffix?: string;
  numericTolerance?: number;
  misconceptionHints?: { triggerValue: string; message: string }[];
  hints: HintLadder;
  conceptExplanation: string;
  workedSolution: string;
}

export interface TriangleCenterDiscoverLesson {
  id: string;
  stageLevelId: 'mm-06-triangle-centers';
  order: number;
  conceptId: GeometryConceptId;
  title: string;
  definition: string;
  keyConditions: string[];
  workedExample: string;
  readAloudText: string;
  diagram: TriangleCentersDiagramSpec;
  comparisonDiagram?: TriangleCentersDiagramSpec;
  checkQuestion: TriangleCenterQuestion;
}

export interface TriangleCenterExploreMission {
  id: string;
  stageLevelId: 'mm-06-triangle-centers';
  labId:
    | 'centroid-lab'
    | 'orthocenter-lab'
    | 'circumcenter-lab'
    | 'incenter-lab'
    | 'centers-comparison-lab';
  title: string;
  instruction: string;
  targetDescription: string;
}

// ============================================================
// Stage 07: mm-07-congruence — Triangle Congruence
// ============================================================

export type CongruenceCriterion =
  | 'SSS'
  | 'SAS'
  | 'ASA'
  | 'AAS'
  | 'RHS'
  | 'insufficient'
  | 'none';

export interface RigidTransformSpec {
  dx: number;
  dy: number;
  rotationDeg: number;
  reflectX: boolean;
}

export interface CongruenceTrianglePanel {
  vertices: TriangleVertices;
  vertexLabels?: [string, string, string];
  sideMarks?: { ab?: 0 | 1 | 2 | 3; bc?: 0 | 1 | 2 | 3; ca?: 0 | 1 | 2 | 3 };
  angleMarks?: { a?: 0 | 1 | 2 | 3; b?: 0 | 1 | 2 | 3; c?: 0 | 1 | 2 | 3 };
  rightAngleVertex?: 'A' | 'B' | 'C' | null;
  sideLabels?: { ab?: string; bc?: string; ca?: string };
  angleLabels?: { a?: string; b?: string; c?: string };
}

export interface CongruenceDiagramSpec {
  mode: 'single' | 'dual' | 'overlay' | 'shared-edge';
  primary: CongruenceTrianglePanel;
  secondary?: CongruenceTrianglePanel;
  sharedLabel?: string;
  showRigidTransformArrows?: boolean;
  notToScale?: boolean;
  caption?: string;
}

export interface CongruenceReasoningStep {
  id: string;
  prompt: string;
  choices: { value: string; label: string }[];
  correctValue: string;
  acceptedValues?: string[];
  stepExplanation: string;
}

export interface CongruenceQuestion {
  id: string;
  stageLevelId: 'mm-07-congruence';
  conceptId: GeometryConceptId;
  rewardConceptId: string;
  difficulty: DifficultyTier;
  miniGameId:
    | 'triangle-twin'
    | 'superposition-challenge'
    | 'congruence-detective'
    | 'triangle-replica'
    | 'correspondence-quest'
    | 'false-evidence'
    | 'congruence-puzzle'
    | 'reasoning-master'
    | 'discover-check'
    | 'congruence-challenge';
  inputMode:
    | 'multiple-choice'
    | 'multi-select-criteria'
    | 'correspondence-match'
    | 'numeric'
    | 'superposition-align'
    | 'triangle-replica'
    | 'reasoning-steps';
  prompt: string;
  diagram: CongruenceDiagramSpec;
  evidenceNotes?: string[];
  choices?: { value: string; label: string }[];
  correspondenceConfig?: {
    sourceLabels: [string, string, string];
    targetLabels: [string, string, string];
    sourceVertices: TriangleVertices;
    targetVertices: TriangleVertices;
  };
  superpositionConfig?: {
    targetVertices: TriangleVertices;
    initialMovableVertices: TriangleVertices;
    requireReflectionHint?: boolean;
  };
  replicaConfig?: {
    referenceVertices: TriangleVertices;
    initialMovableVertices: TriangleVertices;
    tolerancePx?: number;
  };
  reasoningSteps?: CongruenceReasoningStep[];
  correctValue: string;
  acceptedValues?: string[];
  unitSuffix?: string;
  numericTolerance?: number;
  misconceptionHints?: { triggerValue: string; message: string }[];
  hints: HintLadder;
  conceptExplanation: string;
  workedSolution: string;
}

export interface CongruenceDiscoverLesson {
  id: string;
  stageLevelId: 'mm-07-congruence';
  order: number;
  conceptId: GeometryConceptId;
  title: string;
  definition: string;
  keyConditions: string[];
  workedExample: string;
  readAloudText: string;
  diagram: CongruenceDiagramSpec;
  checkQuestion: CongruenceQuestion;
}

export interface CongruenceExploreMission {
  id: string;
  stageLevelId: 'mm-07-congruence';
  labId: 'superposition-lab' | 'criteria-lab' | 'insufficient-lab';
  title: string;
  instruction: string;
  targetDescription: string;
}

// ============================================================
// Stage 08: mm-08-similarity — Triangle Similarity
// ============================================================

export type SimilarityCriterion = 'AA' | 'SAS' | 'SSS' | 'insufficient' | 'congruent-k1';

export interface SimilarityTrianglePanel {
  vertices: TriangleVertices;
  vertexLabels?: [string, string, string];
  sideMarks?: { ab?: 0 | 1 | 2 | 3; bc?: 0 | 1 | 2 | 3; ca?: 0 | 1 | 2 | 3 };
  angleMarks?: { a?: 0 | 1 | 2 | 3; b?: 0 | 1 | 2 | 3; c?: 0 | 1 | 2 | 3 };
  rightAngleVertex?: 'A' | 'B' | 'C' | null;
  sideLabels?: { ab?: string; bc?: string; ca?: string };
  angleLabels?: { a?: string; b?: string; c?: string };
}

export interface SimilarityDiagramSpec {
  mode: 'single' | 'dual' | 'parallel-split' | 'shadow-indirect' | 'area-grid';
  primary: SimilarityTrianglePanel;
  secondary?: SimilarityTrianglePanel;
  parallelSplit?: {
    vertices: TriangleVertices;
    splitRatioT: number;
    nonParallelDelta?: number;
    vertexLabels?: [string, string, string];
    cutLabels?: [string, string];
    showParallelArrows?: boolean;
    segmentLabels?: {
      ad?: string;
      db?: string;
      ae?: string;
      ec?: string;
      de?: string;
      bc?: string;
    };
  };
  shadowScene?: {
    objectTitle: string;
    observerTitle: string;
    objectHeightLabel: string;
    objectShadowLabel: string;
    observerHeightLabel: string;
    observerShadowLabel: string;
  };
  areaGrid?: {
    k: number;
    baseLabel?: string;
    heightLabel?: string;
    unitLabel?: string;
  };
  scaleFactorLabel?: string;
  notToScale?: boolean;
  caption?: string;
}

export interface SimilarityReasoningStep {
  id: string;
  prompt: string;
  choices: { value: string; label: string }[];
  correctValue: string;
  acceptedValues?: string[];
  stepExplanation: string;
}

export interface SimilarityQuestion {
  id: string;
  stageLevelId: 'mm-08-similarity';
  conceptId: GeometryConceptId;
  rewardConceptId: string;
  difficulty: DifficultyTier;
  miniGameId:
    | 'similarity-matcher'
    | 'scale-master'
    | 'ratio-detective'
    | 'similarity-inspector'
    | 'missing-side-hunter'
    | 'parallel-path'
    | 'shadow-explorer'
    | 'area-scaling-challenge'
    | 'similarity-reasoning'
    | 'discover-check'
    | 'similarity-challenge';
  inputMode:
    | 'multiple-choice'
    | 'multi-select-similarity'
    | 'numeric'
    | 'scale-construct'
    | 'reasoning-steps';
  prompt: string;
  diagram: SimilarityDiagramSpec;
  evidenceNotes?: string[];
  choices?: { value: string; label: string }[];
  scaleConstructConfig?: {
    referenceVertices: TriangleVertices;
    targetScaleFactor: number;
    initialScaleFactor?: number;
    minScale?: number;
    maxScale?: number;
    stepScale?: number;
    toleranceScale?: number;
    allowNonUniformTrap?: boolean;
  };
  reasoningSteps?: SimilarityReasoningStep[];
  correctValue: string;
  acceptedValues?: string[];
  unitSuffix?: string;
  numericTolerance?: number;
  misconceptionHints?: { triggerValue: string; message: string }[];
  hints: HintLadder;
  conceptExplanation: string;
  workedSolution: string;
}

export interface SimilarityDiscoverLesson {
  id: string;
  stageLevelId: 'mm-08-similarity';
  order: number;
  conceptId: GeometryConceptId;
  title: string;
  definition: string;
  keyConditions: string[];
  workedExample: string;
  readAloudText: string;
  diagram: SimilarityDiagramSpec;
  checkQuestion: SimilarityQuestion;
}

export interface SimilarityExploreMission {
  id: string;
  stageLevelId: 'mm-08-similarity';
  labId:
    | 'similarity-transform-lab'
    | 'similarity-criteria-lab'
    | 'parallel-line-lab'
    | 'area-scaling-lab';
  title: string;
  instruction: string;
  targetDescription: string;
}

// ============================================================
// Stage 09: mm-09-pythagorean — Pythagorean Theorem
// ============================================================

export type PythagoreanSquareDisplayMode = 'side-lengths' | 'square-areas' | 'rearrangement';

export interface PythagoreanDiagramSpec {
  mode:
    | 'right-triangle'
    | 'side-squares'
    | 'converse-triangle'
    | 'coordinate-distance'
    | 'rectangle-diagonal'
    | 'ladder-wall';
  legA?: number;
  legB?: number;
  hypotenuseC?: number;
  sideA?: number;
  sideB?: number;
  sideC?: number;
  rotationDeg?: number;
  labels?: {
    a?: string;
    b?: string;
    c?: string;
    areaA?: string;
    areaB?: string;
    areaC?: string;
  };
  highlightHypotenuse?: boolean;
  squareDisplay?: PythagoreanSquareDisplayMode;
  points?: {
    p1: Point2D;
    p2: Point2D;
    label1?: string;
    label2?: string;
  };
  ladderScene?: {
    wallLabel: string;
    groundLabel: string;
    ladderLabel: string;
    objectContext?: 'ladder' | 'ramp' | 'navigation';
  };
  unitLabel?: string;
  notToScale?: boolean;
  caption?: string;
}

export interface PythagoreanReasoningStep {
  id: string;
  prompt: string;
  choices: { value: string; label: string }[];
  correctValue: string;
  acceptedValues?: string[];
  stepExplanation: string;
}

export interface PythagoreanQuestion {
  id: string;
  stageLevelId: 'mm-09-pythagorean';
  conceptId: GeometryConceptId;
  rewardConceptId: string;
  difficulty: DifficultyTier;
  miniGameId:
    | 'hypotenuse-hunter'
    | 'missing-leg-mystery'
    | 'triple-match'
    | 'right-triangle-detective'
    | 'square-puzzle'
    | 'distance-explorer'
    | 'real-world-rescue'
    | 'pythagorean-reasoning'
    | 'discover-check'
    | 'pythagorean-challenge';
  inputMode:
    | 'multiple-choice'
    | 'multi-select-triples'
    | 'numeric-or-radical'
    | 'converse-classify'
    | 'reasoning-steps';
  prompt: string;
  diagram: PythagoreanDiagramSpec;
  evidenceNotes?: string[];
  choices?: { value: string; label: string }[];
  requireExactRadical?: boolean;
  reasoningSteps?: PythagoreanReasoningStep[];
  correctValue: string;
  acceptedValues?: string[];
  unitSuffix?: string;
  numericTolerance?: number;
  misconceptionHints?: { triggerValue: string; message: string }[];
  hints: HintLadder;
  conceptExplanation: string;
  workedSolution: string;
}

export interface PythagoreanDiscoverLesson {
  id: string;
  stageLevelId: 'mm-09-pythagorean';
  order: number;
  conceptId: GeometryConceptId;
  title: string;
  definition: string;
  formulaRule: string;
  keyConditions: string[];
  workedExample: string;
  readAloudText: string;
  diagram: PythagoreanDiagramSpec;
  checkQuestion: PythagoreanQuestion;
}

export interface PythagoreanExploreMission {
  id: string;
  stageLevelId: 'mm-09-pythagorean';
  labId:
    | 'pythagorean-area-lab'
    | 'right-triangle-lab'
    | 'converse-lab'
    | 'distance-diagonal-lab';
  title: string;
  instruction: string;
  targetDescription: string;
}

// ============================================================
// Stage 10: mm-10-quadrilaterals — Quadrilaterals & Hierarchy
// (Inclusive trapezoid convention: >= 1 pair of parallel sides)
// ============================================================

export interface QuadrilateralVertices {
  a: Point2D;
  b: Point2D;
  c: Point2D;
  d: Point2D;
}

export type QuadrilateralFamily =
  | 'quadrilateral'
  | 'trapezoid'
  | 'isosceles-trapezoid'
  | 'parallelogram'
  | 'rectangle'
  | 'rhombus'
  | 'square'
  | 'kite';

export interface QuadrilateralDiagramSpec {
  mode:
    | 'quad-polygon'
    | 'diagonal-overlay'
    | 'area-height'
    | 'hierarchy-tree'
    | 'invalid-quad';
  vertices?: QuadrilateralVertices;
  vertexLabels?: [string, string, string, string];
  sideLabels?: { ab?: string; bc?: string; cd?: string; da?: string };
  angleLabels?: { a?: string; b?: string; c?: string; d?: string };
  sideMarks?: { ab?: 0 | 1 | 2; bc?: 0 | 1 | 2; cd?: 0 | 1 | 2; da?: 0 | 1 | 2 };
  parallelMarks?: { ab?: 0 | 1 | 2; bc?: 0 | 1 | 2; cd?: 0 | 1 | 2; da?: 0 | 1 | 2 };
  rightAngles?: { a?: boolean; b?: boolean; c?: boolean; d?: boolean; center?: boolean };
  showDiagonals?: boolean;
  diagonalLabels?: { ac?: string; bd?: string };
  heightLine?: {
    from: Point2D;
    to: Point2D;
    label: string;
  };
  highlightFamily?: QuadrilateralFamily;
  notToScale?: boolean;
  caption?: string;
}

export interface QuadrilateralReasoningStep {
  id: string;
  prompt: string;
  choices: { value: string; label: string }[];
  correctValue: string;
  acceptedValues?: string[];
  stepExplanation: string;
}

export interface QuadrilateralQuestion {
  id: string;
  stageLevelId: 'mm-10-quadrilaterals';
  conceptId: GeometryConceptId;
  rewardConceptId: string;
  difficulty: DifficultyTier;
  miniGameId:
    | 'quadrilateral-sorter'
    | 'shape-architect'
    | 'diagonal-detective'
    | 'quad-angle-hunter'
    | 'area-expedition'
    | 'perimeter-quest'
    | 'family-tree-challenge'
    | 'quadrilateral-reasoning'
    | 'discover-check'
    | 'quadrilaterals-challenge';
  inputMode:
    | 'multiple-choice'
    | 'multi-select-families'
    | 'numeric'
    | 'quad-construct'
    | 'reasoning-steps';
  prompt: string;
  diagram: QuadrilateralDiagramSpec;
  choices?: { value: string; label: string }[];
  constructConfig?: {
    targetFamily: QuadrilateralFamily;
    initialVertices: QuadrilateralVertices;
    mustNotBeSquare?: boolean;
  };
  reasoningSteps?: QuadrilateralReasoningStep[];
  correctValue: string;
  acceptedValues?: string[];
  unitSuffix?: string;
  numericTolerance?: number;
  misconceptionHints?: { triggerValue: string; message: string }[];
  hints: HintLadder;
  conceptExplanation: string;
  workedSolution: string;
}

export interface QuadrilateralDiscoverLesson {
  id: string;
  stageLevelId: 'mm-10-quadrilaterals';
  order: number;
  conceptId: GeometryConceptId;
  title: string;
  definition: string;
  propertySummary: string;
  keyConditions: string[];
  workedExample: string;
  readAloudText: string;
  diagram: QuadrilateralDiagramSpec;
  checkQuestion: QuadrilateralQuestion;
}

export interface QuadrilateralExploreMission {
  id: string;
  stageLevelId: 'mm-10-quadrilaterals';
  labId:
    | 'quad-transform-lab'
    | 'parallelogram-family-lab'
    | 'diagonal-lab'
    | 'quad-area-lab'
    | 'hierarchy-tree-lab';
  title: string;
  instruction: string;
  targetDescription: string;
}

export interface ActivitySessionRecord {
  compositeId: string;
  profileId: string;
  activityId: string;
  worldId: WorldId;
  levelId: string;
  stageType: LearningStageType;
  miniGameId?: PracticeMiniGameId;
  currentStepIndex: number;
  totalSteps?: number;
  difficulty: DifficultyTier;
  questionIds: string[];
  selectedAnswers: Record<string, string>;
  resultsByStep: Record<string, boolean>;
  hintTiersUsed: Record<string, number>;
  attemptsByStep: Record<string, number>;
  completedMissionIds?: string[];
  customState?: Record<string, unknown>;
  completionEventId: string;
  activityType: ActivityType;
  status: 'in_progress' | 'paused' | 'completed';
  startedAt: string;
  updatedAt: string;
}

export interface ConceptPerformanceRecord {
  compositeId: string;
  profileId: string;
  conceptId: EducationalConceptId;
  worldId: WorldId;
  levelId: string;
  bestDifficulty: DifficultyTier;
  correctCount: number;
  incorrectCount: number;
  masteryPercent: number;
  adaptiveState: AdaptiveDifficultyState;
  lastPracticedAt: string;
  confidencePercent?: number;
  evidenceCount?: number;
  independentSuccessCount?: number;
  assistedSuccessCount?: number;
  statusBand?: MasteryClassificationBand;
  recentQuestionIds?: string[];
  activeMisconceptions?: MisconceptionRecord[];
  recommendedDifficulty?: DifficultyTier;
  difficultyCooldownRemaining?: number;
  processedEventIds?: string[];
}

// ============================================================
// Stage 11: mm-11-proofs — Mathematical Proof Builder
// & Stage 01-12 Boss / Summit Synthesis
// ============================================================

export type ProofFactKind =
  | 'given-fact'
  | 'segment-eq'
  | 'angle-eq'
  | 'angle-measure'
  | 'angle-sum'
  | 'parallel'
  | 'perpendicular'
  | 'midpoint'
  | 'bisector'
  | 'triangle-congruence'
  | 'triangle-similarity'
  | 'proportion'
  | 'quadrilateral-property'
  | 'right-triangle'
  | 'pythagorean-relation'
  | 'linear-pair'
  | 'vertical-angles'
  | 'isosceles-property'
  | 'visual-assumption'
  | 'contradiction';

export type ProofInferenceRuleId =
  | 'given'
  | 'def-midpoint'
  | 'def-angle-bisector'
  | 'def-perpendicular'
  | 'def-right-angle'
  | 'vertical-angles'
  | 'linear-pair'
  | 'supplementary-angles'
  | 'complementary-angles'
  | 'corresponding-angles'
  | 'alternate-interior-angles'
  | 'co-interior-angles'
  | 'triangle-angle-sum'
  | 'exterior-angle-theorem'
  | 'isosceles-base-angles'
  | 'isosceles-converse'
  | 'reflexive-property'
  | 'symmetric-property'
  | 'transitive-substitution'
  | 'sss-congruence'
  | 'sas-congruence'
  | 'asa-congruence'
  | 'aas-congruence'
  | 'rhs-congruence'
  | 'cpctc'
  | 'aa-similarity'
  | 'sas-similarity'
  | 'sss-similarity'
  | 'similar-sides-proportional'
  | 'parallelogram-opposite-sides'
  | 'parallelogram-opposite-angles'
  | 'parallelogram-diagonals-bisect'
  | 'rectangle-right-angles'
  | 'rhombus-equal-sides'
  | 'pythagorean-theorem'
  | 'pythagorean-converse'
  | 'algebraic-simplification'
  | 'visual-guess-invalid';

export interface ProofInferenceRule {
  id: ProofInferenceRuleId;
  label: string;
  category:
    | 'given'
    | 'definitions'
    | 'angles-parallel'
    | 'triangles'
    | 'congruence'
    | 'similarity'
    | 'quadrilaterals'
    | 'pythagorean'
    | 'algebra'
    | 'invalid';
  description: string;
  minPremises: number;
}

export interface ProofGivenFact {
  id: string;
  statement: string;
  kind: ProofFactKind;
  note?: string;
}

export interface ProofCandidateStepRule {
  canonicalStatement: string;
  displayStatement: string;
  kind: ProofFactKind;
  validRules: {
    ruleId: ProofInferenceRuleId;
    /** Each inner array is one valid set of required premise IDs (Given IDs or canonical statements of earlier steps). */
    requiredPremiseSets: string[][];
  }[];
  isVisualOnlyTrap?: boolean;
  contradictsGiven?: boolean;
  invalidReason?: string;
}

export interface ProofUserStep {
  stepId: string;
  statement: string;
  ruleId: ProofInferenceRuleId | '';
  premiseIds: string[];
}

export interface ProofStepDiagnostic {
  stepId: string;
  stepNumber: number;
  valid: boolean;
  errorCode?:
    | 'empty-statement'
    | 'missing-rule'
    | 'missing-premises'
    | 'circular-reasoning'
    | 'visual-only-claim'
    | 'contradicts-given'
    | 'wrong-correspondence'
    | 'invalid-inference'
    | 'unrecognized-statement'
    | 'dependency-invalidated';
  message: string;
  affectedDownstreamStepIds?: string[];
}

export interface ProofBuilderValidationResult {
  isCompleteProof: boolean;
  allStepsValid: boolean;
  conclusionReached: boolean;
  stepDiagnostics: ProofStepDiagnostic[];
  summaryMessage: string;
}

export interface ProofDiagramSegment {
  from: string;
  to: string;
  dashed?: boolean;
  ticks?: 0 | 1 | 2 | 3;
  parallelArrows?: 0 | 1 | 2;
  label?: string;
  highlight?: boolean;
}

export interface ProofDiagramPoint {
  label: string;
  x: number;
  y: number;
  labelOffset?: { dx: number; dy: number };
}

export interface ProofDiagramAngleMark {
  vertex: string;
  rayA: string;
  rayB: string;
  arcs?: 1 | 2 | 3;
  rightAngle?: boolean;
  label?: string;
  highlight?: boolean;
}

export interface ProofDiagramSpec {
  points: ProofDiagramPoint[];
  segments: ProofDiagramSegment[];
  angles?: ProofDiagramAngleMark[];
  notToScale?: boolean;
  caption?: string;
}

export interface ProofPuzzleSpec {
  id: string;
  title: string;
  prompt: string;
  givens: ProofGivenFact[];
  goalStatement: string;
  /** Alternative equivalent canonical goal statements (e.g., △DEF ≅ △ABC vs △ABC ≅ △DEF). */
  acceptedGoalStatements?: string[];
  /** Allowed statement cards / options students can add or write in the two-column builder */
  statementBank: {
    id: string;
    statement: string;
    helperNote?: string;
  }[];
  /** Allowed inference rules shown in the Reason dropdown */
  allowedRuleIds: ProofInferenceRuleId[];
  /** Formal deduction rules for checking any valid proof path & order */
  deductionRules: ProofCandidateStepRule[];
  /** Ordered sample worked proof (used ONLY when student clicks Inspect Worked Solution) */
  workedProof: {
    statement: string;
    ruleId: ProofInferenceRuleId;
    premiseLabels: string[];
    explanation: string;
  }[];
  minExpectedSteps: number;
  diagram: ProofDiagramSpec;
  hints: HintLadder;
  conceptExplanation: string;
}

export interface ProofSequenceItem {
  id: string;
  statement: string;
  ruleId: ProofInferenceRuleId;
  dependsOn: string[];
}

export interface ProofQuestion {
  id: string;
  stageLevelId: 'mm-11-proofs' | 'mm-12-summit-boss';
  conceptId: GeometryConceptId;
  rewardConceptId: string;
  difficulty: DifficultyTier;
  miniGameId:
    | 'statement-reason-match'
    | 'missing-proof-step'
    | 'proof-sequence'
    | 'proof-detective'
    | 'congruence-proof-builder'
    | 'similarity-proof-builder'
    | 'independent-geometry-proof'
    | 'discover-check'
    | 'proofs-challenge';
  inputMode:
    | 'multiple-choice'
    | 'missing-step'
    | 'proof-sequence'
    | 'flaw-detective'
    | 'two-column-builder';
  prompt: string;
  diagram: ProofDiagramSpec;
  givens?: ProofGivenFact[];
  goalStatement?: string;
  choices?: { value: string; label: string; reasonLabel?: string }[];
  missingStepContext?: {
    existingSteps: { stepNumber: number; statement: string; reason: string }[];
    targetStepNumber: number;
    targetStatement?: string;
    targetReason?: string;
  };
  sequenceItems?: ProofSequenceItem[];
  flawSteps?: {
    id: string;
    stepNumber: number;
    statement: string;
    reason: string;
    isFlawed: boolean;
    flawDescription?: string;
  }[];
  proofPuzzle?: ProofPuzzleSpec;
  correctValue: string;
  acceptedValues?: string[];
  misconceptionHints?: { triggerValue: string; message: string }[];
  hints: HintLadder;
  conceptExplanation: string;
  workedSolution: string;
}

export interface ProofDiscoverLesson {
  id: string;
  stageLevelId: 'mm-11-proofs';
  order: number;
  conceptId: GeometryConceptId;
  title: string;
  definition: string;
  keyRules: string[];
  workedExample: string;
  readAloudText: string;
  diagram: ProofDiagramSpec;
  sampleRows?: { stepNumber: number; statement: string; reason: string }[];
  checkQuestion: ProofQuestion;
}

export interface ProofExploreMission {
  id: string;
  stageLevelId: 'mm-11-proofs';
  labId:
    | 'dependency-graph-lab'
    | 'congruence-ssa-lab'
    | 'parallel-sum-proof-lab'
    | 'flaw-inspector-lab';
  title: string;
  instruction: string;
  targetDescription: string;
}

export interface BossEncounterMeta {
  levelId: string;
  stageNumber: number;
  bossName: string;
  guardianTitle: string;
  subtitle: string;
  introNarrative: string;
  victoryMessage: string;
  crestKind: 'angles' | 'triangle' | 'compass' | 'prism' | 'scale' | 'pythagoras' | 'quad' | 'proof' | 'summit';
  roundCount: number;
}

export interface SummitChapterDefinition {
  id: string;
  chapterNumber: number;
  title: string;
  subtitle: string;
  coveredStageIds: string[];
  conceptIds: GeometryConceptId[];
  description: string;
}

