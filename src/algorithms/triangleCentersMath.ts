import {
  CenterConstructionTaskSpec,
  CenterLocationClass,
  CircleDraft,
  ConstructionSegment,
  Point2D,
  TriangleCenterKind,
  TriangleCenterQuestion,
  TriangleSideKey,
  TriangleVertexKey,
  TriangleVertices,
} from '../types';
import {
  AltitudeGeometryResult,
  AngleBisectorGeometryResult,
  computeInternalAngleBisector,
  computeMidpoint,
  computeTriangleAltitude,
  computeTriangleAreaFromCoordinates,
  computeTriangleMedian,
  computeTrianglePerpendicularBisector,
  getSideVertices,
  intersectLines,
  MedianGeometryResult,
  normalizeMultiClassificationKey,
  PerpendicularBisectorGeometryResult,
  pointToLineDistance,
  pointToSegmentDistance,
  projectPointOntoLine,
  SPECIAL_LINES_EPS,
  SPECIAL_LINES_TOLERANCES,
  validateAltitudeConstruction,
  validateAngleBisectorConstruction,
  validateMedianConstruction,
  validatePerpendicularBisectorConstruction,
  vecAdd,
  vecCross,
  vecDistance,
  vecDot,
  vecLength,
  vecScale,
  vecSub,
} from './specialLinesMath';
import { areSidesEqual } from './triangleMath';

export const CENTERS_EPS = 1e-6;

export const CENTERS_TOLERANCES = {
  centerPointSnapPx: 14,
  circleRadiusTolerancePx: 11,
  concurrencyTolerance: 1e-3,
  ratioTolerance: 1e-4,
  equilateralRelativeTol: 0.02,
} as const;

export interface CentroidSegmentInfo {
  vertexKey: TriangleVertexKey;
  midpoint: Point2D;
  totalMedianUnits: number;
  vertexToCentroidUnits: number;
  centroidToMidpointUnits: number;
  ratioVGtoGM: number;
}

export interface SubdivisionTriangleInfo {
  id: string;
  label: string;
  vertices: TriangleVertices;
  areaUnits2: number;
}

export interface CentroidResult {
  point: Point2D;
  locationClass: 'inside';
  medians: [MedianGeometryResult, MedianGeometryResult, MedianGeometryResult];
  segments: [CentroidSegmentInfo, CentroidSegmentInfo, CentroidSegmentInfo];
  subdivisionTriangles: SubdivisionTriangleInfo[];
  totalAreaUnits2: number;
  concurrencyResidual: number;
}

export interface OrthocenterResult {
  point: Point2D;
  locationClass: 'inside' | 'on-vertex' | 'outside';
  rightAngleVertex: TriangleVertexKey | null;
  angleClass: 'acute' | 'right' | 'obtuse';
  externalAltitudeCount: number;
  altitudes: [AltitudeGeometryResult, AltitudeGeometryResult, AltitudeGeometryResult];
  concurrencyResidual: number;
}

export interface CircumcenterResult {
  center: Point2D;
  radius: number;
  vertexDistances: { a: number; b: number; c: number };
  locationClass: 'inside' | 'on-hypotenuse-midpoint' | 'outside';
  hypotenuseSideKey: TriangleSideKey | null;
  rightAngleVertex: TriangleVertexKey | null;
  angleClass: 'acute' | 'right' | 'obtuse';
  perpendicularBisectors: [
    PerpendicularBisectorGeometryResult,
    PerpendicularBisectorGeometryResult,
    PerpendicularBisectorGeometryResult,
  ];
  concurrencyResidual: number;
}

export interface IncenterResult {
  center: Point2D;
  inradius: number;
  locationClass: 'inside';
  areaUnits2: number;
  semiperimeterUnits: number;
  sideDistances: { ab: number; bc: number; ca: number };
  tangencyFeet: { ab: Point2D; bc: Point2D; ca: Point2D };
  vertexTangentLengths: { a: number; b: number; c: number };
  angleBisectors: [
    AngleBisectorGeometryResult,
    AngleBisectorGeometryResult,
    AngleBisectorGeometryResult,
  ];
  concurrencyResidual: number;
}

export interface EulerLineResult {
  defined: boolean;
  isEquilateral: boolean;
  reason?: string;
  centroid: Point2D;
  orthocenter: Point2D;
  circumcenter: Point2D;
  incenter: Point2D;
  distanceGH: number;
  distanceGO: number;
  distanceOH: number;
  ratioGHtoGO: number | null;
  collinearityResidual: number;
  incenterDistanceToEulerLine: number;
}

export interface TriangleCentersSummary {
  isNonDegenerate: boolean;
  areaUnits2: number;
  isEquilateral: boolean;
  isIsosceles: boolean;
  isoscelesApexVertex: TriangleVertexKey | null;
  angleClass: 'acute' | 'right' | 'obtuse';
  centroid: CentroidResult | null;
  orthocenter: OrthocenterResult | null;
  circumcenter: CircumcenterResult | null;
  incenter: IncenterResult | null;
  eulerLine: EulerLineResult | null;
}

export interface PointClassificationResult {
  location: 'inside' | 'on-vertex' | 'on-side' | 'outside';
  vertexKey?: TriangleVertexKey;
  sideKey?: TriangleSideKey;
}

// ============================================================
// 1. Non-Degeneracy & Point-in-Triangle Helpers
// ============================================================

export function isTriangleNonDegenerate(
  vertices: TriangleVertices,
  minAreaCoord = 1e-6
): boolean {
  const { a, b, c } = vertices;
  if (
    !Number.isFinite(a.x) ||
    !Number.isFinite(a.y) ||
    !Number.isFinite(b.x) ||
    !Number.isFinite(b.y) ||
    !Number.isFinite(c.x) ||
    !Number.isFinite(c.y)
  ) {
    return false;
  }
  const cross = Math.abs(vecCross(vecSub(b, a), vecSub(c, a)));
  if (!Number.isFinite(cross) || cross <= minAreaCoord * 2) return false;
  const minSide = Math.min(vecDistance(a, b), vecDistance(b, c), vecDistance(c, a));
  return minSide > CENTERS_EPS;
}

