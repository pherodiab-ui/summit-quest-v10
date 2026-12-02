import { SOUND_ISLAND_WORDS, SoundWordEntry } from '../constants/soundIslandContent';
import type { DifficultyTier } from '../types/activity';
import type { SoundIslandConceptId, SoundIslandMiniGameId, SupportiveQuestion } from '../types/supportive';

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

function getPoolByTier(difficulty: DifficultyTier): SoundWordEntry[] {
  const exact = SOUND_ISLAND_WORDS.filter((w) => w.difficulty === difficulty);
  if (exact.length >= 4) return exact;
  return SOUND_ISLAND_WORDS;
}

function levelForGame(miniGameId: SoundIslandMiniGameId): { levelId: string; conceptId: SoundIslandConceptId } {
  switch (miniGameId) {
    case 'syllable-sailor':
      return { levelId: 'si-01-syllables', conceptId: 'syllable-segmentation' };
    case 'sound-pattern-explorer':
      return { levelId: 'si-02-phoneme-patterns', conceptId: 'consonant-blends-digraphs' };
    case 'sound-match':
      return { levelId: 'si-03-rhymes-blends', conceptId: 'sound-letter-correspondence' };
    case 'rhyme-harbor':
      return { levelId: 'si-03-rhymes-blends', conceptId: 'rhyme-discrimination' };
    case 'blend-builder':
      return { levelId: 'si-04-phoneme-manipulation', conceptId: 'phoneme-blending' };
    case 'sound-splitter':
      return { levelId: 'si-04-phoneme-manipulation', conceptId: 'phoneme-segmentation' };
    case 'first-last-sound':
      return { levelId: 'si-04-phoneme-manipulation', conceptId: 'initial-final-phonemes' };
    case 'sound-detective':
      return { levelId: 'si-02-phoneme-patterns', conceptId: 'vowel-team-patterns' };
  }
}

export function isValidSyllableCount(word: SoundWordEntry, count: number): boolean {
  if (word.syllableCount === count) return true;
  return Boolean(word.alternateSyllableCounts?.includes(count));
}

export function doWordsRhyme(a: SoundWordEntry, b: SoundWordEntry): boolean {
  return a.id !== b.id && a.rhymeGroup === b.rhymeGroup;
}

