import {
  SpecialLineDiscoverLesson,
  SpecialLineExploreMission,
  TriangleVertices,
} from '../types';

export const SPECIAL_LINES_PRESETS: Record<
  'acute-scalene' | 'rotated-acute' | 'right-6-8-10' | 'obtuse-external' | 'isosceles' | 'equilateral',
  TriangleVertices
> = {
  'acute-scalene': {
    a: { x: 145, y: 50 },
    b: { x: 65, y: 210 },
    c: { x: 295, y: 210 },
  },
  'rotated-acute': {
    a: { x: 96, y: 58 },
    b: { x: 76, y: 206 },
    c: { x: 286, y: 152 },
  },
  'right-6-8-10': {
    a: { x: 80, y: 60 },
    b: { x: 80, y: 210 },
    c: { x: 280, y: 210 },
  },
  'obtuse-external': {
    a: { x: 64, y: 66 },
    b: { x: 144, y: 206 },
    c: { x: 294, y: 206 },
  },
  isosceles: {
    a: { x: 180, y: 36 },
    b: { x: 105, y: 215 },
    c: { x: 255, y: 215 },
  },
  equilateral: {
    a: { x: 180, y: 59.12 },
    b: { x: 90, y: 215 },
    c: { x: 270, y: 215 },
  },
};

// ============================================================
// Stage 04: mm-04-altitudes-medians — 8 Discover Lessons
// ============================================================