function classifyAngleClassFromSides(ab: number, bc: number, ca: number): {
  angleClass: 'acute' | 'right' | 'obtuse';
  rightVertex: TriangleVertexKey | null;
  hypotenuseSideKey: TriangleSideKey | null;
} {
  const sidesSq: { key: TriangleSideKey; oppVertex: TriangleVertexKey; sq: number }[] = [
    { key: 'BC', oppVertex: 'A', sq: bc * bc },
    { key: 'CA', oppVertex: 'B', sq: ca * ca },
    { key: 'AB', oppVertex: 'C', sq: ab * ab },
  ];
  sidesSq.sort((u, v) => v.sq - u.sq);
  const longest = sidesSq[0];
  const sumOthers = sidesSq[1].sq + sidesSq[2].sq;
  const tol = Math.max(1e-5, longest.sq * 0.025);
  if (Math.abs(longest.sq - sumOthers) <= tol) {
    return {
      angleClass: 'right',
      rightVertex: longest.oppVertex,
      hypotenuseSideKey: longest.key,
    };
  }
  if (longest.sq > sumOthers + tol) {
    return { angleClass: 'obtuse', rightVertex: null, hypotenuseSideKey: null };
  }
  return { angleClass: 'acute', rightVertex: null, hypotenuseSideKey: null };
}

export function classifyPointInTriangle(
  point: Point2D,
  vertices: TriangleVertices,
  tol = 1e-3
): PointClassificationResult {
  const { a, b, c } = vertices;
  if (vecDistance(point, a) <= tol) return { location: 'on-vertex', vertexKey: 'A' };
  if (vecDistance(point, b) <= tol) return { location: 'on-vertex', vertexKey: 'B' };
  if (vecDistance(point, c) <= tol) return { location: 'on-vertex', vertexKey: 'C' };

  if (pointToSegmentDistance(point, a, b) <= tol) return { location: 'on-side', sideKey: 'AB' };
  if (pointToSegmentDistance(point, b, c) <= tol) return { location: 'on-side', sideKey: 'BC' };
  if (pointToSegmentDistance(point, c, a) <= tol) return { location: 'on-side', sideKey: 'CA' };

  // Barycentric cross-product signs (orientation-independent)
  const s1 = vecCross(vecSub(b, a), vecSub(point, a));
  const s2 = vecCross(vecSub(c, b), vecSub(point, b));
  const s3 = vecCross(vecSub(a, c), vecSub(point, c));

  const allPositive = s1 > 0 && s2 > 0 && s3 > 0;
  const allNegative = s1 < 0 && s2 < 0 && s3 < 0;
  if (allPositive || allNegative) {
    return { location: 'inside' };
  }
  return { location: 'outside' };
}

export function validateConcurrency(
  lines: [Point2D, Point2D][],
  tol: number = CENTERS_TOLERANCES.concurrencyTolerance
): { concurrent: boolean; intersection: Point2D | null; maxResidual: number } {
  if (lines.length < 2) {
    return { concurrent: false, intersection: null, maxResidual: Infinity };
  }

  // Pick pair of lines with largest |cross| determinant for numerical stability
  let bestHit: Point2D | null = null;
  let bestScore = -1;
  for (let i = 0; i < lines.length; i += 1) {
    for (let j = i + 1; j < lines.length; j += 1) {
      const r = vecSub(lines[i][1], lines[i][0]);
      const s = vecSub(lines[j][1], lines[j][0]);
      const det = Math.abs(vecCross(r, s));
      if (det > bestScore) {
        const hit = intersectLines(lines[i][0], lines[i][1], lines[j][0], lines[j][1]);
        if (hit) {
          bestScore = det;
          bestHit = hit.point;
        }
      }
    }
  }

  if (!bestHit) {
    return { concurrent: false, intersection: null, maxResidual: Infinity };
  }

  let maxResidual = 0;
  for (const [p1, p2] of lines) {
    const d = pointToLineDistance(bestHit, p1, p2);
    if (d > maxResidual) maxResidual = d;
  }

  return {
    concurrent: maxResidual <= tol,
    intersection: bestHit,
    maxResidual,
  };
}

// ============================================================
// 2. Exact Four Triangle Centers
// ============================================================

export function computeSubdivisionTriangleAreas(
  vertices: TriangleVertices,
  unitScalePx = 1
): SubdivisionTriangleInfo[] {
  if (!isTriangleNonDegenerate(vertices)) return [];
  const g: Point2D = {
    x: (vertices.a.x + vertices.b.x + vertices.c.x) / 3,
    y: (vertices.a.y + vertices.b.y + vertices.c.y) / 3,
  };
  const mBC = computeMidpoint(vertices.b, vertices.c);
  const mCA = computeMidpoint(vertices.c, vertices.a);
  const mAB = computeMidpoint(vertices.a, vertices.b);

  const defs: { id: string; label: string; vertices: TriangleVertices }[] = [
    { id: 'sub-1', label: '△G-A-M_AB', vertices: { a: g, b: vertices.a, c: mAB } },
    { id: 'sub-2', label: '△G-M_AB-B', vertices: { a: g, b: mAB, c: vertices.b } },
    { id: 'sub-3', label: '△G-B-M_BC', vertices: { a: g, b: vertices.b, c: mBC } },
    { id: 'sub-4', label: '△G-M_BC-C', vertices: { a: g, b: mBC, c: vertices.c } },
    { id: 'sub-5', label: '△G-C-M_CA', vertices: { a: g, b: vertices.c, c: mCA } },
    { id: 'sub-6', label: '△G-M_CA-A', vertices: { a: g, b: mCA, c: vertices.a } },
  ];

  return defs.map((entry) => ({
    ...entry,
    areaUnits2: computeTriangleAreaFromCoordinates(entry.vertices, unitScalePx).areaUnits2,
  }));
}

