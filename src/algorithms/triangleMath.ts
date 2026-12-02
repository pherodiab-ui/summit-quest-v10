import {
  Point2D,
  TriangleAngleClass,
  TriangleCombinedClass,
  TriangleConstructionMissionId,
  TriangleMeasurements,
  TriangleQuestion,
  TriangleSideClassExclusive,
  TriangleVertices,
} from '../types';

export const TRIANGLE_CANVAS_BOUNDS = {
  width: 360,
  height: 260,
  padding: 28,
} as const;

export const TRIANGLE_TOLERANCES = {
  unitScalePx: 25,
  relativeSideTolerance: 0.025,
  rightAngleToleranceDeg: 1.5,
  minAreaPx2: 450,
  minSidePx: 28,
  minAngleDeg: 5,
  maxAngleDeg: 170,
} as const;

export interface TriangleClassificationResult {
  sideClassExclusive: TriangleSideClassExclusive;
  hasAtLeastTwoEqualSides: boolean;
  isEquilateral: boolean;
  angleClass: TriangleAngleClass;
  combinedClass: TriangleCombinedClass;
  sideLabel: string;
  angleLabel: string;
  combinedLabel: string;
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function distanceBetweenPoints(p1: Point2D, p2: Point2D): number {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.hypot(dx, dy);
}

export function computeTriangleAreaPx2(vertices: TriangleVertices): number {
  const { a, b, c } = vertices;
  return Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) / 2;
}

export function areSidesEqual(
  sideA: number,
  sideB: number,
  relativeTol: number = TRIANGLE_TOLERANCES.relativeSideTolerance
): boolean {
  const scale = Math.max(sideA, sideB);
  if (scale <= 1e-9) return false;
  return Math.abs(sideA - sideB) <= scale * relativeTol;
}

function computeInteriorAngleDeg(opposite: number, adj1: number, adj2: number): number {
  const denom = 2 * adj1 * adj2;
  if (denom <= 1e-9) return 0;
  const cosVal = clampNumber((adj1 * adj1 + adj2 * adj2 - opposite * opposite) / denom, -1, 1);
  return (Math.acos(cosVal) * 180) / Math.PI;
}

function roundAnglesToSum180(
  raw: { a: number; b: number; c: number },
  rightVertex: 'A' | 'B' | 'C' | null
): { a: number; b: number; c: number } {
  if (rightVertex === 'A') {
    const b = clampNumber(Math.round(raw.b), 1, 89);
    const c = 90 - b;
    return { a: 90, b, c };
  }
  if (rightVertex === 'B') {
    const a = clampNumber(Math.round(raw.a), 1, 89);
    const c = 90 - a;
    return { a, b: 90, c };
  }
  if (rightVertex === 'C') {
    const a = clampNumber(Math.round(raw.a), 1, 89);
    const b = 90 - a;
    return { a, b, c: 90 };
  }

  const keys: ('a' | 'b' | 'c')[] = ['a', 'b', 'c'];
  const floors = {
    a: Math.floor(raw.a),
    b: Math.floor(raw.b),
    c: Math.floor(raw.c),
  };
  let deficit = 180 - (floors.a + floors.b + floors.c);
  const remainders = keys
    .map((k) => ({ key: k, rem: raw[k] - floors[k] }))
    .sort((u, v) => v.rem - u.rem);

  const out = { ...floors };
  let idx = 0;
  while (deficit > 0 && idx < remainders.length) {
    out[remainders[idx].key] += 1;
    deficit -= 1;
    idx += 1;
  }
  return out;
}

function formatDistinctSideLengths(
  ab: number,
  bc: number,
  ca: number,
  eqAbBc: boolean,
  eqBcCa: boolean,
  eqAbCa: boolean
): { ab: string; bc: string; ca: string } {
  // Union-find clusters for equal sides so matching tick marks always show identical text
  let abDisp = ab;
  let bcDisp = bc;
  let caDisp = ca;

  if (eqAbBc && eqBcCa && eqAbCa) {
    const mean = (ab + bc + ca) / 3;
    abDisp = mean;
    bcDisp = mean;
    caDisp = mean;
  } else if (eqAbBc) {
    const mean = (ab + bc) / 2;
    abDisp = mean;
    bcDisp = mean;
  } else if (eqBcCa) {
    const mean = (bc + ca) / 2;
    bcDisp = mean;
    caDisp = mean;
  } else if (eqAbCa) {
    const mean = (ab + ca) / 2;
    abDisp = mean;
    caDisp = mean;
  }

  let sAb = abDisp.toFixed(1);
  let sBc = bcDisp.toFixed(1);
  let sCa = caDisp.toFixed(1);

  const collision =
    (!eqAbBc && sAb === sBc) ||
    (!eqBcCa && sBc === sCa) ||
    (!eqAbCa && sAb === sCa);

  if (collision) {
    sAb = abDisp.toFixed(2);
    sBc = bcDisp.toFixed(2);
    sCa = caDisp.toFixed(2);
  }

  return { ab: sAb, bc: sBc, ca: sCa };
}

