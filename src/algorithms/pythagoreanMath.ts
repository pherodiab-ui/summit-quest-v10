import { Point2D, PythagoreanQuestion } from '../types';

export interface SimplifiedRadical {
  valid: boolean;
  radicandInput: number;
  coeff: number;
  radicand: number;
  isPerfectSquare: boolean;
  formattedExact: string;
  approx: number;
}

export interface HypotenuseResult {
  valid: boolean;
  reason?: string;
  legA: number;
  legB: number;
  sumOfSquares: number;
  hypotenuse: number;
  radical: SimplifiedRadical | null;
}

export interface MissingLegResult {
  valid: boolean;
  reason?: string;
  hypotenuse: number;
  knownLeg: number;
  differenceOfSquares: number;
  missingLeg: number;
  radical: SimplifiedRadical | null;
}

export type ConverseClassification = 'right' | 'acute' | 'obtuse' | 'degenerate' | 'impossible';

export interface ConverseEvaluation {
  validTriangle: boolean;
  isRight: boolean;
  classification: ConverseClassification;
  sortedSides: [number, number, number];
  aSquared: number;
  bSquared: number;
  a2PlusB2: number;
  cSquared: number;
  comparisonSymbol: '=' | '>' | '<' | 'invalid';
  explanation: string;
}

export interface CoordinateDistanceResult {
  valid: boolean;
  reason?: string;
  dx: number;
  dy: number;
  dxSquared: number;
  dySquared: number;
  sumOfSquares: number;
  distance: number;
  radical: SimplifiedRadical | null;
}

export interface ParsedMathInput {
  valid: boolean;
  value: number;
  isExactRadical: boolean;
  reason?: string;
}

const RELATIVE_EPS = 1e-6;

