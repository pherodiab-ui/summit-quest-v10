import { MISCONCEPTION_DEFINITIONS } from '../constants/conceptRegistry';
import type {
  MisconceptionDefinition,
  MisconceptionId,
  MisconceptionRecord,
} from '../types/adaptive';
import type { EducationalConceptId } from '../types/supportive';

export interface MisconceptionDetectionInput {
  conceptId: EducationalConceptId;
  isCorrect: boolean;
  questionId?: string;
  submittedValue?: string;
  expectedValue?: string;
  extraMisconceptionIds?: MisconceptionId[];
}

function normalizeToken(value?: string): string {
  return (value ?? '').trim().toLowerCase();
}

function parseNumericPair(
  submitted?: string,
  expected?: string
): { sub: number; exp: number } | null {
  if (!submitted || !expected) return null;
  const sub = Number(submitted.replace(/[°x\s]/gi, ''));
  const exp = Number(expected.replace(/[°x\s]/gi, ''));
  if (!Number.isFinite(sub) || !Number.isFinite(exp)) return null;
  return { sub, exp };
}

/**
 * Deterministic misconception analyzer.
 * Assigns a misconception identifier ONLY when the submitted incorrect response provides
 * genuine mathematical evidence for that confusion pattern (never invents unsupported labels).
 */
