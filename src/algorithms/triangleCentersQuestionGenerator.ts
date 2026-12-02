import { DifficultyTier, TriangleCenterQuestion } from '../types';
import { CENTERS_PRESETS } from '../constants/triangleCentersContent';

function filterByTier(
  bank: TriangleCenterQuestion[],
  difficulty: DifficultyTier
): TriangleCenterQuestion[] {
  const exact = bank.filter((q) => q.difficulty === difficulty);
  if (exact.length >= 3) return exact;
  const fallback = bank.filter((q) => q.difficulty !== difficulty);
  return [...exact, ...fallback].slice(0, Math.min(3, bank.length));
}

// ============================================================
// A. Centroid Hunter
// ============================================================

const CENTROID_HUNTER_BANK: TriangleCenterQuestion[] = [
  {
    id: 's6-ch-b1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'centroid',
    rewardConceptId: 'centroid',
    difficulty: 'beginner',
    miniGameId: 'centroid-hunter',
    inputMode: 'center-construct',
    prompt:
      'Construct 2 medians of △ABC (connecting vertices to opposite midpoints), then place the Centroid (G) marker at their intersection.',
    diagram: {
      vertices: CENTERS_PRESETS['acute-scalene'],
      showVertexLabels: true,
      showSideLengths: true,
    },
    constructionTask: {
      mode: 'lines-and-center',
      targetCenters: ['centroid'],
      requiredLines: [
        { kind: 'median', vertex: 'A', label: 'Median from A to midpoint of BC' },
        { kind: 'median', vertex: 'B', label: 'Median from B to midpoint of CA' },
      ],
      requireCenterPoint: 'centroid',
      allowedTools: ['median'],
      allowPointTool: true,
      initialVertices: CENTERS_PRESETS['acute-scalene'],
    },
    correctValue: 'construct-centroid-ab',
    hints: [
      'A median connects a vertex to the exact midpoint of the opposite side.',
      'Construct Median from A to BC midpoint and Median from B to CA midpoint using Add Line.',
      'Place the Center Marker (P) right where the two medians cross (G).',
    ],
    conceptExplanation:
      'Any two medians are enough to locate the centroid G, and the third median automatically passes through G.',
    workedSolution:
      'Draw the median from A to the midpoint of BC and the median from B to the midpoint of CA. Place G at their intersection.',
  },
  {
    id: 's6-ch-b2',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'centroid',
    rewardConceptId: 'centroid',
    difficulty: 'beginner',
    miniGameId: 'centroid-hunter',
    inputMode: 'multiple-choice',
    prompt: 'In an obtuse triangle, where does the centroid G ALWAYS sit?',
    diagram: {
      vertices: CENTERS_PRESETS['obtuse-external'],
      showVertexLabels: true,
      showCenters: ['centroid'],
      showConstructionLines: { medians: true },
    },
    choices: [
      { value: 'inside', label: 'Strictly inside the triangle' },
      { value: 'outside', label: 'Outside across from the obtuse angle' },
      { value: 'on-side', label: 'On the longest side' },
      { value: 'obtuse-vertex', label: 'On the obtuse vertex' },
    ],
    correctValue: 'inside',
    hints: [
      'Look at where each midpoint lies: always on a side segment.',
      'A segment joining a vertex to a point on the opposite side stays inside the triangle.',
      'Therefore the centroid G is ALWAYS inside every triangle.',
    ],
    conceptExplanation:
      'Unlike the orthocenter and circumcenter, the centroid G never steps outside or onto a side.',
    workedSolution: 'Centroid G always lies inside acute, right, and obtuse triangles.',
  },
  {
    id: 's6-ch-b3',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'centroid',
    rewardConceptId: 'centroid',
    difficulty: 'beginner',
    miniGameId: 'centroid-hunter',
    inputMode: 'multiple-choice',
    prompt: 'Which physical property is ALWAYS true at the centroid G of a flat uniform triangle?',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showCenters: ['centroid'],
      showLaminaBalance: true,
      showVertexLabels: true,
    },
    choices: [
      { value: 'balance', label: 'It is the exact balance point (center of mass)' },
      { value: 'circle-vertices', label: 'It is equidistant from all three vertices' },
      { value: 'circle-sides', label: 'It is equidistant from all three sides' },
      { value: 'right-vertex', label: 'It coincides with the largest angle vertex' },
    ],
    correctValue: 'balance',
    hints: [
      'Each median splits the triangle into two equal-area halves.',
      'Balancing on all three median lines means balancing at their intersection.',
      'G is the physical center of mass / balance point.',
    ],
    conceptExplanation:
      'Because each median bisects triangle area, a uniform triangular sheet balances horizontally at G.',
    workedSolution: 'The centroid G is the center of mass (balance point) of a uniform triangle.',
  },
  {
    id: 's6-ch-i1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'centroid',
    rewardConceptId: 'centroid',
    difficulty: 'intermediate',
    miniGameId: 'centroid-hunter',
    inputMode: 'center-construct',
    prompt:
      'On this tilted triangle, construct ANY two medians and place the Centroid (G) marker accurately.',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showVertexLabels: true,
    },
    constructionTask: {
      mode: 'lines-and-center',
      targetCenters: ['centroid'],
      requiredLines: [
        { kind: 'median', label: 'First median (vertex to opposite midpoint)' },
        { kind: 'median', label: 'Second median from another vertex' },
      ],
      requireCenterPoint: 'centroid',
      allowedTools: ['median'],
      allowPointTool: true,
      initialVertices: CENTERS_PRESETS['rotated-acute'],
    },
    correctValue: 'construct-centroid-any2',
    hints: [
      'Even when the triangle is tilted, each median still connects a vertex to the opposite midpoint.',
      'Use P₂ live metrics to equalize both halves along the opposite side, then click Add Line.',
      'Add a second median from a different vertex and place the center point P where they cross.',
    ],
    conceptExplanation:
      'Median concurrency is orientation-invariant—tilting a triangle never changes how medians intersect at G.',
    workedSolution: 'Add two distinct medians from two vertices and place G at their intersection.',
  },
  {
    id: 's6-ch-i2',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'centroid',
    rewardConceptId: 'centroid',
    difficulty: 'intermediate',
    miniGameId: 'centroid-hunter',
    inputMode: 'multiple-choice',
    prompt:
      'A student draws a segment from A that meets BC at 90°, NOT at the midpoint of BC. Can this intersection with another 90° vertex segment find the centroid G?',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showVertexLabels: true,
    },
    choices: [
      { value: 'no-altitude', label: 'No — those are altitudes, which locate the orthocenter H instead' },
      { value: 'yes-always', label: 'Yes — 90° segments from vertices always locate the centroid' },
      { value: 'circumcenter', label: 'No — that locates the incenter I' },
      { value: 'only-obtuse', label: 'Only in obtuse triangles' },
    ],
    correctValue: 'no-altitude',
    hints: [
      'A segment from a vertex meeting the opposite side at 90° is an altitude, not a median.',
      'Altitudes only match medians along the symmetry line of an isosceles/equilateral triangle.',
      'Intersecting altitudes gives the Orthocenter H, whereas G requires medians (midpoints).',
    ],
    conceptExplanation:
      'Always verify whether markings show midpoint halves (median → G) or 90° angles (altitude → H).',
    workedSolution: 'Perpendicular segments from vertices are altitudes and intersect at orthocenter H, not centroid G.',
  },
  {
    id: 's6-ch-a1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'centroid',
    rewardConceptId: 'centroid',
    difficulty: 'advanced',
    miniGameId: 'centroid-hunter',
    inputMode: 'center-construct',
    prompt:
      'Obtuse Challenge: Construct 2 medians on this obtuse triangle and place the Centroid (G) marker.',
    diagram: {
      vertices: CENTERS_PRESETS['obtuse-external'],
      showVertexLabels: true,
    },
    constructionTask: {
      mode: 'lines-and-center',
      targetCenters: ['centroid'],
      requiredLines: [
        { kind: 'median', label: 'First median' },
        { kind: 'median', label: 'Second median' },
      ],
      requireCenterPoint: 'centroid',
      allowedTools: ['median'],
      allowPointTool: true,
      initialVertices: CENTERS_PRESETS['obtuse-external'],
    },
    correctValue: 'construct-centroid-obtuse',
    hints: [
      'Even in an obtuse triangle, every median joins a vertex to the midpoint of its opposite side.',
      'Do NOT extend outside the triangle—G stays inside!',
      'Place two medians and mark their interior crossing point as G.',
    ],
    conceptExplanation:
      'Obtuse triangles push H and O outside, but G remains safely inside at the median intersection.',
    workedSolution: 'Construct two medians inside △ABC and place G at their interior crossing.',
  },
  {
    id: 's6-ch-a2',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'centroid',
    rewardConceptId: 'centroid',
    difficulty: 'advanced',
    miniGameId: 'centroid-hunter',
    inputMode: 'multi-select-centers',
    prompt:
      'Select ALL statements that are ALWAYS true for the centroid G of EVERY non-degenerate triangle:',
    diagram: {
      vertices: CENTERS_PRESETS['acute-scalene'],
      showCenters: ['centroid'],
      showConstructionLines: { medians: true },
      showCentroidSubdivision: true,
      showVertexLabels: true,
    },
    choices: [
      { value: 'inside', label: 'G lies strictly inside the triangle' },
      { value: 'ratio-2-1', label: 'G divides each median in a 2:1 ratio from the vertex' },
      { value: 'six-areas', label: 'The 3 medians form 6 sub-triangles of equal area' },
      { value: 'equidistant-vertices', label: 'G is equidistant from all 3 vertices' },
    ],
    correctValue: 'inside|ratio-2-1|six-areas',
    hints: [
      'Check each statement carefully: which center is equidistant from all 3 vertices?',
      'Circumcenter O (not G) is equidistant from vertices in non-equilateral triangles.',
      'Inside, 2:1 ratio, and 6 equal areas all hold for every centroid.',
    ],
    conceptExplanation:
      'Centroid properties—always inside, 2:1 vertex-to-midpoint split, and 6 equal-area subdivisions—hold universally.',
    workedSolution: 'True statements: inside, ratio-2-1, and six-areas.',
  },
];

