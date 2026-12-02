import {
  FOCUS_CITY_CHECKPOINT_SCENARIOS,
  FOCUS_CITY_DAG_SCENARIOS,
  FOCUS_CITY_INSTRUCTION_SCENARIOS,
  FOCUS_CITY_ORGANIZATION_SETS,
  FOCUS_CITY_RELEVANT_INFO_SCENARIOS,
  FOCUS_CITY_RULE_SWITCH_ITEMS,
} from '../constants/focusCityContent';
import type { DifficultyTier } from '../types/activity';
import type {
  FocusCityConceptId,
  FocusCityMiniGameId,
  SupportiveQuestion,
} from '../types/supportive';

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = Math.abs(seed) + 1;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function getByDifficulty<T extends { difficulty: DifficultyTier }>(
  items: T[],
  difficulty: DifficultyTier
): T[] {
  const exact = items.filter((item) => item.difficulty === difficulty);
  return exact.length > 0 ? exact : items;
}

function makeDagQuestion(
  scenario: (typeof FOCUS_CITY_DAG_SCENARIOS)[number],
  miniGameId: FocusCityMiniGameId | 'world-challenge' | 'world-boss',
  difficulty: DifficultyTier,
  seed: number,
  idx: number
): SupportiveQuestion {
  return {
    id: `fc-${miniGameId}-${difficulty}-${scenario.id}-${idx}`,
    worldId: 'focus-city',
    levelId: scenario.levelId,
    domain: 'executive-function',
    conceptIds: [scenario.conceptId],
    primaryConceptId: scenario.conceptId,
    difficulty,
    miniGameId,
    educationalObjective: scenario.objective,
    prompt: scenario.prompt,
    answerFormat: 'task-dag-plan',
    validationMethod: 'dag-topological',
    validAnswers: [scenario.canonicalOrder.join('|')],
    dependencyNodes: seededShuffle(scenario.nodes, seed + 13),
    hints: scenario.hints,
    workedSolution: scenario.workedSolution,
    feedbackCorrect: 'Valid plan! All dependencies and deadlines are respected.',
    feedbackRetry:
      'Review "Requires first" labels on any step that started before its prerequisite finished.',
    stimulusRef: scenario.id,
    seed,
  };
}

