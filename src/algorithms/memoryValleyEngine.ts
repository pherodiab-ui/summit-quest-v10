import type { DifficultyTier } from '../types/activity';
import type {
  MemoryValleyConceptId,
  MemoryValleyMiniGameId,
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

const MATCH_PAIR_BANKS: Record<
  DifficultyTier,
  { id: string; left: string; right: string }[][]
> = {
  beginner: [
    [
      { id: 'p1', left: 'Triangle', right: '3 sides' },
      { id: 'p2', left: 'Square', right: '4 equal sides' },
      { id: 'p3', left: 'Hexagon', right: '6 sides' },
    ],
    [
      { id: 'p1', left: 'North Beacon', right: 'Harbor Pier' },
      { id: 'p2', left: 'East Lantern', right: 'Cedar Bridge' },
      { id: 'p3', left: 'South Marker', right: 'Pine Trailhead' },
    ],
  ],
  intermediate: [
    [
      { id: 'p1', left: 'Acute Angle', right: 'Between 0° and 90°' },
      { id: 'p2', left: 'Right Angle', right: 'Exactly 90°' },
      { id: 'p3', left: 'Obtuse Angle', right: 'Between 90° and 180°' },
      { id: 'p4', left: 'Straight Angle', right: 'Exactly 180°' },
    ],
    [
      { id: 'p1', left: 'geo-', right: 'earth' },
      { id: 'p2', left: 'chrono-', right: 'time' },
      { id: 'p3', left: 'tele-', right: 'far distance' },
      { id: 'p4', left: 'bio-', right: 'life' },
    ],
  ],
  advanced: [
    [
      { id: 'p1', left: 'Centroid', right: 'Intersection of medians' },
      { id: 'p2', left: 'Incenter', right: 'Intersection of angle bisectors' },
      { id: 'p3', left: 'Circumcenter', right: 'Intersection of perpendicular bisectors' },
      { id: 'p4', left: 'Orthocenter', right: 'Intersection of altitudes' },
    ],
    [
      { id: 'p1', left: 'Evaporation', right: 'Liquid to gas vapor' },
      { id: 'p2', left: 'Condensation', right: 'Vapor to liquid droplets' },
      { id: 'p3', left: 'Refraction', right: 'Bending light across media' },
      { id: 'p4', left: 'Reflection', right: 'Bouncing waves off surfaces' },
    ],
  ],
};

const SEQUENCE_BANKS: Record<DifficultyTier, { id: string; text: string }[][]> = {
  beginner: [
    [
      { id: 's1', text: 'Amber Lantern' },
      { id: 's2', text: 'Stone Arch' },
      { id: 's3', text: 'Silver Creek' },
      { id: 's4', text: 'Summit Bell' },
    ],
    [
      { id: 's1', text: 'Check Compass' },
      { id: 's2', text: 'Cross Footbridge' },
      { id: 's3', text: 'Read Milestone' },
      { id: 's4', text: 'Log Arrival' },
    ],
  ],
  intermediate: [
    [
      { id: 's1', text: 'Gather Field Kit' },
      { id: 's2', text: 'Measure Shadow' },
      { id: 's3', text: 'Record Angle' },
      { id: 's4', text: 'Sketch Proportion' },
      { id: 's5', text: 'Verify Units' },
    ],
    [
      { id: 's1', text: 'Root Word' },
      { id: 's2', text: 'Prefix Shift' },
      { id: 's3', text: 'Suffix Ending' },
      { id: 's4', text: 'Context Check' },
      { id: 's5', text: 'Final Reading' },
    ],
  ],
  advanced: [
    [
      { id: 's1', text: 'Inspect Givens' },
      { id: 's2', text: 'Mark Equal Sides' },
      { id: 's3', text: 'Compare Included Angle' },
      { id: 's4', text: 'Apply SAS Rule' },
      { id: 's5', text: 'Match Corresponding Parts' },
      { id: 's6', text: 'State Conclusion' },
    ],
  ],
};

const WORD_BASKET_PACKS: Record<
  DifficultyTier,
  { shown: string[]; decoys: string[]; theme: string }[]
> = {
  beginner: [
    {
      shown: ['lantern', 'harbor', 'compass', 'glacier'],
      decoys: ['volcano', 'trophy'],
      theme: 'Coastal Field Words',
    },
    {
      shown: ['vertex', 'radius', 'median', 'acute'],
      decoys: ['fraction', 'decimal'],
      theme: 'Geometry Foundations',
    },
  ],
  intermediate: [
    {
      shown: ['hypothesis', 'barometer', 'sediment', 'spectrum', 'calibrate'],
      decoys: ['pendulum', 'tornado', 'friction'],
      theme: 'Science Lab Terms',
    },
    {
      shown: ['parallel', 'bisector', 'congruent', 'isosceles', 'diagonal'],
      decoys: ['perimeter', 'cylinder', 'sphere'],
      theme: 'Polygon Properties',
    },
  ],
  advanced: [
    {
      shown: ['chronology', 'equilibrium', 'subterranean', 'biodegradable', 'telemetry', 'orthography'],
      decoys: ['photosynthesis', 'archipelago', 'periscope'],
      theme: 'Academic Multisyllabic Pack',
    },
  ],
};

const PATTERN_PACKS: Record<
  DifficultyTier,
  { seq: string[]; next: string; wrong: string[]; rule: string }[]
> = {
  beginner: [
    {
      seq: ['3', '7', '11', '15'],
      next: '19',
      wrong: ['18', '20', '23'],
      rule: 'Add 4 cleanly at every step (+4).',
    },
    {
      seq: ['Circle', 'Triangle', 'Square', 'Circle', 'Triangle'],
      next: 'Square',
      wrong: ['Hexagon', 'Circle', 'Triangle'],
      rule: '3-shape cycle repeating Circle -> Triangle -> Square.',
    },
  ],
  intermediate: [
    {
      seq: ['2', '6', '12', '20', '30'],
      next: '42',
      wrong: ['38', '40', '44'],
      rule: 'Increasing steps: +4, +6, +8, +10, so next adds +12 (30 + 12 = 42).',
    },
    {
      seq: ['N-2', 'E-4', 'S-6', 'W-8'],
      next: 'N-10',
      wrong: ['S-10', 'N-12', 'E-10'],
      rule: 'Compass turns clockwise N -> E -> S -> W while number rises +2.',
    },
  ],
  advanced: [
    {
      seq: ['3', '6', '11', '18', '27'],
      next: '38',
      wrong: ['36', '39', '41'],
      rule: 'Differences grow by consecutive odd integers (+3, +5, +7, +9, +11).',
    },
    {
      seq: ['A1', 'C4', 'F9', 'J16'],
      next: 'O25',
      wrong: ['N24', 'O24', 'P25'],
      rule: 'Letters skip +2, +3, +4, +5 positions while numbers are squares (1², 2², 3², 4², 5²).',
    },
  ],
};

const CHANGE_DETECTION_PACKS: Record<
  DifficultyTier,
  {
    before: string[];
    after: string[];
    changedQuestion: string;
    correct: string;
    decoys: string[];
    explanation: string;
  }[]
> = {
  beginner: [
    {
      before: ['Slot 1: Red Kite', 'Slot 2: Blue Compass', 'Slot 3: Green Map', 'Slot 4: Brass Bell'],
      after: ['Slot 1: Red Kite', 'Slot 2: Blue Compass', 'Slot 3: Amber Lantern', 'Slot 4: Brass Bell'],
      changedQuestion: 'Which slot changed between Snapshot A (above) and Snapshot B (Green Map -> Amber Lantern)?',
      correct: 'Slot 3 changed from Green Map to Amber Lantern',
      decoys: [
        'Slot 1 changed from Red Kite to Silver Bell',
        'Slot 4 changed to Pine Cone',
        'Nothing changed between snapshots',
      ],
      explanation: 'Slots 1, 2, and 4 remained identical; Slot 3 replaced Green Map with Amber Lantern.',
    },
  ],
  intermediate: [
    {
      before: ['Row A: [Triangle, 60°, Equi]', 'Row B: [Square, 90°, Four]', 'Row C: [Pentagon, 108°, Five]'],
      after: ['Row A: [Triangle, 60°, Equi]', 'Row B: [Square, 90°, Four]', 'Row C: [Pentagon, 120°, Five]'],
      changedQuestion: 'Compare both snapshot tables carefully (Row C shifted from 108° to 120°). Identify the exact change:',
      correct: 'Row C angle label shifted from 108° to 120°',
      decoys: [
        'Row A angle shifted from 60° to 45°',
        'Row B label changed from Square to Rhombus',
        'All three rows swapped order',
      ],
      explanation: 'A regular pentagon actually has 108° angles; 120° belonged to a hexagon (Row C shifted).',
    },
  ],
  advanced: [
    {
      before: ['P1: Hypotenuse 13', 'P2: Leg A = 5', 'P3: Leg B = 12', 'P4: Right Angle = 90°'],
      after: ['P1: Hypotenuse 15', 'P2: Leg A = 5', 'P3: Leg B = 12', 'P4: Right Angle = 90°'],
      changedQuestion: 'Spot which measurement shifted between the original blueprint and revised card:',
      correct: 'P1 Hypotenuse changed from 13 to 15',
      decoys: [
        'P2 Leg A changed from 5 to 6',
        'P3 Leg B changed from 12 to 9',
        'P4 Right Angle shifted to 100°',
      ],
      explanation: 'Notice 5-12-13 is the valid Pythagorean triple; changing P1 to 15 broke the original record.',
    },
  ],
};

const NARRATIVE_MEMORY_PACKS: Record<
  DifficultyTier,
  { storyTitle: string; events: { id: string; text: string }[] }[]
> = {
  beginner: [
    {
      storyTitle: 'Morning Observatory Walk',
      events: [
        { id: 'e1', text: 'Elena checked the harbor thermometer at 7:00 AM.' },
        { id: 'e2', text: 'She packed a compass and rain jacket inside her daypack.' },
        { id: 'e3', text: 'She crossed Cedar Bridge to reach the hill overlook.' },
        { id: 'e4', text: 'She logged wind speed in her field journal.' },
      ],
    },
  ],
  intermediate: [
    {
      storyTitle: 'Measuring the Cedar Flagpole',
      events: [
        { id: 'e1', text: 'Sam placed a 1-meter vertical stick upright in level grass.' },
        { id: 'e2', text: 'He measured the stick’s afternoon shadow as 1.5 meters.' },
        { id: 'e3', text: 'At the same minute, he measured the flagpole’s shadow as 9 meters.' },
        { id: 'e4', text: 'Using similar triangles, he divided 9 by 1.5 to compute 6 meters.' },
        { id: 'e5', text: 'He checked the scale ratio one last time in his notebook.' },
      ],
    },
  ],
  advanced: [
    {
      storyTitle: 'Estuary Tide Investigation',
      events: [
        { id: 'e1', text: 'Before dawn, the team calibrated salinity probes using clean distilled water.' },
        { id: 'e2', text: 'At low tide, they recorded baseline salt readings near the river mouth.' },
        { id: 'e3', text: 'As the incoming tide rose, salt levels climbed steadily inland.' },
        { id: 'e4', text: 'They graphed depth against salinity to compare upper and lower bends.' },
        { id: 'e5', text: 'Finally, they summarized how freshwater snowmelt buffered evening readings.' },
      ],
    },
  ],
};

function levelForGame(miniGameId: MemoryValleyMiniGameId): {
  levelId: string;
  conceptId: MemoryValleyConceptId;
} {
  switch (miniGameId) {
    case 'memory-match':
      return { levelId: 'mv-01-spatial-grid', conceptId: 'visual-pair-matching' };
    case 'spatial-explorer':
      return { levelId: 'mv-01-spatial-grid', conceptId: 'spatial-position-recall' };
    case 'sequence-bridge':
      return { levelId: 'mv-02-rule-sequence', conceptId: 'sequence-order-recall' };
    case 'word-basket':
      return { levelId: 'mv-02-rule-sequence', conceptId: 'verbal-list-recall' };
    case 'pattern-keeper':
      return { levelId: 'mv-03-pattern-matching', conceptId: 'pattern-reproduction' };
    case 'memory-detective':
      return { levelId: 'mv-03-pattern-matching', conceptId: 'change-detection-recall' };
    case 'chunking-workshop':
      return { levelId: 'mv-04-chunking-recall', conceptId: 'semantic-chunking-strategy' };
    case 'story-sequence-memory':
      return { levelId: 'mv-04-chunking-recall', conceptId: 'narrative-order-memory' };
  }
}

export function generateMemoryValleyQuestions(
  miniGameId: MemoryValleyMiniGameId,
  difficulty: DifficultyTier,
  seed: number,
  count = 4
): SupportiveQuestion[] {
  const { levelId, conceptId } = levelForGame(miniGameId);
  const questions: SupportiveQuestion[] = [];

  for (let i = 0; i < count; i += 1) {
    const qSeed = seed + i * 43;

    if (miniGameId === 'spatial-explorer') {
      const rows = difficulty === 'beginner' ? 3 : difficulty === 'intermediate' ? 3 : 4;
      const cols = difficulty === 'beginner' ? 3 : 4;
      const numTargets = difficulty === 'beginner' ? 2 : difficulty === 'intermediate' ? 3 : 4;
      const allCoords: { row: number; col: number }[] = [];
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          allCoords.push({ row: r, col: c });
        }
      }
      const chosen = seededShuffle(allCoords, qSeed).slice(0, numTargets);
      const targetCells = chosen.map((coord, idx) => ({
        row: coord.row,
        col: coord.col,
        label: `★${idx + 1}`,
      }));
      const validStr = chosen.map((c) => `${c.row},${c.col}`).join('|');

      questions.push({
        id: `mv-${miniGameId}-${difficulty}-${qSeed}-${i}`,
        worldId: 'memory-valley',
        levelId,
        domain: 'memory',
        conceptIds: [conceptId],
        primaryConceptId: conceptId,
        difficulty,
        miniGameId,
        educationalObjective: 'Recall spatial grid coordinates cleanly without time pressure.',
        prompt: `Study the ${numTargets} highlighted beacon cells on the ${rows}×${cols} grid, then place them on the recall grid.`,
        answerFormat: 'memory-recall',
        validationMethod: 'coordinate-set',
        validAnswers: [validStr],
        gridSpec: { rows, cols, targetCells },
        hints: [
          'Describe the positions aloud (e.g., Row 1 Col 2).',
          `Look for ${numTargets} cells—check whether any share the same row or column.`,
          `Target cells: ${chosen.map((c) => `R${c.row + 1}·C${c.col + 1}`).join(', ')}.`,
        ],
        workedSolution: `Target coordinates are ${chosen.map((c) => `Row ${c.row + 1} Col ${c.col + 1}`).join(', ')}.`,
        feedbackCorrect: 'Calm spatial recall! You placed every beacon coordinate accurately.',
        feedbackRetry: 'Tap "Review Observation Again" anytime to anchor the row & column landmarks.',
        stimulusRef: `mv-grid-${rows}x${cols}-${qSeed}`,
        seed: qSeed,
      });
    } else if (miniGameId === 'memory-match') {
      const bank = MATCH_PAIR_BANKS[difficulty];
      const pairs = bank[i % bank.length];
      questions.push({
        id: `mv-${miniGameId}-${difficulty}-${qSeed}-${i}`,
        worldId: 'memory-valley',
        levelId,
        domain: 'memory',
        conceptIds: ['visual-pair-matching'],
        primaryConceptId: 'visual-pair-matching',
        difficulty,
        miniGameId,
        educationalObjective: 'Observe and reconstruct meaningful pairs from working memory.',
        prompt: `Study these ${pairs.length} pairs carefully, then tap "Start Recall" and connect each item on the left to its match.`,
        answerFormat: 'memory-recall',
        validationMethod: 'pair-matching',
        validAnswers: [pairs.map((p) => `${p.id}=>${p.right}`).join('|')],
        matchingPairs: pairs,
        stimulusItems: pairs.map((p) => ({
          id: p.id,
          label: p.left,
          sublabel: p.right,
        })),
        hints: [
          'Make a tiny mental link connecting each pair’s name and partner.',
          `First pair starts with "${pairs[0].left} -> ${pairs[0].right}".`,
          pairs.map((p) => `${p.left} = ${p.right}`).join('; '),
        ],
        workedSolution: pairs.map((p) => `${p.left} pairs with ${p.right}`).join(' · '),
        feedbackCorrect: 'Every pair matched cleanly!',
        feedbackRetry: 'Review Observation Again to verify whichever pair swapped.',
        stimulusRef: `mv-match-${difficulty}-${i}`,
        seed: qSeed,
      });
    } else if (miniGameId === 'sequence-bridge') {
      const bank = SEQUENCE_BANKS[difficulty];
      const targetSeq = bank[i % bank.length];
      const shuffledSeq = seededShuffle(targetSeq, qSeed + 7);
      // Ensure shuffled differs from exact order if possible
      if (shuffledSeq.every((item, idx) => item.id === targetSeq[idx].id) && shuffledSeq.length >= 2) {
        const tmp = shuffledSeq[0];
        shuffledSeq[0] = shuffledSeq[1];
        shuffledSeq[1] = tmp;
      }

      questions.push({
        id: `mv-${miniGameId}-${difficulty}-${qSeed}-${i}`,
        worldId: 'memory-valley',
        levelId,
        domain: 'memory',
        conceptIds: ['sequence-order-recall'],
        primaryConceptId: 'sequence-order-recall',
        difficulty,
        miniGameId,
        educationalObjective: 'Reconstruct an observed sequence in exact step-by-step order.',
        prompt: `Study the ${targetSeq.length}-step sequence in order, then arrange the bridge steps cleanly using Up/Down controls.`,
        answerFormat: 'memory-recall',
        validationMethod: 'exact-sequence',
        validAnswers: [targetSeq.map((s) => s.id).join('|')],
        orderedItems: shuffledSeq,
        stimulusItems: targetSeq.map((s) => ({ id: s.id, label: s.text })),
        hints: [
          `Anchor step #1 ("${targetSeq[0].text}") and the final step ("${targetSeq[targetSeq.length - 1].text}").`,
          `Step #2 follows immediately as "${targetSeq[1].text}".`,
          `Exact order: ${targetSeq.map((s) => s.text).join(' -> ')}.`,
        ],
        workedSolution: `Ordered sequence: ${targetSeq.map((s) => s.text).join(' -> ')}.`,
        feedbackCorrect: 'Sequence Bridge complete! Every step sits in exact order.',
        feedbackRetry: 'Double-check steps 1 and 2, or tap Review Observation Again without penalty.',
        stimulusRef: `mv-seq-${difficulty}-${i}`,
        seed: qSeed,
      });
    } else if (miniGameId === 'word-basket') {
      const bank = WORD_BASKET_PACKS[difficulty];
      const pack = bank[i % bank.length];
      const allOptions = seededShuffle([...pack.shown, ...pack.decoys], qSeed + 5);

      questions.push({
        id: `mv-${miniGameId}-${difficulty}-${qSeed}-${i}`,
        worldId: 'memory-valley',
        levelId,
        domain: 'memory',
        conceptIds: ['verbal-list-recall'],
        primaryConceptId: 'verbal-list-recall',
        difficulty,
        miniGameId,
        educationalObjective: 'Recall studied vocabulary items while rejecting plausible distractors.',
        prompt: `Study the ${pack.shown.length} "${pack.theme}" words shown, then select ONLY those ${pack.shown.length} exact words during recall.`,
        answerFormat: 'memory-recall',
        validationMethod: 'multi-select-set',
        validAnswers: [pack.shown.join('|')],
        choices: allOptions.map((w) => ({ value: w, label: w })),
        stimulusItems: pack.shown.map((w, idx) => ({ id: `wb-${idx}`, label: w })),
        hints: [
          `Watch closely for ${pack.decoys.length} extra decoy words that were NOT in the basket.`,
          `Recall theme: ${pack.theme} (${pack.shown.length} total words).`,
          `Shown words: ${pack.shown.join(', ')}.`,
        ],
        workedSolution: `The original ${pack.shown.length} basket words were: ${pack.shown.join(', ')}.`,
        feedbackCorrect: 'Sharp verbal recall! You separated every studied word from the distractors.',
        feedbackRetry: `Make sure exactly ${pack.shown.length} words are selected and none are extra decoys.`,
        stimulusRef: `mv-basket-${difficulty}-${i}`,
        seed: qSeed,
      });
    } else if (miniGameId === 'pattern-keeper') {
      const bank = PATTERN_PACKS[difficulty];
      const pack = bank[i % bank.length];
      const choices = seededShuffle([pack.next, ...pack.wrong], qSeed + 3);

      questions.push({
        id: `mv-${miniGameId}-${difficulty}-${qSeed}-${i}`,
        worldId: 'memory-valley',
        levelId: 'mv-03-pattern-matching',
        domain: 'memory',
        conceptIds: ['pattern-reproduction'],
        primaryConceptId: 'pattern-reproduction',
        difficulty,
        miniGameId,
        educationalObjective: 'Compress visual/numeric progressions into rules and extend them accurately.',
        prompt: 'Observe the sequence steps closely, find the rule, and choose what comes immediately NEXT:',
        answerFormat: 'memory-recall',
        validationMethod: 'exact-value',
        validAnswers: [pack.next],
        choices: choices.map((c) => ({ value: c, label: c })),
        stimulusItems: pack.seq.map((s, idx) => ({ id: `pat-${idx}`, label: s })),
        hints: [
          'Compare consecutive items from #1 -> #2 -> #3 to spot what stays constant.',
          pack.rule,
          `The next step is ${pack.next}.`,
        ],
        workedSolution: `${pack.rule} Next term: ${pack.next}.`,
        feedbackCorrect: `Pattern unlocked! ${pack.rule}`,
        feedbackRetry: 'Review the observation sequence and check how each term shifts from the one before it.',
        stimulusRef: `mv-pat-${difficulty}-${i}`,
        seed: qSeed,
      });
    } else if (miniGameId === 'memory-detective') {
      const bank = CHANGE_DETECTION_PACKS[difficulty];
      const pack = bank[i % bank.length];
      const choices = seededShuffle([pack.correct, ...pack.decoys], qSeed + 11);

      questions.push({
        id: `mv-${miniGameId}-${difficulty}-${qSeed}-${i}`,
        worldId: 'memory-valley',
        levelId: 'mv-03-pattern-matching',
        domain: 'memory',
        conceptIds: ['change-detection-recall'],
        primaryConceptId: 'change-detection-recall',
        difficulty,
        miniGameId,
        educationalObjective: 'Detect subtle item or value shifts across consecutive snapshots.',
        prompt: pack.changedQuestion,
        answerFormat: 'memory-recall',
        validationMethod: 'exact-value',
        validAnswers: [pack.correct],
        choices: choices.map((c) => ({ value: c, label: c })),
        stimulusItems: pack.before.map((b, idx) => ({
          id: `cd-${idx}`,
          label: b,
          sublabel: `After: ${pack.after[idx]}`,
        })),
        hints: [
          'Compare Snapshot A and Snapshot B row by row.',
          'Check which slot/row differs between left and right.',
          pack.correct,
        ],
        workedSolution: pack.explanation,
        feedbackCorrect: `Keen eye! ${pack.explanation}`,
        feedbackRetry: 'Tap Review Observation Again and compare each line from top to bottom.',
        stimulusRef: `mv-detective-${difficulty}-${i}`,
        seed: qSeed,
      });
    } else if (miniGameId === 'chunking-workshop') {
      const chunks =
        difficulty === 'beginner'
          ? [
              { id: 'c1', label: 'Oak', cat: 'Trees' },
              { id: 'c2', label: 'Pine', cat: 'Trees' },
              { id: 'c3', label: 'Compass', cat: 'Tools' },
              { id: 'c4', label: 'Ruler', cat: 'Tools' },
            ]
          : difficulty === 'intermediate'
          ? [
              { id: 'c1', label: 'Median', cat: 'Triangle Segments' },
              { id: 'c2', label: 'Altitude', cat: 'Triangle Segments' },
              { id: 'c3', label: 'Chrono-', cat: 'Prefixes' },
              { id: 'c4', label: 'Hydro-', cat: 'Prefixes' },
            ]
          : [
              { id: 'c1', label: 'Evaporation', cat: 'Water Cycle' },
              { id: 'c2', label: 'Condensation', cat: 'Water Cycle' },
              { id: 'c3', label: 'Centroid', cat: 'Triangle Centers' },
              { id: 'c4', label: 'Incenter', cat: 'Triangle Centers' },
            ];
      const rotated = chunks[(i) % chunks.length];
      const oddOneOut = rotated;
      const sameCategoryPeers = chunks.filter((c) => c.cat === oddOneOut.cat && c.id !== oddOneOut.id);
      const otherCatItems = chunks.filter((c) => c.cat !== oddOneOut.cat);

      const promptItems = seededShuffle([...chunks], qSeed);
      const answerLabel = sameCategoryPeers[0].label;

      questions.push({
        id: `mv-${miniGameId}-${difficulty}-${qSeed}-${i}`,
        worldId: 'memory-valley',
        levelId: 'mv-04-chunking-recall',
        domain: 'memory',
        conceptIds: ['semantic-chunking-strategy'],
        primaryConceptId: 'semantic-chunking-strategy',
        difficulty,
        miniGameId,
        educationalObjective: 'Group items by meaningful semantic categories to boost recall.',
        prompt: `To chunk efficiently, which item belongs in the same semantic category ("${oddOneOut.cat}") as "${oddOneOut.label}"?`,
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: [answerLabel],
        choices: promptItems
          .filter((p) => p.id !== oddOneOut.id)
          .concat([{ id: 'extra', label: 'Random Timer', cat: 'None' }])
          .slice(0, 4)
          .map((item) => ({ value: item.label, label: item.label })),
        hints: [
          `Ask what "${oddOneOut.label}" belongs with: ${oddOneOut.cat}.`,
          `Notice the other pair belongs to "${otherCatItems[0].cat}".`,
          `"${oddOneOut.label}" and "${answerLabel}" chunk naturally under "${oddOneOut.cat}".`,
        ],
        workedSolution: `Semantic chunk "${oddOneOut.cat}" groups "${oddOneOut.label}" with "${answerLabel}".`,
        feedbackCorrect: `Smart grouping! Pairing "${oddOneOut.label}" and "${answerLabel}" creates a strong memory chunk.`,
        feedbackRetry: `Look for the item sharing category "${oddOneOut.cat}" with "${oddOneOut.label}".`,
        stimulusRef: `mv-chunk-${difficulty}-${i}`,
        seed: qSeed,
      });
    } else {
      // story-sequence-memory
      const bank = NARRATIVE_MEMORY_PACKS[difficulty];
      const story = bank[i % bank.length];
      const shuffled = seededShuffle(story.events, qSeed + 17);
      if (shuffled.every((e, idx) => e.id === story.events[idx].id)) {
        const tmp = shuffled[0];
        shuffled[0] = shuffled[1];
        shuffled[1] = tmp;
      }

      questions.push({
        id: `mv-${miniGameId}-${difficulty}-${qSeed}-${i}`,
        worldId: 'memory-valley',
        levelId: 'mv-04-chunking-recall',
        domain: 'memory',
        conceptIds: ['narrative-order-memory'],
        primaryConceptId: 'narrative-order-memory',
        difficulty,
        miniGameId,
        educationalObjective: 'Recall causal and chronological narrative steps calmly without timers.',
        prompt: `Read "${story.storyTitle}" calmly, tap Start Recall, and place the ${story.events.length} events in chronological order.`,
        answerFormat: 'memory-recall',
        validationMethod: 'exact-sequence',
        validAnswers: [story.events.map((e) => e.id).join('|')],
        orderedItems: shuffled,
        stimulusItems: story.events.map((e) => ({ id: e.id, label: e.text })),
        hints: [
          `Look at the earliest action first ("${story.events[0].text}").`,
          'Follow cause and effect: what had to happen before the calculation or summary?',
          `Chronological path: ${story.events.map((e) => e.id).join(' -> ')}.`,
        ],
        workedSolution: story.events.map((e, idx) => `${idx + 1}) ${e.text}`).join(' '),
        feedbackCorrect: 'Story sequence recalled in crisp chronological order!',
        feedbackRetry: 'Check which event started the investigation and which one summarized the end.',
        stimulusRef: `mv-story-${difficulty}-${i}`,
        seed: qSeed,
      });
    }
  }

  return questions;
}

