import {
  Point2D,
  SideAngleRankingResult,
  TriangleExtensionRay,
  TriangleInequalityCheck,
  TriangleInequalityEvaluation,
  TriangleMeasurements,
  TrianglePropertyQuestion,
  TrianglePropertyStep,
  TriangleVertices,
} from '../types';
import {
  clampNumber,
  computeTriangleMeasurements,
  rotateTriangleAroundCentroid,
  TRIANGLE_CANVAS_BOUNDS,
} from './triangleMath';

const EPS = 1e-6;

/**
 * Evaluates all three strict triangle inequalities for side lengths (a, b, c).
 * Distinguishes strictly valid non-degenerate triangles, degenerate boundary cases
 * (a + b === c), and impossible gaps (a + b < c or non-positive lengths).
 */
export function evaluateTriangleInequality(
  sideA: number,
  sideB: number,
  sideC: number,
  tolerance = 1e-6
): TriangleInequalityEvaluation {
  const unknownRangeFromAB = {
    minExclusive:
      Number.isFinite(sideA) && Number.isFinite(sideB) && sideA > 0 && sideB > 0
        ? Math.round(Math.abs(sideA - sideB) * 1000) / 1000
        : 0,
    maxExclusive:
      Number.isFinite(sideA) && Number.isFinite(sideB) && sideA > 0 && sideB > 0
        ? Math.round((sideA + sideB) * 1000) / 1000
        : 0,
  };

  if (
    !Number.isFinite(sideA) ||
    !Number.isFinite(sideB) ||
    !Number.isFinite(sideC) ||
    sideA <= 0 ||
    sideB <= 0 ||
    sideC <= 0
  ) {
    return {
      valid: false,
      status: 'impossible',
      sideA,
      sideB,
      sideC,
      checks: [
        { lhsLabel: 'a + b', lhsValue: sideA + sideB, rhsLabel: 'c', rhsValue: sideC, passed: false, margin: -1 },
        { lhsLabel: 'a + c', lhsValue: sideA + sideC, rhsLabel: 'b', rhsValue: sideB, passed: false, margin: -1 },
        { lhsLabel: 'b + c', lhsValue: sideB + sideC, rhsLabel: 'a', rhsValue: sideA, passed: false, margin: -1 },
      ],
      failingReason: 'All three triangle side lengths must be strictly positive numbers.',
      unknownRangeFromAB,
    };
  }

  const rawChecks: TriangleInequalityCheck[] = [
    {
      lhsLabel: 'a + b',
      lhsValue: Math.round((sideA + sideB) * 1000) / 1000,
      rhsLabel: 'c',
      rhsValue: Math.round(sideC * 1000) / 1000,
      passed: sideA + sideB - sideC > tolerance,
      margin: Math.round((sideA + sideB - sideC) * 1000) / 1000,
    },
    {
      lhsLabel: 'a + c',
      lhsValue: Math.round((sideA + sideC) * 1000) / 1000,
      rhsLabel: 'b',
      rhsValue: Math.round(sideB * 1000) / 1000,
      passed: sideA + sideC - sideB > tolerance,
      margin: Math.round((sideA + sideC - sideB) * 1000) / 1000,
    },
    {
      lhsLabel: 'b + c',
      lhsValue: Math.round((sideB + sideC) * 1000) / 1000,
      rhsLabel: 'a',
      rhsValue: Math.round(sideA * 1000) / 1000,
      passed: sideB + sideC - sideA > tolerance,
      margin: Math.round((sideB + sideC - sideA) * 1000) / 1000,
    },
  ];

  const allPassed = rawChecks.every((c) => c.passed);
  if (allPassed) {
    return {
      valid: true,
      status: 'valid',
      sideA,
      sideB,
      sideC,
      checks: rawChecks,
      unknownRangeFromAB,
    };
  }

  const hasStrictShortfall = rawChecks.some((c) => c.margin < -tolerance);
  const failed = rawChecks.find((c) => !c.passed) ?? rawChecks[0];

  if (!hasStrictShortfall) {
    return {
      valid: false,
      status: 'degenerate',
      sideA,
      sideB,
      sideC,
      checks: rawChecks,
      failingReason: `Degenerate boundary: ${failed.lhsLabel} (${failed.lhsValue}) equals ${failed.rhsLabel} (${failed.rhsValue}), collapsing flat with 0 area.`,
      unknownRangeFromAB,
    };
  }

  return {
    valid: false,
    status: 'impossible',
    sideA,
    sideB,
    sideC,
    checks: rawChecks,
    failingReason: `Impossible triangle: ${failed.lhsLabel} (${failed.lhsValue}) is less than ${failed.rhsLabel} (${failed.rhsValue}), so the sides cannot meet.`,
    unknownRangeFromAB,
  };
}

