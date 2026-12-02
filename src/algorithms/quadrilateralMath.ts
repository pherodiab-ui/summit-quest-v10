import {
  Point2D,
  QuadrilateralFamily,
  QuadrilateralQuestion,
  QuadrilateralVertices,
} from '../types';

/**
 * Deterministic computational geometry engine for Stage 10 (Quadrilaterals).
 * Convention explicitly enforced across all Stage 10 lessons, labs, and validators:
 *   - Trapezoid uses the INCLUSIVE definition: at least ONE pair of parallel opposite sides
 *     (so every parallelogram, rectangle, rhombus, and square is also an inclusive trapezoid).
 *   - Self-intersecting (bowtie) and collinear-vertex degenerate configurations are strictly rejected.
 */

export interface QuadrilateralAnalysis {
  valid: boolean;
  reason?: string;
  isDegenerate: boolean;
  isSelfIntersecting: boolean;
  isConvex: boolean;
  isConcave: boolean;
  sideLengths: [number, number, number, number]; // AB, BC, CD, DA
  interiorAngles: [number, number, number, number]; // A, B, C, D in degrees
  angleSum: number;
  oppositeParallelAB_CD: boolean;
  oppositeParallelBC_DA: boolean;
  parallelPairsCount: 0 | 1 | 2;
  allSidesEqual: boolean;
  oppositeSidesEqual: boolean;
  allAnglesRight: boolean;
  oppositeAnglesEqual: boolean;
  isKiteShape: boolean;
  isExclusiveTrapezoid: boolean;
  isInclusiveTrapezoid: boolean;
  isIsoscelesTrapezoid: boolean;
  isParallelogram: boolean;
  isRectangle: boolean;
  isRhombus: boolean;
  isSquare: boolean;
  diagonals: {
    acLength: number;
    bdLength: number;
    intersection: Point2D | null;
    doBisectEachOther: boolean;
    areEqualLength: boolean;
    arePerpendicular: boolean;
    oneBisectsOther: boolean;
  };
  area: number;
  perimeter: number;
  classifications: QuadrilateralFamily[];
  primaryClassification: QuadrilateralFamily;
}

const LEN_REL_TOL = 0.035; // generous enough for interactive snap-grid / rotated drawings while rejecting false claims
const ANGLE_TOL_DEG = 2.2;
const CROSS_EPS = 1e-4;

function sub(p: Point2D, q: Point2D): Point2D {
  return { x: p.x - q.x, y: p.y - q.y };
}

function dot(u: Point2D, v: Point2D): number {
  return u.x * v.x + u.y * v.y;
}

function cross(u: Point2D, v: Point2D): number {
  return u.x * v.y - u.y * v.x;
}

function dist(p: Point2D, q: Point2D): number {
  return Math.hypot(q.x - p.x, q.y - p.y);
}

function approxEqual(a: number, b: number, relTol = LEN_REL_TOL): boolean {
  const scale = Math.max(1, Math.abs(a), Math.abs(b));
  return Math.abs(a - b) <= scale * relTol;
}

function areVectorsParallel(u: Point2D, v: Point2D): boolean {
  const lu = Math.hypot(u.x, u.y);
  const lv = Math.hypot(v.x, v.y);
  if (lu < 1e-6 || lv < 1e-6) return false;
  const sinTheta = Math.abs(cross(u, v)) / (lu * lv);
  return sinTheta <= Math.sin((ANGLE_TOL_DEG * Math.PI) / 180);
}

function areVectorsPerpendicular(u: Point2D, v: Point2D): boolean {
  const lu = Math.hypot(u.x, u.y);
  const lv = Math.hypot(v.x, v.y);
  if (lu < 1e-6 || lv < 1e-6) return false;
  const cosTheta = Math.abs(dot(u, v)) / (lu * lv);
  return cosTheta <= Math.sin((ANGLE_TOL_DEG * Math.PI) / 180);
}