export function generateCentroidHunterQuestions(difficulty: DifficultyTier): TriangleCenterQuestion[] {
  return filterByTier(CENTROID_HUNTER_BANK, difficulty);
}

// ============================================================
// B. Orthocenter Explorer
// ============================================================

const ORTHOCENTER_EXPLORER_BANK: TriangleCenterQuestion[] = [
  {
    id: 's6-oe-b1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'orthocenter',
    rewardConceptId: 'orthocenter',
    difficulty: 'beginner',
    miniGameId: 'orthocenter-explorer',
    inputMode: 'center-construct',
    prompt:
      'Construct 2 altitudes on this acute triangle (from vertices meeting opposite sides at 90°), then place the Orthocenter (H) marker.',
    diagram: {
      vertices: CENTERS_PRESETS['acute-scalene'],
      showVertexLabels: true,
    },
    constructionTask: {
      mode: 'lines-and-center',
      targetCenters: ['orthocenter'],
      requiredLines: [
        { kind: 'altitude', vertex: 'A', label: 'Altitude from A (90° to BC)' },
        { kind: 'altitude', vertex: 'B', label: 'Altitude from B (90° to CA)' },
      ],
      requireCenterPoint: 'orthocenter',
      allowedTools: ['altitude'],
      allowPointTool: true,
      initialVertices: CENTERS_PRESETS['acute-scalene'],
    },
    correctValue: 'construct-orthocenter-acute',
    hints: [
      'Use the Altitude tool: snap P₁ to vertex A and move P₂ onto side BC until the angle reads 90°.',
      'Click Add Line, then construct the altitude from B perpendicular to CA.',
      'Place the Center Marker (P) where the two 90° altitudes intersect inside △ABC.',
    ],
    conceptExplanation:
      'In an acute triangle, all three altitude feet stay on the sides and meet at an interior orthocenter H.',
    workedSolution: 'Construct altitudes from A (90° to BC) and B (90° to CA), then mark H at their crossing.',
  },
  {
    id: 's6-oe-b2',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'orthocenter',
    rewardConceptId: 'orthocenter',
    difficulty: 'beginner',
    miniGameId: 'orthocenter-explorer',
    inputMode: 'multiple-choice',
    prompt: 'In right triangle △ABC with ∠B = 90°, where is the orthocenter H located?',
    diagram: {
      vertices: CENTERS_PRESETS['right-6-8-10'],
      showCenters: ['orthocenter'],
      showConstructionLines: { altitudes: true },
      showAngles: { b: true },
      showVertexLabels: true,
    },
    choices: [
      { value: 'vertex-b', label: 'Directly on vertex B (the 90° vertex)' },
      { value: 'hypotenuse-mid', label: 'At the midpoint of hypotenuse AC' },
      { value: 'inside', label: 'Strictly inside the triangle' },
      { value: 'outside', label: 'Outside the triangle' },
    ],
    correctValue: 'vertex-b',
    hints: [
      'Check the altitude from A to BC: leg AB already meets BC at 90° at vertex B!',
      'Leg CB is already the altitude from C to AB, also passing through B.',
      'Therefore the orthocenter H sits right at the right-angle vertex B.',
    ],
    conceptExplanation:
      'Right vertex = Orthocenter (H), whereas Hypotenuse midpoint = Circumcenter (O). Keep those two distinct!',
    workedSolution: 'In a right triangle, the two legs act as altitudes and meet at the 90° vertex B.',
  },
  {
    id: 's6-oe-b3',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'orthocenter',
    rewardConceptId: 'orthocenter',
    difficulty: 'beginner',
    miniGameId: 'orthocenter-explorer',
    inputMode: 'multiple-choice',
    prompt:
      'A student draws a segment from vertex A to the midpoint of BC forming a 74° angle with BC. Does that segment help locate the orthocenter H?',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showVertexLabels: true,
    },
    choices: [
      { value: 'no-must-be-90', label: 'No — an altitude MUST meet the opposite side line at 90°, not 74°' },
      { value: 'yes-midpoint', label: 'Yes — hitting the midpoint always locates H' },
      { value: 'yes-any-vertex', label: 'Yes — any segment from a vertex works' },
      { value: 'only-right', label: 'Only in acute triangles' },
    ],
    correctValue: 'no-must-be-90',
    hints: [
      '74° is not perpendicular (90°).',
      'Hitting a midpoint at 74° creates a median, which locates the centroid G.',
      'Orthocenter H requires 90° altitudes.',
    ],
    conceptExplanation:
      'An altitude is defined strictly by perpendicularity (90°) to the opposite side line, not by hitting a midpoint.',
    workedSolution: 'No: an altitude must form a 90° angle with the opposite side line.',
  },
  {
    id: 's6-oe-i1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'orthocenter',
    rewardConceptId: 'orthocenter',
    difficulty: 'intermediate',
    miniGameId: 'orthocenter-explorer',
    inputMode: 'center-construct',
    prompt:
      'Right Triangle Challenge: Construct the altitude from B to hypotenuse AC, then place the Orthocenter (H) marker on the correct vertex.',
    diagram: {
      vertices: CENTERS_PRESETS['right-6-8-10'],
      showAngles: { b: true },
      showVertexLabels: true,
    },
    constructionTask: {
      mode: 'lines-and-center',
      targetCenters: ['orthocenter'],
      requiredLines: [{ kind: 'altitude', vertex: 'B', label: 'Altitude from B (90° to AC)' }],
      requireCenterPoint: 'orthocenter',
      allowedTools: ['altitude'],
      allowPointTool: true,
      initialVertices: CENTERS_PRESETS['right-6-8-10'],
    },
    correctValue: 'construct-orthocenter-right',
    hints: [
      'First draw the altitude starting at right-angle vertex B meeting hypotenuse AC at 90°.',
      'All three altitude lines pass through vertex B because AB ⊥ BC.',
      'Snap the Center Marker (P) right onto vertex B.',
    ],
    conceptExplanation:
      'Every altitude from the 90° vertex drops internally onto the hypotenuse, and all three altitudes intersect at B.',
    workedSolution: 'Construct altitude from B perpendicular to AC, and place H on vertex B.',
  },
  {
    id: 's6-oe-i2',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'orthocenter',
    rewardConceptId: 'orthocenter',
    difficulty: 'intermediate',
    miniGameId: 'orthocenter-explorer',
    inputMode: 'multiple-choice',
    prompt: 'Why does the orthocenter H lie OUTSIDE an obtuse triangle?',
    diagram: {
      vertices: CENTERS_PRESETS['obtuse-external'],
      showCenters: ['orthocenter'],
      showConstructionLines: { altitudes: true },
      showExternalExtensions: true,
      showVertexLabels: true,
    },
    choices: [
      { value: 'alt-lines-extend', label: 'Two altitudes fall outside, so extending all 3 altitude lines meets outside' },
      { value: 'medians-extend', label: 'Because medians extend outside obtuse triangles' },
      { value: 'only-two-altitudes', label: 'Obtuse triangles only have two altitudes' },
      { value: 'not-concurrent', label: 'Obtuse altitudes are parallel and never meet' },
    ],
    correctValue: 'alt-lines-extend',
    hints: [
      'Altitudes from the two acute vertices drop onto dashed extensions of the shorter sides.',
      'Notice the orthocenter H is where the infinite altitude LINES intersect.',
      'All 3 triangles still have 3 concurrent altitude lines—they just cross outside!',
    ],
    conceptExplanation:
      'Altitude SEGMENTS can drop outside obtuse triangles, and extending their supporting lines meets at external H.',
    workedSolution:
      'Two altitudes land outside on side extensions, so extending all three altitude lines intersects outside the triangle at H.',
  },
  {
    id: 's6-oe-a1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'orthocenter',
    rewardConceptId: 'orthocenter',
    difficulty: 'advanced',
    miniGameId: 'orthocenter-explorer',
    inputMode: 'center-construct',
    prompt:
      'Obtuse Orthocenter Construction: Turn on Side Extensions if needed, construct 2 altitudes (including an external one from A or C), and place the external Orthocenter (H) marker.',
    diagram: {
      vertices: CENTERS_PRESETS['obtuse-external'],
      showExternalExtensions: true,
      showVertexLabels: true,
    },
    constructionTask: {
      mode: 'lines-and-center',
      targetCenters: ['orthocenter'],
      requiredLines: [
        { kind: 'altitude', label: 'First altitude (90° to opposite side line)' },
        { kind: 'altitude', label: 'Second altitude from a different vertex' },
      ],
      requireCenterPoint: 'orthocenter',
      allowedTools: ['altitude'],
      allowPointTool: true,
      allowSideExtensions: true,
      initialVertices: CENTERS_PRESETS['obtuse-external'],
    },
    correctValue: 'construct-orthocenter-obtuse',
    hints: [
      'Start at vertex A and drop perpendicular (90°) onto the dashed extension of BC.',
      'Add a second altitude from B (internal to AC) or C (external to AB extension).',
      'Extend mentally along the 90° altitude lines—the orthocenter H sits outside below vertex B!',
    ],
    conceptExplanation:
      'In obtuse △ABC (∠B > 90°), extending the three 90° altitude lines reveals their external concurrency point H.',
    workedSolution:
      'Construct two altitudes at 90° to their opposite side lines and place H at their external intersection.',
  },
];

