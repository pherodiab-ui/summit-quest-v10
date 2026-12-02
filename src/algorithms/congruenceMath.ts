import {
  CongruenceCriterion,
  CongruenceQuestion,
  Point2D,
  RigidTransformSpec,
  TriangleVertices,
} from '../types';
import { computeTriangleAreaFromCoordinates, vecDistance } from './specialLinesMath';
import { getTriangleCentroid, reflectTriangle, rotateTriangleAroundCentroid, translateTriangle } from './triangleMath';

export const CONGRUENCE_EPS = 1e-6;

export const CONGRUENCE_TOLERANCES = {
  sidePx: 3.5,
  angleDeg: 2.5,
  superpositionVertexPx: 14,
  replicaSidePx: 8,
  replicaAngleDeg: 5,
  numericTol: 0.1,
} as const;

export interface TriangleSideAngleMetrics {
  sides: [number, number, number]; // [BC (opp A), CA (opp B), AB (opp C)]
  angles: [number, number, number]; // [angleA, angleB, angleC] in degrees
  area: number;
  isNonDegenerate: boolean;
}

function clampUnit(val: number): number {
  return Math.max(-1, Math.min(1, val));
}

export function getTriangleSideAngleMetrics(vertices: TriangleVertices): TriangleSideAngleMetrics {
  const bc = vecDistance(vertices.b, vertices.c); // opp A
  const ca = vecDistance(vertices.c, vertices.a); // opp B
  const ab = vecDistance(vertices.a, vertices.b); // opp C
  const area = computeTriangleAreaFromCoordinates(vertices, 1).areaUnits2;

  if (bc <= CONGRUENCE_EPS || ca <= CONGRUENCE_EPS || ab <= CONGRUENCE_EPS || area <= 1e-4) {
    return { sides: [bc, ca, ab], angles: [0, 0, 0], area, isNonDegenerate: false };
  }

  const angleA =
    (Math.acos(clampUnit((ab * ab + ca * ca - bc * bc) / (2 * ab * ca))) * 180) / Math.PI;
  const angleB =
    (Math.acos(clampUnit((ab * ab + bc * bc - ca * ca) / (2 * ab * bc))) * 180) / Math.PI;
  const angleC = Math.max(0, 180 - angleA - angleB);

  return {
    sides: [bc, ca, ab],
    angles: [angleA, angleB, angleC],
    area,
    isNonDegenerate: true,
  };
}

/**
 * Checks whether two coordinate triangles are rigidly congruent (same shape AND same size),
 * independent of translation, rotation, reflection, or vertex labeling order.
 * Scaling (e.g. 3-4-5 vs 6-8-10) returns FALSE.
 */
export function areTrianglesCongruent(
  t1: TriangleVertices,
  t2: TriangleVertices,
  sideTolPx: number = CONGRUENCE_TOLERANCES.sidePx
): boolean {
  const m1 = getTriangleSideAngleMetrics(t1);
  const m2 = getTriangleSideAngleMetrics(t2);
  if (!m1.isNonDegenerate || !m2.isNonDegenerate) return false;

  const s1 = [...m1.sides].sort((a, b) => a - b);
  const s2 = [...m2.sides].sort((a, b) => a - b);

  return (
    Math.abs(s1[0] - s2[0]) <= sideTolPx &&
    Math.abs(s1[1] - s2[1]) <= sideTolPx &&
    Math.abs(s1[2] - s2[2]) <= sideTolPx
  );
}

/**
 * Returns ALL valid vertex index permutations p of [0,1,2] such that
 * t1.vertices[0..2] corresponds congruently to t2.vertices[p[0..2]].
 * - Equilateral triangle -> 6 valid correspondences
 * - Isosceles (non-equilateral) -> 2 valid correspondences
 * - Scalene congruent -> 1 unique correspondence
 * - Non-congruent -> []
 */
