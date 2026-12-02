import type { DifficultyTier } from '../types/activity';
import type {
  FocusCityConceptId,
  SupportiveDependencyNode,
  SupportiveDiscoverCard,
} from '../types/supportive';
import type { MiniGameDescriptor } from '../components/activities/worlds/shared/SupportivePracticeHub';

export const FOCUS_CITY_MINI_GAME_LIST: MiniGameDescriptor[] = [
  {
    id: 'rule-switch',
    title: 'Rule Switch',
    subtitle: 'Apply explicit changing sorting rules accurately',
    recommendedForLevelIds: ['fc-01-impulse-gate', 'fc-05-observatory-capstone'],
  },
  {
    id: 'relevant-info-detective',
    title: 'Relevant Info Detective',
    subtitle: 'Separate needed problem clues from extra details',
    recommendedForLevelIds: ['fc-01-impulse-gate', 'fc-05-observatory-capstone'],
  },
  {
    id: 'task-planner',
    title: 'Task Planner',
    subtitle: 'Sequence realistic school and lab steps cleanly',
    recommendedForLevelIds: ['fc-02-task-planning', 'fc-05-observatory-capstone'],
  },
  {
    id: 'priority-puzzle',
    title: 'Priority Puzzle',
    subtitle: 'Honor deadlines and dependencies across valid plans',
    recommendedForLevelIds: ['fc-02-task-planning', 'fc-05-observatory-capstone'],
  },
  {
    id: 'instruction-navigator',
    title: 'Instruction Navigator',
    subtitle: 'Follow multistep directions and conditions step by step',
    recommendedForLevelIds: ['fc-03-instruction-filtering'],
  },
  {
    id: 'organization-workshop',
    title: 'Organization Workshop',
    subtitle: 'Match fictional supplies and tasks to functional groups',
    recommendedForLevelIds: ['fc-03-instruction-filtering'],
  },
  {
    id: 'goal-builder',
    title: 'Goal Builder',
    subtitle: 'Break broad goals into concrete, ordered action steps',
    recommendedForLevelIds: ['fc-04-goal-organization'],
  },
  {
    id: 'checkpoint-challenge',
    title: 'Checkpoint Challenge',
    subtitle: 'Catch missing constraints or errors before submitting',
    recommendedForLevelIds: ['fc-04-goal-organization', 'fc-05-observatory-capstone'],
  },
];