export function computeCentroid(
  vertices: TriangleVertices,
  unitScalePx = 1
): CentroidResult | null {
  if (!isTriangleNonDegenerate(vertices)) return null;

  const point: Point2D = {
    x: (vertices.a.x + vertices.b.x + vertices.c.x) / 3,
    y: (vertices.a.y + vertices.b.y + vertices.c.y) / 3,
  };

  const medA = computeTriangleMedian(vertices, 'A', unitScalePx);
  const medB = computeTriangleMedian(vertices, 'B', unitScalePx);
  const medC = computeTriangleMedian(vertices, 'C', unitScalePx);
  if (!medA || !medB || !medC) return null;

  const medians: [MedianGeometryResult, MedianGeometryResult, MedianGeometryResult] = [
    medA,
    medB,
    medC,
  ];

  const segments = medians.map((m) => {
    const vg = vecDistance(m.vertex, point) / unitScalePx;
    const gm = vecDistance(point, m.midpoint) / unitScalePx;
    return {
      vertexKey: m.vertexKey,
      midpoint: m.midpoint,
      totalMedianUnits: m.lengthUnits,
      vertexToCentroidUnits: vg,
      centroidToMidpointUnits: gm,
      ratioVGtoGM: gm > CENTERS_EPS ? vg / gm : 2,
    };
  }) as [CentroidSegmentInfo, CentroidSegmentInfo, CentroidSegmentInfo];

  const concurrency = validateConcurrency([
    [medA.vertex, medA.midpoint],
    [medB.vertex, medB.midpoint],
    [medC.vertex, medC.midpoint],
  ]);

  const subdivisionTriangles = computeSubdivisionTriangleAreas(vertices, unitScalePx);
  const totalAreaUnits2 = computeTriangleAreaFromCoordinates(vertices, unitScalePx).areaUnits2;

  return {
    point,
    locationClass: 'inside',
    medians,
    segments,
    subdivisionTriangles,
    totalAreaUnits2,
    concurrencyResidual: concurrency.maxResidual,
  };
}

export function computeOrthocenter(
  vertices: TriangleVertices,
  unitScalePx = 1
): OrthocenterResult | null {
  if (!isTriangleNonDegenerate(vertices)) return null;

  const altA = computeTriangleAltitude(vertices, 'A', unitScalePx);
  const altB = computeTriangleAltitude(vertices, 'B', unitScalePx);
  const altC = computeTriangleAltitude(vertices, 'C', unitScalePx);
  if (!altA || !altB || !altC) return null;

  const ab = vecDistance(vertices.a, vertices.b);
  const bc = vecDistance(vertices.b, vertices.c);
  const ca = vecDistance(vertices.c, vertices.a);
  const angleInfo = classifyAngleClassFromSides(ab, bc, ca);

  // Altitude lines always go from each vertex perpendicular to its opposite side line
  const buildPerpLine = (v: Point2D, opp1: Point2D, opp2: Point2D): [Point2D, Point2D] => {
    const dir = vecSub(opp2, opp1);
    const perp = { x: -dir.y, y: dir.x };
    return [v, vecAdd(v, perp)];
  };

  const lines: [Point2D, Point2D][] = [
    buildPerpLine(vertices.a, vertices.b, vertices.c),
    buildPerpLine(vertices.b, vertices.c, vertices.a),
    buildPerpLine(vertices.c, vertices.a, vertices.b),
  ];

  const concurrency = validateConcurrency(lines, Math.max(1e-3, unitScalePx * 0.05));
  if (!concurrency.intersection) return null;

  const externalCount = [altA, altB, altC].filter((a) => a.isExternal).length;
  const point = concurrency.intersection;

  const locationClass: OrthocenterResult['locationClass'] =
    angleInfo.angleClass === 'right'
      ? 'on-vertex'
      : angleInfo.angleClass === 'obtuse'
      ? 'outside'
      : 'inside';

  return {
    point,
    locationClass,
    rightAngleVertex: angleInfo.rightVertex,
    angleClass: angleInfo.angleClass,
    externalAltitudeCount: externalCount,
    altitudes: [altA, altB, altC],
    concurrencyResidual: concurrency.maxResidual,
  };
}

export function computeCircumcenter(
  vertices: TriangleVertices,
  unitScalePx = 1
): CircumcenterResult | null {
  if (!isTriangleNonDegenerate(vertices)) return null;

  const span = Math.max(
    100,
    vecDistance(vertices.a, vertices.b),
    vecDistance(vertices.b, vertices.c),
    vecDistance(vertices.c, vertices.a)
  );
  const pbAB = computeTrianglePerpendicularBisector(vertices, 'AB', span, unitScalePx);
  const pbBC = computeTrianglePerpendicularBisector(vertices, 'BC', span, unitScalePx);
  const pbCA = computeTrianglePerpendicularBisector(vertices, 'CA', span, unitScalePx);
  if (!pbAB || !pbBC || !pbCA) return null;

  const concurrency = validateConcurrency(
    [
      [pbAB.lineStart, pbAB.lineEnd],
      [pbBC.lineStart, pbBC.lineEnd],
      [pbCA.lineStart, pbCA.lineEnd],
    ],
    Math.max(1e-3, unitScalePx * 0.05)
  );
  if (!concurrency.intersection) return null;

  const center = concurrency.intersection;
  const dA = vecDistance(center, vertices.a) / unitScalePx;
  const dB = vecDistance(center, vertices.b) / unitScalePx;
  const dC = vecDistance(center, vertices.c) / unitScalePx;
  const radius = (dA + dB + dC) / 3;

  const ab = vecDistance(vertices.a, vertices.b);
  const bc = vecDistance(vertices.b, vertices.c);
  const ca = vecDistance(vertices.c, vertices.a);
  const angleInfo = classifyAngleClassFromSides(ab, bc, ca);

  const locationClass: CircumcenterResult['locationClass'] =
    angleInfo.angleClass === 'right'
      ? 'on-hypotenuse-midpoint'
      : angleInfo.angleClass === 'obtuse'
      ? 'outside'
      : 'inside';

  return {
    center,
    radius,
    vertexDistances: { a: dA, b: dB, c: dC },
    locationClass,
    hypotenuseSideKey: angleInfo.hypotenuseSideKey,
    rightAngleVertex: angleInfo.rightVertex,
    angleClass: angleInfo.angleClass,
    perpendicularBisectors: [pbAB, pbBC, pbCA],
    concurrencyResidual: concurrency.maxResidual,
  };
}