export function generateMemoryValleyAssessment(
  levelId: string,
  mode: 'challenge' | 'boss-battle',
  seed: number
): SupportiveQuestion[] {
  const blueprint: { game: MemoryValleyMiniGameId; diff: DifficultyTier }[] =
    mode === 'boss-battle'
      ? [
          { game: 'spatial-explorer', diff: 'intermediate' },
          { game: 'memory-match', diff: 'intermediate' },
          { game: 'word-basket', diff: 'advanced' },
          { game: 'pattern-keeper', diff: 'advanced' },
          { game: 'memory-detective', diff: 'intermediate' },
          { game: 'story-sequence-memory', diff: 'advanced' },
        ]
      : levelId === 'mv-01-spatial-grid'
      ? [
          { game: 'spatial-explorer', diff: 'beginner' },
          { game: 'memory-match', diff: 'beginner' },
          { game: 'spatial-explorer', diff: 'intermediate' },
          { game: 'memory-match', diff: 'beginner' },
        ]
      : levelId === 'mv-02-rule-sequence'
      ? [
          { game: 'sequence-bridge', diff: 'beginner' },
          { game: 'word-basket', diff: 'beginner' },
          { game: 'sequence-bridge', diff: 'intermediate' },
          { game: 'word-basket', diff: 'intermediate' },
        ]
      : levelId === 'mv-03-pattern-matching'
      ? [
          { game: 'pattern-keeper', diff: 'intermediate' },
          { game: 'memory-detective', diff: 'intermediate' },
          { game: 'pattern-keeper', diff: 'intermediate' },
          { game: 'memory-detective', diff: 'beginner' },
        ]
      : [
          { game: 'chunking-workshop', diff: 'intermediate' },
          { game: 'story-sequence-memory', diff: 'intermediate' },
          { game: 'word-basket', diff: 'intermediate' },
          { game: 'pattern-keeper', diff: 'intermediate' },
        ];

  return blueprint.map((item, idx) => {
    const q = generateMemoryValleyQuestions(item.game, item.diff, seed + idx * 83, 1)[0];
    return {
      ...q,
      id: `mv-assess-${levelId}-${mode}-${idx}`,
      levelId,
      miniGameId: mode === 'boss-battle' ? 'world-boss' : 'world-challenge',
      primaryConceptId:
        mode === 'boss-battle' && idx === blueprint.length - 1
          ? 'memory-citadel-synthesis'
          : q.primaryConceptId,
    };
  });
}
