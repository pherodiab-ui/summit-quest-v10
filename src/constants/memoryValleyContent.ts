import type { SupportiveDiscoverCard } from '../types/supportive';
import type { MiniGameDescriptor } from '../components/activities/worlds/shared/SupportivePracticeHub';

export const MEMORY_VALLEY_MINI_GAME_LIST: MiniGameDescriptor[] = [
  {
    id: 'memory-match',
    title: 'Memory Match',
    subtitle: 'Observe symbol-and-concept pairs without timers, then match each pair accurately.',
    recommendedForLevelIds: ['mv-01-spatial-grid'],
  },
  {
    id: 'spatial-explorer',
    title: 'Spatial Explorer',
    subtitle: 'Study marker locations on a coordinate grid at your own pace and place them back.',
    recommendedForLevelIds: ['mv-01-spatial-grid'],
  },
  {
    id: 'sequence-bridge',
    title: 'Sequence Bridge',
    subtitle: 'Hold an ordered trail of symbols or steps in mind and rebuild the sequence cleanly.',
    recommendedForLevelIds: ['mv-02-rule-sequence'],
  },
  {
    id: 'word-basket',
    title: 'Word Basket',
    subtitle: 'Remember a target list of words and pick only the ones that were actually shown.',
    recommendedForLevelIds: ['mv-02-rule-sequence', 'mv-04-chunking-recall'],
  },
  {
    id: 'pattern-keeper',
    title: 'Pattern Keeper',
    subtitle: 'Identify and extend visual, geometric, or numeric sequence rules from memory.',
    recommendedForLevelIds: ['mv-03-pattern-matching'],
  },
  {
    id: 'memory-detective',
    title: 'Memory Detective',
    subtitle: 'Compare two observations across passes to spot which item or position shifted.',
    recommendedForLevelIds: ['mv-03-pattern-matching', 'mv-05-memory-citadel'],
  },
  {
    id: 'chunking-workshop',
    title: 'Chunking Workshop',
    subtitle: 'Group scattered items into meaningful semantic categories for stronger recall.',
    recommendedForLevelIds: ['mv-04-chunking-recall'],
  },
  {
    id: 'story-sequence-memory',
    title: 'Story Sequence Memory',
    subtitle: 'Study brief 3-to-5 event field notes and reconstruct their exact narrative order.',
    recommendedForLevelIds: ['mv-04-chunking-recall', 'mv-05-memory-citadel'],
  },
];

export interface ChunkingLabDataset {
  id: string;
  title: string;
  rawItems: { id: string; label: string; category: string }[];
  categories: string[];
  strategyTip: string;
}

export const CHUNKING_LAB_DATASETS: ChunkingLabDataset[] = [
  {
    id: 'chunk-field-pack',
    title: 'Field Survey Expedition Pack (9 items -> 3 categories)',
    categories: ['Navigation', 'Measurement', 'Shelter & Weather'],
    rawItems: [
      { id: 'ci-1', label: 'Pocket Compass', category: 'Navigation' },
      { id: 'ci-2', label: 'Steel Ruler', category: 'Measurement' },
      { id: 'ci-3', label: 'Rain Shell', category: 'Shelter & Weather' },
      { id: 'ci-4', label: 'Trail Map', category: 'Navigation' },
      { id: 'ci-5', label: 'Thermometer', category: 'Measurement' },
      { id: 'ci-6', label: 'Dry Blanket', category: 'Shelter & Weather' },
      { id: 'ci-7', label: 'Landmark Log', category: 'Navigation' },
      { id: 'ci-8', label: 'Stopwatch', category: 'Measurement' },
      { id: 'ci-9', label: 'Tarp Cord', category: 'Shelter & Weather' },
    ],
    strategyTip: 'Grouping 9 random tools into 3 themes cuts mental load from 9 items to 3 memorable clusters.',
  },
  {
    id: 'chunk-geometry-kit',
    title: 'Geometry Concepts Pack (9 items -> 3 categories)',
    categories: ['Triangle Types', 'Angle Pairs', 'Special Lines'],
    rawItems: [
      { id: 'gi-1', label: 'Equilateral', category: 'Triangle Types' },
      { id: 'gi-2', label: 'Complementary (90°)', category: 'Angle Pairs' },
      { id: 'gi-3', label: 'Altitude', category: 'Special Lines' },
      { id: 'gi-4', label: 'Isosceles', category: 'Triangle Types' },
      { id: 'gi-5', label: 'Supplementary (180°)', category: 'Angle Pairs' },
      { id: 'gi-6', label: 'Median', category: 'Special Lines' },
      { id: 'gi-7', label: 'Scalene', category: 'Triangle Types' },
      { id: 'gi-8', label: 'Vertically Opposite', category: 'Angle Pairs' },
      { id: 'gi-9', label: 'Angle Bisector', category: 'Special Lines' },
    ],
    strategyTip: 'Linking new vocabulary to an existing category gives working memory an instant retrieval hook.',
  },
  {
    id: 'chunk-number-codes',
    title: 'Beacon Station Codes (12 digits -> 4 meaningful chunks)',
    categories: ['Years & Dates', 'Round Hundreds'],
    rawItems: [
      { id: 'ni-1', label: '1980 · Dawn Beacon', category: 'Years & Dates' },
      { id: 'ni-2', label: '2026 · Summit Year', category: 'Years & Dates' },
      { id: 'ni-3', label: '300 · Harbor Depth', category: 'Round Hundreds' },
      { id: 'ni-4', label: '700 · Ridge Elevation', category: 'Round Hundreds' },
    ],
    strategyTip: 'Chunking long numeric strings into recognizable pairs or dates beats repeating single digits.',
  },
];

