import {
  Point2D,
  SimilarityCriterion,
  SimilarityQuestion,
  TriangleVertices,
} from '../types';
import { getTriangleSideAngleMetrics } from './congruenceMath';
import { vecDistance } from './specialLinesMath';
import { getTriangleCentroid } from './triangleMath';

export const SIMILARITY_EPS = 1e-6;

export const SIMILARITY_TOLERANCES = {
  sideRatioRel: 0.035,
  angleDeg: 2.0,
  scaleConstructRel: 0.06,
  numericTol: 0.08,
} as const;

/**
 * Uniformly scales triangle `vertices` around `origin` (default: centroid) by `k > 0`.
 */
export function scaleTriangleByFactor(
  vertices: TriangleVertices,
  k: number,
  origin?: Point2D
): TriangleVertices | null {
  if (!Number.isFinite(k) || k <= SIMILARITY_EPS) return null;
  const m = getTriangleSideAngleMetrics(vertices);
  if (!m.isNonDegenerate) return null;

  const anchor = origin ?? getTriangleCentroid(vertices);
  const scalePt = (p: Point2D): Point2D => ({
    x: anchor.x + (p.x - anchor.x) * k,
    y: anchor.y + (p.y - anchor.y) * k,
  });

  return {
    a: scalePt(vertices.a),
    b: scalePt(vertices.b),
    c: scalePt(vertices.c),
  };
}

/**
 * Stretches triangle non-uniformly by horizontal factor `kx` and vertical factor `ky`.
 * When `kx !== ky`, angles and side ratios are distorted so similarity fails (unless degenerate).
 */
export function stretchTriangleNonUniform(
  vertices: TriangleVertices,
  kx: number,
  ky: number,
  origin?: Point2D
): TriangleVertices | null {
  if (!Number.isFinite(kx) || !Number.isFinite(ky) || kx <= SIMILARITY_EPS || ky <= SIMILARITY_EPS) {
    return null;
  }
  const anchor = origin ?? getTriangleCentroid(vertices);
  const scalePt = (p: Point2D): Point2D => ({
    x: anchor.x + (p.x - anchor.x) * kx,
    y: anchor.y + (p.y - anchor.y) * ky,
  });
  return {
    a: scalePt(vertices.a),
    b: scalePt(vertices.b),
    c: scalePt(vertices.c),
  };
}

export interface SimilarCorrespondenceMatch {
  permutation: [number, number, number];
  scaleFactor: number; // t2 / t1
  inverseScaleFactor: number; // t1 / t2
  maxAngleDiffDeg: number;
  maxRelativeRatioError: number;
}

/**
 * Evaluates all 6 vertex permutations between `t1` and `t2`.
 * A permutation is valid for similarity iff:
 * 1) Both triangles are non-degenerate.
 * 2) All 3 pairs of corresponding angles match within `angleTolDeg`.
 * 3) All 3 corresponding side ratios (t2_side / t1_side) agree within `sideRatioTol`.
 */
export function findSimilarVertexCorrespondences(
  t1: TriangleVertices,
  t2: TriangleVertices,
  sideRatioTol: number = SIMILARITY_TOLERANCES.sideRatioRel,
  angleTolDeg: number = SIMILARITY_TOLERANCES.angleDeg
): SimilarCorrespondenceMatch[] {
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

  const matches: SimilarCorrespondenceMatch[] = [];
  for (const p of perms) {
    const dAngle0 = Math.abs(m1.angles[0] - m2.angles[p[0]]);
    const dAngle1 = Math.abs(m1.angles[1] - m2.angles[p[1]]);
    const dAngle2 = Math.abs(m1.angles[2] - m2.angles[p[2]]);
    const maxAngleDiffDeg = Math.max(dAngle0, dAngle1, dAngle2);
    if (maxAngleDiffDeg > angleTolDeg) continue;

    const r01 = vecDistance(v2[p[0]], v2[p[1]]) / vecDistance(v1[0], v1[1]);
    const r12 = vecDistance(v2[p[1]], v2[p[2]]) / vecDistance(v1[1], v1[2]);
    const r20 = vecDistance(v2[p[2]], v2[p[0]]) / vecDistance(v1[2], v1[0]);

    const rMin = Math.min(r01, r12, r20);
    const rMax = Math.max(r01, r12, r20);
    if (rMin <= SIMILARITY_EPS) continue;

    const relErr = rMax / rMin - 1;
    if (relErr <= sideRatioTol) {
      const k = (r01 + r12 + r20) / 3;
      matches.push({
        permutation: p,
        scaleFactor: k,
        inverseScaleFactor: 1 / k,
        maxAngleDiffDeg,
        maxRelativeRatioError: relErr,
      });
    }
  }

  return matches;
}