export function generateSoundIslandQuestions(
  miniGameId: SoundIslandMiniGameId,
  difficulty: DifficultyTier,
  seed: number,
  count = 4
): SupportiveQuestion[] {
  const { levelId, conceptId } = levelForGame(miniGameId);
  const tierPool = seededShuffle(getPoolByTier(difficulty), seed);
  const questions: SupportiveQuestion[] = [];

  for (let i = 0; i < count; i += 1) {
    const entry = tierPool[i % tierPool.length];
    const qSeed = seed + i * 37;
    const baseMeta = {
      phonemes: entry.phonemes,
      syllables: entry.syllables,
      rhymeGroup: entry.rhymeGroup,
      dialectNote: entry.dialectNote,
    };

    if (miniGameId === 'syllable-sailor') {
      const validSet = [
        String(entry.syllableCount),
        ...(entry.alternateSyllableCounts?.map(String) ?? []),
      ];
      questions.push({
        id: `si-${miniGameId}-${difficulty}-${entry.id}-${i}`,
        worldId: 'sound-island',
        levelId,
        domain: 'phonics',
        conceptIds: ['syllable-segmentation'],
        primaryConceptId: 'syllable-segmentation',
        difficulty,
        miniGameId,
        educationalObjective: 'Identify spoken syllable counts cleanly.',
        prompt: `How many spoken syllables does "${entry.word}" have?`,
        speakableText: entry.word,
        answerFormat: 'multiple-choice',
        validationMethod: 'accepted-set',
        validAnswers: validSet,
        choices: [1, 2, 3, 4].map((num) => ({
          value: String(num),
          label: `${num} ${num === 1 ? 'syllable' : 'syllables'}`,
        })),
        pronunciationMetadata: baseMeta,
        hints: [
          'Count the spoken vowel beats, not the total letters.',
          entry.meaningHint,
          `Segment: ${entry.syllables.join(' · ')} (${entry.syllableCount} ${
            entry.syllableCount === 1 ? 'syllable' : 'syllables'
          }).`,
        ],
        workedSolution: `${entry.word} divides into ${entry.syllables.join(' · ')} (${entry.syllableCount} syllables).`,
        feedbackCorrect: `Correct! "${entry.word}" breaks cleanly into ${entry.syllables.join(' · ')}.`,
        feedbackRetry: `Check the vowel beats in "${entry.word}" (${entry.syllables.join(' · ')}).`,
        stimulusRef: entry.id,
        seed: qSeed,
        allowVisualFallback: true,
      });
    } else if (miniGameId === 'rhyme-harbor') {
      const rhymeTargets = SOUND_ISLAND_WORDS.filter((w) => doWordsRhyme(entry, w));
      const partner = rhymeTargets[0];
      const targetWord = partner ?? SOUND_ISLAND_WORDS.find((w) => w.id === 'sw-crane')!;
      const sourceWord = partner ? entry : SOUND_ISLAND_WORDS.find((w) => w.id === 'sw-rain')!;
      const nonRhymes = seededShuffle(
        SOUND_ISLAND_WORDS.filter(
          (w) => w.id !== sourceWord.id && w.rhymeGroup !== sourceWord.rhymeGroup
        ),
        qSeed
      ).slice(0, 3);
      const options = seededShuffle([targetWord, ...nonRhymes], qSeed + 5);

      questions.push({
        id: `si-${miniGameId}-${difficulty}-${sourceWord.id}-${i}`,
        worldId: 'sound-island',
        levelId,
        domain: 'phonics',
        conceptIds: ['rhyme-discrimination'],
        primaryConceptId: 'rhyme-discrimination',
        difficulty,
        miniGameId,
        educationalObjective: 'Match spoken rhyming endings rather than spelling alone.',
        prompt: `Which word shares the exact spoken ending rhyme with "${sourceWord.word}"?`,
        speakableText: sourceWord.word,
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: [targetWord.word],
        choices: options.map((o) => ({ value: o.word, label: o.word })),
        pronunciationMetadata: {
          phonemes: sourceWord.phonemes,
          syllables: sourceWord.syllables,
          rhymeGroup: sourceWord.rhymeGroup,
          dialectNote: sourceWord.dialectNote,
        },
        hints: [
          'Compare the final stressed vowel sound and closing consonant sound.',
          `Target rhyme family: ${sourceWord.rhymeDisplay}.`,
          `"${sourceWord.word}" rhymes with "${targetWord.word}".`,
        ],
        workedSolution: `"${sourceWord.word}" and "${targetWord.word}" share the spoken ${sourceWord.rhymeDisplay} ending.`,
        feedbackCorrect: `Yes! "${sourceWord.word}" and "${targetWord.word}" match in spoken rhyme.`,
        feedbackRetry: `Watch out for spelling look-alikes — compare spoken endings (${sourceWord.rhymeDisplay}).`,
        stimulusRef: sourceWord.id,
        seed: qSeed,
        allowVisualFallback: true,
      });
    } else if (miniGameId === 'sound-splitter') {
      const distractors = Array.from(
        new Set([
          entry.phonemeCount,
          entry.word.length,
          Math.max(2, entry.phonemeCount - 1),
          entry.phonemeCount + 1,
          entry.syllableCount,
        ])
      )
        .filter((n) => n >= 1 && n <= 12)
        .slice(0, 4)
        .sort((a, b) => a - b);
      if (!distractors.includes(entry.phonemeCount)) distractors.push(entry.phonemeCount);

      questions.push({
        id: `si-${miniGameId}-${difficulty}-${entry.id}-${i}`,
        worldId: 'sound-island',
        levelId,
        domain: 'phonics',
        conceptIds: ['phoneme-segmentation'],
        primaryConceptId: 'phoneme-segmentation',
        difficulty,
        miniGameId,
        educationalObjective: 'Count speech sounds (phonemes) distinctly from letter counts.',
        prompt: `The word "${entry.word}" has ${entry.word.length} letters. How many distinct speech sounds (phonemes) does it have?`,
        speakableText: entry.word,
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: [String(entry.phonemeCount)],
        choices: distractors.map((n) => ({
          value: String(n),
          label: `${n} phonemes`,
        })),
        pronunciationMetadata: baseMeta,
        hints: [
          'Two-letter digraphs (like sh, ch, ph, th) and vowel teams (like oa, ai, igh) count as 1 sound each.',
          entry.meaningHint,
          `Breakdown: ${entry.phonemes.join(' · ')} = ${entry.phonemeCount} phonemes.`,
        ],
        workedSolution: `${entry.word} = ${entry.phonemes.join(' + ')} (${entry.phonemeCount} phonemes).`,
        feedbackCorrect: `Accurate! ${entry.word} segments into ${entry.phonemes.join(' · ')}.`,
        feedbackRetry: `Do not count letters directly — group multi-letter graphemes into single sounds (${entry.patternLabel}).`,
        stimulusRef: entry.id,
        seed: qSeed,
        allowVisualFallback: true,
      });
    } else if (miniGameId === 'blend-builder') {
      const distractorSounds = ['/z/', '/v/', '/qu/'];
      const bank = seededShuffle([...entry.phonemes, ...distractorSounds.slice(0, 2)], qSeed);
      questions.push({
        id: `si-${miniGameId}-${difficulty}-${entry.id}-${i}`,
        worldId: 'sound-island',
        levelId,
        domain: 'phonics',
        conceptIds: ['phoneme-blending'],
        primaryConceptId: 'phoneme-blending',
        difficulty,
        miniGameId,
        educationalObjective: 'Order supplied phoneme units to blend the target word.',
        prompt: `Arrange the exact sound tiles in spoken order to build "${entry.word}" (ignore extra distractor sounds).`,
        speakableText: entry.word,
        answerFormat: 'word-construction',
        validationMethod: 'exact-sequence',
        validAnswers: [entry.phonemes.join('|')],
        tileBank: bank,
        pronunciationMetadata: baseMeta,
        hints: [
          `Listen for the opening sound ${entry.initialPhoneme}.`,
          `The target word contains ${entry.phonemeCount} speech sounds ending on ${entry.finalPhoneme}.`,
          `Exact order: ${entry.phonemes.join(' -> ')}.`,
        ],
        workedSolution: `Blending ${entry.phonemes.join(' + ')} produces "${entry.word}".`,
        feedbackCorrect: `Smoothly blended! ${entry.phonemes.join(' + ')} forms "${entry.word}".`,
        feedbackRetry: `Check the exact order of sounds for "${entry.word}" (${entry.phonemeCount} tiles).`,
        stimulusRef: entry.id,
        seed: qSeed,
        allowVisualFallback: true,
      });
    } else if (miniGameId === 'first-last-sound') {
      const askInitial = i % 2 === 0;
      const targetSound = askInitial ? entry.initialPhoneme : entry.finalPhoneme;
      const targetGrapheme = askInitial ? entry.initialGrapheme : entry.finalGrapheme;
      const allSounds = ['/sh/', '/ch/', '/th/', '/n/', '/k/', '/f/', '/t/', '/p/', '/s/', '/b/', '/r/', '/ee/'];
      const distractors = seededShuffle(
        allSounds.filter((s) => s !== targetSound),
        qSeed
      ).slice(0, 3);
      const choices = seededShuffle([targetSound, ...distractors], qSeed + 9);

      questions.push({
        id: `si-${miniGameId}-${difficulty}-${entry.id}-${i}`,
        worldId: 'sound-island',
        levelId,
        domain: 'phonics',
        conceptIds: ['initial-final-phonemes'],
        primaryConceptId: 'initial-final-phonemes',
        difficulty,
        miniGameId,
        educationalObjective: 'Identify opening and closing phonemes including multi-letter graphemes.',
        prompt: `What is the ${askInitial ? 'FIRST' : 'FINAL'} spoken phoneme in "${entry.word}"?`,
        speakableText: entry.word,
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: [targetSound],
        choices: choices.map((c) => ({ value: c, label: c })),
        pronunciationMetadata: baseMeta,
        hints: [
          `Focus only on the ${askInitial ? 'starting' : 'ending'} sound when speaking "${entry.word}".`,
          `Notice the ${askInitial ? 'initial' : 'final'} spelling grapheme is "${targetGrapheme}".`,
          `The ${askInitial ? 'first' : 'final'} phoneme is ${targetSound}.`,
        ],
        workedSolution: `In "${entry.word}", grapheme "${targetGrapheme}" represents ${targetSound}.`,
        feedbackCorrect: `Exact! Grapheme "${targetGrapheme}" spells ${targetSound}.`,
        feedbackRetry: `Remember silent letters or digraphs: "${targetGrapheme}" produces ${targetSound}.`,
        stimulusRef: entry.id,
        seed: qSeed,
        allowVisualFallback: true,
      });
    } else if (miniGameId === 'sound-match') {
      const targetGrapheme = entry.phonemes.includes('/f/')
        ? 'ph / gh'
        : entry.initialGrapheme.length > 1
        ? entry.initialGrapheme
        : entry.finalGrapheme;
      const poolChoices = Array.from(
        new Set([targetGrapheme, 'sh', 'ch', 'ph / gh', 'oa', 'kn'])
      ).slice(0, 4);
      questions.push({
        id: `si-${miniGameId}-${difficulty}-${entry.id}-${i}`,
        worldId: 'sound-island',
        levelId,
        domain: 'phonics',
        conceptIds: ['sound-letter-correspondence'],
        primaryConceptId: 'sound-letter-correspondence',
        difficulty,
        miniGameId,
        educationalObjective: 'Map spoken sounds to multi-letter English graphemes.',
        prompt: `In "${entry.word}", which grapheme spells the featured sound clue (${entry.patternLabel})?`,
        speakableText: entry.word,
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: [targetGrapheme],
        choices: seededShuffle(poolChoices, qSeed).map((g) => ({ value: g, label: g })),
        pronunciationMetadata: baseMeta,
        hints: [
          entry.patternLabel,
          entry.meaningHint,
          `Look closely at "${targetGrapheme}" inside "${entry.word}".`,
        ],
        workedSolution: `Inside "${entry.word}", "${targetGrapheme}" matches ${entry.patternLabel}.`,
        feedbackCorrect: `Well matched! "${targetGrapheme}" carries that sound in "${entry.word}".`,
        feedbackRetry: `Inspect the spelling of "${entry.word}" and ${entry.patternLabel}.`,
        stimulusRef: entry.id,
        seed: qSeed,
        allowVisualFallback: true,
      });
    } else if (miniGameId === 'sound-pattern-explorer') {
      const labels: Record<SoundWordEntry['patternTag'], string> = {
        blend: 'Consonant blend (both consonant sounds heard)',
        digraph: 'Consonant digraph (2 letters = 1 sound)',
        'vowel-team': 'Vowel team / split vowel pattern',
        'silent-letter': 'Silent-letter / trigraph pattern',
        multisyllabic: 'Multisyllabic stress & root pattern',
      };
      const allTags = Object.keys(labels) as SoundWordEntry['patternTag'][];
      const choices = seededShuffle(
        [entry.patternTag, ...allTags.filter((t) => t !== entry.patternTag).slice(0, 3)],
        qSeed
      );
      questions.push({
        id: `si-${miniGameId}-${difficulty}-${entry.id}-${i}`,
        worldId: 'sound-island',
        levelId,
        domain: 'phonics',
        conceptIds: [conceptId],
        primaryConceptId: conceptId,
        difficulty,
        miniGameId,
        educationalObjective: 'Classify phonics patterns across blends, digraphs, and vowel teams.',
        prompt: `Which pattern best explains how sounds are spelled in "${entry.word}"?`,
        speakableText: entry.word,
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: [entry.patternTag],
        choices: choices.map((t) => ({ value: t, label: labels[t] })),
        pronunciationMetadata: baseMeta,
        hints: [
          entry.meaningHint,
          `Syllables: ${entry.syllables.join(' · ')}`,
          entry.patternLabel,
        ],
        workedSolution: `${entry.word}: ${entry.patternLabel}.`,
        feedbackCorrect: `Spot on! ${entry.patternLabel}.`,
        feedbackRetry: `Compare blends (each sound heard) vs digraphs (2 letters, 1 sound) vs silent patterns.`,
        stimulusRef: entry.id,
        seed: qSeed,
        allowVisualFallback: true,
      });
    } else {
      // sound-detective
      const distractors = seededShuffle(
        SOUND_ISLAND_WORDS.filter((w) => w.id !== entry.id && w.phonemeCount !== entry.phonemeCount),
        qSeed
      ).slice(0, 3);
      const options = seededShuffle([entry, ...distractors], qSeed + 3);
      questions.push({
        id: `si-${miniGameId}-${difficulty}-${entry.id}-${i}`,
        worldId: 'sound-island',
        levelId,
        domain: 'phonics',
        conceptIds: ['stress-syllable-patterns', 'vowel-team-patterns'],
        primaryConceptId: 'stress-syllable-patterns',
        difficulty,
        miniGameId,
        educationalObjective: 'Use combined phonological clues to identify a target word.',
        prompt: `Sound Detective Clue: Find the word with ${entry.syllableCount} syllable(s), ${entry.phonemeCount} phonemes, starting sound ${entry.initialPhoneme}, and pattern "${entry.patternLabel}".`,
        speakableText: entry.word,
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: [entry.word],
        choices: options.map((o) => ({ value: o.word, label: o.word })),
        pronunciationMetadata: baseMeta,
        hints: [
          `Check which option starts with the spoken sound ${entry.initialPhoneme}.`,
          `Count syllables (${entry.syllableCount}) and phonemes (${entry.phonemeCount}).`,
          `The matching word is "${entry.word}".`,
        ],
        workedSolution: `${entry.word} matches ${entry.syllableCount} syllable(s), ${entry.phonemeCount} phonemes (${entry.phonemes.join(' · ')}), and ${entry.initialPhoneme}.`,
        feedbackCorrect: `Case solved! "${entry.word}" satisfies every sound clue.`,
        feedbackRetry: `Test each candidate against starting sound ${entry.initialPhoneme} and ${entry.phonemeCount} phonemes.`,
        stimulusRef: entry.id,
        seed: qSeed,
        allowVisualFallback: true,
      });
    }
  }

  return questions;
}