/**
 * Computes the strict open interval (|a - b| < c < a + b) and integer solutions.
 */
export function computeValidThirdSideInterval(
  sideA: number,
  sideB: number
): {
  minExclusive: number;
  maxExclusive: number;
  integerCandidates: number[];
  formattedInterval: string;
} {
  if (!Number.isFinite(sideA) || !Number.isFinite(sideB) || sideA <= 0 || sideB <= 0) {
    throw new Error(`Side lengths must be positive numbers; received ${sideA}, ${sideB}`);
  }
  const minExclusive = Math.round(Math.abs(sideA - sideB) * 1000) / 1000;
  const maxExclusive = Math.round((sideA + sideB) * 1000) / 1000;

  const firstInt = Math.floor(minExclusive) + 1;
  const lastInt = Math.ceil(maxExclusive) - 1;
  const integerCandidates: number[] = [];
  for (let n = firstInt; n <= lastInt; n += 1) {
    if (n > minExclusive + EPS && n < maxExclusive - EPS) {
      integerCandidates.push(n);
    }
  }

  return {
    minExclusive,
    maxExclusive,
    integerCandidates,
    formattedInterval: `${minExclusive} < c < ${maxExclusive}`,
  };
}

/**
 * Solves for the missing third interior angle using ∠A + ∠B + ∠C = 180°.
 */
export function solveMissingInteriorAngle(angle1Deg: number, angle2Deg: number): number {
  if (
    !Number.isFinite(angle1Deg) ||
    !Number.isFinite(angle2Deg) ||
    angle1Deg <= 0 ||
    angle2Deg <= 0 ||
    angle1Deg + angle2Deg >= 180
  ) {
    throw new Error(
      `Two interior triangle angles must be positive and sum strictly below 180°; received ${angle1Deg}, ${angle2Deg}`
    );
  }
  return Math.round((180 - angle1Deg - angle2Deg) * 1000) / 1000;
}

/**
 * Computes missing values in the exterior angle relationship:
 * Exterior = RemoteA + RemoteB and Exterior + AdjacentInterior = 180°.
 */
export function solveExteriorAngle(params: {
  remoteA?: number;
  remoteB?: number;
  adjacentInterior?: number;
  exterior?: number;
}): {
  exterior: number;
  adjacentInterior: number;
  remoteSum: number;
  missingRemote?: number;
} {
  const { remoteA, remoteB, adjacentInterior, exterior } = params;

  if (remoteA !== undefined && remoteB !== undefined) {
    if (remoteA <= 0 || remoteB <= 0 || remoteA + remoteB >= 180) {
      throw new Error(`Invalid remote interior angles (${remoteA}, ${remoteB})`);
    }
    const ext = Math.round((remoteA + remoteB) * 1000) / 1000;
    const adj = Math.round((180 - ext) * 1000) / 1000;
    return { exterior: ext, adjacentInterior: adj, remoteSum: ext };
  }

  if (exterior !== undefined && remoteA !== undefined) {
    if (exterior <= 0 || exterior >= 180 || remoteA <= 0 || remoteA >= exterior) {
      throw new Error(`Invalid exterior (${exterior}) and remote (${remoteA}) combination`);
    }
    const missingRemote = Math.round((exterior - remoteA) * 1000) / 1000;
    const adj = Math.round((180 - exterior) * 1000) / 1000;
    return {
      exterior,
      adjacentInterior: adj,
      remoteSum: exterior,
      missingRemote,
    };
  }

  if (adjacentInterior !== undefined) {
    if (adjacentInterior <= 0 || adjacentInterior >= 180) {
      throw new Error(`Adjacent interior angle must be in (0, 180); received ${adjacentInterior}`);
    }
    const ext = Math.round((180 - adjacentInterior) * 1000) / 1000;
    return { exterior: ext, adjacentInterior, remoteSum: ext };
  }

  if (exterior !== undefined) {
    if (exterior <= 0 || exterior >= 180) {
      throw new Error(`Exterior angle must be in (0, 180); received ${exterior}`);
    }
    return {
      exterior,
      adjacentInterior: Math.round((180 - exterior) * 1000) / 1000,
      remoteSum: exterior,
    };
  }

  throw new Error('Insufficient arguments supplied to solveExteriorAngle');
}

/**
 * Solves base angles or vertex angle of an isosceles triangle.
 */