export const FOCUS_CITY_DISCOVER_CARDS: Record<string, SupportiveDiscoverCard[]> = {
  'fc-01-impulse-gate': [
    {
      id: 'fc-01-card-1',
      worldId: 'focus-city',
      levelId: 'fc-01-impulse-gate',
      order: 1,
      conceptId: 'rule-switching-flexibility',
      title: 'Pause & Check the Active Rule Banner',
      explanation:
        'When a worksheet or class assignment switches directions between Part A and Part B, rushing from habit causes avoidable slips. Reading the explicit rule cue first keeps your strategy flexible.',
      keyTakeaways: [
        'Check the current rule headline before picking an answer.',
        'Rule switches are always announced cleanly—look for what changed (e.g., due date vs. lab safety).',
      ],
      workedExample:
        'Part A asks to sort science supplies by Material (glass vs. plastic). Part B announces CURRENT RULE: Sort by Storage Shelf (Heat Safe vs. Cold Locker). Checking the banner prevents placing plastic on the heat shelf.',
      readAloudText:
        'Pause and check the active rule banner before sorting items so a change in instructions does not trip you up.',
      checkQuestion: {
        id: 'fc-01-dcheck-1',
        worldId: 'focus-city',
        levelId: 'fc-01-impulse-gate',
        domain: 'executive-function',
        conceptIds: ['rule-switching-flexibility'],
        primaryConceptId: 'rule-switching-flexibility',
        difficulty: 'beginner',
        miniGameId: 'discover-check',
        educationalObjective: 'Apply an explicitly updated sorting rule.',
        activeRuleLabel: 'CURRENT RULE: Sort by whether the item needs Electricity, NOT by room.',
        prompt: 'Following the CURRENT RULE banner above, which category fits a Desk Lamp?',
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: ['Uses Electricity'],
        choices: [
          { value: 'Uses Electricity', label: 'Uses Electricity' },
          { value: 'Study Bedroom', label: 'Study Bedroom (Room)' },
          { value: 'Paper Goods', label: 'Paper Goods' },
          { value: 'No Power Needed', label: 'No Power Needed' },
        ],
        hints: [
          'Read the Active Rule Notice box carefully.',
          'Ignore which room the lamp belongs in; sort by power requirement.',
          'A desk lamp plugs in, so choose "Uses Electricity".',
        ],
        workedSolution: 'The updated rule specifies sorting by electricity use rather than room location.',
        feedbackCorrect: 'Spot on—you checked the updated rule notice first.',
        feedbackRetry: 'Re-read the Active Rule Notice: sort by electricity requirement, not room.',
        stimulusRef: 'fc-01-card-1',
        seed: 5101,
      },
    },
    {
      id: 'fc-01-card-2',
      worldId: 'focus-city',
      levelId: 'fc-01-impulse-gate',
      order: 2,
      conceptId: 'relevant-info-filtering',
      title: 'Separate Essential Facts from Background Story',
      explanation:
        'Grade 8 word problems and project briefs often include fun context—like backpack colors, weather notes, or student names—that does not affect the plan. Highlighting only the needed numbers and constraints clears clutter.',
      keyTakeaways: [
        'Ask: "Does changing this detail change the answer or schedule?"',
        'Set aside decorative details calmly so your working steps stay uncluttered.',
      ],
      workedExample:
        'Prompt: "On a rainy Tuesday, Maya buys 3 notebooks at $4 each for science class using her blue pencil case." Essential facts for total cost: 3 notebooks and $4 each. Rainy Tuesday and blue pencil case are irrelevant.',
      readAloudText:
        'Identify which facts are required to solve the task and set aside extra background details.',
      checkQuestion: {
        id: 'fc-01-dcheck-2',
        worldId: 'focus-city',
        levelId: 'fc-01-impulse-gate',
        domain: 'executive-function',
        conceptIds: ['relevant-info-filtering'],
        primaryConceptId: 'relevant-info-filtering',
        difficulty: 'beginner',
        miniGameId: 'discover-check',
        educationalObjective: 'Filter relevant facts from distractor details.',
        prompt:
          'Prompt: "Tariq needs 120 minutes total to edit 4 lab slides before 6:00 PM; his folder is green." Which detail is NOT needed to plan the timing?',
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: ['The green folder'],
        choices: [
          { value: 'The green folder', label: 'His folder is green' },
          { value: '120 minutes needed', label: '120 minutes editing time' },
          { value: '6:00 PM deadline', label: 'The 6:00 PM deadline' },
          { value: '4 lab slides', label: '4 lab slides to edit' },
        ],
        hints: [
          'Ask which detail has zero effect on timing or workload.',
          'Deadlines and minutes affect the schedule; color does not.',
          'Choose "His folder is green".',
        ],
        workedSolution: 'Folder color has no effect on when Tariq should start or how long editing takes.',
        feedbackCorrect: 'Clean filtering—you separated color clutter from timing constraints.',
        feedbackRetry: 'Check which item does not affect minutes or deadlines.',
        stimulusRef: 'fc-01-card-2',
        seed: 5102,
      },
    },
  ],
  'fc-02-task-planning': [
    {
      id: 'fc-02-card-1',
      worldId: 'focus-city',
      levelId: 'fc-02-task-planning',
      order: 1,
      conceptId: 'task-sequencing-steps',
      title: 'Order Steps by Real Dependencies',
      explanation:
        'Some project steps strictly depend on an earlier step—you cannot proofread a paragraph before drafting it. Other independent tasks can be done in flexible order.',
      keyTakeaways: [
        'Complete prerequisite tasks before tasks that depend on them.',
        'When two tasks have no dependency between them, either order can be valid.',
      ],
      workedExample:
        'For a science lab: Gather goggles & ruler (no prerequisite), Measure plant heights (depends on ruler), Graph results (depends on measurements).',
      readAloudText:
        'Order tasks so every prerequisite step happens before the step that relies on it.',
      checkQuestion: {
        id: 'fc-02-dcheck-1',
        worldId: 'focus-city',
        levelId: 'fc-02-task-planning',
        domain: 'executive-function',
        conceptIds: ['priority-dependency-ordering'],
        primaryConceptId: 'priority-dependency-ordering',
        difficulty: 'beginner',
        miniGameId: 'discover-check',
        educationalObjective: 'Choose a valid first step considering dependencies.',
        prompt:
          'You want to print a poster, write the draft text, and check spelling. Which step MUST happen first?',
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: ['Write the draft text'],
        choices: [
          { value: 'Write the draft text', label: 'Write the draft text' },
          { value: 'Check spelling', label: 'Check spelling' },
          { value: 'Print the final poster', label: 'Print the final poster' },
          { value: 'Laminate the printout', label: 'Laminate the printout' },
        ],
        hints: [
          'What must exist before you can spell-check or print?',
          'You need written words before editing or printing.',
          'Select "Write the draft text".',
        ],
        workedSolution: 'Writing the draft creates the content that spell-checking and printing depend on.',
        feedbackCorrect: 'Right—drafting is the root prerequisite.',
        feedbackRetry: 'Think about which action produces the words needed by every later step.',
        stimulusRef: 'fc-02-card-1',
        seed: 5201,
      },
    },
  ],
  'fc-03-instruction-filtering': [
    {
      id: 'fc-03-card-1',
      worldId: 'focus-city',
      levelId: 'fc-03-instruction-filtering',
      order: 1,
      conceptId: 'multistep-instruction-following',
      title: 'Check Every Constraint in Multistep Directions',
      explanation:
        'Complex school assignments bundle conditions together—like "save as PDF, include units, and skip Question 4 if you finished the bonus". Checking off each clause one by one keeps nothing missed.',
      keyTakeaways: [
        'Number or highlight conditional words like IF, EXCEPT, and BEFORE.',
        'Group supplies into action buckets (Tools, Reference Notes, Drafts) so desk setup stays calm.',
      ],
      workedExample:
        'Instruction: "Put lab notes in the Research Binder, label the folder Week 3, and only submit the graph—not the scratch calculations."',
      readAloudText:
        'Break multistep directions into numbered checks and look closely for words like if, except, and before.',
      checkQuestion: {
        id: 'fc-03-dcheck-1',
        worldId: 'focus-city',
        levelId: 'fc-03-instruction-filtering',
        domain: 'executive-function',
        conceptIds: ['multistep-instruction-following'],
        primaryConceptId: 'multistep-instruction-following',
        difficulty: 'beginner',
        miniGameId: 'discover-check',
        educationalObjective: 'Apply conditional multistep assignment instructions.',
        prompt:
          'Directions: "Write your nickname at the top. Circle ONLY even numbers above 10. Do NOT circle 12 if it is written in italics." If 12 is italicized, which numbers in [8, 12(italic), 14, 15, 18] do you circle?',
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: ['14 and 18'],
        choices: [
          { value: '14 and 18', label: '14 and 18' },
          { value: '12, 14, and 18', label: '12, 14, and 18' },
          { value: '8, 14, and 18', label: '8, 14, and 18' },
          { value: '14, 15, and 18', label: '14, 15, and 18' },
        ],
        hints: [
          'Check rule 1: even AND above 10 (eliminates 8 and 15).',
          'Check rule 2: skip 12 because it is in italics.',
          'Only 14 and 18 satisfy every condition.',
        ],
        workedSolution: '8 is not above 10, 15 is odd, and 12 is excluded by the italic exception, leaving 14 and 18.',
        feedbackCorrect: 'Precise instruction navigation—you honored every clause.',
        feedbackRetry: 'Check all three rules: above 10, even, and skip italic 12.',
        stimulusRef: 'fc-03-card-1',
        seed: 5301,
      },
    },
  ],
  'fc-04-goal-organization': [
    {
      id: 'fc-04-card-1',
      worldId: 'focus-city',
      levelId: 'fc-04-goal-organization',
      order: 1,
      conceptId: 'goal-decomposition',
      title: 'Shrink Big Goals + Run a Pre-Submission Self-Check',
      explanation:
        'A giant goal like "Finish History Project" feels vague and overwhelming. Breaking it into a 10-minute starter step, middle build steps, and a final self-check deck turns a fog into clear footing.',
      keyTakeaways: [
        'Start with a concrete first action (e.g., "Open outline doc & list 3 headings").',
        'Always save 5 minutes for a Self-Check Deck: Units? Name/Date? All prompt parts answered?',
      ],
      workedExample:
        'Before turning in a geometry quiz: 1) Check units (cm vs cm²), 2) Confirm question asked for angle or perimeter, 3) Verify arithmetic.',
      readAloudText:
        'Decompose broad goals into small starter actions and finish with a short self-check routine.',
      checkQuestion: {
        id: 'fc-04-dcheck-1',
        worldId: 'focus-city',
        levelId: 'fc-04-goal-organization',
        domain: 'executive-function',
        conceptIds: ['self-checking-review'],
        primaryConceptId: 'self-checking-review',
        difficulty: 'beginner',
        miniGameId: 'discover-check',
        educationalObjective: 'Identify an omitted constraint during a self-check review.',
        prompt:
          'Prompt required: "Explain the water cycle in 3 sentences and underline 1 evaporation example." Jordan wrote 3 accurate sentences about rain and clouds but underlined nothing. What should Jordan fix in Self-Check?',
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: ['Add an evaporation example and underline it'],
        choices: [
          {
            value: 'Add an evaporation example and underline it',
            label: 'Add an evaporation example and underline it',
          },
          { value: 'Delete two sentences', label: 'Delete two sentences so only 1 remains' },
          { value: 'Change the title font', label: 'Change the title font color' },
          { value: 'Nothing is missing', label: 'Nothing is missing; submit immediately' },
        ],
        hints: [
          'Compare Jordan’s draft against both parts of the prompt.',
          'Sentence count (3) is met, but the underlined evaporation example is missing.',
          'Select "Add an evaporation example and underline it".',
        ],
        workedSolution: 'Jordan satisfied the 3-sentence rule but missed underlining an evaporation example.',
        feedbackCorrect: 'Great catch—a quick self-check saves full credit.',
        feedbackRetry: 'Re-read both parts of the required prompt to spot what Jordan skipped.',
        stimulusRef: 'fc-04-card-1',
        seed: 5401,
      },
    },
  ],
  'fc-05-observatory-capstone': [
    {
      id: 'fc-05-card-1',
      worldId: 'focus-city',
      levelId: 'fc-05-observatory-capstone',
      order: 1,
      conceptId: 'observatory-capstone-synthesis',
      title: 'Observatory Planning Synthesis',
      explanation:
        'At the Observatory Capstone, you combine all Focus City habits: check rule banners first, strip away irrelevant clutter, respect task dependencies while keeping flexibility, and run a final self-check.',
      keyTakeaways: [
        'Calm planning is about clarity, not speed.',
        'Multiple valid plans exist whenever tasks are independent—focus on honoring true prerequisites.',
      ],
      workedExample:
        'Check rules -> Filter essential inputs -> Sequence dependencies -> Verify final output against requirements.',
      readAloudText:
        'Combine rule checking, information filtering, dependency planning, and self-checking calmly at the observatory capstone.',
      checkQuestion: {
        id: 'fc-05-dcheck-1',
        worldId: 'focus-city',
        levelId: 'fc-05-observatory-capstone',
        domain: 'executive-function',
        conceptIds: ['observatory-capstone-synthesis'],
        primaryConceptId: 'observatory-capstone-synthesis',
        difficulty: 'intermediate',
        miniGameId: 'discover-check',
        educationalObjective: 'Combine planning and self-checking principles.',
        prompt:
          'When two independent homework readings have no dependency on each other, what makes a schedule plan valid?',
        answerFormat: 'multiple-choice',
        validationMethod: 'exact-value',
        validAnswers: ['Both appear in the plan and all deadlines or prerequisites are respected'],
        choices: [
          {
            value: 'Both appear in the plan and all deadlines or prerequisites are respected',
            label: 'Both appear in the plan and all deadlines or prerequisites are respected',
          },
          {
            value: 'Only one arbitrary alphabetical order can ever work',
            label: 'Only one arbitrary alphabetical order can ever work',
          },
          {
            value: 'Skipping self-check saves essential constraints',
            label: 'Skipping self-check guarantees no mistakes',
          },
          {
            value: 'Decorative background notes must come first',
            label: 'Decorative background notes must be solved first',
          },
        ],
        hints: [
          'Think about how dependency graphs handle independent branches.',
          'Independent tasks can run in either order as long as constraints are honored.',
          'Choose the option honoring constraints and deadlines.',
        ],
        workedSolution: 'Independent tasks admit multiple valid orders whenever prerequisites and deadlines hold.',
        feedbackCorrect: 'Observatory strategy ready—you are set for the Capstone.',
        feedbackRetry: 'Remember that independent tasks allow flexible orderings if constraints hold.',
        stimulusRef: 'fc-05-card-1',
        seed: 5501,
      },
    },
  ],
};

export interface DagScenario {
  id: string;
  difficulty: DifficultyTier;
  miniGameId: 'task-planner' | 'priority-puzzle' | 'goal-builder' | 'world-challenge' | 'world-boss';
  conceptId: FocusCityConceptId;
  levelId: string;
  objective: string;
  prompt: string;
  nodes: SupportiveDependencyNode[];
  canonicalOrder: string[];
  hints: [string, string, string];
  workedSolution: string;
}