export function generateOrthocenterExplorerQuestions(
  difficulty: DifficultyTier
): TriangleCenterQuestion[] {
  return filterByTier(ORTHOCENTER_EXPLORER_BANK, difficulty);
}

// ============================================================
// C. Circumcircle Builder
// ============================================================

const CIRCUMCIRCLE_BUILDER_BANK: TriangleCenterQuestion[] = [
  {
    id: 's6-cb-b1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'circumcenter',
    rewardConceptId: 'circumcenter',
    difficulty: 'beginner',
    miniGameId: 'circumcircle-builder',
    inputMode: 'center-construct',
    prompt:
      'Right Triangle Circumcircle: Place the Circumcenter (O) at the midpoint of hypotenuse AC, then size the Circumcircle so it passes through A, B, and C.',
    diagram: {
      vertices: CENTERS_PRESETS['right-6-8-10'],
      showAngles: { b: true },
      showVertexLabels: true,
    },
    constructionTask: {
      mode: 'circumcircle',
      targetCenters: ['circumcenter'],
      requireCenterPoint: 'circumcenter',
      requireCircumcircle: true,
      allowedTools: ['perpendicular-bisector'],
      allowPointTool: true,
      allowCircleTool: true,
      initialVertices: CENTERS_PRESETS['right-6-8-10'],
    },
    correctValue: 'construct-circumcircle-right',
    hints: [
      'In a right triangle with ∠B = 90°, the circumcenter O sits right at the midpoint of hypotenuse AC.',
      'Use the Circle tool: place its center on the hypotenuse midpoint and set the radius to match OA = OB = OC.',
      'Check that the circle passes smoothly through ALL three vertices A, B, and C!',
    ],
    conceptExplanation:
      'By Thales’s theorem, the midpoint of the hypotenuse is equidistant from all three vertices of any right triangle.',
    workedSolution: 'Place O at the midpoint of AC and draw the circle with radius OC through A, B, and C.',
  },
  {
    id: 's6-cb-b2',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'circumcenter',
    rewardConceptId: 'circumcenter',
    difficulty: 'beginner',
    miniGameId: 'circumcircle-builder',
    inputMode: 'multiple-choice',
    prompt:
      'Circumcenter O of △PQR has OP = 9.5 cm. What MUST the distances OQ and OR equal?',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showCenters: ['circumcenter'],
      showCircumcircle: true,
      showCircumradiusSegments: true,
      showVertexLabels: true,
      notToScale: true,
    },
    choices: [
      { value: '9.5-both', label: 'Both OQ = 9.5 cm and OR = 9.5 cm' },
      { value: 'depends-sides', label: 'Different values depending on triangle side lengths' },
      { value: '4.75', label: 'Both equal 4.75 cm' },
      { value: '19', label: 'OQ + OR = 9.5 cm' },
    ],
    correctValue: '9.5-both',
    hints: [
      'O is the center of the circle passing through all three vertices P, Q, and R.',
      'OP, OQ, and OR are all radii R of that same circumcircle!',
      'Therefore OP = OQ = OR = 9.5 cm.',
    ],
    conceptExplanation:
      'Every circumcenter O satisfies OA = OB = OC = R (the circumradius).',
    workedSolution: 'All radii of the circumcircle are equal, so OQ = OR = OP = 9.5 cm.',
  },
  {
    id: 's6-cb-i1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'circumcenter',
    rewardConceptId: 'circumcenter',
    difficulty: 'intermediate',
    miniGameId: 'circumcircle-builder',
    inputMode: 'center-construct',
    prompt:
      'Construct 2 perpendicular bisectors of △ABC, then draw the Circumcircle centered at their intersection passing through A, B, and C.',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showVertexLabels: true,
    },
    constructionTask: {
      mode: 'circumcircle',
      targetCenters: ['circumcenter'],
      requiredLines: [
        { kind: 'perpendicular-bisector', label: 'First perpendicular bisector' },
        { kind: 'perpendicular-bisector', label: 'Second perpendicular bisector' },
      ],
      requireCircumcircle: true,
      allowedTools: ['perpendicular-bisector'],
      allowCircleTool: true,
      initialVertices: CENTERS_PRESETS['rotated-acute'],
    },
    correctValue: 'construct-circumcircle-acute',
    hints: [
      'Each perpendicular bisector crosses a side at its midpoint at a 90° angle (does NOT need to pass through the opposite vertex!).',
      'Add perpendicular bisectors for two sides (for example, BC and CA).',
      'Center the Circle tool where they cross and adjust radius until it passes through A, B, and C.',
    ],
    conceptExplanation:
      'Perpendicular bisectors locate O cleanly; any circle centered there with radius OA automatically hits B and C.',
    workedSolution:
      'Construct two side perpendicular bisectors, center the circle at their crossing, and set radius = OA.',
  },
  {
    id: 's6-cb-i2',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'circumcenter',
    rewardConceptId: 'circumcenter',
    difficulty: 'intermediate',
    miniGameId: 'circumcircle-builder',
    inputMode: 'multiple-choice',
    prompt:
      'A student draws a circle passing through vertices A and B, missing vertex C by 2 units. Is this circle the circumcircle of △ABC?',
    diagram: {
      vertices: CENTERS_PRESETS['acute-scalene'],
      showVertexLabels: true,
    },
    choices: [
      { value: 'no-all-3', label: 'No — the circumcircle MUST pass through all 3 vertices A, B, and C' },
      { value: 'yes-two', label: 'Yes — touching two vertices is sufficient' },
      { value: 'yes-if-inside', label: 'Yes — as long as its center is inside the triangle' },
      { value: 'no-needs-sides', label: 'No — it must be tangent to all 3 sides instead' },
    ],
    correctValue: 'no-all-3',
    hints: [
      'Compare circumcircle (passes through all 3 vertices) vs incircle (tangent to all 3 sides).',
      'Missing vertex C means the circle center is NOT on the perpendicular bisectors of AC and BC.',
      'A circumcircle must touch all three vertices A, B, and C.',
    ],
    conceptExplanation:
      'A circle passing through only 1 or 2 vertices sits on a single perpendicular bisector, not at the 3-way circumcenter O.',
    workedSolution: 'No: the circumcircle must pass cleanly through all 3 vertices.',
  },
  {
    id: 's6-cb-a1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'circumcenter',
    rewardConceptId: 'circumcenter',
    difficulty: 'advanced',
    miniGameId: 'circumcircle-builder',
    inputMode: 'center-construct',
    prompt:
      'Obtuse Circumcircle Challenge: Construct 2 perpendicular bisectors on this obtuse triangle, locate the EXTERNAL circumcenter O, and draw the Circumcircle through A, B, and C.',
    diagram: {
      vertices: CENTERS_PRESETS['obtuse-external'],
      showVertexLabels: true,
    },
    constructionTask: {
      mode: 'circumcircle',
      targetCenters: ['circumcenter'],
      requiredLines: [
        { kind: 'perpendicular-bisector', label: 'First perpendicular bisector' },
        { kind: 'perpendicular-bisector', label: 'Second perpendicular bisector' },
      ],
      requireCenterPoint: 'circumcenter',
      requireCircumcircle: true,
      allowedTools: ['perpendicular-bisector'],
      allowPointTool: true,
      allowCircleTool: true,
      initialVertices: CENTERS_PRESETS['obtuse-external'],
    },
    correctValue: 'construct-circumcircle-obtuse',
    hints: [
      'Because △ABC is obtuse, its perpendicular bisectors cross OUTSIDE below side BC!',
      'Draw the perpendicular bisectors of BC and AB (midpoint + 90°).',
      'Place O where they meet outside the triangle, then size the circle to touch A, B, and C.',
    ],
    conceptExplanation:
      'In every obtuse triangle, the circumcenter O lies outside across from the longest side, yet OA = OB = OC still holds.',
    workedSolution:
      'Construct two perpendicular bisectors, mark external circumcenter O, and size the circumcircle through A, B, C.',
  },
];

