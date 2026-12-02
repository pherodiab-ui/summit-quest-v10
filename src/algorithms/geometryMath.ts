import { AngleClassification, GeometryQuestion } from '../types';

/**
 * Normalizes any angle in degrees into [0, 360).
 */
export function normalizeAngleDegrees(degrees: number): number {
  if (!Number.isFinite(degrees)) return 0;
  const mod = degrees % 360;
  return mod < 0 ? mod + 360 : mod;
}

/**
 * Deterministically classifies an angle measurement in degrees.
 * Boundary rules:
 * - 0 < deg < 90: acute
 * - deg === 90: right
 * - 90 < deg < 180: obtuse
 * - deg === 180: straight
 * - 180 < deg < 360: reflex
 */
export function classifyAngle(degrees: number): AngleClassification {
  const normalized = Math.round(normalizeAngleDegrees(degrees) * 1000) / 1000;
  if (normalized === 0) return 'acute';
  if (normalized < 90) return 'acute';
  if (normalized === 90) return 'right';
  if (normalized < 180) return 'obtuse';
  if (normalized === 180) return 'straight';
  return 'reflex';
}

export function getAngleClassificationLabel(classification: AngleClassification): string {
  switch (classification) {
    case 'acute':
      return 'Acute Angle (< 90°)';
    case 'right':
      return 'Right Angle (= 90°)';
    case 'obtuse':
      return 'Obtuse Angle (90° < θ < 180°)';
    case 'straight':
      return 'Straight Angle (= 180°)';
    case 'reflex':
      return 'Reflex Angle (180° < θ < 360°)';
  }
}

export function computeComplement(angleDeg: number): number {
  if (!Number.isFinite(angleDeg) || angleDeg <= 0 || angleDeg >= 90) {
    throw new Error(`Complementary angle requires 0 < angle < 90; received ${angleDeg}`);
  }
  return Math.round((90 - angleDeg) * 100) / 100;
}

export function computeSupplement(angleDeg: number): number {
  if (!Number.isFinite(angleDeg) || angleDeg <= 0 || angleDeg >= 180) {
    throw new Error(`Supplementary angle requires 0 < angle < 180; received ${angleDeg}`);
  }
  return Math.round((180 - angleDeg) * 100) / 100;
}

export function computeVerticallyOpposite(angleDeg: number): number {
  const norm = normalizeAngleDegrees(angleDeg);
  if (norm <= 0 || norm >= 180) {
    throw new Error(`Intersecting line angle requires 0 < angle < 180; received ${angleDeg}`);
  }
  return Math.round(norm * 100) / 100;
}

export function computeRemainingAroundPoint(knownAnglesDeg: number[]): number {
  const sum = knownAnglesDeg.reduce((acc, v) => acc + v, 0);
  if (sum <= 0 || sum >= 360) {
    throw new Error(`Known angles around a point must sum to between 0 and 360; received ${sum}`);
  }
  return Math.round((360 - sum) * 100) / 100;
}

export interface TransversalAngleSet {
  transversalAngle: number;
  corresponding: number;
  alternateInterior: number;
  coInterior: number;
  verticallyOpposite: number;
  supplementary: number;
}

/**
 * Computes all exact angle measures formed when a transversal intersects two parallel lines.
 */
export function computeTransversalAngles(transversalDeg: number): TransversalAngleSet {
  if (!Number.isFinite(transversalDeg) || transversalDeg <= 10 || transversalDeg >= 170) {
    throw new Error(`Transversal angle must be strictly between 10 and 170; received ${transversalDeg}`);
  }
  const rounded = Math.round(transversalDeg * 100) / 100;
  const coInt = Math.round((180 - rounded) * 100) / 100;
  return {
    transversalAngle: rounded,
    corresponding: rounded,
    alternateInterior: rounded,
    coInterior: coInt,
    verticallyOpposite: rounded,
    supplementary: coInt,
  };
}

/**
 * Converts a mathematical angle in degrees (counter-clockwise from +x axis in standard Cartesian orientation,
 * inverted y for SVG screen space) into SVG (x, y) coordinates.
 */
export function degreesToSvgPoint(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: Math.round((cx + radius * Math.cos(rad)) * 100) / 100,
    y: Math.round((cy - radius * Math.sin(rad)) * 100) / 100,
  };
}

export function parseNumericInput(raw: string): number | null {
  const cleaned = raw.trim().replace(/°/g, '');
  if (!cleaned) return null;
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export function validateNumericAnswer(
  submittedRaw: string,
  expectedDeg: number,
  toleranceDeg = 0
): { valid: boolean; isCorrect: boolean; parsedValue: number | null } {
  const parsed = parseNumericInput(submittedRaw);
  if (parsed === null) {
    return { valid: false, isCorrect: false, parsedValue: null };
  }
  const diff = Math.abs(parsed - expectedDeg);
  return {
    valid: true,
    isCorrect: diff <= toleranceDeg + 1e-9,
    parsedValue: parsed,
  };
}

export function validateProtractorAngle(
  submittedDeg: number,
  targetDeg: number,
  toleranceDeg = 3
): boolean {
  if (!Number.isFinite(submittedDeg) || !Number.isFinite(targetDeg)) return false;
  return Math.abs(submittedDeg - targetDeg) <= toleranceDeg;
}

export interface QuestionValidationResult {
  validInput: boolean;
  isCorrect: boolean;
  feedbackTitle: string;
  feedbackBody: string;
  workedSolution: string;
}

export function validateGeometryQuestionAnswer(
  question: GeometryQuestion,
  submittedRaw: string
): QuestionValidationResult {
  const trimmed = submittedRaw.trim();
  if (!trimmed) {
    return {
      validInput: false,
      isCorrect: false,
      feedbackTitle: 'Enter or select an answer',
      feedbackBody: 'Choose an option or type a degree value before checking your answer.',
      workedSolution: question.workedSolution,
    };
  }

  if (question.inputMode === 'multiple-choice') {
    const isCorrect = trimmed === question.correctValue;
    return {
      validInput: true,
      isCorrect,
      feedbackTitle: isCorrect ? 'Correct!' : 'Not quite — review the relationship',
      feedbackBody: question.conceptExplanation,
      workedSolution: question.workedSolution,
    };
  }

  const expectedNum = Number(question.correctValue);
  const tolerance =
    question.toleranceDeg ??
    (question.inputMode === 'protractor-measure' || question.inputMode === 'protractor-construct'
      ? 3
      : 0);

  const numericCheck = validateNumericAnswer(trimmed, expectedNum, tolerance);
  if (!numericCheck.valid) {
    return {
      validInput: false,
      isCorrect: false,
      feedbackTitle: 'Check your number format',
      feedbackBody: 'Please enter a valid number in degrees (for example, 45).',
      workedSolution: question.workedSolution,
    };
  }

  return {
    validInput: true,
    isCorrect: numericCheck.isCorrect,
    feedbackTitle: numericCheck.isCorrect
      ? tolerance > 0
        ? `Great precision! (${numericCheck.parsedValue}° matches target ${expectedNum}° ±${tolerance}°)`
        : `Correct! The answer is ${expectedNum}°.`
      : 'Check the angle relationship and try again',
    feedbackBody: question.conceptExplanation,
    workedSolution: question.workedSolution,
  };
}