export const FOCUS_CITY_DAG_SCENARIOS: DagScenario[] = [
  // Beginner
  {
    id: 'dag-sci-poster-b',
    difficulty: 'beginner',
    miniGameId: 'task-planner',
    conceptId: 'task-sequencing-steps',
    levelId: 'fc-02-task-planning',
    objective: 'Sequence a science lab poster plan respecting dependencies.',
    prompt:
      'Build a valid work order for a Weather Poster. Notice two background research tasks can happen in either order before drafting!',
    nodes: [
      { id: 'pick-topic', label: 'Pick cloud type topic', dependsOn: [], deadlineNote: 'Start' },
      { id: 'gather-photos', label: 'Save 2 cloud photos', dependsOn: ['pick-topic'] },
      { id: 'read-notes', label: 'Read class textbook notes', dependsOn: ['pick-topic'] },
      { id: 'assemble-poster', label: 'Assemble poster & captions', dependsOn: ['gather-photos', 'read-notes'] },
    ],
    canonicalOrder: ['pick-topic', 'gather-photos', 'read-notes', 'assemble-poster'],
    hints: [
      'You must choose the cloud topic before saving matching photos or reading specific notes.',
      'Saving photos and reading notes are independent—do them in either order.',
      'Finish by assembling the poster after both research pieces are ready.',
    ],
    workedSolution:
      'Start with "Pick cloud type topic", complete "Save 2 cloud photos" and "Read class textbook notes" (either order), and end with "Assemble poster & captions".',
  },
  {
    id: 'dag-morning-pack-b',
    difficulty: 'beginner',
    miniGameId: 'priority-puzzle',
    conceptId: 'priority-dependency-ordering',
    levelId: 'fc-02-task-planning',
    objective: 'Prioritize school morning steps with multi-valid parallel options.',
    prompt:
      'Order these school prep steps. Packing your math binder and refilling your water bottle have no dependency on each other.',
    nodes: [
      { id: 'check-schedule', label: 'Check today’s timetable', dependsOn: [], deadlineNote: 'First check' },
      { id: 'pack-binder', label: 'Pack math binder & ruler', dependsOn: ['check-schedule'] },
      { id: 'fill-bottle', label: 'Refill water bottle', dependsOn: [] },
      { id: 'zip-bag', label: 'Zip backpack by the door', dependsOn: ['pack-binder', 'fill-bottle'] },
    ],
    canonicalOrder: ['check-schedule', 'pack-binder', 'fill-bottle', 'zip-bag'],
    hints: [
      'Check your timetable before packing your math binder.',
      'Refilling the water bottle has no prerequisites and can happen early or mid-plan.',
      'Zip the backpack last after both the binder and bottle are inside.',
    ],
    workedSolution:
      '"Check timetable" must precede "Pack math binder", while "Refill water bottle" fits anywhere before "Zip backpack by the door".',
  },
  {
    id: 'dag-vocab-goal-b',
    difficulty: 'beginner',
    miniGameId: 'goal-builder',
    conceptId: 'goal-decomposition',
    levelId: 'fc-04-goal-organization',
    objective: 'Break a study goal into small concrete steps.',
    prompt:
      'Decompose the goal "Prepare for Friday Vocabulary Check" into a valid step sequence.',
    nodes: [
      { id: 'list-words', label: 'List 10 target root words', dependsOn: [] },
      { id: 'make-cards', label: 'Write root clue flashcards', dependsOn: ['list-words'] },
      { id: 'quiz-self', label: 'Test yourself using flashcards', dependsOn: ['make-cards'] },
      { id: 'review-missed', label: 'Re-read missed words once', dependsOn: ['quiz-self'] },
    ],
    canonicalOrder: ['list-words', 'make-cards', 'quiz-self', 'review-missed'],
    hints: [
      'Start by gathering the 10 words on one list.',
      'Flashcards come next, then self-testing.',
      'Review missed words only after your self-test shows which ones slipped.',
    ],
    workedSolution: 'List words -> Make flashcards -> Self-test -> Review missed words.',
  },
  {
    id: 'dag-desk-reset-b',
    difficulty: 'beginner',
    miniGameId: 'task-planner',
    conceptId: 'task-sequencing-steps',
    levelId: 'fc-02-task-planning',
    objective: 'Sequence a calm workspace reset before starting homework.',
    prompt:
      'Plan a calm 5-minute study desk reset. Clearing loose wrappers and sharpening two pencils can happen in either order.',
    nodes: [
      { id: 'clear-surface', label: 'Clear empty bottles & wrappers', dependsOn: [] },
      { id: 'sharpen-pencils', label: 'Sharpen two pencils', dependsOn: [] },
      { id: 'open-planner', label: 'Open homework checklist', dependsOn: ['clear-surface'] },
      { id: 'start-task-1', label: 'Begin top checklist item', dependsOn: ['open-planner', 'sharpen-pencils'] },
    ],
    canonicalOrder: ['clear-surface', 'sharpen-pencils', 'open-planner', 'start-task-1'],
    hints: [
      'Clear the desk before laying out your open homework checklist.',
      'Sharpening pencils can be done first, second, or third as long as it precedes starting Task 1.',
      'Begin the top checklist item once desk, checklist, and pencils are ready.',
    ],
    workedSolution:
      'Clear surface -> Open checklist, plus sharpen pencils anytime before starting Task 1.',
  },

  // Intermediate
  {
    id: 'dag-lab-experiment-i',
    difficulty: 'intermediate',
    miniGameId: 'task-planner',
    conceptId: 'task-sequencing-steps',
    levelId: 'fc-02-task-planning',
    objective: 'Coordinate a two-branch Grade 8 science lab procedure.',
    prompt:
      'Arrange the Seed Germination Lab plan. Preparing labels and moistening cotton pads are independent setup tasks once trays are washed.',
    nodes: [
      { id: 'wash-trays', label: 'Wash two petri trays', dependsOn: [] },
      { id: 'write-labels', label: 'Write Dish A / Dish B labels', dependsOn: ['wash-trays'] },
      { id: 'dampen-pads', label: 'Dampen cotton pads evenly', dependsOn: ['wash-trays'] },
      { id: 'place-seeds', label: 'Place 5 seeds per dish', dependsOn: ['write-labels', 'dampen-pads'] },
      { id: 'record-day0', label: 'Record Day 0 photo & note', dependsOn: ['place-seeds'] },
    ],
    canonicalOrder: ['wash-trays', 'write-labels', 'dampen-pads', 'place-seeds', 'record-day0'],
    hints: [
      'Clean trays come first before adding labels or damp pads.',
      'Labels and cotton pads are parallel branches—either order works.',
      'Place seeds after both labels and pads are ready, then log Day 0.',
    ],
    workedSolution:
      'Wash trays -> (Write labels & Dampen pads in either order) -> Place seeds -> Record Day 0.',
  },
  {
    id: 'dag-deadline-triage-i',
    difficulty: 'intermediate',
    miniGameId: 'priority-puzzle',
    conceptId: 'priority-dependency-ordering',
    levelId: 'fc-02-task-planning',
    objective: 'Order assignments balancing urgent dependencies and independent prep.',
    prompt:
      'Organize after-school tasks respecting dependencies: Physics lab needs data checked before plotting; Reading journal can happen anytime before evening check.',
    nodes: [
      { id: 'read-rubric', label: 'Check Physics lab rubric', dependsOn: [], deadlineNote: 'Due Tomorrow' },
      { id: 'verify-units', label: 'Verify mass units (grams)', dependsOn: ['read-rubric'] },
      { id: 'plot-graph', label: 'Plot lab line graph', dependsOn: ['verify-units'] },
      { id: 'read-chapter', label: 'Read 1 short chapter', dependsOn: [], deadlineNote: 'Due Friday' },
      { id: 'evening-review', label: 'Pack finished work in folder', dependsOn: ['plot-graph', 'read-chapter'] },
    ],
    canonicalOrder: ['read-rubric', 'verify-units', 'plot-graph', 'read-chapter', 'evening-review'],
    hints: [
      'Physics rubric -> Verify units -> Plot graph must follow that dependency chain.',
      'Reading the short chapter has no prerequisite and fits anywhere before packing.',
      'Pack finished work at the end.',
    ],
    workedSolution:
      'Honor the chain Rubric -> Verify units -> Plot graph, place Read 1 short chapter anywhere before Evening review, and pack last.',
  },
  {
    id: 'dag-essay-goal-i',
    difficulty: 'intermediate',
    miniGameId: 'goal-builder',
    conceptId: 'goal-decomposition',
    levelId: 'fc-04-goal-organization',
    objective: 'Decompose a persuasive paragraph assignment cleanly.',
    prompt:
      'Break down "Write a Well-Supported Opinion Paragraph" into concrete, valid steps.',
    nodes: [
      { id: 'pick-claim', label: 'Choose clear central claim', dependsOn: [] },
      { id: 'find-fact1', label: 'Find Source Fact #1', dependsOn: ['pick-claim'] },
      { id: 'find-fact2', label: 'Find Source Fact #2', dependsOn: ['pick-claim'] },
      { id: 'draft-para', label: 'Draft claim + 2 facts paragraph', dependsOn: ['find-fact1', 'find-fact2'] },
      { id: 'check-rubric', label: 'Self-check citations & spelling', dependsOn: ['draft-para'] },
    ],
    canonicalOrder: ['pick-claim', 'find-fact1', 'find-fact2', 'draft-para', 'check-rubric'],
    hints: [
      'Pick your central claim first so you know what evidence fits.',
      'Find Source Fact #1 and #2 in either order.',
      'Draft the paragraph, then finish with a self-check.',
    ],
    workedSolution: 'Pick claim -> Find Fact #1 & #2 (either order) -> Draft -> Self-check.',
  },
  {
    id: 'dag-club-fair-i',
    difficulty: 'intermediate',
    miniGameId: 'priority-puzzle',
    conceptId: 'priority-dependency-ordering',
    levelId: 'fc-02-task-planning',
    objective: 'Plan a fictional Robotics Club booth setup with independent crews.',
    prompt:
      'Arrange the Robotics Booth setup plan respecting equipment prerequisites.',
    nodes: [
      { id: 'assign-table', label: 'Locate assigned gym table', dependsOn: [] },
      { id: 'tape-cables', label: 'Secure extension cord safely', dependsOn: ['assign-table'] },
      { id: 'stand-sign', label: 'Set up printed club banner', dependsOn: ['assign-table'] },
      { id: 'test-rover', label: 'Power on & test demo rover', dependsOn: ['tape-cables'] },
      { id: 'open-signups', label: 'Set out signup clipboard', dependsOn: ['stand-sign', 'test-rover'] },
    ],
    canonicalOrder: ['assign-table', 'tape-cables', 'stand-sign', 'test-rover', 'open-signups'],
    hints: [
      'Locate the table before placing cords or banners.',
      'Safety taping the cord must come before powering the demo rover.',
      'Open signups once both the banner and rover check are complete.',
    ],
    workedSolution:
      'Locate table -> (Secure cord -> Test rover) AND (Set up banner) -> Open signups.',
  },

  // Advanced
  {
    id: 'dag-observatory-project-a',
    difficulty: 'advanced',
    miniGameId: 'priority-puzzle',
    conceptId: 'priority-dependency-ordering',
    levelId: 'fc-05-observatory-capstone',
    objective: 'Coordinate a multi-branch Grade 8 presentation with deadline dependencies.',
    prompt:
      'Schedule a 6-step Astronomy Slide Presentation. Slide design and star-chart calculations run in parallel after picking the constellation.',
    nodes: [
      { id: 'choose-constellation', label: 'Select constellation focus', dependsOn: [] },
      { id: 'calc-angles', label: 'Compute altitude sight angles', dependsOn: ['choose-constellation'] },
      { id: 'sketch-chart', label: 'Create readable star map SVG', dependsOn: ['choose-constellation'] },
      { id: 'combine-slides', label: 'Combine chart + angle notes on slides', dependsOn: ['calc-angles', 'sketch-chart'] },
      { id: 'dry-run', label: 'Practice spoken pace with cue cards', dependsOn: ['combine-slides'] },
      { id: 'final-audit', label: 'Run pre-talk font & unit check', dependsOn: ['dry-run'] },
    ],
    canonicalOrder: [
      'choose-constellation',
      'calc-angles',
      'sketch-chart',
      'combine-slides',
      'dry-run',
      'final-audit',
    ],
    hints: [
      'Select the constellation before calculating angles or sketching the map.',
      'Calculate angles and sketch the chart in either order before combining slides.',
      'Practice with cue cards before the final unit/font audit.',
    ],
    workedSolution:
      'Select constellation -> (Compute angles & Sketch star map) -> Combine slides -> Practice -> Final audit.',
  },
  {
    id: 'dag-coding-sprint-a',
    difficulty: 'advanced',
    miniGameId: 'goal-builder',
    conceptId: 'goal-decomposition',
    levelId: 'fc-04-goal-organization',
    objective: 'Decompose a geometry mini-project cleanly across test-first steps.',
    prompt:
      'Organize a fictional Grade 8 Calculator Script goal honoring design and verification dependencies.',
    nodes: [
      { id: 'define-formulas', label: 'Write down triangle area & perimeter rules', dependsOn: [] },
      { id: 'pick-test-cases', label: 'Create 3 hand-checked sample cases', dependsOn: ['define-formulas'] },
      { id: 'draft-logic', label: 'Draft step-by-step calculation logic', dependsOn: ['define-formulas'] },
      { id: 'run-checks', label: 'Verify logic against the 3 sample cases', dependsOn: ['pick-test-cases', 'draft-logic'] },
      { id: 'clean-labels', label: 'Add clear unit labels to output', dependsOn: ['run-checks'] },
    ],
    canonicalOrder: ['define-formulas', 'pick-test-cases', 'draft-logic', 'run-checks', 'clean-labels'],
    hints: [
      'Write down the formulas first.',
      'Sample test cases and draft logic both stem from the formulas (either order works).',
      'Verify outputs against sample cases before polishing final labels.',
    ],
    workedSolution:
      'Define formulas -> (Create sample cases & Draft logic) -> Verify against sample cases -> Add unit labels.',
  },
  {
    id: 'dag-bridge-model-a',
    difficulty: 'advanced',
    miniGameId: 'task-planner',
    conceptId: 'task-sequencing-steps',
    levelId: 'fc-02-task-planning',
    objective: 'Plan a multi-dependency engineering bridge model.',
    prompt:
      'Sequence a balsa-wood truss bridge build so glue cure and blueprint checks never collide.',
    nodes: [
      { id: 'draw-blueprint', label: 'Draw 1:1 scale truss blueprint', dependsOn: [] },
      { id: 'cut-struts', label: 'Measure & cut truss struts', dependsOn: ['draw-blueprint'] },
      { id: 'build-deck', label: 'Measure & cut flat roadbed deck', dependsOn: ['draw-blueprint'] },
      { id: 'glue-trusses', label: 'Glue left & right truss frames', dependsOn: ['cut-struts'] },
      { id: 'join-deck', label: 'Attach deck to cured trusses', dependsOn: ['glue-trusses', 'build-deck'] },
      { id: 'log-weight', label: 'Weigh bridge before load test', dependsOn: ['join-deck'] },
    ],
    canonicalOrder: ['draw-blueprint', 'cut-struts', 'build-deck', 'glue-trusses', 'join-deck', 'log-weight'],
    hints: [
      'Draw the 1:1 blueprint before cutting any struts or roadbed.',
      'Struts must be cut before gluing trusses; the roadbed cut can happen anytime after the blueprint.',
      'Join the deck after both trusses and deck are ready, then log bridge weight.',
    ],
    workedSolution:
      'Blueprint -> (Cut struts -> Glue trusses) AND (Cut deck) -> Join deck -> Weigh bridge.',
  },
];