export const MEMORY_VALLEY_DISCOVER_CARDS: Record<string, SupportiveDiscoverCard[]> = {
  'mv-01-spatial-grid': [
    {
      id: 'mv01-card-1',
      worldId: 'memory-valley',
      levelId: 'mv-01-spatial-grid',
      order: 1,
      conceptId: 'spatial-position-recall',
      title: 'Spatial Anchors Beat Raw Guessing',
      explanation:
        'Memory Valley is completely untimed—there are never stressful countdown clocks. To remember positions on a grid, notice landmarks like corners, rows, or diagonal lines instead of staring passively.',
      keyTakeaways: [
        'Anchor coordinates with simple mental phrases: "Top-left corner (R1,C1) + center (R2,C2)".',
        'Reviewing an observation again is always allowed without penalty.',
      ],
      workedExample: 'Remembering beacons at (Row 1, Col 1) and (Row 2, Col 3) becomes "top-left, middle-right".',
      readAloudText: 'Memory Valley uses untimed recall. Anchor grid coordinates by describing corners, rows, or shapes in plain words.',
      checkQuestion: {
        id: 'mv01-disc-q1',
        worldId: 'memory-valley',
        levelId: 'mv-01-spatial-grid',
        domain: 'memory',
        conceptIds: ['spatial-position-recall'],
        primaryConceptId: 'spatial-position-recall',
        difficulty: 'beginner',
        miniGameId: 'discover-check',
        educationalObjective: 'Apply spatial landmark chunking to grid coordinates.',
        prompt: 'Which strategy helps working memory hold multiple grid positions most reliably?',
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: ['Link positions to corners, rows, or simple shapes'],
        choices: [
          {
            value: 'Link positions to corners, rows, or simple shapes',
            label: 'Link positions to corners, rows, or simple shapes',
          },
          {
            value: 'Rush as quickly as possible before looking carefully',
            label: 'Rush as quickly as possible before looking carefully',
          },
          {
            value: 'Avoid noticing which row or column items sit in',
            label: 'Avoid noticing which row or column items sit in',
          },
        ],
        hints: [
          'Visual patterns give memory an anchor.',
          'Think about naming positions like "top-left" or "L-shape".',
          'Linking positions to corners, rows, or simple shapes strengthens recall.',
        ],
        workedSolution: 'Naming corners, rows, or shapes turns isolated dots into a single memorable picture.',
        feedbackCorrect: 'Exactly! Giving positions a visual story makes recall steady and calm.',
        feedbackRetry: 'Remember: Memory Valley encourages calm visual patterns, never rushing.',
        stimulusRef: 'mv01-card-1',
        seed: 3101,
      },
    },
  ],
  'mv-02-rule-sequence': [
    {
      id: 'mv02-card-1',
      worldId: 'memory-valley',
      levelId: 'mv-02-rule-sequence',
      order: 1,
      conceptId: 'sequence-order-recall',
      title: 'Hold Sequences Using First-Last Anchors & Story Links',
      explanation:
        'When memorizing an ordered sequence or short list of words, anchor the first and last items first, then picture a quick visual link connecting one item to the next.',
      keyTakeaways: [
        'Repeat sequences calmly in 2–3 item phrases rather than one long blur.',
        'Watch for plausible distractors that were never in the original basket.',
      ],
      workedExample: 'Sequence "Lantern -> Bridge -> Peak": picture carrying a lantern onto a bridge below the peak.',
      readAloudText: 'Anchor the first and last items of a sequence, then connect neighbors with a quick mental picture.',
      checkQuestion: {
        id: 'mv02-disc-q1',
        worldId: 'memory-valley',
        levelId: 'mv-02-rule-sequence',
        domain: 'memory',
        conceptIds: ['sequence-order-recall'],
        primaryConceptId: 'sequence-order-recall',
        difficulty: 'beginner',
        miniGameId: 'discover-check',
        educationalObjective: 'Apply sequence rehearsal strategy.',
        prompt: 'What is a calm way to hold a 5-item sequence in order?',
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: ['Split into a 3-item group and a 2-item group and link them'],
        choices: [
          {
            value: 'Split into a 3-item group and a 2-item group and link them',
            label: 'Split into a 3-item group and a 2-item group and link them',
          },
          {
            value: 'Try to remember only the middle letter of item three',
            label: 'Try to remember only the middle letter of item three',
          },
          {
            value: 'Mix all items randomly while reading',
            label: 'Mix all items randomly while reading',
          },
        ],
        hints: [
          'Chunking reduces 5 single items into 2 small pairs/trios.',
          'Look for grouping 3 + 2 in order.',
          'Splitting into small linked chunks preserves order cleanly.',
        ],
        workedSolution: 'Grouping 5 items into 3 + 2 keeps working memory comfortable without losing sequence order.',
        feedbackCorrect: 'Well done! Small ordered chunks make sequence bridges effortless.',
        feedbackRetry: 'Look for the strategy that groups items cleanly in small chunks.',
        stimulusRef: 'mv02-card-1',
        seed: 3201,
      },
    },
  ],
  'mv-03-pattern-matching': [
    {
      id: 'mv03-card-1',
      worldId: 'memory-valley',
      levelId: 'mv-03-pattern-matching',
      order: 1,
      conceptId: 'pattern-reproduction',
      title: 'Spot the Underlying Rule Before Repeating a Pattern',
      explanation:
        'Working memory holds a rule ("+3 each step" or "alternate circle, triangle, square") far more easily than memorizing 6 separate tiles. In Change Lookout, scan row by row to spot which detail shifted.',
      keyTakeaways: [
        'Ask: "What repeats or changes steadily from step 1 to step 2?"',
        'Scan calmly left-to-right when comparing two snapshots.',
      ],
      workedExample: 'Seeing [4, 7, 10, 13] -> store one rule (+3) instead of memorizing four separate numbers.',
      readAloudText: 'Store the pattern rule instead of every single item, and scan left to right when spotting changes.',
      checkQuestion: {
        id: 'mv03-disc-q1',
        worldId: 'memory-valley',
        levelId: 'mv-03-pattern-matching',
        domain: 'memory',
        conceptIds: ['pattern-reproduction', 'change-detection-recall'],
        primaryConceptId: 'pattern-reproduction',
        difficulty: 'intermediate',
        miniGameId: 'discover-check',
        educationalObjective: 'Compress sequence recall using explicit pattern rules.',
        prompt: 'Why does noticing the rule ("add 4 each step") help recall [5, 9, 13, 17, 21]?',
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: ['Storing one start value and one rule takes less memory than 5 separate facts'],
        choices: [
          {
            value: 'Storing one start value and one rule takes less memory than 5 separate facts',
            label: 'Storing one start value and one rule takes less memory than 5 separate facts',
          },
          {
            value: 'Rules automatically erase the starting number',
            label: 'Rules automatically erase the starting number',
          },
          {
            value: 'It forces you to memorize backwards',
            label: 'It forces you to memorize backwards',
          },
        ],
        hints: [
          'Compare holding 5 unrelated numbers versus "start at 5, +4".',
          'Rules compress information.',
          'One start value + one rule takes much less working memory.',
        ],
        workedSolution: 'Storing "start at 5, add 4" lets you reconstruct any term reliably.',
        feedbackCorrect: 'Spot on! Pattern rules compress working-memory load smoothly.',
        feedbackRetry: 'Think about how rules lighten how many separate facts you hold.',
        stimulusRef: 'mv03-card-1',
        seed: 3301,
      },
    },
  ],
  'mv-04-chunking-recall': [
    {
      id: 'mv04-card-1',
      worldId: 'memory-valley',
      levelId: 'mv-04-chunking-recall',
      order: 1,
      conceptId: 'semantic-chunking-strategy',
      title: 'Semantic Chunking & Narrative Event Memory',
      explanation:
        'Organizing scattered facts by shared meaning ("tools", "weather", "route") or cause-and-effect ("packed map -> hiked ridge -> sketched overlook") builds lasting memory trails.',
      keyTakeaways: [
        'Group 6–9 items into 2–3 clear category baskets.',
        'Trace story events using cause-and-effect: what had to happen before the next event?',
      ],
      workedExample: 'Grouping "oak, compass, cedar, lantern, pine, map" into Trees (3) + Trail Gear (3).',
      readAloudText: 'Semantic chunking sorts items into meaningful categories and connects story steps by cause and effect.',
      checkQuestion: {
        id: 'mv04-disc-q1',
        worldId: 'memory-valley',
        levelId: 'mv-04-chunking-recall',
        domain: 'memory',
        conceptIds: ['semantic-chunking-strategy'],
        primaryConceptId: 'semantic-chunking-strategy',
        difficulty: 'intermediate',
        miniGameId: 'discover-check',
        educationalObjective: 'Identify effective semantic chunking.',
        prompt: 'Which grouping best uses semantic chunking for [prism, lens, fern, moss, telescope, lichen]?',
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: ['Optical tools (prism, lens, telescope) + Forest plants (fern, moss, lichen)'],
        choices: [
          {
            value: 'Optical tools (prism, lens, telescope) + Forest plants (fern, moss, lichen)',
            label: 'Optical tools (prism, lens, telescope) + Forest plants (fern, moss, lichen)',
          },
          {
            value: 'Keep all six completely ungrouped',
            label: 'Keep all six completely ungrouped',
          },
          {
            value: 'Group only words containing the letter E',
            label: 'Group only words containing the letter E',
          },
        ],
        hints: [
          'Look for natural meaning themes shared by three items each.',
          'Three items help optics/viewing light; three grow on forest floors.',
          'Optical tools + Forest plants forms two memorable meaning groups.',
        ],
        workedSolution: 'Sorting by meaning ("Optical tools" & "Forest plants") creates clean semantic hooks.',
        feedbackCorrect: 'Great chunking! Meaningful themes stick far better than random lists.',
        feedbackRetry: 'Group the items by what they mean and do.',
        stimulusRef: 'mv04-card-1',
        seed: 3401,
      },
    },
  ],
  'mv-05-memory-citadel': [
    {
      id: 'mv05-card-1',
      worldId: 'memory-valley',
      levelId: 'mv-05-memory-citadel',
      order: 1,
      conceptId: 'memory-citadel-synthesis',
      title: 'Memory Citadel Capstone',
      explanation:
        'Put all Memory Valley strategies together calmly: spatial grid anchors, ordered chunking, pattern rule compression, change detection, and story event linking—always at your own untimed pace.',
      keyTakeaways: [
        'Take your time on Step 1 observation before tapping Start Recall.',
        'Check whether Review Observation Again helps verify tricky details.',
      ],
      workedExample: 'Pairing spatial position cues with semantic chunks prepares you for complex academic multi-step tasks.',
      readAloudText: 'In the Memory Citadel Capstone, combine spatial anchors, chunking, pattern rules, and untimed calm recall.',
      checkQuestion: {
        id: 'mv05-disc-q1',
        worldId: 'memory-valley',
        levelId: 'mv-05-memory-citadel',
        domain: 'memory',
        conceptIds: ['memory-citadel-synthesis'],
        primaryConceptId: 'memory-citadel-synthesis',
        difficulty: 'advanced',
        miniGameId: 'discover-check',
        educationalObjective: 'Select appropriate recall strategy per task type.',
        prompt: 'Which combination matches spatial grid tasks AND multi-item word lists cleanly?',
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: ['Visual corner/shape anchors for grids; category chunking for word lists'],
        choices: [
          {
            value: 'Visual corner/shape anchors for grids; category chunking for word lists',
            label: 'Visual corner/shape anchors for grids; category chunking for word lists',
          },
          {
            value: 'Ignore visual layout and guess without reading',
            label: 'Ignore visual layout and guess without reading',
          },
          {
            value: 'Rush past observation without noticing categories',
            label: 'Rush past observation without noticing categories',
          },
        ],
        hints: [
          'Match spatial tasks with visual anchors and verbal lists with meaning categories.',
          'Both strategies lower working-memory strain without time pressure.',
          'Visual anchors for grids + category chunking for word lists.',
        ],
        workedSolution: 'Using visual-spatial anchors for grids and semantic categories for words fits each format cleanly.',
        feedbackCorrect: 'Ready for the Memory Citadel Capstone!',
        feedbackRetry: 'Pair visual grid tasks with spatial anchors, and word lists with categories.',
        stimulusRef: 'mv05-card-1',
        seed: 3501,
      },
    },
  ],
};
