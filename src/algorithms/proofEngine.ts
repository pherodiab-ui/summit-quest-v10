import {
  ProofBuilderValidationResult,
  ProofCandidateStepRule,
  ProofInferenceRule,
  ProofInferenceRuleId,
  ProofPuzzleSpec,
  ProofQuestion,
  ProofSequenceItem,
  ProofStepDiagnostic,
  ProofUserStep,
} from '../types';

export const PROOF_INFERENCE_RULES: Record<ProofInferenceRuleId, ProofInferenceRule> = {
  given: {
    id: 'given',
    label: 'Given',
    category: 'given',
    description: 'Explicitly stated in the problem hypothesis or diagram markings.',
    minPremises: 0,
  },
  'def-midpoint': {
    id: 'def-midpoint',
    label: 'Definition of Midpoint',
    category: 'definitions',
    description: 'A midpoint divides a segment into two congruent segments.',
    minPremises: 1,
  },
  'def-angle-bisector': {
    id: 'def-angle-bisector',
    label: 'Definition of Angle Bisector',
    category: 'definitions',
    description: 'An angle bisector divides an angle into two equal adjacent angles.',
    minPremises: 1,
  },
  'def-perpendicular': {
    id: 'def-perpendicular',
    label: 'Definition of Perpendicular Lines',
    category: 'definitions',
    description: 'Perpendicular lines or segments intersect to form 90° right angles.',
    minPremises: 1,
  },
  'def-right-angle': {
    id: 'def-right-angle',
    label: 'All Right Angles Are Equal (90°)',
    category: 'definitions',
    description: 'Any two right angles both measure 90° and are therefore equal.',
    minPremises: 1,
  },
  'vertical-angles': {
    id: 'vertical-angles',
    label: 'Vertical Angles Theorem',
    category: 'angles-parallel',
    description: 'Opposite angles formed by two intersecting lines are equal.',
    minPremises: 0,
  },
  'linear-pair': {
    id: 'linear-pair',
    label: 'Linear Pair Postulate (Angles on a Straight Line = 180°)',
    category: 'angles-parallel',
    description: 'Adjacent angles forming a straight line sum to 180°.',
    minPremises: 0,
  },
  'supplementary-angles': {
    id: 'supplementary-angles',
    label: 'Definition of Supplementary Angles',
    category: 'angles-parallel',
    description: 'Two supplementary angles have measures summing to 180°.',
    minPremises: 1,
  },
  'complementary-angles': {
    id: 'complementary-angles',
    label: 'Definition of Complementary Angles',
    category: 'angles-parallel',
    description: 'Two complementary angles have measures summing to 90°.',
    minPremises: 1,
  },
  'corresponding-angles': {
    id: 'corresponding-angles',
    label: 'Corresponding Angles Postulate (Parallel Lines)',
    category: 'angles-parallel',
    description: 'When parallel lines are cut by a transversal, corresponding angles are equal.',
    minPremises: 1,
  },
  'alternate-interior-angles': {
    id: 'alternate-interior-angles',
    label: 'Alternate Interior Angles Theorem (Parallel Lines)',
    category: 'angles-parallel',
    description: 'When parallel lines are cut by a transversal, alternate interior angles are equal.',
    minPremises: 1,
  },
  'co-interior-angles': {
    id: 'co-interior-angles',
    label: 'Co-Interior (Same-Side Interior) Angles Theorem',
    category: 'angles-parallel',
    description: 'When parallel lines are cut by a transversal, co-interior angles sum to 180°.',
    minPremises: 1,
  },
  'triangle-angle-sum': {
    id: 'triangle-angle-sum',
    label: 'Triangle Angle Sum Theorem (180°)',
    category: 'triangles',
    description: 'The three interior angles of any triangle sum to 180°.',
    minPremises: 0,
  },
  'exterior-angle-theorem': {
    id: 'exterior-angle-theorem',
    label: 'Exterior Angle Theorem',
    category: 'triangles',
    description: 'An exterior angle equals the sum of the two remote interior angles.',
    minPremises: 1,
  },
  'isosceles-base-angles': {
    id: 'isosceles-base-angles',
    label: 'Isosceles Triangle Theorem (Base Angles Equal)',
    category: 'triangles',
    description: 'Angles opposite two congruent sides of a triangle are equal.',
    minPremises: 1,
  },
  'isosceles-converse': {
    id: 'isosceles-converse',
    label: 'Converse of Isosceles Triangle Theorem',
    category: 'triangles',
    description: 'Sides opposite two equal angles of a triangle are congruent.',
    minPremises: 1,
  },
  'reflexive-property': {
    id: 'reflexive-property',
    label: 'Reflexive Property (Shared Side / Angle)',
    category: 'congruence',
    description: 'Any geometric segment or angle is congruent to itself (e.g., AC = AC).',
    minPremises: 0,
  },
  'symmetric-property': {
    id: 'symmetric-property',
    label: 'Symmetric Property of Equality',
    category: 'algebra',
    description: 'If A = B, then B = A.',
    minPremises: 1,
  },
  'transitive-substitution': {
    id: 'transitive-substitution',
    label: 'Transitive Property / Substitution',
    category: 'algebra',
    description: 'Substitute equal quantities into an equation or chain two equalities.',
    minPremises: 2,
  },
  'sss-congruence': {
    id: 'sss-congruence',
    label: 'SSS Triangle Congruence Criterion',
    category: 'congruence',
    description: 'Three pairs of corresponding sides are equal.',
    minPremises: 3,
  },
  'sas-congruence': {
    id: 'sas-congruence',
    label: 'SAS Triangle Congruence Criterion',
    category: 'congruence',
    description: 'Two pairs of sides and the included angle between them are equal.',
    minPremises: 3,
  },
  'asa-congruence': {
    id: 'asa-congruence',
    label: 'ASA Triangle Congruence Criterion',
    category: 'congruence',
    description: 'Two pairs of angles and the included side between them are equal.',
    minPremises: 3,
  },
  'aas-congruence': {
    id: 'aas-congruence',
    label: 'AAS Triangle Congruence Criterion',
    category: 'congruence',
    description: 'Two pairs of angles and a non-included corresponding side are equal.',
    minPremises: 3,
  },
  'rhs-congruence': {
    id: 'rhs-congruence',
    label: 'RHS (HL) Right-Triangle Congruence',
    category: 'congruence',
    description: 'Right angle, equal hypotenuses, and one equal pair of corresponding legs.',
    minPremises: 3,
  },
  cpctc: {
    id: 'cpctc',
    label: 'CPCTC (Corresponding Parts of Congruent Triangles are Equal)',
    category: 'congruence',
    description: 'Once two triangles are proved congruent, all matching sides and angles are equal.',
    minPremises: 1,
  },
  'aa-similarity': {
    id: 'aa-similarity',
    label: 'AA Triangle Similarity Criterion',
    category: 'similarity',
    description: 'Two pairs of corresponding angles are equal, so the triangles are similar.',
    minPremises: 2,
  },
  'sas-similarity': {
    id: 'sas-similarity',
    label: 'SAS Triangle Similarity Criterion',
    category: 'similarity',
    description: 'Two pairs of sides are proportional and the included angles are equal.',
    minPremises: 3,
  },
  'sss-similarity': {
    id: 'sss-similarity',
    label: 'SSS Triangle Similarity Criterion',
    category: 'similarity',
    description: 'All three pairs of corresponding sides have the same scale ratio.',
    minPremises: 3,
  },
  'similar-sides-proportional': {
    id: 'similar-sides-proportional',
    label: 'Corresponding Sides of Similar Triangles Are Proportional',
    category: 'similarity',
    description: 'From △ABC ~ △DEF, matching side ratios are equal.',
    minPremises: 1,
  },
  'parallelogram-opposite-sides': {
    id: 'parallelogram-opposite-sides',
    label: 'Definition of Parallelogram (Opposite Sides Parallel)',
    category: 'quadrilaterals',
    description: 'In a parallelogram, both pairs of opposite sides are parallel.',
    minPremises: 1,
  },
  'parallelogram-opposite-angles': {
    id: 'parallelogram-opposite-angles',
    label: 'Parallelogram Opposite Angles Theorem',
    category: 'quadrilaterals',
    description: 'Opposite interior angles of a parallelogram are equal.',
    minPremises: 1,
  },
  'parallelogram-diagonals-bisect': {
    id: 'parallelogram-diagonals-bisect',
    label: 'Parallelogram Diagonals Bisect Each Other',
    category: 'quadrilaterals',
    description: 'The diagonals of a parallelogram divide each other into equal halves.',
    minPremises: 1,
  },
  'rectangle-right-angles': {
    id: 'rectangle-right-angles',
    label: 'Definition of Rectangle (All Angles 90°)',
    category: 'quadrilaterals',
    description: 'Every interior angle of a rectangle measures 90°.',
    minPremises: 1,
  },
  'rhombus-equal-sides': {
    id: 'rhombus-equal-sides',
    label: 'Definition of Rhombus (All Four Sides Equal)',
    category: 'quadrilaterals',
    description: 'All four sides of a rhombus have equal length.',
    minPremises: 1,
  },
  'pythagorean-theorem': {
    id: 'pythagorean-theorem',
    label: 'Pythagorean Theorem (a² + b² = c²)',
    category: 'pythagorean',
    description: 'In a right triangle, the sum of the squares of the legs equals the hypotenuse squared.',
    minPremises: 1,
  },
  'pythagorean-converse': {
    id: 'pythagorean-converse',
    label: 'Converse of the Pythagorean Theorem',
    category: 'pythagorean',
    description: 'If a² + b² = c², the angle opposite side c is 90° (right triangle).',
    minPremises: 1,
  },
  'algebraic-simplification': {
    id: 'algebraic-simplification',
    label: 'Algebraic Simplification / Arithmetic',
    category: 'algebra',
    description: 'Solve, factor, or rearrange an established algebraic equation.',
    minPremises: 1,
  },
  'visual-guess-invalid': {
    id: 'visual-guess-invalid',
    label: 'Diagram Looks That Way (Visual Assumption)',
    category: 'invalid',
    description: 'Invalid in mathematical proof: visual appearance without givens or theorems is never proof.',
    minPremises: 0,
  },
};

