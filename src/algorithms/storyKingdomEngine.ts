import { STORY_KINGDOM_PASSAGES, StoryPassage } from '../constants/storyKingdomPassages';
import type { DifficultyTier } from '../types/activity';
import type {
  StoryKingdomConceptId,
  StoryKingdomMiniGameId,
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

function getTierPassages(difficulty: DifficultyTier): StoryPassage[] {
  const filtered = STORY_KINGDOM_PASSAGES.filter((p) => p.difficulty === difficulty);
  return filtered.length > 0 ? filtered : STORY_KINGDOM_PASSAGES;
}

function levelForGame(miniGameId: StoryKingdomMiniGameId): {
  levelId: string;
  conceptId: StoryKingdomConceptId;
} {
  switch (miniGameId) {
    case 'detail-detective':
      return { levelId: 'sk-01-word-problem-map', conceptId: 'literal-detail-location' };
    case 'main-idea-quest':
      return { levelId: 'sk-02-main-idea-details', conceptId: 'main-idea-identification' };
    case 'story-sequencer':
      return { levelId: 'sk-02-main-idea-details', conceptId: 'chronological-sequencing' };
    case 'inference-explorer':
      return { levelId: 'sk-03-inference-character', conceptId: 'textual-inference' };
    case 'character-detective':
      return { levelId: 'sk-03-inference-character', conceptId: 'character-motivation' };
    case 'cause-effect-castle':
      return { levelId: 'sk-04-cause-fact-summary', conceptId: 'cause-effect-relations' };
    case 'fact-or-opinion':
      return { levelId: 'sk-04-cause-fact-summary', conceptId: 'fact-vs-opinion' };
    case 'summary-builder':
      return { levelId: 'sk-04-cause-fact-summary', conceptId: 'concise-summarization' };
  }
}

export function generateStoryKingdomQuestions(
  miniGameId: StoryKingdomMiniGameId,
  difficulty: DifficultyTier,
  seed: number,
  count = 4
): SupportiveQuestion[] {
  const { levelId, conceptId } = levelForGame(miniGameId);
  const pool = seededShuffle(getTierPassages(difficulty), seed);
  const questions: SupportiveQuestion[] = [];

  for (let i = 0; i < count; i += 1) {
    const passage = pool[i % pool.length];
    const qSeed = seed + i * 59;
    const passageRef = {
      passageId: passage.id,
      title: `${passage.title} (${passage.genre})`,
      paragraphs: passage.paragraphs,
      evidenceHighlight: passage.evidenceHighlight,
      vocabularyNotes: passage.vocabularyNotes,
    };

    if (miniGameId === 'story-sequencer') {
      const shuffled = seededShuffle(passage.sequenceEvents, qSeed + 5);
      if (shuffled.every((s, idx) => s.id === passage.sequenceEvents[idx].id)) {
        const tmp = shuffled[0];
        shuffled[0] = shuffled[1];
        shuffled[1] = tmp;
      }

      questions.push({
        id: `sk-${miniGameId}-${difficulty}-${passage.id}-${i}`,
        worldId: 'story-kingdom',
        levelId,
        domain: 'comprehension',
        conceptIds: ['chronological-sequencing'],
        primaryConceptId: 'chronological-sequencing',
        difficulty,
        miniGameId,
        educationalObjective: 'Order passage events strictly according to time and causal flow.',
        prompt: `Arrange the key events from "${passage.title}" in exact chronological order from earliest to final outcome:`,
        answerFormat: 'ordering',
        validationMethod: 'exact-sequence',
        validAnswers: [passage.sequenceEvents.map((e) => e.id).join('|')],
        orderedItems: shuffled,
        passageRef,
        hints: [
          `Start with the initial setup: "${passage.sequenceEvents[0].text}".`,
          `Notice the bridge evidence: ${passage.evidenceHighlight}`,
          `Exact order: ${passage.sequenceEvents.map((e, idx) => `${idx + 1}. ${e.text}`).join(' ')}`,
        ],
        workedSolution: passage.sequenceEvents.map((e, idx) => `${idx + 1}) ${e.text}`).join(' '),
        feedbackCorrect: 'Events placed in exact chronological order!',
        feedbackRetry: 'Re-read the passage side by side using Line Focus to check which action occurred first.',
        stimulusRef: passage.id,
        seed: qSeed,
      });
    } else if (miniGameId === 'fact-or-opinion') {
      questions.push({
        id: `sk-${miniGameId}-${difficulty}-${passage.id}-${i}`,
        worldId: 'story-kingdom',
        levelId,
        domain: 'comprehension',
        conceptIds: ['fact-vs-opinion'],
        primaryConceptId: 'fact-vs-opinion',
        difficulty,
        miniGameId,
        educationalObjective: 'Distinguish verifiable passage facts from evaluative opinions.',
        prompt: `Classify this statement about "${passage.title}": "${passage.factOpinionStatement}"`,
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: [passage.factOpinionAnswer],
        choices: [
          { value: 'Fact', label: 'Verifiable Fact (grounded in measurement or event)' },
          { value: 'Opinion', label: 'Opinion / Value Judgment (personal ranking or view)' },
        ],
        passageRef,
        hints: [
          'Ask: Can this statement be checked directly by observation, measurement, or the event log?',
          'Watch for personal value words ("smartest", "best", "prettier") that signal an opinion.',
          `${passage.factOpinionAnswer}: ${passage.factOpinionReason}`,
        ],
        workedSolution: `${passage.factOpinionAnswer} — ${passage.factOpinionReason}`,
        feedbackCorrect: `Right! ${passage.factOpinionReason}`,
        feedbackRetry: 'Check whether the sentence reports a verifiable measurement/event or an evaluative judgment.',
        stimulusRef: passage.id,
        seed: qSeed,
      });
    } else if (miniGameId === 'detail-detective') {
      const choices = seededShuffle([passage.literalAnswer, ...passage.literalDecoys], qSeed + 3);
      questions.push({
        id: `sk-${miniGameId}-${difficulty}-${passage.id}-${i}`,
        worldId: 'story-kingdom',
        levelId,
        domain: 'comprehension',
        conceptIds: ['literal-detail-location', 'passage-evidence-mapping'],
        primaryConceptId: 'literal-detail-location',
        difficulty,
        miniGameId,
        educationalObjective: 'Locate exact factual details from the passage text.',
        prompt: passage.literalPrompt,
        answerFormat: 'text-evidence',
        validationMethod: 'exact-value',
        validAnswers: [passage.literalAnswer],
        choices: choices.map((c) => ({ value: c, label: c })),
        passageRef,
        hints: [
          'Scan the paragraphs side by side for matching names, numbers, or objects.',
          `Relevant clue sentence: ${passage.evidenceHighlight}`,
          `Exact detail stated: ${passage.literalAnswer}.`,
        ],
        workedSolution: `The passage directly states: ${passage.literalAnswer}.`,
        feedbackCorrect: `Found it! "${passage.literalAnswer}" matches the exact text evidence.`,
        feedbackRetry: 'Toggle Line Focus on the passage above to verify the exact detail.',
        stimulusRef: passage.id,
        seed: qSeed,
      });
    } else if (miniGameId === 'main-idea-quest') {
      const choices = seededShuffle([passage.mainIdea, ...passage.mainIdeaDecoys], qSeed + 7);
      questions.push({
        id: `sk-${miniGameId}-${difficulty}-${passage.id}-${i}`,
        worldId: 'story-kingdom',
        levelId,
        domain: 'comprehension',
        conceptIds: ['main-idea-identification'],
        primaryConceptId: 'main-idea-identification',
        difficulty,
        miniGameId,
        educationalObjective: 'Identify the central main idea unifying all paragraphs.',
        prompt: `Which sentence best captures the MAIN IDEA of "${passage.title}"?`,
        answerFormat: 'text-evidence',
        validationMethod: 'exact-value',
        validAnswers: [passage.mainIdea],
        choices: choices.map((c) => ({ value: c, label: c })),
        passageRef,
        hints: [
          'Reject choices that contradict the text or cover only one tiny detail.',
          `Central clue: ${passage.evidenceHighlight}`,
          `Main idea: ${passage.mainIdea}`,
        ],
        workedSolution: `Main idea: ${passage.mainIdea}`,
        feedbackCorrect: 'Spot on! That captures the unifying message across every paragraph.',
        feedbackRetry: 'Check which statement connects all paragraphs cleanly without outside exaggeration.',
        stimulusRef: passage.id,
        seed: qSeed,
      });
    } else if (miniGameId === 'inference-explorer') {
      const choices = seededShuffle(
        [passage.inferenceAnswer, ...passage.inferenceDecoys],
        qSeed + 11
      );
      questions.push({
        id: `sk-${miniGameId}-${difficulty}-${passage.id}-${i}`,
        worldId: 'story-kingdom',
        levelId,
        domain: 'comprehension',
        conceptIds: ['textual-inference', 'passage-evidence-mapping'],
        primaryConceptId: 'textual-inference',
        difficulty,
        miniGameId,
        educationalObjective: 'Draw logical inferences strictly supported by passage clues.',
        prompt: passage.inferencePrompt,
        answerFormat: 'text-evidence',
        validationMethod: 'exact-value',
        validAnswers: [passage.inferenceAnswer],
        choices: choices.map((c) => ({ value: c, label: c })),
        passageRef,
        hints: [
          'Match your conclusion strictly to facts given in the passage—avoid wild guesses.',
          `Supporting evidence: ${passage.evidenceHighlight}`,
          `Supported inference: ${passage.inferenceAnswer}`,
        ],
        workedSolution: `Using passage clues (${passage.evidenceHighlight}), the supported inference is: ${passage.inferenceAnswer}`,
        feedbackCorrect: 'Well inferred! Every piece of logic stays grounded in the passage.',
        feedbackRetry: 'Look closely for the choice backed directly by clues in the text.',
        stimulusRef: passage.id,
        seed: qSeed,
      });
    } else if (miniGameId === 'character-detective') {
      const choices = seededShuffle(
        [passage.characterAnswer, ...passage.characterDecoys],
        qSeed + 13
      );
      questions.push({
        id: `sk-${miniGameId}-${difficulty}-${passage.id}-${i}`,
        worldId: 'story-kingdom',
        levelId,
        domain: 'comprehension',
        conceptIds: ['character-motivation'],
        primaryConceptId: 'character-motivation',
        difficulty,
        miniGameId,
        educationalObjective: 'Interpret character habits, motivations, and authorial choices from evidence.',
        prompt: passage.characterPrompt,
        answerFormat: 'text-evidence',
        validationMethod: 'exact-value',
        validAnswers: [passage.characterAnswer],
        choices: choices.map((c) => ({ value: c, label: c })),
        passageRef,
        hints: [
          'Focus on what choices or actions the people in the passage actually took.',
          `Anchor clue: ${passage.evidenceHighlight}`,
          passage.characterAnswer,
        ],
        workedSolution: `Actions in "${passage.title}" show: ${passage.characterAnswer}`,
        feedbackCorrect: 'Insightful reading! Character actions clearly support that conclusion.',
        feedbackRetry: 'Check what the people in the text actually did and why.',
        stimulusRef: passage.id,
        seed: qSeed,
      });
    } else if (miniGameId === 'cause-effect-castle') {
      const choices = seededShuffle(
        [passage.causeEffectAnswer, ...passage.causeEffectDecoys],
        qSeed + 17
      );
      questions.push({
        id: `sk-${miniGameId}-${difficulty}-${passage.id}-${i}`,
        worldId: 'story-kingdom',
        levelId,
        domain: 'comprehension',
        conceptIds: ['cause-effect-relations'],
        primaryConceptId: 'cause-effect-relations',
        difficulty,
        miniGameId,
        educationalObjective: 'Trace accurate cause-and-effect relationships in the text.',
        prompt: passage.causePrompt,
        answerFormat: 'text-evidence',
        validationMethod: 'exact-value',
        validAnswers: [passage.causeEffectAnswer],
        choices: choices.map((c) => ({ value: c, label: c })),
        passageRef,
        hints: [
          'Trace what directly triggered or produced the result described in the passage.',
          `Evidence clue: ${passage.evidenceHighlight}`,
          `Direct link: ${passage.causeEffectAnswer}`,
        ],
        workedSolution: `Causal chain: ${passage.causeEffectAnswer}`,
        feedbackCorrect: 'Causal link verified cleanly!',
        feedbackRetry: 'Check which outcome directly follows the stated conditions in the text.',
        stimulusRef: passage.id,
        seed: qSeed,
      });
    } else {
      // summary-builder
      const choices = seededShuffle([passage.summaryBest, ...passage.summaryDecoys], qSeed + 19);
      questions.push({
        id: `sk-${miniGameId}-${difficulty}-${passage.id}-${i}`,
        worldId: 'story-kingdom',
        levelId,
        domain: 'comprehension',
        conceptIds: [conceptId],
        primaryConceptId: 'concise-summarization',
        difficulty,
        miniGameId,
        educationalObjective: 'Select concise summaries preserving core meaning without injected opinions.',
        prompt: `Which option gives the cleanest objective SUMMARY of "${passage.title}"?`,
        answerFormat: 'text-evidence',
        validationMethod: 'exact-value',
        validAnswers: [passage.summaryBest],
        choices: choices.map((c) => ({ value: c, label: c })),
        passageRef,
        hints: [
          'Good summaries cover the main point and key outcome in plain, neutral language.',
          'Reject options that add outside personal opinions ("prettier", "most fun").',
          `Strong summary: ${passage.summaryBest}`,
        ],
        workedSolution: `Accurate summary: ${passage.summaryBest}`,
        feedbackCorrect: 'Crisp, neutral, and accurate summary!',
        feedbackRetry: 'Watch out for summaries containing outside opinions or trivial unrelated details.',
        stimulusRef: passage.id,
        seed: qSeed,
      });
    }
  }

  return questions;
}

export function generateStoryKingdomAssessment(
  levelId: string,
  mode: 'challenge' | 'boss-battle',
  seed: number
): SupportiveQuestion[] {
  const blueprint: { game: StoryKingdomMiniGameId; diff: DifficultyTier }[] =
    mode === 'boss-battle'
      ? [
          { game: 'detail-detective', diff: 'intermediate' },
          { game: 'main-idea-quest', diff: 'advanced' },
          { game: 'story-sequencer', diff: 'advanced' },
          { game: 'inference-explorer', diff: 'advanced' },
          { game: 'fact-or-opinion', diff: 'advanced' },
          { game: 'summary-builder', diff: 'advanced' },
        ]
      : levelId === 'sk-01-word-problem-map'
      ? [
          { game: 'detail-detective', diff: 'beginner' },
          { game: 'detail-detective', diff: 'beginner' },
          { game: 'main-idea-quest', diff: 'beginner' },
          { game: 'inference-explorer', diff: 'beginner' },
        ]
      : levelId === 'sk-02-main-idea-details'
      ? [
          { game: 'main-idea-quest', diff: 'beginner' },
          { game: 'story-sequencer', diff: 'beginner' },
          { game: 'main-idea-quest', diff: 'intermediate' },
          { game: 'detail-detective', diff: 'intermediate' },
        ]
      : levelId === 'sk-03-inference-character'
      ? [
          { game: 'inference-explorer', diff: 'intermediate' },
          { game: 'character-detective', diff: 'intermediate' },
          { game: 'inference-explorer', diff: 'intermediate' },
          { game: 'character-detective', diff: 'beginner' },
        ]
      : [
          { game: 'cause-effect-castle', diff: 'intermediate' },
          { game: 'fact-or-opinion', diff: 'intermediate' },
          { game: 'summary-builder', diff: 'intermediate' },
          { game: 'inference-explorer', diff: 'intermediate' },
        ];

  return blueprint.map((item, idx) => {
    const q = generateStoryKingdomQuestions(item.game, item.diff, seed + idx * 101, 1)[0];
    return {
      ...q,
      id: `sk-assess-${levelId}-${mode}-${idx}`,
      levelId,
      miniGameId: mode === 'boss-battle' ? 'world-boss' : 'world-challenge',
      primaryConceptId:
        mode === 'boss-battle' && idx === blueprint.length - 1
          ? 'chronicle-crown-synthesis'
          : q.primaryConceptId,
    };
  });
}