export function computeIncenter(
  vertices: TriangleVertices,
  unitScalePx = 1
): IncenterResult | null {
  if (!isTriangleNonDegenerate(vertices)) return null;

  const { a: ptA, b: ptB, c: ptC } = vertices;
  const sideA = vecDistance(ptB, ptC); // opposite A
  const sideB = vecDistance(ptC, ptA); // opposite B
  const sideC = vecDistance(ptA, ptB); // opposite C
  const perimPx = sideA + sideB + sideC;
  if (perimPx <= CENTERS_EPS) return null;

  const center: Point2D = {
    x: (sideA * ptA.x + sideB * ptB.x + sideC * ptC.x) / perimPx,
    y: (sideA * ptA.y + sideB * ptB.y + sideC * ptC.y) / perimPx,
  };

  const areaUnits2 = computeTriangleAreaFromCoordinates(vertices, unitScalePx).areaUnits2;
  const perimUnits = perimPx / unitScalePx;
  const semiperimeterUnits = perimUnits / 2;
  const inradius = semiperimeterUnits > CENTERS_EPS ? areaUnits2 / semiperimeterUnits : 0;

  const projAB = projectPointOntoLine(center, ptA, ptB);
  const projBC = projectPointOntoLine(center, ptB, ptC);
  const projCA = projectPointOntoLine(center, ptC, ptA);
  if (!projAB || !projBC || !projCA) return null;

  const bisA = computeInternalAngleBisector(vertices, 'A', unitScalePx);
  const bisB = computeInternalAngleBisector(vertices, 'B', unitScalePx);
  const bisC = computeInternalAngleBisector(vertices, 'C', unitScalePx);
  if (!bisA || !bisB || !bisC) return null;

  const concurrency = validateConcurrency(
    [
      [bisA.vertex, bisA.intersectionPoint],
      [bisB.vertex, bisB.intersectionPoint],
      [bisC.vertex, bisC.intersectionPoint],
    ],
    Math.max(1e-3, unitScalePx * 0.05)
  );

  const aU = sideA / unitScalePx;
  const bU = sideB / unitScalePx;
  const cU = sideC / unitScalePx;

  return {
    center,
    inradius,
    locationClass: 'inside',
    areaUnits2,
    semiperimeterUnits,
    sideDistances: {
      ab: projAB.distancePx / unitScalePx,
      bc: projBC.distancePx / unitScalePx,
      ca: projCA.distancePx / unitScalePx,
    },
    tangencyFeet: {
      ab: projAB.foot,
      bc: projBC.foot,
      ca: projCA.foot,
    },
    vertexTangentLengths: {
      a: Math.max(0, semiperimeterUnits - aU),
      b: Math.max(0, semiperimeterUnits - bU),
      c: Math.max(0, semiperimeterUnits - cU),
    },
    angleBisectors: [bisA, bisB, bisC],
    concurrencyResidual: concurrency.maxResidual,
  };
}

export function computeEulerLine(
  vertices: TriangleVertices,
  unitScalePx = 1
): EulerLineResult | null {
  const g = computeCentroid(vertices, unitScalePx);
  const h = computeOrthocenter(vertices, unitScalePx);
  const o = computeCircumcenter(vertices, unitScalePx);
  const i = computeIncenter(vertices, unitScalePx);
  if (!g || !h || !o || !i) return null;

  const ab = vecDistance(vertices.a, vertices.b);
  const bc = vecDistance(vertices.b, vertices.c);
  const ca = vecDistance(vertices.c, vertices.a);
  const isEquilateral =
    areSidesEqual(ab, bc, CENTERS_TOLERANCES.equilateralRelativeTol) &&
    areSidesEqual(bc, ca, CENTERS_TOLERANCES.equilateralRelativeTol) &&
    areSidesEqual(ab, ca, CENTERS_TOLERANCES.equilateralRelativeTol);

  const dGH = vecDistance(g.point, h.point) / unitScalePx;
  const dGO = vecDistance(g.point, o.center) / unitScalePx;
  const dOH = vecDistance(o.center, h.point) / unitScalePx;

  if (isEquilateral || dGO <= Math.max(1e-4, 0.5 / unitScalePx)) {
    return {
      defined: false,
      isEquilateral: true,
      reason:
        'Equilateral triangle: G, H, O, and I all coincide at one center point, so no unique Euler line is defined.',
      centroid: g.point,
      orthocenter: h.point,
      circumcenter: o.center,
      incenter: i.center,
      distanceGH: 0,
      distanceGO: 0,
      distanceOH: 0,
      ratioGHtoGO: null,
      collinearityResidual: 0,
      incenterDistanceToEulerLine: 0,
    };
  }

  const collinearityResidual =
    pointToLineDistance(g.point, o.center, h.point) / unitScalePx;
  const incenterDistanceToEulerLine =
    pointToLineDistance(i.center, o.center, h.point) / unitScalePx;

  return {
    defined: true,
    isEquilateral: false,
    centroid: g.point,
    orthocenter: h.point,
    circumcenter: o.center,
    incenter: i.center,
    distanceGH: dGH,
    distanceGO: dGO,
    distanceOH: dOH,
    ratioGHtoGO: dGO > CENTERS_EPS ? dGH / dGO : null,
    collinearityResidual,
    incenterDistanceToEulerLine,
  };
}