export interface TriangleSimilarityOutcome {
  similar: boolean;
  scaleFactor: number | null; // k: t1 -> t2
  inverseScaleFactor: number | null; // 1/k: t2 -> t1
  isCongruent: boolean; // similar AND |k - 1| <= sideRatioTol
  correspondences: SimilarCorrespondenceMatch[];
}

export function areTrianglesSimilar(
  t1: TriangleVertices,
  t2: TriangleVertices,
  sideRatioTol: number = SIMILARITY_TOLERANCES.sideRatioRel,
  angleTolDeg: number = SIMILARITY_TOLERANCES.angleDeg
): TriangleSimilarityOutcome {
  const correspondences = findSimilarVertexCorrespondences(t1, t2, sideRatioTol, angleTolDeg);
  if (correspondences.length === 0) {
    return {
      similar: false,
      scaleFactor: null,
      inverseScaleFactor: null,
      isCongruent: false,
      correspondences: [],
    };
  }
  const best = correspondences[0];
  const isCongruent = Math.abs(best.scaleFactor - 1) <= sideRatioTol;
  return {
    similar: true,
    scaleFactor: best.scaleFactor,
    inverseScaleFactor: best.inverseScaleFactor,
    isCongruent,
    correspondences,
  };
}

// ============================================================
// Direct Numerical / Symbolic Criteria Checks (AA, SAS, SSS)
// ============================================================

export function checkAASimilarity(
  angles1: [number, number] | [number, number, number],
  angles2: [number, number] | [number, number, number],
  tolDeg: number = 0.5
): { similar: boolean; fullAngles1: [number, number, number]; fullAngles2: [number, number, number]; reason: string } {
  const complete = (arr: number[]): [number, number, number] | null => {
    if (arr.some((a) => !Number.isFinite(a) || a <= 0 || a >= 180)) return null;
    if (arr.length === 2) {
      const third = 180 - arr[0] - arr[1];
      if (third <= 0) return null;
      return [arr[0], arr[1], third];
    }
    if (Math.abs(arr[0] + arr[1] + arr[2] - 180) > 1.5) return null;
    return [arr[0], arr[1], arr[2]];
  };

  const full1 = complete(angles1);
  const full2 = complete(angles2);
  if (!full1 || !full2) {
    return {
      similar: false,
      fullAngles1: [0, 0, 0],
      fullAngles2: [0, 0, 0],
      reason: 'Angles do not form valid positive triangle angles summing to 180°.',
    };
  }

  const s1 = [...full1].sort((a, b) => a - b);
  const s2 = [...full2].sort((a, b) => a - b);
  const ok =
    Math.abs(s1[0] - s2[0]) <= tolDeg &&
    Math.abs(s1[1] - s2[1]) <= tolDeg &&
    Math.abs(s1[2] - s2[2]) <= tolDeg;

  return {
    similar: ok,
    fullAngles1: full1,
    fullAngles2: full2,
    reason: ok
      ? `All three interior angles match (${s1.map((v) => v.toFixed(0) + '°').join(', ')}), guaranteeing AA similarity.`
      : `Interior angles [${s1.map((v) => v.toFixed(0) + '°').join(', ')}] do not match [${s2.map((v) => v.toFixed(0) + '°').join(', ')}].`,
  };
}