export function findValidVertexCorrespondences(
  t1: TriangleVertices,
  t2: TriangleVertices,
  sideTolPx: number = CONGRUENCE_TOLERANCES.sidePx,
  angleTolDeg: number = CONGRUENCE_TOLERANCES.angleDeg
): [number, number, number][] {
  const m1 = getTriangleSideAngleMetrics(t1);
  const m2 = getTriangleSideAngleMetrics(t2);
  if (!m1.isNonDegenerate || !m2.isNonDegenerate) return [];

  const v1: [Point2D, Point2D, Point2D] = [t1.a, t1.b, t1.c];
  const v2: [Point2D, Point2D, Point2D] = [t2.a, t2.b, t2.c];

  const perms: [number, number, number][] = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ];

  const valid: [number, number, number][] = [];
  for (const p of perms) {
    const side01 = Math.abs(vecDistance(v1[0], v1[1]) - vecDistance(v2[p[0]], v2[p[1]])) <= sideTolPx;
    const side12 = Math.abs(vecDistance(v1[1], v1[2]) - vecDistance(v2[p[1]], v2[p[2]])) <= sideTolPx;
    const side20 = Math.abs(vecDistance(v1[2], v1[0]) - vecDistance(v2[p[2]], v2[p[0]])) <= sideTolPx;

    const ang0 = Math.abs(m1.angles[0] - m2.angles[p[0]]) <= angleTolDeg;
    const ang1 = Math.abs(m1.angles[1] - m2.angles[p[1]]) <= angleTolDeg;
    const ang2 = Math.abs(m1.angles[2] - m2.angles[p[2]]) <= angleTolDeg;

    if (side01 && side12 && side20 && ang0 && ang1 && ang2) {
      valid.push(p);
    }
  }
  return valid;
}

export function formatTargetLabelTriple(
  targetLabels: [string, string, string],
  perm: [number, number, number]
): string {
  return `${targetLabels[perm[0]]}${targetLabels[perm[1]]}${targetLabels[perm[2]]}`;
}

export function normalizeTriangleLabelOrder(raw: string): string {
  const cleaned = raw
    .trim()
    .toUpperCase()
    .replace(/△|TRIANGLE|≅|=|\s+/g, '');
  // If user enters "ABC->FED" or "ABC:FED", take target side
  const arrowSplit = cleaned.split(/->|=>|:/);
  const candidate = arrowSplit.length > 1 ? arrowSplit[arrowSplit.length - 1] : cleaned;
  // Strip any leading source triple if formatted like "ABCFED"
  if (candidate.length === 6) return candidate.slice(3, 6);
  return candidate;
}

/**
 * Applies a rigid transformation (optional reflection across vertical centroid axis,
 * rotation around centroid, then translation) preserving all lengths and angles.
 */
export function applyRigidTransform(
  vertices: TriangleVertices,
  transform: RigidTransformSpec
): TriangleVertices {
  let next: TriangleVertices = {
    a: { ...vertices.a },
    b: { ...vertices.b },
    c: { ...vertices.c },
  };
  if (transform.reflectX) {
    next = reflectTriangle(next, 'vertical');
  }
  if (Math.abs(transform.rotationDeg) > 1e-6) {
    next = rotateTriangleAroundCentroid(next, transform.rotationDeg);
  }
  if (Math.abs(transform.dx) > 1e-6 || Math.abs(transform.dy) > 1e-6) {
    next = translateTriangle(next, transform.dx, transform.dy);
  }
  return next;
}

/**
 * Checks whether applying `transform` to `movableVertices` maps it squarely onto
 * `targetVertices` under any congruent vertex alignment.
 */