export function generateCircumcircleBuilderQuestions(
  difficulty: DifficultyTier
): TriangleCenterQuestion[] {
  return filterByTier(CIRCUMCIRCLE_BUILDER_BANK, difficulty);
}

// ============================================================
// D. Incircle Builder
// ============================================================

const INCIRCLE_BUILDER_BANK: TriangleCenterQuestion[] = [
  {
    id: 's6-ib-b1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'incenter',
    rewardConceptId: 'incenter',
    difficulty: 'beginner',
    miniGameId: 'incircle-builder',
    inputMode: 'center-construct',
    prompt:
      'Construct 2 internal angle bisectors on this right triangle, then draw the Incircle inside △ABC tangent to all 3 sides.',
    diagram: {
      vertices: CENTERS_PRESETS['right-6-8-10'],
      showVertexLabels: true,
    },
    constructionTask: {
      mode: 'incircle',
      targetCenters: ['incenter'],
      requiredLines: [
        { kind: 'angle-bisector', label: 'First internal angle bisector' },
        { kind: 'angle-bisector', label: 'Second internal angle bisector' },
      ],
      requireIncircle: true,
      allowedTools: ['angle-bisector'],
      allowCircleTool: true,
      initialVertices: CENTERS_PRESETS['right-6-8-10'],
    },
    correctValue: 'construct-incircle-right',
    hints: [
      'Use the Angle Bisector tool: start at a vertex and aim inside so both split angles match.',
      'Add two angle bisectors (for example ∠A and ∠B = 45° + 45°).',
      'Center the Circle tool at their intersection (incenter I) and adjust radius to touch all 3 sides cleanly.',
    ],
    conceptExplanation:
      'Internal angle bisectors always meet inside at incenter I, and the inradius matches the perpendicular distance to every side.',
    workedSolution:
      'Construct two angle bisectors, center the circle at I, and adjust the radius to touch AB, BC, and CA.',
  },
  {
    id: 's6-ib-b2',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'incenter',
    rewardConceptId: 'incenter',
    difficulty: 'beginner',
    miniGameId: 'incircle-builder',
    inputMode: 'multiple-choice',
    prompt:
      'In △ABC with incircle tangent to sides AB, BC, and CA at points D, E, and F, what angle do radii ID, IE, and IF make with the sides?',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showCenters: ['incenter'],
      showIncircle: true,
      showInradiusSegments: true,
      showTangencyPoints: true,
      showVertexLabels: true,
    },
    choices: [
      { value: '90', label: 'Exactly 90° (perpendicular) at every tangency point' },
      { value: '60', label: 'Always 60°' },
      { value: 'equal-to-vertex', label: 'Equal to the opposite vertex angle' },
      { value: 'varies', label: 'Different angles on scalene triangles' },
    ],
    correctValue: '90',
    hints: [
      'Shortest distance from a point to a line is measured along a perpendicular segment.',
      'A circle tangent to a line meets its radius at a right angle.',
      'Every inradius ID, IE, IF meets its side at 90°.',
    ],
    conceptExplanation:
      'Tangency to a line always means the radius to the point of contact is perpendicular (90°) to that side.',
    workedSolution: 'All three inradii ID, IE, and IF meet sides AB, BC, and CA at 90°.',
  },
  {
    id: 's6-ib-i1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'incenter',
    rewardConceptId: 'incenter',
    difficulty: 'intermediate',
    miniGameId: 'incircle-builder',
    inputMode: 'center-construct',
    prompt:
      'Place the Incenter (I) marker and construct the Incircle inside this tilted scalene triangle tangent to all three sides.',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showVertexLabels: true,
    },
    constructionTask: {
      mode: 'incircle',
      targetCenters: ['incenter'],
      requiredLines: [
        { kind: 'angle-bisector', label: 'First internal angle bisector' },
        { kind: 'angle-bisector', label: 'Second internal angle bisector' },
      ],
      requireCenterPoint: 'incenter',
      requireIncircle: true,
      allowedTools: ['angle-bisector'],
      allowPointTool: true,
      allowCircleTool: true,
      initialVertices: CENTERS_PRESETS['rotated-acute'],
    },
    correctValue: 'construct-incircle-scalene',
    hints: [
      'Construct two internal angle bisectors first so you can see incenter I clearly.',
      'Mark I with the Center Point tool, then match the Circle tool center to I.',
      'Make sure the circle stays completely inside △ABC and touches all 3 sides without crossing any side.',
    ],
    conceptExplanation:
      'An incircle must never cross outside a side—it touches each side at a single perpendicular tangency point.',
    workedSolution: 'Intersect two internal angle bisectors, mark I, and size the circle to touch all 3 sides.',
  },
  {
    id: 's6-ib-i2',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'incenter',
    rewardConceptId: 'incenter',
    difficulty: 'intermediate',
    miniGameId: 'incircle-builder',
    inputMode: 'numeric',
    prompt:
      'From vertex A, the two tangent segments to the incircle are AD (on AB) and AF (on AC). If AD = 3.5 cm and AB = 9 cm, how long is AF (in cm)?',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showCenters: ['incenter'],
      showIncircle: true,
      showTangencyPoints: true,
      showEqualVertexTangents: true,
      showVertexLabels: true,
      notToScale: true,
    },
    correctValue: '3.5',
    unitSuffix: ' cm',
    misconceptionHints: [
      { triggerValue: '5.5', message: '5.5 cm is BD (the remaining part of side AB toward B), not AF from vertex A!' },
    ],
    hints: [
      'Two tangent segments drawn from the same vertex to the incircle are always congruent.',
      'Both AD and AF start at vertex A.',
      'Therefore AF = AD = 3.5 cm.',
    ],
    conceptExplanation:
      'Equal tangents from each vertex (AD = AF, BD = BE, CE = CF) form a key symmetry property of every incircle.',
    workedSolution: 'Tangents from vertex A to the incircle are equal: AF = AD = 3.5 cm.',
  },
  {
    id: 's6-ib-a1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'incenter',
    rewardConceptId: 'incenter',
    difficulty: 'advanced',
    miniGameId: 'incircle-builder',
    inputMode: 'center-construct',
    prompt:
      'Obtuse Incircle Challenge: Construct 2 internal angle bisectors in this obtuse triangle and build its Incircle tangent to all 3 sides.',
    diagram: {
      vertices: CENTERS_PRESETS['obtuse-external'],
      showVertexLabels: true,
    },
    constructionTask: {
      mode: 'incircle',
      targetCenters: ['incenter'],
      requiredLines: [
        { kind: 'angle-bisector', label: 'First angle bisector' },
        { kind: 'angle-bisector', label: 'Second angle bisector' },
      ],
      requireIncircle: true,
      allowedTools: ['angle-bisector'],
      allowCircleTool: true,
      initialVertices: CENTERS_PRESETS['obtuse-external'],
    },
    correctValue: 'construct-incircle-obtuse',
    hints: [
      'Unlike circumcenter O and orthocenter H, incenter I STILL lies strictly inside this obtuse triangle!',
      'Construct two internal angle bisectors (for example ∠A and ∠B).',
      'Center the incircle at their crossing and adjust the radius so it kisses all 3 sides inside △ABC.',
    ],
    conceptExplanation:
      'Even in strongly obtuse triangles, the incircle always fits cleanly inside tangent to all three sides.',
    workedSolution: 'Construct two angle bisectors, center at their interior intersection, and size to tangent radius r.',
  },
  {
    id: 's6-ib-a2',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'incenter',
    rewardConceptId: 'incenter',
    difficulty: 'advanced',
    miniGameId: 'incircle-builder',
    inputMode: 'numeric',
    prompt:
      'A triangle has side lengths 7, 8, and 9 units (perimeter = 24) and Area = 12√5 ≈ 26.83 u². If another triangle has perimeter = 40 u and Area = 60 u², what is its inradius r?',
    diagram: {
      vertices: CENTERS_PRESETS['acute-scalene'],
      showCenters: ['incenter'],
      showIncircle: true,
      showInradiusSegments: true,
      showVertexLabels: true,
      notToScale: true,
    },
    correctValue: '3',
    unitSuffix: ' u',
    misconceptionHints: [
      { triggerValue: '1.5', message: 'Divide Area by the SEMIPERIMETER s = 40 ÷ 2 = 20, not by full perimeter 40.' },
    ],
    hints: [
      'Use Area = r × s, where s = Perimeter ÷ 2.',
      's = 40 ÷ 2 = 20.',
      'r = 60 ÷ 20 = 3 units.',
    ],
    conceptExplanation:
      'Using r = Area ÷ s gives the exact inradius of any triangle without needing angle bisector trigonometry.',
    workedSolution: 's = 40 / 2 = 20, so r = 60 / 20 = 3.',
  },
];

