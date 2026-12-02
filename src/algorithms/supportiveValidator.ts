import type { MisconceptionId } from '../types/adaptive';
import type { SupportiveDependencyNode, SupportiveQuestion } from '../types/supportive';

export interface SupportiveValidationResult {
  isCorrect: boolean;
  normalizedAnswer: string;
  partialRatio: number;
  feedback: string;
  detectedMisconceptionIds: MisconceptionId[];
}

export function normalizeTextAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function validateDagOrdering(
  nodes: SupportiveDependencyNode[],
  submittedOrderIds: string[]
): { valid: boolean; reason?: string; matchedDependenciesRatio: number } {
  if (nodes.length === 0) {
    return { valid: false, reason: 'No tasks are defined for this plan.', matchedDependenciesRatio: 0 };
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const uniqueSubmitted = Array.from(new Set(submittedOrderIds.filter((id) => nodeMap.has(id))));
  if (uniqueSubmitted.length !== nodes.length || submittedOrderIds.length !== nodes.length) {
    return {
      valid: false,
      reason: `Include all ${nodes.length} required steps exactly once in your plan.`,
      matchedDependenciesRatio: uniqueSubmitted.length / nodes.length,
    };
  }

  const indexMap = new Map<string, number>();
  uniqueSubmitted.forEach((id, idx) => indexMap.set(id, idx));

  let totalDeps = 0;
  let satisfiedDeps = 0;
  let firstViolation: string | undefined;

  for (const node of nodes) {
    const nodePos = indexMap.get(node.id) ?? -1;
    for (const depId of node.dependsOn) {
      totalDeps += 1;
      const depPos = indexMap.get(depId) ?? -1;
      if (depPos !== -1 && depPos < nodePos) {
        satisfiedDeps += 1;
      } else if (!firstViolation) {
        const depLabel = nodeMap.get(depId)?.label ?? depId;
        firstViolation = `Complete "${depLabel}" before starting "${node.label}".`;
      }
    }
  }

  const ratio = totalDeps === 0 ? 1 : satisfiedDeps / totalDeps;
  if (firstViolation) {
    return { valid: false, reason: firstViolation, matchedDependenciesRatio: ratio };
  }

  return { valid: true, matchedDependenciesRatio: 1 };
}

function parseListAnswer(raw: string): string[] {
  return raw
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);
}