function onSegment(p: Point2D, q: Point2D, r: Point2D): boolean {
  return (
    q.x <= Math.max(p.x, r.x) + 1e-7 &&
    q.x >= Math.min(p.x, r.x) - 1e-7 &&
    q.y <= Math.max(p.y, r.y) + 1e-7 &&
    q.y >= Math.min(p.y, r.y) - 1e-7
  );
}

/**
 * Checks whether two closed segments p1-p2 and p3-p4 intersect (including touching).
 */
export function segmentsIntersect(p1: Point2D, p2: Point2D, p3: Point2D, p4: Point2D): boolean {
  const orient = (a: Point2D, b: Point2D, c: Point2D) =>
    (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

  const d1 = orient(p3, p4, p1);
  const d2 = orient(p3, p4, p2);
  const d3 = orient(p1, p2, p3);
  const d4 = orient(p1, p2, p4);

  if (((d1 > CROSS_EPS && d2 < -CROSS_EPS) || (d1 < -CROSS_EPS && d2 > CROSS_EPS)) &&
      ((d3 > CROSS_EPS && d4 < -CROSS_EPS) || (d3 < -CROSS_EPS && d4 > CROSS_EPS))) {
    return true;
  }

  if (Math.abs(d1) <= CROSS_EPS && onSegment(p3, p1, p4)) return true;
  if (Math.abs(d2) <= CROSS_EPS && onSegment(p3, p2, p4)) return true;
  if (Math.abs(d3) <= CROSS_EPS && onSegment(p1, p3, p2)) return true;
  if (Math.abs(d4) <= CROSS_EPS && onSegment(p1, p4, p2)) return true;
  return false;
}

function lineSegmentIntersection(
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
  p4: Point2D
): Point2D | null {
  const denom = (p1.x - p2.x) * (p3.y - p4.y) - (p1.y - p2.y) * (p3.x - p4.x);
  if (Math.abs(denom) < 1e-8) return null;
  const t = ((p1.x - p3.x) * (p3.y - p4.y) - (p1.y - p3.y) * (p3.x - p4.x)) / denom;
  return {
    x: p1.x + t * (p2.x - p1.x),
    y: p1.y + t * (p2.y - p1.y),
  };
}

export function computePolygonSignedArea(pts: Point2D[]): number {
  let sum = 0;
  for (let i = 0; i < pts.length; i += 1) {
    const cur = pts[i];
    const nxt = pts[(i + 1) % pts.length];
    sum += cur.x * nxt.y - nxt.x * cur.y;
  }
  return 0.5 * sum;
}

function invalidAnalysis(
  reason: string,
  flags: { isDegenerate?: boolean; isSelfIntersecting?: boolean }
): QuadrilateralAnalysis {
  return {
    valid: false,
    reason,
    isDegenerate: Boolean(flags.isDegenerate),
    isSelfIntersecting: Boolean(flags.isSelfIntersecting),
    isConvex: false,
    isConcave: false,
    sideLengths: [0, 0, 0, 0],
    interiorAngles: [0, 0, 0, 0],
    angleSum: 0,
    oppositeParallelAB_CD: false,
    oppositeParallelBC_DA: false,
    parallelPairsCount: 0,
    allSidesEqual: false,
    oppositeSidesEqual: false,
    allAnglesRight: false,
    oppositeAnglesEqual: false,
    isKiteShape: false,
    isExclusiveTrapezoid: false,
    isInclusiveTrapezoid: false,
    isIsoscelesTrapezoid: false,
    isParallelogram: false,
    isRectangle: false,
    isRhombus: false,
    isSquare: false,
    diagonals: {
      acLength: 0,
      bdLength: 0,
      intersection: null,
      doBisectEachOther: false,
      areEqualLength: false,
      arePerpendicular: false,
      oneBisectsOther: false,
    },
    area: 0,
    perimeter: 0,
    classifications: [],
    primaryClassification: 'quadrilateral',
  };
}

/**
 * Full deterministic geometric analysis of polygon A-B-C-D.
 */
export function analyzeQuadrilateral(verts: QuadrilateralVertices): QuadrilateralAnalysis {
  const pts = [verts.a, verts.b, verts.c, verts.d];
  if (pts.some((p) => !p || !Number.isFinite(p.x) || !Number.isFinite(p.y))) {
    return invalidAnalysis('All four vertices must have finite coordinates.', { isDegenerate: true });
  }

  const ab = dist(verts.a, verts.b);
  const bc = dist(verts.b, verts.c);
  const cd = dist(verts.c, verts.d);
  const da = dist(verts.d, verts.a);
  if (ab < 1e-4 || bc < 1e-4 || cd < 1e-4 || da < 1e-4) {
    return invalidAnalysis('Degenerate quadrilateral: two or more vertices coincide.', {
      isDegenerate: true,
    });
  }

  // Reject self-intersecting polygons (opposite edges AB & CD or BC & DA intersecting)
  if (
    segmentsIntersect(verts.a, verts.b, verts.c, verts.d) ||
    segmentsIntersect(verts.b, verts.c, verts.d, verts.a)
  ) {
    return invalidAnalysis(
      'Invalid bowtie quadrilateral: non-adjacent edges intersect. Drag vertices so edges form a clean loop.',
      { isSelfIntersecting: true }
    );
  }

  // Check consecutive vertex collinearity (each triplet cross product)
  const crossVals: number[] = [];
  for (let i = 0; i < 4; i += 1) {
    const prev = pts[(i + 3) % 4];
    const curr = pts[i];
    const next = pts[(i + 1) % 4];
    const e1 = sub(curr, prev);
    const e2 = sub(next, curr);
    const c = cross(e1, e2);
    const norm = Math.hypot(e1.x, e1.y) * Math.hypot(e2.x, e2.y);
    if (norm < 1e-6 || Math.abs(c) / norm < 0.015) {
      return invalidAnalysis(
        'Degenerate quadrilateral: three consecutive vertices lie nearly on a straight line.',
        { isDegenerate: true }
      );
    }
    crossVals.push(c);
  }

  const signedArea = computePolygonSignedArea(pts);
  const area = Math.abs(signedArea);
  if (area < 1e-3) {
    return invalidAnalysis('Degenerate quadrilateral with zero enclosed area.', { isDegenerate: true });
  }

  const allPos = crossVals.every((c) => c > 0);
  const allNeg = crossVals.every((c) => c < 0);
  const isConvex = allPos || allNeg;
  const isConcave = !isConvex;

  // Interior angles respecting polygon orientation (CCW if signedArea > 0, CW if < 0)
  const orientSign = signedArea >= 0 ? 1 : -1;
  const interiorAngles = [0, 1, 2, 3].map((i) => {
    const prev = pts[(i + 3) % 4];
    const curr = pts[i];
    const next = pts[(i + 1) % 4];
    const vIn = sub(prev, curr);
    const vOut = sub(next, curr);
    // For CCW polygon, interior angle from vOut to vIn or vIn to vOut
    const c = cross(vOut, vIn) * orientSign;
    const d = dot(vOut, vIn);
    let ang = (Math.atan2(c, d) * 180) / Math.PI;
    if (ang < 0) ang += 360;
    return ang;
  }) as [number, number, number, number];

  const angleSum = interiorAngles.reduce((s, a) => s + a, 0);

  const vAB = sub(verts.b, verts.a);
  const vBC = sub(verts.c, verts.b);
  const vCD = sub(verts.d, verts.c);
  const vDA = sub(verts.a, verts.d);

  const oppositeParallelAB_CD = isConvex && areVectorsParallel(vAB, vCD);
  const oppositeParallelBC_DA = isConvex && areVectorsParallel(vBC, vDA);
  const parallelPairsCount = ((oppositeParallelAB_CD ? 1 : 0) +
    (oppositeParallelBC_DA ? 1 : 0)) as 0 | 1 | 2;

  const oppositeSidesEqual = approxEqual(ab, cd) && approxEqual(bc, da);
  const allSidesEqual =
    approxEqual(ab, bc) && approxEqual(bc, cd) && approxEqual(cd, da) && approxEqual(da, ab);
  const allAnglesRight = interiorAngles.every((a) => Math.abs(a - 90) <= ANGLE_TOL_DEG);
  const oppositeAnglesEqual =
    Math.abs(interiorAngles[0] - interiorAngles[2]) <= ANGLE_TOL_DEG &&
    Math.abs(interiorAngles[1] - interiorAngles[3]) <= ANGLE_TOL_DEG;

  const isParallelogram = isConvex && parallelPairsCount === 2;
  const isRectangle = isParallelogram && allAnglesRight;
  const isRhombus = isParallelogram && allSidesEqual;
  const isSquare = isRectangle && isRhombus;
  const isExclusiveTrapezoid = isConvex && parallelPairsCount === 1;
  const isInclusiveTrapezoid = isConvex && parallelPairsCount >= 1;
  const isIsoscelesTrapezoid =
    isExclusiveTrapezoid &&
    ((oppositeParallelAB_CD && approxEqual(bc, da)) ||
      (oppositeParallelBC_DA && approxEqual(ab, cd)));

  // Kite: two distinct pairs of adjacent equal sides (including rhombuses/squares in inclusive hierarchy)
  const kitePairA = approxEqual(ab, bc) && approxEqual(cd, da);
  const kitePairB = approxEqual(bc, cd) && approxEqual(da, ab);
  const isKiteShape = kitePairA || kitePairB;

  const vAC = sub(verts.c, verts.a);
  const vBD = sub(verts.d, verts.b);
  const acLength = Math.hypot(vAC.x, vAC.y);
  const bdLength = Math.hypot(vBD.x, vBD.y);
  const intersection = lineSegmentIntersection(verts.a, verts.c, verts.b, verts.d);

  const midAC = { x: (verts.a.x + verts.c.x) / 2, y: (verts.a.y + verts.c.y) / 2 };
  const midBD = { x: (verts.b.x + verts.d.x) / 2, y: (verts.b.y + verts.d.y) / 2 };
  const diagScale = Math.max(1, acLength, bdLength);
  const doBisectEachOther = Math.hypot(midAC.x - midBD.x, midAC.y - midBD.y) <= diagScale * 0.03;
  const areEqualLength = approxEqual(acLength, bdLength);
  const arePerpendicular = areVectorsPerpendicular(vAC, vBD);

  // For kite: line segment intersection equals either midAC or midBD
  let oneBisectsOther = false;
  if (intersection) {
    const intNearMidAC = dist(intersection, midAC) <= diagScale * 0.035;
    const intNearMidBD = dist(intersection, midBD) <= diagScale * 0.035;
    oneBisectsOther = intNearMidAC || intNearMidBD;
  }

  const classifications: QuadrilateralFamily[] = ['quadrilateral'];
  if (isInclusiveTrapezoid) classifications.push('trapezoid');
  if (isIsoscelesTrapezoid) classifications.push('isosceles-trapezoid');
  if (isParallelogram) classifications.push('parallelogram');
  if (isRectangle) classifications.push('rectangle');
  if (isRhombus) classifications.push('rhombus');
  if (isSquare) classifications.push('square');
  if (isKiteShape) classifications.push('kite');

  const primaryClassification: QuadrilateralFamily = isSquare
    ? 'square'
    : isRectangle
    ? 'rectangle'
    : isRhombus
    ? 'rhombus'
    : isParallelogram
    ? 'parallelogram'
    : isIsoscelesTrapezoid
    ? 'isosceles-trapezoid'
    : isExclusiveTrapezoid
    ? 'trapezoid'
    : isKiteShape
    ? 'kite'
    : 'quadrilateral';

  return {
    valid: true,
    isDegenerate: false,
    isSelfIntersecting: false,
    isConvex,
    isConcave,
    sideLengths: [ab, bc, cd, da],
    interiorAngles,
    angleSum,
    oppositeParallelAB_CD,
    oppositeParallelBC_DA,
    parallelPairsCount,
    allSidesEqual,
    oppositeSidesEqual,
    allAnglesRight,
    oppositeAnglesEqual,
    isKiteShape,
    isExclusiveTrapezoid,
    isInclusiveTrapezoid,
    isIsoscelesTrapezoid,
    isParallelogram,
    isRectangle,
    isRhombus,
    isSquare,
    diagonals: {
      acLength,
      bdLength,
      intersection,
      doBisectEachOther,
      areEqualLength,
      arePerpendicular,
      oneBisectsOther,
    },
    area,
    perimeter: ab + bc + cd + da,
    classifications,
    primaryClassification,
  };
}

// ============================================================
// Analytical Quadrilateral Formula Solvers
// ============================================================

export function computeRectangleAreaPerimeter(
  width: number,
  height: number
): { valid: boolean; area: number; perimeter: number; diagonal: number; reason?: string } {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { valid: false, area: 0, perimeter: 0, diagonal: 0, reason: 'Dimensions must be positive.' };
  }
  return {
    valid: true,
    area: width * height,
    perimeter: 2 * (width + height),
    diagonal: Math.hypot(width, height),
  };
}