export function computeTriangleCentersSummary(
  vertices: TriangleVertices,
  unitScalePx = 1
): TriangleCentersSummary {
  if (!isTriangleNonDegenerate(vertices)) {
    return {
      isNonDegenerate: false,
      areaUnits2: 0,
      isEquilateral: false,
      isIsosceles: false,
      isoscelesApexVertex: null,
      angleClass: 'acute',
      centroid: null,
      orthocenter: null,
      circumcenter: null,
      incenter: null,
      eulerLine: null,
    };
  }

  const ab = vecDistance(vertices.a, vertices.b);
  const bc = vecDistance(vertices.b, vertices.c);
  const ca = vecDistance(vertices.c, vertices.a);
  const eqAB_BC = areSidesEqual(ab, bc, CENTERS_TOLERANCES.equilateralRelativeTol);
  const eqBC_CA = areSidesEqual(bc, ca, CENTERS_TOLERANCES.equilateralRelativeTol);
  const eqAB_CA = areSidesEqual(ab, ca, CENTERS_TOLERANCES.equilateralRelativeTol);
  const isEquilateral = eqAB_BC && eqBC_CA && eqAB_CA;
  const isIsosceles = eqAB_BC || eqBC_CA || eqAB_CA;

  let isoscelesApexVertex: TriangleVertexKey | null = null;
  if (!isEquilateral && isIsosceles) {
    if (eqAB_CA) isoscelesApexVertex = 'A';
    else if (eqAB_BC) isoscelesApexVertex = 'B';
    else if (eqBC_CA) isoscelesApexVertex = 'C';
  }

  const angleInfo = classifyAngleClassFromSides(ab, bc, ca);
  const areaUnits2 = computeTriangleAreaFromCoordinates(vertices, unitScalePx).areaUnits2;

  return {
    isNonDegenerate: true,
    areaUnits2,
    isEquilateral,
    isIsosceles,
    isoscelesApexVertex,
    angleClass: angleInfo.angleClass,
    centroid: computeCentroid(vertices, unitScalePx),
    orthocenter: computeOrthocenter(vertices, unitScalePx),
    circumcenter: computeCircumcenter(vertices, unitScalePx),
    incenter: computeIncenter(vertices, unitScalePx),
    eulerLine: computeEulerLine(vertices, unitScalePx),
  };
}

// ============================================================
// 3. Adaptive SVG Viewport Calculation
// ============================================================

export interface SvgViewportBox {
  minX: number;
  minY: number;
  width: number;
  height: number;
}

const DEFAULT_SVG_VIEWBOX: SvgViewportBox = { minX: -24, minY: -18, width: 408, height: 296 };

/**
 * Computes an adaptive SVG viewBox covering the triangle, external orthocenters,
 * external circumcenters, and circumcircles without clipping or distorting extreme triangles.
 */
export function computeAdaptiveCentersViewBox(
  vertices: TriangleVertices,
  options?: {
    includeCenters?: boolean;
    includeCircumcircle?: boolean;
    extraPoints?: Point2D[];
    extraCircles?: CircleDraft[];
  }
): SvgViewportBox {
  let minX = Math.min(vertices.a.x, vertices.b.x, vertices.c.x);
  let maxX = Math.max(vertices.a.x, vertices.b.x, vertices.c.x);
  let minY = Math.min(vertices.a.y, vertices.b.y, vertices.c.y);
  let maxY = Math.max(vertices.a.y, vertices.b.y, vertices.c.y);

  const absorbPoint = (pt: Point2D, pad = 28) => {
    if (!Number.isFinite(pt.x) || !Number.isFinite(pt.y)) return;
    // Clamp extreme blowups if near-collinear triangle creates an astronomical circumcenter
    if (Math.abs(pt.x) > 1200 || Math.abs(pt.y) > 1200) return;
    minX = Math.min(minX, pt.x - pad);
    maxX = Math.max(maxX, pt.x + pad);
    minY = Math.min(minY, pt.y - pad);
    maxY = Math.max(maxY, pt.y + pad);
  };

  if (options?.includeCenters) {
    const h = computeOrthocenter(vertices, 25);
    if (h) absorbPoint(h.point, 26);
    const o = computeCircumcenter(vertices, 25);
    if (o) {
      absorbPoint(o.center, 26);
      if (options.includeCircumcircle) {
        const rPx = o.radius * 25;
        if (Number.isFinite(rPx) && rPx <= 420) {
          minX = Math.min(minX, o.center.x - rPx - 18);
          maxX = Math.max(maxX, o.center.x + rPx + 18);
          minY = Math.min(minY, o.center.y - rPx - 18);
          maxY = Math.max(maxY, o.center.y + rPx + 18);
        }
      }
    }
  }

  for (const pt of options?.extraPoints ?? []) {
    absorbPoint(pt, 24);
  }
  for (const c of options?.extraCircles ?? []) {
    if (
      Number.isFinite(c.center.x) &&
      Number.isFinite(c.center.y) &&
      Number.isFinite(c.radiusPx) &&
      c.radiusPx <= 420
    ) {
      minX = Math.min(minX, c.center.x - c.radiusPx - 18);
      maxX = Math.max(maxX, c.center.x + c.radiusPx + 18);
      minY = Math.min(minY, c.center.y - c.radiusPx - 18);
      maxY = Math.max(maxY, c.center.y + c.radiusPx + 18);
    }
  }

  minX = Math.min(minX, DEFAULT_SVG_VIEWBOX.minX);
  minY = Math.min(minY, DEFAULT_SVG_VIEWBOX.minY);
  maxX = Math.max(maxX, DEFAULT_SVG_VIEWBOX.minX + DEFAULT_SVG_VIEWBOX.width);
  maxY = Math.max(maxY, DEFAULT_SVG_VIEWBOX.minY + DEFAULT_SVG_VIEWBOX.height);

  return {
    minX: Math.round(minX),
    minY: Math.round(minY),
    width: Math.round(Math.max(DEFAULT_SVG_VIEWBOX.width, maxX - minX)),
    height: Math.round(Math.max(DEFAULT_SVG_VIEWBOX.height, maxY - minY)),
  };
}

// ============================================================
// 4. Interactive Center & Circle Construction Validators
// ============================================================

export interface CenterConstructionOutcome {
  valid: boolean;
  reason: string;
}