export function solveIsoscelesAngles(params: {
  vertexAngleDeg?: number;
  baseAngleDeg?: number;
}): { vertexAngle: number; baseAngle: number } {
  if (params.vertexAngleDeg !== undefined) {
    const v = params.vertexAngleDeg;
    if (!Number.isFinite(v) || v <= 0 || v >= 180) {
      throw new Error(`Isosceles vertex angle must be strictly between 0 and 180; received ${v}`);
    }
    const baseAngle = Math.round(((180 - v) / 2) * 1000) / 1000;
    return { vertexAngle: v, baseAngle };
  }

  if (params.baseAngleDeg !== undefined) {
    const b = params.baseAngleDeg;
    if (!Number.isFinite(b) || b <= 0 || b >= 90) {
      throw new Error(`Isosceles base angle must be strictly between 0 and 90; received ${b}`);
    }
    const vertexAngle = Math.round((180 - 2 * b) * 1000) / 1000;
    return { vertexAngle, baseAngle: b };
  }

  throw new Error('Supply either vertexAngleDeg or baseAngleDeg to solveIsoscelesAngles');
}

/**
 * Solves linear equation coeffSum * x + constantSum = targetTotal.
 */
export function solveLinearAngleEquation(
  coeffSum: number,
  constantSum: number,
  targetTotal: number
): number {
  if (!Number.isFinite(coeffSum) || Math.abs(coeffSum) < EPS) {
    throw new Error('Variable coefficient sum must be non-zero.');
  }
  const result = (targetTotal - constantSum) / coeffSum;
  return Math.round(result * 1000) / 1000;
}

/**
 * Computes side and opposite-angle rankings with explicit equal-value tie detection.
 * Opposite pairing: BC <-> ∠A, CA <-> ∠B, AB <-> ∠C.
 */
export function computeSideAngleRanking(
  sides: { ab: number; bc: number; ca: number },
  tolerance = 0.02
): SideAngleRankingResult {
  const sideEntries: { name: 'AB' | 'BC' | 'CA'; value: number }[] = [
    { name: 'AB', value: sides.ab },
    { name: 'BC', value: sides.bc },
    { name: 'CA', value: sides.ca },
  ];

  // Angles correspond strictly in order to opposite sides:
  // ∠A <-> BC, ∠B <-> CA, ∠C <-> AB
  const oppositeAngleOf: Record<'AB' | 'BC' | 'CA', '∠A' | '∠B' | '∠C'> = {
    BC: '∠A',
    CA: '∠B',
    AB: '∠C',
  };

  const sortedDesc = [...sideEntries].sort((u, v) => v.value - u.value);
  const groupsDesc: ('AB' | 'BC' | 'CA')[][] = [];
  for (const item of sortedDesc) {
    const lastGroup = groupsDesc[groupsDesc.length - 1];
    if (!lastGroup) {
      groupsDesc.push([item.name]);
    } else {
      const refVal = sideEntries.find((s) => s.name === lastGroup[0])!.value;
      if (Math.abs(item.value - refVal) <= tolerance * Math.max(item.value, refVal, 1)) {
        lastGroup.push(item.name);
      } else {
        groupsDesc.push([item.name]);
      }
    }
  }

  const sidesDescending = sortedDesc.map((s) => s.name);
  const sidesAscending = [...sidesDescending].reverse();
  const anglesDescending = sidesDescending.map((s) => oppositeAngleOf[s]);
  const anglesAscending = [...anglesDescending].reverse();
  const angleGroupsDescending = groupsDesc.map((g) => g.map((s) => oppositeAngleOf[s]));
  const hasEqualValues = groupsDesc.some((g) => g.length > 1);

  const sideText = groupsDesc.map((g) => g.join(' = ')).join(' > ');
  const angleText = angleGroupsDescending.map((g) => g.join(' = ')).join(' > ');

  return {
    sidesDescending,
    anglesDescending,
    sidesAscending,
    anglesAscending,
    hasEqualValues,
    sideGroupsDescending: groupsDesc,
    angleGroupsDescending,
    summaryText: `Sides: ${sideText}  ↔  Opposite Angles: ${angleText}`,
  };
}

export function computeSideAngleRankingFromAngles(angles: {
  a: number;
  b: number;
  c: number;
}): SideAngleRankingResult {
  // Using Law of Sines proportionality: sin(A), sin(B), sin(C) for sides BC, CA, AB
  const rad = Math.PI / 180;
  return computeSideAngleRanking(
    {
      bc: Math.sin(angles.a * rad),
      ca: Math.sin(angles.b * rad),
      ab: Math.sin(angles.c * rad),
    },
    0.005
  );
}

/**
 * Generates exact SVG triangle vertices matching given side lengths (ab, bc, ca)
 * centered inside the 360x260 diagram canvas.
 */