export function computeParallelogramArea(
  base: number,
  perpendicularHeight: number
): { valid: boolean; area: number; reason?: string } {
  if (!Number.isFinite(base) || !Number.isFinite(perpendicularHeight) || base <= 0 || perpendicularHeight <= 0) {
    return { valid: false, area: 0, reason: 'Base and perpendicular height must be positive.' };
  }
  return { valid: true, area: base * perpendicularHeight };
}

export function computeRhombusFromDiagonals(
  d1: number,
  d2: number
): { valid: boolean; area: number; sideLength: number; perimeter: number; reason?: string } {
  if (!Number.isFinite(d1) || !Number.isFinite(d2) || d1 <= 0 || d2 <= 0) {
    return { valid: false, area: 0, sideLength: 0, perimeter: 0, reason: 'Diagonals must be positive.' };
  }
  const sideLength = Math.hypot(d1 / 2, d2 / 2);
  return {
    valid: true,
    area: 0.5 * d1 * d2,
    sideLength,
    perimeter: 4 * sideLength,
  };
}

export function computeTrapezoidArea(
  base1: number,
  base2: number,
  height: number
): { valid: boolean; area: number; reason?: string } {
  if (
    !Number.isFinite(base1) ||
    !Number.isFinite(base2) ||
    !Number.isFinite(height) ||
    base1 <= 0 ||
    base2 <= 0 ||
    height <= 0
  ) {
    return { valid: false, area: 0, reason: 'Both parallel bases and height must be positive.' };
  }
  return { valid: true, area: 0.5 * (base1 + base2) * height };
}