export function validateSupportiveAnswer(
  question: SupportiveQuestion,
  rawAnswer: string
): SupportiveValidationResult {
  const trimmed = rawAnswer.trim();
  const normalized = normalizeTextAnswer(trimmed);

  if (!trimmed) {
    return {
      isCorrect: false,
      normalizedAnswer: '',
      partialRatio: 0,
      feedback: 'Select or enter an answer before checking.',
      detectedMisconceptionIds: [],
    };
  }

  switch (question.validationMethod) {
    case 'dag-topological': {
      const nodes = question.dependencyNodes ?? [];
      const submittedIds = parseListAnswer(trimmed);
      const check = validateDagOrdering(nodes, submittedIds);
      return {
        isCorrect: check.valid,
        normalizedAnswer: submittedIds.join('|'),
        partialRatio: check.matchedDependenciesRatio,
        feedback: check.valid
          ? question.feedbackCorrect
          : check.reason ?? question.feedbackRetry,
        detectedMisconceptionIds: check.valid ? [] : ['dependency-order-violation'],
      };
    }

    case 'exact-sequence': {
      const expectedParts = parseListAnswer(question.validAnswers[0] ?? '').map(normalizeTextAnswer);
      const submittedParts = parseListAnswer(trimmed).map(normalizeTextAnswer);
      const matches = expectedParts.filter((exp, idx) => submittedParts[idx] === exp).length;
      const isCorrect =
        submittedParts.length === expectedParts.length && matches === expectedParts.length;
      const alternateMatch = question.validAnswers
        .slice(1)
        .some((alt) => {
          const altParts = parseListAnswer(alt).map(normalizeTextAnswer);
          return (
            altParts.length === submittedParts.length &&
            altParts.every((p, idx) => submittedParts[idx] === p)
          );
        });
      const finalCorrect = isCorrect || alternateMatch;
      const misconceptions: MisconceptionId[] = [];
      if (!finalCorrect) {
        if (question.worldId === 'memory-valley') {
          misconceptions.push('sequence-order-reversal');
        } else if (question.worldId === 'focus-city') {
          misconceptions.push('dependency-order-violation');
        }
      }
      return {
        isCorrect: finalCorrect,
        normalizedAnswer: submittedParts.join('|'),
        partialRatio: finalCorrect
          ? 1
          : expectedParts.length > 0
          ? matches / expectedParts.length
          : 0,
        feedback: finalCorrect ? question.feedbackCorrect : question.feedbackRetry,
        detectedMisconceptionIds: misconceptions,
      };
    }

    case 'coordinate-set':
    case 'multi-select-set': {
      const expectedSet = new Set(
        parseListAnswer(question.validAnswers[0] ?? '').map(normalizeTextAnswer)
      );
      const submittedSet = new Set(parseListAnswer(trimmed).map(normalizeTextAnswer));
      let intersection = 0;
      for (const item of submittedSet) {
        if (expectedSet.has(item)) intersection += 1;
      }
      const isCorrect =
        submittedSet.size === expectedSet.size && intersection === expectedSet.size;
      const misconceptions: MisconceptionId[] = [];
      if (!isCorrect && question.primaryConceptId === 'relevant-info-filtering') {
        misconceptions.push('irrelevant-detail-selection');
      }
      return {
        isCorrect,
        normalizedAnswer: Array.from(submittedSet).sort().join('|'),
        partialRatio: expectedSet.size > 0 ? intersection / expectedSet.size : 0,
        feedback: isCorrect ? question.feedbackCorrect : question.feedbackRetry,
        detectedMisconceptionIds: misconceptions,
      };
    }

    case 'pair-matching': {
      const pairs = question.matchingPairs ?? [];
      const submittedPairs = parseListAnswer(trimmed);
      const submittedMap = new Map<string, string>();
      for (const entry of submittedPairs) {
        const [leftId, rightVal] = entry.split('=>');
        if (leftId && rightVal) {
          submittedMap.set(normalizeTextAnswer(leftId), normalizeTextAnswer(rightVal));
        }
      }
      let matched = 0;
      for (const pair of pairs) {
        if (submittedMap.get(normalizeTextAnswer(pair.id)) === normalizeTextAnswer(pair.right)) {
          matched += 1;
        }
      }
      const isCorrect = pairs.length > 0 && matched === pairs.length;
      return {
        isCorrect,
        normalizedAnswer: submittedPairs.sort().join('|'),
        partialRatio: pairs.length > 0 ? matched / pairs.length : 0,
        feedback: isCorrect ? question.feedbackCorrect : question.feedbackRetry,
        detectedMisconceptionIds: [],
      };
    }

    case 'accepted-set':
    case 'exact-value':
    default: {
      const accepted = question.validAnswers.map(normalizeTextAnswer);
      const collapsed =
        question.answerFormat === 'word-construction'
          ? normalizeTextAnswer(trimmed.replace(/\|/g, ''))
          : normalized;
      const isCorrect = accepted.includes(normalized) || accepted.includes(collapsed);
      const misconceptions: MisconceptionId[] = [];
      if (!isCorrect) {
        if (question.primaryConceptId === 'phoneme-segmentation') {
          misconceptions.push('letter-vs-phoneme-count-confusion');
        } else if (question.primaryConceptId === 'rhyme-discrimination') {
          misconceptions.push('spelling-over-sound-rhyme');
        } else if (question.primaryConceptId === 'homophones-usage') {
          misconceptions.push('homophone-context-swap');
        } else if (
          question.primaryConceptId === 'greek-latin-roots' ||
          question.primaryConceptId === 'affixes-prefixes-suffixes'
        ) {
          misconceptions.push('affix-root-meaning-mixup');
        } else if (question.primaryConceptId === 'textual-inference') {
          misconceptions.push('unsupported-passage-inference');
        } else if (question.primaryConceptId === 'fact-vs-opinion') {
          misconceptions.push('fact-opinion-blur');
        }
      }
      return {
        isCorrect,
        normalizedAnswer: collapsed,
        partialRatio: isCorrect ? 1 : 0,
        feedback: isCorrect ? question.feedbackCorrect : question.feedbackRetry,
        detectedMisconceptionIds: misconceptions,
      };
    }
  }
}

export function validateQuestionIntegrity(question: SupportiveQuestion): string[] {
  const issues: string[] = [];
  if (!question.id.trim()) issues.push('Missing question id');
  if (!question.prompt.trim()) issues.push('Missing prompt');
  if (question.conceptIds.length === 0) issues.push('Missing conceptIds');
  if (!question.workedSolution.trim()) issues.push('Missing workedSolution');

  if (question.answerFormat === 'task-dag-plan') {
    const nodes = question.dependencyNodes ?? [];
    if (nodes.length < 2) {
      issues.push('DAG planning question needs at least 2 nodes');
    }
  } else if (question.validationMethod === 'pair-matching') {
    if ((question.matchingPairs ?? []).length < 2) {
      issues.push('Matching question needs at least 2 pairs');
    }
  } else if (question.validAnswers.length === 0) {
    issues.push('Missing validAnswers');
  }

  if (question.choices && question.choices.length > 0) {
    const seen = new Set<string>();
    for (const c of question.choices) {
      const key = normalizeTextAnswer(c.value);
      if (seen.has(key)) {
        issues.push(`Duplicate choice option value: ${c.value}`);
      }
      seen.add(key);
    }
    if (question.validationMethod === 'exact-value' || question.validationMethod === 'accepted-set') {
      const hasValidChoice = question.validAnswers.some((v) => seen.has(normalizeTextAnswer(v)));
      if (!hasValidChoice) {
        issues.push(`Valid answer not present in choices for ${question.id}`);
      }
    }
  }

  return issues;
}