export function classifyTriangleFromValues(
  sides: [number, number, number],
  anglesDeg: [number, number, number],
  relativeSideTol: number = TRIANGLE_TOLERANCES.relativeSideTolerance,
  rightAngleTolDeg: number = TRIANGLE_TOLERANCES.rightAngleToleranceDeg
): TriangleClassificationResult {
  const [s1, s2, s3] = sides;
  const eq12 = areSidesEqual(s1, s2, relativeSideTol);
  const eq23 = areSidesEqual(s2, s3, relativeSideTol);
  const eq13 = areSidesEqual(s1, s3, relativeSideTol);

  // Use consistent triangle side equality logic:
  // If all pairs agree or two pairs agree strongly, treat equilateral cleanly when all three pairs are within tol
  const isEquilateral = eq12 && eq23 && eq13;
  const hasAtLeastTwoEqualSides = eq12 || eq23 || eq13;

  const sideClassExclusive: TriangleSideClassExclusive = isEquilateral
    ? 'equilateral'
    : hasAtLeastTwoEqualSides
    ? 'isosceles-exact'
    : 'scalene';

  const maxAngle = Math.max(anglesDeg[0], anglesDeg[1], anglesDeg[2]);
  const hasRight = anglesDeg.some((ang) => Math.abs(ang - 90) <= rightAngleTolDeg);
  const angleClass: TriangleAngleClass = hasRight
    ? 'right'
    : maxAngle > 90 + rightAngleTolDeg
    ? 'obtuse'
    : 'acute';

  const sideLabel =
    sideClassExclusive === 'equilateral'
      ? 'Equilateral'
      : sideClassExclusive === 'isosceles-exact'
      ? 'Isosceles (exactly 2 equal sides)'
      : 'Scalene';

  const angleLabel =
    angleClass === 'acute' ? 'Acute' : angleClass === 'right' ? 'Right' : 'Obtuse';

  let combinedClass: TriangleCombinedClass;
  if (sideClassExclusive === 'equilateral') {
    combinedClass = 'acute-equilateral';
  } else if (sideClassExclusive === 'isosceles-exact') {
    combinedClass =
      angleClass === 'acute'
        ? 'acute-isosceles'
        : angleClass === 'right'
        ? 'right-isosceles'
        : 'obtuse-isosceles';
  } else {
    combinedClass =
      angleClass === 'acute'
        ? 'acute-scalene'
        : angleClass === 'right'
        ? 'right-scalene'
        : 'obtuse-scalene';
  }

  const combinedLabelMap: Record<TriangleCombinedClass, string> = {
    'acute-equilateral': 'Acute Equilateral',
    'acute-isosceles': 'Acute Isosceles',
    'right-isosceles': 'Right Isosceles',
    'obtuse-isosceles': 'Obtuse Isosceles',
    'acute-scalene': 'Acute Scalene',
    'right-scalene': 'Right Scalene',
    'obtuse-scalene': 'Obtuse Scalene',
  };

  return {
    sideClassExclusive,
    hasAtLeastTwoEqualSides,
    isEquilateral,
    angleClass,
    combinedClass,
    sideLabel,
    angleLabel,
    combinedLabel: combinedLabelMap[combinedClass],
  };
}

export function isValidTriangleCombination(
  sideClass: TriangleSideClassExclusive,
  angleClass: TriangleAngleClass
): { valid: boolean; reason: string } {
  if (sideClass === 'equilateral' && angleClass !== 'acute') {
    return {
      valid: false,
      reason:
        angleClass === 'right'
          ? 'Impossible: An equilateral triangle has three equal sides, which forces all three angles to be 60°. None can be 90°.'
          : 'Impossible: An equilateral triangle has three 60° angles, so none can be greater than 90°.',
    };
  }
  return {
    valid: true,
    reason: 'Valid combination: the side equalities and angle measures fit geometrically.',
  };
}