export function computeKiteArea(
  d1: number,
  d2: number
): { valid: boolean; area: number; reason?: string } {
  if (!Number.isFinite(d1) || !Number.isFinite(d2) || d1 <= 0 || d2 <= 0) {
    return { valid: false, area: 0, reason: 'Both diagonals must be positive.' };
  }
  return { valid: true, area: 0.5 * d1 * d2 };
}

export function solveFourthQuadAngle(
  a1: number,
  a2: number,
  a3: number
): { valid: boolean; fourthAngle: number; reason?: string } {
  if (
    !Number.isFinite(a1) ||
    !Number.isFinite(a2) ||
    !Number.isFinite(a3) ||
    a1 <= 0 ||
    a2 <= 0 ||
    a3 <= 0
  ) {
    return { valid: false, fourthAngle: Number.NaN, reason: 'Angles must be positive.' };
  }
  const fourth = 360 - (a1 + a2 + a3);
  if (fourth <= 0) {
    return {
      valid: false,
      fourthAngle: Number.NaN,
      reason: 'Sum of three interior angles must be strictly less than 360°.',
    };
  }
  return { valid: true, fourthAngle: fourth };
}

// ============================================================
// Rigid & Similarity Transformation Helpers (Invariance)
// ============================================================

export function quadCentroid(v: QuadrilateralVertices): Point2D {
  return {
    x: (v.a.x + v.b.x + v.c.x + v.d.x) / 4,
    y: (v.a.y + v.b.y + v.c.y + v.d.y) / 4,
  };
}