export interface RuleSwitchItem {
  id: string;
  difficulty: DifficultyTier;
  activeRuleLabel: string;
  prompt: string;
  validAnswer: string;
  choices: { value: string; label: string }[];
  hints: [string, string, string];
  workedSolution: string;
}

export const FOCUS_CITY_RULE_SWITCH_ITEMS: RuleSwitchItem[] = [
  {
    id: 'rs-b-1',
    difficulty: 'beginner',
    activeRuleLabel: 'CURRENT RULE: Group by DUE DAY (Today vs. Friday), NOT by subject.',
    prompt: 'A "Math Practice Sheet due Today" arrives after you sorted English by subject. Where does it go now?',
    validAnswer: 'Today Bin',
    choices: [
      { value: 'Today Bin', label: 'Today Bin' },
      { value: 'Friday Bin', label: 'Friday Bin' },
      { value: 'Math Shelf', label: 'Math Shelf (Subject)' },
      { value: 'Completed Tray', label: 'Completed Tray' },
    ],
    hints: [
      'Check the Active Rule Notice above: subject shelves are paused.',
      'The new rule sorts strictly by due day.',
      'Since it is due Today, choose "Today Bin".',
    ],
    workedSolution: 'The active rule switches sorting from subject to due day, so "Today Bin" applies.',
  },
  {
    id: 'rs-b-2',
    difficulty: 'beginner',
    activeRuleLabel: 'CURRENT RULE: Sort by SHAPE (Circle vs. Polygon), NOT by color.',
    prompt: 'Earlier you sorted blue tiles together. Under the NEW rule, where does a Blue Hexagon belong?',
    validAnswer: 'Polygon Group',
    choices: [
      { value: 'Polygon Group', label: 'Polygon Group' },
      { value: 'Blue Pile', label: 'Blue Pile (Color)' },
      { value: 'Circle Group', label: 'Circle Group' },
      { value: 'Discard Pile', label: 'Discard Pile' },
    ],
    hints: [
      'Ignore color now—look at the updated Shape rule.',
      'A hexagon has 6 straight sides.',
      'Place it in the Polygon Group.',
    ],
    workedSolution: 'A hexagon is a polygon; sorting by color would violate the updated rule.',
  },
  {
    id: 'rs-b-3',
    difficulty: 'beginner',
    activeRuleLabel: 'CURRENT RULE: Tag by TOOL SIZE (Fits in Pencil Case vs. Backpack Only).',
    prompt: 'Where should a 30 cm wooden ruler be tagged under the active rule?',
    validAnswer: 'Backpack Only',
    choices: [
      { value: 'Backpack Only', label: 'Backpack Only' },
      { value: 'Fits in Pencil Case', label: 'Fits in Pencil Case' },
      { value: 'Wood Material Bin', label: 'Wood Material Bin' },
      { value: 'Math Class Tray', label: 'Math Class Tray' },
    ],
    hints: [
      'Check the current rule: sort by whether it fits inside a standard 20 cm pencil case.',
      'A 30 cm ruler is longer than a compact pencil case.',
      'Select "Backpack Only".',
    ],
    workedSolution: 'A 30 cm ruler requires the backpack rather than a compact pencil case.',
  },
  {
    id: 'rs-b-4',
    difficulty: 'beginner',
    activeRuleLabel: 'CURRENT RULE: Sort by SOUND vs. SILENT Study Mode.',
    prompt: 'Following the current rule, how do you label "Reading Flashcards Silently to Yourself"?',
    validAnswer: 'Silent Study',
    choices: [
      { value: 'Silent Study', label: 'Silent Study' },
      { value: 'Audio / Spoken Mode', label: 'Audio / Spoken Mode' },
      { value: 'Vocabulary Topic', label: 'Vocabulary Topic' },
      { value: 'Afternoon Slot', label: 'Afternoon Slot' },
    ],
    hints: [
      'Look at whether the activity produces room sound.',
      'Reading silently makes zero sound.',
      'Tag it "Silent Study".',
    ],
    workedSolution: 'Under the Sound vs. Silent rule, quiet flashcard review belongs in Silent Study.',
  },
  {
    id: 'rs-i-1',
    difficulty: 'intermediate',
    activeRuleLabel: 'RULE SHIFT: Sort Science Gear by LAB SAFETY PRIORITY (Eye Gear First), NOT by alphabetical name.',
    prompt: 'Which item enters the prep tray FIRST under the switched rule: Apron, Beaker, Goggles, or Ruler?',
    validAnswer: 'Goggles',
    choices: [
      { value: 'Goggles', label: 'Goggles (Eye Protection)' },
      { value: 'Apron', label: 'Apron (Alphabetical A)' },
      { value: 'Beaker', label: 'Beaker' },
      { value: 'Ruler', label: 'Ruler' },
    ],
    hints: [
      'Do not sort alphabetically (Apron would win alphabetically).',
      'Read the switched rule: Eye Gear First.',
      'Goggles are eye protection.',
    ],
    workedSolution: 'Rule switch moves from alphabetical ordering to Eye Gear First, placing Goggles first.',
  },
  {
    id: 'rs-i-2',
    difficulty: 'intermediate',
    activeRuleLabel: 'RULE SHIFT: Group assignments by ESTIMATED TIME (Under 15 min vs. 15+ min), NOT urgency.',
    prompt: 'A high-priority 5-minute permission slip signature vs. a 40-minute lab report: where does the permission slip go NOW?',
    validAnswer: 'Under 15 min',
    choices: [
      { value: 'Under 15 min', label: 'Under 15 min' },
      { value: 'Urgent Priority Stack', label: 'Urgent Priority Stack' },
      { value: '15+ min', label: '15+ min' },
      { value: 'Science Folder', label: 'Science Folder' },
    ],
    hints: [
      'Notice the active rule ignores urgency and sorts purely by duration.',
      '5 minutes is under 15 minutes.',
      'Select "Under 15 min".',
    ],
    workedSolution: 'Even though the slip feels urgent, the current rule groups strictly by time length (Under 15 min).',
  },
  {
    id: 'rs-i-3',
    difficulty: 'intermediate',
    activeRuleLabel: 'RULE SHIFT: Flag cards containing PRIME numbers ONLY (ignore even multiples like 12 or 18).',
    prompt: 'Following the switched rule on deck [9, 11, 12, 15], which card do you flag?',
    validAnswer: '11',
    choices: [
      { value: '11', label: '11' },
      { value: '9', label: '9' },
      { value: '12', label: '12' },
      { value: '15', label: '15' },
    ],
    hints: [
      '9 = 3×3, 12 = 3×4, 15 = 3×5—none of those are prime.',
      '11 has only factors 1 and 11.',
      'Flag 11.',
    ],
    workedSolution: '11 is the only prime number in [9, 11, 12, 15].',
  },
  {
    id: 'rs-i-4',
    difficulty: 'intermediate',
    activeRuleLabel: 'RULE SHIFT: Route messages by ACTION NEEDED vs. FYI ONLY (ignore sender name).',
    prompt: 'Coach announces: "Practice field moved to North Gym tomorrow—bring indoor shoes." How is it routed?',
    validAnswer: 'Action Needed',
    choices: [
      { value: 'Action Needed', label: 'Action Needed (Pack Indoor Shoes)' },
      { value: 'FYI Only', label: 'FYI Only (No Action)' },
      { value: 'Coach Folder', label: 'Coach Folder (By Sender)' },
      { value: 'Archive Immediately', label: 'Archive Immediately' },
    ],
    hints: [
      'Ignore sender name ("Coach Folder" uses the old rule).',
      'Does the student need to pack something different?',
      'Yes—bringing indoor shoes makes it Action Needed.',
    ],
    workedSolution: 'The message requires packing indoor shoes, so it routes to Action Needed.',
  },
  {
    id: 'rs-a-1',
    difficulty: 'advanced',
    activeRuleLabel: 'DUAL RULE SWITCH: Sort by (1) Needs Internet = NO AND (2) Completed Solo = YES.',
    prompt: 'Which fictional task meets BOTH parts of the switched rule right now?',
    validAnswer: 'Outline history index cards on paper alone',
    choices: [
      {
        value: 'Outline history index cards on paper alone',
        label: 'Outline history index cards on paper alone',
      },
      {
        value: 'Watch an online documentary with a partner',
        label: 'Watch an online documentary with a partner',
      },
      {
        value: 'Research museum hours on a website alone',
        label: 'Research museum hours on a website alone',
      },
      {
        value: 'Rehearse dialogue with two classmates offline',
        label: 'Rehearse dialogue with two classmates offline',
      },
    ],
    hints: [
      'Eliminate anything requiring a website or online video.',
      'Eliminate group tasks since Completed Solo = YES is required.',
      'Paper index cards done alone satisfies both offline AND solo.',
    ],
    workedSolution: 'Paper index cards alone satisfies offline (No Internet) and solo work simultaneously.',
  },
  {
    id: 'rs-a-2',
    difficulty: 'advanced',
    activeRuleLabel: 'RULE SHIFT: Classify words by SYLLABLE COUNT (3 syllables), NOT by starting letter.',
    prompt: 'Applying the switched syllable rule, which word belongs in the 3-Syllable Drawer?',
    validAnswer: 'triangle',
    choices: [
      { value: 'triangle', label: 'triangle' },
      { value: 'square', label: 'square' },
      { value: 'polygon', label: 'polygon ( wait: pol-y-gon is 3; check options carefully! )' },
      { value: 'perimeter', label: 'perimeter' },
    ].filter((c) => c.value !== 'polygon'),
    hints: [
      'Clap syllables instead of matching first letters.',
      'square = 1, perimeter = 4 (pe-rim-e-ter).',
      'tri-an-gle has 3 clean syllables.',
    ],
    workedSolution: 'tri-an-gle has 3 syllables, whereas square has 1 and perimeter has 4.',
  },
  {
    id: 'rs-a-3',
    difficulty: 'advanced',
    activeRuleLabel: 'RULE SHIFT: Sort Lab Readings by TEMPERATURE CHANGE (Dropped), NOT final value.',
    prompt: 'Dish A: 20°C -> 24°C. Dish B: 18°C -> 12°C. Dish C: 10°C -> 10°C. Which goes in the Dropped Drawer?',
    validAnswer: 'Dish B',
    choices: [
      { value: 'Dish B', label: 'Dish B (18°C -> 12°C)' },
      { value: 'Dish A', label: 'Dish A (20°C -> 24°C)' },
      { value: 'Dish C', label: 'Dish C (10°C -> 10°C)' },
      { value: 'Dish C lowest', label: 'Dish C because 10°C is lowest' },
    ],
    hints: [
      'Do not pick the lowest final number—pick the one that DROPPED from start to end.',
      'Dish C stayed flat; Dish A rose.',
      'Dish B dropped by 6°C.',
    ],
    workedSolution: 'Dish B fell from 18°C to 12°C, matching the "Temperature Dropped" rule.',
  },
  {
    id: 'rs-a-4',
    difficulty: 'advanced',
    activeRuleLabel: 'RULE SHIFT: Filter notes by VERIFIABLE MEASUREMENT (Units Required), NOT by excitement.',
    prompt: 'Which science log entry passes the switched measurement filter?',
    validAnswer: 'Shadow grew from 14 cm to 21 cm in 45 min',
    choices: [
      {
        value: 'Shadow grew from 14 cm to 21 cm in 45 min',
        label: 'Shadow grew from 14 cm to 21 cm in 45 min',
      },
      {
        value: 'The experiment worked super fast today!',
        label: 'The experiment worked super fast today!',
      },
      {
        value: 'Shadow moved quite a bit longer.',
        label: 'Shadow moved quite a bit longer.',
      },
      {
        value: 'Best observation of the semester.',
        label: 'Best observation of the semester.',
      },
    ],
    hints: [
      'Check which statement carries concrete numeric measurements with units.',
      'Vague words like "super fast" or "quite a bit" lack units.',
      'Select the entry with cm and min.',
    ],
    workedSolution: 'Only "14 cm to 21 cm in 45 min" provides verifiable numeric measurements with units.',
  },
];

