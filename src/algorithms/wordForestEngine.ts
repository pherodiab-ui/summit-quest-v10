import { WORD_REPAIR_ITEMS } from '../constants/wordForestContent';
import { WORD_FOREST_ENTRIES, WordForestEntry } from '../constants/wordForestDataset';
import type { DifficultyTier } from '../types/activity';
import type {
  SupportiveQuestion,
  WordForestConceptId,
  WordForestMiniGameId,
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

function getTierPool(
  entries: WordForestEntry[],
  difficulty: DifficultyTier
): WordForestEntry[] {
  const exact = entries.filter((e) => e.difficulty === difficulty);
  if (exact.length >= 4) return exact;
  return entries;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function maskWordInSentence(sentence: string, word: string): string {
  const regex = new RegExp(`\\b${escapeRegExp(word)}\\b`, 'gi');
  if (regex.test(sentence)) {
    return sentence.replace(regex, '_____');
  }
  return sentence;
}

function sentenceContainsWord(sentence: string, word: string): boolean {
  const regex = new RegExp(`\\b${escapeRegExp(word)}\\b`, 'i');
  return regex.test(sentence);
}

function levelForGame(miniGameId: WordForestMiniGameId): {
  levelId: string;
  conceptId: WordForestConceptId;
} {
  switch (miniGameId) {
    case 'word-builder':
      return { levelId: 'wf-01-geometry-roots', conceptId: 'compound-word-structure' };
    case 'spelling-trail':
      return { levelId: 'wf-02-fluency-trails', conceptId: 'english-spelling-patterns' };
    case 'vocabulary-explorer':
      return { levelId: 'wf-01-geometry-roots', conceptId: 'context-vocabulary' };
    case 'prefix-suffix-workshop':
      return { levelId: 'wf-03-spelling-patterns', conceptId: 'affixes-prefixes-suffixes' };
    case 'synonym-antonym-quest':
      return { levelId: 'wf-02-fluency-trails', conceptId: 'synonyms-antonyms-nuance' };
    case 'homophone-detective':
      return { levelId: 'wf-04-homophones-context', conceptId: 'homophones-usage' };
    case 'context-clues':
      return { levelId: 'wf-04-homophones-context', conceptId: 'context-vocabulary' };
    case 'word-repair':
      return { levelId: 'wf-03-spelling-patterns', conceptId: 'orthographic-repair' };
  }
}

export function generateWordForestQuestions(
  miniGameId: WordForestMiniGameId,
  difficulty: DifficultyTier,
  seed: number,
  count = 4
): SupportiveQuestion[] {
  const { levelId, conceptId } = levelForGame(miniGameId);
  const questions: SupportiveQuestion[] = [];

  if (miniGameId === 'word-builder') {
    const buildable = WORD_FOREST_ENTRIES.filter(
      (e) =>
        e.syllables.length >= 2 &&
        e.syllables.join('').toLowerCase() === e.word.toLowerCase()
    );
    const pool = seededShuffle(getTierPool(buildable, difficulty), seed);

    for (let i = 0; i < count; i += 1) {
      const entry = pool[i % pool.length];
      const qSeed = seed + i * 29;
      const decoyPool = seededShuffle(
        ['pre', 'un', 'tion', 'able', 'ment', 're', 'sub', 'ly', 'ous'].filter(
          (d) => !entry.syllables.includes(d)
        ),
        qSeed
      ).slice(0, 2);
      const tileBank = seededShuffle([...entry.syllables, ...decoyPool], qSeed + 5);

      questions.push({
        id: `wf-${miniGameId}-${difficulty}-${entry.id}-${i}`,
        worldId: 'word-forest',
        levelId,
        domain: 'literacy',
        conceptIds: [conceptId, 'english-spelling-patterns'],
        primaryConceptId: conceptId,
        difficulty,
        miniGameId,
        educationalObjective: 'Construct multi-syllable academic words from syllable chunks.',
        prompt: `Build the word meaning: "${entry.definition}"`,
        speakableText: `${entry.definition} Build the matching word.`,
        answerFormat: 'word-construction',
        validationMethod: 'accepted-set',
        validAnswers: [entry.word, ...(entry.spellingVariants ?? [])],
        tileBank,
        contextSentence: `Clue pattern: ${entry.spellingPattern}`,
        hints: [
          `This ${entry.pos} has ${entry.syllables.length} syllable chunks.`,
          `First syllable starts with "${entry.syllables[0]}". Example: ${maskWordInSentence(
            entry.exampleSentence,
            entry.word
          )}`,
          `Join chunks in order: ${entry.syllables.join(' + ')} -> ${entry.word}.`,
        ],
        workedSolution: `${entry.syllables.join(' + ')} forms "${entry.word}" (${entry.spellingPattern}).`,
        feedbackCorrect: `Built cleanly! "${entry.word}" = ${entry.syllables.join(' · ')}.`,
        feedbackRetry: `Check the order of the ${entry.syllables.length} chunks matching "${entry.word}".`,
        stimulusRef: entry.id,
        seed: qSeed,
      });
    }
    return questions;
  }

  if (miniGameId === 'spelling-trail') {
    const variantFirst = WORD_FOREST_ENTRIES.filter((e) => (e.spellingVariants?.length ?? 0) > 0);
    const basePool = getTierPool(WORD_FOREST_ENTRIES, difficulty);
    const combinedPool = seededShuffle(
      [...variantFirst.slice(0, 3), ...basePool],
      seed
    );
    const seen = new Set<string>();
    const uniquePool = combinedPool.filter((e) => {
      if (seen.has(e.id)) return false;
      seen.add(e.id);
      return true;
    });

    for (let i = 0; i < count; i += 1) {
      const entry = uniquePool[i % uniquePool.length];
      const qSeed = seed + i * 41;
      const validAnswers = [entry.word, ...(entry.spellingVariants ?? [])];

      questions.push({
        id: `wf-${miniGameId}-${difficulty}-${entry.id}-${i}`,
        worldId: 'word-forest',
        levelId,
        domain: 'literacy',
        conceptIds: ['english-spelling-patterns'],
        primaryConceptId: 'english-spelling-patterns',
        difficulty,
        miniGameId,
        educationalObjective: 'Spell Grade 8 vocabulary accurately (accepting US & UK variants).',
        prompt: `Type the word matching this definition: "${entry.definition}"`,
        speakableText: `${entry.word}. Definition: ${entry.definition}`,
        answerFormat: 'typed-input',
        validationMethod: 'accepted-set',
        validAnswers,
        contextSentence: `Context: ${maskWordInSentence(entry.exampleSentence, entry.word)}`,
        hints: [
          `Part of speech: ${entry.pos}. Pattern: ${entry.spellingPattern}.`,
          `Starts with "${entry.word.slice(0, 2)}" and has ${entry.syllables.length} syllables (${entry.syllables[0]}...).`,
          `Target spelling: ${entry.word}${
            entry.spellingVariants?.length ? ` (or ${entry.spellingVariants.join(', ')})` : ''
          }.`,
        ],
        workedSolution: `${entry.word} (${entry.syllables.join(' · ')}) — ${entry.spellingPattern}.`,
        feedbackCorrect: `Exact spelling! ${entry.word} follows ${entry.spellingPattern}.`,
        feedbackRetry: `Inspect the syllables (${entry.syllables.join(' · ')}) and pattern clue: ${entry.spellingPattern}.`,
        stimulusRef: entry.id,
        seed: qSeed,
      });
    }
    return questions;
  }

  if (miniGameId === 'vocabulary-explorer') {
    const pool = seededShuffle(getTierPool(WORD_FOREST_ENTRIES, difficulty), seed);
    for (let i = 0; i < count; i += 1) {
      const entry = pool[i % pool.length];
      const qSeed = seed + i * 43;
      const distractors = seededShuffle(
        WORD_FOREST_ENTRIES.filter((o) => o.id !== entry.id),
        qSeed
      )
        .slice(0, 3)
        .map((o) => o.definition);

      const choices = seededShuffle([entry.definition, ...distractors], qSeed + 3).map((def) => ({
        value: def,
        label: def,
      }));

      questions.push({
        id: `wf-${miniGameId}-${difficulty}-${entry.id}-${i}`,
        worldId: 'word-forest',
        levelId,
        domain: 'literacy',
        conceptIds: ['context-vocabulary', 'greek-latin-roots'],
        primaryConceptId: 'context-vocabulary',
        difficulty,
        miniGameId,
        educationalObjective: 'Identify accurate academic definitions in context.',
        prompt: `Which definition accurately matches the ${entry.pos} "${entry.word}"?`,
        speakableText: `${entry.word}. ${entry.exampleSentence}`,
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: [entry.definition],
        choices,
        contextSentence: entry.exampleSentence,
        hints: [
          `Morphology/spelling cue: ${entry.spellingPattern}.`,
          entry.prefix || entry.root
            ? `Check word parts: ${[entry.prefix, entry.root, entry.suffix].filter(Boolean).join(' + ')}.`
            : `Re-read the example sentence carefully for role clues.`,
          `Meaning: ${entry.definition}`,
        ],
        workedSolution: `"${entry.word}" (${entry.pos}) means: ${entry.definition}`,
        feedbackCorrect: `Spot on! "${entry.word}" fits cleanly in ${entry.domainTopic} contexts.`,
        feedbackRetry: `Check how "${entry.word}" acts inside the example sentence.`,
        stimulusRef: entry.id,
        seed: qSeed,
      });
    }
    return questions;
  }

  if (miniGameId === 'prefix-suffix-workshop') {
    const morphPool = WORD_FOREST_ENTRIES.filter((e) => Boolean(e.prefix || e.root));
    const pool = seededShuffle(getTierPool(morphPool, difficulty), seed);

    for (let i = 0; i < count; i += 1) {
      const entry = pool[i % pool.length];
      const qSeed = seed + i * 53;
      const sameRootRelatives = WORD_FOREST_ENTRIES.filter(
        (other) =>
          other.id !== entry.id &&
          ((entry.prefix && other.prefix === entry.prefix) ||
            (entry.root && other.root === entry.root))
      );
      const correctWord = sameRootRelatives[0]?.word ?? entry.word;
      const targetPart =
        entry.root && sameRootRelatives[0]?.root === entry.root
          ? `root "${entry.root}"`
          : `prefix "${entry.prefix}"`;

      const distractors = seededShuffle(
        WORD_FOREST_ENTRIES.filter(
          (o) =>
            o.word !== entry.word &&
            o.word !== correctWord &&
            o.prefix !== entry.prefix &&
            o.root !== entry.root
        ),
        qSeed
      )
        .slice(0, 3)
        .map((o) => o.word);

      const choices = seededShuffle([correctWord, ...distractors], qSeed + 9).map((w) => ({
        value: w,
        label: w,
      }));

      questions.push({
        id: `wf-${miniGameId}-${difficulty}-${entry.id}-${i}`,
        worldId: 'word-forest',
        levelId: 'wf-03-spelling-patterns',
        domain: 'literacy',
        conceptIds: ['affixes-prefixes-suffixes', 'greek-latin-roots'],
        primaryConceptId: 'affixes-prefixes-suffixes',
        difficulty,
        miniGameId,
        educationalObjective: 'Recognize shared Greek/Latin roots and prefixes across word families.',
        prompt: `Which word shares the same ${targetPart} family as "${entry.word}"?`,
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: [correctWord],
        choices,
        contextSentence: `${entry.word} pattern: ${entry.spellingPattern}`,
        hints: [
          `Break "${entry.word}" apart: ${entry.spellingPattern}.`,
          `Look carefully for the chunk "${(entry.root && sameRootRelatives[0]?.root === entry.root ? entry.root : entry.prefix ?? '').replace(/-/g, '')}".`,
          `"${correctWord}" belongs to the same ${targetPart} family.`,
        ],
        workedSolution: `Both "${entry.word}" and "${correctWord}" share the ${targetPart}.`,
        feedbackCorrect: `Morpheme match! "${entry.word}" and "${correctWord}" share the ${targetPart}.`,
        feedbackRetry: `Inspect the shared letter chunk inside "${entry.word}" (${entry.spellingPattern}).`,
        stimulusRef: entry.id,
        seed: qSeed,
      });
    }
    return questions;
  }

  if (miniGameId === 'synonym-antonym-quest') {
    const lexicalPool = WORD_FOREST_ENTRIES.filter(
      (e) => (e.synonyms?.length ?? 0) > 0 || (e.antonyms?.length ?? 0) > 0
    );
    const pool = seededShuffle(getTierPool(lexicalPool, difficulty), seed);

    for (let i = 0; i < count; i += 1) {
      const entry = pool[i % pool.length];
      const qSeed = seed + i * 61;
      const askAntonym =
        (entry.antonyms?.length ?? 0) > 0 && (i % 2 === 1 || !(entry.synonyms?.length ?? 0));
      const answerWord = askAntonym ? entry.antonyms![0] : entry.synonyms![0];

      const distractorWords = seededShuffle(
        WORD_FOREST_ENTRIES.filter(
          (o) =>
            o.word !== entry.word &&
            o.word !== answerWord &&
            !entry.synonyms?.includes(o.word) &&
            !entry.antonyms?.includes(o.word)
        ),
        qSeed
      )
        .slice(0, 3)
        .map((o) => o.word);

      const choices = seededShuffle([answerWord, ...distractorWords], qSeed + 11).map((w) => ({
        value: w,
        label: w,
      }));

      questions.push({
        id: `wf-${miniGameId}-${difficulty}-${entry.id}-${i}`,
        worldId: 'word-forest',
        levelId: 'wf-02-fluency-trails',
        domain: 'literacy',
        conceptIds: ['synonyms-antonyms-nuance'],
        primaryConceptId: 'synonyms-antonyms-nuance',
        difficulty,
        miniGameId,
        educationalObjective: askAntonym
          ? 'Identify accurate antonyms matching word nuance.'
          : 'Identify accurate synonyms matching word nuance.',
        prompt: askAntonym
          ? `Which option is the clearest ANTONYM (opposite) of "${entry.word}"?`
          : `Which option is the closest SYNONYM (similar meaning) for "${entry.word}"?`,
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: [answerWord],
        choices,
        contextSentence: `"${entry.word}": ${entry.definition}`,
        hints: [
          `Keep the meaning of "${entry.word}" in mind: ${entry.definition}`,
          askAntonym
            ? `Look for the choice with the direct opposite meaning.`
            : `Look for the choice closest in meaning and word role.`,
          `Best match: "${answerWord}".`,
        ],
        workedSolution: askAntonym
          ? `"${answerWord}" means the opposite of "${entry.word}".`
          : `"${answerWord}" aligns closely in meaning with "${entry.word}".`,
        feedbackCorrect: `Clean choice! "${answerWord}" is the accurate ${askAntonym ? 'antonym' : 'synonym'}.`,
        feedbackRetry: `Compare each choice against the meaning of "${entry.word}".`,
        stimulusRef: entry.id,
        seed: qSeed,
      });
    }
    return questions;
  }

  if (miniGameId === 'homophone-detective') {
    const homoPool = WORD_FOREST_ENTRIES.filter(
      (e) => (e.homophones?.length ?? 0) > 0 && sentenceContainsWord(e.exampleSentence, e.word)
    );
    const pool = seededShuffle(getTierPool(homoPool, difficulty), seed);

    for (let i = 0; i < count; i += 1) {
      const entry = pool[i % pool.length];
      const qSeed = seed + i * 67;
      const blankSentence = maskWordInSentence(entry.exampleSentence, entry.word);
      const rawOptions = Array.from(new Set([entry.word, ...(entry.homophones ?? [])]));
      const choices = seededShuffle(rawOptions, qSeed + 5).map((w) => ({
        value: w,
        label: w,
      }));

      questions.push({
        id: `wf-${miniGameId}-${difficulty}-${entry.id}-${i}`,
        worldId: 'word-forest',
        levelId: 'wf-04-homophones-context',
        domain: 'literacy',
        conceptIds: ['homophones-usage', 'context-vocabulary'],
        primaryConceptId: 'homophones-usage',
        difficulty,
        miniGameId,
        educationalObjective: 'Select the grammatically and semantically accurate homophone.',
        prompt: `Choose the correct homophone to complete the sentence: "${blankSentence}"`,
        speakableText: entry.exampleSentence,
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: [entry.word],
        choices,
        contextSentence: `Sentence meaning target: ${entry.definition}`,
        hints: [
          `Look at the part of speech needed (${entry.pos}).`,
          `Spelling cue: ${entry.spellingPattern}.`,
          `"${entry.word}" fits here because it means: ${entry.definition}`,
        ],
        workedSolution: `Use "${entry.word}" (${entry.pos}: ${entry.definition}).`,
        feedbackCorrect: `Well spotted! "${entry.word}" matches the sentence’s exact grammar and meaning.`,
        feedbackRetry: `Check the role needed here (${entry.pos}) and clue: ${entry.spellingPattern}.`,
        stimulusRef: entry.id,
        seed: qSeed,
      });
    }
    return questions;
  }

  if (miniGameId === 'context-clues') {
    const contextPool = WORD_FOREST_ENTRIES.filter((e) =>
      sentenceContainsWord(e.exampleSentence, e.word)
    );
    const pool = seededShuffle(getTierPool(contextPool, difficulty), seed);

    for (let i = 0; i < count; i += 1) {
      const entry = pool[i % pool.length];
      const qSeed = seed + i * 71;
      const blankSentence = maskWordInSentence(entry.exampleSentence, entry.word);
      const distractors = seededShuffle(
        WORD_FOREST_ENTRIES.filter(
          (o) => o.id !== entry.id && o.pos === entry.pos && !entry.synonyms?.includes(o.word)
        ),
        qSeed
      )
        .slice(0, 3)
        .map((o) => o.word);

      const choices = seededShuffle([entry.word, ...distractors], qSeed + 13).map((w) => ({
        value: w,
        label: w,
      }));

      questions.push({
        id: `wf-${miniGameId}-${difficulty}-${entry.id}-${i}`,
        worldId: 'word-forest',
        levelId: 'wf-04-homophones-context',
        domain: 'literacy',
        conceptIds: ['context-vocabulary'],
        primaryConceptId: 'context-vocabulary',
        difficulty,
        miniGameId,
        educationalObjective: 'Use surrounding sentence clues to select the fitting academic word.',
        prompt: `Which word fits the blank best in context: "${blankSentence}"`,
        speakableText: blankSentence.replace('_____', 'blank'),
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: [entry.word],
        choices,
        hints: [
          `Target meaning clue: ${entry.definition}`,
          `Look for a ${entry.pos} connected to ${entry.domainTopic}.`,
          `"${entry.word}" completes the thought accurately.`,
        ],
        workedSolution: `"${entry.word}" means "${entry.definition}", completing the sentence accurately.`,
        feedbackCorrect: `Great context reading! "${entry.word}" makes the whole sentence crisp.`,
        feedbackRetry: `Re-read the clues around the blank and match meaning: ${entry.definition}`,
        stimulusRef: entry.id,
        seed: qSeed,
      });
    }
    return questions;
  }

  // word-repair
  const tierRepairs = WORD_REPAIR_ITEMS.filter((item) => item.difficulty === difficulty);
  const repairPool = seededShuffle(
    tierRepairs.length >= 3 ? tierRepairs : WORD_REPAIR_ITEMS,
    seed
  );

  for (let i = 0; i < count; i += 1) {
    const item = repairPool[i % repairPool.length];
    const qSeed = seed + i * 79;
    questions.push({
      id: `wf-${miniGameId}-${difficulty}-${item.id}-${i}`,
      worldId: 'word-forest',
      levelId: 'wf-03-spelling-patterns',
      domain: 'literacy',
      conceptIds: ['orthographic-repair', 'english-spelling-patterns'],
      primaryConceptId: 'orthographic-repair',
      difficulty,
      miniGameId,
      educationalObjective: 'Repair common English double-letter, vowel, and suffix misspellings.',
      prompt: `Repair the bracketed word in: "${item.sentenceWithBlank}" — type the corrected spelling:`,
      answerFormat: 'typed-input',
      validationMethod: 'accepted-set',
      validAnswers: [item.correctWord, ...(item.variants ?? [])],
      contextSentence: `Needs repair: [${item.misspelledForm}]`,
      hints: [
        'Pronounce each syllable slowly to hear every vowel and consonant group.',
        item.ruleNote,
        `Repaired spelling: ${item.correctWord}.`,
      ],
      workedSolution: `Replace "${item.misspelledForm}" with "${item.correctWord}". ${item.ruleNote}`,
      feedbackCorrect: `Repaired! ${item.ruleNote}`,
      feedbackRetry: `Clue: ${item.ruleNote}`,
      stimulusRef: item.id,
      seed: qSeed,
    });
  }

  return questions;
}

export function generateWordForestAssessment(
  levelId: string,
  mode: 'challenge' | 'boss-battle',
  seed: number
): SupportiveQuestion[] {
  const tier: DifficultyTier =
    mode === 'boss-battle'
      ? 'advanced'
      : levelId === 'wf-01-geometry-roots' || levelId === 'wf-02-fluency-trails'
      ? 'beginner'
      : 'intermediate';

  const blueprint: { game: WordForestMiniGameId; diff: DifficultyTier }[] =
    mode === 'boss-battle'
      ? [
          { game: 'prefix-suffix-workshop', diff: 'intermediate' },
          { game: 'homophone-detective', diff: 'intermediate' },
          { game: 'word-repair', diff: 'advanced' },
          { game: 'context-clues', diff: 'advanced' },
          { game: 'spelling-trail', diff: 'advanced' },
          { game: 'synonym-antonym-quest', diff: 'intermediate' },
        ]
      : levelId === 'wf-01-geometry-roots'
      ? [
          { game: 'word-builder', diff: 'beginner' },
          { game: 'vocabulary-explorer', diff: 'beginner' },
          { game: 'prefix-suffix-workshop', diff: 'beginner' },
          { game: 'spelling-trail', diff: 'beginner' },
          { game: 'context-clues', diff: 'beginner' },
        ]
      : levelId === 'wf-02-fluency-trails'
      ? [
          { game: 'spelling-trail', diff: 'beginner' },
          { game: 'synonym-antonym-quest', diff: 'beginner' },
          { game: 'vocabulary-explorer', diff: 'intermediate' },
          { game: 'word-builder', diff: 'intermediate' },
          { game: 'context-clues', diff: 'intermediate' },
        ]
      : levelId === 'wf-03-spelling-patterns'
      ? [
          { game: 'prefix-suffix-workshop', diff: 'intermediate' },
          { game: 'word-repair', diff: 'intermediate' },
          { game: 'word-builder', diff: 'intermediate' },
          { game: 'spelling-trail', diff: 'intermediate' },
          { game: 'synonym-antonym-quest', diff: 'intermediate' },
        ]
      : [
          { game: 'homophone-detective', diff: tier },
          { game: 'context-clues', diff: tier },
          { game: 'word-repair', diff: tier },
          { game: 'synonym-antonym-quest', diff: tier },
          { game: 'spelling-trail', diff: tier },
        ];

  return blueprint.map((item, idx) => {
    const q = generateWordForestQuestions(item.game, item.diff, seed + idx * 97, 1)[0];
    return {
      ...q,
      id: `wf-assess-${levelId}-${mode}-${idx}`,
      levelId,
      miniGameId: mode === 'boss-battle' ? 'world-boss' : 'world-challenge',
      primaryConceptId:
        mode === 'boss-battle' && idx === blueprint.length - 1
          ? 'lexicon-synthesis'
          : q.primaryConceptId,
    };
  });
}