export function rotateQuadrilateral(v: QuadrilateralVertices, deg: number): QuadrilateralVertices {
  const c = quadCentroid(v);
  const r = (deg * Math.PI) / 180;
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  const rot = (p: Point2D): Point2D => {
    const dx = p.x - c.x;
    const dy = p.y - c.y;
    return { x: c.x + dx * cos - dy * sin, y: c.y + dx * sin + dy * cos };
  };
  return { a: rot(v.a), b: rot(v.b), c: rot(v.c), d: rot(v.d) };
}

export function reflectQuadrilateralX(v: QuadrilateralVertices): QuadrilateralVertices {
  const c = quadCentroid(v);
  const ref = (p: Point2D): Point2D => ({ x: 2 * c.x - p.x, y: p.y });
  return { a: ref(v.a), b: ref(v.b), c: ref(v.c), d: ref(v.d) };
}

export function translateQuadrilateral(
  v: QuadrilateralVertices,
  dx: number,
  dy: number
): QuadrilateralVertices {
  const tr = (p: Point2D): Point2D => ({ x: p.x + dx, y: p.y + dy });
  return { a: tr(v.a), b: tr(v.b), c: tr(v.c), d: tr(v.d) };
}

export function scaleQuadrilateral(
  v: QuadrilateralVertices,
  factor: number
): QuadrilateralVertices {
  const c = quadCentroid(v);
  const sc = (p: Point2D): Point2D => ({
    x: c.x + (p.x - c.x) * factor,
    y: c.y + (p.y - c.y) * factor,
  });
  return { a: sc(v.a), b: sc(v.b), c: sc(v.c), d: sc(v.d) };
}

