import {
  ConstructionSegment,
  ConstructionTaskSpec,
  Point2D,
  SpecialLineQuestion,
  TriangleSideKey,
  TriangleVertexKey,
  TriangleVertices,
} from '../types';
import {
  areSidesEqual,
  computeTriangleAreaPx2,
  computeTriangleMeasurements,
  distanceBetweenPoints,
  TRIANGLE_TOLERANCES,
} from './triangleMath';

export const SPECIAL_LINES_EPS = 1e-6;

export const SPECIAL_LINES_TOLERANCES = {
  vertexSnapPx: 14,
  pointOnLinePx: 8.5,
  midpointSnapPx: 8.5,
  perpendicularAngleDeg: 3.5,
  angleBisectorDeg: 3.5,
  relativeLengthTolerance: 0.035,
  minSegmentLengthPx: 18,
  defaultUnitScalePx: TRIANGLE_TOLERANCES.unitScalePx,
} as const;

export interface LineProjectionResult {
  foot: Point2D;
  /** Parametric coordinate along (lineA -> lineB); [0, 1] means on segment. */
  t: number;
  distancePx: number;
  isOnSegment: boolean;
  isExtendedBeforeA: boolean;
  isExtendedPastB: boolean;
}

export interface LineIntersectionResult {
  point: Point2D;
  t1: number;
  t2: number;
}

export interface AltitudeGeometryResult {
  vertexKey: TriangleVertexKey;
  oppositeSideKey: TriangleSideKey;
  vertex: Point2D;
  oppA: Point2D;
  oppB: Point2D;
  foot: Point2D;
  t: number;
  isInternal: boolean;
  isExternal: boolean;
  coincidesWithSide: boolean;
  coincidingVertex?: TriangleVertexKey;
  extensionSegment?: { from: Point2D; to: Point2D };
  lengthPx: number;
  heightUnits: number;
  baseUnits: number;
  areaUnits2: number;
}

export interface MedianGeometryResult {
  vertexKey: TriangleVertexKey;
  oppositeSideKey: TriangleSideKey;
  vertex: Point2D;
  oppA: Point2D;
  oppB: Point2D;
  midpoint: Point2D;
  lengthPx: number;
  lengthUnits: number;
  halfSide1Units: number;
  halfSide2Units: number;
  subTriangle1AreaUnits2: number;
  subTriangle2AreaUnits2: number;
  totalAreaUnits2: number;
}

export interface AngleBisectorGeometryResult {
  vertexKey: TriangleVertexKey;
  oppositeSideKey: TriangleSideKey;
  vertex: Point2D;
  adj1: Point2D;
  adj2: Point2D;
  direction: Point2D;
  intersectionPoint: Point2D;
  lengthPx: number;
  lengthUnits: number;
  totalAngleDeg: number;
  halfAngleDeg: number;
  adj1Units: number;
  adj2Units: number;
  oppSeg1Units: number;
  oppSeg2Units: number;
}

export interface PerpendicularBisectorGeometryResult {
  sideKey?: TriangleSideKey;
  p1: Point2D;
  p2: Point2D;
  midpoint: Point2D;
  normal: Point2D;
  lineStart: Point2D;
  lineEnd: Point2D;
  sideLengthUnits: number;
  halfSideUnits: number;
  passesThroughOppositeVertex?: boolean;
}

// ============================================================
// 1. Vector & Basic Coordinate Primitives
// ============================================================