export const STAGE4_DISCOVER_LESSONS: SpecialLineDiscoverLesson[] = [
  {
    id: 's4-les-01-altitude-def',
    stageLevelId: 'mm-04-altitudes-medians',
    order: 1,
    conceptId: 'altitudes',
    title: '1. What Is an Altitude of a Triangle?',
    definition:
      'An altitude is a perpendicular line segment drawn from a triangle vertex straight to the line containing the opposite side, forming a 90° right angle at its foot.',
    keyConditions: [
      'Starts at one vertex (for example, A).',
      'Meets the opposite side line (for example, BC) at exactly 90° (marked with ∟).',
      'The intersection point H on the opposite line is called the foot of the altitude.',
      'Every triangle has 3 possible altitudes—one from each vertex.',
    ],
    workedExample:
      'In △ABC, altitude AH starts at vertex A and meets side BC at point H with a right-angle square ∟. Its length h is the perpendicular height relative to base BC.',
    readAloudText:
      'An altitude is a perpendicular segment from a vertex to the line containing the opposite side. Its intersection point is the foot of the altitude, marked with a 90 degree right angle box. Every triangle has three possible altitudes.',
    diagram: {
      vertices: SPECIAL_LINES_PRESETS['rotated-acute'],
      overlays: [
        {
          id: 'ov-alt-a',
          kind: 'altitude',
          vertexKey: 'A',
          label: 'AH (altitude)',
          showRightAngleBox: true,
          showDistanceLabel: true,
        },
      ],
      showVertexLabels: true,
      caption: 'Altitude AH from tilted vertex A to opposite side BC with 90° foot H',
    },
    checkQuestion: {
      id: 's4-les-01-q',
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'altitudes',
      rewardConceptId: 'altitudes',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Which two conditions define an altitude from vertex A in △ABC?',
      diagram: {
        vertices: SPECIAL_LINES_PRESETS['acute-scalene'],
        overlays: [
          {
            id: 'ov-q1',
            kind: 'altitude',
            vertexKey: 'A',
            label: 'h',
            showRightAngleBox: true,
          },
        ],
        showVertexLabels: true,
      },
      choices: [
        { value: 'vertex-perp', label: 'Starts at A and is perpendicular (90°) to line BC' },
        { value: 'vertex-midpoint', label: 'Starts at A and must hit the midpoint of BC' },
        { value: 'always-vertical', label: 'Must always look straight up and down on the page' },
        { value: 'always-inside', label: 'Must always stay inside the triangle' },
      ],
      correctValue: 'vertex-perp',
      hints: [
        'Think about what the right-angle square ∟ at H proves.',
        'An altitude measures perpendicular height, not necessarily midpoint splitting.',
        'Look for BOTH conditions: starts at vertex A AND meets line BC at 90°.',
      ],
      conceptExplanation:
        'An altitude always starts at a vertex and meets the opposite side line at 90°, regardless of how the triangle is rotated.',
      workedSolution: 'Altitude AH passes through A and meets line BC at a 90° angle (H).',
    },
  },
  {
    id: 's4-les-02-acute-right-obtuse-altitudes',
    stageLevelId: 'mm-04-altitudes-medians',
    order: 2,
    conceptId: 'altitudes',
    title: '2. Internal, Coinciding & External Altitudes',
    definition:
      'Depending on the triangle’s angles, an altitude can lie inside the triangle (acute), lie right along a leg (right triangle), or fall outside onto an extended side line (obtuse triangle).',
    keyConditions: [
      'Acute triangle: all 3 altitudes lie strictly inside the triangle.',
      'Right triangle: the two altitudes from the acute vertices coincide with the legs meeting at 90°!',
      'Obtuse triangle: altitudes from the two acute vertices drop outside the triangle onto dashed extensions of the opposite sides.',
    ],
    workedExample:
      'In obtuse △ABC (∠B > 90°), dropping a 90° segment from vertex A lands outside segment BC. Extending line CB past B reveals the exact external foot H.',
    readAloudText:
      'Not every altitude lies inside its triangle. In an obtuse triangle, two altitudes land outside the triangle onto extensions of the opposite sides. In a right triangle, two altitudes lie directly on the two perpendicular legs.',
    diagram: {
      vertices: SPECIAL_LINES_PRESETS['obtuse-external'],
      overlays: [
        {
          id: 'ov-ext-alt',
          kind: 'altitude',
          vertexKey: 'A',
          label: 'External Altitude AH',
          showRightAngleBox: true,
          showExtensionLine: true,
        },
      ],
      showVertexLabels: true,
      caption: 'Obtuse triangle: altitude from A drops outside BC onto extended line CB',
    },
    comparisonDiagram: {
      vertices: SPECIAL_LINES_PRESETS['right-6-8-10'],
      overlays: [
        {
          id: 'ov-right-alt',
          kind: 'altitude',
          vertexKey: 'A',
          label: 'Altitude AB = Leg AB',
          showRightAngleBox: true,
        },
      ],
      showVertexLabels: true,
      caption: 'Right triangle (∠B = 90°): altitude from A coincides with side AB',
    },
    checkQuestion: {
      id: 's4-les-02-q',
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'altitudes',
      rewardConceptId: 'altitudes',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'In an obtuse triangle, where can the altitude from an acute vertex land?',
      diagram: {
        vertices: SPECIAL_LINES_PRESETS['obtuse-external'],
        overlays: [
          {
            id: 'ov-q2',
            kind: 'altitude',
            vertexKey: 'A',
            showRightAngleBox: true,
            showExtensionLine: true,
          },
        ],
        showVertexLabels: true,
      },
      choices: [
        { value: 'outside-extension', label: 'Outside the triangle on the extension of the opposite side' },
        { value: 'never-exists', label: 'It does not exist for obtuse triangles' },
        { value: 'center-only', label: 'At the midpoint of the longest side' },
        { value: 'inside-only', label: 'Always strictly inside the triangle' },
      ],
      correctValue: 'outside-extension',
      misconceptionHints: [
        {
          triggerValue: 'inside-only',
          message:
            'Common misconception: an altitude does NOT have to stay inside the triangle—in obtuse triangles you extend the opposite side line.',
        },
      ],
      hints: [
        'Look at the dashed extension past vertex B in the obtuse diagram.',
        'A 90° drop from A cannot stay inside segment BC when ∠B > 90°.',
        'Extending the opposite side line gives a valid external perpendicular foot H.',
      ],
      conceptExplanation:
        'An altitude goes to the LINE containing the opposite side, so external altitudes on extended bases are completely valid.',
      workedSolution: 'Extending CB past B lets altitude AH meet line BC externally at 90°.',
    },
  },
  {
    id: 's4-les-03-triangle-area',
    stageLevelId: 'mm-04-altitudes-medians',
    order: 3,
    conceptId: 'altitudes',
    title: '3. Three Altitudes & Triangle Area',
    definition:
      'Any side of a triangle can act as the base b when paired with its matching perpendicular altitude height h. All three (base, height) pairs produce the exact same area.',
    keyConditions: [
      'Area formula: Area = (base × perpendicular height) / 2.',
      'You must use the PERPENDICULAR height h to the chosen base—never a slanted side!',
      'Switching bases changes both b and h, while (b × h) / 2 stays invariant.',
    ],
    workedExample:
      'In our 6-8-10 right triangle, leg BC = 8 and perpendicular leg/altitude AB = 6 give Area = (8 × 6) / 2 = 24. Using hypotenuse AC = 10 with its altitude h = 4.8 also gives (10 × 4.8) / 2 = 24!',
    readAloudText:
      'Triangle area equals base times perpendicular height divided by two. Every triangle has three bases and three matching altitudes, and all three pairs yield the exact same area.',
    diagram: {
      vertices: SPECIAL_LINES_PRESETS['right-6-8-10'],
      overlays: [
        {
          id: 'ov-area-alt',
          kind: 'altitude',
          vertexKey: 'B',
          label: 'h(AC) = 4.8 u',
          showRightAngleBox: true,
          showDistanceLabel: true,
        },
      ],
      showVertexLabels: true,
      showSideLengths: true,
      caption: 'Right 6-8-10 triangle: (8 × 6)/2 = 24 u² and (10 × 4.8)/2 = 24 u²',
    },
    checkQuestion: {
      id: 's4-les-03-q',
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'altitudes',
      rewardConceptId: 'altitudes',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'A triangle has base BC = 10 cm and perpendicular altitude h = 7 cm. What is its area (in cm²)?',
      diagram: {
        vertices: SPECIAL_LINES_PRESETS['acute-scalene'],
        overlays: [
          { id: 'ov-q3', kind: 'altitude', vertexKey: 'A', label: 'h = 7 cm', showRightAngleBox: true },
        ],
        showVertexLabels: true,
        customLabels: [{ x: 180, y: 230, text: 'BC = 10 cm' }],
        notToScale: true,
      },
      correctValue: '35',
      unitSuffix: ' cm²',
      misconceptionHints: [
        {
          triggerValue: '70',
          message: 'Remember a triangle is half of a rectangle: divide base × height by 2!',
        },
      ],
      hints: [
        'Use Area = (base × height) / 2.',
        'Multiply base 10 cm by perpendicular height 7 cm first.',
        '10 × 7 = 70, then 70 ÷ 2 = 35 cm².',
      ],
      conceptExplanation: 'Area = (10 × 7) / 2 = 35 cm².',
      workedSolution: 'Area = (b × h) / 2 = (10 × 7) / 2 = 35 cm².',
    },
  },
  {
    id: 's4-les-04-medians-def',
    stageLevelId: 'mm-04-altitudes-medians',
    order: 4,
    conceptId: 'medians',
    title: '4. Midpoints & Medians of a Triangle',
    definition:
      'A midpoint M divides a segment into two equal halves. A median is a segment connecting a triangle vertex to the midpoint of the opposite side.',
    keyConditions: [
      'Midpoint condition: BM = MC (shown with matching tick marks | and |).',
      'Starts at the opposite vertex (for example, A) and ends at midpoint M.',
      'A median always stays strictly inside the triangle, even in obtuse triangles!',
    ],
    workedExample:
      'If side BC is 14 cm long and M is its midpoint, then BM = 7 cm and MC = 7 cm. Segment AM is the median from vertex A.',
    readAloudText:
      'A midpoint divides a segment into two equal halves. A median connects a vertex to the midpoint of the opposite side, always lying inside the triangle.',
    diagram: {
      vertices: SPECIAL_LINES_PRESETS['rotated-acute'],
      overlays: [
        {
          id: 'ov-med-a',
          kind: 'median',
          vertexKey: 'A',
          label: 'Median AM',
          showMidpointTicks: true,
        },
      ],
      showVertexLabels: true,
      caption: 'Median AM connects vertex A to midpoint M (tick marks show BM = MC)',
    },
    checkQuestion: {
      id: 's4-les-04-q',
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'medians',
      rewardConceptId: 'medians',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'In △ABC, AM is a median to side BC. If BM = 6.5 cm, what is the total length of BC (in cm)?',
      diagram: {
        vertices: SPECIAL_LINES_PRESETS['acute-scalene'],
        overlays: [{ id: 'ov-q4', kind: 'median', vertexKey: 'A', showMidpointTicks: true }],
        showVertexLabels: true,
        customLabels: [{ x: 112, y: 228, text: 'BM = 6.5 cm' }],
        notToScale: true,
      },
      correctValue: '13',
      unitSuffix: ' cm',
      hints: [
        'Median AM hits the midpoint M of side BC.',
        'Equal tick marks mean MC also equals BM = 6.5 cm.',
        'BC = BM + MC = 6.5 + 6.5 = 13 cm.',
      ],
      conceptExplanation: 'Because M is the midpoint of BC, BM = MC = 6.5 cm, so BC = 13 cm.',
      workedSolution: 'BC = 2 × BM = 2 × 6.5 = 13 cm.',
    },
  },
  {
    id: 's4-les-05-median-equal-area',
    stageLevelId: 'mm-04-altitudes-medians',
    order: 5,
    conceptId: 'medians',
    title: '5. Medians Split Area Into Two Equal Halves',
    definition:
      'Every median divides a triangle into two smaller triangles that have the EXACT same area—even when the two triangles look different in shape!',
    keyConditions: [
      'Sub-triangles △ABM and △AMC have equal bases (BM = MC).',
      'Both sub-triangles share the EXACT same perpendicular height h from vertex A to line BC.',
      'Therefore Area(△ABM) = (BM × h) / 2 = (MC × h) / 2 = Area(△AMC) = Area(△ABC) / 2.',
    ],
    workedExample:
      'Even in a slanted obtuse triangle with total area 30 u², median AM creates two different-looking triangles whose areas are both 15 u².',
    readAloudText:
      'A median always splits a triangle into two smaller triangles of equal area. Both smaller triangles share the same perpendicular height from the vertex and have equal base halves.',
    diagram: {
      vertices: SPECIAL_LINES_PRESETS['obtuse-external'],
      overlays: [
        {
          id: 'ov-med-area',
          kind: 'median',
          vertexKey: 'A',
          label: 'Median AM',
          showMidpointTicks: true,
        },
        {
          id: 'ov-shared-h',
          kind: 'altitude',
          vertexKey: 'A',
          label: 'Shared height h',
          showRightAngleBox: true,
          showExtensionLine: true,
        },
      ],
      showVertexLabels: true,
      caption: '△ABM and △AMC have equal bases (BM = MC) and share the same height h!',
    },
    checkQuestion: {
      id: 's4-les-05-q',
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'medians',
      rewardConceptId: 'medians',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'If △ABC has total area 44 cm² and BM is a median to side AC, what is the area of △ABM (in cm²)?',
      diagram: {
        vertices: SPECIAL_LINES_PRESETS['rotated-acute'],
        overlays: [{ id: 'ov-q5', kind: 'median', vertexKey: 'B', showMidpointTicks: true }],
        showVertexLabels: true,
        notToScale: true,
      },
      correctValue: '22',
      unitSuffix: ' cm²',
      hints: [
        'A median divides the opposite side into two equal bases.',
        'Both smaller triangles share the exact same altitude from vertex B.',
        'Divide the total area 44 cm² by 2.',
      ],
      conceptExplanation: 'Any median cuts triangle area exactly in half: 44 ÷ 2 = 22 cm².',
      workedSolution: 'Area(△ABM) = Area(△ABC) / 2 = 44 / 2 = 22 cm².',
    },
  },
  {
    id: 's4-les-06-three-medians-algebra',
    stageLevelId: 'mm-04-altitudes-medians',
    order: 6,
    conceptId: 'medians',
    title: '6. Three Medians & Midpoint Segment Equations',
    definition:
      'Every triangle has three medians—one from each vertex to the opposite side’s midpoint. Midpoint equality lets you set up simple equations for unknown lengths.',
    keyConditions: [
      'Each median connects a vertex to the midpoint of the opposite side.',
      'Since M is the midpoint of BC, BM = MC and BM = BC / 2.',
      'Always match tick marks on the correct side before solving.',
    ],
    workedExample:
      'If M is the midpoint of AB, AM = 2x + 1, and MB = 9, then 2x + 1 = 9 → 2x = 8 → x = 4, and AB = 18.',
    readAloudText:
      'Every triangle has three medians. Because a midpoint makes both half segments equal, you can set their lengths equal to solve for unknown variables.',
    diagram: {
      vertices: SPECIAL_LINES_PRESETS['acute-scalene'],
      overlays: [
        { id: 'm-a', kind: 'median', vertexKey: 'A', showMidpointTicks: true },
        { id: 'm-b', kind: 'median', vertexKey: 'B', showMidpointTicks: false },
        { id: 'm-c', kind: 'median', vertexKey: 'C', showMidpointTicks: false },
      ],
      showVertexLabels: true,
      caption: 'All three medians of △ABC connect each vertex to the opposite side midpoint',
    },
    checkQuestion: {
      id: 's4-les-06-q',
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'medians',
      rewardConceptId: 'medians',
      difficulty: 'intermediate',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'CM is a median to side AB. If AM = 3x and MB = 12, what is the value of x?',
      diagram: {
        vertices: SPECIAL_LINES_PRESETS['acute-scalene'],
        overlays: [{ id: 'ov-q6', kind: 'median', vertexKey: 'C', showMidpointTicks: true }],
        showVertexLabels: true,
        customLabels: [{ x: 96, y: 120, text: 'AM = 3x, MB = 12' }],
        notToScale: true,
      },
      correctValue: '4',
      hints: [
        'Median CM divides side AB at its midpoint M.',
        'Set the two equal halves equal: 3x = 12.',
        'Divide both sides by 3: x = 4.',
      ],
      conceptExplanation: 'Midpoint equality gives 3x = 12, so x = 4.',
      workedSolution: 'AM = MB → 3x = 12 → x = 4.',
    },
  },
  {
    id: 's4-les-07-altitude-vs-median',
    stageLevelId: 'mm-04-altitudes-medians',
    order: 7,
    conceptId: 'altitudes',
    title: '7. Distinguishing Altitudes from Medians',
    definition:
      'Never judge a special line by appearance! An altitude is proven by a 90° right-angle mark, while a median is proven by equal half-segment tick marks.',
    keyConditions: [
      'Altitude: guarantees 90° at the opposite line; does NOT usually hit the midpoint.',
      'Median: guarantees equal side halves (BM = MC); does NOT usually form a 90° angle.',
      'In a scalene triangle, the altitude and median from the same vertex are TWO DIFFERENT segments!',
    ],
    workedExample:
      'In scalene △ABC, altitude AH lands at 90° closer to B, while median AM lands cleanly at the midpoint of BC.',
    readAloudText:
      'Never judge by visual appearance alone. A right angle box proves an altitude, while equal segment tick marks prove a median. In a scalene triangle, they land at different points.',
    diagram: {
      vertices: SPECIAL_LINES_PRESETS['acute-scalene'],
      overlays: [
        {
          id: 'cmp-alt',
          kind: 'altitude',
          vertexKey: 'A',
          label: 'Altitude (90°)',
          showRightAngleBox: true,
        },
        {
          id: 'cmp-med',
          kind: 'median',
          vertexKey: 'A',
          label: 'Median (Midpoint)',
          showMidpointTicks: true,
        },
      ],
      showVertexLabels: true,
      caption: 'Scalene △ABC: Altitude AH (solid, 90°) and Median AM (dashed, BM = MC) differ',
    },
    checkQuestion: {
      id: 's4-les-07-q',
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'altitudes',
      rewardConceptId: 'altitudes',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt:
        'Segment BP goes from vertex B to side AC. Side AC is marked with AP = PC, and ∠BPA is 72°. What is BP?',
      diagram: {
        vertices: SPECIAL_LINES_PRESETS['rotated-acute'],
        overlays: [{ id: 'ov-q7', kind: 'median', vertexKey: 'B', showMidpointTicks: true }],
        showVertexLabels: true,
        notToScale: true,
      },
      choices: [
        { value: 'median-only', label: 'A median only (equal halves, not 90°)' },
        { value: 'altitude-only', label: 'An altitude only' },
        { value: 'both', label: 'Both an altitude and a median' },
        { value: 'neither', label: 'Neither an altitude nor a median' },
      ],
      correctValue: 'median-only',
      hints: [
        'Check both definitions against the given evidence.',
        'AP = PC means P is the midpoint of AC (median condition holds).',
        '∠BPA = 72° ≠ 90°, so BP is NOT an altitude.',
      ],
      conceptExplanation: 'Equal halves prove BP is a median, while 72° rules out an altitude.',
      workedSolution: 'Vertex B to midpoint P makes BP a median; 72° ≠ 90° means not an altitude.',
    },
  },
  {
    id: 's4-les-08-stage4-summary',
    stageLevelId: 'mm-04-altitudes-medians',
    order: 8,
    conceptId: 'medians',
    title: '8. When Can an Altitude and Median Coincide?',
    definition:
      'Only when a triangle has symmetry at that vertex (the vertex angle between two equal sides in an isosceles or equilateral triangle) does the altitude also hit the opposite midpoint.',
    keyConditions: [
      'Isosceles △ABC with AB = AC: the altitude from A is ALSO the median to base BC.',
      'Equilateral triangle: every altitude is also a median.',
      'In isosceles △ABC (AB = AC), lines from base vertices B and C do NOT coincide!',
    ],
    workedExample:
      'In isosceles △ABC (AB = AC), vertex A is equidistant from B and C, so dropping 90° from A lands straight on the midpoint of base BC.',
    readAloudText:
      'In an isosceles triangle where AB equals AC, the altitude from vertex A lands on the midpoint of BC, so it is also a median. From the base vertices B and C, however, altitudes and medians remain separate.',
    diagram: {
      vertices: SPECIAL_LINES_PRESETS.isosceles,
      overlays: [
        {
          id: 'iso-alt-med',
          kind: 'altitude',
          vertexKey: 'A',
          label: 'Altitude & Median',
          showRightAngleBox: true,
          showMidpointTicks: true,
        },
      ],
      showVertexLabels: true,
      showEqualSideTicks: ['ab', 'ca'],
      caption: 'Isosceles △ABC (AB = AC): the symmetry line from A satisfies 90° AND midpoint!',
    },
    checkQuestion: {
      id: 's4-les-08-q',
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'medians',
      rewardConceptId: 'medians',
      difficulty: 'intermediate',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'In isosceles △ABC with AB = AC and AB ≠ BC, from which vertex do the altitude and median coincide?',
      diagram: {
        vertices: SPECIAL_LINES_PRESETS.isosceles,
        showVertexLabels: true,
        showEqualSideTicks: ['ab', 'ca'],
      },
      choices: [
        { value: 'vertex-a', label: 'Vertex A only (between the two equal sides)' },
        { value: 'all-three', label: 'All three vertices A, B, and C' },
        { value: 'base-only', label: 'Vertices B and C only' },
        { value: 'none', label: 'None of the vertices' },
      ],
      correctValue: 'vertex-a',
      hints: [
        'Which vertex sits on the line of symmetry between the two equal sides AB and AC?',
        'Only vertex A is equidistant from B and C.',
        'At B and C, the adjacent sides are unequal (AB ≠ BC), so altitude and median separate.',
      ],
      conceptExplanation:
        'Only the symmetry vertex A (where equal sides AB and AC meet) makes the altitude and median coincide.',
      workedSolution: 'AB = AC gives symmetry about vertex A, so altitude and median from A are the same segment.',
    },
  },
];