export function validateQuadrilateralConstruction(
  verts: QuadrilateralVertices,
  targetFamily: QuadrilateralFamily,
  options?: { mustNotBeSquare?: boolean }
): { valid: boolean; reason: string; analysis: QuadrilateralAnalysis } {
  const analysis = analyzeQuadrilateral(verts);
  if (!analysis.valid) {
    return {
      valid: false,
      reason: analysis.reason ?? 'Invalid quadrilateral shape.',
      analysis,
    };
  }

  if (options?.mustNotBeSquare && analysis.isSquare) {
    return {
      valid: false,
      reason: `Your shape is a square (all 4 sides equal and 90°). Adjust side lengths or angles so it is a ${targetFamily} without being a square.`,
      analysis,
    };
  }

  const satisfies = analysis.classifications.includes(targetFamily);
  if (!satisfies) {
    return {
      valid: false,
      reason: `Currently classified as ${analysis.primaryClassification}, which does not satisfy all ${targetFamily} properties yet.`,
      analysis,
    };
  }

  return {
    valid: true,
    reason: `Confirmed! Your constructed quadrilateral satisfies every ${targetFamily} property (Area = ${analysis.area.toFixed(1)}, Perimeter = ${analysis.perimeter.toFixed(1)}).`,
    analysis,
  };
}