export function validateSuperpositionOverlap(
  targetVertices: TriangleVertices,
  movableVertices: TriangleVertices,
  transform: RigidTransformSpec,
  tolPx: number = CONGRUENCE_TOLERANCES.superpositionVertexPx
): {
  aligned: boolean;
  transformedVertices: TriangleVertices;
  maxVertexErrorPx: number;
  feedback: string;
} {
  const transformed = applyRigidTransform(movableVertices, transform);
  const tList: [Point2D, Point2D, Point2D] = [targetVertices.a, targetVertices.b, targetVertices.c];
  const mList: [Point2D, Point2D, Point2D] = [transformed.a, transformed.b, transformed.c];

  const perms: [number, number, number][] = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ];

  let bestMaxErr = Infinity;
  for (const p of perms) {
    const err = Math.max(
      vecDistance(tList[0], mList[p[0]]),
      vecDistance(tList[1], mList[p[1]]),
      vecDistance(tList[2], mList[p[2]])
    );
    if (err < bestMaxErr) bestMaxErr = err;
  }

  const aligned = bestMaxErr <= tolPx;
  const centroidDist = vecDistance(
    getTriangleCentroid(targetVertices),
    getTriangleCentroid(transformed)
  );

  let feedback = '';
  if (aligned) {
    feedback = 'Exact rigid superposition! Every vertex and side aligns cleanly.';
  } else if (centroidDist > tolPx * 1.4) {
    feedback = `Slide (translate) the triangle closer first — centers are ${centroidDist.toFixed(
      0
    )} px apart.`;
  } else {
    feedback =
      'Centers are close! Adjust the rotation angle or toggle Mirror Flip (reflection) until all three corners line up.';
  }

  return {
    aligned,
    transformedVertices: transformed,
    maxVertexErrorPx: bestMaxErr,
    feedback,
  };
}

// ============================================================
// Exact Triangle Reconstructors (SSS, SAS, ASA, AAS, RHS, SSA)
// ============================================================

export function reconstructTriangleSSS(
  ab: number,
  bc: number,
  ca: number,
  origin: Point2D = { x: 60, y: 200 },
  scalePx = 22
): TriangleVertices | null {
  if (ab <= 0 || bc <= 0 || ca <= 0) return null;
  if (ab + bc <= ca + CONGRUENCE_EPS || bc + ca <= ab + CONGRUENCE_EPS || ca + ab <= bc + CONGRUENCE_EPS) {
    return null;
  }
  const cPx = ab * scalePx;
  const aPx = bc * scalePx;
  const bPx = ca * scalePx;
  // Place A at origin, B at (cPx, 0)
  const cosA = clampUnit((cPx * cPx + bPx * bPx - aPx * aPx) / (2 * cPx * bPx));
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  if (sinA <= 1e-4) return null;

  return {
    a: { x: origin.x, y: origin.y },
    b: { x: origin.x + cPx, y: origin.y },
    c: { x: origin.x + bPx * cosA, y: origin.y - bPx * sinA },
  };
}

export function reconstructTriangleSAS(
  sideAB: number,
  angleADeg: number,
  sideAC: number,
  origin: Point2D = { x: 60, y: 200 },
  scalePx = 22
): TriangleVertices | null {
  if (sideAB <= 0 || sideAC <= 0 || angleADeg <= 1 || angleADeg >= 179) return null;
  const rad = (angleADeg * Math.PI) / 180;
  return {
    a: { x: origin.x, y: origin.y },
    b: { x: origin.x + sideAB * scalePx, y: origin.y },
    c: {
      x: origin.x + sideAC * scalePx * Math.cos(rad),
      y: origin.y - sideAC * scalePx * Math.sin(rad),
    },
  };
}

export function reconstructTriangleASA(
  angleADeg: number,
  includedSideAB: number,
  angleBDeg: number,
  origin: Point2D = { x: 60, y: 205 },
  scalePx = 22
): TriangleVertices | null {
  if (includedSideAB <= 0 || angleADeg <= 1 || angleBDeg <= 1 || angleADeg + angleBDeg >= 179) {
    return null;
  }
  const angleCDeg = 180 - angleADeg - angleBDeg;
  const radA = (angleADeg * Math.PI) / 180;
  const radC = (angleCDeg * Math.PI) / 180;
  const radB = (angleBDeg * Math.PI) / 180;
  // Law of sines: AC / sin(B) = AB / sin(C)
  const sideAC = (includedSideAB * Math.sin(radB)) / Math.sin(radC);
  return {
    a: { x: origin.x, y: origin.y },
    b: { x: origin.x + includedSideAB * scalePx, y: origin.y },
    c: {
      x: origin.x + sideAC * scalePx * Math.cos(radA),
      y: origin.y - sideAC * scalePx * Math.sin(radA),
    },
  };
}