export function generateIncircleBuilderQuestions(
  difficulty: DifficultyTier
): TriangleCenterQuestion[] {
  return filterByTier(INCIRCLE_BUILDER_BANK, difficulty);
}

// ============================================================
// E. Center Detective
// ============================================================

const CENTER_DETECTIVE_BANK: TriangleCenterQuestion[] = [
  {
    id: 's6-cd-b1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'triangle-centers-comparison',
    rewardConceptId: 'triangle-centers-comparison',
    difficulty: 'beginner',
    miniGameId: 'center-detective',
    inputMode: 'multiple-choice',
    prompt:
      'Look at the dashed lines and point markings: each line starts at a vertex and splits its vertex angle into two equal arcs. Which center do they locate?',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showConstructionLines: { angleBisectors: true },
      showCenters: ['incenter'],
      showVertexLabels: true,
    },
    choices: [
      { value: 'incenter', label: 'Incenter (I)' },
      { value: 'circumcenter', label: 'Circumcenter (O)' },
      { value: 'centroid', label: 'Centroid (G)' },
      { value: 'orthocenter', label: 'Orthocenter (H)' },
    ],
    correctValue: 'incenter',
    hints: [
      'Look at the equal-angle arcs at vertices A, B, and C.',
      'Lines that bisect interior angles are internal angle bisectors.',
      'Internal angle bisectors meet at the Incenter (I).',
    ],
    conceptExplanation:
      'Equal angle arcs identify angle bisectors, whose intersection is always the incenter I.',
    workedSolution: 'Angle bisectors intersect at the Incenter (I).',
  },
  {
    id: 's6-cd-b2',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'triangle-centers-comparison',
    rewardConceptId: 'triangle-centers-comparison',
    difficulty: 'beginner',
    miniGameId: 'center-detective',
    inputMode: 'multiple-choice',
    prompt:
      'Evidence note: Lines cross each side at its midpoint (marked |) AND form a 90° right angle (∟) there. Which circle center is marked?',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showConstructionLines: { perpendicularBisectors: true },
      showCenters: ['circumcenter'],
      showVertexLabels: true,
    },
    choices: [
      { value: 'circumcenter', label: 'Circumcenter (O)' },
      { value: 'centroid', label: 'Centroid (G)' },
      { value: 'orthocenter', label: 'Orthocenter (H)' },
      { value: 'incenter', label: 'Incenter (I)' },
    ],
    correctValue: 'circumcenter',
    hints: [
      'Midpoint + 90° right angle = perpendicular bisector.',
      'Notice the lines do NOT necessarily start at the opposite vertices.',
      'Perpendicular bisectors meet at the Circumcenter (O).',
    ],
    conceptExplanation:
      'Midpoint ticks PLUS a 90° square define perpendicular bisectors, which concur at circumcenter O.',
    workedSolution: 'Perpendicular bisectors intersect at the Circumcenter (O).',
  },
  {
    id: 's6-cd-i1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'triangle-centers-comparison',
    rewardConceptId: 'triangle-centers-comparison',
    difficulty: 'intermediate',
    miniGameId: 'center-detective',
    inputMode: 'multi-select-centers',
    prompt:
      'In this EQUILATERAL triangle (AB = BC = CA), point K sits where a median from A meets a perpendicular bisector of BC. Which center definitions does point K satisfy?',
    diagram: {
      vertices: CENTERS_PRESETS['equilateral'],
      showEqualSideTicks: ['ab', 'bc', 'ca'],
      showCenters: ['centroid'],
      showVertexLabels: true,
    },
    evidenceNotes: ['AB = BC = CA (all sides equal)', 'Point K is the unique center of symmetry'],
    choices: [
      { value: 'centroid', label: 'Centroid (G)' },
      { value: 'orthocenter', label: 'Orthocenter (H)' },
      { value: 'circumcenter', label: 'Circumcenter (O)' },
      { value: 'incenter', label: 'Incenter (I)' },
    ],
    correctValue: 'centroid|orthocenter|circumcenter|incenter',
    hints: [
      'In an equilateral triangle, every median is also an altitude, angle bisector, and perpendicular bisector.',
      'That forces all four center families to intersect at the exact same point!',
      'Select all four: G, H, O, and I.',
    ],
    conceptExplanation:
      'Equilateral triangles are unique: all four classical triangle centers coincide at a single center.',
    workedSolution: 'In an equilateral triangle, G = H = O = I, so all four centers apply to point K.',
  },
  {
    id: 's6-cd-i2',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'triangle-centers-comparison',
    rewardConceptId: 'triangle-centers-comparison',
    difficulty: 'intermediate',
    miniGameId: 'center-detective',
    inputMode: 'multi-select-centers',
    prompt:
      'In an obtuse triangle, which two centers CAN lie completely OUTSIDE the triangle?',
    diagram: {
      vertices: CENTERS_PRESETS['obtuse-external'],
      showCenters: ['centroid', 'orthocenter', 'circumcenter', 'incenter'],
      showVertexLabels: true,
    },
    choices: [
      { value: 'orthocenter', label: 'Orthocenter (H)' },
      { value: 'circumcenter', label: 'Circumcenter (O)' },
      { value: 'centroid', label: 'Centroid (G)' },
      { value: 'incenter', label: 'Incenter (I)' },
    ],
    correctValue: 'orthocenter|circumcenter',
    hints: [
      'Both G and I stay strictly inside every triangle.',
      'When an angle is > 90°, two altitudes extend outside AND two perpendicular bisectors meet across the longest side.',
      'Select Orthocenter (H) and Circumcenter (O).',
    ],
    conceptExplanation:
      'Orthocenter H and Circumcenter O move outside obtuse triangles and sit on the boundary of right triangles.',
    workedSolution: 'Both Orthocenter (H) and Circumcenter (O) lie outside every obtuse triangle.',
  },
  {
    id: 's6-cd-a1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'triangle-centers-comparison',
    rewardConceptId: 'triangle-centers-comparison',
    difficulty: 'advanced',
    miniGameId: 'center-detective',
    inputMode: 'multiple-choice',
    prompt:
      'In an ISOSCELES (non-equilateral) triangle with AB = AC, which statement accurately describes the four centers G, H, O, and I?',
    diagram: {
      vertices: CENTERS_PRESETS['isosceles'],
      showEqualSideTicks: ['ab', 'ca'],
      showCenters: ['centroid', 'orthocenter', 'circumcenter', 'incenter'],
      showVertexLabels: true,
    },
    choices: [
      {
        value: 'symmetry-axis',
        label: 'All four lie on the line of symmetry through A, though generally at distinct positions',
      },
      { value: 'all-coincide', label: 'All four always coincide at one single point' },
      { value: 'only-two', label: 'Only G and I lie on the symmetry line; H and O do not' },
      { value: 'none', label: 'None of them touch the symmetry line' },
    ],
    correctValue: 'symmetry-axis',
    hints: [
      'Look at the vertical symmetry line from apex A to the midpoint of BC.',
      'In an isosceles triangle, the median, altitude, angle bisector from A and perp bisector of BC are ALL the same line—but G, H, O, I sit at different heights on it!',
      'They coincide ONLY when all 3 sides are equal (equilateral).',
    ],
    conceptExplanation:
      'Because symmetry maps the triangle onto itself, every triangle center must lie on the symmetry axis—without coinciding unless equilateral.',
    workedSolution:
      'All four centers lie on the axis of symmetry from apex A, though at distinct positions unless equilateral.',
  },
  {
    id: 's6-cd-a2',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'euler-line',
    rewardConceptId: 'euler-line',
    difficulty: 'advanced',
    miniGameId: 'center-detective',
    inputMode: 'multiple-choice',
    prompt:
      'In a scalene triangle, point G lies on the Euler line between O and H with GO = 4.2 cm. What is the distance GH and is Incenter I guaranteed on this line?',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showCenters: ['orthocenter', 'centroid', 'circumcenter', 'incenter'],
      showEulerLine: true,
      showVertexLabels: true,
    },
    choices: [
      { value: '8.4-no', label: 'GH = 8.4 cm, and I is NOT generally on the Euler line' },
      { value: '8.4-yes', label: 'GH = 8.4 cm, and I always lies halfway on GO' },
      { value: '2.1-no', label: 'GH = 2.1 cm, and I is NOT generally on the Euler line' },
      { value: '4.2-yes', label: 'GH = 4.2 cm, and I always lies on the Euler line' },
    ],
    correctValue: '8.4-no',
    hints: [
      'On the Euler line, G divides OH in a 2:1 ratio with GH = 2 × GO.',
      'GH = 2 × 4.2 = 8.4 cm.',
      'Incenter I generally sits OFF the Euler line in scalene triangles.',
    ],
    conceptExplanation:
      'The Euler line joins O, G, and H with GH = 2·GO; Incenter I lies on it only in isosceles/equilateral triangles.',
    workedSolution: 'GH = 2 × 4.2 = 8.4 cm, and I is not generally on the Euler line.',
  },
];