export function validateQuadrilateralQuestionAnswer(
  question: QuadrilateralQuestion,
  rawAnswer: string
): { validInput: boolean; correct: boolean; feedbackTitle: string; feedbackBody: string } {
  const trimmed = rawAnswer.trim();
  if (!trimmed) {
    return {
      validInput: false,
      correct: false,
      feedbackTitle: 'Answer Needed',
      feedbackBody: 'Select, construct, or enter an answer before checking.',
    };
  }

  if (question.inputMode === 'quad-construct' && question.constructConfig) {
    try {
      const verts = JSON.parse(trimmed) as QuadrilateralVertices;
      const check = validateQuadrilateralConstruction(verts, question.constructConfig.targetFamily, {
        mustNotBeSquare: question.constructConfig.mustNotBeSquare,
      });
      return {
        validInput: true,
        correct: check.valid,
        feedbackTitle: check.valid ? 'Construction Verified!' : 'Refine Your Quadrilateral',
        feedbackBody: check.valid ? check.reason : check.reason,
      };
    } catch {
      return {
        validInput: false,
        correct: false,
        feedbackTitle: 'Construction Needed',
        feedbackBody: 'Adjust the 4 vertices on the grid before checking.',
      };
    }
  }

  if (question.inputMode === 'multi-select-families') {
    const normalize = (s: string) =>
      s
        .split('|')
        .map((x) => x.trim())
        .filter(Boolean)
        .sort()
        .join('|');
    const selected = normalize(trimmed);
    const expected = normalize(question.correctValue);
    if (!selected) {
      return {
        validInput: false,
        correct: false,
        feedbackTitle: 'Select Families',
        feedbackBody: 'Select all classifications that apply.',
      };
    }
    const correct = selected === expected;
    return {
      validInput: true,
      correct,
      feedbackTitle: correct ? 'Hierarchy Verified!' : 'Check Every Parent Classification',
      feedbackBody: correct ? question.conceptExplanation : question.hints[0],
    };
  }

  if (question.inputMode === 'multiple-choice') {
    const allowed = new Set([question.correctValue, ...(question.acceptedValues ?? [])]);
    const correct = allowed.has(trimmed);
    const misHint = question.misconceptionHints?.find((m) => m.triggerValue === trimmed);
    return {
      validInput: true,
      correct,
      feedbackTitle: correct ? 'Well Reasoned!' : 'Check the Property',
      feedbackBody: correct ? question.conceptExplanation : misHint?.message ?? question.hints[0],
    };
  }

  if (question.inputMode === 'reasoning-steps') {
    let stepMap: Record<string, string> = {};
    try {
      stepMap = JSON.parse(trimmed) as Record<string, string>;
    } catch {
      return {
        validInput: false,
        correct: false,
        feedbackTitle: 'Finish All Steps',
        feedbackBody: 'Complete each reasoning step before checking.',
      };
    }
    const steps = question.reasoningSteps ?? [];
    for (let i = 0; i < steps.length; i += 1) {
      const step = steps[i];
      const chosen = (stepMap[step.id] ?? '').trim();
      if (!chosen) {
        return {
          validInput: false,
          correct: false,
          feedbackTitle: `Step ${i + 1} Incomplete`,
          feedbackBody: `Select a choice for Step ${i + 1}.`,
        };
      }
      const allowed = new Set([step.correctValue, ...(step.acceptedValues ?? [])]);
      if (!allowed.has(chosen)) {
        return {
          validInput: true,
          correct: false,
          feedbackTitle: `Revisit Step ${i + 1}`,
          feedbackBody: step.stepExplanation,
        };
      }
    }
    return {
      validInput: true,
      correct: true,
      feedbackTitle: 'Deduction Verified!',
      feedbackBody: question.conceptExplanation,
    };
  }

  // Numeric mode
  const cleaned = trimmed.replace(/\s+(?:cm²|cm2|cm|m²|m2|m|ft²|ft2|ft|units²|units|°|deg)\.?$/i, '');
  const val = Number(cleaned);
  if (!Number.isFinite(val)) {
    return {
      validInput: false,
      correct: false,
      feedbackTitle: 'Invalid Number',
      feedbackBody: 'Please enter a valid numerical answer.',
    };
  }
  const target = Number(question.correctValue);
  const tol = question.numericTolerance ?? Math.max(0.05, Math.abs(target) * 0.005);
  const correct = Math.abs(val - target) <= tol;
  const misHint = question.misconceptionHints?.find((m) => Math.abs(Number(m.triggerValue) - val) <= 0.15);

  return {
    validInput: true,
    correct,
    feedbackTitle: correct ? 'Exact Value Verified!' : 'Check Your Formula',
    feedbackBody: correct ? question.conceptExplanation : misHint?.message ?? question.hints[0],
  };
}