// ============================================================
// Stage 05: mm-05-bisectors — 8 Discover Lessons
// ============================================================

export const STAGE5_DISCOVER_LESSONS: SpecialLineDiscoverLesson[] = [
  {
    id: 's5-les-01-angle-bisector-def',
    stageLevelId: 'mm-05-bisectors',
    order: 1,
    conceptId: 'angle-bisectors',
    title: '1. Internal Angle Bisectors',
    definition:
      'An internal angle bisector is a ray or segment starting at a vertex that divides the interior angle into two congruent (equal) angles.',
    keyConditions: [
      'Starts at the vertex of the angle (e.g., vertex A).',
      'Points inside the triangle toward the opposite side.',
      'Creates two equal angle halves: ∠BAD = ∠DAC = ∠BAC / 2 (shown with matching arcs).',
      'Every triangle has 3 internal angle bisectors.',
    ],
    workedExample:
      'If ∠BAC = 64° and ray AD bisects ∠BAC, then ∠BAD = 32° and ∠DAC = 32°.',
    readAloudText:
      'An internal angle bisector starts at a vertex and splits the interior angle into two equal angles. Every triangle has three internal angle bisectors.',
    diagram: {
      vertices: SPECIAL_LINES_PRESETS['rotated-acute'],
      overlays: [
        {
          id: 'ov-ab-a',
          kind: 'angle-bisector',
          vertexKey: 'A',
          label: 'Angle Bisector AD',
          showAngleArcs: true,
        },
      ],
      showVertexLabels: true,
      caption: 'Angle bisector AD splits ∠A into two equal halves (matching angle arcs)',
    },
    checkQuestion: {
      id: 's5-les-01-q',
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'angle-bisectors',
      rewardConceptId: 'angle-bisectors',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'Ray BD is the internal angle bisector of ∠ABC. If ∠ABC = 76°, what is ∠ABD (in degrees)?',
      diagram: {
        vertices: SPECIAL_LINES_PRESETS['acute-scalene'],
        overlays: [{ id: 'ov-s5-q1', kind: 'angle-bisector', vertexKey: 'B', showAngleArcs: true }],
        showVertexLabels: true,
        notToScale: true,
      },
      correctValue: '38',
      unitSuffix: '°',
      hints: [
        'An angle bisector splits an angle into two equal halves.',
        'Divide 76° by 2.',
        '76 ÷ 2 = 38°.',
      ],
      conceptExplanation: '76° ÷ 2 = 38° on each side of bisector BD.',
      workedSolution: '∠ABD = ∠ABC / 2 = 76° / 2 = 38°.',
    },
  },
  {
    id: 's5-les-02-angle-bisector-not-median',
    stageLevelId: 'mm-05-bisectors',
    order: 2,
    conceptId: 'angle-bisectors',
    title: '2. Angle Bisectors vs Medians & Altitudes',
    definition:
      'An angle bisector splits an ANGLE equally—it does NOT automatically split the opposite SIDE into equal halves or meet it at 90°!',
    keyConditions: [
      'Equal angles (matching arcs) prove an angle bisector.',
      'In general, the opposite side segments BD and DC have the ratio AB : AC (Angle Bisector Theorem: BD / DC = AB / AC).',
      'Only when the two adjacent sides are equal (AB = AC) does BD = DC!',
    ],
    workedExample:
      'In scalene △ABC where AB = 6 and AC = 12, the bisector of ∠A hits BC so that BD / DC = 6 / 12 = 1 / 2—clearly NOT at the midpoint!',
    readAloudText:
      'An angle bisector divides the angle into two equal angles, not the opposite side. By the angle bisector theorem, it divides the opposite side in the ratio of the two adjacent sides.',
    diagram: {
      vertices: SPECIAL_LINES_PRESETS['rotated-acute'],
      overlays: [
        {
          id: 'cmp-ab',
          kind: 'angle-bisector',
          vertexKey: 'A',
          label: 'Angle Bisector (equal ∠)',
          showAngleArcs: true,
        },
        {
          id: 'cmp-m',
          kind: 'median',
          vertexKey: 'A',
          label: 'Median (equal sides)',
          showMidpointTicks: true,
        },
      ],
      showVertexLabels: true,
      caption: 'In scalene △ABC, the angle bisector lands closer to the shorter adjacent side!',
    },
    checkQuestion: {
      id: 's5-les-02-q',
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'angle-bisectors',
      rewardConceptId: 'angle-bisectors',
      difficulty: 'intermediate',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt:
        'Extension (Angle Bisector Theorem): In △ABC, AD bisects ∠A. If AB = 6, AC = 9, and BC = 10, find BD (near the shorter side AB).',
      diagram: {
        vertices: SPECIAL_LINES_PRESETS['rotated-acute'],
        overlays: [{ id: 'ov-s5-q2', kind: 'angle-bisector', vertexKey: 'A', showAngleArcs: true }],
        showVertexLabels: true,
        customLabels: [{ x: 185, y: 230, text: 'AB = 6, AC = 9, BC = 10' }],
        notToScale: true,
      },
      correctValue: '4',
      misconceptionHints: [
        {
          triggerValue: '5',
          message: '5 would be the midpoint (median). Because AB ≠ AC, BD / DC = 6 / 9, not 1 : 1.',
        },
      ],
      hints: [
        'Use the Angle Bisector Theorem: BD / DC = AB / AC = 6 / 9 = 2 / 3.',
        'So BC (10 units) is split into 2 + 3 = 5 equal parts.',
        'BD gets 2 parts: 10 × (2 / 5) = 4.',
      ],
      conceptExplanation: 'BD / DC = 6 / 9 = 2 / 3, so BD = (2 / 5) × 10 = 4.',
      workedSolution: 'BD = BC × AB / (AB + AC) = 10 × 6 / (6 + 9) = 60 / 15 = 4.',
    },
  },
  {
    id: 's5-les-03-angle-bisector-equidistance',
    stageLevelId: 'mm-05-bisectors',
    order: 3,
    conceptId: 'angle-bisectors',
    title: '3. Angle Bisector Equidistance Property',
    definition:
      'Any point lying on the internal angle bisector is the exact same perpendicular distance from the two side lines forming that angle.',
    keyConditions: [
      'Distance from a point P to a line is measured perpendicularly (at 90°).',
      'If P lies on the bisector of ∠A, then d(P, line AB) = d(P, line AC).',
      'Conversely, if an interior point has equal 90° distances to both sides, it lies on the angle bisector.',
    ],
    workedExample:
      'Point P on the bisector of ∠A drops 90° segments of length 2.1 units to side AB and 2.1 units to side AC—always equal!',
    readAloudText:
      'Every point on an angle bisector is at the same perpendicular distance from both sides of the angle.',
    diagram: {
      vertices: SPECIAL_LINES_PRESETS['acute-scalene'],
      overlays: [
        {
          id: 'ov-ab-eq',
          kind: 'angle-bisector',
          vertexKey: 'A',
          label: 'Bisector',
          showAngleArcs: true,
          testPointT: 0.55,
          showEquidistantSegments: true,
        },
      ],
      showVertexLabels: true,
      caption: 'Perpendicular distances from point P on the bisector to AB and AC are equal',
    },
    checkQuestion: {
      id: 's5-les-03-q',
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'angle-bisectors',
      rewardConceptId: 'angle-bisectors',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt:
        'Point P lies on the angle bisector of ∠B. Its perpendicular distance to side AB is 4.5 cm. What is its perpendicular distance to side BC (in cm)?',
      diagram: {
        vertices: SPECIAL_LINES_PRESETS['acute-scalene'],
        overlays: [
          {
            id: 'ov-s5-q3',
            kind: 'angle-bisector',
            vertexKey: 'B',
            testPointT: 0.52,
            showEquidistantSegments: true,
          },
        ],
        showVertexLabels: true,
        notToScale: true,
      },
      correctValue: '4.5',
      unitSuffix: ' cm',
      hints: [
        'Recall the Angle Bisector Equidistance Property.',
        'Points on the bisector of ∠B are equidistant from rays BA and BC.',
        'The two 90° distances match: 4.5 cm.',
      ],
      conceptExplanation: 'Every point on an angle bisector has equal 90° distances to both angle sides (4.5 cm).',
      workedSolution: 'd(P, BC) = d(P, AB) = 4.5 cm.',
    },
  },
  {
    id: 's5-les-04-perp-bisector-def',
    stageLevelId: 'mm-05-bisectors',
    order: 4,
    conceptId: 'perpendicular-bisectors',
    title: '4. Perpendicular Bisectors of a Segment or Side',
    definition:
      'A perpendicular bisector of a segment (such as triangle side BC) is a line that BOTH passes through the segment’s midpoint M AND meets the segment at 90°.',
    keyConditions: [
      'Condition 1 (Bisects): passes through the midpoint M (BM = MC, shown with || ticks).',
      'Condition 2 (Perpendicular): meets the side at 90° (shown with ∟).',
      'Important: A perpendicular bisector is tied to a SIDE, so it does NOT have to pass through the opposite vertex!',
    ],
    workedExample:
      'In scalene △ABC, the perpendicular bisector of side BC crosses BC at its midpoint M at 90°, passing clearly to the right of vertex A.',
    readAloudText:
      'A perpendicular bisector of a triangle side passes through its midpoint at a 90 degree angle. Unlike an altitude or median, a perpendicular bisector does not have to pass through the opposite vertex.',
    diagram: {
      vertices: SPECIAL_LINES_PRESETS['rotated-acute'],
      overlays: [
        {
          id: 'ov-pb-bc',
          kind: 'perpendicular-bisector',
          sideKey: 'BC',
          label: 'Perp. Bisector of BC',
          showMidpointTicks: true,
          showRightAngleBox: true,
        },
      ],
      showVertexLabels: true,
      caption: 'Notice: the perpendicular bisector of BC does NOT pass through vertex A!',
    },
    checkQuestion: {
      id: 's5-les-04-q',
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'perpendicular-bisectors',
      rewardConceptId: 'perpendicular-bisectors',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Does the perpendicular bisector of side BC in a triangle always pass through vertex A?',
      diagram: {
        vertices: SPECIAL_LINES_PRESETS['acute-scalene'],
        overlays: [
          {
            id: 'ov-s5-q4',
            kind: 'perpendicular-bisector',
            sideKey: 'BC',
            showMidpointTicks: true,
            showRightAngleBox: true,
          },
        ],
        showVertexLabels: true,
      },
      choices: [
        { value: 'no-unless-iso', label: 'No—only when AB = AC (isosceles or equilateral at A)' },
        { value: 'yes-always', label: 'Yes—every perpendicular bisector must start at a vertex' },
        { value: 'never', label: 'No—it can never touch any vertex' },
        { value: 'only-right', label: 'Only in right triangles' },
      ],
      correctValue: 'no-unless-iso',
      misconceptionHints: [
        {
          triggerValue: 'yes-always',
          message:
            'Common misconception: a perpendicular bisector depends ONLY on its side’s midpoint and 90° direction—it misses vertex A in most triangles.',
        },
      ],
      hints: [
        'Look at the diagram: does the violet dashed line hit vertex A?',
        'Vertex A only lies on the perpendicular bisector of BC if A is equidistant from B and C (AB = AC).',
        'So in scalene triangles it misses A.',
      ],
      conceptExplanation:
        'A perpendicular bisector is defined strictly by its side (midpoint + 90°); it hits vertex A only when AB = AC.',
      workedSolution: 'Only when AB = AC does A lie on the perpendicular bisector of BC.',
    },
  },
  {
    id: 's5-les-05-perp-bisector-equidistance',
    stageLevelId: 'mm-05-bisectors',
    order: 5,
    conceptId: 'perpendicular-bisectors',
    title: '5. Equidistance Property & Its Converse',
    definition:
      'Every point P on the perpendicular bisector of segment BC is equidistant from endpoints B and C (PB = PC). Conversely, any point with PB = PC must lie on the perpendicular bisector of BC.',
    keyConditions: [
      'Forward property: If P is on the perpendicular bisector of BC, then PB = PC.',
      'Converse property: If point Q satisfies QB = QC, then Q lies on the perpendicular bisector of BC.',
      'Three perpendicular bisectors exist—one for AB, one for BC, and one for CA.',
    ],
    workedExample:
      'If point P lies on the perpendicular bisector of BC and PB = 8.4 cm, then PC must also equal 8.4 cm.',
    readAloudText:
      'Every point on the perpendicular bisector of a segment is the exact same distance from both endpoints. Conversely, any point equidistant from both endpoints lies on the perpendicular bisector.',
    diagram: {
      vertices: SPECIAL_LINES_PRESETS['rotated-acute'],
      overlays: [
        {
          id: 'ov-pb-eq',
          kind: 'perpendicular-bisector',
          sideKey: 'BC',
          showMidpointTicks: true,
          showRightAngleBox: true,
          testPointT: 0.72,
          showEquidistantSegments: true,
        },
      ],
      showVertexLabels: true,
      caption: 'Point P on the perpendicular bisector of BC always has PB = PC',
    },
    checkQuestion: {
      id: 's5-les-05-q',
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'perpendicular-bisectors',
      rewardConceptId: 'perpendicular-bisectors',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'Line ℓ is the perpendicular bisector of side AC. Point P on ℓ has PA = 11.2 cm. Find PC (in cm).',
      diagram: {
        vertices: SPECIAL_LINES_PRESETS['acute-scalene'],
        overlays: [
          {
            id: 'ov-s5-q5',
            kind: 'perpendicular-bisector',
            sideKey: 'CA',
            showMidpointTicks: true,
            showRightAngleBox: true,
            testPointT: 0.7,
            showEquidistantSegments: true,
          },
        ],
        showVertexLabels: true,
        notToScale: true,
      },
      correctValue: '11.2',
      unitSuffix: ' cm',
      hints: [
        'Use the Perpendicular Bisector Equidistance Theorem.',
        'Any point on the perpendicular bisector of AC is the same distance from A and C.',
        'Therefore PC = PA = 11.2 cm.',
      ],
      conceptExplanation: 'By the equidistance theorem, PC = PA = 11.2 cm.',
      workedSolution: 'Since P lies on the perpendicular bisector of AC, PC = PA = 11.2 cm.',
    },
  },
  {
    id: 's5-les-06-perp-bisector-vs-altitude',
    stageLevelId: 'mm-05-bisectors',
    order: 6,
    conceptId: 'perpendicular-bisectors',
    title: '6. Perpendicular Bisectors vs Altitudes',
    definition:
      'Both altitudes and perpendicular bisectors make a 90° angle with a side, so check the second condition: altitudes must pass through the opposite VERTEX, while perpendicular bisectors must pass through the side’s MIDPOINT.',
    keyConditions: [
      '90° + passes through vertex A (not midpoint) → Altitude only.',
      '90° + passes through midpoint M (misses vertex A) → Perpendicular Bisector only.',
      'Passes through midpoint M at a non-90° angle → Not a perpendicular bisector (if from A, it is a median!).',
    ],
    workedExample:
      'A line perpendicular to BC at point X where BX = 3 and XC = 7 is NOT the perpendicular bisector of BC because X is not the midpoint!',
    readAloudText:
      'A line perpendicular to a side is not a perpendicular bisector unless it passes through the midpoint. And a line through the midpoint is not a perpendicular bisector unless it meets the side at 90 degrees.',
    diagram: {
      vertices: SPECIAL_LINES_PRESETS['acute-scalene'],
      overlays: [
        {
          id: 'ov-alt-diff',
          kind: 'altitude',
          vertexKey: 'A',
          label: 'Altitude (Vertex + 90°)',
          showRightAngleBox: true,
        },
        {
          id: 'ov-pb-diff',
          kind: 'perpendicular-bisector',
          sideKey: 'BC',
          label: 'Perp. Bisector (Midpoint + 90°)',
          showMidpointTicks: true,
          showRightAngleBox: true,
        },
      ],
      showVertexLabels: true,
      caption: 'Both meet BC at 90°, so they are parallel unless A is centered over M!',
    },
    checkQuestion: {
      id: 's5-les-06-q',
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'perpendicular-bisectors',
      rewardConceptId: 'perpendicular-bisectors',
      difficulty: 'intermediate',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Line ℓ meets side BC at point K at a 90° angle, with BK = 4 cm and KC = 6 cm. Is ℓ the perpendicular bisector of BC?',
      diagram: {
        vertices: SPECIAL_LINES_PRESETS['acute-scalene'],
        overlays: [
          {
            id: 'ov-s5-q6',
            kind: 'altitude',
            vertexKey: 'A',
            showRightAngleBox: true,
          },
        ],
        showVertexLabels: true,
        customLabels: [{ x: 185, y: 230, text: 'BK = 4 cm, KC = 6 cm' }],
        notToScale: true,
      },
      choices: [
        { value: 'no-not-midpoint', label: 'No—it is perpendicular, but misses the midpoint (4 ≠ 6)' },
        { value: 'yes-90', label: 'Yes—any 90° line to BC is a perpendicular bisector' },
        { value: 'yes-altitude', label: 'Yes—every altitude is a perpendicular bisector' },
        { value: 'median-only', label: 'It is a median of BC' },
      ],
      correctValue: 'no-not-midpoint',
      hints: [
        'Test BOTH conditions of a perpendicular bisector.',
        'Condition 1 (90°): Yes. Condition 2 (midpoint): Is BK = KC?',
        'Since 4 cm ≠ 6 cm, K is not the midpoint, so ℓ is NOT a perpendicular bisector.',
      ],
      conceptExplanation: 'Perpendicularity alone is insufficient—midpoint equality (BK = KC) is also required.',
      workedSolution: 'BK = 4 ≠ 6 = KC, so K is not the midpoint; ℓ is not a perpendicular bisector.',
    },
  },
  {
    id: 's5-les-07-comparison-scalene-iso',
    stageLevelId: 'mm-05-bisectors',
    order: 7,
    conceptId: 'special-lines-comparison',
    title: '7. Special Lines in Scalene vs Isosceles Triangles',
    definition:
      'In a scalene triangle, all four special lines from a vertex/base are distinct. In an isosceles triangle (AB = AC), all four special lines from vertex A / base BC coincide into ONE line of symmetry!',
    keyConditions: [
      'Scalene triangle: Altitude, Median, Angle Bisector, and Perpendicular Bisector are all separate.',
      'Isosceles △ABC (AB = AC): the symmetry line from A to BC is simultaneously the Altitude, Median, Angle Bisector, and Perpendicular Bisector of BC.',
      'Warning: in that same isosceles triangle, the 4 special lines from base vertices B and C STILL do not coincide!',
    ],
    workedExample:
      'In isosceles △ABC with AB = AC, AM is marked with BM = MC (median), 90° (altitude + perp. bisector), and equal arcs at ∠A (angle bisector)—all on one segment.',
    readAloudText:
      'In a scalene triangle, altitudes, medians, angle bisectors, and perpendicular bisectors do not coincide. In an isosceles triangle where AB equals AC, all four coincide along the axis of symmetry from vertex A to base BC.',
    diagram: {
      vertices: SPECIAL_LINES_PRESETS.isosceles,
      overlays: [
        {
          id: 'iso-all',
          kind: 'perpendicular-bisector',
          sideKey: 'BC',
          label: 'All 4 Coincide!',
          showRightAngleBox: true,
          showMidpointTicks: true,
        },
        {
          id: 'iso-arcs',
          kind: 'angle-bisector',
          vertexKey: 'A',
          showAngleArcs: true,
        },
      ],
      showVertexLabels: true,
      showEqualSideTicks: ['ab', 'ca'],
      caption: 'Isosceles △ABC (AB = AC): all 4 special lines coincide ONLY for vertex A & base BC',
    },
    comparisonDiagram: {
      vertices: SPECIAL_LINES_PRESETS['rotated-acute'],
      overlays: [
        { id: 'sc-alt', kind: 'altitude', vertexKey: 'A', label: 'Alt', showRightAngleBox: true },
        { id: 'sc-med', kind: 'median', vertexKey: 'A', label: 'Med', showMidpointTicks: true },
        { id: 'sc-ab', kind: 'angle-bisector', vertexKey: 'A', label: 'Bis', showAngleArcs: true },
      ],
      showVertexLabels: true,
      caption: 'Scalene triangle: altitude, median, and angle bisector are all distinct',
    },
    checkQuestion: {
      id: 's5-les-07-q',
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'special-lines-comparison',
      rewardConceptId: 'special-lines-comparison',
      difficulty: 'intermediate',
      miniGameId: 'discover-check',
      inputMode: 'multi-select-classifications',
      prompt:
        'In isosceles △ABC (AB = AC), segment AD connects vertex A to side BC at 90° (AD ⊥ BC). Select ALL classifications that segment/line AD satisfies.',
      diagram: {
        vertices: SPECIAL_LINES_PRESETS.isosceles,
        overlays: [{ id: 'ov-s5-q7', kind: 'altitude', vertexKey: 'A', showRightAngleBox: true }],
        showVertexLabels: true,
        showEqualSideTicks: ['ab', 'ca'],
      },
      choices: [
        { value: 'altitude', label: 'Altitude from A' },
        { value: 'median', label: 'Median from A' },
        { value: 'angle-bisector', label: 'Angle Bisector of ∠A' },
        { value: 'perpendicular-bisector', label: 'Perpendicular Bisector of BC' },
      ],
      correctValue: 'altitude,median,angle-bisector,perpendicular-bisector',
      hints: [
        'Because AB = AC, vertex A lies on the symmetry line of base BC.',
        'The altitude from A in an isosceles triangle bisects base BC and vertex angle ∠A.',
        'Therefore AD satisfies all FOUR definitions!',
      ],
      conceptExplanation:
        'Along the symmetry axis of an isosceles triangle (AB = AC), the altitude from A also bisects BC (median & perp. bisector) and bisects ∠A (angle bisector).',
      workedSolution: 'AD is an altitude, median, angle bisector of ∠A, and lies on the perpendicular bisector of BC.',
    },
  },
  {
    id: 's5-les-08-equilateral-evidence',
    stageLevelId: 'mm-05-bisectors',
    order: 8,
    conceptId: 'special-lines-comparison',
    title: '8. Equilateral Triangles & Geometric Evidence',
    definition:
      'In an equilateral triangle (AB = BC = CA), symmetry holds from ALL three vertices, so all four special line families coincide at every vertex and side!',
    keyConditions: [
      'Equilateral triangle: every altitude is also a median, angle bisector, and perpendicular bisector.',
      'Evidence rule: Always verify which definition holds using tick marks (|), right-angle boxes (∟), and equal angle arcs—never rely on visual appearance.',
    ],
    workedExample:
      'In equilateral △ABC, the median from B also meets AC at 90°, bisects ∠B (into 30° + 30°), and lies on the perpendicular bisector of AC.',
    readAloudText:
      'In an equilateral triangle, all three sides are equal, so the altitude, median, angle bisector, and perpendicular bisector coincide for every vertex and opposite side.',
    diagram: {
      vertices: SPECIAL_LINES_PRESETS.equilateral,
      overlays: [
        {
          id: 'eq-all-b',
          kind: 'perpendicular-bisector',
          sideKey: 'CA',
          label: 'Coinciding Line from B',
          showRightAngleBox: true,
          showMidpointTicks: true,
        },
        {
          id: 'eq-arc-b',
          kind: 'angle-bisector',
          vertexKey: 'B',
          showAngleArcs: true,
        },
      ],
      showVertexLabels: true,
      showEqualSideTicks: ['ab', 'bc', 'ca'],
      caption: 'Equilateral △ABC: symmetry works from EVERY vertex (A, B, and C)',
    },
    checkQuestion: {
      id: 's5-les-08-q',
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'special-lines-comparison',
      rewardConceptId: 'special-lines-comparison',
      difficulty: 'intermediate',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Why does every median in an equilateral triangle also split its vertex angle into 30° and 30°?',
      diagram: {
        vertices: SPECIAL_LINES_PRESETS.equilateral,
        overlays: [{ id: 'ov-s5-q8', kind: 'median', vertexKey: 'A', showMidpointTicks: true }],
        showVertexLabels: true,
        showEqualSideTicks: ['ab', 'bc', 'ca'],
      },
      choices: [
        {
          value: 'symmetry-60',
          label: 'All three sides are equal, so every vertex is symmetric and every 60° angle bisects into 30° + 30°',
        },
        {
          value: 'all-medians-bisect',
          label: 'Every median in every triangle always bisects its angle',
        },
        {
          value: 'coincidence-scalene',
          label: 'Medians and angle bisectors always coincide in scalene triangles too',
        },
        {
          value: 'angle-90',
          label: 'Each vertex angle of an equilateral triangle is 90°',
        },
      ],
      correctValue: 'symmetry-60',
      misconceptionHints: [
        {
          triggerValue: 'all-medians-bisect',
          message: 'Be careful! Medians do NOT bisect angles in general scalene triangles—only along equal-side symmetry.',
        },
      ],
      hints: [
        'Each angle of an equilateral triangle is 60°.',
        'Because all sides are equal, every median lies on an axis of symmetry.',
        'Half of 60° is 30°.',
      ],
      conceptExplanation: 'Three equal sides give symmetry from every vertex, so every median is also an angle bisector (60° ÷ 2 = 30°).',
      workedSolution: 'Equilateral symmetry makes each median double as the angle bisector of a 60° corner (30° + 30°).',
    },
  },
];