function normalizeToken(token: string): string {
  const trimmed = token.trim();
  // Two-letter undirected segment e.g. BA -> AB (skip known words like is/to/at/in/on/or/of)
  if (/^[A-Z]{2}$/.test(trimmed)) {
    const [p, q] = trimmed.split('');
    return p <= q ? `${p}${q}` : `${q}${p}`;
  }
  // Angle ∠CBA -> ∠ABC (preserve middle vertex!)
  const angMatch = /^∠([A-Z])([A-Z])([A-Z])$/.exec(trimmed);
  if (angMatch) {
    const [, a, v, c] = angMatch;
    return a <= c ? `∠${a}${v}${c}` : `∠${c}${v}${a}`;
  }
  return trimmed;
}

function normalizeExpressionTokens(expr: string): string {
  return expr
    .split(/\s+/)
    .map((part) => normalizeToken(part))
    .join(' ')
    .trim();
}

/**
 * Canonicalizes a geometric statement string for deterministic matching while
 * STRICTLY preserving vertex correspondence order inside △ABC ≅ △DEF and △ABC ~ △DEF.
 */
export function normalizeProofStatement(raw: string): string {
  let s = raw
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/~=|\bcongruent to\b/gi, '≅')
    .replace(/\bsimilar to\b/gi, '~')
    .replace(/\/\/|\bis parallel to\b|\bparallel to\b/gi, '∥')
    .replace(/\bperp\b|\bis perpendicular to\b|\bperpendicular to\b/gi, '⊥')
    .replace(/∆|\btriangle\s+/gi, '△')
    .replace(/\bangle\s+/gi, '∠')
    .replace(/−|–/g, '-')
    .replace(/·|\*/g, '·')
    .replace(/\s*([=+−\-/∥⊥≅~])\s*/g, ' $1 ')
    .replace(/△\s+([A-Z]{3})/g, '△$1')
    .replace(/∠\s+([A-Z]{1,3})/g, '∠$1')
    .replace(/\s+/g, ' ')
    .trim();

  // Ordered congruence / similarity: △ABC ≅ △DEF or △ABC ~ △DEF
  const triRelMatch = /^(△[A-Z]{3})\s*([≅~])\s*(△[A-Z]{3})$/.exec(s);
  if (triRelMatch) {
    const [, leftTri, rel, rightTri] = triRelMatch;
    // Order pair lexicographically without reordering letters inside either triangle
    if (leftTri <= rightTri) {
      return `${leftTri} ${rel} ${rightTri}`;
    }
    return `${rightTri} ${rel} ${leftTri}`;
  }

  // Symmetric binary relations: =, ∥, ⊥ (single relation with no arithmetic operators unless trivial)
  for (const op of ['∥', '⊥', '='] as const) {
    const parts = s.split(` ${op} `);
    if (parts.length === 2 && !parts[0].includes('+') && !parts[1].includes('+')) {
      const left = normalizeExpressionTokens(parts[0]);
      const right = normalizeExpressionTokens(parts[1]);
      if (op === '=' && (/^\d/.test(right) || right.endsWith('°'))) {
        return `${left} = ${right}`;
      }
      if (op === '=' && (/^\d/.test(left) || left.endsWith('°'))) {
        return `${right} = ${left}`;
      }
      return left <= right ? `${left} ${op} ${right}` : `${right} ${op} ${left}`;
    }
  }

  // Normalize tokens across equations with '+' such as ∠A + ∠B + ∠C = 180°
  if (s.includes(' = ')) {
    const [lhs, rhs] = s.split(' = ');
    const normSide = (side: string) =>
      side
        .split(' + ')
        .map((term) => normalizeExpressionTokens(term))
        .sort()
        .join(' + ');
    return `${normSide(lhs)} = ${normalizeExpressionTokens(rhs)}`;
  }

  return normalizeExpressionTokens(s);
}

