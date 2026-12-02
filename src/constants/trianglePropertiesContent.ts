import {
  TrianglePropertyDiscoverLesson,
  TrianglePropertyExploreMission,
  TriangleVertices,
} from '../types';

export const PROPERTIES_DEFAULT_TRIANGLE: TriangleVertices = {
  a: { x: 185, y: 52 },
  b: { x: 76, y: 205 },
  c: { x: 288, y: 205 },
};

export const TRIANGLE_PROPERTIES_DISCOVER_LESSONS: TrianglePropertyDiscoverLesson[] = [
  {
    id: 'prop-disc-01-angle-sum',
    order: 1,
    conceptId: 'interior-angle-sum',
    title: 'Interior Angle Sum of Any Triangle',
    definition:
      'No matter whether a triangle is acute, right, obtuse, isosceles, scalene, or equilateral, its three interior angles always add up to exactly 180 degrees.',
    formulaRule: '∠A + ∠B + ∠C = 180°',
    keywords: [
      { term: 'Interior Angles', meaning: 'The three inside corner angles formed by the sides of a triangle.' },
      { term: '180° Straight Angle', meaning: 'If you place the three corner angles side-by-side, they form a straight line (180°).' },
    ],
    workedExample:
      'In △ABC, ∠A = 65° and ∠B = 45°. Subtract their sum from 180°: ∠C = 180° - (65° + 45°) = 180° - 110° = 70°.',
    readAloudText:
      'Interior Angle Sum of Any Triangle. The three inside angles of any triangle always add up to 180 degrees. Example: if two angles are 65 degrees and 45 degrees, subtract 110 from 180 to get 70 degrees.',
    diagram: {
      kind: 'interior-angles',
      anglesDeg: [65, 45, 70],
      angleLabels: { a: '65°', b: '45°', c: '70°' },
      caption: 'Exact triangle angles: 65° + 45° + 70° = 180°.',
    },
    checkQuestion: {
      id: 'prop-disc-q1',
      conceptId: 'interior-angle-sum',
      rewardConceptId: 'missing-angles',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'A right triangle has one 90° angle and one 34° angle. What is the measure of the third angle (in degrees)?',
      diagram: {
        kind: 'interior-angles',
        anglesDeg: [56, 90, 34],
        rightAngleVertex: 'B',
        angleLabels: { a: '?', b: '90°', c: '34°' },
      },
      correctValue: '56',
      unitSuffix: '°',
      misconceptionHints: [
        {
          triggerValue: '236',
          message: 'A triangle sums to 180°, not 360° (360° is for quadrilaterals or a full circle). Subtract from 180°.',
        },
      ],
      hints: [
        'Which property applies? Look at all three interior angles of the triangle.',
        'Rule: ∠A + ∠B + ∠C = 180°. Here ∠B = 90° (square marker) and ∠C = 34°.',
        'Add 90° + 34° = 124°, then subtract: 180° - 124° = 56°.',
      ],
      conceptExplanation: 'Right triangles still obey ∠A + ∠B + ∠C = 180°, so the two acute angles always sum to 90° (56° + 34° = 90°).',
      workedSolution: '∠A = 180° - (90° + 34°) = 180° - 124° = 56°.',
    },
  },
  {
    id: 'prop-disc-02-exterior-angle',
    order: 2,
    conceptId: 'exterior-angle-theorem',
    title: 'Exterior Angle Theorem',
    definition:
      'Extending one side of a triangle outside a corner creates an exterior angle. It forms a straight line (180°) with its adjacent interior angle AND equals the sum of the two non-adjacent remote interior angles.',
    formulaRule: 'Exterior Angle = Remote ∠1 + Remote ∠2   and   Exterior + Adjacent Interior = 180°',
    keywords: [
      { term: 'Exterior Angle', meaning: 'The outside angle between one triangle side and the straight extension of the neighboring side.' },
      { term: 'Remote Interior Angles', meaning: 'The two interior angles inside the triangle that do NOT touch the exterior angle.' },
    ],
    workedExample:
      'Side BC is extended past C. Remote angles are ∠A = 52° and ∠B = 63°. The exterior angle at C is 52° + 63° = 115°. Check: adjacent ∠C = 180° - 115° = 65°.',
    readAloudText:
      'Exterior Angle Theorem. Extending one side forms an exterior angle outside the triangle. It equals the sum of the two opposite remote interior angles, and it adds with its adjacent interior angle to 180 degrees.',
    diagram: {
      kind: 'exterior-angle',
      anglesDeg: [52, 63, 65],
      extendRay: 'bc-past-c',
      highlightRole: 'all',
      angleLabels: { a: '52°', b: '63°', c: '65°', exterior: '115°' },
      caption: 'Exterior 115° = 52° + 63°, and 115° + 65° = 180°.',
    },
    checkQuestion: {
      id: 'prop-disc-q2',
      conceptId: 'exterior-angle-theorem',
      rewardConceptId: 'missing-angles',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'Side BC is extended past C. Remote interior angles are ∠A = 48° and ∠B = 57°. What is the exterior angle at C?',
      diagram: {
        kind: 'exterior-angle',
        anglesDeg: [48, 57, 75],
        extendRay: 'bc-past-c',
        highlightRole: 'exterior',
        angleLabels: { a: '48°', b: '57°', c: '', exterior: 'x°' },
      },
      correctValue: '105',
      unitSuffix: '°',
      misconceptionHints: [
        {
          triggerValue: '75',
          message: '75° is the adjacent interior angle inside corner C. The exterior angle is the outside obtuse angle: 48° + 57° = 105°.',
        },
      ],
      hints: [
        'Which property applies? You know the two remote interior angles across from corner C.',
        'Rule: Exterior Angle = Sum of the two remote interior angles.',
        'Add the two remote interior angles: 48° + 57° = 105°.',
      ],
      conceptExplanation: 'By the Exterior Angle Theorem, the exterior angle equals the sum of its two remote interior angles: 48° + 57° = 105°.',
      workedSolution: 'Exterior angle x = 48° + 57° = 105°.',
    },
  },
  {
    id: 'prop-disc-03-isosceles',
    order: 3,
    conceptId: 'isosceles-properties',
    title: 'Isosceles Triangle Properties & Converse',
    definition:
      'In an isosceles triangle, equal sides have equal opposite angles (base angles). Conversely, if two angles in a triangle are equal, their opposite sides are equal too.',
    formulaRule: 'If AB = AC, then ∠B = ∠C   |   2 × (Base Angle) + Vertex Angle = 180°',
    keywords: [
      { term: 'Base Angles', meaning: 'The two angles opposite the two equal sides — they are always equal to each other.' },
      { term: 'Vertex Angle', meaning: 'The angle trapped between the two equal legs.' },
    ],
    workedExample:
      'Given AB = AC and vertex angle ∠A = 40°. The remaining 180° - 40° = 140° splits equally between base angles ∠B and ∠C, so each is 140° ÷ 2 = 70°.',
    readAloudText:
      'Isosceles Triangle Properties. Equal sides always sit across from equal angles, and equal angles always sit across from equal sides. Never judge solely by looks; always rely on tick marks or stated measurements.',
    diagram: {
      kind: 'interior-angles',
      anglesDeg: [40, 70, 70],
      equalSideTicks: ['ab', 'ca'],
      equalAngleArcs: ['B', 'C'],
      angleLabels: { a: '40°', b: '70°', c: '70°' },
      caption: 'Tick marks show AB = AC, forcing opposite base angles ∠C = ∠B = 70°.',
    },
    checkQuestion: {
      id: 'prop-disc-q3',
      conceptId: 'isosceles-properties',
      rewardConceptId: 'triangle-properties',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'Tick marks show AB = AC. If one base angle ∠B = 64°, what is the vertex angle ∠A?',
      diagram: {
        kind: 'interior-angles',
        anglesDeg: [52, 64, 64],
        equalSideTicks: ['ab', 'ca'],
        equalAngleArcs: ['B', 'C'],
        angleLabels: { a: '?', b: '64°', c: '' },
      },
      correctValue: '52',
      unitSuffix: '°',
      misconceptionHints: [
        {
          triggerValue: '64',
          message: 'Only the two base angles opposite equal sides are 64°; the vertex angle ∠A between AB and AC is different.',
        },
        {
          triggerValue: '116',
          message: 'There are TWO base angles of 64° (both ∠B and ∠C). Subtract 64° + 64° = 128° from 180°.',
        },
      ],
      hints: [
        'Which property applies? Equal sides AB and AC force opposite base angles ∠C and ∠B to match.',
        'Since ∠B = 64°, ∠C must also be 64°. Together with ∠A, all three sum to 180°.',
        'Compute ∠A = 180° - (64° + 64°) = 180° - 128° = 52°.',
      ],
      conceptExplanation: 'Opposite sides AB = AC give equal base angles ∠B = ∠C = 64°, leaving 180° - 128° = 52° for vertex angle ∠A.',
      workedSolution: '∠C = ∠B = 64°. ∠A = 180° - 2(64°) = 180° - 128° = 52°.',
    },
  },
  {
    id: 'prop-disc-04-equilateral',
    order: 4,
    conceptId: 'equilateral-properties',
    title: 'Equilateral Triangle Properties',
    definition:
      'When all three sides of a triangle are equal, all three opposite interior angles must be equal too. Dividing 180° by 3 forces every angle of an equilateral triangle to equal 60°.',
    formulaRule: 'AB = BC = CA  ⇔  ∠A = ∠B = ∠C = 60°',
    keywords: [
      { term: 'Equiangular', meaning: 'All three interior angles are equal (each exactly 60°).' },
      { term: 'Special Isosceles', meaning: 'Because at least two sides are equal, every equilateral triangle also satisfies isosceles properties.' },
    ],
    workedExample:
      'In an equilateral triangle, if one side is 9 cm and another angle is marked (3x)°, each side is 9 cm and 3x = 60°, so x = 20.',
    readAloudText:
      'Equilateral Triangle Properties. Three equal sides force all three interior angles to be equal: 180 divided by 3 equals 60 degrees each. Every equilateral triangle is also a special case of an isosceles triangle.',
    diagram: {
      kind: 'interior-angles',
      anglesDeg: [60, 60, 60],
      equalSideTicks: ['ab', 'bc', 'ca'],
      equalAngleArcs: ['A', 'B', 'C'],
      angleLabels: { a: '60°', b: '60°', c: '60°' },
      sideLabels: { ab: '8 u', bc: '8 u', ca: '8 u' },
      caption: 'All 3 sides equal ⇒ all 3 angles equal 60°.',
    },
    checkQuestion: {
      id: 'prop-disc-q4',
      conceptId: 'equilateral-properties',
      rewardConceptId: 'triangle-properties',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'An equilateral triangle has one interior angle labeled (2x)°. What is the value of x?',
      diagram: {
        kind: 'interior-angles',
        anglesDeg: [60, 60, 60],
        equalSideTicks: ['ab', 'bc', 'ca'],
        angleLabels: { a: '2x°', b: '', c: '' },
      },
      correctValue: '30',
      misconceptionHints: [
        {
          triggerValue: '60',
          message: '60° is the whole angle measure, so 2x = 60. Divide by 2 to solve for x.',
        },
      ],
      hints: [
        'Which property applies? All three sides carry equal single tick marks.',
        'Every angle in an equilateral triangle is 60°, so 2x = 60.',
        'Divide both sides by 2: x = 60 ÷ 2 = 30.',
      ],
      conceptExplanation: 'Equilateral triangles always have three 60° angles, so 2x = 60 gives x = 30.',
      workedSolution: 'Each equilateral angle = 60°. Set 2x = 60 → x = 30.',
    },
  },
  {
    id: 'prop-disc-05-inequality',
    order: 5,
    conceptId: 'triangle-inequality',
    title: 'Triangle Inequality Theorem',
    definition:
      'For three segments to connect and enclose a triangle, the sum of ANY two side lengths must be strictly greater than the third side. If two sides only equal the third, they collapse into a flat line (degenerate).',
    formulaRule: 'a + b > c,  a + c > b,  b + c > a   |   Unknown side c satisfies |a - b| < c < a + b',
    keywords: [
      { term: 'Strict Inequality (>)', meaning: 'Equal sums (like 3 + 4 = 7) do NOT make a triangle—only strictly greater sums enclose area.' },
      { term: 'Valid Interval', meaning: 'Given two sides a and b, any valid third side c must satisfy |a - b| < c < a + b.' },
    ],
    workedExample:
      'Try sides 3, 4, and 7: 3 + 4 = 7, which is NOT strictly greater than 7—so 3, 4, 7 forms a degenerate flat line, not a triangle! With sides 5 and 8, a valid third side c obeys 3 < c < 13.',
    readAloudText:
      'Triangle Inequality Theorem. The sum of any two side lengths must be strictly greater than the third side. Equality, such as 3 plus 4 equals 7, forms a flat line, not a triangle. An unknown third side c lies strictly between the difference and sum of the other two sides.',
    diagram: {
      kind: 'triangle-sides',
      sideAB: 3,
      sideBC: 7,
      sideCA: 4,
      labels: { ab: '3 u', bc: '7 u', ca: '4 u' },
      caption: 'Boundary case 3 + 4 = 7: segments lie flat with zero area (degenerate).',
    },
    checkQuestion: {
      id: 'prop-disc-q5',
      conceptId: 'triangle-inequality',
      rewardConceptId: 'triangle-properties',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Can side lengths 4 cm, 5 cm, and 9 cm form a valid non-degenerate triangle?',
      diagram: {
        kind: 'triangle-sides',
        sideAB: 4,
        sideBC: 9,
        sideCA: 5,
        labels: { ab: '4 cm', bc: '9 cm', ca: '5 cm' },
      },
      choices: [
        { value: 'valid', label: 'Yes — 4 + 5 = 9 is enough to connect' },
        { value: 'degenerate', label: 'No — 4 + 5 = 9 collapses into a flat line (degenerate)' },
        { value: 'impossible-gap', label: 'No — 4 + 5 is smaller than 9' },
        { value: 'need-angles', label: 'Cannot tell without knowing angles' },
      ],
      correctValue: 'degenerate',
      misconceptionHints: [
        {
          triggerValue: 'valid',
          message: 'Watch out! The triangle inequality is STRICT (>). When 4 + 5 equals 9, the two arms lie flat on the 9 cm base.',
        },
      ],
      hints: [
        'Check the sum of the two shorter sides against the longest side: 4 + 5 versus 9.',
        'Since 4 + 5 = 9, the sum equals the longest side instead of exceeding it.',
        'Equality produces zero area (degenerate flat segment), not a valid triangle.',
      ],
      conceptExplanation: 'Strict inequality requires 4 + 5 > 9. Because 4 + 5 = 9, the segments collapse flat into a degenerate line.',
      workedSolution: '4 + 5 = 9 (not > 9), so (4, 5, 9) is degenerate and cannot form a triangle.',
    },
  },
  {
    id: 'prop-disc-06-side-angle',
    order: 6,
    conceptId: 'side-angle-relationships',
    title: 'Side–Angle Ordering Relationships',
    definition:
      'Within a single triangle, the longest side is always directly opposite the largest interior angle, and the shortest side is opposite the smallest interior angle. Equal sides sit opposite equal angles.',
    formulaRule: '∠A opposite BC  |  ∠B opposite CA  |  ∠C opposite AB',
    keywords: [
      { term: 'Opposite Side', meaning: 'The side that does NOT touch a corner vertex (for ∠A, the opposite side is BC).' },
      { term: 'Order Preservation', meaning: 'Ordering angles from largest to smallest automatically orders their opposite sides from longest to shortest.' },
    ],
    workedExample:
      'In △ABC, ∠A = 80°, ∠B = 55°, ∠C = 45°. Since ∠A > ∠B > ∠C, their opposite sides follow BC > CA > AB.',
    readAloudText:
      'Side-Angle Ordering Relationships. Inside any triangle, the longest side sits across from the largest angle, and the shortest side sits across from the smallest angle. Look directly across the triangle, not next to the corner.',
    diagram: {
      kind: 'interior-angles',
      anglesDeg: [80, 55, 45],
      angleLabels: { a: '80°', b: '55°', c: '45°' },
      sideLabels: { bc: 'Longest (opp ∠A)', ca: 'Middle', ab: 'Shortest (opp ∠C)' },
      caption: '80° > 55° > 45°  ⇒  BC > CA > AB.',
    },
    checkQuestion: {
      id: 'prop-disc-q6',
      conceptId: 'side-angle-relationships',
      rewardConceptId: 'triangle-properties',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'In △ABC, sides are AB = 6 cm, BC = 11 cm, and CA = 8 cm. Which interior angle is the LARGEST?',
      diagram: {
        kind: 'triangle-sides',
        sideAB: 6,
        sideBC: 11,
        sideCA: 8,
        labels: { ab: '6 cm', bc: '11 cm', ca: '8 cm' },
      },
      choices: [
        { value: 'A', label: '∠A (opposite BC = 11 cm)' },
        { value: 'B', label: '∠B (opposite CA = 8 cm)' },
        { value: 'C', label: '∠C (opposite AB = 6 cm)' },
        { value: 'equal', label: 'All angles are equal' },
      ],
      correctValue: 'A',
      misconceptionHints: [
        {
          triggerValue: 'B',
          message: '∠B touches side BC, so BC is adjacent to ∠B — look directly ACROSS from the longest side BC (11 cm) to find ∠A.',
        },
        {
          triggerValue: 'C',
          message: '∠C is opposite AB (6 cm), the shortest side, so ∠C is actually the smallest angle.',
        },
      ],
      hints: [
        'Which side is longest? Compare 6 cm, 11 cm, and 8 cm.',
        'The longest side is BC (11 cm). Which vertex does NOT touch segment BC?',
        'Vertex A sits opposite BC, so ∠A is the largest interior angle.',
      ],
      conceptExplanation: 'The largest angle is always opposite the longest side. Opposite BC (11 cm) is ∠A.',
      workedSolution: 'Longest side is BC = 11 cm; the vertex opposite BC is A, so ∠A is largest.',
    },
  },
  {
    id: 'prop-disc-07-combined',
    order: 7,
    conceptId: 'combined-triangle-reasoning',
    title: 'Combined Triangle & Angle Reasoning',
    definition:
      'Multi-step geometry puzzles combine Grade 8 parallel-line rules (alternate interior, corresponding, straight lines) with triangle angle sums, exterior angles, and isosceles properties—one clear step at a time.',
    formulaRule: 'Parallel Z/F/C Angles  +  Exterior Theorem  +  Isosceles Symmetry  +  180° Sum',
    keywords: [
      { term: 'Alternate Interior (Z)', meaning: 'Parallel lines cut by a triangle side create equal Z-pattern angles at the top and base.' },
      { term: 'Multi-Step Plan', meaning: 'First identify which property unlocks one missing measure, then carry it into the triangle.' },
    ],
    workedExample:
      'A line through A is parallel to base BC. The Z-angles give ∠B = 50° and ∠C = 65°, so apex ∠A = 180° - (50° + 65°) = 65°.',
    readAloudText:
      'Combined Geometric Reasoning. Many puzzles blend parallel line angles with triangle properties. First identify one relationship to find a helpful angle, then apply the triangle rule.',
    diagram: {
      kind: 'parallel-triangle',
      topLeftAngleDeg: 50,
      topRightAngleDeg: 65,
      labels: {
        topLeft: '50°',
        topRight: '65°',
        apexInterior: '65°',
        leftBase: '50°',
        rightBase: '65°',
      },
      highlightLeftZ: true,
      highlightRightZ: true,
      caption: 'Parallel line through A proves why ∠A + ∠B + ∠C forms a 180° straight line!',
    },
    checkQuestion: {
      id: 'prop-disc-q7',
      conceptId: 'combined-triangle-reasoning',
      rewardConceptId: 'triangle-properties',
      difficulty: 'intermediate',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'A line through A is parallel to BC. If the top-left Z-angle is 54° and ∠C = 68°, what is the top interior angle ∠BAC?',
      diagram: {
        kind: 'parallel-triangle',
        topLeftAngleDeg: 54,
        topRightAngleDeg: 68,
        labels: {
          topLeft: '54°',
          topRight: '',
          apexInterior: '?°',
          leftBase: '',
          rightBase: '68°',
        },
        highlightLeftZ: true,
      },
      correctValue: '58',
      unitSuffix: '°',
      hints: [
        'Use the Z-pattern (alternate interior angles) on parallel lines to transfer 54° down to ∠B.',
        'Now you have ∠B = 54° and ∠C = 68° inside △ABC.',
        'Apply the 180° triangle angle sum: 180° - (54° + 68°) = 58°.',
      ],
      conceptExplanation: 'Alternate interior angles give ∠B = 54°, and 180° - (54° + 68°) = 58° for ∠BAC.',
      workedSolution: 'Step 1: ∠B = 54° (alternate interior). Step 2: ∠BAC = 180° - 54° - 68° = 58°.',
    },
  },
];