// ============================================================
// Explore Missions (Stage 04 & Stage 05)
// ============================================================

export const STAGE4_EXPLORE_MISSIONS: SpecialLineExploreMission[] = [
  {
    id: 's4-exp-01-obtuse-altitude',
    stageLevelId: 'mm-04-altitudes-medians',
    labId: 'altitude-lab',
    title: 'Mission 1: Trigger an External Altitude',
    instruction:
      'In the Altitude Laboratory, drag vertex A or B (or test the Obtuse preset) until the selected altitude drops OUTSIDE the triangle onto a dashed side extension.',
    targetDescription: 'External altitude active with dashed extension line visible.',
  },
  {
    id: 's4-exp-02-switch-bases-area',
    stageLevelId: 'mm-04-altitudes-medians',
    labId: 'altitude-lab',
    title: 'Mission 2: Verify Area Invariance Across Bases',
    instruction:
      'Switch between at least two different altitude vertices (A, B, and C) and observe that (base × height) / 2 gives the exact same triangle area.',
    targetDescription: 'Switch between at least 2 bases in the Altitude Laboratory.',
  },
  {
    id: 's4-exp-03-median-equal-area',
    stageLevelId: 'mm-04-altitudes-medians',
    labId: 'median-lab',
    title: 'Mission 3: Verify Equal Median Sub-Areas',
    instruction:
      'Open the Median Laboratory, manipulate any triangle vertex, and verify that both halves of the split side and both sub-triangle areas remain equal.',
    targetDescription: 'Manipulate vertices in the Median Laboratory and verify equal sub-areas.',
  },
  {
    id: 's4-exp-04-toggle-three-medians',
    stageLevelId: 'mm-04-altitudes-medians',
    labId: 'median-lab',
    title: 'Mission 4: Inspect All Three Medians',
    instruction:
      'Toggle all three medians (from A, B, and C) in the Median Laboratory to see how each vertex connects to its opposite midpoint.',
    targetDescription: 'Enable all 3 medians simultaneously in the Median Laboratory.',
  },
];