export function reconstructTriangleAAS(
  angleADeg: number,
  angleBDeg: number,
  sideOppositeA: number, // BC
  origin: Point2D = { x: 60, y: 205 },
  scalePx = 22
): TriangleVertices | null {
  if (sideOppositeA <= 0 || angleADeg <= 1 || angleBDeg <= 1 || angleADeg + angleBDeg >= 179) {
    return null;
  }
  const angleCDeg = 180 - angleADeg - angleBDeg;
  const includedSideAB =
    (sideOppositeA * Math.sin((angleCDeg * Math.PI) / 180)) /
    Math.sin((angleADeg * Math.PI) / 180);
  return reconstructTriangleASA(angleADeg, includedSideAB, angleBDeg, origin, scalePx);
}

export function reconstructTriangleRHS(
  hypotenuseBC: number,
  legAB: number,
  origin: Point2D = { x: 75, y: 200 },
  scalePx = 20
): TriangleVertices | null {
  if (legAB <= 0 || hypotenuseBC <= legAB + CONGRUENCE_EPS) return null;
  const legAC = Math.sqrt(hypotenuseBC * hypotenuseBC - legAB * legAB);
  return {
    a: { x: origin.x, y: origin.y },
    b: { x: origin.x + legAB * scalePx, y: origin.y },
    c: { x: origin.x, y: origin.y - legAC * scalePx },
  };
}

export interface SSAReconstructionOutcome {
  status: 'none' | 'unique' | 'ambiguous-two';
  solutions: TriangleVertices[];
  thirdSideUnits: number[];
  reason: string;
}

/**
 * Solves given Angle A, opposite side a = BC, and adjacent side b = AC.
 * Demonstrates the SSA Ambiguous Case analytically: e.g. A=30°, a=7, b=10 yields 2 distinct
 * non-congruent triangles!
 */
export function reconstructTriangleSSA(
  angleADeg: number,
  sideOppA: number,
  sideAdjB: number,
  origin: Point2D = { x: 55, y: 205 },
  scalePx = 18
): SSAReconstructionOutcome {
  if (angleADeg <= 1 || angleADeg >= 179 || sideOppA <= 0 || sideAdjB <= 0) {
    return { status: 'none', solutions: [], thirdSideUnits: [], reason: 'Parameters must be positive.' };
  }

  const radA = (angleADeg * Math.PI) / 180;
  const sinA = Math.sin(radA);
  const cosA = Math.cos(radA);
  const disc = sideOppA * sideOppA - Math.pow(sideAdjB * sinA, 2);

  if (disc < -1e-6) {
    return {
      status: 'none',
      solutions: [],
      thirdSideUnits: [],
      reason: `Opposite side (${sideOppA}) is shorter than the altitude (${(sideAdjB * sinA).toFixed(
        2
      )}), so no triangle can close.`,
    };
  }

  const sqrtDisc = Math.sqrt(Math.max(0, disc));
  const rawC = [sideAdjB * cosA + sqrtDisc, sideAdjB * cosA - sqrtDisc];
  const validC = rawC.filter((c) => c > 1e-4);

  // Deduplicate if tangent (disc ~ 0)
  const uniqueC: number[] = [];
  for (const c of validC) {
    if (!uniqueC.some((u) => Math.abs(u - c) < 1e-3)) {
      uniqueC.push(c);
    }
  }

  if (uniqueC.length === 0) {
    return {
      status: 'none',
      solutions: [],
      thirdSideUnits: [],
      reason: 'No positive third side exists for this angle and side combination.',
    };
  }

  const solutions: TriangleVertices[] = uniqueC.map((sideC) => ({
    a: { x: origin.x, y: origin.y },
    b: { x: origin.x + sideC * scalePx, y: origin.y },
    c: {
      x: origin.x + sideAdjB * scalePx * cosA,
      y: origin.y - sideAdjB * scalePx * sinA,
    },
  }));

  if (solutions.length === 2) {
    return {
      status: 'ambiguous-two',
      solutions,
      thirdSideUnits: uniqueC,
      reason: `Two distinct noncongruent triangles share ∠A=${angleADeg}°, AC=${sideAdjB}, BC=${sideOppA} (third side AB ≈ ${uniqueC[0].toFixed(
        2
      )} or ${uniqueC[1].toFixed(2)}).`,
    };
  }

  return {
    status: 'unique',
    solutions,
    thirdSideUnits: uniqueC,
    reason: 'Only one positive third side satisfies the Law of Cosines for these values.',
  };
}