export interface RelevantInfoScenario {
  id: string;
  difficulty: DifficultyTier;
  contextSentence: string;
  prompt: string;
  choices: { value: string; label: string }[];
  requiredValues: string[];
  hints: [string, string, string];
  workedSolution: string;
}

export const FOCUS_CITY_RELEVANT_INFO_SCENARIOS: RelevantInfoScenario[] = [
  {
    id: 'ri-b-1',
    difficulty: 'beginner',
    contextSentence:
      'Wearing his green jacket, Leo buys 5 notebooks costing $3 each. The bookstore plays quiet jazz and closes at 7 PM.',
    prompt: 'Select ONLY the facts needed to calculate how much Leo spends on notebooks:',
    choices: [
      { value: '5 notebooks', label: '5 notebooks' },
      { value: '$3 each', label: '$3 per notebook' },
      { value: 'green jacket', label: 'Green jacket' },
      { value: 'closes 7pm', label: 'Store closes at 7 PM' },
    ],
    requiredValues: ['5 notebooks', '$3 each'],
    hints: [
      'To find total cost, you need quantity and unit price.',
      'Clothing color and store hours do not affect the price.',
      'Select "5 notebooks" and "$3 per notebook".',
    ],
    workedSolution: 'Total cost = 5 × $3 = $15; jacket color and closing time are irrelevant.',
  },
  {
    id: 'ri-b-2',
    difficulty: 'beginner',
    contextSentence:
      'On sunny Wednesday, Samira wants to cover a rectangular poster measuring 60 cm wide by 40 cm tall with border tape. Her ruler is yellow.',
    prompt: 'Select ONLY the measurements required to find the poster’s perimeter:',
    choices: [
      { value: '60 cm', label: '60 cm width' },
      { value: '40 cm', label: '40 cm height' },
      { value: 'wednesday', label: 'Sunny Wednesday' },
      { value: 'yellow ruler', label: 'Yellow ruler' },
    ],
    requiredValues: ['60 cm', '40 cm'],
    hints: [
      'Perimeter of a rectangle depends only on its two side dimensions.',
      'Day of week and ruler color do not change border length.',
      'Select 60 cm width and 40 cm height.',
    ],
    workedSolution: 'Perimeter = 2(60 + 40) = 200 cm; ruler color and weather are extraneous.',
  },
  {
    id: 'ri-b-3',
    difficulty: 'beginner',
    contextSentence:
      'A school bus leaves Harbor Stop at 7:45 AM with 22 students wearing blue backpacks. The trip takes 25 minutes.',
    prompt: 'Select ONLY the facts needed to determine what time the bus reaches school:',
    choices: [
      { value: '7:45 AM', label: 'Leaves at 7:45 AM' },
      { value: '25 minutes', label: '25-minute trip' },
      { value: '22 students', label: '22 students aboard' },
      { value: 'blue backpacks', label: 'Blue backpacks' },
    ],
    requiredValues: ['7:45 AM', '25 minutes'],
    hints: [
      'Arrival time depends on departure time and trip duration.',
      'Passenger count and bag color do not change clock time.',
      'Select 7:45 AM and 25 minutes.',
    ],
    workedSolution: '7:45 AM + 25 min = 8:10 AM; student count and backpack color are irrelevant.',
  },
  {
    id: 'ri-b-4',
    difficulty: 'beginner',
    contextSentence:
      'In Room 204, Mia fills 4 identical water pitchers holding 2 liters each for the art table. The walls are painted pale cream.',
    prompt: 'Select ONLY the values needed to find the total liters of water:',
    choices: [
      { value: '4 pitchers', label: '4 pitchers' },
      { value: '2 liters each', label: '2 liters per pitcher' },
      { value: 'room 204', label: 'Room 204' },
      { value: 'pale cream', label: 'Pale cream walls' },
    ],
    requiredValues: ['4 pitchers', '2 liters each'],
    hints: [
      'Total volume multiplies pitcher count by volume per pitcher.',
      'Room number and wall color add no mathematical information.',
      'Select "4 pitchers" and "2 liters per pitcher".',
    ],
    workedSolution: '4 × 2 L = 8 L; room number and wall color are background clutter.',
  },
  {
    id: 'ri-i-1',
    difficulty: 'intermediate',
    contextSentence:
      'A science club bakes 48 granola bars using 3 cups of oats. They pack 6 bars into each box, using silver foil stickers from last autumn.',
    prompt: 'Select ONLY the details needed to calculate how many full boxes they fill:',
    choices: [
      { value: '48 bars', label: '48 total granola bars' },
      { value: '6 per box', label: '6 bars per box' },
      { value: '3 cups oats', label: '3 cups of oats' },
      { value: 'silver foil', label: 'Silver foil stickers from last autumn' },
    ],
    requiredValues: ['48 bars', '6 per box'],
    hints: [
      'Boxes filled = total bars divided by bars per box.',
      'Oat quantity already produced the 48 bars; sticker design does not change box count.',
      'Choose 48 total granola bars and 6 bars per box.',
    ],
    workedSolution: '48 ÷ 6 = 8 boxes. Recipe oats and sticker appearance are not needed.',
  },
  {
    id: 'ri-i-2',
    difficulty: 'intermediate',
    contextSentence:
      'A cyclist rides 18 km in 1.5 hours along a tree-lined river path wearing a red helmet. Her water bottle holds 750 mL.',
    prompt: 'Select ONLY the details needed to compute average cycling speed (km/h):',
    choices: [
      { value: '18 km', label: '18 km distance' },
      { value: '1.5 hours', label: '1.5 hours travel time' },
      { value: '750 mL', label: '750 mL bottle volume' },
      { value: 'red helmet', label: 'Red helmet' },
    ],
    requiredValues: ['18 km', '1.5 hours'],
    hints: [
      'Average speed = Distance ÷ Time.',
      'Bottle volume and helmet color do not factor into km/h.',
      'Select 18 km and 1.5 hours.',
    ],
    workedSolution: 'Speed = 18 km ÷ 1.5 h = 12 km/h.',
  },
  {
    id: 'ri-i-3',
    difficulty: 'intermediate',
    contextSentence:
      'In a 180-degree triangle, Angle A is 55° and Angle B is 75°. The triangle is drawn with a fine-tip pen on grid paper spaced 5 mm apart.',
    prompt: 'Select ONLY the facts needed to solve for missing Angle C:',
    choices: [
      { value: '180 sum', label: 'Triangle interior angles sum to 180°' },
      { value: 'angles 55 75', label: 'Angle A = 55° and Angle B = 75°' },
      { value: 'fine tip', label: 'Drawn with a fine-tip pen' },
      { value: '5mm grid', label: '5 mm grid spacing' },
    ],
    requiredValues: ['180 sum', 'angles 55 75'],
    hints: [
      'Missing angle depends on angle sum and the two known angles.',
      'Drawing paper and pen width never alter degree measures.',
      'Select the 180° sum and the two given angle measures.',
    ],
    workedSolution: '180° − (55° + 75°) = 50°. Paper grid size is extraneous.',
  },
  {
    id: 'ri-a-1',
    difficulty: 'advanced',
    contextSentence:
      'To run an experiment testing ramp height, Priya sets Board Length = 120 cm, Height = 30 cm, and uses a 50-gram brass cart bought in 2022. Classroom temperature is 21°C.',
    prompt: 'Select ONLY the values needed to calculate the ramp slope ratio (Height ÷ Horizontal Run using Pythagoras for Run):',
    choices: [
      { value: 'board 120', label: '120 cm ramp length (hypotenuse)' },
      { value: 'height 30', label: '30 cm vertical height' },
      { value: '50g cart', label: '50-gram brass cart from 2022' },
      { value: '21C temp', label: '21°C classroom temperature' },
    ],
    requiredValues: ['board 120', 'height 30'],
    hints: [
      'Ramp slope geometry depends purely on vertical rise and hypotenuse ramp length.',
      'Cart mass and room temperature do not change the triangle’s geometry.',
      'Select 120 cm ramp length and 30 cm vertical height.',
    ],
    workedSolution: 'Run = √(120² − 30²), giving the exact geometric slope ratio without mass or room temp.',
  },
  {
    id: 'ri-a-2',
    difficulty: 'advanced',
    contextSentence:
      'An observatory records 3 clear nights per week over 8 weeks. Each clear night yields 14 star measurements recorded in a spiral notebook costing $4.',
    prompt: 'Select ONLY the facts needed to compute total star measurements logged over 8 weeks:',
    choices: [
      { value: '3 nights/wk', label: '3 clear nights per week' },
      { value: '8 weeks', label: '8 weeks duration' },
      { value: '14 per night', label: '14 measurements per clear night' },
      { value: '$4 notebook', label: '$4 spiral notebook cost' },
    ],
    requiredValues: ['3 nights/wk', '8 weeks', '14 per night'],
    hints: [
      'You need three factors: nights/week × weeks × measurements/night.',
      'Notebook price does not affect how many stars were logged.',
      'Select the three rate/duration items and exclude the $4 notebook.',
    ],
    workedSolution: '3 × 8 × 14 = 336 measurements. Notebook cost is extraneous.',
  },
];