export const TRIANGLE_PROPERTIES_EXPLORE_MISSIONS: TrianglePropertyExploreMission[] = [
  {
    id: 'exp-prop-interior-straight',
    labId: 'interior-sum',
    title: '1. Form the 180° Straight Line',
    instruction: 'In Lab A, open the Straight-Angle Corner Demo and drag any vertex to watch all three interior angles still sum to 180°.',
    targetDescription: 'Activate Straight-Angle Demo & move a vertex',
  },
  {
    id: 'exp-prop-exterior-match',
    labId: 'exterior-angle',
    title: '2. Switch Extended Sides',
    instruction: 'In Lab B, switch the extended ray (e.g. Extend BA past A) and verify Exterior = Remote 1 + Remote 2.',
    targetDescription: 'Test an alternate extended side & adjust triangle',
  },
  {
    id: 'exp-prop-isosceles-compare',
    labId: 'isosceles',
    title: '3. Isosceles Lock vs Scalene',
    instruction: 'In Lab C, drag vertex A while AB = AC stays locked, then toggle Compare Scalene to observe unequal opposite angles.',
    targetDescription: 'Move Isosceles triangle & toggle Scalene comparison',
  },
  {
    id: 'exp-prop-inequality-boundary',
    labId: 'inequality',
    title: '4. Hit the Degenerate Boundary',
    instruction: 'In Lab D, set side lengths that collapse flat (like 3, 4, 7) or leave an impossible gap, then build a valid triangle.',
    targetDescription: 'Observe both invalid/degenerate and valid side triplets',
  },
  {
    id: 'exp-prop-side-angle-rank',
    labId: 'side-angle',
    title: '5. Reverse the Side–Angle Order',
    instruction: 'In Lab E, drag a vertex to make a different side the longest and verify the largest opposite angle flips with it.',
    targetDescription: 'Change which side ranks longest in Lab E',
  },
];