export function getExactCenterPoint(
  vertices: TriangleVertices,
  centerKind: TriangleCenterKind,
  unitScalePx = 25
): Point2D | null {
  switch (centerKind) {
    case 'centroid':
      return computeCentroid(vertices, unitScalePx)?.point ?? null;
    case 'orthocenter':
      return computeOrthocenter(vertices, unitScalePx)?.point ?? null;
    case 'circumcenter':
      return computeCircumcenter(vertices, unitScalePx)?.center ?? null;
    case 'incenter':
      return computeIncenter(vertices, unitScalePx)?.center ?? null;
  }
}

export function getCenterLabelTitle(kind: TriangleCenterKind): string {
  switch (kind) {
    case 'centroid':
      return 'Centroid (G)';
    case 'orthocenter':
      return 'Orthocenter (H)';
    case 'circumcenter':
      return 'Circumcenter (O)';
    case 'incenter':
      return 'Incenter (I)';
  }
}

export function validateCenterPointPlacement(
  vertices: TriangleVertices,
  centerKind: TriangleCenterKind,
  point: Point2D,
  tolPx: number = CENTERS_TOLERANCES.centerPointSnapPx
): CenterConstructionOutcome {
  const exact = getExactCenterPoint(vertices, centerKind);
  if (!exact) {
    return { valid: false, reason: 'Triangle is degenerate; use a non-flat triangle.' };
  }

  const dist = vecDistance(point, exact);
  if (dist <= tolPx) {
    return {
      valid: true,
      reason: `Spot on! Your placed point matches the ${getCenterLabelTitle(centerKind)}.`,
    };
  }

  // Diagnostic hints tailored to each center
  const loc = classifyPointInTriangle(point, vertices, 4);
  if ((centerKind === 'centroid' || centerKind === 'incenter') && loc.location === 'outside') {
    return {
      valid: false,
      reason: `The ${getCenterLabelTitle(centerKind)} ALWAYS lies strictly inside a triangle — yours is currently outside.`,
    };
  }

  const summary = computeTriangleCentersSummary(vertices, 25);
  if (centerKind === 'orthocenter') {
    if (summary.angleClass === 'obtuse' && loc.location === 'inside') {
      return {
        valid: false,
        reason:
          'In an obtuse triangle, the three altitude lines meet OUTSIDE the triangle — extend the altitudes past the obtuse vertex.',
      };
    }
    if (summary.angleClass === 'right' && summary.orthocenter?.rightAngleVertex) {
      return {
        valid: false,
        reason: `In a right triangle, the orthocenter lies right on the 90° vertex (${summary.orthocenter.rightAngleVertex}).`,
      };
    }
  }

  if (centerKind === 'circumcenter') {
    if (summary.angleClass === 'obtuse' && loc.location === 'inside') {
      return {
        valid: false,
        reason:
          'In an obtuse triangle, the circumcenter lies OUTSIDE the triangle across from the longest side.',
      };
    }
    if (summary.angleClass === 'right' && summary.circumcenter?.hypotenuseSideKey) {
      return {
        valid: false,
        reason: `In a right triangle, the circumcenter is the exact midpoint of the hypotenuse (${summary.circumcenter.hypotenuseSideKey}).`,
      };
    }
  }

  return {
    valid: false,
    reason: `Your point is ${dist.toFixed(1)} px away from the ${getCenterLabelTitle(centerKind)}. Intersect two accurate lines first, then snap or move the marker to their intersection.`,
  };
}

export function validateCircumcircleConstruction(
  vertices: TriangleVertices,
  center: Point2D,
  radiusPx: number,
  tolCenterPx: number = CENTERS_TOLERANCES.centerPointSnapPx,
  tolRadiusPx: number = CENTERS_TOLERANCES.circleRadiusTolerancePx
): CenterConstructionOutcome {
  const circum = computeCircumcenter(vertices, 25);
  if (!circum) {
    return { valid: false, reason: 'Triangle is degenerate; cannot construct circumcircle.' };
  }

  if (!Number.isFinite(radiusPx) || radiusPx < 8) {
    return {
      valid: false,
      reason: 'Set a positive circle radius so the circle expands out to touch all three vertices.',
    };
  }

  const dA = vecDistance(center, vertices.a);
  const dB = vecDistance(center, vertices.b);
  const dC = vecDistance(center, vertices.c);

  const errA = Math.abs(dA - radiusPx);
  const errB = Math.abs(dB - radiusPx);
  const errC = Math.abs(dC - radiusPx);

  const touchedCount = [errA, errB, errC].filter((e) => e <= tolRadiusPx).length;
  const centerDist = vecDistance(center, circum.center);

  if (centerDist <= tolCenterPx && touchedCount === 3) {
    return {
      valid: true,
      reason: `Valid circumcircle! Center matches circumcenter O and passes through all 3 vertices (OA = OB = OC = ${(
        radiusPx / 25
      ).toFixed(2)} u).`,
    };
  }

  if (centerDist > tolCenterPx) {
    return {
      valid: false,
      reason: `The circle center is not yet at circumcenter O (currently touching ${touchedCount}/3 vertices). Intersect two perpendicular bisectors first so the center is equidistant from A, B, and C.`,
    };
  }

  return {
    valid: false,
    reason: `Good center O, but your radius passes near only ${touchedCount}/3 vertices. Adjust the radius until the circle passes directly through A, B, and C.`,
  };
}