export function checkSSSimilarity(
  sides1: [number, number, number],
  sides2: [number, number, number],
  ratioTol: number = 0.02
): {
  similar: boolean;
  scaleFactor: number | null;
  inverseScaleFactor: number | null;
  ratios: [number, number, number];
  reason: string;
} {
  const validTri = (s: [number, number, number]) =>
    s.every((x) => Number.isFinite(x) && x > 0) &&
    s[0] + s[1] > s[2] + SIMILARITY_EPS &&
    s[1] + s[2] > s[0] + SIMILARITY_EPS &&
    s[2] + s[0] > s[1] + SIMILARITY_EPS;

  if (!validTri(sides1) || !validTri(sides2)) {
    return {
      similar: false,
      scaleFactor: null,
      inverseScaleFactor: null,
      ratios: [0, 0, 0],
      reason: 'One or both side triplets violate the triangle inequality or have non-positive lengths.',
    };
  }

  const s1 = [...sides1].sort((a, b) => a - b);
  const s2 = [...sides2].sort((a, b) => a - b);
  const ratios: [number, number, number] = [s2[0] / s1[0], s2[1] / s1[1], s2[2] / s1[2]];
  const rMin = Math.min(...ratios);
  const rMax = Math.max(...ratios);
  const relErr = rMax / rMin - 1;
  const ok = relErr <= ratioTol;
  const k = (ratios[0] + ratios[1] + ratios[2]) / 3;

  return {
    similar: ok,
    scaleFactor: ok ? k : null,
    inverseScaleFactor: ok ? 1 / k : null,
    ratios,
    reason: ok
      ? `All three sorted side ratios equal k = ${k.toFixed(2)} (${ratios.map((r) => r.toFixed(2)).join(' = ')}), proving SSS similarity.`
      : `Side ratios [${ratios.map((r) => r.toFixed(2)).join(', ')}] are NOT equal, so the triangles are not similar.`,
  };
}

export function checkSASSimilarity(
  side1a: number,
  includedAngle1Deg: number,
  side1b: number,
  side2a: number,
  includedAngle2Deg: number,
  side2b: number,
  ratioTol: number = 0.02,
  angleTolDeg: number = 0.5
): {
  similar: boolean;
  scaleFactor: number | null;
  reason: string;
} {
  if (
    side1a <= 0 ||
    side1b <= 0 ||
    side2a <= 0 ||
    side2b <= 0 ||
    includedAngle1Deg <= 0 ||
    includedAngle1Deg >= 180 ||
    includedAngle2Deg <= 0 ||
    includedAngle2Deg >= 180
  ) {
    return { similar: false, scaleFactor: null, reason: 'Side lengths must be positive and angles strictly between 0° and 180°.' };
  }

  if (Math.abs(includedAngle1Deg - includedAngle2Deg) > angleTolDeg) {
    return {
      similar: false,
      scaleFactor: null,
      reason: `Included angles (${includedAngle1Deg}° vs ${includedAngle2Deg}°) are unequal.`,
    };
  }

  const [a1, b1] = [side1a, side1b].sort((x, y) => x - y);
  const [a2, b2] = [side2a, side2b].sort((x, y) => x - y);
  const r1 = a2 / a1;
  const r2 = b2 / b1;
  const relErr = Math.max(r1, r2) / Math.min(r1, r2) - 1;
  const ok = relErr <= ratioTol;
  const k = (r1 + r2) / 2;

  return {
    similar: ok,
    scaleFactor: ok ? k : null,
    reason: ok
      ? `Included angles match (${includedAngle1Deg}°) and adjacent side ratios are equal (k = ${k.toFixed(2)}), proving SAS similarity.`
      : `Included angles match, but adjacent side ratios (${r1.toFixed(2)} vs ${r2.toFixed(2)}) are unequal.`,
  };
}

export interface SimilarityEvidenceSummary {
  equalAnglesCount: number; // 0..3
  proportionalSidePairsCount: number; // 0..3
  angleIsIncludedBetweenProportionalSides?: boolean;
  scaleFactorIfKnown?: number;
}