export function constructTriangleVerticesFromSides(
  ab: number,
  bc: number,
  ca: number,
  canvasWidth = TRIANGLE_CANVAS_BOUNDS.width,
  canvasHeight = TRIANGLE_CANVAS_BOUNDS.height,
  padding = 42
): { valid: boolean; status: 'valid' | 'degenerate' | 'impossible'; vertices: TriangleVertices | null } {
  const evalRes = evaluateTriangleInequality(ab, bc, ca);
  if (!evalRes.valid) {
    return { valid: false, status: evalRes.status, vertices: null };
  }

  // Raw unit placement: B=(0,0), C=(bc, 0), A=(xA, -yA)
  const cosB = clampNumber((ab * ab + bc * bc - ca * ca) / (2 * ab * bc), -1, 1);
  const sinB = Math.sqrt(Math.max(0, 1 - cosB * cosB));
  const rawA = { x: ab * cosB, y: -ab * sinB };
  const rawB = { x: 0, y: 0 };
  const rawC = { x: bc, y: 0 };

  const minX = Math.min(rawA.x, rawB.x, rawC.x);
  const maxX = Math.max(rawA.x, rawB.x, rawC.x);
  const minY = Math.min(rawA.y, rawB.y, rawC.y);
  const maxY = Math.max(rawA.y, rawB.y, rawC.y);

  const rawW = Math.max(1e-3, maxX - minX);
  const rawH = Math.max(1e-3, maxY - minY);
  const availW = canvasWidth - padding * 2;
  const availH = canvasHeight - padding * 2;
  const scale = Math.min(availW / rawW, availH / rawH);

  const offsetX = (canvasWidth - rawW * scale) / 2 - minX * scale;
  const offsetY = (canvasHeight - rawH * scale) / 2 - minY * scale;

  const mapPt = (p: Point2D): Point2D => ({
    x: Math.round((p.x * scale + offsetX) * 100) / 100,
    y: Math.round((p.y * scale + offsetY) * 100) / 100,
  });

  return {
    valid: true,
    status: 'valid',
    vertices: {
      a: mapPt(rawA),
      b: mapPt(rawB),
      c: mapPt(rawC),
    },
  };
}

/**
 * Generates exact SVG triangle vertices matching three given interior angles (in degrees).
 */
export function constructTriangleVerticesFromAngles(
  angleADeg: number,
  angleBDeg: number,
  angleCDeg: number,
  rotationDeg = 0
): TriangleVertices {
  const sum = angleADeg + angleBDeg + angleCDeg;
  if (
    angleADeg <= 0 ||
    angleBDeg <= 0 ||
    angleCDeg <= 0 ||
    Math.abs(sum - 180) > 0.05
  ) {
    throw new Error(
      `Angles must be positive and sum to 180°; received (${angleADeg}, ${angleBDeg}, ${angleCDeg})`
    );
  }
  const rad = Math.PI / 180;
  // Law of Sines proportionality: side opposite angle equals sin(angle)
  const bc = Math.sin(angleADeg * rad);
  const ca = Math.sin(angleBDeg * rad);
  const ab = Math.sin(angleCDeg * rad);

  const built = constructTriangleVerticesFromSides(ab, bc, ca, 360, 260, 46);
  if (!built.vertices) {
    throw new Error('Could not construct valid triangle from supplied angles.');
  }

  if (Math.abs(rotationDeg) < EPS) {
    return built.vertices;
  }

  const rotated = rotateTriangleAroundCentroid(built.vertices, rotationDeg);
  // Fit nicely back inside canvas padding if rotation pushed near edges
  const pts = [rotated.a, rotated.b, rotated.c];
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));
  const w = Math.max(1, maxX - minX);
  const h = Math.max(1, maxY - minY);
  const scale = Math.min(1, (360 - 92) / w, (260 - 92) / h);
  const offsetX = (360 - w * scale) / 2 - minX * scale;
  const offsetY = (260 - h * scale) / 2 - minY * scale;

  const fit = (p: Point2D): Point2D => ({
    x: Math.round((p.x * scale + offsetX) * 100) / 100,
    y: Math.round((p.y * scale + offsetY) * 100) / 100,
  });

  return {
    a: fit(rotated.a),
    b: fit(rotated.b),
    c: fit(rotated.c),
  };
}

/**
 * Computes visual geometry for impossible or degenerate side triplets (AB, BC, CA)
 * showing base segment BC and attached open/flat arms BA and CA.
 */