export interface InstructionStepScenario {
  id: string;
  difficulty: DifficultyTier;
  prompt: string;
  orderedSteps: { id: string; text: string }[];
  hints: [string, string, string];
  workedSolution: string;
}

export const FOCUS_CITY_INSTRUCTION_SCENARIOS: InstructionStepScenario[] = [
  {
    id: 'in-b-1',
    difficulty: 'beginner',
    prompt:
      'Follow the Chemistry Desk Cleanup Instructions: (1) Cap all marker bottles tightly first, (2) Wipe the bench with a damp cloth, (3) Wash hands last.',
    orderedSteps: [
      { id: 's1', text: 'Cap all liquid bottles tightly' },
      { id: 's2', text: 'Wipe the lab bench with a damp cloth' },
      { id: 's3', text: 'Wash hands thoroughly with soap' },
    ],
    hints: [
      'Capping bottles prevents spills while wiping.',
      'Bench wipe comes second.',
      'Washing hands always goes last after handling cleanup.',
    ],
    workedSolution: '1) Cap bottles -> 2) Wipe bench -> 3) Wash hands.',
  },
  {
    id: 'in-b-2',
    difficulty: 'beginner',
    prompt:
      'Library Book Return Steps: (1) Remove sticky bookmarks, (2) Scan barcode at the self-check kiosk, (3) Place book in the Return Slot.',
    orderedSteps: [
      { id: 's1', text: 'Remove personal sticky bookmarks' },
      { id: 's2', text: 'Scan barcode at kiosk' },
      { id: 's3', text: 'Slide book into Return Slot' },
    ],
    hints: [
      'Clear your personal tabs before scanning.',
      'Scan before dropping the book into the slot.',
      'Order: Remove bookmarks -> Scan -> Return Slot.',
    ],
    workedSolution: 'Remove bookmarks first so you can still access them before dropping the book in.',
  },
  {
    id: 'in-b-3',
    difficulty: 'beginner',
    prompt:
      'Digital File Submission Rule: (1) Rename file to LastName_Lab2, (2) Export as PDF, (3) Upload PDF to class folder.',
    orderedSteps: [
      { id: 's1', text: 'Rename working draft as LastName_Lab2' },
      { id: 's2', text: 'Export document as PDF' },
      { id: 's3', text: 'Upload exported PDF to class folder' },
    ],
    hints: [
      'Naming cleanly before exporting keeps the PDF file name tidy.',
      'Export comes before uploading.',
      'Upload the exported PDF last.',
    ],
    workedSolution: 'Rename draft -> Export PDF -> Upload PDF.',
  },
  {
    id: 'in-i-1',
    difficulty: 'intermediate',
    prompt:
      'Microscope Focus Protocol: (1) Set lowest 4× lens in place, (2) Clip slide onto stage, (3) Raise stage using coarse knob while watching from the side, (4) Fine-focus through eyepiece last.',
    orderedSteps: [
      { id: 's1', text: 'Click lowest 4× objective lens into place' },
      { id: 's2', text: 'Secure slide under stage clips' },
      { id: 's3', text: 'Raise stage with coarse knob watching from side' },
      { id: 's4', text: 'Sharpen image through eyepiece using fine knob' },
    ],
    hints: [
      'Always start with the lowest 4× lens for maximum clearance.',
      'Clip the slide before moving the stage up.',
      'Fine-focus through the eyepiece only after positioning safely.',
    ],
    workedSolution: '4× lens -> Clip slide -> Coarse raise from side -> Fine-focus in eyepiece.',
  },
  {
    id: 'in-i-2',
    difficulty: 'intermediate',
    prompt:
      'Emergency Fire Drill Checklist: (1) Stop lab work and turn off hotplate, (2) Leave backpacks behind, (3) Line up silently outside North Door, (4) Wait for teacher attendance roll.',
    orderedSteps: [
      { id: 's1', text: 'Switch off hotplate immediately' },
      { id: 's2', text: 'Leave bulky backpacks behind in classroom' },
      { id: 's3', text: 'Walk calmly out North Door in single file' },
      { id: 's4', text: 'Stand silently for teacher roll check' },
    ],
    hints: [
      'Safety shutoff comes first.',
      'Leave gear behind before exiting the door.',
      'Roll check happens outside once lined up.',
    ],
    workedSolution: 'Shut off hotplate -> Leave backpacks -> Exit North Door -> Roll check.',
  },
  {
    id: 'in-i-3',
    difficulty: 'intermediate',
    prompt:
      'Compass Angle Construction Protocol: (1) Draw baseline ray AB, (2) Arc across both sides from vertex, (3) Keep compass width equal to mark intersection, (4) Draw ray through intersection.',
    orderedSteps: [
      { id: 's1', text: 'Draw straight baseline ray AB' },
      { id: 's2', text: 'Swing arc from vertex A crossing ray' },
      { id: 's3', text: 'Mark equal-radius intersection arc' },
      { id: 's4', text: 'Draw final ray from vertex through intersection' },
    ],
    hints: [
      'Every construction starts with the baseline ray.',
      'You need both arcs to locate the intersection point.',
      'Draw the ray through the intersection last.',
    ],
    workedSolution: 'Draw baseline -> First arc -> Intersection arc -> Final ray.',
  },
  {
    id: 'in-a-1',
    difficulty: 'advanced',
    prompt:
      'Peer Review Rotation: (1) Swap drafts anonymously by seat number, (2) Read full draft once without marking, (3) Write 2 specific praises & 1 question, (4) Return draft & discuss verbally.',
    orderedSteps: [
      { id: 's1', text: 'Swap drafts using seat numbers' },
      { id: 's2', text: 'Read full draft start-to-finish silently' },
      { id: 's3', text: 'Log 2 specific strengths and 1 clarifying question' },
      { id: 's4', text: 'Return draft and confer briefly with author' },
    ],
    hints: [
      'Swap drafts before reading.',
      'Read completely before writing notes so context makes sense.',
      'Verbal discussion comes last once written notes are ready.',
    ],
    workedSolution: 'Swap -> Read straight through -> Write feedback -> Return & confer.',
  },
  {
    id: 'in-a-2',
    difficulty: 'advanced',
    prompt:
      'Observatory Telescope Calibration: (1) Level tripod legs, (2) Balance counterweight bar, (3) Align finder scope on distant tower, (4) Lock clutch and insert 25mm eyepiece.',
    orderedSteps: [
      { id: 's1', text: 'Level tripod legs with bubble gauge' },
      { id: 's2', text: 'Balance counterweight along mount bar' },
      { id: 's3', text: 'Center finder scope on distant landmark' },
      { id: 's4', text: 'Lock mount clutch and insert 25mm eyepiece' },
    ],
    hints: [
      'A level base prevents balance errors later.',
      'Counterweight balance precedes optical alignment.',
      'Insert the 25mm eyepiece after alignment.',
    ],
    workedSolution: 'Level tripod -> Balance weight -> Align finder -> Lock clutch & insert eyepiece.',
  },
];