export function generateFocusCityQuestions(
  miniGameId: FocusCityMiniGameId,
  difficulty: DifficultyTier,
  seed: number,
  count = 4
): SupportiveQuestion[] {
  const questions: SupportiveQuestion[] = [];

  if (
    miniGameId === 'task-planner' ||
    miniGameId === 'priority-puzzle' ||
    miniGameId === 'goal-builder'
  ) {
    const gameFiltered = FOCUS_CITY_DAG_SCENARIOS.filter((s) => s.miniGameId === miniGameId);
    const tierFiltered = getByDifficulty(gameFiltered, difficulty);
    const fallbackPool =
      tierFiltered.length > 0
        ? tierFiltered
        : getByDifficulty(FOCUS_CITY_DAG_SCENARIOS, difficulty);
    const pool = seededShuffle(fallbackPool, seed);
    for (let i = 0; i < count; i += 1) {
      const scenario = pool[i % pool.length];
      questions.push(makeDagQuestion(scenario, miniGameId, difficulty, seed + i * 37, i));
    }
    return questions;
  }

  if (miniGameId === 'rule-switch') {
    const pool = seededShuffle(getByDifficulty(FOCUS_CITY_RULE_SWITCH_ITEMS, difficulty), seed);
    for (let i = 0; i < count; i += 1) {
      const item = pool[i % pool.length];
      const qSeed = seed + i * 41;
      questions.push({
        id: `fc-rule-switch-${difficulty}-${item.id}-${i}`,
        worldId: 'focus-city',
        levelId: 'fc-01-impulse-gate',
        domain: 'executive-function',
        conceptIds: ['rule-switching-flexibility'],
        primaryConceptId: 'rule-switching-flexibility',
        difficulty,
        miniGameId,
        educationalObjective: 'Read the active rule announcement and apply it accurately.',
        activeRuleLabel: item.activeRuleLabel,
        prompt: item.prompt,
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: [item.validAnswer],
        choices: seededShuffle(item.choices, qSeed + 7),
        hints: item.hints,
        workedSolution: item.workedSolution,
        feedbackCorrect: 'Clean switch! You followed the announced rule banner.',
        feedbackRetry: 'Check the Active Rule Notice above before making your selection.',
        stimulusRef: item.id,
        seed: qSeed,
      });
    }
    return questions;
  }

  if (miniGameId === 'relevant-info-detective') {
    const pool = seededShuffle(
      getByDifficulty(FOCUS_CITY_RELEVANT_INFO_SCENARIOS, difficulty),
      seed
    );
    for (let i = 0; i < count; i += 1) {
      const item = pool[i % pool.length];
      const qSeed = seed + i * 43;
      questions.push({
        id: `fc-relevant-info-${difficulty}-${item.id}-${i}`,
        worldId: 'focus-city',
        levelId: 'fc-01-impulse-gate',
        domain: 'executive-function',
        conceptIds: ['relevant-info-filtering'],
        primaryConceptId: 'relevant-info-filtering',
        difficulty,
        miniGameId,
        educationalObjective: 'Filter essential task variables from background distractors.',
        contextSentence: item.contextSentence,
        prompt: item.prompt,
        answerFormat: 'multi-select',
        validationMethod: 'multi-select-set',
        validAnswers: [item.requiredValues.join('|')],
        choices: seededShuffle(item.choices, qSeed + 9),
        hints: item.hints,
        workedSolution: item.workedSolution,
        feedbackCorrect: 'Sharp filtering! Only the essential variables are selected.',
        feedbackRetry: 'Check whether any selected item is just background scenery or color.',
        stimulusRef: item.id,
        seed: qSeed,
      });
    }
    return questions;
  }

  if (miniGameId === 'instruction-navigator') {
    const pool = seededShuffle(
      getByDifficulty(FOCUS_CITY_INSTRUCTION_SCENARIOS, difficulty),
      seed
    );
    for (let i = 0; i < count; i += 1) {
      const item = pool[i % pool.length];
      const qSeed = seed + i * 47;
      const shuffled = seededShuffle(item.orderedSteps, qSeed + 5);
      if (shuffled.every((s, idx) => s.id === item.orderedSteps[idx].id)) {
        const tmp = shuffled[0];
        shuffled[0] = shuffled[1];
        shuffled[1] = tmp;
      }
      questions.push({
        id: `fc-instruction-nav-${difficulty}-${item.id}-${i}`,
        worldId: 'focus-city',
        levelId: 'fc-03-instruction-filtering',
        domain: 'executive-function',
        conceptIds: ['multistep-instruction-following'],
        primaryConceptId: 'multistep-instruction-following',
        difficulty,
        miniGameId,
        educationalObjective: 'Order multistep directions accurately without skipping clauses.',
        prompt: item.prompt,
        answerFormat: 'ordering',
        validationMethod: 'exact-sequence',
        validAnswers: [item.orderedSteps.map((s) => s.id).join('|')],
        orderedItems: shuffled,
        hints: item.hints,
        workedSolution: item.workedSolution,
        feedbackCorrect: 'Every instruction step is in exact sequence!',
        feedbackRetry: 'Re-read the numbered steps in the prompt and compare first and last steps.',
        stimulusRef: item.id,
        seed: qSeed,
      });
    }
    return questions;
  }

  if (miniGameId === 'organization-workshop') {
    const pool = seededShuffle(getByDifficulty(FOCUS_CITY_ORGANIZATION_SETS, difficulty), seed);
    for (let i = 0; i < count; i += 1) {
      const item = pool[i % pool.length];
      const qSeed = seed + i * 53;
      questions.push({
        id: `fc-organization-${difficulty}-${item.id}-${i}`,
        worldId: 'focus-city',
        levelId: 'fc-03-instruction-filtering',
        domain: 'executive-function',
        conceptIds: ['information-categorization'],
        primaryConceptId: 'information-categorization',
        difficulty,
        miniGameId,
        educationalObjective: 'Organize supplies, files, and steps into functional categories.',
        prompt: item.prompt,
        answerFormat: 'matching',
        validationMethod: 'pair-matching',
        validAnswers: [item.pairs.map((p) => `${p.id}=>${p.right}`).join('|')],
        matchingPairs: seededShuffle(item.pairs, qSeed + 11),
        hints: item.hints,
        workedSolution: item.workedSolution,
        feedbackCorrect: 'Clean organization—every item sits in its functional home.',
        feedbackRetry: 'Match each item to the workspace or folder where it is actually used.',
        stimulusRef: item.id,
        seed: qSeed,
      });
    }
    return questions;
  }

  // checkpoint-challenge
  const pool = seededShuffle(getByDifficulty(FOCUS_CITY_CHECKPOINT_SCENARIOS, difficulty), seed);
  for (let i = 0; i < count; i += 1) {
    const item = pool[i % pool.length];
    const qSeed = seed + i * 59;
    questions.push({
      id: `fc-checkpoint-${difficulty}-${item.id}-${i}`,
      worldId: 'focus-city',
      levelId: 'fc-04-goal-organization',
      domain: 'executive-function',
      conceptIds: ['self-checking-review'],
      primaryConceptId: 'self-checking-review',
      difficulty,
      miniGameId: 'checkpoint-challenge',
      educationalObjective: 'Inspect draft solutions to catch missing constraints or unit errors.',
      prompt: item.prompt,
      answerFormat: 'multiple-choice',
      validationMethod: 'exact-value',
      validAnswers: [item.validAnswer],
      choices: seededShuffle(item.choices, qSeed + 17),
      hints: item.hints,
      workedSolution: item.workedSolution,
      feedbackCorrect: 'Great pre-submission catch!',
      feedbackRetry: 'Check units, prompt requirements, and theorem premises calmly.',
      stimulusRef: item.id,
      seed: qSeed,
    });
  }
  return questions;
}