export function computeBrokenSegmentGeometry(
  ab: number,
  bc: number,
  ca: number
): {
  b: Point2D;
  c: Point2D;
  armAFromB: Point2D;
  armAFromC: Point2D;
  status: 'degenerate' | 'impossible';
} {
  const evalRes = evaluateTriangleInequality(ab, bc, ca);
  const status: 'degenerate' | 'impossible' =
    evalRes.status === 'degenerate' ? 'degenerate' : 'impossible';

  const maxSpan = Math.max(bc, ab + ca, ab, ca, 1);
  const scale = 250 / maxSpan;
  const baseWidth = bc * scale;
  const bx = (360 - baseWidth) / 2;
  const cx = bx + baseWidth;
  const baseY = 185;

  const b = { x: bx, y: baseY };
  const c = { x: cx, y: baseY };

  if (status === 'degenerate') {
    // Nearly collinear at small 3° lift or exact flat line when ab + ca == bc
    if (Math.abs(ab + ca - bc) <= 1e-4) {
      return {
        b,
        c,
        armAFromB: { x: bx + ab * scale, y: baseY },
        armAFromC: { x: cx - ca * scale, y: baseY },
        status,
      };
    }
    // e.g. ab === bc + ca or ca === ab + bc
    const tilt = 0;
    return {
      b,
      c,
      armAFromB: { x: bx + ab * scale * Math.cos(tilt), y: baseY - ab * scale * Math.sin(tilt) },
      armAFromC: { x: cx - ca * scale * Math.cos(tilt), y: baseY - ca * scale * Math.sin(tilt) },
      status,
    };
  }

  // Impossible gap: tilt both arms gently (34° upward) so gap or overshoot is unmistakably visible
  const angleRad = (34 * Math.PI) / 180;
  const armAFromB = {
    x: Math.round((b.x + ab * scale * Math.cos(angleRad)) * 100) / 100,
    y: Math.round((b.y - ab * scale * Math.sin(angleRad)) * 100) / 100,
  };
  const armAFromC = {
    x: Math.round((c.x - ca * scale * Math.cos(angleRad)) * 100) / 100,
    y: Math.round((c.y - ca * scale * Math.sin(angleRad)) * 100) / 100,
  };

  return { b, c, armAFromB, armAFromC, status };
}

/**
 * Computes exact ray geometry for an extended triangle side forming an exterior angle.
 */
export function computeExtensionRayGeometry(
  vertices: TriangleVertices,
  extendRay: TriangleExtensionRay,
  extensionLengthPx = 88
): {
  extVertexKey: 'a' | 'b' | 'c';
  extVertex: Point2D;
  rayEnd: Point2D;
  adjacentInteriorEnd: Point2D;
  remoteVertices: ('a' | 'b' | 'c')[];
  measurements: TriangleMeasurements;
} {
  const m = computeTriangleMeasurements(vertices);

  const buildRay = (from: Point2D, through: Point2D): Point2D => {
    const dx = through.x - from.x;
    const dy = through.y - from.y;
    const len = Math.max(1e-5, Math.hypot(dx, dy));
    return {
      x: Math.round((through.x + (dx / len) * extensionLengthPx) * 100) / 100,
      y: Math.round((through.y + (dy / len) * extensionLengthPx) * 100) / 100,
    };
  };

  switch (extendRay) {
    case 'bc-past-c':
      return {
        extVertexKey: 'c',
        extVertex: vertices.c,
        rayEnd: buildRay(vertices.b, vertices.c),
        adjacentInteriorEnd: vertices.a,
        remoteVertices: ['a', 'b'],
        measurements: m,
      };
    case 'cb-past-b':
      return {
        extVertexKey: 'b',
        extVertex: vertices.b,
        rayEnd: buildRay(vertices.c, vertices.b),
        adjacentInteriorEnd: vertices.a,
        remoteVertices: ['a', 'c'],
        measurements: m,
      };
    case 'ba-past-a':
      return {
        extVertexKey: 'a',
        extVertex: vertices.a,
        rayEnd: buildRay(vertices.b, vertices.a),
        adjacentInteriorEnd: vertices.c,
        remoteVertices: ['b', 'c'],
        measurements: m,
      };
    case 'ab-past-b':
      return {
        extVertexKey: 'b',
        extVertex: vertices.b,
        rayEnd: buildRay(vertices.a, vertices.b),
        adjacentInteriorEnd: vertices.c,
        remoteVertices: ['a', 'c'],
        measurements: m,
      };
    case 'ca-past-a':
      return {
        extVertexKey: 'a',
        extVertex: vertices.a,
        rayEnd: buildRay(vertices.c, vertices.a),
        adjacentInteriorEnd: vertices.b,
        remoteVertices: ['b', 'c'],
        measurements: m,
      };
    case 'ac-past-c':
      return {
        extVertexKey: 'c',
        extVertex: vertices.c,
        rayEnd: buildRay(vertices.a, vertices.c),
        adjacentInteriorEnd: vertices.b,
        remoteVertices: ['a', 'b'],
        measurements: m,
      };
  }
}