// ============================================================
// Congruence Criteria Classification Helper
// ============================================================

export interface GivenMarkSummary {
  sidesMatched: number; // 0..3
  anglesMatched: number; // 0..3
  angleIsIncludedBetweenTwoSides?: boolean;
  sideIsIncludedBetweenTwoAngles?: boolean;
  isRightTriangleWithHypotenuseAndLeg?: boolean;
}

export function evaluateCongruenceCriterionFromEvidence(
  summary: GivenMarkSummary
): {
  congruent: boolean;
  criterion: CongruenceCriterion;
  explanation: string;
} {
  if (summary.isRightTriangleWithHypotenuseAndLeg) {
    return {
      congruent: true,
      criterion: 'RHS',
      explanation: 'Right angle + Hypotenuse + one corresponding Leg guarantees congruence by RHS (HL).',
    };
  }
  if (summary.sidesMatched === 3) {
    return {
      congruent: true,
      criterion: 'SSS',
      explanation: 'All three pairs of corresponding sides are equal (SSS).',
    };
  }
  if (summary.sidesMatched === 2 && summary.anglesMatched === 1) {
    if (summary.angleIsIncludedBetweenTwoSides) {
      return {
        congruent: true,
        criterion: 'SAS',
        explanation: 'Two pairs of sides and the INCLUDED angle between them match (SAS).',
      };
    }
    return {
      congruent: false,
      criterion: 'insufficient',
      explanation:
        'SSA (non-included angle) does NOT guarantee congruence in general because two different triangles can fit.',
    };
  }
  if (summary.anglesMatched === 2 && summary.sidesMatched === 1) {
    if (summary.sideIsIncludedBetweenTwoAngles) {
      return {
        congruent: true,
        criterion: 'ASA',
        explanation: 'Two pairs of angles and the INCLUDED side between them match (ASA).',
      };
    }
    return {
      congruent: true,
      criterion: 'AAS',
      explanation: 'Two pairs of angles and a NON-INCLUDED corresponding side match (AAS).',
    };
  }
  if (summary.anglesMatched === 3 && summary.sidesMatched === 0) {
    return {
      congruent: false,
      criterion: 'insufficient',
      explanation: 'AAA locks the shape (similarity), NOT the size — triangles can be scaled versions.',
    };
  }
  return {
    congruent: false,
    criterion: 'insufficient',
    explanation: 'Insufficient matching measurements to guarantee congruence.',
  };
}

// ============================================================
// Question Answer Validation
// ============================================================