export function computeTriangleMeasurements(
  vertices: TriangleVertices,
  unitScalePx: number = TRIANGLE_TOLERANCES.unitScalePx
): TriangleMeasurements {
  const abPx = distanceBetweenPoints(vertices.a, vertices.b);
  const bcPx = distanceBetweenPoints(vertices.b, vertices.c);
  const caPx = distanceBetweenPoints(vertices.c, vertices.a);
  const areaPx2 = computeTriangleAreaPx2(vertices);

  const ab = abPx / unitScalePx;
  const bc = bcPx / unitScalePx;
  const ca = caPx / unitScalePx;

  const angleA = computeInteriorAngleDeg(bcPx, abPx, caPx);
  const angleB = computeInteriorAngleDeg(caPx, abPx, bcPx);
  const angleC = computeInteriorAngleDeg(abPx, bcPx, caPx);
  const minAngle = Math.min(angleA, angleB, angleC);
  const maxAngle = Math.max(angleA, angleB, angleC);
  const minSidePx = Math.min(abPx, bcPx, caPx);

  let isDegenerate = false;
  let degenerateReason: string | undefined;
  if (minSidePx < TRIANGLE_TOLERANCES.minSidePx) {
    isDegenerate = true;
    degenerateReason = 'Vertices are too close together to form a clear triangle.';
  } else if (areaPx2 < TRIANGLE_TOLERANCES.minAreaPx2) {
    isDegenerate = true;
    degenerateReason = 'Vertices are nearly collinear (flat line) — spread them apart.';
  } else if (
    minAngle < TRIANGLE_TOLERANCES.minAngleDeg ||
    maxAngle > TRIANGLE_TOLERANCES.maxAngleDeg
  ) {
    isDegenerate = true;
    degenerateReason = 'Angle is too extreme to read reliably.';
  }

  const eqAbBc = areSidesEqual(ab, bc);
  const eqBcCa = areSidesEqual(bc, ca);
  const eqAbCa = areSidesEqual(ab, ca);
  const equalSidePairs: ('ab-bc' | 'bc-ca' | 'ab-ca')[] = [];
  if (eqAbBc) equalSidePairs.push('ab-bc');
  if (eqBcCa) equalSidePairs.push('bc-ca');
  if (eqAbCa) equalSidePairs.push('ab-ca');

  const classification = classifyTriangleFromValues([ab, bc, ca], [angleA, angleB, angleC]);

  let rightAngleVertex: 'A' | 'B' | 'C' | null = null;
  if (classification.angleClass === 'right') {
    const diffs: { v: 'A' | 'B' | 'C'; d: number }[] = [
      { v: 'A', d: Math.abs(angleA - 90) },
      { v: 'B', d: Math.abs(angleB - 90) },
      { v: 'C', d: Math.abs(angleC - 90) },
    ];
    diffs.sort((u, v) => u.d - v.d);
    rightAngleVertex = diffs[0].v;
  }

  const anglesRounded = roundAnglesToSum180(
    { a: angleA, b: angleB, c: angleC },
    rightAngleVertex
  );
  const formattedSides = formatDistinctSideLengths(ab, bc, ca, eqAbBc, eqBcCa, eqAbCa);

  return {
    sidesPx: { ab: abPx, bc: bcPx, ca: caPx },
    sides: { ab, bc, ca },
    formattedSides,
    anglesRaw: { a: angleA, b: angleB, c: angleC },
    angles: anglesRounded,
    areaPx2,
    minAngle,
    maxAngle,
    isValid: !isDegenerate,
    isDegenerate,
    degenerateReason,
    isEquilateral: classification.isEquilateral,
    hasAtLeastTwoEqualSides: classification.hasAtLeastTwoEqualSides,
    sideClassExclusive: classification.sideClassExclusive,
    angleClass: classification.angleClass,
    combinedClass: classification.combinedClass,
    sideLabel: classification.sideLabel,
    angleLabel: classification.angleLabel,
    combinedLabel: classification.combinedLabel,
    equalSidePairs,
    rightAngleVertex,
  };
}

export function getTriangleCentroid(vertices: TriangleVertices): Point2D {
  return {
    x: (vertices.a.x + vertices.b.x + vertices.c.x) / 3,
    y: (vertices.a.y + vertices.b.y + vertices.c.y) / 3,
  };
}