export function validateIncircleConstruction(
  vertices: TriangleVertices,
  center: Point2D,
  radiusPx: number,
  tolCenterPx: number = CENTERS_TOLERANCES.centerPointSnapPx,
  tolRadiusPx: number = 9.5
): CenterConstructionOutcome {
  const inc = computeIncenter(vertices, 25);
  if (!inc) {
    return { valid: false, reason: 'Triangle is degenerate; cannot construct incircle.' };
  }

  if (!Number.isFinite(radiusPx) || radiusPx < 5) {
    return {
      valid: false,
      reason: 'Set a positive incircle radius extending perpendicularly from the center to a side.',
    };
  }

  const loc = classifyPointInTriangle(center, vertices, 1);
  if (loc.location !== 'inside') {
    return {
      valid: false,
      reason: 'The incircle center (incenter I) must lie strictly inside the triangle.',
    };
  }

  const segDistAB = pointToSegmentDistance(center, vertices.a, vertices.b);
  const segDistBC = pointToSegmentDistance(center, vertices.b, vertices.c);
  const segDistCA = pointToSegmentDistance(center, vertices.c, vertices.a);
  const minSideDist = Math.min(segDistAB, segDistBC, segDistCA);

  // Reject circles that cross past any side outside the triangle
  if (radiusPx > minSideDist + tolRadiusPx) {
    return {
      valid: false,
      reason:
        'Your circle crosses outside at least one triangle side! An incircle must stay inside the triangle and just touch (be tangent to) all three sides.',
    };
  }

  const errAB = Math.abs(segDistAB - radiusPx);
  const errBC = Math.abs(segDistBC - radiusPx);
  const errCA = Math.abs(segDistCA - radiusPx);
  const tangentCount = [errAB, errBC, errCA].filter((e) => e <= tolRadiusPx).length;

  const centerDist = vecDistance(center, inc.center);
  if (centerDist <= tolCenterPx && tangentCount === 3) {
    return {
      valid: true,
      reason: `Valid incircle! Center matches incenter I and is tangent to all 3 sides (inradius r = ${(
        radiusPx / 25
      ).toFixed(2)} u).`,
    };
  }

  if (centerDist > tolCenterPx) {
    return {
      valid: false,
      reason: `Your circle center is not at incenter I yet (tangent to ${tangentCount}/3 sides). Intersect two internal angle bisectors so distances to all 3 sides match.`,
    };
  }

  return {
    valid: false,
    reason: `Good incenter I! Adjust the radius slightly to the perpendicular distance from I to a side so it touches all 3 sides cleanly (currently ${tangentCount}/3 tangent).`,
  };
}

export interface StudentCenterConstructionState {
  vertices?: TriangleVertices;
  segments?: ConstructionSegment[];
  placedPoint?: Point2D | null;
  circle?: CircleDraft | null;
}

export function validateMultiCenterConstructionTask(
  task: CenterConstructionTaskSpec,
  state: StudentCenterConstructionState,
  verticesOverride?: TriangleVertices
): {
  isComplete: boolean;
  feedbackMessage: string;
  matchedSteps: number;
  totalSteps: number;
} {
  const vertices = verticesOverride ?? state.vertices ?? task.initialVertices;
  const segments = state.segments ?? [];
  const requiredLines = task.requiredLines ?? [];

  let totalSteps = requiredLines.length;
  if (task.requireCenterPoint) totalSteps += 1;
  if (task.requireCircumcircle) totalSteps += 1;
  if (task.requireIncircle) totalSteps += 1;

  let matchedSteps = 0;
  const missingReasons: string[] = [];

  // 1. Validate any required construction lines
  for (const req of requiredLines) {
    const ok = segments.some((seg) => {
      if (req.kind === 'altitude') {
        if (req.vertex) return validateAltitudeConstruction(vertices, req.vertex, seg.p1, seg.p2).valid;
        return (['A', 'B', 'C'] as TriangleVertexKey[]).some(
          (v) => validateAltitudeConstruction(vertices, v, seg.p1, seg.p2).valid
        );
      }
      if (req.kind === 'median') {
        if (req.vertex) return validateMedianConstruction(vertices, req.vertex, seg.p1, seg.p2).valid;
        return (['A', 'B', 'C'] as TriangleVertexKey[]).some(
          (v) => validateMedianConstruction(vertices, v, seg.p1, seg.p2).valid
        );
      }
      if (req.kind === 'angle-bisector') {
        if (req.vertex) {
          return validateAngleBisectorConstruction(vertices, req.vertex, seg.p1, seg.p2).valid;
        }
        return (['A', 'B', 'C'] as TriangleVertexKey[]).some(
          (v) => validateAngleBisectorConstruction(vertices, v, seg.p1, seg.p2).valid
        );
      }
      const sideTargets: TriangleSideKey[] = req.side ? [req.side] : ['AB', 'BC', 'CA'];
      return sideTargets.some((sk) => {
        const s = getSideVertices(vertices, sk);
        return validatePerpendicularBisectorConstruction(s.p1, s.p2, seg.p1, seg.p2, sk).valid;
      });
    });

    if (ok) {
      matchedSteps += 1;
    } else {
      missingReasons.push(`Line needed: ${req.label}`);
    }
  }

  // Also ensure distinct lines when task asks for two generic lines of the same kind (without fixed vertex/side)
  if (requiredLines.length >= 2 && segments.length >= 2 && missingReasons.length === 0) {
    const distinctCount = new Set(
      segments.map((s) => `${Math.round((s.p1.x + s.p2.x) / 8)}-${Math.round((s.p1.y + s.p2.y) / 8)}`)
    ).size;
    if (distinctCount < 2 && requiredLines.every((r) => !r.vertex && !r.side)) {
      matchedSteps = Math.max(0, matchedSteps - 1);
      missingReasons.push('Construct two DIFFERENT lines (not duplicates of the same line) so they intersect at a unique point.');
    }
  }

  // 2. Validate center point placement if required
  if (task.requireCenterPoint) {
    if (!state.placedPoint) {
      missingReasons.push(
        `Place the ${getCenterLabelTitle(task.requireCenterPoint)} marker on the canvas.`
      );
    } else {
      const check = validateCenterPointPlacement(
        vertices,
        task.requireCenterPoint,
        state.placedPoint
      );
      if (check.valid) {
        matchedSteps += 1;
      } else {
        missingReasons.push(check.reason);
      }
    }
  }

  // 3. Validate circumcircle if required
  if (task.requireCircumcircle) {
    if (!state.circle) {
      missingReasons.push('Draw and size the Circumcircle so it passes through vertices A, B, and C.');
    } else {
      const check = validateCircumcircleConstruction(
        vertices,
        state.circle.center,
        state.circle.radiusPx
      );
      if (check.valid) {
        matchedSteps += 1;
      } else {
        missingReasons.push(check.reason);
      }
    }
  }

  // 4. Validate incircle if required
  if (task.requireIncircle) {
    if (!state.circle) {
      missingReasons.push('Draw and size the Incircle inside the triangle tangent to all 3 sides.');
    } else {
      const check = validateIncircleConstruction(
        vertices,
        state.circle.center,
        state.circle.radiusPx
      );
      if (check.valid) {
        matchedSteps += 1;
      } else {
        missingReasons.push(check.reason);
      }
    }
  }

  const isComplete = missingReasons.length === 0 && totalSteps > 0;
  return {
    isComplete,
    matchedSteps,
    totalSteps,
    feedbackMessage: isComplete
      ? `All ${totalSteps} geometric construction requirement(s) verified!`
      : missingReasons[0] ?? 'Complete all construction steps before checking.',
  };
}