function parseNumericValue(raw: string): number | null {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/°|deg|degrees|cm|mm|m|units|unit|u|x\s*=\s*/g, '')
    .trim();
  if (!cleaned || !/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function validateCongruenceQuestionAnswer(
  question: CongruenceQuestion,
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
      feedbackTitle: 'Enter or Select an Answer',
      feedbackBody: 'Complete your selection, construction, or alignment before checking.',
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'superposition-align' && question.superpositionConfig) {
    let parsed: RigidTransformSpec;
    try {
      parsed = JSON.parse(trimmed) as RigidTransformSpec;
    } catch {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Transform State Missing',
        feedbackBody: 'Use the translate, rotate, and flip controls to align the triangle first.',
        workedSolution: question.workedSolution,
      };
    }

    const res = validateSuperpositionOverlap(
      question.superpositionConfig.targetVertices,
      question.superpositionConfig.initialMovableVertices,
      parsed
    );
    return {
      validInput: true,
      isCorrect: res.aligned,
      feedbackTitle: res.aligned ? 'Exact Superposition!' : 'Keep Aligning the Triangle',
      feedbackBody: res.aligned
        ? `${res.feedback} ${question.conceptExplanation}`
        : `${res.feedback} Zero XP is deducted for retrying.`,
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'triangle-replica' && question.replicaConfig) {
    let verts: TriangleVertices;
    try {
      verts = JSON.parse(trimmed) as TriangleVertices;
    } catch {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Triangle Replica Missing',
        feedbackBody: 'Adjust the movable triangle vertices to match the reference size and shape.',
        workedSolution: question.workedSolution,
      };
    }

    const metrics = getTriangleSideAngleMetrics(verts);
    if (!metrics.isNonDegenerate) {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Triangle Is Flat / Degenerate',
        feedbackBody: 'Spread the vertices apart so they form a valid non-degenerate triangle.',
        workedSolution: question.workedSolution,
      };
    }

    const tol = question.replicaConfig.tolerancePx ?? CONGRUENCE_TOLERANCES.replicaSidePx;
    const ok = areTrianglesCongruent(question.replicaConfig.referenceVertices, verts, tol);
    const refM = getTriangleSideAngleMetrics(question.replicaConfig.referenceVertices);
    const refSides = [...refM.sides].map((s) => (s / 25).toFixed(1)).sort().join(', ');
    const curSides = [...metrics.sides].map((s) => (s / 25).toFixed(1)).sort().join(', ');

    return {
      validInput: true,
      isCorrect: ok,
      feedbackTitle: ok ? 'Congruent Replica Built!' : 'Side Lengths Do Not Match Yet',
      feedbackBody: ok
        ? `All three corresponding side lengths match (${curSides} u). ${question.conceptExplanation}`
        : `Target sorted sides: [${refSides} u]. Your triangle sides: [${curSides} u]. Adjust vertices until all three sides match!`,
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'correspondence-match') {
    const normalizedInput = normalizeTriangleLabelOrder(trimmed);
    if (normalizedInput.length !== 3) {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Choose a 3-Letter Vertex Order',
        feedbackBody: 'Select or enter the 3 matching target vertices in exact correspondence order.',
        workedSolution: question.workedSolution,
      };
    }

    let validOrders: string[] = [];
    if (question.correspondenceConfig) {
      const perms = findValidVertexCorrespondences(
        question.correspondenceConfig.sourceVertices,
        question.correspondenceConfig.targetVertices
      );
      validOrders = perms.map((p) =>
        formatTargetLabelTriple(question.correspondenceConfig!.targetLabels, p).toUpperCase()
      );
    }
    for (const acc of [question.correctValue, ...(question.acceptedValues ?? [])]) {
      const n = normalizeTriangleLabelOrder(acc);
      if (n.length === 3 && !validOrders.includes(n)) validOrders.push(n);
    }

    const isCorrect = validOrders.includes(normalizedInput);
    const misconception = question.misconceptionHints?.find(
      (m) => normalizeTriangleLabelOrder(m.triggerValue) === normalizedInput
    );

    return {
      validInput: true,
      isCorrect,
      feedbackTitle: isCorrect ? 'Exact Correspondence!' : 'Check Vertex Order Carefully',
      feedbackBody: isCorrect
        ? question.conceptExplanation
        : misconception?.message ??
          'Match each angle and opposite side strictly in order: 1st letter ↔ 1st letter, 2nd ↔ 2nd, 3rd ↔ 3rd.',
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'reasoning-steps' && question.reasoningSteps) {
    let stepAnswers: Record<string, string>;
    try {
      stepAnswers = JSON.parse(trimmed) as Record<string, string>;
    } catch {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Complete Every Reasoning Step',
        feedbackBody: 'Choose an option for every step in the reasoning chain.',
        workedSolution: question.workedSolution,
      };
    }

    for (const step of question.reasoningSteps) {
      if (!stepAnswers[step.id] || !stepAnswers[step.id].trim()) {
        return {
          validInput: false,
          isCorrect: false,
          feedbackTitle: 'Step Incomplete',
          feedbackBody: `Complete step "${step.prompt}" before checking your reasoning chain.`,
          workedSolution: question.workedSolution,
        };
      }
    }

    const failedSteps = question.reasoningSteps.filter((step) => {
      const chosen = (stepAnswers[step.id] ?? '').trim().toLowerCase();
      const accepted = [step.correctValue, ...(step.acceptedValues ?? [])].map((v) =>
        v.trim().toLowerCase()
      );
      return !accepted.includes(chosen);
    });

    const isCorrect = failedSteps.length === 0;
    return {
      validInput: true,
      isCorrect,
      feedbackTitle: isCorrect
        ? 'Reasoning Chain Verified!'
        : 'Adjust Step ' + (question.reasoningSteps.indexOf(failedSteps[0]) + 1),
      feedbackBody: isCorrect
        ? question.conceptExplanation
        : `${failedSteps[0].stepExplanation} Zero XP is deducted for retrying.`,
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'numeric') {
    const parsed = parseNumericValue(trimmed);
    if (parsed === null) {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Check Number Format',
        feedbackBody: 'Enter a valid number (for example, 8 or 12.5).',
        workedSolution: question.workedSolution,
      };
    }

    const targets = [question.correctValue, ...(question.acceptedValues ?? [])]
      .map((v) => parseNumericValue(v))
      .filter((v): v is number => v !== null);
    const tol = question.numericTolerance ?? CONGRUENCE_TOLERANCES.numericTol;
    const isCorrect = targets.some((t) => Math.abs(parsed - t) <= tol);
    const misconception = question.misconceptionHints?.find((m) => {
      const mv = parseNumericValue(m.triggerValue);
      return mv !== null && Math.abs(parsed - mv) <= tol;
    });

    return {
      validInput: true,
      isCorrect,
      feedbackTitle: isCorrect
        ? `Correct! ${question.correctValue}${question.unitSuffix ?? ''}`
        : 'Not Quite Yet — Check Corresponding Parts',
      feedbackBody: isCorrect
        ? question.conceptExplanation
        : misconception?.message ??
          'Line up corresponding vertices first, then equate matching sides or angles.',
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'multi-select-criteria') {
    let chosen: string[] = [];
    try {
      const arr = trimmed.startsWith('[') ? (JSON.parse(trimmed) as string[]) : trimmed.split(/[,|]/);
      chosen = arr.map((v) => String(v).trim().toUpperCase()).filter(Boolean);
    } catch {
      chosen = [];
    }
    if (chosen.length === 0) {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Select At Least One Criterion',
        feedbackBody: 'Pick every valid theorem or statement supported by the markings.',
        workedSolution: question.workedSolution,
      };
    }

    const normalizeSet = (raw: string) =>
      raw
        .split(/[,|]/)
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean)
        .sort()
        .join('|');
    const chosenKey = [...chosen].sort().join('|');
    const acceptedKeys = [question.correctValue, ...(question.acceptedValues ?? [])].map(normalizeSet);
    const isCorrect = acceptedKeys.includes(chosenKey);

    return {
      validInput: true,
      isCorrect,
      feedbackTitle: isCorrect ? 'Exact Criteria Match!' : 'Review Which Markings Apply',
      feedbackBody: isCorrect
        ? question.conceptExplanation
        : 'Check carefully whether angles/sides are included or non-included, and reject AAA/SSA.',
      workedSolution: question.workedSolution,
    };
  }

  // multiple-choice default
  const norm = trimmed.toLowerCase();
  const accepted = [question.correctValue, ...(question.acceptedValues ?? [])].map((v) =>
    v.trim().toLowerCase()
  );
  const isCorrect = accepted.includes(norm);
  const misconception = question.misconceptionHints?.find(
    (m) => m.triggerValue.trim().toLowerCase() === norm
  );

  return {
    validInput: true,
    isCorrect,
    feedbackTitle: isCorrect ? 'Spot On!' : 'Not Quite Yet — Check the Markings',
    feedbackBody: isCorrect
      ? question.conceptExplanation
      : misconception?.message ??
        'Rely strictly on marked tick marks, angle arcs, shared sides, or vertical/parallel facts.',
    workedSolution: question.workedSolution,
  };
}