export function vecAdd(a: Point2D, b: Point2D): Point2D {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function vecSub(a: Point2D, b: Point2D): Point2D {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function vecScale(v: Point2D, scalar: number): Point2D {
  return { x: v.x * scalar, y: v.y * scalar };
}

export function vecDot(a: Point2D, b: Point2D): number {
  return a.x * b.x + a.y * b.y;
}

export function vecCross(a: Point2D, b: Point2D): number {
  return a.x * b.y - a.y * b.x;
}

export function vecLength(v: Point2D): number {
  return Math.hypot(v.x, v.y);
}

export function vecDistance(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function vecNormalize(v: Point2D): Point2D | null {
  const len = vecLength(v);
  if (!Number.isFinite(len) || len <= SPECIAL_LINES_EPS) return null;
  return { x: v.x / len, y: v.y / len };
}

export function computeMidpoint(a: Point2D, b: Point2D): Point2D {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function areNumbersApproximatelyEqual(
  a: number,
  b: number,
  relativeTol: number = SPECIAL_LINES_TOLERANCES.relativeLengthTolerance,
  absoluteMinTol = 1e-4
): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  const scale = Math.max(Math.abs(a), Math.abs(b));
  return Math.abs(a - b) <= Math.max(absoluteMinTol, scale * relativeTol);
}

export function computeAngleBetweenVectorsDeg(u: Point2D, v: Point2D): number | null {
  const nu = vecNormalize(u);
  const nv = vecNormalize(v);
  if (!nu || !nv) return null;
  const dot = Math.max(-1, Math.min(1, vecDot(nu, nv)));
  return (Math.acos(dot) * 180) / Math.PI;
}

export function areVectorsPerpendicular(
  u: Point2D,
  v: Point2D,
  angleTolDeg: number = SPECIAL_LINES_TOLERANCES.perpendicularAngleDeg
): boolean {
  const deg = computeAngleBetweenVectorsDeg(u, v);
  if (deg === null) return false;
  return Math.abs(deg - 90) <= angleTolDeg;
}

export function arePointsCollinear(
  a: Point2D,
  b: Point2D,
  c: Point2D,
  distanceTolPx = 1.5
): boolean {
  const ab = vecSub(b, a);
  const len = vecLength(ab);
  if (len <= SPECIAL_LINES_EPS) return true;
  const dist = Math.abs(vecCross(ab, vecSub(c, a))) / len;
  return dist <= distanceTolPx;
}

// ============================================================
// 2. Projection, Perpendiculars, Distances & Intersections
// ============================================================

export function projectPointOntoLine(
  point: Point2D,
  lineA: Point2D,
  lineB: Point2D
): LineProjectionResult | null {
  const ab = vecSub(lineB, lineA);
  const lenSq = vecDot(ab, ab);
  if (!Number.isFinite(lenSq) || lenSq <= SPECIAL_LINES_EPS) {
    return null;
  }
  const ap = vecSub(point, lineA);
  const t = vecDot(ap, ab) / lenSq;
  const foot = vecAdd(lineA, vecScale(ab, t));
  const distancePx = vecDistance(point, foot);
  const segTolT = 0.025;
  return {
    foot,
    t,
    distancePx,
    isOnSegment: t >= -segTolT && t <= 1 + segTolT,
    isExtendedBeforeA: t < -segTolT,
    isExtendedPastB: t > 1 + segTolT,
  };
}

export function computePerpendicularFoot(
  point: Point2D,
  lineA: Point2D,
  lineB: Point2D
): Point2D | null {
  return projectPointOntoLine(point, lineA, lineB)?.foot ?? null;
}

export function computePerpendicularDirection(lineA: Point2D, lineB: Point2D): Point2D | null {
  const dir = vecNormalize(vecSub(lineB, lineA));
  if (!dir) return null;
  return { x: -dir.y, y: dir.x };
}

export function pointToLineDistance(point: Point2D, lineA: Point2D, lineB: Point2D): number {
  const proj = projectPointOntoLine(point, lineA, lineB);
  if (!proj) return vecDistance(point, lineA);
  return proj.distancePx;
}

export function pointToSegmentDistance(point: Point2D, segA: Point2D, segB: Point2D): number {
  const ab = vecSub(segB, segA);
  const lenSq = vecDot(ab, ab);
  if (lenSq <= SPECIAL_LINES_EPS) return vecDistance(point, segA);
  const t = Math.max(0, Math.min(1, vecDot(vecSub(point, segA), ab) / lenSq));
  const closest = vecAdd(segA, vecScale(ab, t));
  return vecDistance(point, closest);
}

export function isPointOnLine(
  point: Point2D,
  lineA: Point2D,
  lineB: Point2D,
  tolPx: number = SPECIAL_LINES_TOLERANCES.pointOnLinePx
): boolean {
  const len = vecDistance(lineA, lineB);
  if (len <= SPECIAL_LINES_EPS) return vecDistance(point, lineA) <= tolPx;
  return pointToLineDistance(point, lineA, lineB) <= tolPx;
}

export function isPointOnSegment(
  point: Point2D,
  segA: Point2D,
  segB: Point2D,
  tolPx: number = SPECIAL_LINES_TOLERANCES.pointOnLinePx
): boolean {
  return pointToSegmentDistance(point, segA, segB) <= tolPx;
}

export function intersectLines(
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
  p4: Point2D
): LineIntersectionResult | null {
  const r = vecSub(p2, p1);
  const s = vecSub(p4, p3);
  const rxs = vecCross(r, s);
  if (Math.abs(rxs) <= SPECIAL_LINES_EPS) {
    return null; // Parallel or coincident
  }
  const qp = vecSub(p3, p1);
  const t1 = vecCross(qp, s) / rxs;
  const t2 = vecCross(qp, r) / rxs;
  return {
    point: vecAdd(p1, vecScale(r, t1)),
    t1,
    t2,
  };
}

export function intersectSegments(
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
  p4: Point2D,
  tolT = 1e-4
): Point2D | null {
  const hit = intersectLines(p1, p2, p3, p4);
  if (!hit) return null;
  if (
    hit.t1 >= -tolT &&
    hit.t1 <= 1 + tolT &&
    hit.t2 >= -tolT &&
    hit.t2 <= 1 + tolT
  ) {
    return hit.point;
  }
  return null;
}

export function areLinesEquivalent(
  line1A: Point2D,
  line1B: Point2D,
  line2A: Point2D,
  line2B: Point2D,
  tolPx: number = SPECIAL_LINES_TOLERANCES.pointOnLinePx,
  angleTolDeg: number = SPECIAL_LINES_TOLERANCES.perpendicularAngleDeg
): boolean {
  const d1 = vecNormalize(vecSub(line1B, line1A));
  const d2 = vecNormalize(vecSub(line2B, line2A));
  if (!d1 || !d2) return false;
  const dot = Math.max(-1, Math.min(1, Math.abs(vecDot(d1, d2))));
  const angleDiff = (Math.acos(dot) * 180) / Math.PI;
  if (angleDiff > angleTolDeg) return false;

  const mid1 = computeMidpoint(line1A, line1B);
  return (
    pointToLineDistance(mid1, line2A, line2B) <= tolPx &&
    pointToLineDistance(line1A, line2A, line2B) <= tolPx * 1.5
  );
}

// ============================================================
// 3. Triangle Vertex / Side Helpers & Area
// ============================================================

export function getTriangleVertexPoint(
  vertices: TriangleVertices,
  key: TriangleVertexKey
): Point2D {
  return key === 'A' ? vertices.a : key === 'B' ? vertices.b : vertices.c;
}

export function getOppositeSideVertices(
  vertices: TriangleVertices,
  vertexKey: TriangleVertexKey
): {
  sideKey: TriangleSideKey;
  p1Key: TriangleVertexKey;
  p2Key: TriangleVertexKey;
  p1: Point2D;
  p2: Point2D;
} {
  switch (vertexKey) {
    case 'A':
      return { sideKey: 'BC', p1Key: 'B', p2Key: 'C', p1: vertices.b, p2: vertices.c };
    case 'B':
      return { sideKey: 'CA', p1Key: 'C', p2Key: 'A', p1: vertices.c, p2: vertices.a };
    case 'C':
      return { sideKey: 'AB', p1Key: 'A', p2Key: 'B', p1: vertices.a, p2: vertices.b };
  }
}

export function getSideVertices(
  vertices: TriangleVertices,
  sideKey: TriangleSideKey
): {
  p1Key: TriangleVertexKey;
  p2Key: TriangleVertexKey;
  oppKey: TriangleVertexKey;
  p1: Point2D;
  p2: Point2D;
  opp: Point2D;
} {
  switch (sideKey) {
    case 'AB':
      return {
        p1Key: 'A',
        p2Key: 'B',
        oppKey: 'C',
        p1: vertices.a,
        p2: vertices.b,
        opp: vertices.c,
      };
    case 'BC':
      return {
        p1Key: 'B',
        p2Key: 'C',
        oppKey: 'A',
        p1: vertices.b,
        p2: vertices.c,
        opp: vertices.a,
      };
    case 'CA':
      return {
        p1Key: 'C',
        p2Key: 'A',
        oppKey: 'B',
        p1: vertices.c,
        p2: vertices.a,
        opp: vertices.b,
      };
  }
}

export function computeTriangleAreaFromCoordinates(
  vertices: TriangleVertices,
  unitScalePx: number = SPECIAL_LINES_TOLERANCES.defaultUnitScalePx
): { areaPx2: number; areaUnits2: number } {
  const areaPx2 = computeTriangleAreaPx2(vertices);
  const safeScale = Math.max(SPECIAL_LINES_EPS, unitScalePx);
  return {
    areaPx2,
    areaUnits2: areaPx2 / (safeScale * safeScale),
  };
}

export function computeTriangleAreaFromBaseHeight(base: number, height: number): number {
  if (!Number.isFinite(base) || !Number.isFinite(height) || base < 0 || height < 0) {
    return 0;
  }
  return (base * height) / 2;
}

// ============================================================
// 4. Special Triangle Lines Constructions
// ============================================================

export function computeTriangleAltitude(
  vertices: TriangleVertices,
  vertexKey: TriangleVertexKey,
  unitScalePx: number = SPECIAL_LINES_TOLERANCES.defaultUnitScalePx
): AltitudeGeometryResult | null {
  const vertex = getTriangleVertexPoint(vertices, vertexKey);
  const opp = getOppositeSideVertices(vertices, vertexKey);
  const proj = projectPointOntoLine(vertex, opp.p1, opp.p2);
  if (!proj) return null;

  const basePx = vecDistance(opp.p1, opp.p2);
  const heightPx = vecDistance(vertex, proj.foot);
  const baseUnits = basePx / unitScalePx;
  const heightUnits = heightPx / unitScalePx;

  const coincidesWithP1 = vecDistance(proj.foot, opp.p1) <= 4;
  const coincidesWithP2 = vecDistance(proj.foot, opp.p2) <= 4;
  const coincidesWithSide = coincidesWithP1 || coincidesWithP2;
  const coincidingVertex = coincidesWithP1
    ? opp.p1Key
    : coincidesWithP2
    ? opp.p2Key
    : undefined;

  const isExternal = !coincidesWithSide && !proj.isOnSegment;
  let extensionSegment: { from: Point2D; to: Point2D } | undefined;
  if (isExternal) {
    extensionSegment = proj.isExtendedBeforeA
      ? { from: opp.p1, to: proj.foot }
      : { from: opp.p2, to: proj.foot };
  }

  return {
    vertexKey,
    oppositeSideKey: opp.sideKey,
    vertex,
    oppA: opp.p1,
    oppB: opp.p2,
    foot: proj.foot,
    t: proj.t,
    isInternal: !isExternal,
    isExternal,
    coincidesWithSide,
    coincidingVertex,
    extensionSegment,
    lengthPx: heightPx,
    heightUnits,
    baseUnits,
    areaUnits2: computeTriangleAreaFromBaseHeight(baseUnits, heightUnits),
  };
}

export function computeTriangleMedian(
  vertices: TriangleVertices,
  vertexKey: TriangleVertexKey,
  unitScalePx: number = SPECIAL_LINES_TOLERANCES.defaultUnitScalePx
): MedianGeometryResult | null {
  const vertex = getTriangleVertexPoint(vertices, vertexKey);
  const opp = getOppositeSideVertices(vertices, vertexKey);
  const sideLen = vecDistance(opp.p1, opp.p2);
  if (sideLen <= SPECIAL_LINES_EPS) return null;

  const midpoint = computeMidpoint(opp.p1, opp.p2);
  const lengthPx = vecDistance(vertex, midpoint);
  const halfUnits = sideLen / 2 / unitScalePx;

  const sub1AreaPx2 = computeTriangleAreaPx2({ a: vertex, b: opp.p1, c: midpoint });
  const sub2AreaPx2 = computeTriangleAreaPx2({ a: vertex, b: midpoint, c: opp.p2 });
  const scaleSq = unitScalePx * unitScalePx;

  return {
    vertexKey,
    oppositeSideKey: opp.sideKey,
    vertex,
    oppA: opp.p1,
    oppB: opp.p2,
    midpoint,
    lengthPx,
    lengthUnits: lengthPx / unitScalePx,
    halfSide1Units: halfUnits,
    halfSide2Units: halfUnits,
    subTriangle1AreaUnits2: sub1AreaPx2 / scaleSq,
    subTriangle2AreaUnits2: sub2AreaPx2 / scaleSq,
    totalAreaUnits2: (sub1AreaPx2 + sub2AreaPx2) / scaleSq,
  };
}

export function computeInternalAngleBisectorDirection(
  vertex: Point2D,
  adj1: Point2D,
  adj2: Point2D
): Point2D | null {
  const u1 = vecNormalize(vecSub(adj1, vertex));
  const u2 = vecNormalize(vecSub(adj2, vertex));
  if (!u1 || !u2) return null;
  const sum = vecAdd(u1, u2);
  const dir = vecNormalize(sum);
  if (dir) return dir;
  // Straight-angle edge case (~180 deg): fall back to perpendicular to arm
  return { x: -u1.y, y: u1.x };
}

export function computeInternalAngleBisector(
  vertices: TriangleVertices,
  vertexKey: TriangleVertexKey,
  unitScalePx: number = SPECIAL_LINES_TOLERANCES.defaultUnitScalePx
): AngleBisectorGeometryResult | null {
  const vertex = getTriangleVertexPoint(vertices, vertexKey);
  const opp = getOppositeSideVertices(vertices, vertexKey);
  const dir = computeInternalAngleBisectorDirection(vertex, opp.p1, opp.p2);
  if (!dir) return null;

  const rayTip = vecAdd(vertex, vecScale(dir, 100));
  const hit = intersectLines(vertex, rayTip, opp.p1, opp.p2);
  if (!hit) return null;

  const totalAngleDeg =
    computeAngleBetweenVectorsDeg(vecSub(opp.p1, vertex), vecSub(opp.p2, vertex)) ?? 0;
  const lengthPx = vecDistance(vertex, hit.point);

  return {
    vertexKey,
    oppositeSideKey: opp.sideKey,
    vertex,
    adj1: opp.p1,
    adj2: opp.p2,
    direction: dir,
    intersectionPoint: hit.point,
    lengthPx,
    lengthUnits: lengthPx / unitScalePx,
    totalAngleDeg,
    halfAngleDeg: totalAngleDeg / 2,
    adj1Units: vecDistance(vertex, opp.p1) / unitScalePx,
    adj2Units: vecDistance(vertex, opp.p2) / unitScalePx,
    oppSeg1Units: vecDistance(opp.p1, hit.point) / unitScalePx,
    oppSeg2Units: vecDistance(hit.point, opp.p2) / unitScalePx,
  };
}

export function computeAngleBisectorTheoremSplit(
  adjSide1: number,
  adjSide2: number,
  oppositeSideTotal: number
): { segNearSide1: number; segNearSide2: number } {
  if (adjSide1 <= 0 || adjSide2 <= 0 || oppositeSideTotal <= 0) {
    throw new Error('Triangle side lengths must be strictly positive for angle bisector split.');
  }
  const sum = adjSide1 + adjSide2;
  return {
    segNearSide1: (oppositeSideTotal * adjSide1) / sum,
    segNearSide2: (oppositeSideTotal * adjSide2) / sum,
  };
}

export function computePerpendicularBisector(
  p1: Point2D,
  p2: Point2D,
  spanPx = 100,
  unitScalePx: number = SPECIAL_LINES_TOLERANCES.defaultUnitScalePx
): PerpendicularBisectorGeometryResult | null {
  const sideLen = vecDistance(p1, p2);
  if (sideLen <= SPECIAL_LINES_EPS) return null;
  const midpoint = computeMidpoint(p1, p2);
  const normal = computePerpendicularDirection(p1, p2);
  if (!normal) return null;

  return {
    p1,
    p2,
    midpoint,
    normal,
    lineStart: vecAdd(midpoint, vecScale(normal, -spanPx)),
    lineEnd: vecAdd(midpoint, vecScale(normal, spanPx)),
    sideLengthUnits: sideLen / unitScalePx,
    halfSideUnits: sideLen / 2 / unitScalePx,
  };
}

export function computeTrianglePerpendicularBisector(
  vertices: TriangleVertices,
  sideKey: TriangleSideKey,
  spanPx = 95,
  unitScalePx: number = SPECIAL_LINES_TOLERANCES.defaultUnitScalePx
): PerpendicularBisectorGeometryResult | null {
  const side = getSideVertices(vertices, sideKey);
  const base = computePerpendicularBisector(side.p1, side.p2, spanPx, unitScalePx);
  if (!base) return null;

  const oppDist = pointToLineDistance(side.opp, base.lineStart, base.lineEnd);
  return {
    ...base,
    sideKey,
    passesThroughOppositeVertex: oppDist <= 3,
  };
}

// ============================================================
// 5. Construction Validators & Segment Classifier
// ============================================================

export interface SpecialLineValidationOutcome {
  valid: boolean;
  reason: string;
}

/**
 * Validates that segment (p1, p2) is a valid altitude from `requiredVertex`
 * to the line containing the opposite side (internal, coinciding leg, or external).
 */
export function validateAltitudeConstruction(
  vertices: TriangleVertices,
  requiredVertex: TriangleVertexKey,
  p1: Point2D,
  p2: Point2D,
  tol = SPECIAL_LINES_TOLERANCES
): SpecialLineValidationOutcome {
  if (vecDistance(p1, p2) < tol.minSegmentLengthPx) {
    return {
      valid: false,
      reason: 'Extend the segment slightly so both endpoints are clearly placed.',
    };
  }

  const m = computeTriangleMeasurements(vertices);
  if (!m.isValid) {
    return {
      valid: false,
      reason: m.degenerateReason ?? 'Triangle vertices are too close to flat.',
    };
  }

  const targetVertex = getTriangleVertexPoint(vertices, requiredVertex);
  const opp = getOppositeSideVertices(vertices, requiredVertex);

  // Determine which endpoint is the required vertex and which is the foot
  const d1Vertex = vecDistance(p1, targetVertex);
  const d2Vertex = vecDistance(p2, targetVertex);

  let originDist = d1Vertex;
  let footCandidate = p2;
  if (d2Vertex < d1Vertex) {
    originDist = d2Vertex;
    footCandidate = p1;
  }

  if (originDist > tol.vertexSnapPx) {
    return {
      valid: false,
      reason: `An altitude from ${requiredVertex} must start at vertex ${requiredVertex}.`,
    };
  }

  const footDistToLine = pointToLineDistance(footCandidate, opp.p1, opp.p2);
  if (footDistToLine > tol.pointOnLinePx) {
    return {
      valid: false,
      reason: `The foot of the altitude must land on side ${opp.sideKey} (or its straight extension).`,
    };
  }

  const segVec = vecSub(footCandidate, targetVertex);
  const oppVec = vecSub(opp.p2, opp.p1);
  if (!areVectorsPerpendicular(segVec, oppVec, tol.perpendicularAngleDeg)) {
    const angleDeg = computeAngleBetweenVectorsDeg(segVec, oppVec);
    return {
      valid: false,
      reason: `An altitude must meet line ${opp.sideKey} at 90° (currently ${
        angleDeg !== null ? `${Math.round(angleDeg)}°` : 'not perpendicular'
      }).`,
    };
  }

  const exactAlt = computeTriangleAltitude(vertices, requiredVertex);
  const note = exactAlt?.isExternal
    ? `Valid external altitude! Extending ${opp.sideKey} lets the 90° foot meet cleanly.`
    : exactAlt?.coincidesWithSide
    ? `Valid altitude! In this right triangle, the altitude from ${requiredVertex} runs right along a leg.`
    : `Valid altitude from ${requiredVertex} perpendicular (90°) to ${opp.sideKey}.`;

  return { valid: true, reason: note };
}

/**
 * Validates that segment (p1, p2) is a valid median from `requiredVertex`
 * to the midpoint of the opposite side.
 */
export function validateMedianConstruction(
  vertices: TriangleVertices,
  requiredVertex: TriangleVertexKey,
  p1: Point2D,
  p2: Point2D,
  tol = SPECIAL_LINES_TOLERANCES
): SpecialLineValidationOutcome {
  if (vecDistance(p1, p2) < tol.minSegmentLengthPx) {
    return {
      valid: false,
      reason: 'Draw the median segment between the vertex and the opposite side midpoint.',
    };
  }

  const targetVertex = getTriangleVertexPoint(vertices, requiredVertex);
  const opp = getOppositeSideVertices(vertices, requiredVertex);
  const midpoint = computeMidpoint(opp.p1, opp.p2);

  const directMatch =
    vecDistance(p1, targetVertex) <= tol.vertexSnapPx &&
    vecDistance(p2, midpoint) <= tol.midpointSnapPx;
  const reversedMatch =
    vecDistance(p2, targetVertex) <= tol.vertexSnapPx &&
    vecDistance(p1, midpoint) <= tol.midpointSnapPx;

  if (directMatch || reversedMatch) {
    return {
      valid: true,
      reason: `Valid median! It connects vertex ${requiredVertex} to the exact midpoint of ${opp.sideKey}, splitting ${opp.sideKey} into two equal halves.`,
    };
  }

  const hasVertex =
    vecDistance(p1, targetVertex) <= tol.vertexSnapPx ||
    vecDistance(p2, targetVertex) <= tol.vertexSnapPx;
  if (!hasVertex) {
    return {
      valid: false,
      reason: `A median from ${requiredVertex} must start directly at vertex ${requiredVertex}.`,
    };
  }

  return {
    valid: false,
    reason: `The endpoint on ${opp.sideKey} must hit its midpoint (equal halves), not merely pass near the center or form a 90° angle.`,
  };
}

/**
 * Validates that segment (p1, p2) forms an internal angle bisector from `requiredVertex`.
 */
export function validateAngleBisectorConstruction(
  vertices: TriangleVertices,
  requiredVertex: TriangleVertexKey,
  p1: Point2D,
  p2: Point2D,
  tol = SPECIAL_LINES_TOLERANCES
): SpecialLineValidationOutcome {
  if (vecDistance(p1, p2) < tol.minSegmentLengthPx) {
    return {
      valid: false,
      reason: 'Extend the angle bisector segment into the triangle interior.',
    };
  }

  const targetVertex = getTriangleVertexPoint(vertices, requiredVertex);
  const opp = getOppositeSideVertices(vertices, requiredVertex);

  const d1 = vecDistance(p1, targetVertex);
  const d2 = vecDistance(p2, targetVertex);
  const originDist = Math.min(d1, d2);
  const farPoint = d1 <= d2 ? p2 : p1;

  if (originDist > tol.vertexSnapPx) {
    return {
      valid: false,
      reason: `An angle bisector of ∠${requiredVertex} must start at vertex ${requiredVertex}.`,
    };
  }

  const dirToPoint = vecNormalize(vecSub(farPoint, targetVertex));
  const internalDir = computeInternalAngleBisectorDirection(targetVertex, opp.p1, opp.p2);
  if (!dirToPoint || !internalDir) {
    return { valid: false, reason: 'Invalid angle bisector direction.' };
  }

  // Reject external bisector or backward ray (dot with internal bisector direction must be positive)
  const dotInternal = vecDot(dirToPoint, internalDir);
  if (dotInternal <= 0.15) {
    return {
      valid: false,
      reason: `Point your ray inside ∠${requiredVertex} toward side ${opp.sideKey} — an external ray is not the internal angle bisector.`,
    };
  }

  const deg1 = computeAngleBetweenVectorsDeg(dirToPoint, vecSub(opp.p1, targetVertex));
  const deg2 = computeAngleBetweenVectorsDeg(dirToPoint, vecSub(opp.p2, targetVertex));
  if (deg1 === null || deg2 === null) {
    return { valid: false, reason: 'Adjust the angle bisector ray inside the triangle.' };
  }

  const diff = Math.abs(deg1 - deg2);
  if (diff > tol.angleBisectorDeg) {
    return {
      valid: false,
      reason: `The two split angles are currently ${deg1.toFixed(1)}° and ${deg2.toFixed(1)}°. Adjust until both halves are equal.`,
    };
  }

  return {
    valid: true,
    reason: `Valid internal angle bisector of ∠${requiredVertex} (both halves ≈ ${((deg1 + deg2) / 2).toFixed(1)}°).`,
  };
}

/**
 * Validates that line passing through (p1, p2) is the perpendicular bisector of segment (segA, segB).
 * Treats any two valid endpoints lying along the same perpendicular bisector line as equivalent.
 * Rejects perpendicular lines missing the midpoint and non-perpendicular lines passing through the midpoint.
 */
export function validatePerpendicularBisectorConstruction(
  segA: Point2D,
  segB: Point2D,
  p1: Point2D,
  p2: Point2D,
  sideLabel = 'the side',
  tol = SPECIAL_LINES_TOLERANCES
): SpecialLineValidationOutcome {
  if (vecDistance(p1, p2) < tol.minSegmentLengthPx) {
    return {
      valid: false,
      reason: 'Extend the construction line so its direction and midpoint crossing are clear.',
    };
  }

  const midpoint = computeMidpoint(segA, segB);
  const segVec = vecSub(segB, segA);
  const lineVec = vecSub(p2, p1);

  const midpointDist = pointToLineDistance(midpoint, p1, p2);
  const isPerp = areVectorsPerpendicular(segVec, lineVec, tol.perpendicularAngleDeg);
  const passesMidpoint = midpointDist <= tol.midpointSnapPx;

  if (!passesMidpoint && !isPerp) {
    return {
      valid: false,
      reason: `A perpendicular bisector of ${sideLabel} needs both conditions: pass through its midpoint and meet it at 90°.`,
    };
  }
  if (isPerp && !passesMidpoint) {
    return {
      valid: false,
      reason: `Your line is perpendicular (90°) to ${sideLabel}, but it misses the midpoint by ${midpointDist.toFixed(1)} px.`,
    };
  }
  if (passesMidpoint && !isPerp) {
    const deg = computeAngleBetweenVectorsDeg(segVec, lineVec);
    return {
      valid: false,
      reason: `Your line passes through the midpoint of ${sideLabel}, but meets it at ${
        deg !== null ? `${Math.round(deg)}°` : 'an oblique angle'
      } instead of 90°.`,
    };
  }

  return {
    valid: true,
    reason: `Valid perpendicular bisector of ${sideLabel}! It passes through the midpoint and forms a 90° angle.`,
  };
}

/**
 * Determines ALL special-line definitions satisfied by segment (p1, p2) in triangle `vertices`.
 * Supports coinciding definitions in isosceles and equilateral triangles.
 */
export function classifySegmentInTriangle(
  vertices: TriangleVertices,
  p1: Point2D,
  p2: Point2D,
  tol = SPECIAL_LINES_TOLERANCES
): Exclude<ConstructionSegment['tool'], 'custom-segment'>[] {
  const roles = new Set<Exclude<ConstructionSegment['tool'], 'custom-segment'>>();
  const vertexKeys: TriangleVertexKey[] = ['A', 'B', 'C'];
  const sideKeys: TriangleSideKey[] = ['AB', 'BC', 'CA'];

  for (const v of vertexKeys) {
    if (validateAltitudeConstruction(vertices, v, p1, p2, tol).valid) {
      roles.add('altitude');
    }
    if (validateMedianConstruction(vertices, v, p1, p2, tol).valid) {
      roles.add('median');
    }
    if (validateAngleBisectorConstruction(vertices, v, p1, p2, tol).valid) {
      roles.add('angle-bisector');
    }
  }

  for (const s of sideKeys) {
    const side = getSideVertices(vertices, s);
    if (validatePerpendicularBisectorConstruction(side.p1, side.p2, p1, p2, s, tol).valid) {
      roles.add('perpendicular-bisector');
    }
  }

  return Array.from(roles);
}

/**
 * Validates one or more student-constructed segments against a ConstructionTaskSpec
 * in any logical order, accepting equivalent geometric lines.
 */
export function validateMultiConstructionTask(
  task: ConstructionTaskSpec,
  segments: ConstructionSegment[],
  vertices: TriangleVertices = task.initialVertices
): {
  isComplete: boolean;
  matchedCount: number;
  totalRequired: number;
  missingLabels: string[];
  feedbackMessage: string;
} {
  if (segments.length === 0) {
    return {
      isComplete: false,
      matchedCount: 0,
      totalRequired: task.requirements.length,
      missingLabels: task.requirements.map((r) => r.label),
      feedbackMessage: 'Construct the required line(s) on the canvas before clicking Check Construction.',
    };
  }

  const missingLabels: string[] = [];
  let matchedCount = 0;

  for (const req of task.requirements) {
    const satisfied = segments.some((seg) => {
      if (req.kind === 'altitude') {
        if (req.vertex) {
          return validateAltitudeConstruction(vertices, req.vertex, seg.p1, seg.p2).valid;
        }
        return (['A', 'B', 'C'] as TriangleVertexKey[]).some(
          (v) => validateAltitudeConstruction(vertices, v, seg.p1, seg.p2).valid
        );
      }
      if (req.kind === 'median') {
        if (req.vertex) {
          return validateMedianConstruction(vertices, req.vertex, seg.p1, seg.p2).valid;
        }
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
      // perpendicular-bisector
      const sideTargets: TriangleSideKey[] = req.side ? [req.side] : ['AB', 'BC', 'CA'];
      return sideTargets.some((sKey) => {
        const s = getSideVertices(vertices, sKey);
        return validatePerpendicularBisectorConstruction(s.p1, s.p2, seg.p1, seg.p2, sKey).valid;
      });
    });

    if (satisfied) {
      matchedCount += 1;
    } else {
      missingLabels.push(req.label);
    }
  }

  // Provide helpful single-task reason when 1 requirement fails
  if (missingLabels.length === 1 && task.requirements.length === 1 && segments.length >= 1) {
    const req = task.requirements[0];
    const lastSeg = segments[segments.length - 1];
    let specific = '';
    if (req.kind === 'altitude' && req.vertex) {
      specific = validateAltitudeConstruction(vertices, req.vertex, lastSeg.p1, lastSeg.p2).reason;
    } else if (req.kind === 'median' && req.vertex) {
      specific = validateMedianConstruction(vertices, req.vertex, lastSeg.p1, lastSeg.p2).reason;
    } else if (req.kind === 'angle-bisector' && req.vertex) {
      specific = validateAngleBisectorConstruction(vertices, req.vertex, lastSeg.p1, lastSeg.p2).reason;
    } else if (req.kind === 'perpendicular-bisector' && req.side) {
      const s = getSideVertices(vertices, req.side);
      specific = validatePerpendicularBisectorConstruction(
        s.p1,
        s.p2,
        lastSeg.p1,
        lastSeg.p2,
        req.side
      ).reason;
    }
    return {
      isComplete: false,
      matchedCount,
      totalRequired: 1,
      missingLabels,
      feedbackMessage: specific || `Adjust your construction to satisfy: ${req.label}.`,
    };
  }

  const isComplete = missingLabels.length === 0;
  return {
    isComplete,
    matchedCount,
    totalRequired: task.requirements.length,
    missingLabels,
    feedbackMessage: isComplete
      ? `All ${task.requirements.length} geometric construction requirement(s) verified!`
      : `Verified ${matchedCount} of ${task.requirements.length}. Still needed: ${missingLabels.join('; ')}.`,
  };
}

// ============================================================
// 6. Question Answer Validation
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

export function normalizeMultiClassificationKey(values: string[]): string {
  return Array.from(new Set(values.map((v) => v.trim().toLowerCase()).filter(Boolean)))
    .sort()
    .join('|');
}

export function validateSpecialLineQuestionAnswer(
  question: SpecialLineQuestion,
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

  if (question.inputMode === 'special-line-construct' && question.constructionTask) {
    let payload: { vertices?: TriangleVertices; segments?: ConstructionSegment[] };
    try {
      payload = JSON.parse(trimmed) as {
        vertices?: TriangleVertices;
        segments?: ConstructionSegment[];
      };
    } catch {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Construction Missing',
        feedbackBody: 'Place a geometric line on the triangle before checking.',
        workedSolution: question.workedSolution,
      };
    }
    const segs = Array.isArray(payload.segments) ? payload.segments : [];
    const verts = payload.vertices ?? question.constructionTask.initialVertices;
    const outcome = validateMultiConstructionTask(question.constructionTask, segs, verts);

    return {
      validInput: segs.length > 0,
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

  if (question.inputMode === 'multi-select-classifications') {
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
        feedbackBody: 'Select all classifications supported by the geometric markings (or None).',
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
      feedbackTitle: isCorrect
        ? 'Exact Evidence Match!'
        : 'Check All Geometric Markings Carefully',
      feedbackBody: isCorrect
        ? question.conceptExplanation
        : misconception?.message ??
          'Compare right-angle boxes (∟), midpoint ticks (|), and equal-angle arcs. In isosceles/equilateral cases, multiple definitions can hold simultaneously.',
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
        feedbackBody: 'Enter a valid numerical measurement (for example, 12 or 7.5).',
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

    const tol = question.numericTolerance ?? 0.06;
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
        : 'Not Quite Yet — Check Your Reasoning',
      feedbackBody: isCorrect
        ? question.conceptExplanation
        : misconception?.message ??
          'Verify the formula or property (e.g., Area = base × height / 2, midpoint halves, or equal bisector angles) and retry.',
      workedSolution: question.workedSolution,
    };
  }

  // Multiple choice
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
        'Rely strictly on geometric markings and definitions rather than looks alone (no XP is deducted for retrying).',
    workedSolution: question.workedSolution,
  };
}

export function isEquilateralFromSides(ab: number, bc: number, ca: number): boolean {
  return areSidesEqual(ab, bc) && areSidesEqual(bc, ca) && areSidesEqual(ab, ca);
}