/**
 * Checks if `candidateNorm` writes a triangle congruence/similarity relation with the
 * same vertex sets as `expectedNorm` but in mismatched vertex correspondence order.
 */
export function isWrongTriangleCorrespondence(
  candidateNorm: string,
  expectedNorm: string
): boolean {
  const regex = /^△([A-Z]{3})\s*([≅~])\s*△([A-Z]{3})$/;
  const m1 = regex.exec(candidateNorm);
  const m2 = regex.exec(expectedNorm);
  if (!m1 || !m2) return false;
  if (m1[2] !== m2[2]) return false;

  const sortLetters = (str: string) => str.split('').sort().join('');
  const cLeft = m1[1];
  const cRight = m1[3];
  const eLeft = m2[1];
  const eRight = m2[3];

  const sameUnorderedPair =
    (sortLetters(cLeft) === sortLetters(eLeft) && sortLetters(cRight) === sortLetters(eRight)) ||
    (sortLetters(cLeft) === sortLetters(eRight) && sortLetters(cRight) === sortLetters(eLeft));

  return sameUnorderedPair && candidateNorm !== expectedNorm;
}

const VISUAL_ONLY_PATTERN =
  /\b(looks\s+equal|looks\s+congruent|looks\s+like\s+90|looks\s+parallel|appears\s+equal|eyeball|guess\s+from\s+drawing|assume\s+from\s+picture)\b/i;