function parseNumericAnswerValue(raw: string): number | null {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/°|deg|degrees|cm|mm|m|units|unit|u/g, '')
    .trim();
  if (!cleaned) return null;
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function parseIntervalString(
  raw: string
): { minExclusive: number; maxExclusive: number; usedNonStrict?: boolean } | null {
  const normalized = raw.trim().toLowerCase().replace(/\s+/g, '');
  const usedNonStrict = normalized.includes('<=') || normalized.includes('=<') || normalized.includes('≥') || normalized.includes('≤');

  // Matches "3<c<11", "3<x<11", "3<=c<=11"
  const strictMatch = normalized.match(/^(-?\d+(?:\.\d+)?)(?:<=|<)[a-z](?:<=|<)(-?\d+(?:\.\d+)?)$/);
  if (strictMatch) {
    return {
      minExclusive: Number(strictMatch[1]),
      maxExclusive: Number(strictMatch[2]),
      usedNonStrict,
    };
  }

  // Matches "3to11", "3-11", "(3,11)"
  const rangeMatch = normalized.match(/^\(?(-?\d+(?:\.\d+)?)(?:to|,|-)(-?\d+(?:\.\d+)?)\)?$/);
  if (rangeMatch) {
    return {
      minExclusive: Number(rangeMatch[1]),
      maxExclusive: Number(rangeMatch[2]),
      usedNonStrict,
    };
  }

  return null;
}

export interface TrianglePropertyValidationResult {
  validInput: boolean;
  isCorrect: boolean;
  feedbackTitle: string;
  feedbackBody: string;
  workedSolution: string;
}

export function validateTrianglePropertyStepAnswer(
  step: TrianglePropertyStep,
  selectedProperty: string,
  submittedAnswer: string
): {
  validInput: boolean;
  propertyCorrect: boolean;
  answerCorrect: boolean;
  isCorrect: boolean;
  feedbackTitle: string;
  feedbackBody: string;
} {
  const propNorm = selectedProperty.trim().toLowerCase();
  const ansNorm = submittedAnswer.trim().toLowerCase();

  if (!propNorm || !ansNorm) {
    return {
      validInput: false,
      propertyCorrect: false,
      answerCorrect: false,
      isCorrect: false,
      feedbackTitle: 'Complete Both Parts of This Step',
      feedbackBody: 'Select the matching geometric property first, then provide the step calculation.',
    };
  }

  const acceptedProps = (
    step.acceptedProperties && step.acceptedProperties.length > 0
      ? step.acceptedProperties
      : [step.correctProperty]
  ).map((p) => p.trim().toLowerCase());
  const propertyCorrect = acceptedProps.includes(propNorm);

  let answerCorrect = false;
  if (step.inputMode === 'numeric') {
    const parsed = parseNumericAnswerValue(submittedAnswer);
    if (parsed === null) {
      return {
        validInput: false,
        propertyCorrect,
        answerCorrect: false,
        isCorrect: false,
        feedbackTitle: 'Check Number Format',
        feedbackBody: 'Enter a valid number (for example, 55).',
      };
    }
    const candidates = (
      step.acceptedValues && step.acceptedValues.length > 0
        ? step.acceptedValues
        : [step.correctValue]
    )
      .map((v) => parseNumericAnswerValue(v))
      .filter((v): v is number => v !== null);
    answerCorrect = candidates.some((target) => Math.abs(parsed - target) <= 0.05);
  } else if (step.inputMode === 'interval') {
    const parsedInterval = parseIntervalString(submittedAnswer);
    const expected = parseIntervalString(step.correctValue);
    if (!parsedInterval || !expected) {
      return {
        validInput: false,
        propertyCorrect,
        answerCorrect: false,
        isCorrect: false,
        feedbackTitle: 'Check Interval Format',
        feedbackBody: 'Enter the strict open interval such as 3 < c < 11.',
      };
    }
    answerCorrect =
      !parsedInterval.usedNonStrict &&
      Math.abs(parsedInterval.minExclusive - expected.minExclusive) <= 0.01 &&
      Math.abs(parsedInterval.maxExclusive - expected.maxExclusive) <= 0.01;
  } else {
    const accepted = (
      step.acceptedValues && step.acceptedValues.length > 0
        ? step.acceptedValues
        : [step.correctValue]
    ).map((v) => v.trim().toLowerCase());
    answerCorrect = accepted.includes(ansNorm);
  }

  const isCorrect = propertyCorrect && answerCorrect;
  let feedbackTitle = 'Step Verified!';
  let feedbackBody = step.stepExplanation;
  if (!propertyCorrect && !answerCorrect) {
    feedbackTitle = 'Re-check Property & Value';
    feedbackBody = 'Review which geometric rule applies to this diagram before recalculating.';
  } else if (!propertyCorrect) {
    feedbackTitle = 'Calculation Matches, Check Property';
    feedbackBody = 'Your numeric value works, but choose the geometric theorem that justifies this step.';
  } else if (!answerCorrect) {
    feedbackTitle = 'Right Property — Recheck Calculation';
    feedbackBody = 'You selected the correct property! Now re-evaluate the equation carefully.';
  }

  return {
    validInput: true,
    propertyCorrect,
    answerCorrect,
    isCorrect,
    feedbackTitle,
    feedbackBody,
  };
}