function isPositiveFinite(n: number): boolean {
  return typeof n === 'number' && Number.isFinite(n) && n > 0;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

/**
 * Simplifies √n for a non-negative integer radicand.
 */
export function simplifySquareRoot(radicandInput: number): SimplifiedRadical {
  if (!Number.isFinite(radicandInput) || radicandInput < 0 || !Number.isInteger(radicandInput)) {
    return {
      valid: false,
      radicandInput,
      coeff: 0,
      radicand: 0,
      isPerfectSquare: false,
      formattedExact: 'Invalid',
      approx: Number.NaN,
    };
  }

  if (radicandInput === 0) {
    return {
      valid: true,
      radicandInput: 0,
      coeff: 0,
      radicand: 1,
      isPerfectSquare: true,
      formattedExact: '0',
      approx: 0,
    };
  }

  let coeff = 1;
  let remaining = radicandInput;
  for (let factor = 2; factor * factor <= remaining; factor += 1) {
    while (remaining % (factor * factor) === 0) {
      coeff *= factor;
      remaining /= factor * factor;
    }
  }

  const isPerfectSquare = remaining === 1;
  const formattedExact = isPerfectSquare
    ? String(coeff)
    : coeff === 1
    ? `√${remaining}`
    : `${coeff}√${remaining}`;

  return {
    valid: true,
    radicandInput,
    coeff,
    radicand: remaining,
    isPerfectSquare,
    formattedExact,
    approx: Math.sqrt(radicandInput),
  };
}

export function formatCleanNumber(n: number, decimals = 2): string {
  if (!Number.isFinite(n)) return '—';
  const rounded = Math.round(n * Math.pow(10, decimals)) / Math.pow(10, decimals);
  if (Math.abs(rounded - Math.round(rounded)) < 1e-9) {
    return String(Math.round(rounded));
  }
  return Number(rounded.toFixed(decimals)).toString();
}

export function calculateHypotenuse(legA: number, legB: number): HypotenuseResult {
  if (!isPositiveFinite(legA) || !isPositiveFinite(legB)) {
    return {
      valid: false,
      reason: 'Both legs must be finite numbers greater than 0.',
      legA,
      legB,
      sumOfSquares: 0,
      hypotenuse: Number.NaN,
      radical: null,
    };
  }

  const sumOfSquares = legA * legA + legB * legB;
  const hypotenuse = Math.sqrt(sumOfSquares);
  const radical = Number.isInteger(sumOfSquares) ? simplifySquareRoot(sumOfSquares) : null;

  return {
    valid: true,
    legA,
    legB,
    sumOfSquares,
    hypotenuse,
    radical,
  };
}

export function calculateMissingLeg(hypotenuse: number, knownLeg: number): MissingLegResult {
  if (!isPositiveFinite(hypotenuse) || !isPositiveFinite(knownLeg)) {
    return {
      valid: false,
      reason: 'Both the hypotenuse and known leg must be finite numbers greater than 0.',
      hypotenuse,
      knownLeg,
      differenceOfSquares: 0,
      missingLeg: Number.NaN,
      radical: null,
    };
  }

  if (hypotenuse <= knownLeg * (1 + 1e-9)) {
    return {
      valid: false,
      reason:
        'Impossible right triangle: the hypotenuse must be strictly longer than either leg (c > a).',
      hypotenuse,
      knownLeg,
      differenceOfSquares: 0,
      missingLeg: Number.NaN,
      radical: null,
    };
  }

  const differenceOfSquares = hypotenuse * hypotenuse - knownLeg * knownLeg;
  const missingLeg = Math.sqrt(differenceOfSquares);
  const radical = Number.isInteger(differenceOfSquares)
    ? simplifySquareRoot(differenceOfSquares)
    : null;

  return {
    valid: true,
    hypotenuse,
    knownLeg,
    differenceOfSquares,
    missingLeg,
    radical,
  };
}

/**
 * Validates triangle inequality first, then classifies by squared sides (a² + b² vs c²).
 * Never classifies impossible or degenerate triangles as right, acute, or obtuse.
 */
export function classifyTriangleBySquaredSides(
  sideA: number,
  sideB: number,
  sideC: number
): ConverseEvaluation {
  if (!isPositiveFinite(sideA) || !isPositiveFinite(sideB) || !isPositiveFinite(sideC)) {
    return {
      validTriangle: false,
      isRight: false,
      classification: 'impossible',
      sortedSides: [sideA, sideB, sideC],
      aSquared: 0,
      bSquared: 0,
      a2PlusB2: 0,
      cSquared: 0,
      comparisonSymbol: 'invalid',
      explanation: 'All three side lengths must be finite numbers greater than 0.',
    };
  }

  const sorted = [sideA, sideB, sideC].sort((x, y) => x - y) as [number, number, number];
  const [a, b, c] = sorted;
  const sumTwo = a + b;
  const scaleTol = Math.max(1e-9, c * RELATIVE_EPS);

  if (Math.abs(sumTwo - c) <= scaleTol) {
    return {
      validTriangle: false,
      isRight: false,
      classification: 'degenerate',
      sortedSides: sorted,
      aSquared: a * a,
      bSquared: b * b,
      a2PlusB2: a * a + b * b,
      cSquared: c * c,
      comparisonSymbol: 'invalid',
      explanation: `Degenerate flat segment: ${formatCleanNumber(a)} + ${formatCleanNumber(b)} = ${formatCleanNumber(c)}. The two shorter sides must strictly exceed the longest side.`,
    };
  }

  if (sumTwo < c - scaleTol) {
    return {
      validTriangle: false,
      isRight: false,
      classification: 'impossible',
      sortedSides: sorted,
      aSquared: a * a,
      bSquared: b * b,
      a2PlusB2: a * a + b * b,
      cSquared: c * c,
      comparisonSymbol: 'invalid',
      explanation: `Impossible triangle: ${formatCleanNumber(a)} + ${formatCleanNumber(b)} < ${formatCleanNumber(c)}, violating the Triangle Inequality Theorem.`,
    };
  }

  const aSquared = a * a;
  const bSquared = b * b;
  const a2PlusB2 = aSquared + bSquared;
  const cSquared = c * c;
  const sqTol = Math.max(1e-9, cSquared * RELATIVE_EPS);

  if (Math.abs(a2PlusB2 - cSquared) <= sqTol) {
    return {
      validTriangle: true,
      isRight: true,
      classification: 'right',
      sortedSides: sorted,
      aSquared,
      bSquared,
      a2PlusB2,
      cSquared,
      comparisonSymbol: '=',
      explanation: `${formatCleanNumber(a)}² + ${formatCleanNumber(b)}² = ${formatCleanNumber(a2PlusB2)} = ${formatCleanNumber(c)}², so the triangle is RIGHT.`,
    };
  }

  if (a2PlusB2 > cSquared) {
    return {
      validTriangle: true,
      isRight: false,
      classification: 'acute',
      sortedSides: sorted,
      aSquared,
      bSquared,
      a2PlusB2,
      cSquared,
      comparisonSymbol: '>',
      explanation: `${formatCleanNumber(a)}² + ${formatCleanNumber(b)}² = ${formatCleanNumber(a2PlusB2)} > ${formatCleanNumber(cSquared)} = ${formatCleanNumber(c)}², so all angles are acute (ACUTE triangle).`,
    };
  }

  return {
    validTriangle: true,
    isRight: false,
    classification: 'obtuse',
    sortedSides: sorted,
    aSquared,
    bSquared,
    a2PlusB2,
    cSquared,
    comparisonSymbol: '<',
    explanation: `${formatCleanNumber(a)}² + ${formatCleanNumber(b)}² = ${formatCleanNumber(a2PlusB2)} < ${formatCleanNumber(cSquared)} = ${formatCleanNumber(c)}², so the longest side opens an obtuse angle (OBTUSE triangle).`,
  };
}

export function validateRightTriangle(a: number, b: number, c: number): ConverseEvaluation {
  return classifyTriangleBySquaredSides(a, b, c);
}

export function isPythagoreanTriple(
  a: number,
  b: number,
  c: number
): { isTriple: boolean; isPrimitive: boolean; sorted: [number, number, number] } {
  if (
    !Number.isInteger(a) ||
    !Number.isInteger(b) ||
    !Number.isInteger(c) ||
    a <= 0 ||
    b <= 0 ||
    c <= 0
  ) {
    return { isTriple: false, isPrimitive: false, sorted: [a, b, c] };
  }
  const sorted = [a, b, c].sort((x, y) => x - y) as [number, number, number];
  const isTriple = sorted[0] * sorted[0] + sorted[1] * sorted[1] === sorted[2] * sorted[2];
  const g = gcd(gcd(sorted[0], sorted[1]), sorted[2]);
  return { isTriple, isPrimitive: isTriple && g === 1, sorted };
}

export function computeCoordinateDistance(p1: Point2D, p2: Point2D): CoordinateDistanceResult {
  if (
    !Number.isFinite(p1?.x) ||
    !Number.isFinite(p1?.y) ||
    !Number.isFinite(p2?.x) ||
    !Number.isFinite(p2?.y)
  ) {
    return {
      valid: false,
      reason: 'Coordinates must be finite numbers.',
      dx: 0,
      dy: 0,
      dxSquared: 0,
      dySquared: 0,
      sumOfSquares: 0,
      distance: Number.NaN,
      radical: null,
    };
  }

  const dx = Math.abs(p2.x - p1.x);
  const dy = Math.abs(p2.y - p1.y);
  const dxSquared = dx * dx;
  const dySquared = dy * dy;
  const sumOfSquares = dxSquared + dySquared;
  const distance = Math.sqrt(sumOfSquares);
  const radical = Number.isInteger(sumOfSquares) ? simplifySquareRoot(sumOfSquares) : null;

  return {
    valid: true,
    dx,
    dy,
    dxSquared,
    dySquared,
    sumOfSquares,
    distance,
    radical,
  };
}

export function computeRectangleDiagonal(width: number, height: number): HypotenuseResult {
  return calculateHypotenuse(width, height);
}

export function computeSquareDiagonal(side: number): HypotenuseResult {
  return calculateHypotenuse(side, side);
}

/**
 * Parses numbers, fractions (3/2), and radical expressions such as:
 * "6√2", "6 sqrt(2)", "6*sqrt(2)", "√72", "sqrt(72)", "8.49", "5 cm".
 * Safely rejects division by zero, negative radicands, NaN, Infinity, or malformed text.
 */
export function parseRadicalOrNumericInput(raw: string): ParsedMathInput {
  if (typeof raw !== 'string') {
    return { valid: false, value: Number.NaN, isExactRadical: false, reason: 'Empty input.' };
  }

  // Strip trailing unit tokens (cm, m, ft, in, km, mi, units, u) while preserving math expressions
  const cleaned = raw
    .trim()
    .replace(/\s+(?:cm|mm|m|km|ft|in|mi|units?|u)\.?$/i, '')
    .replace(/√\s*\(/g, 'sqrt(')
    .replace(/√\s*(\d+(?:\.\d+)?)/g, 'sqrt($1)')
    .replace(/sqrt\s+(\d+(?:\.\d+)?)/gi, 'sqrt($1)')
    .replace(/\s+/g, '');

  if (!cleaned) {
    return {
      valid: false,
      value: Number.NaN,
      isExactRadical: false,
      reason: 'Please enter a numerical or radical answer (for example: 10, 8.49, or 6√2).',
    };
  }

  // 1. Check for exact radical patterns like "6sqrt(2)", "6*sqrt(2)", "sqrt(72)", "sqrt(72)/2"
  const radicalWithDivMatch = cleaned.match(
    /^([+-]?\d+(?:\.\d+)?)\*?sqrt\((\d+(?:\.\d+)?)\)(?:\/(\d+(?:\.\d+)?))?$/i
  );
  if (radicalWithDivMatch) {
    const coeff = Number(radicalWithDivMatch[1]);
    const rad = Number(radicalWithDivMatch[2]);
    const denom = radicalWithDivMatch[3] ? Number(radicalWithDivMatch[3]) : 1;
    if (!Number.isFinite(coeff) || !Number.isFinite(rad) || !Number.isFinite(denom) || denom === 0) {
      return { valid: false, value: Number.NaN, isExactRadical: false, reason: 'Invalid denominator or number.' };
    }
    if (rad < 0) {
      return { valid: false, value: Number.NaN, isExactRadical: false, reason: 'Square root cannot take a negative radicand.' };
    }
    return {
      valid: true,
      value: (coeff * Math.sqrt(rad)) / denom,
      isExactRadical: true,
    };
  }

  const pureRadicalMatch = cleaned.match(/^sqrt\((\d+(?:\.\d+)?)\)(?:\/(\d+(?:\.\d+)?))?$/i);
  if (pureRadicalMatch) {
    const rad = Number(pureRadicalMatch[1]);
    const denom = pureRadicalMatch[2] ? Number(pureRadicalMatch[2]) : 1;
    if (!Number.isFinite(rad) || !Number.isFinite(denom) || denom === 0) {
      return { valid: false, value: Number.NaN, isExactRadical: false, reason: 'Invalid denominator or number.' };
    }
    return {
      valid: true,
      value: Math.sqrt(rad) / denom,
      isExactRadical: true,
    };
  }

  if (/sqrt\(-/i.test(cleaned)) {
    return {
      valid: false,
      value: Number.NaN,
      isExactRadical: false,
      reason: 'Real triangle lengths cannot take the square root of a negative number.',
    };
  }

  // 2. Fraction a/b
  if (/^[+-]?\d+(?:\.\d+)?\/[+-]?\d+(?:\.\d+)?$/.test(cleaned)) {
    const [numStr, denStr] = cleaned.split('/');
    const num = Number(numStr);
    const den = Number(denStr);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) {
      return {
        valid: false,
        value: Number.NaN,
        isExactRadical: false,
        reason: 'Denominator cannot be zero.',
      };
    }
    return { valid: true, value: num / den, isExactRadical: false };
  }

  // 3. Plain finite number
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(cleaned)) {
    return {
      valid: false,
      value: Number.NaN,
      isExactRadical: false,
      reason: 'Enter a valid number or radical expression such as 15 or 6√2 (6sqrt(2)).',
    };
  }

  const numeric = Number(cleaned);
  if (!Number.isFinite(numeric)) {
    return { valid: false, value: Number.NaN, isExactRadical: false, reason: 'Number must be finite.' };
  }

  return { valid: true, value: numeric, isExactRadical: false };
}

/**
 * Validates any Stage 09 PythagoreanQuestion deterministically.
 */
export function validatePythagoreanQuestionAnswer(
  question: PythagoreanQuestion,
  rawAnswer: string
): { validInput: boolean; correct: boolean; feedbackTitle: string; feedbackBody: string } {
  const trimmed = rawAnswer.trim();
  if (!trimmed) {
    return {
      validInput: false,
      correct: false,
      feedbackTitle: 'Answer Needed',
      feedbackBody: 'Select or enter an answer before checking.',
    };
  }

  if (question.inputMode === 'multi-select-triples') {
    const normalizeList = (s: string) =>
      s
        .split('|')
        .map((x) => x.trim())
        .filter(Boolean)
        .sort()
        .join('|');
    const selected = normalizeList(trimmed);
    const expected = normalizeList(question.correctValue);
    if (!selected) {
      return {
        validInput: false,
        correct: false,
        feedbackTitle: 'Select Triples',
        feedbackBody: 'Select all matching Pythagorean triples first.',
      };
    }
    const correct = selected === expected;
    return {
      validInput: true,
      correct,
      feedbackTitle: correct ? 'All Triples Verified!' : 'Check Each Triple',
      feedbackBody: correct
        ? question.conceptExplanation
        : 'Remember: sort each triplet a ≤ b ≤ c and verify a² + b² = c².',
    };
  }

  if (question.inputMode === 'multiple-choice' || question.inputMode === 'converse-classify') {
    const accepted = new Set([question.correctValue, ...(question.acceptedValues ?? [])]);
    const correct = accepted.has(trimmed);
    const misHint = question.misconceptionHints?.find((m) => m.triggerValue === trimmed);
    return {
      validInput: true,
      correct,
      feedbackTitle: correct ? 'Well Reasoned!' : 'Revisit the Relationship',
      feedbackBody: correct ? question.conceptExplanation : misHint?.message ?? question.hints[0],
    };
  }

  if (question.inputMode === 'reasoning-steps') {
    let parsedSteps: Record<string, string> = {};
    try {
      parsedSteps = JSON.parse(trimmed) as Record<string, string>;
    } catch {
      return {
        validInput: false,
        correct: false,
        feedbackTitle: 'Complete Reasoning Steps',
        feedbackBody: 'Finish each guided reasoning step before checking.',
      };
    }
    const steps = question.reasoningSteps ?? [];
    if (steps.length === 0) {
      return { validInput: false, correct: false, feedbackTitle: 'Unavailable', feedbackBody: 'No steps configured.' };
    }
    for (let i = 0; i < steps.length; i += 1) {
      const step = steps[i];
      const chosen = (parsedSteps[step.id] ?? '').trim();
      if (!chosen) {
        return {
          validInput: false,
          correct: false,
          feedbackTitle: `Step ${i + 1} Incomplete`,
          feedbackBody: `Choose or enter your response for Step ${i + 1} before checking.`,
        };
      }
      const allowed = new Set([step.correctValue, ...(step.acceptedValues ?? [])]);
      const parsedUser = parseRadicalOrNumericInput(chosen);
      const parsedExpected = parseRadicalOrNumericInput(step.correctValue);
      const numericMatch =
        parsedUser.valid &&
        parsedExpected.valid &&
        Math.abs(parsedUser.value - parsedExpected.value) <= Math.max(0.05, Math.abs(parsedExpected.value) * 0.01);

      if (!allowed.has(chosen) && !numericMatch) {
        return {
          validInput: true,
          correct: false,
          feedbackTitle: `Check Step ${i + 1}`,
          feedbackBody: step.stepExplanation,
        };
      }
    }
    return {
      validInput: true,
      correct: true,
      feedbackTitle: 'Complete Reasoning Verified!',
      feedbackBody: question.conceptExplanation,
    };
  }

  // numeric-or-radical
  const parsedUser = parseRadicalOrNumericInput(trimmed);
  if (!parsedUser.valid) {
    return {
      validInput: false,
      correct: false,
      feedbackTitle: 'Check Input Format',
      feedbackBody: parsedUser.reason ?? 'Please enter a valid number or radical expression.',
    };
  }

  const parsedExpected = parseRadicalOrNumericInput(question.correctValue);
  if (!parsedExpected.valid) {
    return {
      validInput: false,
      correct: false,
      feedbackTitle: 'Question Error',
      feedbackBody: 'Expected reference value could not be parsed.',
    };
  }

  const tol = question.numericTolerance ?? Math.max(0.06, Math.abs(parsedExpected.value) * 0.006);
  const matchesValue =
    Math.abs(parsedUser.value - parsedExpected.value) <= tol ||
    (question.acceptedValues ?? []).some((alt) => {
      const pAlt = parseRadicalOrNumericInput(alt);
      return pAlt.valid && Math.abs(parsedUser.value - pAlt.value) <= tol;
    });

  if (question.requireExactRadical && matchesValue && !parsedUser.isExactRadical) {
    return {
      validInput: true,
      correct: false,
      feedbackTitle: 'Exact Radical Form Requested',
      feedbackBody: `Your decimal value is close, but this problem asks for the exact radical form (for example, write 6√2 or 6sqrt(2) rather than a rounded decimal).`,
    };
  }

  if (matchesValue) {
    return {
      validInput: true,
      correct: true,
      feedbackTitle: 'Exact Match!',
      feedbackBody: question.conceptExplanation,
    };
  }

  // Helpful misconception check: forgot to take the square root!
  const expectedSq = parsedExpected.value * parsedExpected.value;
  if (Math.abs(parsedUser.value - expectedSq) <= 0.25 && expectedSq > 1.5) {
    return {
      validInput: true,
      correct: false,
      feedbackTitle: 'Almost There — Remember √!',
      feedbackBody: `${formatCleanNumber(parsedUser.value)} is c² (or leg²), the area of the square! Take the square root √(${formatCleanNumber(expectedSq)}) to find the side length.`,
    };
  }

  const misHint = question.misconceptionHints?.find((m) => {
    const pm = parseRadicalOrNumericInput(m.triggerValue);
    return pm.valid && Math.abs(pm.value - parsedUser.value) <= 0.15;
  });

  return {
    validInput: true,
    correct: false,
    feedbackTitle: 'Check Your Equation',
    feedbackBody: misHint?.message ?? question.hints[0],
  };
}