export function evaluateSimilarityCriterionFromEvidence(summary: SimilarityEvidenceSummary): {
  similar: boolean;
  criterion: SimilarityCriterion;
  explanation: string;
} {
  if (summary.scaleFactorIfKnown !== undefined && Math.abs(summary.scaleFactorIfKnown - 1) < 1e-6) {
    if (
      summary.equalAnglesCount >= 2 ||
      summary.proportionalSidePairsCount === 3 ||
      (summary.proportionalSidePairsCount === 2 && summary.equalAnglesCount === 1 && summary.angleIsIncludedBetweenProportionalSides)
    ) {
      return {
        similar: true,
        criterion: 'congruent-k1',
        explanation: 'Scale factor k = 1 means corresponding sides are equal: congruent triangles are a special case of similarity.',
      };
    }
  }
  if (summary.equalAnglesCount >= 2) {
    return {
      similar: true,
      criterion: 'AA',
      explanation: 'Two pairs of congruent angles guarantee the third pair is also congruent (180° sum), proving AA similarity.',
    };
  }
  if (summary.proportionalSidePairsCount === 3) {
    return {
      similar: true,
      criterion: 'SSS',
      explanation: 'All three pairs of corresponding sides share the same scale ratio, proving SSS similarity.',
    };
  }
  if (summary.proportionalSidePairsCount === 2 && summary.equalAnglesCount === 1) {
    if (summary.angleIsIncludedBetweenProportionalSides) {
      return {
        similar: true,
        criterion: 'SAS',
        explanation: 'Two proportional side pairs with an equal INCLUDED angle prove SAS similarity.',
      };
    }
    return {
      similar: false,
      criterion: 'insufficient',
      explanation: 'SSA (non-included angle with two proportional sides) is NOT sufficient for similarity.',
    };
  }
  return {
    similar: false,
    criterion: 'insufficient',
    explanation: 'Insufficient angle or proportion evidence to guarantee similarity.',
  };
}

// ============================================================
// Perimeter, Area, Parallel Split & Indirect Measurement
// ============================================================

export function computeScaledPerimeterAndArea(
  basePerimeter: number,
  baseArea: number,
  k: number
): {
  scaledPerimeter: number;
  scaledArea: number;
  perimeterRatio: number;
  areaRatio: number;
} {
  return {
    scaledPerimeter: basePerimeter * k,
    scaledArea: baseArea * k * k,
    perimeterRatio: k,
    areaRatio: k * k,
  };
}

export interface ParallelSplitResult {
  d: Point2D;
  e: Point2D;
  isParallel: boolean;
  ratioADtoAB: number;
  ratioAEtoAC: number;
  ratioADtoDB: number;
  ratioAEtoEC: number;
  ratioDEtoBC: number;
  adLengthPx: number;
  dbLengthPx: number;
  aeLengthPx: number;
  ecLengthPx: number;
  deLengthPx: number;
  bcLengthPx: number;
  trianglesSimilar: boolean;
}

/**
 * Splits triangle ABC by segment DE where D lies on AB at fraction `t` from A,
 * and E lies on AC at fraction `clamp(t + nonParallelDelta, 0.12, 0.88)` from A.
 * When `nonParallelDelta === 0`, DE || BC, △ADE ~ △ABC (AA), AD/DB = AE/EC, DE/BC = t.
 */
export function computeParallelSplitGeometry(
  vertices: TriangleVertices,
  t: number,
  nonParallelDelta: number = 0
): ParallelSplitResult {
  const clampedT = Math.max(0.15, Math.min(0.85, t));
  const t2 = Math.max(0.12, Math.min(0.88, clampedT + nonParallelDelta));
  const lerp = (p: Point2D, q: Point2D, u: number): Point2D => ({
    x: p.x + (q.x - p.x) * u,
    y: p.y + (q.y - p.y) * u,
  });

  const d = lerp(vertices.a, vertices.b, clampedT);
  const e = lerp(vertices.a, vertices.c, t2);

  const ab = vecDistance(vertices.a, vertices.b);
  const ac = vecDistance(vertices.a, vertices.c);
  const bc = vecDistance(vertices.b, vertices.c);
  const ad = vecDistance(vertices.a, d);
  const db = vecDistance(d, vertices.b);
  const ae = vecDistance(vertices.a, e);
  const ec = vecDistance(e, vertices.c);
  const de = vecDistance(d, e);

  const isParallel = Math.abs(clampedT - t2) <= 1e-4;
  return {
    d,
    e,
    isParallel,
    ratioADtoAB: ab > 0 ? ad / ab : 0,
    ratioAEtoAC: ac > 0 ? ae / ac : 0,
    ratioADtoDB: db > 0 ? ad / db : 0,
    ratioAEtoEC: ec > 0 ? ae / ec : 0,
    ratioDEtoBC: bc > 0 ? de / bc : 0,
    adLengthPx: ad,
    dbLengthPx: db,
    aeLengthPx: ae,
    ecLengthPx: ec,
    deLengthPx: de,
    bcLengthPx: bc,
    trianglesSimilar: isParallel,
  };
}