function resolvePremiseCanonicalTokens(
  premiseId: string,
  puzzle: ProofPuzzleSpec,
  validStepCanonicalById: Map<string, string>
): string[] {
  const given = puzzle.givens.find((g) => g.id === premiseId);
  if (given) {
    return [given.id, normalizeProofStatement(given.statement)];
  }
  const stepCanon = validStepCanonicalById.get(premiseId);
  if (stepCanon) {
    return [premiseId, stepCanon];
  }
  // Allow passing canonical statement directly in programmatic tests
  return [normalizeProofStatement(premiseId)];
}

function findMatchingRuleEntry(
  normStatement: string,
  rules: ProofCandidateStepRule[]
): ProofCandidateStepRule | undefined {
  return rules.find((r) => normalizeProofStatement(r.canonicalStatement) === normStatement);
}

/**
 * Validates a full student-constructed two-column proof step by step against
 * the puzzle's Givens, allowed rules, and deductive prerequisite sets.
 * Accepts multiple valid topological orderings and multiple valid theorem routes.
 */
export function validateProofConstruction(
  puzzle: ProofPuzzleSpec,
  userSteps: ProofUserStep[]
): ProofBuilderValidationResult {
  const goalNorms = new Set<string>([
    normalizeProofStatement(puzzle.goalStatement),
    ...(puzzle.acceptedGoalStatements ?? []).map(normalizeProofStatement),
  ]);

  const givenByNorm = new Map(
    puzzle.givens.map((g) => [normalizeProofStatement(g.statement), g])
  );

  const stepIndexById = new Map<string, number>();
  const stepNormById = new Map<string, string>();
  userSteps.forEach((step, idx) => {
    stepIndexById.set(step.stepId, idx);
    stepNormById.set(step.stepId, normalizeProofStatement(step.statement));
  });

  const validStepCanonicalById = new Map<string, string>();
  const stepDiagnostics: ProofStepDiagnostic[] = [];
  let conclusionReached = false;

  for (let i = 0; i < userSteps.length; i += 1) {
    const step = userSteps[i];
    const stepNumber = i + 1;
    const rawTrimmed = step.statement.trim();

    if (!rawTrimmed) {
      stepDiagnostics.push({
        stepId: step.stepId,
        stepNumber,
        valid: false,
        errorCode: 'empty-statement',
        message: `Step ${stepNumber} has an empty statement. Select or enter a geometric claim.`,
      });
      continue;
    }

    if (!step.ruleId) {
      stepDiagnostics.push({
        stepId: step.stepId,
        stepNumber,
        valid: false,
        errorCode: 'missing-rule',
        message: `Step ${stepNumber} is missing a justifying reason or theorem.`,
      });
      continue;
    }

    const norm = normalizeProofStatement(rawTrimmed);
    const matchedRule = findMatchingRuleEntry(norm, puzzle.deductionRules);

    // 1. Visual-only assumption rejection
    if (
      step.ruleId === 'visual-guess-invalid' ||
      matchedRule?.isVisualOnlyTrap ||
      VISUAL_ONLY_PATTERN.test(rawTrimmed)
    ) {
      stepDiagnostics.push({
        stepId: step.stepId,
        stepNumber,
        valid: false,
        errorCode: 'visual-only-claim',
        message:
          matchedRule?.invalidReason ??
          `Step ${stepNumber} relies on visual appearance instead of Givens or theorems. Proofs must deduce claims logically.`,
      });
      continue;
    }

    // 2. Contradiction with Givens
    if (matchedRule?.contradictsGiven) {
      stepDiagnostics.push({
        stepId: step.stepId,
        stepNumber,
        valid: false,
        errorCode: 'contradicts-given',
        message:
          matchedRule.invalidReason ??
          `Step ${stepNumber} contradicts the given hypotheses and cannot be true.`,
      });
      continue;
    }

    // 3. Circular reasoning check (citing self, future steps, or unproved conclusion)
    const citesSelfOrFuture = step.premiseIds.some((pid) => {
      if (pid === step.stepId) return true;
      const depIdx = stepIndexById.get(pid);
      return depIdx !== undefined && depIdx >= i;
    });
    const citesUnprovedGoal = step.premiseIds.some((pid) => {
      const depIdx = stepIndexById.get(pid);
      if (depIdx === undefined) return false;
      const depNorm = stepNormById.get(pid) ?? '';
      return goalNorms.has(depNorm) && !validStepCanonicalById.has(pid);
    });
    const fakeGivenOnGoal =
      step.ruleId === 'given' && !givenByNorm.has(norm) && goalNorms.has(norm);

    if (citesSelfOrFuture || citesUnprovedGoal || fakeGivenOnGoal) {
      stepDiagnostics.push({
        stepId: step.stepId,
        stepNumber,
        valid: false,
        errorCode: 'circular-reasoning',
        message: fakeGivenOnGoal
          ? `Step ${stepNumber} assumes the target conclusion as a Given! A conclusion must be proved from earlier steps.`
          : `Step ${stepNumber} uses circular or forward reasoning by citing itself, a later step, or the unproved target conclusion.`,
      });
      continue;
    }

    // 4. Wrong correspondence detection for triangle congruence / similarity
    const correspondenceTrap = puzzle.deductionRules.find((r) =>
      isWrongTriangleCorrespondence(norm, normalizeProofStatement(r.canonicalStatement))
    );
    if (correspondenceTrap && !matchedRule) {
      stepDiagnostics.push({
        stepId: step.stepId,
        stepNumber,
        valid: false,
        errorCode: 'wrong-correspondence',
        message: `Step ${stepNumber} matches the triangles in the wrong vertex order. Align each equal angle/side vertex-for-vertex (expected: ${correspondenceTrap.displayStatement}).`,
      });
      continue;
    }

    // 5. Dependency invalidated by an earlier invalid step
    const brokenPriorDeps = step.premiseIds.filter((pid) => {
      const depIdx = stepIndexById.get(pid);
      return depIdx !== undefined && depIdx < i && !validStepCanonicalById.has(pid);
    });
    if (brokenPriorDeps.length > 0) {
      stepDiagnostics.push({
        stepId: step.stepId,
        stepNumber,
        valid: false,
        errorCode: 'dependency-invalidated',
        message: `Step ${stepNumber} depends on an earlier step that is currently invalid or incomplete.`,
      });
      continue;
    }

    // 6. Direct Given validation
    if (step.ruleId === 'given') {
      if (givenByNorm.has(norm)) {
        validStepCanonicalById.set(step.stepId, norm);
        if (goalNorms.has(norm)) conclusionReached = true;
        stepDiagnostics.push({
          stepId: step.stepId,
          stepNumber,
          valid: true,
          message: `Step ${stepNumber} accurately cites a Given hypothesis.`,
        });
      } else {
        stepDiagnostics.push({
          stepId: step.stepId,
          stepNumber,
          valid: false,
          errorCode: 'invalid-inference',
          message: `Step ${stepNumber} claims "Given", but "${rawTrimmed}" is not listed in the problem's Givens.`,
        });
      }
      continue;
    }

    // 7. Lookup deduction rule for statement
    if (!matchedRule) {
      stepDiagnostics.push({
        stepId: step.stepId,
        stepNumber,
        valid: false,
        errorCode: 'unrecognized-statement',
        message: `Step ${stepNumber} is not a valid deduced statement in this proof.`,
      });
      continue;
    }

    if (matchedRule.invalidReason && matchedRule.validRules.length === 0) {
      stepDiagnostics.push({
        stepId: step.stepId,
        stepNumber,
        valid: false,
        errorCode: 'invalid-inference',
        message: matchedRule.invalidReason,
      });
      continue;
    }

    const ruleMatch = matchedRule.validRules.find((vr) => vr.ruleId === step.ruleId);
    if (!ruleMatch) {
      const validLabels = matchedRule.validRules
        .map((vr) => PROOF_INFERENCE_RULES[vr.ruleId]?.label ?? vr.ruleId)
        .join(' or ');
      stepDiagnostics.push({
        stepId: step.stepId,
        stepNumber,
        valid: false,
        errorCode: 'invalid-inference',
        message: `Step ${stepNumber}: "${PROOF_INFERENCE_RULES[step.ruleId]?.label ?? step.ruleId}" does not justify "${matchedRule.displayStatement}".${
          validLabels ? ` Consider: ${validLabels}.` : ''
        }`,
      });
      continue;
    }

    // 8. Check premise requirements against cited premiseIds
    const availableTokens = new Set<string>();
    for (const pid of step.premiseIds) {
      for (const tok of resolvePremiseCanonicalTokens(pid, puzzle, validStepCanonicalById)) {
        availableTokens.add(tok);
      }
    }

    const satisfiedPremiseSet = ruleMatch.requiredPremiseSets.some((reqSet) =>
      reqSet.every((req) => {
        const reqNorm = normalizeProofStatement(req);
        return availableTokens.has(req) || availableTokens.has(reqNorm);
      })
    );

    if (!satisfiedPremiseSet) {
      const neededCount = ruleMatch.requiredPremiseSets[0]?.length ?? 1;
      stepDiagnostics.push({
        stepId: step.stepId,
        stepNumber,
        valid: false,
        errorCode: 'missing-premises',
        message: `Step ${stepNumber} applies ${PROOF_INFERENCE_RULES[step.ruleId].label}, which requires citing ${neededCount} valid supporting premise${neededCount === 1 ? '' : 's'} from Givens or earlier proved steps.`,
      });
      continue;
    }

    // Valid step!
    validStepCanonicalById.set(step.stepId, norm);
    if (goalNorms.has(norm)) {
      conclusionReached = true;
    }
    stepDiagnostics.push({
      stepId: step.stepId,
      stepNumber,
      valid: true,
      message: `Step ${stepNumber} is logically valid.`,
    });
  }

  const allStepsValid =
    stepDiagnostics.length > 0 && stepDiagnostics.every((diag) => diag.valid);

  // Also ensure every step after first invalid step shows downstream warnings cleanly
  const isCompleteProof = allStepsValid && conclusionReached;

  let summaryMessage = '';
  if (userSteps.length === 0) {
    summaryMessage = 'Add proof steps linking the Givens to the target conclusion.';
  } else if (isCompleteProof) {
    summaryMessage = 'Complete, logically valid proof! Every step is justified from Givens and theorems.';
  } else if (allStepsValid && !conclusionReached) {
    summaryMessage = `All ${userSteps.length} step(s) so far are valid, but you have not proved the target conclusion (${puzzle.goalStatement}) yet.`;
  } else {
    const firstErr = stepDiagnostics.find((d) => !d.valid);
    summaryMessage =
      firstErr?.message ?? 'Review highlighted steps to fix missing premises or reasons.';
  }

  return {
    isCompleteProof,
    allStepsValid,
    conclusionReached,
    stepDiagnostics,
    summaryMessage,
  };
}