export function generateFocusCityAssessment(
  levelId: string,
  mode: 'challenge' | 'boss-battle',
  seed: number
): SupportiveQuestion[] {
  const tag = mode === 'boss-battle' ? 'world-boss' : 'world-challenge';
  let picked: SupportiveQuestion[];

  if (mode === 'boss-battle' || levelId === 'fc-05-observatory-capstone') {
    picked = [
      generateFocusCityQuestions('rule-switch', 'advanced', seed + 1, 1)[0],
      generateFocusCityQuestions('relevant-info-detective', 'intermediate', seed + 2, 1)[0],
      generateFocusCityQuestions('priority-puzzle', 'advanced', seed + 3, 1)[0],
      generateFocusCityQuestions('instruction-navigator', 'intermediate', seed + 4, 1)[0],
      generateFocusCityQuestions('organization-workshop', 'advanced', seed + 5, 1)[0],
      generateFocusCityQuestions('checkpoint-challenge', 'advanced', seed + 6, 1)[0],
    ];
  } else if (levelId === 'fc-01-impulse-gate') {
    picked = [
      ...generateFocusCityQuestions('rule-switch', 'beginner', seed + 1, 2),
      ...generateFocusCityQuestions('relevant-info-detective', 'beginner', seed + 2, 2),
    ];
  } else if (levelId === 'fc-02-task-planning') {
    picked = [
      ...generateFocusCityQuestions('task-planner', 'intermediate', seed + 1, 2),
      ...generateFocusCityQuestions('priority-puzzle', 'intermediate', seed + 2, 2),
    ];
  } else if (levelId === 'fc-03-instruction-filtering') {
    picked = [
      ...generateFocusCityQuestions('instruction-navigator', 'intermediate', seed + 1, 2),
      ...generateFocusCityQuestions('organization-workshop', 'intermediate', seed + 2, 2),
    ];
  } else {
    picked = [
      ...generateFocusCityQuestions('goal-builder', 'intermediate', seed + 1, 2),
      ...generateFocusCityQuestions('checkpoint-challenge', 'intermediate', seed + 2, 2),
    ];
  }

  return picked.map((q, idx) => ({
    ...q,
    id: `${levelId}-${tag}-${idx}-${seed}`,
    levelId,
    miniGameId: tag,
    conceptIds:
      mode === 'boss-battle'
        ? ([...q.conceptIds, 'observatory-capstone-synthesis'] as FocusCityConceptId[])
        : q.conceptIds,
  }));
}