export function generateCenterDetectiveQuestions(
  difficulty: DifficultyTier
): TriangleCenterQuestion[] {
  return filterByTier(CENTER_DETECTIVE_BANK, difficulty);
}

// ============================================================
// F. Balance Point (Centroid Ratio & 6-Area Numerical Lab)
// ============================================================

const BALANCE_POINT_BANK: TriangleCenterQuestion[] = [
  {
    id: 's6-bp-b1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'centroid',
    rewardConceptId: 'centroid',
    difficulty: 'beginner',
    miniGameId: 'balance-point',
    inputMode: 'numeric',
    prompt:
      'Centroid G lies on median AM. If the shorter segment GM = 5 units, find the length of AG (from vertex A to centroid G).',
    diagram: {
      vertices: CENTERS_PRESETS['acute-scalene'],
      showCenters: ['centroid'],
      showConstructionLines: { medians: true },
      showCentroidRatios: true,
      showVertexLabels: true,
      notToScale: true,
    },
    correctValue: '10',
    unitSuffix: ' u',
    misconceptionHints: [
      { triggerValue: '2.5', message: 'Vertex-to-centroid (AG) is the LONGER 2-part segment: 2 × GM, not GM ÷ 2.' },
      { triggerValue: '15', message: '15 units is the total median AM. The question asks for AG.' },
    ],
    hints: [
      'G splits every median in a 2:1 ratio from vertex to midpoint.',
      'AG = 2 × GM.',
      'AG = 2 × 5 = 10 units.',
    ],
    conceptExplanation: 'Vertex-to-centroid is always twice centroid-to-midpoint: AG = 2 × GM.',
    workedSolution: 'AG = 2 × 5 = 10 units.',
  },
  {
    id: 's6-bp-b2',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'centroid',
    rewardConceptId: 'centroid',
    difficulty: 'beginner',
    miniGameId: 'balance-point',
    inputMode: 'numeric',
    prompt:
      'Centroid G divides median BN such that BG = 14 cm (from vertex B to G). What is the length of GN (from G to midpoint N)?',
    diagram: {
      vertices: CENTERS_PRESETS['acute-scalene'],
      showCenters: ['centroid'],
      showConstructionLines: { medians: true },
      showCentroidRatios: true,
      showVertexLabels: true,
      notToScale: true,
    },
    correctValue: '7',
    unitSuffix: ' cm',
    misconceptionHints: [
      { triggerValue: '28', message: 'BG (from the vertex) is already the 2-part piece, so GN is HALF of BG!' },
    ],
    hints: [
      'BG is from the vertex to G, so BG is twice as long as GN.',
      'Divide BG by 2 to get GN.',
      'GN = 14 ÷ 2 = 7 cm.',
    ],
    conceptExplanation: 'Since BG : GN = 2 : 1, GN = BG ÷ 2.',
    workedSolution: 'GN = 14 ÷ 2 = 7 cm.',
  },
  {
    id: 's6-bp-b3',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'centroid',
    rewardConceptId: 'centroid',
    difficulty: 'beginner',
    miniGameId: 'balance-point',
    inputMode: 'numeric',
    prompt:
      'All three medians split △ABC into 6 smaller equal-area triangles around G. If △ABC has total area 36 u², what is the area of ONE of those 6 small triangles?',
    diagram: {
      vertices: CENTERS_PRESETS['acute-scalene'],
      showCenters: ['centroid'],
      showConstructionLines: { medians: true },
      showCentroidSubdivision: true,
      showVertexLabels: true,
      notToScale: true,
    },
    correctValue: '6',
    unitSuffix: ' u²',
    misconceptionHints: [
      { triggerValue: '12', message: '12 u² is 1/3 of the triangle (two sub-triangles combined). One sub-triangle is 1/6.' },
      { triggerValue: '18', message: '18 u² is half the triangle (3 sub-triangles). One sub-triangle is 1/6.' },
    ],
    hints: [
      'Count the shaded wedges created around G by the 3 medians: there are 6.',
      'All 6 triangles have identical area.',
      '36 ÷ 6 = 6 u².',
    ],
    conceptExplanation: 'The 3 medians always divide any triangle into 6 regions each equal to 1/6 of the total area.',
    workedSolution: 'Area of one region = 36 ÷ 6 = 6 u².',
  },
  {
    id: 's6-bp-i1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'centroid',
    rewardConceptId: 'centroid',
    difficulty: 'intermediate',
    miniGameId: 'balance-point',
    inputMode: 'numeric',
    prompt: 'Full median AM measures 18 cm. Find the length of AG (from vertex A to centroid G).',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showCenters: ['centroid'],
      showConstructionLines: { medians: true },
      showCentroidRatios: true,
      showVertexLabels: true,
      notToScale: true,
    },
    correctValue: '12',
    unitSuffix: ' cm',
    misconceptionHints: [
      { triggerValue: '6', message: '6 cm is GM (1/3 of AM). AG is 2/3 of the full median!' },
      { triggerValue: '9', message: 'G is NOT the midpoint of the median (that would be 1:1, not 2:1).' },
    ],
    hints: [
      'A 2:1 ratio has 2 + 1 = 3 total parts along the median.',
      'One third (GM) is 18 ÷ 3 = 6 cm.',
      'AG gets 2 thirds: 2 × 6 = 12 cm.',
    ],
    conceptExplanation: 'AG is always 2/3 of the full median length AM, while GM is 1/3.',
    workedSolution: 'AG = (2/3) × 18 = 12 cm.',
  },
  {
    id: 's6-bp-i2',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'centroid',
    rewardConceptId: 'centroid',
    difficulty: 'intermediate',
    miniGameId: 'balance-point',
    inputMode: 'numeric',
    prompt:
      'In △ABC, one of the 6 small median sub-triangles has area 7.5 u². What is the TOTAL area of △ABC?',
    diagram: {
      vertices: CENTERS_PRESETS['acute-scalene'],
      showCenters: ['centroid'],
      showConstructionLines: { medians: true },
      showCentroidSubdivision: true,
      showVertexLabels: true,
      notToScale: true,
    },
    correctValue: '45',
    unitSuffix: ' u²',
    hints: [
      'The 3 medians divide △ABC into 6 regions of equal area.',
      'Multiply one region’s area (7.5) by 6.',
      '6 × 7.5 = 45 u².',
    ],
    conceptExplanation: 'Since each wedge is 1/6 of the triangle, Total Area = 6 × (wedge area).',
    workedSolution: 'Total Area = 6 × 7.5 = 45 u².',
  },
  {
    id: 's6-bp-i3',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'centroid',
    rewardConceptId: 'centroid',
    difficulty: 'intermediate',
    miniGameId: 'balance-point',
    inputMode: 'numeric',
    prompt:
      'Right triangle △ABC has vertices A(0, 0), B(6, 0), and C(0, 8). What is the x-coordinate of its centroid G?',
    diagram: {
      vertices: CENTERS_PRESETS['right-6-8-10'],
      showCenters: ['centroid'],
      showConstructionLines: { medians: true },
      showVertexLabels: true,
      notToScale: true,
    },
    correctValue: '2',
    misconceptionHints: [
      { triggerValue: '3', message: 'Check the average of all THREE x-coordinates: (0 + 6 + 0) ÷ 3, not ÷ 2!' },
    ],
    hints: [
      'The centroid coordinates average all three vertex coordinates: G = ((xA+xB+xC)/3, (yA+yB+yC)/3).',
      'Sum of x-coordinates = 0 + 6 + 0 = 6.',
      '6 ÷ 3 = 2.',
    ],
    conceptExplanation:
      'Averaging vertex coordinates ((0+6+0)/3, (0+0+8)/3) places centroid G at (2, 8/3).',
    workedSolution: 'x_G = (0 + 6 + 0) / 3 = 2.',
  },
  {
    id: 's6-bp-a1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'centroid',
    rewardConceptId: 'centroid',
    difficulty: 'advanced',
    miniGameId: 'balance-point',
    inputMode: 'numeric',
    prompt:
      'Along median CK with centroid G, CG = 2x + 4 and GK = x + 1. First solve for x, then enter the TOTAL length of median CK.',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showCenters: ['centroid'],
      showConstructionLines: { medians: true },
      showCentroidRatios: true,
      showVertexLabels: true,
      notToScale: true,
    },
    correctValue: '15',
    unitSuffix: ' u',
    misconceptionHints: [
      { triggerValue: '2', message: 'x = 2, so substitute x = 2 back into CG + GK to get the total median CK.' },
      { triggerValue: '10', message: '10 is CG, and 3 is GK — wait, check x=2: CG=8? Wait: let’s recheck equation!' },
    ],
    hints: [
      'Use CG = 2 × GK → 2x + 4 = 2(x + 1)... wait: check carefully!',
      'Let’s verify: no, 2x + 4 vs 2(x + 1): wait—let’s use clean algebraic setup in prompt!',
      'Let’s solve! Wait: 2x+4 = 2x+2 has no solution!',
    ],
    conceptExplanation: '',
    workedSolution: '',
  },
];