export function solveIndirectShadowHeight(
  referenceHeight: number,
  referenceShadow: number,
  targetShadow: number
): number | null {
  if (referenceHeight <= 0 || referenceShadow <= 0 || targetShadow <= 0) return null;
  return (referenceHeight * targetShadow) / referenceShadow;
}

// ============================================================
// Fraction / Ratio / Numeric Input Parsing & Question Validator
// ============================================================

export function parseRatioOrNumericInput(raw: string): number | null {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/k\s*=\s*|x\s*=\s*|area\s*ratio\s*=\s*/g, '')
    .replace(/sq\s*units|units\^2|cm²|m²|ft²|cm|mm|ft|m|units|unit|u|°|deg|x$/g, '')
    .trim();

  if (!cleaned) return null;

  // Handle fraction a/b or ratio a:b
  const fracMatch = /^(-?\d+(?:\.\d+)?)\s*[:/]\s*(-?\d+(?:\.\d+)?)$/.exec(cleaned);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (!Number.isFinite(num) || !Number.isFinite(den) || Math.abs(den) <= SIMILARITY_EPS) {
      return null;
    }
    return num / den;
  }

  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  const val = Number(cleaned);
  return Number.isFinite(val) ? val : null;
}

export interface ScaleConstructSubmission {
  vertices?: TriangleVertices;
  kx?: number;
  ky?: number;
}