export function generateSoundIslandAssessment(
  levelId: string,
  mode: 'challenge' | 'boss-battle',
  seed = 1101
): SupportiveQuestion[] {
  const specs: { game: SoundIslandMiniGameId; diff: DifficultyTier }[] =
    mode === 'boss-battle'
      ? [
          { game: 'syllable-sailor', diff: 'intermediate' },
          { game: 'sound-pattern-explorer', diff: 'intermediate' },
          { game: 'rhyme-harbor', diff: 'intermediate' },
          { game: 'sound-splitter', diff: 'advanced' },
          { game: 'blend-builder', diff: 'beginner' },
          { game: 'first-last-sound', diff: 'advanced' },
        ]
      : levelId === 'si-01-syllables'
      ? [
          { game: 'syllable-sailor', diff: 'beginner' },
          { game: 'syllable-sailor', diff: 'intermediate' },
          { game: 'sound-detective', diff: 'beginner' },
          { game: 'sound-detective', diff: 'intermediate' },
        ]
      : levelId === 'si-02-phoneme-patterns'
      ? [
          { game: 'sound-pattern-explorer', diff: 'beginner' },
          { game: 'sound-pattern-explorer', diff: 'intermediate' },
          { game: 'sound-match', diff: 'intermediate' },
          { game: 'sound-detective', diff: 'intermediate' },
        ]
      : levelId === 'si-03-rhymes-blends'
      ? [
          { game: 'rhyme-harbor', diff: 'beginner' },
          { game: 'rhyme-harbor', diff: 'intermediate' },
          { game: 'sound-match', diff: 'intermediate' },
          { game: 'sound-pattern-explorer', diff: 'advanced' },
        ]
      : [
          { game: 'sound-splitter', diff: 'intermediate' },
          { game: 'blend-builder', diff: 'intermediate' },
          { game: 'first-last-sound', diff: 'intermediate' },
          { game: 'sound-splitter', diff: 'advanced' },
        ];

  return specs.map((spec, idx) => {
    const [q] = generateSoundIslandQuestions(spec.game, spec.diff, seed + idx * 19, 1);
    return {
      ...q,
      id: `${levelId}-${mode}-${idx + 1}`,
      levelId,
      miniGameId: mode === 'boss-battle' ? 'world-boss' : 'world-challenge',
    };
  });
}