// ============================================================
// 5. Question Answer Validation
// ============================================================

function parseNumericInput(raw: string): number | null {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/°|deg|degrees|cm|mm|m|sq units|units\^2|units²|units|unit|u\^2|u²|u/g, '')
    .trim();
  if (!cleaned || !/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function validateCenterQuestionAnswer(
  question: TriangleCenterQuestion,
  rawSubmission: string
): {
  validInput: boolean;
  isCorrect: boolean;
  feedbackTitle: string;
  feedbackBody: string;
  workedSolution: string;
} {
  const trimmed = rawSubmission.trim();
  if (!trimmed) {
    return {
      validInput: false,
      isCorrect: false,
      feedbackTitle: 'Select, Enter, or Construct an Answer',
      feedbackBody: 'Complete your response or geometric construction before clicking Check.',
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'center-construct' && question.constructionTask) {
    let payload: StudentCenterConstructionState;
    try {
      payload = JSON.parse(trimmed) as StudentCenterConstructionState;
    } catch {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Construction Missing',
        feedbackBody: 'Place your lines, center marker, or circle before checking.',
        workedSolution: question.workedSolution,
      };
    }

    const hasAnything =
      Boolean(payload.placedPoint) ||
      Boolean(payload.circle) ||
      (Array.isArray(payload.segments) && payload.segments.length > 0);
    if (!hasAnything) {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Nothing Constructed Yet',
        feedbackBody: 'Place the requested geometric elements on the triangle before clicking Check.',
        workedSolution: question.workedSolution,
      };
    }

    const outcome = validateMultiCenterConstructionTask(question.constructionTask, payload);
    return {
      validInput: true,
      isCorrect: outcome.isComplete,
      feedbackTitle: outcome.isComplete
        ? 'Geometric Construction Verified!'
        : 'Adjust Construction & Retry',
      feedbackBody: outcome.isComplete
        ? `${outcome.feedbackMessage} ${question.conceptExplanation}`
        : `${outcome.feedbackMessage} Zero XP is deducted for retrying.`,
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'multi-select-centers') {
    let chosen: string[] = [];
    try {
      const parsed = trimmed.startsWith('[')
        ? (JSON.parse(trimmed) as string[])
        : trimmed.split(/[,|]/);
      chosen = parsed.map((s) => String(s).trim()).filter(Boolean);
    } catch {
      chosen = [];
    }

    if (chosen.length === 0) {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Choose At Least One Option',
        feedbackBody: 'Select all centers or statements supported by the geometric evidence.',
        workedSolution: question.workedSolution,
      };
    }

    const expectedKey = normalizeMultiClassificationKey(question.correctValue.split(/[,|]/));
    const chosenKey = normalizeMultiClassificationKey(chosen);
    const isCorrect = expectedKey === chosenKey;
    const misconception = question.misconceptionHints?.find(
      (m) => normalizeMultiClassificationKey(m.triggerValue.split(/[,|]/)) === chosenKey
    );

    return {
      validInput: true,
      isCorrect,
      feedbackTitle: isCorrect ? 'Exact Evidence Match!' : 'Check All Geometric Evidence',
      feedbackBody: isCorrect
        ? question.conceptExplanation
        : misconception?.message ??
          'Verify which special lines, right angles, midpoints, or tangent circles are explicitly shown.',
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'numeric') {
    const parsed = parseNumericInput(trimmed);
    if (parsed === null) {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Check Number Format',
        feedbackBody: 'Enter a valid numerical measurement (for example, 8 or 2.5).',
        workedSolution: question.workedSolution,
      };
    }

    const targets = (
      question.acceptedValues && question.acceptedValues.length > 0
        ? question.acceptedValues
        : [question.correctValue]
    )
      .map((v) => parseNumericInput(v))
      .filter((v): v is number => v !== null);

    const tol = question.numericTolerance ?? 0.08;
    const isCorrect = targets.some((t) => Math.abs(parsed - t) <= tol);
    const misconception = question.misconceptionHints?.find((m) => {
      const val = parseNumericInput(m.triggerValue);
      return val !== null && Math.abs(parsed - val) <= tol;
    });

    return {
      validInput: true,
      isCorrect,
      feedbackTitle: isCorrect
        ? `Correct! ${question.correctValue}${question.unitSuffix ?? ''}`
        : 'Not Quite Yet — Check Your Ratio or Formula',
      feedbackBody: isCorrect
        ? question.conceptExplanation
        : misconception?.message ??
          'Check whether the distance is vertex-to-centroid (2/3), centroid-to-midpoint (1/3), 1/6 area, or r = Area / s.',
      workedSolution: question.workedSolution,
    };
  }

  const normalized = trimmed.toLowerCase();
  const accepted = (
    question.acceptedValues && question.acceptedValues.length > 0
      ? question.acceptedValues
      : [question.correctValue]
  ).map((v) => v.trim().toLowerCase());

  const isCorrect = accepted.includes(normalized);
  const misconception = question.misconceptionHints?.find(
    (m) => m.triggerValue.trim().toLowerCase() === normalized
  );

  return {
    validInput: true,
    isCorrect,
    feedbackTitle: isCorrect ? 'Spot On!' : 'Not Quite Yet — Try Again',
    feedbackBody: isCorrect
      ? question.conceptExplanation
      : misconception?.message ??
        'Rely strictly on defining lines, equidistant properties, and markings (no XP is deducted for retrying).',
    workedSolution: question.workedSolution,
  };
}