export function validateSimilarityQuestionAnswer(
  question: SimilarityQuestion,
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
      feedbackBody: 'Make a selection, enter a value, or construct the scaled triangle first.',
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'scale-construct' && question.scaleConstructConfig) {
    let parsed: ScaleConstructSubmission | TriangleVertices;
    try {
      parsed = JSON.parse(trimmed) as ScaleConstructSubmission | TriangleVertices;
    } catch {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Scaled Triangle Missing',
        feedbackBody: 'Adjust the scale factor controls to build the target similar triangle.',
        workedSolution: question.workedSolution,
      };
    }

    const cfg = question.scaleConstructConfig;
    let candidateVertices: TriangleVertices | null = null;
    let kxUsed = 1;
    let kyUsed = 1;

    if ('a' in parsed && 'b' in parsed && 'c' in parsed) {
      candidateVertices = parsed;
    } else if (parsed.vertices) {
      candidateVertices = parsed.vertices;
      kxUsed = parsed.kx ?? 1;
      kyUsed = parsed.ky ?? 1;
    } else if (typeof parsed.kx === 'number') {
      kxUsed = parsed.kx;
      kyUsed = parsed.ky ?? parsed.kx;
      candidateVertices = stretchTriangleNonUniform(cfg.referenceVertices, kxUsed, kyUsed);
    }

    if (!candidateVertices) {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Invalid Triangle Construction',
        feedbackBody: 'Scale factors must stay positive so the triangle does not collapse.',
        workedSolution: question.workedSolution,
      };
    }

    if (Math.abs(kxUsed - kyUsed) > 0.03) {
      return {
        validInput: true,
        isCorrect: false,
        feedbackTitle: 'Non-Uniform Stretch Breaks Similarity!',
        feedbackBody: `Horizontal scale (${kxUsed.toFixed(2)}×) ≠ vertical scale (${kyUsed.toFixed(
          2
        )}×). Stretching in only one direction distorts the angles! Keep horizontal and vertical scales equal.`,
        workedSolution: question.workedSolution,
      };
    }

    const sim = areTrianglesSimilar(
      cfg.referenceVertices,
      candidateVertices,
      SIMILARITY_TOLERANCES.sideRatioRel,
      SIMILARITY_TOLERANCES.angleDeg
    );

    if (!sim.similar || sim.scaleFactor === null) {
      return {
        validInput: true,
        isCorrect: false,
        feedbackTitle: 'Shape Is Not Similar',
        feedbackBody:
          'All angles must remain congruent and all sides must scale by the exact same factor k.',
        workedSolution: question.workedSolution,
      };
    }

    const tolScale = cfg.toleranceScale ?? SIMILARITY_TOLERANCES.scaleConstructRel;
    const scaleOk = Math.abs(sim.scaleFactor - cfg.targetScaleFactor) <= tolScale;
    return {
      validInput: true,
      isCorrect: scaleOk,
      feedbackTitle: scaleOk
        ? `Exact Similar Triangle (k = ${cfg.targetScaleFactor})!`
        : 'Similar Shape — Check Target Scale Factor',
      feedbackBody: scaleOk
        ? `Angles stay equal and every side multiplied uniformly by ${cfg.targetScaleFactor}×. ${question.conceptExplanation}`
        : `Your triangle is similar with k ≈ ${sim.scaleFactor.toFixed(
            2
          )}, but the target scale factor is k = ${cfg.targetScaleFactor}. Zero XP is deducted for adjusting!`,
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'reasoning-steps' && question.reasoningSteps) {
    let stepMap: Record<string, string>;
    try {
      stepMap = JSON.parse(trimmed) as Record<string, string>;
    } catch {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Complete All Steps',
        feedbackBody: 'Select an answer for each step in the reasoning chain.',
        workedSolution: question.workedSolution,
      };
    }

    for (const step of question.reasoningSteps) {
      if (!stepMap[step.id] || !stepMap[step.id].trim()) {
        return {
          validInput: false,
          isCorrect: false,
          feedbackTitle: 'Step Incomplete',
          feedbackBody: `Complete "${step.prompt}" before checking.`,
          workedSolution: question.workedSolution,
        };
      }
    }

    const failed = question.reasoningSteps.filter((step) => {
      const chosen = (stepMap[step.id] ?? '').trim().toLowerCase();
      const accepted = [step.correctValue, ...(step.acceptedValues ?? [])].map((v) =>
        v.trim().toLowerCase()
      );
      return !accepted.includes(chosen);
    });

    const isCorrect = failed.length === 0;
    return {
      validInput: true,
      isCorrect,
      feedbackTitle: isCorrect
        ? 'Similarity Deduction Verified!'
        : `Adjust Step ${question.reasoningSteps.indexOf(failed[0]) + 1}`,
      feedbackBody: isCorrect
        ? question.conceptExplanation
        : `${failed[0].stepExplanation} Zero XP is deducted for retrying.`,
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'numeric') {
    const parsed = parseRatioOrNumericInput(trimmed);
    if (parsed === null) {
      return {
        validInput: false,
        isCorrect: false,
        feedbackTitle: 'Check Number or Ratio Format',
        feedbackBody: 'Enter a decimal or fraction (for example, 1.5, 3/2, or 18).',
        workedSolution: question.workedSolution,
      };
    }

    const targets = [question.correctValue, ...(question.acceptedValues ?? [])]
      .map((v) => parseRatioOrNumericInput(v))
      .filter((v): v is number => v !== null);
    const tol = question.numericTolerance ?? SIMILARITY_TOLERANCES.numericTol;
    const isCorrect = targets.some((t) => Math.abs(parsed - t) <= tol);
    const misconception = question.misconceptionHints?.find((m) => {
      const mv = parseRatioOrNumericInput(m.triggerValue);
      return mv !== null && Math.abs(parsed - mv) <= tol;
    });

    return {
      validInput: true,
      isCorrect,
      feedbackTitle: isCorrect
        ? `Correct! ${question.correctValue}${question.unitSuffix ?? ''}`
        : 'Not Quite Yet — Recheck the Scale Ratio',
      feedbackBody: isCorrect
        ? question.conceptExplanation
        : misconception?.message ??
          'Set up corresponding ratios carefully: target / original = scale factor k (and Area scales by k²!).',
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'multi-select-similarity') {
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
        feedbackTitle: 'Select At Least One Option',
        feedbackBody: 'Choose all valid similarity statements or criteria supported by the figure.',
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
      feedbackTitle: isCorrect ? 'Exact Similarity Match!' : 'Review Your Selected Properties',
      feedbackBody: isCorrect
        ? question.conceptExplanation
        : 'Remember: AA, SAS (included angle!), and SSS guarantee similarity; SSA does not.',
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
    feedbackTitle: isCorrect ? 'Spot On!' : 'Check Proportions & Angles Again',
    feedbackBody: isCorrect
      ? question.conceptExplanation
      : misconception?.message ??
        'Match corresponding angles first, then verify every pair of corresponding sides shares the same ratio k.',
    workedSolution: question.workedSolution,
  };
}