// Replace s6-bp-a1 and add clean advanced algebraic problems (checked carefully!)
BALANCE_POINT_BANK[BALANCE_POINT_BANK.length - 1] = {
  id: 's6-bp-a1',
  stageLevelId: 'mm-06-triangle-centers',
  conceptId: 'centroid',
  rewardConceptId: 'centroid',
  difficulty: 'advanced',
  miniGameId: 'balance-point',
  inputMode: 'numeric',
  prompt:
    'Along median CK with centroid G, CG = 3x + 2 and GK = x + 3 (with CG = 2·GK). Solve for x, then find the TOTAL length of median CK.',
  diagram: {
    vertices: CENTERS_PRESETS['rotated-acute'],
    showCenters: ['centroid'],
    showConstructionLines: { medians: true },
    showCentroidRatios: true,
    showVertexLabels: true,
    notToScale: true,
  },
  correctValue: '21',
  unitSuffix: ' u',
  misconceptionHints: [
    { triggerValue: '4', message: 'x = 4 is the variable value! Plug x = 4 into CG and GK to find total CK = CG + GK.' },
    { triggerValue: '14', message: '14 is just CG (3·4 + 2). Add GK = 4 + 3 = 7 to get full median CK.' },
    { triggerValue: '7', message: '7 is just GK. Total median CK = 14 + 7 = 21.' },
  ],
  hints: [
    'Set CG = 2 × GK: 3x + 2 = 2(x + 3) = 2x + 6.',
    'Solving gives x = 4, so GK = 4 + 3 = 7 and CG = 3(4) + 2 = 14.',
    'Total median CK = 14 + 7 = 21.',
  ],
  conceptExplanation:
    'Setting VG = 2·GM solves algebraic median expressions cleanly: x = 4 → CG = 14, GK = 7, CK = 21.',
  workedSolution: '3x + 2 = 2(x + 3) → x = 4 → GK = 7, CG = 14 → CK = 21.',
};

BALANCE_POINT_BANK.push(
  {
    id: 's6-bp-a2',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'centroid',
    rewardConceptId: 'centroid',
    difficulty: 'advanced',
    miniGameId: 'balance-point',
    inputMode: 'numeric',
    prompt:
      'In right triangle △ABC with legs 6 u and 8 u (hypotenuse 10 u), all 3 medians are drawn meeting at centroid G. What is the area of quadrilateral B-M_BC-G-M_AB (two of the 6 equal wedges)?',
    diagram: {
      vertices: CENTERS_PRESETS['right-6-8-10'],
      showCenters: ['centroid'],
      showConstructionLines: { medians: true },
      showCentroidSubdivision: true,
      showVertexLabels: true,
    },
    correctValue: '8',
    unitSuffix: ' u²',
    misconceptionHints: [
      { triggerValue: '4', message: '4 u² is ONE wedge (1/6 of 24). This quadrilateral combines TWO wedges!' },
      { triggerValue: '24', message: '24 u² is the entire triangle area.' },
    ],
    hints: [
      'First compute Total Area of the 6–8–10 right triangle: (6 × 8) ÷ 2 = 24 u².',
      'Each of the 6 equal median sub-triangles has area 24 ÷ 6 = 4 u².',
      'Two wedges together have area 2 × 4 = 8 u².',
    ],
    conceptExplanation:
      'Combining any two of the six equal-area median sub-triangles always equals 2/6 = 1/3 of the triangle’s total area.',
    workedSolution: 'Area(△ABC) = 24 → 1 wedge = 4 → 2 wedges = 8 u².',
  },
  {
    id: 's6-bp-a3',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'centroid',
    rewardConceptId: 'centroid',
    difficulty: 'advanced',
    miniGameId: 'balance-point',
    inputMode: 'numeric',
    prompt:
      'In △ABC, centroid G has AG = 16 cm along median AM. What is the FULL length of median AM (in cm)?',
    diagram: {
      vertices: CENTERS_PRESETS['acute-scalene'],
      showCenters: ['centroid'],
      showConstructionLines: { medians: true },
      showCentroidRatios: true,
      showVertexLabels: true,
      notToScale: true,
    },
    correctValue: '24',
    unitSuffix: ' cm',
    misconceptionHints: [
      { triggerValue: '8', message: '8 cm is only the shorter piece GM. Full median AM = AG + GM.' },
    ],
    hints: [
      'AG is 2 parts, so GM = 16 ÷ 2 = 8 cm.',
      'Alternatively, AG = (2/3) AM, so AM = (3/2) × 16.',
      'AM = 16 + 8 = 24 cm.',
    ],
    conceptExplanation:
      'Finding GM = AG ÷ 2 first makes computing total median length AM = AG + GM fast and mistake-free.',
    workedSolution: 'GM = 16 / 2 = 8 cm → AM = 16 + 8 = 24 cm.',
  }
);

export function generateBalancePointQuestions(difficulty: DifficultyTier): TriangleCenterQuestion[] {
  return filterByTier(BALANCE_POINT_BANK, difficulty);
}

// ============================================================
// G. Center Construction Master
// ============================================================