/**
 * Finds all downstream steps that cite `mutatedStepId` (directly or transitively)
 * so editing or removing an earlier step immediately alerts/clears dependent steps.
 */
export function findDownstreamDependentSteps(
  steps: ProofUserStep[],
  mutatedStepId: string
): string[] {
  const affected = new Set<string>([mutatedStepId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const s of steps) {
      if (!affected.has(s.stepId) && s.premiseIds.some((pid) => affected.has(pid))) {
        affected.add(s.stepId);
        changed = true;
      }
    }
  }
  affected.delete(mutatedStepId);
  return Array.from(affected);
}

/**
 * Cleans dangling step premise references after a step deletion and validates downstream state.
 */
export function removeStepAndRevalidate(
  puzzle: ProofPuzzleSpec,
  steps: ProofUserStep[],
  stepIdToRemove: string
): {
  nextSteps: ProofUserStep[];
  validation: ProofBuilderValidationResult;
} {
  const nextSteps = steps
    .filter((s) => s.stepId !== stepIdToRemove)
    .map((s) => ({
      ...s,
      premiseIds: s.premiseIds.filter((pid) => pid !== stepIdToRemove),
    }));
  return {
    nextSteps,
    validation: validateProofConstruction(puzzle, nextSteps),
  };
}

/**
 * Validates a proof-ordering sequence allowing ANY valid topological order
 * that respects all `dependsOn` prerequisites.
 */