export function translateTriangle(
  vertices: TriangleVertices,
  dx: number,
  dy: number
): TriangleVertices {
  return {
    a: { x: vertices.a.x + dx, y: vertices.a.y + dy },
    b: { x: vertices.b.x + dx, y: vertices.b.y + dy },
    c: { x: vertices.c.x + dx, y: vertices.c.y + dy },
  };
}

export function rotatePointAround(point: Point2D, center: Point2D, degrees: number): Point2D {
  const rad = (degrees * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = point.x - center.x;
  const dy = point.y - center.y;
  return {
    x: center.x + dx * cos - dy * sin,
    y: center.y + dx * sin + dy * cos,
  };
}

export function rotateTriangleAroundCentroid(
  vertices: TriangleVertices,
  degrees: number
): TriangleVertices {
  const center = getTriangleCentroid(vertices);
  return {
    a: rotatePointAround(vertices.a, center, degrees),
    b: rotatePointAround(vertices.b, center, degrees),
    c: rotatePointAround(vertices.c, center, degrees),
  };
}

export function reflectTriangle(
  vertices: TriangleVertices,
  axis: 'vertical' | 'horizontal',
  pivot?: Point2D
): TriangleVertices {
  const origin = pivot ?? getTriangleCentroid(vertices);
  const flipPoint = (p: Point2D): Point2D =>
    axis === 'vertical'
      ? { x: 2 * origin.x - p.x, y: p.y }
      : { x: p.x, y: 2 * origin.y - p.y };

  return {
    a: flipPoint(vertices.a),
    b: flipPoint(vertices.b),
    c: flipPoint(vertices.c),
  };
}

export function scaleTriangleAroundCentroid(
  vertices: TriangleVertices,
  factor: number
): TriangleVertices {
  const safeFactor = Math.max(0.25, factor);
  const center = getTriangleCentroid(vertices);
  const scalePoint = (p: Point2D): Point2D => ({
    x: center.x + (p.x - center.x) * safeFactor,
    y: center.y + (p.y - center.y) * safeFactor,
  });

  return {
    a: scalePoint(vertices.a),
    b: scalePoint(vertices.b),
    c: scalePoint(vertices.c),
  };
}

export function clampPointToCanvas(p: Point2D): Point2D {
  const pad = TRIANGLE_CANVAS_BOUNDS.padding;
  return {
    x: clampNumber(p.x, pad, TRIANGLE_CANVAS_BOUNDS.width - pad),
    y: clampNumber(p.y, pad, TRIANGLE_CANVAS_BOUNDS.height - pad),
  };
}

/**
 * Computes safe vertex movement for constrained Explore modes so geometric invariants
 * remain mathematically exact during live manipulation.
 */
export function applyConstrainedVertexMove(
  current: TriangleVertices,
  vertexKey: 'a' | 'b' | 'c',
  rawTarget: Point2D,
  mode: 'free' | 'preserve-isosceles' | 'preserve-right'
): TriangleVertices | null {
  const target = clampPointToCanvas(rawTarget);

  if (mode === 'free') {
    const candidate: TriangleVertices = { ...current, [vertexKey]: target };
    const m = computeTriangleMeasurements(candidate);
    return m.isValid ? candidate : null;
  }

  if (mode === 'preserve-isosceles') {
    // Maintains AB === AC mathematically
    if (vertexKey === 'a') {
      const midBC = {
        x: (current.b.x + current.c.x) / 2,
        y: (current.b.y + current.c.y) / 2,
      };
      const bcVec = { x: current.c.x - current.b.x, y: current.c.y - current.b.y };
      const bcLen = Math.hypot(bcVec.x, bcVec.y);
      if (bcLen < 1) return null;
      // Unit normal perpendicular to BC
      const nx = -bcVec.y / bcLen;
      const ny = bcVec.x / bcLen;
      const proj = (target.x - midBC.x) * nx + (target.y - midBC.y) * ny;
      const clampedA = clampPointToCanvas({
        x: midBC.x + nx * proj,
        y: midBC.y + ny * proj,
      });
      // Re-project to keep exact perpendicular distance after clamp
      const clampedProj = (clampedA.x - midBC.x) * nx + (clampedA.y - midBC.y) * ny;
      const exactA = {
        x: midBC.x + nx * clampedProj,
        y: midBC.y + ny * clampedProj,
      };
      const candidate: TriangleVertices = { a: exactA, b: current.b, c: current.c };
      const m = computeTriangleMeasurements(candidate);
      return m.isValid ? candidate : null;
    }

    // Moving B or C: keep symmetry axis through A perpendicular to BC
    const baseVec = { x: current.c.x - current.b.x, y: current.c.y - current.b.y };
    const baseLen = Math.hypot(baseVec.x, baseVec.y);
    if (baseLen < 1) return null;
    const mid = {
      x: (current.b.x + current.c.x) / 2,
      y: (current.b.y + current.c.y) / 2,
    };
    const ux = baseVec.x / baseLen;
    const uy = baseVec.y / baseLen;
    const signedHalf = (target.x - mid.x) * ux + (target.y - mid.y) * uy;
    const halfWidth = clampNumber(Math.abs(signedHalf), 24, 130);
    const nextB = clampPointToCanvas({ x: mid.x - ux * halfWidth, y: mid.y - uy * halfWidth });
    const nextC = clampPointToCanvas({ x: mid.x + ux * halfWidth, y: mid.y + uy * halfWidth });
    // Re-center A on perp bisector of nextB..nextC
    const newMid = { x: (nextB.x + nextC.x) / 2, y: (nextB.y + nextC.y) / 2 };
    const nx = -(nextC.y - nextB.y) / Math.max(1, distanceBetweenPoints(nextB, nextC));
    const ny = (nextC.x - nextB.x) / Math.max(1, distanceBetweenPoints(nextB, nextC));
    const oldDist = (current.a.x - mid.x) * nx + (current.a.y - mid.y) * ny;
    const nextA = clampPointToCanvas({
      x: newMid.x + nx * oldDist,
      y: newMid.y + ny * oldDist,
    });
    const candidate: TriangleVertices = { a: nextA, b: nextB, c: nextC };
    const m = computeTriangleMeasurements(candidate);
    return m.isValid ? candidate : null;
  }

  // mode === 'preserve-right': maintains angle at B = 90° mathematically
  if (vertexKey === 'a') {
    const bcVec = { x: current.c.x - current.b.x, y: current.c.y - current.b.y };
    const bcLen = Math.hypot(bcVec.x, bcVec.y);
    if (bcLen < 1) return null;
    const nx = -bcVec.y / bcLen;
    const ny = bcVec.x / bcLen;
    const proj = (target.x - current.b.x) * nx + (target.y - current.b.y) * ny;
    const sign = proj >= 0 ? 1 : -1;
    const len = clampNumber(Math.abs(proj), 36, 175);
    const nextA = clampPointToCanvas({
      x: current.b.x + nx * sign * len,
      y: current.b.y + ny * sign * len,
    });
    // Ensure exact perpendicularity inside bounds
    const clampedProj = (nextA.x - current.b.x) * nx + (nextA.y - current.b.y) * ny;
    const exactA = {
      x: current.b.x + nx * clampedProj,
      y: current.b.y + ny * clampedProj,
    };
    const candidate: TriangleVertices = { a: exactA, b: current.b, c: current.c };
    const m = computeTriangleMeasurements(candidate);
    return m.isValid && m.angleClass === 'right' ? candidate : null;
  }

  if (vertexKey === 'c') {
    const baVec = { x: current.a.x - current.b.x, y: current.a.y - current.b.y };
    const baLen = Math.hypot(baVec.x, baVec.y);
    if (baLen < 1) return null;
    const nx = -baVec.y / baLen;
    const ny = baVec.x / baLen;
    const proj = (target.x - current.b.x) * nx + (target.y - current.b.y) * ny;
    const sign = proj >= 0 ? 1 : -1;
    const len = clampNumber(Math.abs(proj), 36, 175);
    const nextC = clampPointToCanvas({
      x: current.b.x + nx * sign * len,
      y: current.b.y + ny * sign * len,
    });
    const clampedProj = (nextC.x - current.b.x) * nx + (nextC.y - current.b.y) * ny;
    const exactC = {
      x: current.b.x + nx * clampedProj,
      y: current.b.y + ny * clampedProj,
    };
    const candidate: TriangleVertices = { a: current.a, b: current.b, c: exactC };
    const m = computeTriangleMeasurements(candidate);
    return m.isValid && m.angleClass === 'right' ? candidate : null;
  }

  // Moving B: project onto Thales circle with diameter AC
  const midAC = {
    x: (current.a.x + current.c.x) / 2,
    y: (current.a.y + current.c.y) / 2,
  };
  const radius = distanceBetweenPoints(current.a, current.c) / 2;
  if (radius < 24) return null;
  const dirX = target.x - midAC.x;
  const dirY = target.y - midAC.y;
  const dirLen = Math.hypot(dirX, dirY);
  if (dirLen < 1) return null;
  const exactB = clampPointToCanvas({
    x: midAC.x + (dirX / dirLen) * radius,
    y: midAC.y + (dirY / dirLen) * radius,
  });
  const candidate: TriangleVertices = { a: current.a, b: exactB, c: current.c };
  const m = computeTriangleMeasurements(candidate);
  return m.isValid && m.angleClass === 'right' ? candidate : null;
}

export function getMissionLabel(missionId: TriangleConstructionMissionId): string {
  switch (missionId) {
    case 'build-equilateral':
      return 'Equilateral Triangle (all 3 sides equal, all angles 60°)';
    case 'build-isosceles-ab-ac':
      return 'Isosceles Triangle with AB = AC (at least 2 equal sides)';
    case 'build-scalene':
      return 'Scalene Triangle (all 3 sides different lengths)';
    case 'build-right':
      return 'Right Triangle (one 90° angle)';
    case 'build-obtuse':
      return 'Obtuse Triangle (one angle > 90°)';
    case 'build-acute':
      return 'Acute Triangle (all three angles < 90°)';
    case 'build-right-isosceles':
      return 'Right Isosceles Triangle (90° angle with 2 equal legs)';
    case 'build-obtuse-isosceles':
      return 'Obtuse Isosceles Triangle (one angle > 90° with 2 equal sides)';
  }
}

export interface ConstructionValidationResult {
  validTriangle: boolean;
  matched: boolean;
  guidanceMessage: string;
  measurements: TriangleMeasurements;
}

export function validateTriangleConstruction(
  vertices: TriangleVertices,
  missionId: TriangleConstructionMissionId
): ConstructionValidationResult {
  const m = computeTriangleMeasurements(vertices);
  if (!m.isValid) {
    return {
      validTriangle: false,
      matched: false,
      guidanceMessage: m.degenerateReason ?? 'Adjust vertices to form a valid non-flat triangle.',
      measurements: m,
    };
  }

  switch (missionId) {
    case 'build-equilateral': {
      const matched = m.isEquilateral;
      const spread = Math.max(m.sides.ab, m.sides.bc, m.sides.ca) - Math.min(m.sides.ab, m.sides.bc, m.sides.ca);
      return {
        validTriangle: true,
        matched,
        guidanceMessage: matched
          ? `Spot on! All three sides match (${m.formattedSides.ab} u) and every interior angle is 60°.`
          : `Sides are currently AB=${m.formattedSides.ab}, BC=${m.formattedSides.bc}, CA=${m.formattedSides.ca} (difference ${spread.toFixed(1)} u). Bring all three within 2.5% of each other (angles near 60°).`,
        measurements: m,
      };
    }

    case 'build-isosceles-ab-ac': {
      const abEqualsAc = areSidesEqual(m.sides.ab, m.sides.ca);
      return {
        validTriangle: true,
        matched: abEqualsAc,
        guidanceMessage: abEqualsAc
          ? `Nice construction! AB (${m.formattedSides.ab}) matches AC (${m.formattedSides.ca}), satisfying AB = AC.`
          : `Currently AB = ${m.formattedSides.ab} and AC = ${m.formattedSides.ca}. Adjust vertex A or the base until AB and AC match.`,
        measurements: m,
      };
    }

    case 'build-scalene': {
      const matched = m.sideClassExclusive === 'scalene';
      return {
        validTriangle: true,
        matched,
        guidanceMessage: matched
          ? `Great scalene triangle! All three sides (${m.formattedSides.ab}, ${m.formattedSides.bc}, ${m.formattedSides.ca}) are clearly different.`
          : 'At least two sides are currently equal within tolerance. Move one vertex so all three side lengths differ.',
        measurements: m,
      };
    }

    case 'build-right': {
      const matched = m.angleClass === 'right';
      return {
        validTriangle: true,
        matched,
        guidanceMessage: matched
          ? `Right angle locked at vertex ${m.rightAngleVertex} (90°)!`
          : `Largest angle is currently ${Math.round(m.maxAngle)}°. Adjust a vertex until one corner reaches 90° (±1.5°).`,
        measurements: m,
      };
    }

    case 'build-obtuse': {
      const matched = m.angleClass === 'obtuse';
      return {
        validTriangle: true,
        matched,
        guidanceMessage: matched
          ? `Obtuse triangle verified! Largest angle is ${Math.max(m.angles.a, m.angles.b, m.angles.c)}° (> 90°).`
          : `Largest angle is ${Math.max(m.angles.a, m.angles.b, m.angles.c)}°. Open one corner wider past 90°.`,
        measurements: m,
      };
    }

    case 'build-acute': {
      const matched = m.angleClass === 'acute';
      return {
        validTriangle: true,
        matched,
        guidanceMessage: matched
          ? `Acute triangle verified! All three angles (${m.angles.a}°, ${m.angles.b}°, ${m.angles.c}°) are less than 90°.`
          : `Currently one angle is ${Math.max(m.angles.a, m.angles.b, m.angles.c)}° (>= 90°). Bring all corners below 90°.`,
        measurements: m,
      };
    }

    case 'build-right-isosceles': {
      const matched = m.combinedClass === 'right-isosceles';
      return {
        validTriangle: true,
        matched,
        guidanceMessage: matched
          ? `Right Isosceles complete! A 90° corner with two equal legs (${m.angles.a}°-${m.angles.b}°-${m.angles.c}°).`
          : m.angleClass !== 'right'
          ? `First form a 90° corner (currently max ${Math.max(m.angles.a, m.angles.b, m.angles.c)}°), then match its two shorter legs.`
          : 'You have a 90° angle — now adjust the two legs meeting at 90° so their lengths match.',
        measurements: m,
      };
    }

    case 'build-obtuse-isosceles': {
      const matched = m.combinedClass === 'obtuse-isosceles';
      return {
        validTriangle: true,
        matched,
        guidanceMessage: matched
          ? `Obtuse Isosceles complete! Angle ${Math.max(m.angles.a, m.angles.b, m.angles.c)}° > 90° with two equal sides.`
          : m.angleClass !== 'obtuse'
          ? `Widen one angle past 90° (currently max ${Math.max(m.angles.a, m.angles.b, m.angles.c)}°) while keeping two sides equal.`
          : 'Great obtuse angle! Now position the wide vertex centered between the other two vertices so two sides are equal.',
        measurements: m,
      };
    }
  }
}

export interface TriangleQuestionValidationResult {
  validInput: boolean;
  isCorrect: boolean;
  feedbackTitle: string;
  feedbackBody: string;
  workedSolution: string;
}

export function validateTriangleQuestionAnswer(
  question: TriangleQuestion,
  rawSubmission: string
): TriangleQuestionValidationResult {
  const trimmed = rawSubmission.trim();
  if (!trimmed) {
    return {
      validInput: false,
      isCorrect: false,
      feedbackTitle: 'Select or Build an Answer First',
      feedbackBody: 'Choose an option or complete your triangle construction before checking.',
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'triangle-construct' && question.constructionTarget) {
    let parsedVertices: TriangleVertices;
    try {
      parsedVertices = JSON.parse(trimmed) as TriangleVertices;
      if (!parsedVertices?.a || !parsedVertices?.b || !parsedVertices?.c) {
        throw new Error('Missing vertices');
      }
    } catch {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Invalid Construction State',
        feedbackBody: 'Move the vertices on the canvas before submitting.',
        workedSolution: question.workedSolution,
      };
    }

    const res = validateTriangleConstruction(parsedVertices, question.constructionTarget);
    if (!res.validTriangle) {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Triangle Too Flat',
        feedbackBody: res.guidanceMessage,
        workedSolution: question.workedSolution,
      };
    }

    return {
      validInput: true,
      isCorrect: res.matched,
      feedbackTitle: res.matched ? 'Construction Verified!' : 'Almost There — Keep Adjusting',
      feedbackBody: res.matched
        ? `${res.guidanceMessage} ${question.conceptExplanation}`
        : `${res.guidanceMessage} Zero XP is deducted for retrying.`,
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
  return {
    validInput: true,
    isCorrect,
    feedbackTitle: isCorrect ? 'Spot On!' : 'Not Quite Yet — Try Again',
    feedbackBody: isCorrect
      ? question.conceptExplanation
      : 'Use the geometric markings, side lengths, or angle clues (or reveal a no-penalty hint) and check again.',
    workedSolution: question.workedSolution,
  };
}