export interface OrganizationMatchSet {
  id: string;
  difficulty: DifficultyTier;
  prompt: string;
  pairs: { id: string; left: string; right: string }[];
  hints: [string, string, string];
  workedSolution: string;
}

export const FOCUS_CITY_ORGANIZATION_SETS: OrganizationMatchSet[] = [
  {
    id: 'org-b-1',
    difficulty: 'beginner',
    prompt: 'Match each school supply to its functional organizer drawer:',
    pairs: [
      { id: 'o1', left: 'Protractor & Compass', right: 'Geometry Drafting Pouch' },
      { id: 'o2', left: 'Periodic Table Sheet', right: 'Science Reference Binder' },
      { id: 'o3', left: 'Library Return Book', right: 'Backpack Front Pocket' },
    ],
    hints: [
      'Look at where each item is actually needed.',
      'Protractors and compasses belong together in drafting.',
      'Pair Science sheet -> Science Binder; Library book -> Backpack Pocket.',
    ],
    workedSolution:
      'Protractor & Compass -> Geometry Drafting Pouch; Periodic Table -> Science Reference Binder; Library Book -> Backpack Front Pocket.',
  },
  {
    id: 'org-b-2',
    difficulty: 'beginner',
    prompt: 'Group each fictional study task into the best desk zone:',
    pairs: [
      { id: 'o1', left: 'Solve 4 right-triangle problems', right: 'Quiet Math Desk + Calculator' },
      { id: 'o2', left: 'Practice read-aloud fluency cues', right: 'Headphones / Spoken Practice Corner' },
      { id: 'o3', left: 'Sort flashcards into known vs. retry', right: 'Tabletop Card Sorting Tray' },
    ],
    hints: [
      'Match tasks to the environment or tool each needs.',
      'Spoken cues fit the Headphones corner.',
      'Flashcards fit the Sorting Tray; Math problems fit the Calculator Desk.',
    ],
    workedSolution: 'Match each activity to the physical setup that supports it cleanly.',
  },
  {
    id: 'org-i-1',
    difficulty: 'intermediate',
    prompt: 'Sort each project file into the cleanest digital folder structure:',
    pairs: [
      { id: 'o1', left: 'Brainstorm_Ideas_v1.txt', right: '01_Drafts_And_Notes' },
      { id: 'o2', left: 'River_Water_Temp_CSV.csv', right: '02_Raw_Lab_Data' },
      { id: 'o3', left: 'River_Chart_Figure1.svg', right: '03_Verified_Visuals' },
      { id: 'o4', left: 'Final_Report_Grade8.pdf', right: '04_Final_Submission' },
    ],
    hints: [
      'Numbered folders keep project stages separate from rough notes to final PDF.',
      'CSV tables hold Raw Lab Data; SVG charts hold Verified Visuals.',
      'Put v1 brainstorms in 01_Drafts and Final PDF in 04_Final_Submission.',
    ],
    workedSolution:
      'Drafts -> 01, CSV -> 02, SVG chart -> 03, Final PDF -> 04.',
  },
  {
    id: 'org-i-2',
    difficulty: 'intermediate',
    prompt: 'Match each homework reminder note to the correct action bucket:',
    pairs: [
      { id: 'o1', left: 'Check out biography from library today', right: 'Errand / Pickup Queue' },
      { id: 'o2', left: 'Get parent initials on field trip slip', right: 'Quick 2-Minute Household Task' },
      { id: 'o3', left: 'Draft 3-paragraph lab conclusion', right: 'Focused 25-Minute Work Block' },
      { id: 'o4', left: 'Store completed math quiz in portfolio', right: 'Archive & File Step' },
    ],
    hints: [
      'Separate quick logistics from deep focus blocks.',
      'Drafting a conclusion needs a focused 25-minute block.',
      'Library pickup -> Errand; Initials -> 2-Min Task; Completed quiz -> Archive.',
    ],
    workedSolution: 'Matching tasks by effort type keeps your after-school plan realistic.',
  },
  {
    id: 'org-a-1',
    difficulty: 'advanced',
    prompt: 'Categorize each self-regulation strategy to the planning stage where it helps most:',
    pairs: [
      { id: 'o1', left: 'Pick one tiny 5-minute starter step', right: 'Getting Started (Overcoming Task Fog)' },
      { id: 'o2', left: 'Place sticky bookmark on current paragraph', right: 'Keeping Place Mid-Task' },
      { id: 'o3', left: 'Verify units, directions, and edge cases', right: 'Pre-Submission Self-Check' },
      { id: 'o4', left: 'Save unfinished step note before pausing', right: 'Clean Pause & Resume Transition' },
    ],
    hints: [
      'Think about when each obstacle appears: start, middle, pause, or finish.',
      'A 5-minute starter targets starting; a resume note targets pausing.',
      'Unit verification goes at Pre-Submission Self-Check.',
    ],
    workedSolution: 'Start -> tiny starter; Middle -> bookmark; Pause -> resume note; End -> self-check.',
  },
];