export function validateProofSequenceOrder(
  items: ProofSequenceItem[],
  submittedIds: string[]
): {
  valid: boolean;
  message: string;
} {
  if (submittedIds.length !== items.length) {
    return {
      valid: false,
      message: `Include all ${items.length} proof steps in your sequence.`,
    };
  }
  const seen = new Set<string>();
  const itemById = new Map(items.map((item) => [item.id, item]));
  for (const id of submittedIds) {
    const item = itemById.get(id);
    if (!item || seen.has(id)) {
      return {
        valid: false,
        message: 'Sequence contains an unrecognized or duplicate proof step.',
      };
    }
    const missingDep = item.dependsOn.find((depId) => !seen.has(depId));
    if (missingDep) {
      const missingItem = itemById.get(missingDep);
      return {
        valid: false,
        message: `"${item.statement}" depends on "${missingItem?.statement ?? missingDep}", which must appear earlier.`,
      };
    }
    seen.add(id);
  }
  return {
    valid: true,
    message: 'Valid deductive ordering! Every step follows from earlier proved statements.',
  };
}

/**
 * Unified validator for all Stage 11 ProofQuestion input modes.
 */
export function validateProofQuestionAnswer(
  question: ProofQuestion,
  submittedAnswer: string
): {
  isCorrect: boolean;
  feedbackTitle: string;
  feedbackBody: string;
} {
  const trimmed = submittedAnswer.trim();
  if (!trimmed) {
    return {
      isCorrect: false,
      feedbackTitle: 'Select or build an answer first',
      feedbackBody: 'Choose an answer or build your two-column proof before checking.',
    };
  }

  if (question.inputMode === 'two-column-builder' && question.proofPuzzle) {
    let steps: ProofUserStep[] = [];
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        steps = parsed as ProofUserStep[];
      }
    } catch {
      return {
        isCorrect: false,
        feedbackTitle: 'Proof steps could not be read',
        feedbackBody: 'Add proof steps using the Statement, Reason, and Premise controls.',
      };
    }
    const res = validateProofConstruction(question.proofPuzzle, steps);
    if (res.isCompleteProof) {
      return {
        isCorrect: true,
        feedbackTitle: 'Valid mathematical proof!',
        feedbackBody: res.summaryMessage,
      };
    }
    return {
      isCorrect: false,
      feedbackTitle: 'Proof needs revision',
      feedbackBody: res.summaryMessage,
    };
  }

  if (question.inputMode === 'proof-sequence' && question.sequenceItems) {
    const ids = trimmed.split(',').map((s) => s.trim()).filter(Boolean);
    const res = validateProofSequenceOrder(question.sequenceItems, ids);
    return {
      isCorrect: res.valid,
      feedbackTitle: res.valid ? 'Logical sequence verified!' : 'Check step dependencies',
      feedbackBody: res.message,
    };
  }

  // multiple-choice, missing-step, flaw-detective
  const normalizedSubmitted = normalizeProofStatement(trimmed);
  const accepted = [question.correctValue, ...(question.acceptedValues ?? [])].map((v) =>
    normalizeProofStatement(v)
  );
  const isCorrect =
    trimmed === question.correctValue ||
    accepted.includes(normalizedSubmitted) ||
    (question.acceptedValues ?? []).includes(trimmed);

  if (isCorrect) {
    return {
      isCorrect: true,
      feedbackTitle: 'Correct reasoning!',
      feedbackBody: question.conceptExplanation,
    };
  }

  const misconception = question.misconceptionHints?.find((m) => m.triggerValue === trimmed);
  return {
    isCorrect: false,
    feedbackTitle: 'Not quite — check the proof logic',
    feedbackBody: misconception?.message ?? question.conceptExplanation,
  };
}