export function detectMisconceptionsFromAttempt(
  input: MisconceptionDetectionInput
): MisconceptionId[] {
  if (input.isCorrect) return [];

  const found = new Set<MisconceptionId>(input.extraMisconceptionIds ?? []);
  const sub = normalizeToken(input.submittedValue);
  const exp = normalizeToken(input.expectedValue);
  const nums = parseNumericPair(input.submittedValue, input.expectedValue);
  const cid = input.conceptId;

  // 1. Acute vs Obtuse swap
  if (
    cid === 'angle-types' &&
    ((sub === 'acute' && exp === 'obtuse') || (sub === 'obtuse' && exp === 'acute'))
  ) {
    found.add('acute-obtuse-swap');
  }

  // 2. Complementary (90) vs Supplementary (180)
  if (cid === 'complementary-angles' && nums && Math.abs(nums.sub - (90 + nums.exp)) < 0.5) {
    found.add('complementary-supplementary-swap');
  }
  if (cid === 'supplementary-angles' && nums && Math.abs(nums.sub - Math.abs(90 - (180 - nums.exp))) < 0.5) {
    found.add('complementary-supplementary-swap');
  }
  if (
    (cid === 'complementary-angles' || cid === 'supplementary-angles') &&
    ((sub.includes('supplementary') && exp.includes('complementary')) ||
      (sub.includes('complementary') && exp.includes('supplementary')))
  ) {
    found.add('complementary-supplementary-swap');
  }

  // 3. Vertically opposite vs adjacent
  if (
    (cid === 'vertically-opposite-angles' || cid === 'adjacent-angles') &&
    nums &&
    Math.abs(nums.sub + nums.exp - 180) < 0.5
  ) {
    found.add('vertical-adjacent-swap');
  }

  // 4. Parallel transversal equal (F/Z) vs 180 (C)
  if (
    (cid === 'corresponding-angles' ||
      cid === 'alternate-interior-angles' ||
      cid === 'co-interior-angles') &&
    nums &&
    Math.abs(nums.sub + nums.exp - 180) < 0.5
  ) {
    found.add('parallel-transversal-mixup');
  }

  // 5. Equilateral excluded from isosceles
  if (
    (cid === 'equilateral-triangles' || cid === 'isosceles-triangles') &&
    sub === 'equilateral-not-isosceles'
  ) {
    found.add('equilateral-not-isosceles');
  }

  // 6. Triangle interior sum (180°) error
  if (cid === 'interior-angle-sum' && nums && Math.abs(nums.sub - (180 - nums.exp)) < 0.5) {
    // Student answered the sum of the two given angles instead of subtracting from 180°
    found.add('angle-sum-180-error');
  }

  // 7. Exterior angle vs adjacent interior angle
  if (
    cid === 'exterior-angle-theorem' &&
    nums &&
    Math.abs(nums.sub + nums.exp - 180) < 0.5
  ) {
    found.add('exterior-adjacent-confusion');
  }

  // 8. Triangle inequality equality boundary
  if (
    cid === 'triangle-inequality' &&
    (sub === 'valid' && (exp === 'degenerate' || exp === 'impossible'))
  ) {
    found.add('triangle-inequality-equality');
  }

  // 9. Median vs Altitude swap
  if (
    (cid === 'altitudes' || cid === 'medians' || cid === 'special-lines-comparison') &&
    ((sub.includes('median') && exp.includes('altitude')) ||
      (sub.includes('altitude') && exp.includes('median')))
  ) {
    found.add('median-altitude-swap');
  }

  // 10. Angle bisector vs Perpendicular bisector swap
  if (
    (cid === 'angle-bisectors' ||
      cid === 'perpendicular-bisectors' ||
      cid === 'special-lines-comparison') &&
    ((sub.includes('angle-bisector') && exp.includes('perpendicular-bisector')) ||
      (sub.includes('perpendicular-bisector') && exp.includes('angle-bisector')))
  ) {
    found.add('bisector-swap');
  }

  // 11. Incenter vs Circumcenter swap
  if (
    (cid === 'incenter' || cid === 'circumcenter' || cid === 'triangle-centers-comparison') &&
    ((sub.includes('incenter') && exp.includes('circumcenter')) ||
      (sub.includes('circumcenter') && exp.includes('incenter')) ||
      (sub.includes('incircle') && exp.includes('circumcircle')) ||
      (sub.includes('circumcircle') && exp.includes('incircle')))
  ) {
    found.add('incenter-circumcenter-swap');
  }

  // 12. Vertex correspondence permutation order mismatch
  if (cid === 'vertex-correspondence' && sub.length >= 3 && exp.length >= 3 && sub !== exp) {
    const sortSub = sub.replace(/[^a-z]/g, '').split('').sort().join('');
    const sortExp = exp.replace(/[^a-z]/g, '').split('').sort().join('');
    if (sortSub.length > 0 && sortSub === sortExp) {
      found.add('correspondence-order-error');
    }
  }

  // 13. SAS with non-included angle / SSA / AAA traps
  if (
    (cid === 'congruence-sas' || cid === 'insufficient-congruence') &&
    sub === 'sas' &&
    (exp === 'insufficient' || exp === 'ssa')
  ) {
    found.add('sas-non-included-angle');
  }
  if (
    cid === 'insufficient-congruence' &&
    (sub === 'congruent' || sub === 'sss' || sub === 'asa' || sub === 'aaa' || sub === 'ssa') &&
    (exp === 'insufficient' || exp === 'none')
  ) {
    found.add('ssa-aaa-invalid-evidence');
  }

  // 14. Congruence vs Similarity confusion
  if (
    (cid === 'congruence-definition' || cid === 'similarity-definition' || cid === 'aa-similarity') &&
    ((sub.includes('congruent') && exp.includes('similar')) ||
      (sub.includes('similar') && exp.includes('congruent')))
  ) {
    found.add('congruence-similarity-confusion');
  }

  // 15. Reversed scale factor (1/k)
  if (
    (cid === 'scale-factor' || cid === 'corresponding-proportions') &&
    nums &&
    nums.sub > 0 &&
    nums.exp > 0 &&
    Math.abs(nums.exp - 1) > 0.05 &&
    Math.abs(nums.sub * nums.exp - 1) < 0.05
  ) {
    found.add('scale-factor-inversion');
  }

  // 16. Linear area scaling (k instead of k^2)
  if (cid === 'area-scaling' && sub === 'linear-scale-trap') {
    found.add('area-linear-scaling-error');
  }

  // 17. Pythagorean hypotenuse vs leg confusion
  if (
    (cid === 'right-triangle-terminology' ||
      cid === 'missing-hypotenuse' ||
      cid === 'missing-leg') &&
    sub === 'hypotenuse-leg-confusion'
  ) {
    found.add('hypotenuse-leg-confusion');
  }

  // 18. Applying Pythagoras to non-right triangle
  if (
    (cid === 'pythagorean-theorem' ||
      cid === 'pythagorean-converse' ||
      cid === 'squared-length-classification') &&
    sub === 'right' &&
    (exp === 'acute' || exp === 'obtuse' || exp === 'not-right')
  ) {
    found.add('pythagorean-non-right-application');
  }

  // 19. Quadrilaterals hierarchy / height / equal diagonals
  if (cid === 'quadrilateral-area-perimeter' && sub === 'inclined-side-trap') {
    found.add('inclined-side-height-confusion');
  }
  if (
    (cid === 'quadrilateral-hierarchy' || cid === 'squares' || cid === 'trapezoids') &&
    sub === 'hierarchy-exclusion'
  ) {
    found.add('quadrilateral-hierarchy-exclusion');
  }
  if (cid === 'rectangles' && sub === 'equal-diagonals-sufficient') {
    found.add('rectangle-diagonals-alone');
  }

  // 20. Proof assumptions / circular / unsupported premises
  if (cid === 'proof-structure' || cid === 'angle-theorem-proofs' || cid === 'congruence-proofs') {
    if (sub.includes('visual')) found.add('visual-diagram-assumption');
    if (sub.includes('circular')) found.add('circular-proof-dependency');
    if (sub.includes('missing-premise') || sub.includes('unsupported')) {
      found.add('unsupported-theorem-premise');
    }
  }

  return Array.from(found);
}