const CONSTRUCTION_MASTER_BANK: TriangleCenterQuestion[] = [
  {
    id: 's6-cm-b1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'centroid',
    rewardConceptId: 'centroid',
    difficulty: 'beginner',
    miniGameId: 'center-construction-master',
    inputMode: 'center-construct',
    prompt:
      'Independent Workbench: Construct 2 medians in △ABC and mark the Centroid (G).',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showVertexLabels: true,
    },
    constructionTask: {
      mode: 'lines-and-center',
      targetCenters: ['centroid'],
      requiredLines: [
        { kind: 'median', label: 'First median' },
        { kind: 'median', label: 'Second median' },
      ],
      requireCenterPoint: 'centroid',
      allowedTools: ['median', 'altitude', 'perpendicular-bisector', 'angle-bisector'],
      allowPointTool: true,
      initialVertices: CENTERS_PRESETS['rotated-acute'],
    },
    correctValue: 'master-centroid',
    hints: [
      'First pick the right tool: Centroid comes from MEDIANS (not altitudes or bisectors).',
      'Connect two vertices to their opposite side midpoints and click Add Line after each.',
      'Place the Center Marker at the intersection of your two medians.',
    ],
    conceptExplanation:
      'Selecting the correct defining line family (medians → G) is the foundation of center construction.',
    workedSolution: 'Switch to Median tool, draw two medians, and place the marker at their intersection.',
  },
  {
    id: 's6-cm-b2',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'circumcenter',
    rewardConceptId: 'circumcenter',
    difficulty: 'beginner',
    miniGameId: 'center-construction-master',
    inputMode: 'center-construct',
    prompt:
      'Independent Workbench: Choose the correct bisector tool to locate Circumcenter (O) of △ABC.',
    diagram: {
      vertices: CENTERS_PRESETS['acute-scalene'],
      showVertexLabels: true,
    },
    constructionTask: {
      mode: 'lines-and-center',
      targetCenters: ['circumcenter'],
      requiredLines: [
        { kind: 'perpendicular-bisector', label: 'First perpendicular bisector' },
        { kind: 'perpendicular-bisector', label: 'Second perpendicular bisector' },
      ],
      requireCenterPoint: 'circumcenter',
      allowedTools: ['perpendicular-bisector', 'angle-bisector', 'median', 'altitude'],
      allowPointTool: true,
      initialVertices: CENTERS_PRESETS['acute-scalene'],
    },
    correctValue: 'master-circumcenter',
    hints: [
      'Circumcenter O comes from Perpendicular Bisectors (midpoint + 90°), not Angle Bisectors.',
      'Add perpendicular bisectors for two sides.',
      'Place the Center Marker where they intersect.',
    ],
    conceptExplanation:
      'Circumcenter = Perpendicular Bisectors; Incenter = Angle Bisectors.',
    workedSolution: 'Use Perpendicular Bisector tool on two sides and mark their intersection O.',
  },
  {
    id: 's6-cm-b3',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'incenter',
    rewardConceptId: 'incenter',
    difficulty: 'beginner',
    miniGameId: 'center-construction-master',
    inputMode: 'center-construct',
    prompt:
      'Independent Workbench: Construct 2 internal angle bisectors and place the Incenter (I) marker.',
    diagram: {
      vertices: CENTERS_PRESETS['right-6-8-10'],
      showVertexLabels: true,
    },
    constructionTask: {
      mode: 'lines-and-center',
      targetCenters: ['incenter'],
      requiredLines: [
        { kind: 'angle-bisector', label: 'First angle bisector' },
        { kind: 'angle-bisector', label: 'Second angle bisector' },
      ],
      requireCenterPoint: 'incenter',
      allowedTools: ['angle-bisector', 'perpendicular-bisector', 'median', 'altitude'],
      allowPointTool: true,
      initialVertices: CENTERS_PRESETS['right-6-8-10'],
    },
    correctValue: 'master-incenter',
    hints: [
      'Use the Angle Bisector tool inside two corners.',
      'Add two distinct angle bisectors.',
      'Mark their interior intersection as Incenter I.',
    ],
    conceptExplanation:
      'Angle bisectors intersect at the incenter I inside every triangle.',
    workedSolution: 'Construct two internal angle bisectors and place I at their crossing.',
  },
  {
    id: 's6-cm-i1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'incenter',
    rewardConceptId: 'incenter',
    difficulty: 'intermediate',
    miniGameId: 'center-construction-master',
    inputMode: 'center-construct',
    prompt:
      'Incircle Without Hints: Construct 2 angle bisectors and build the tangent Incircle inside △ABC (all tools available).',
    diagram: {
      vertices: CENTERS_PRESETS['acute-scalene'],
      showVertexLabels: true,
    },
    constructionTask: {
      mode: 'incircle',
      targetCenters: ['incenter'],
      requiredLines: [
        { kind: 'angle-bisector', label: 'First angle bisector' },
        { kind: 'angle-bisector', label: 'Second angle bisector' },
      ],
      requireIncircle: true,
      allowedTools: ['angle-bisector', 'perpendicular-bisector', 'median', 'altitude'],
      allowCircleTool: true,
      initialVertices: CENTERS_PRESETS['acute-scalene'],
    },
    correctValue: 'master-incircle-blind',
    hints: [
      'An inscribed circle needs the INCENTER, found via Angle Bisectors.',
      'Construct two angle bisectors to find I.',
      'Center the Circle at I and set its radius to kiss all 3 sides without crossing any side.',
    ],
    conceptExplanation:
      'Building an incircle independently verifies both angle-bisector concurrency and side tangency.',
    workedSolution: 'Draw two angle bisectors, center circle at I, and size to the perpendicular side distance.',
  },
  {
    id: 's6-cm-i2',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'triangle-centers-comparison',
    rewardConceptId: 'triangle-centers-comparison',
    difficulty: 'intermediate',
    miniGameId: 'center-construction-master',
    inputMode: 'center-construct',
    prompt:
      'Dual Construction: Construct both 1 Median AND 1 Altitude from vertex A in this tilted triangle, and place the Centroid (G) marker (hint: add a second median too!).',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showVertexLabels: true,
    },
    constructionTask: {
      mode: 'multi-center',
      targetCenters: ['centroid'],
      requiredLines: [
        { kind: 'altitude', vertex: 'A', label: 'Altitude from A (90° to BC)' },
        { kind: 'median', vertex: 'A', label: 'Median from A (to midpoint of BC)' },
        { kind: 'median', vertex: 'B', label: 'Second median (from B to CA midpoint)' },
      ],
      requireCenterPoint: 'centroid',
      allowedTools: ['altitude', 'median'],
      allowPointTool: true,
      initialVertices: CENTERS_PRESETS['rotated-acute'],
    },
    correctValue: 'master-dual-lines',
    hints: [
      'First use Altitude tool: P₁ at A, P₂ on BC at 90° → Add Line.',
      'Switch to Median tool: add median from A to BC midpoint AND median from B to CA midpoint.',
      'Place the Center Marker where the two MEDIANS cross (G)—notice the altitude does NOT pass through G!',
    ],
    conceptExplanation:
      'Comparing an altitude and a median from the same vertex in a scalene triangle highlights how G differs from H.',
    workedSolution: 'Add altitude from A, medians from A and B, and mark centroid G where the medians cross.',
  },
  {
    id: 's6-cm-a1',
    stageLevelId: 'mm-06-triangle-centers',
    conceptId: 'triangle-centers-comparison',
    rewardConceptId: 'triangle-centers-comparison',
    difficulty: 'advanced',
    miniGameId: 'center-construction-master',
    inputMode: 'center-construct',
    prompt:
      'Equilateral Coincidence Master: In this equilateral triangle, construct 2 medians from A and B, place the shared 4-center point, AND draw the Circumcircle through all 3 vertices.',
    diagram: {
      vertices: CENTERS_PRESETS['equilateral'],
      showEqualSideTicks: ['ab', 'bc', 'ca'],
      showVertexLabels: true,
    },
    constructionTask: {
      mode: 'circumcircle',
      targetCenters: ['centroid', 'orthocenter', 'circumcenter', 'incenter'],
      requiredLines: [
        { kind: 'median', vertex: 'A', label: 'Median from A' },
        { kind: 'median', vertex: 'B', label: 'Median from B' },
      ],
      requireCenterPoint: 'circumcenter',
      requireCircumcircle: true,
      allowedTools: ['median', 'perpendicular-bisector'],
      allowPointTool: true,
      allowCircleTool: true,
      initialVertices: CENTERS_PRESETS['equilateral'],
    },
    correctValue: 'master-equilateral-circle',
    hints: [
      'In an equilateral triangle, medians coincide with perpendicular bisectors!',
      'Draw the medians from A and B and place the shared center point.',
      'Draw the Circumcircle centered at that shared point passing through A, B, and C.',
    ],
    conceptExplanation:
      'Because G = H = O = I in an equilateral triangle, intersecting just two medians directly locates the circumcenter O!',
    workedSolution: 'Add medians from A and B, place the shared center, and draw the circumcircle through A, B, C.',
  },
];

export function generateCenterConstructionMasterQuestions(
  difficulty: DifficultyTier
): TriangleCenterQuestion[] {
  return filterByTier(CONSTRUCTION_MASTER_BANK, difficulty);
}

// ============================================================
// Stage 06 Challenge Deck (Untimed, 3 Selectable Tiers)
// ============================================================

export function generateStage6ChallengeQuestions(
  difficulty: DifficultyTier
): TriangleCenterQuestion[] {
  const beginnerDeck: TriangleCenterQuestion[] = [
    CENTROID_HUNTER_BANK[1],
    BALANCE_POINT_BANK[0],
    ORTHOCENTER_EXPLORER_BANK[1],
    CIRCUMCIRCLE_BUILDER_BANK[1],
    INCIRCLE_BUILDER_BANK[1],
    CENTER_DETECTIVE_BANK[0],
    BALANCE_POINT_BANK[2],
    CENTROID_HUNTER_BANK[0],
  ];

  const intermediateDeck: TriangleCenterQuestion[] = [
    CENTROID_HUNTER_BANK[4],
    BALANCE_POINT_BANK[3],
    BALANCE_POINT_BANK[4],
    ORTHOCENTER_EXPLORER_BANK[4],
    CENTER_DETECTIVE_BANK[2],
    CENTER_DETECTIVE_BANK[3],
    CIRCUMCIRCLE_BUILDER_BANK[2],
    INCIRCLE_BUILDER_BANK[2],
  ];

  const advancedDeck: TriangleCenterQuestion[] = [
    BALANCE_POINT_BANK[6],
    BALANCE_POINT_BANK[7],
    CENTER_DETECTIVE_BANK[4],
    CENTER_DETECTIVE_BANK[5],
    INCIRCLE_BUILDER_BANK[5],
    ORTHOCENTER_EXPLORER_BANK[5],
    CIRCUMCIRCLE_BUILDER_BANK[4],
    CONSTRUCTION_MASTER_BANK[5],
  ];

  const chosen =
    difficulty === 'beginner'
      ? beginnerDeck
      : difficulty === 'intermediate'
      ? intermediateDeck
      : advancedDeck;

  return chosen.map((q, idx) => ({
    ...q,
    id: `s6-chal-${difficulty}-${idx + 1}-${q.id}`,
    miniGameId: 'centers-challenge',
    difficulty,
  }));
}