export interface CheckpointScenario {
  id: string;
  difficulty: DifficultyTier;
  prompt: string;
  validAnswer: string;
  choices: { value: string; label: string }[];
  hints: [string, string, string];
  workedSolution: string;
}

export const FOCUS_CITY_CHECKPOINT_SCENARIOS: CheckpointScenario[] = [
  {
    id: 'cp-b-1',
    difficulty: 'beginner',
    prompt:
      'Self-Check Review: A quiz asks for "Area of a 6 cm × 4 cm rectangle". Noah wrote "24 cm". What should his self-check catch?',
    validAnswer: 'Area uses square units (24 cm²), not cm',
    choices: [
      { value: 'Area uses square units (24 cm²), not cm', label: 'Area uses square units (24 cm²), not cm' },
      { value: 'The product should be 10', label: '6 × 4 should be 10 instead of 24' },
      { value: 'Area should say 24 degrees', label: 'Area should be written in degrees' },
      { value: 'Nothing needs fixing', label: 'Nothing needs fixing' },
    ],
    hints: [
      'Check two things: arithmetic (6 × 4 = 24 is right) and units.',
      'Length is cm; area multiplies cm × cm.',
      'Update "cm" to square centimeters (cm²).',
    ],
    workedSolution: 'The number 24 is accurate, while the unit must be cm² for area.',
  },
  {
    id: 'cp-b-2',
    difficulty: 'beginner',
    prompt:
      'Self-Check Review: Directions say "List 3 mammals and circle the largest one." Priya wrote "Wolf, Whale, Otter" cleanly, without circles. What is missing?',
    validAnswer: 'She forgot to circle the largest mammal (Whale)',
    choices: [
      { value: 'She forgot to circle the largest mammal (Whale)', label: 'She forgot to circle the largest mammal (Whale)' },
      { value: 'Whales are reptiles', label: 'Whales are not mammals' },
      { value: 'She listed too many animals', label: 'She needed 5 animals instead of 3' },
      { value: 'Nothing is missing', label: 'Nothing is missing' },
    ],
    hints: [
      'Compare her work against every verb in the prompt: "List" AND "circle".',
      'She listed 3 valid mammals, but didn’t circle one.',
      'Select the missing circle instruction.',
    ],
    workedSolution: 'All three are mammals, so circling Whale completes the second instruction.',
  },
  {
    id: 'cp-b-3',
    difficulty: 'beginner',
    prompt:
      'Self-Check Review: An assignment asks "Round 14.82 to the nearest tenth." Eli wrote "15". What did he accidentally round to?',
    validAnswer: 'Nearest whole number instead of nearest tenth (14.8)',
    choices: [
      { value: 'Nearest whole number instead of nearest tenth (14.8)', label: 'Nearest whole number instead of nearest tenth (14.8)' },
      { value: 'Nearest hundred', label: 'Nearest hundred instead of tenth' },
      { value: 'Nearest thousandth', label: 'Nearest thousandth' },
      { value: '15 is exact to the tenth', label: '15 is the exact tenth' },
    ],
    hints: [
      'Compare the target place value ("tenth") with his answer ("15").',
      'The tenths digit is 8, followed by 2 (< 5).',
      '14.82 to the nearest tenth is 14.8.',
    ],
    workedSolution: 'Eli rounded to the nearest whole number (15) instead of the tenths place (14.8).',
  },
  {
    id: 'cp-i-1',
    difficulty: 'intermediate',
    prompt:
      'Self-Check Review: Problem asks "How many MORE pages did Ava read than Ben? Ava read 34, Ben read 19." Kai wrote "53". What error does self-checking catch?',
    validAnswer: 'Added (34 + 19) instead of finding the difference (34 − 19 = 15)',
    choices: [
      {
        value: 'Added (34 + 19) instead of finding the difference (34 − 19 = 15)',
        label: 'Added (34 + 19) instead of finding the difference (34 − 19 = 15)',
      },
      {
        value: 'Subtracted backwards to get 15',
        label: 'Subtracted backwards and got 15',
      },
      {
        value: 'Multiplied 34 by 2',
        label: 'Multiplied 34 by 2',
      },
      {
        value: '53 is the correct comparison',
        label: '53 is correct for "how many more"',
      },
    ],
    hints: [
      'Reasonableness check: can the difference between 34 and 19 be larger than 34?',
      '"How many more" asks for subtraction, not total sum.',
      '34 − 19 = 15 pages more.',
    ],
    workedSolution: 'A reasonableness check immediately catches that 53 > 34 cannot be the difference; 34 − 19 = 15.',
  },
  {
    id: 'cp-i-2',
    difficulty: 'intermediate',
    prompt:
      'Self-Check Review: Two supplementary angles measure x° and 65°. Student solved x = 90 − 65 = 25°. What check catches the error?',
    validAnswer: 'Supplementary pairs sum to 180° (115°), not 90° (complementary)',
    choices: [
      {
        value: 'Supplementary pairs sum to 180° (115°), not 90° (complementary)',
        label: 'Supplementary pairs sum to 180° (115°), not 90° (complementary)',
      },
      {
        value: 'All angle pairs sum to 360°',
        label: 'All angle pairs sum to 360°',
      },
      {
        value: '90 − 65 equals 35°',
        label: '90 − 65 equals 35°, not 25°',
      },
      {
        value: '25° is correct',
        label: '25° satisfies supplementary angles',
      },
    ],
    hints: [
      'Check definition: Complementary = 90°, Supplementary = 180°.',
      '25° + 65° = 90°, which does not form a 180° straight line.',
      '180° − 65° = 115°.',
    ],
    workedSolution: 'Plugging 25° + 65° back in gives 90° instead of 180°; supplementary requires 115°.',
  },
  {
    id: 'cp-i-3',
    difficulty: 'intermediate',
    prompt:
      'Self-Check Review: Science lab rubric requires: Title, Hypothesis, Data Table WITH Units, and 2-Sentence Conclusion. Draft has Title, Hypothesis, numbers without units, and 2 sentences. What fails check?',
    validAnswer: 'Data table columns are missing measurement units',
    choices: [
      { value: 'Data table columns are missing measurement units', label: 'Data table columns are missing measurement units' },
      { value: 'Conclusion needs 6 sentences', label: 'Conclusion needs 6 sentences instead of 2' },
      { value: 'Hypothesis must be deleted', label: 'Hypothesis must be deleted' },
      { value: 'All 4 rubric items are complete', label: 'All 4 rubric items are complete' },
    ],
    hints: [
      'Match each of the 4 rubric checkpoints individually.',
      'Title ✓, Hypothesis ✓, 2-Sentence Conclusion ✓, Units... missing!',
      'Flag the missing measurement units.',
    ],
    workedSolution: 'Checking each rubric item reveals naked numbers lacking measurement units.',
  },
  {
    id: 'cp-a-1',
    difficulty: 'advanced',
    prompt:
      'Self-Check Review: A geometry proof tries to conclude △ABC ≅ △DEF by SAS using AB = DE, BC = EF, and ∠A = ∠D. What logical gap should the checkpoint catch?',
    validAnswer: '∠A and ∠D are NOT included between AB/BC and DE/EF (SSA trap)',
    choices: [
      {
        value: '∠A and ∠D are NOT included between AB/BC and DE/EF (SSA trap)',
        label: '∠A and ∠D are NOT included between AB/BC and DE/EF (SSA trap)',
      },
      {
        value: 'SAS requires three pairs of equal angles',
        label: 'SAS requires three pairs of equal angles',
      },
      {
        value: 'BC must always equal AB',
        label: 'BC must always equal AB',
      },
      {
        value: 'The proof has zero logical gaps',
        label: 'The proof has zero logical gaps',
      },
    ],
    hints: [
      'Which vertex sits BETWEEN sides AB and BC?',
      'Vertex B lies between AB and BC—so SAS needs ∠B = ∠E, not ∠A = ∠D.',
      'This is an SSA non-included angle trap.',
    ],
    workedSolution: 'Self-checking theorem premises catches that ∠B (not ∠A) is included between sides AB and BC.',
  },
  {
    id: 'cp-a-2',
    difficulty: 'advanced',
    prompt:
      'Self-Check Review: A student writes "Side lengths doubled (k = 2), so area also doubled from 10 cm² to 20 cm²." What boundary check catches the flaw?',
    validAnswer: 'Area scales by k² = 4 (40 cm²), not linearly by 2',
    choices: [
      { value: 'Area scales by k² = 4 (40 cm²), not linearly by 2', label: 'Area scales by k² = 4 (40 cm²), not linearly by 2' },
      { value: 'Perimeter scales by k² = 4', label: 'Perimeter scales by k² = 4' },
      { value: 'Doubling sides keeps area at 10 cm²', label: 'Doubling sides keeps area unchanged at 10 cm²' },
      { value: '20 cm² is accurate for k = 2', label: '20 cm² is accurate for k = 2' },
    ],
    hints: [
      'Test with a 2×5 rectangle (area 10). Double both sides to 4×10.',
      '4 × 10 = 40 cm², which is 4× larger than 10 cm².',
      'Area scales by k².',
    ],
    workedSolution: 'Testing a concrete rectangle quickly exposes linear vs. k² scaling errors.',
  },
];