export function updateMisconceptionRecords(
  existing: MisconceptionRecord[] | undefined,
  conceptId: EducationalConceptId,
  detectedIds: MisconceptionId[],
  questionId: string | undefined,
  isCorrect: boolean,
  isIndependent: boolean,
  timestampIso: string
): MisconceptionRecord[] {
  const nextMap = new Map<MisconceptionId, MisconceptionRecord>();
  for (const rec of existing ?? []) {
    nextMap.set(rec.misconceptionId, { ...rec, evidenceQuestionIds: [...rec.evidenceQuestionIds] });
  }

  for (const mid of detectedIds) {
    const prev = nextMap.get(mid);
    const qIds = prev ? [...prev.evidenceQuestionIds] : [];
    if (questionId && !qIds.includes(questionId)) {
      qIds.push(questionId);
    }
    nextMap.set(mid, {
      misconceptionId: mid,
      conceptId,
      count: (prev?.count ?? 0) + 1,
      firstDetectedAt: prev?.firstDetectedAt ?? timestampIso,
      lastDetectedAt: timestampIso,
      resolvedAt: null,
      evidenceQuestionIds: qIds.slice(-10),
    });
  }

  // Gently resolve misconceptions once a concept is answered independently & accurately
  if (isCorrect && isIndependent && detectedIds.length === 0) {
    for (const [mid, rec] of nextMap.entries()) {
      if (!rec.resolvedAt && rec.conceptId === conceptId) {
        nextMap.set(mid, {
          ...rec,
          resolvedAt: timestampIso,
        });
      }
    }
  }

  return Array.from(nextMap.values());
}

export function getActiveMisconceptions(
  records: MisconceptionRecord[] | undefined
): MisconceptionRecord[] {
  return (records ?? []).filter((r) => !r.resolvedAt && r.count > 0);
}

export function getMisconceptionGuidance(misconceptionId: MisconceptionId): MisconceptionDefinition {
  return MISCONCEPTION_DEFINITIONS[misconceptionId];
}