export function validateTrianglePropertyAnswer(
  question: TrianglePropertyQuestion,
  rawSubmission: string
): TrianglePropertyValidationResult {
  const trimmed = rawSubmission.trim();
  if (!trimmed) {
    return {
      validInput: false,
      isCorrect: false,
      feedbackTitle: 'Enter or Select an Answer',
      feedbackBody: 'Provide your answer or build the requested triangle before checking.',
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'side-lengths-build') {
    let parsed: { a: number; b: number; c: number };
    try {
      parsed = JSON.parse(trimmed) as { a: number; b: number; c: number };
      if (
        typeof parsed?.a !== 'number' ||
        typeof parsed?.b !== 'number' ||
        typeof parsed?.c !== 'number'
      ) {
        throw new Error('Invalid side payload');
      }
    } catch {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Adjust Side Lengths First',
        feedbackBody: 'Set all three side lengths before clicking Check Triangle Build.',
        workedSolution: question.workedSolution,
      };
    }

    const evalRes = evaluateTriangleInequality(parsed.a, parsed.b, parsed.c);
    if (!evalRes.valid) {
      return {
        validInput: true,
        isCorrect: false,
        feedbackTitle:
          evalRes.status === 'degenerate'
            ? 'Degenerate Boundary — Not a Valid Triangle'
            : 'Sides Cannot Connect Yet',
        feedbackBody:
          evalRes.status === 'degenerate'
            ? `${evalRes.failingReason} Equality (a + b = c) forms a flat segment, not a triangle.`
            : `${evalRes.failingReason} Adjust the sides so every pair sums strictly greater than the third side.`,
        workedSolution: question.workedSolution,
      };
    }

    const c = question.sideBuildConstraints;
    if (c?.fixedA !== undefined && Math.abs(parsed.a - c.fixedA) > 0.05) {
      return {
        validInput: true,
        isCorrect: false,
        feedbackTitle: 'Keep Fixed Side Length A',
        feedbackBody: `Keep side a at ${c.fixedA} while adjusting the remaining sides.`,
        workedSolution: question.workedSolution,
      };
    }
    if (c?.fixedB !== undefined && Math.abs(parsed.b - c.fixedB) > 0.05) {
      return {
        validInput: true,
        isCorrect: false,
        feedbackTitle: 'Keep Fixed Side Length B',
        feedbackBody: `Keep side b at ${c.fixedB} while choosing a valid third side.`,
        workedSolution: question.workedSolution,
      };
    }
    if (c?.requireIsosceles) {
      const hasEqual =
        Math.abs(parsed.a - parsed.b) < 0.05 ||
        Math.abs(parsed.b - parsed.c) < 0.05 ||
        Math.abs(parsed.a - parsed.c) < 0.05;
      if (!hasEqual) {
        return {
          validInput: true,
          isCorrect: false,
          feedbackTitle: 'Valid Triangle, Needs Equal Pair',
          feedbackBody:
            'Your sides form a valid triangle, but this mission also asks for an isosceles triangle (two equal sides).',
          workedSolution: question.workedSolution,
        };
      }
    }
    if (c?.requireScalene) {
      const allDiff =
        Math.abs(parsed.a - parsed.b) > 0.05 &&
        Math.abs(parsed.b - parsed.c) > 0.05 &&
        Math.abs(parsed.a - parsed.c) > 0.05;
      if (!allDiff) {
        return {
          validInput: true,
          isCorrect: false,
          feedbackTitle: 'Valid Triangle, Needs Three Different Sides',
          feedbackBody:
            'Your triangle closes cleanly, but this mission requires all three side lengths to be different (scalene).',
          workedSolution: question.workedSolution,
        };
      }
    }

    return {
      validInput: true,
      isCorrect: true,
      feedbackTitle: 'Valid Triangle Constructed!',
      feedbackBody: question.conceptExplanation,
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'multi-select-integers') {
    let selectedNums: number[];
    try {
      const rawArr = trimmed.startsWith('[')
        ? (JSON.parse(trimmed) as (number | string)[])
        : trimmed.split(',');
      selectedNums = Array.from(
        new Set(rawArr.map((v) => Number(String(v).trim())).filter((n) => Number.isFinite(n)))
      ).sort((u, v) => u - v);
    } catch {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Select Integer Choices',
        feedbackBody: 'Choose at least one integer length before checking.',
        workedSolution: question.workedSolution,
      };
    }
    if (selectedNums.length === 0) {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Select Integer Choices',
        feedbackBody: 'Select all integer lengths that satisfy |a - b| < c < a + b.',
        workedSolution: question.workedSolution,
      };
    }
    const expectedNums = question.correctValue
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n))
      .sort((u, v) => u - v);
    const isCorrect =
      selectedNums.length === expectedNums.length &&
      selectedNums.every((val, idx) => Math.abs(val - expectedNums[idx]) < 1e-6);

    return {
      validInput: true,
      isCorrect,
      feedbackTitle: isCorrect ? 'Spot On!' : 'Check Boundary Lengths',
      feedbackBody: isCorrect
        ? question.conceptExplanation
        : 'Remember strict inequality: lengths equal to |a - b| or a + b form flat degenerate segments and must NOT be selected.',
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'interval' && question.expectedInterval) {
    const parsed = parseIntervalString(trimmed);
    if (!parsed) {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Check Interval Format',
        feedbackBody: 'Enter a strict range such as 3 < c < 11.',
        workedSolution: question.workedSolution,
      };
    }
    if (parsed.usedNonStrict) {
      return {
        validInput: true,
        isCorrect: false,
        feedbackTitle: 'Use Strict Inequality (<)',
        feedbackBody:
          'Equal sums (a + b = c) collapse flat with zero area, so use < rather than <=.',
        workedSolution: question.workedSolution,
      };
    }
    const isCorrect =
      Math.abs(parsed.minExclusive - question.expectedInterval.minExclusive) <= 0.01 &&
      Math.abs(parsed.maxExclusive - question.expectedInterval.maxExclusive) <= 0.01;
    return {
      validInput: true,
      isCorrect,
      feedbackTitle: isCorrect ? 'Exact Interval Verified!' : 'Check Both Bounds',
      feedbackBody: isCorrect
        ? question.conceptExplanation
        : 'Use |a - b| for the lower bound and a + b for the upper bound.',
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'numeric') {
    const parsed = parseNumericAnswerValue(trimmed);
    if (parsed === null) {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Check Your Number Format',
        feedbackBody: 'Please enter a valid number (for example, 48).',
        workedSolution: question.workedSolution,
      };
    }
    const candidates = (
      question.acceptedValues && question.acceptedValues.length > 0
        ? question.acceptedValues
        : [question.correctValue]
    )
      .map((v) => parseNumericAnswerValue(v))
      .filter((v): v is number => v !== null);

    const isCorrect = candidates.some((target) => Math.abs(parsed - target) <= 0.05);

    const misconception = question.misconceptionHints?.find((m) => {
      const mVal = parseNumericAnswerValue(m.triggerValue);
      return mVal !== null && Math.abs(parsed - mVal) <= 0.05;
    });

    return {
      validInput: true,
      isCorrect,
      feedbackTitle: isCorrect
        ? `Correct! ${question.correctValue}${question.unitSuffix ?? ''}`
        : 'Not Quite Yet — Try Again',
      feedbackBody: isCorrect
        ? question.conceptExplanation
        : misconception?.message ??
          'Review the geometric markings or reveal a no-penalty hint and try again.',
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'multi-step') {
    // Expects JSON: { stepsCompleted: boolean[] } or final step state verified by UI
    try {
      const parsed = JSON.parse(trimmed) as { allStepsCorrect?: boolean };
      const isCorrect = Boolean(parsed?.allStepsCorrect);
      return {
        validInput: true,
        isCorrect,
        feedbackTitle: isCorrect ? 'Multi-Step Puzzle Solved!' : 'Complete Every Step',
        feedbackBody: question.conceptExplanation,
        workedSolution: question.workedSolution,
      };
    } catch {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Complete All Steps',
        feedbackBody: 'Verify each reasoning step above before submitting this puzzle.',
        workedSolution: question.workedSolution,
      };
    }
  }

  // Default multiple-choice (supports acceptedValues & tie-equivalent notations)
  const normalized = trimmed.toLowerCase().replace(/\s+/g, '');
  const accepted = (
    question.acceptedValues && question.acceptedValues.length > 0
      ? question.acceptedValues
      : [question.correctValue]
  ).map((v) => v.trim().toLowerCase().replace(/\s+/g, ''));

  const isCorrect = accepted.includes(normalized);
  const misconception = question.misconceptionHints?.find(
    (m) => m.triggerValue.trim().toLowerCase().replace(/\s+/g, '') === normalized
  );

  return {
    validInput: true,
    isCorrect,
    feedbackTitle: isCorrect ? 'Spot On!' : 'Not Quite Yet — Try Again',
    feedbackBody: isCorrect
      ? question.conceptExplanation
      : misconception?.message ??
        'Check the given angles, side markings, or equality rules (no XP is deducted for retrying).',
    workedSolution: question.workedSolution,
  };
}