export const STAGE5_EXPLORE_MISSIONS: SpecialLineExploreMission[] = [
  {
    id: 's5-exp-01-angle-bisector-dist',
    stageLevelId: 'mm-05-bisectors',
    labId: 'angle-bisector-lab',
    title: 'Mission 1: Test Angle Bisector Equidistance',
    instruction:
      'In the Angle Bisector Laboratory, move point P along the bisector ray and verify that its 90° distances to both adjacent sides stay equal.',
    targetDescription: 'Slide point P along the angle bisector to confirm equal perpendicular distances.',
  },
  {
    id: 's5-exp-02-angle-bisector-theorem',
    stageLevelId: 'mm-05-bisectors',
    labId: 'angle-bisector-lab',
    title: 'Mission 2: Switch Angle & Inspect Split Ratio',
    instruction:
      'Switch between two different vertex angles (∠A, ∠B, or ∠C) and toggle the Angle Bisector Theorem readout.',
    targetDescription: 'Switch bisected vertex and toggle the Angle Bisector Theorem.',
  },
  {
    id: 's5-exp-03-perp-bisector-miss',
    stageLevelId: 'mm-05-bisectors',
    labId: 'perp-bisector-lab',
    title: 'Mission 3: See When a Perpendicular Bisector Misses the Vertex',
    instruction:
      'In the Perpendicular Bisector Laboratory, choose a scalene triangle side and slide point P along the perpendicular bisector while observing d(P, endpoint 1) = d(P, endpoint 2).',
    targetDescription: 'Slide point P along a perpendicular bisector that does not pass through the opposite vertex.',
  },
  {
    id: 's5-exp-04-compare-scalene-iso',
    stageLevelId: 'mm-05-bisectors',
    labId: 'comparison-lab',
    title: 'Mission 4: Compare Scalene vs Isosceles',
    instruction:
      'In the Comparison Laboratory, compare Scalene and Isosceles presets to observe when altitudes, medians, angle bisectors, and perpendicular bisectors coincide.',
    targetDescription: 'Inspect both Scalene and Isosceles triangles in the Comparison Laboratory.',
  },
  {
    id: 's5-exp-05-compare-equilateral',
    stageLevelId: 'mm-05-bisectors',
    labId: 'comparison-lab',
    title: 'Mission 5: Toggle Special Lines on Equilateral',
    instruction:
      'Switch to the Equilateral preset and toggle at least two special-line layers to verify complete symmetry across all lines.',
    targetDescription: 'Compare multiple special lines on an Equilateral triangle.',
  },
];
