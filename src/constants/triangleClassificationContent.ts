import { rotateTriangleAroundCentroid, scaleTriangleAroundCentroid, translateTriangle } from '../algorithms/triangleMath';
import {
  TriangleDiscoverLesson,
  TriangleExploreMission,
  TriangleVertices,
} from '../types';

/**
 * Exact coordinate builders inside the 360 x 260 SVG viewport so all
 * displayed side lengths, angles, and markings match geometry cleanly.
 */
export function buildEquilateralVertices(
  cx = 180,
  cy = 140,
  sidePx = 150,
  rotationDeg = 0
): TriangleVertices {
  const r = sidePx / Math.sqrt(3);
  const base: TriangleVertices = {
    a: { x: cx, y: cy - r },
    b: { x: cx - sidePx / 2, y: cy + r / 2 },
    c: { x: cx + sidePx / 2, y: cy + r / 2 },
  };
  return rotationDeg === 0 ? base : rotateTriangleAroundCentroid(base, rotationDeg);
}

export function buildIsoscelesVertices(
  cx = 180,
  cy = 142,
  basePx = 120,
  heightPx = 138,
  rotationDeg = 0
): TriangleVertices {
  const base: TriangleVertices = {
    a: { x: cx, y: cy - heightPx * 0.55 },
    b: { x: cx - basePx / 2, y: cy + heightPx * 0.45 },
    c: { x: cx + basePx / 2, y: cy + heightPx * 0.45 },
  };
  return rotationDeg === 0 ? base : rotateTriangleAroundCentroid(base, rotationDeg);
}

export function buildRightTriangleVertices(
  cx = 175,
  cy = 138,
  legAB = 125,
  legBC = 125,
  rotationDeg = 0
): TriangleVertices {
  // Right angle at B
  const raw: TriangleVertices = {
    a: { x: 0, y: -legAB },
    b: { x: 0, y: 0 },
    c: { x: legBC, y: 0 },
  };
  const centroidX = (raw.a.x + raw.b.x + raw.c.x) / 3;
  const centroidY = (raw.a.y + raw.b.y + raw.c.y) / 3;
  const centered = translateTriangle(raw, cx - centroidX, cy - centroidY);
  return rotationDeg === 0 ? centered : rotateTriangleAroundCentroid(centered, rotationDeg);
}

export function buildCustomRotatedTriangle(
  base: TriangleVertices,
  rotationDeg = 0,
  scale = 1
): TriangleVertices {
  const scaled = scale === 1 ? base : scaleTriangleAroundCentroid(base, scale);
  return rotationDeg === 0 ? scaled : rotateTriangleAroundCentroid(scaled, rotationDeg);
}

export const EXPLORE_DEFAULT_TRIANGLE: TriangleVertices = buildIsoscelesVertices(180, 140, 130, 135, 0);

export const TRIANGLE_DISCOVER_LESSONS: TriangleDiscoverLesson[] = [
  {
    id: 'tri-disc-01-parts',
    order: 1,
    conceptId: 'triangle-terminology',
    title: 'Triangle Vertices, Sides & Markings',
    definition:
      'A triangle is a closed 3-sided polygon with three vertices (A, B, C), three line-segment sides (AB, BC, CA), and three interior angles (∠A, ∠B, ∠C). Tick marks (| or ||) show equal-length sides, and a small square (∟) marks a 90° right angle.',
    keywords: [
      { term: 'Vertices (A, B, C)', meaning: 'The three corner points where sides meet.' },
      { term: 'Tick Marks (|)', meaning: 'Sides carrying the exact same tick mark count have equal length.' },
      { term: 'Right-Angle Box (∟)', meaning: 'A square corner symbol showing an exact 90° interior angle.' },
    ],
    workedExample:
      'In triangle ABC, sides AB and AC both carry one tick mark (|), so AB = AC. Side BC has no matching mark, so it is a different length.',
    readAloudText:
      'A triangle has three vertices A, B, C, three sides AB, BC, CA, and three interior angles. Matching tick marks show equal sides, and a corner square shows a 90 degree right angle.',
    primaryVertices: buildIsoscelesVertices(180, 138, 120, 130, 0),
    primaryDisplay: {
      showVertices: true,
      showSideLengths: true,
      showAngles: true,
      showSideTicks: true,
      showRightAngleBox: true,
      caption: 'Vertices A, B, C · Matching ticks on AB and AC show equal sides',
    },
    checkQuestion: {
      id: 'tri-disc-q1',
      conceptId: 'triangle-terminology',
      rewardConceptId: 'triangle-terminology',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'In triangle ABC below, what do the matching single tick marks on sides AB and BC tell you?',
      vertices: buildIsoscelesVertices(180, 138, 110, 135, -90),
      diagramOptions: {
        showVertices: true,
        showSideLengths: false,
        showAngles: false,
        showSideTicks: true,
        showRightAngleBox: false,
      },
      choices: [
        { value: 'equal-sides', label: 'Two sides have the exact same length' },
        { value: 'right-angle', label: 'The triangle has a 90° corner' },
        { value: 'all-different', label: 'All three sides have different lengths' },
        { value: 'parallel', label: 'The sides are parallel lines' },
      ],
      correctValue: 'equal-sides',
      hints: [
        'Look closely at the short hash marks crossing the sides.',
        'Matching tick marks never measure angle size — they compare side lengths.',
        'Sides with the same tick-mark pattern are equal in length.',
      ],
      conceptExplanation:
        'Matching tick marks indicate congruent (equal-length) sides regardless of how the triangle is rotated.',
      workedSolution: 'Same tick marks on two sides → those two sides are equal in length.',
    },
  },
  {
    id: 'tri-disc-02-equilateral',
    order: 2,
    conceptId: 'equilateral-triangles',
    title: 'Equilateral Triangles (Three Equal Sides)',
    definition:
      'An equilateral triangle has all three sides equal in length (AB = BC = CA). Because of this symmetry, all three interior angles are always 60°. Because it has at least two equal sides, an equilateral triangle is also a special case of an isosceles triangle!',
    keywords: [
      { term: 'Equilateral', meaning: 'All 3 sides have equal length and all 3 angles measure 60°.' },
      { term: 'Special Case of Isosceles', meaning: 'Since 3 equal sides include at least 2 equal sides, every equilateral triangle also satisfies the inclusive isosceles definition.' },
    ],
    workedExample:
      'A rotated triangle with sides 6.0 u, 6.0 u, and 6.0 u has three matching tick marks and three 60° angles — it is Equilateral (and Acute).',
    readAloudText:
      'An equilateral triangle has three equal sides and three 60 degree angles. Because it has at least two equal sides, an equilateral triangle is also a special case of an isosceles triangle.',
    primaryVertices: buildEquilateralVertices(180, 140, 150, 22),
    primaryDisplay: {
      showVertices: true,
      showSideLengths: true,
      showAngles: true,
      showSideTicks: true,
      caption: 'Rotated 22°: still Equilateral (6.0 u on all 3 sides, 60° at every vertex)',
    },
    checkQuestion: {
      id: 'tri-disc-q2',
      conceptId: 'equilateral-triangles',
      rewardConceptId: 'equilateral-triangles',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Which statement is always true about every equilateral triangle?',
      vertices: buildEquilateralVertices(180, 140, 140, -18),
      diagramOptions: {
        showVertices: true,
        showSideLengths: false,
        showAngles: true,
        showSideTicks: true,
      },
      choices: [
        { value: 'all-60', label: 'All three sides are equal and every angle is 60°' },
        { value: 'one-90', label: 'It can have one 90° angle if made large enough' },
        { value: 'only-upright', label: 'It must sit flat on a horizontal base' },
        { value: 'all-diff', label: 'Its angles can be 50°, 60°, and 70°' },
      ],
      correctValue: 'all-60',
      hints: [
        'Compare the three side tick marks and the three interior angles.',
        'Equal sides force equal opposite angles: 180° split three equal ways is 60°.',
        'Orientation and size never change the 60°-60°-60° angles.',
      ],
      conceptExplanation:
        'Three equal sides always force three equal 60° interior angles, no matter the size or rotation.',
      workedSolution: 'Equilateral → 3 equal sides → 3 equal angles of 60° each.',
    },
  },
  {
    id: 'tri-disc-03-isosceles',
    order: 3,
    conceptId: 'isosceles-triangles',
    title: 'Isosceles Triangles (At Least Two Equal Sides)',
    definition:
      'An isosceles triangle has at least two sides of equal length. When distinguishing categories cleanly in sorting challenges, we label Equilateral (3 equal sides) separately from Isosceles (exactly 2 equal sides). Notice an isosceles triangle can point sideways or upside down!',
    keywords: [
      { term: 'Inclusive Isosceles', meaning: 'At least two equal sides (which includes equilateral triangles).' },
      { term: 'Exclusive Sorting Label', meaning: 'Isosceles (exactly 2 equal sides) separates 2-equal-side triangles from 3-equal-side equilateral triangles.' },
    ],
    workedExample:
      'Rotated 115°, triangle ABC still has AB = 5.6 u and AC = 5.6 u while BC = 4.0 u. Sideways orientation does not stop it from being Isosceles.',
    readAloudText:
      'An isosceles triangle has at least two equal sides. When sorting exclusively, we distinguish Equilateral with three equal sides from Isosceles with exactly two equal sides.',
    primaryVertices: buildIsoscelesVertices(180, 138, 100, 140, 115),
    primaryDisplay: {
      showVertices: true,
      showSideLengths: true,
      showAngles: true,
      showSideTicks: true,
      caption: 'Rotated 115°: AB and AC stay equal even when tilted sideways',
    },
    checkQuestion: {
      id: 'tri-disc-q3',
      conceptId: 'isosceles-triangles',
      rewardConceptId: 'isosceles-triangles',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Look at this tilted triangle. Which side classification best matches its measurements?',
      vertices: buildIsoscelesVertices(180, 138, 145, 92, -65),
      diagramOptions: {
        showVertices: true,
        showSideLengths: true,
        showAngles: false,
        showSideTicks: true,
      },
      choices: [
        { value: 'equilateral', label: 'Equilateral (3 equal sides)' },
        { value: 'isosceles-exact', label: 'Isosceles (exactly 2 equal sides)' },
        { value: 'scalene', label: 'Scalene (all 3 sides different)' },
        { value: 'cannot-tell', label: 'Cannot tell because it is rotated' },
      ],
      correctValue: 'isosceles-exact',
      hints: [
        'Ignore the tilt and compare the three side lengths directly.',
        'Check whether two sides match while the third side is different.',
        'AB and AC have matching lengths and tick marks, while BC is longer.',
      ],
      conceptExplanation:
        'Rotation never changes side lengths. Two equal sides and one different side make it Isosceles (exactly 2 equal sides).',
      workedSolution: 'Compare AB, BC, CA: two lengths match and one differs → Isosceles (exactly 2 equal sides).',
    },
  },
  {
    id: 'tri-disc-04-scalene',
    order: 4,
    conceptId: 'scalene-triangles',
    title: 'Scalene Triangles (All Sides Different)',
    definition:
      'A scalene triangle has no equal sides: all three side lengths (AB, BC, CA) are different from each other, and all three interior angles have different measures.',
    keywords: [
      { term: 'Scalene', meaning: 'Zero equal sides — all 3 side lengths and all 3 angles are distinct.' },
      { term: 'No Matching Ticks', meaning: 'Scalene triangles either show 1, 2, and 3 distinct ticks or none at all.' },
    ],
    workedExample:
      'A triangle with sides 4.5 u, 6.2 u, and 7.8 u has three unequal sides, so it is Scalene.',
    readAloudText:
      'A scalene triangle has three completely different side lengths and three different interior angles.',
    primaryVertices: {
      a: { x: 112, y: 58 },
      b: { x: 76, y: 202 },
      c: { x: 288, y: 184 },
    },
    primaryDisplay: {
      showVertices: true,
      showSideLengths: true,
      showAngles: true,
      showSideTicks: true,
      caption: 'All three side lengths and all three angles differ → Scalene',
    },
    checkQuestion: {
      id: 'tri-disc-q4',
      conceptId: 'scalene-triangles',
      rewardConceptId: 'scalene-triangles',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Which side-length triple forms a scalene triangle?',
      vertices: {
        a: { x: 238, y: 66 },
        b: { x: 84, y: 170 },
        c: { x: 274, y: 204 },
      },
      diagramOptions: {
        showVertices: true,
        showSideLengths: true,
        showAngles: false,
        showSideTicks: true,
      },
      choices: [
        { value: '5-7-9', label: '5 cm, 7 cm, and 9 cm' },
        { value: '6-6-8', label: '6 cm, 6 cm, and 8 cm' },
        { value: '7-7-7', label: '7 cm, 7 cm, and 7 cm' },
        { value: '4-9-4', label: '4 cm, 9 cm, and 4 cm' },
      ],
      correctValue: '5-7-9',
      hints: [
        'Scalene means NO two sides have the same length.',
        'Check each triple for repeated numbers.',
        '5, 7, and 9 are all distinct lengths.',
      ],
      conceptExplanation: '5 cm, 7 cm, and 9 cm are three unequal side lengths, making the triangle scalene.',
      workedSolution: '5 ≠ 7 ≠ 9 → all three sides differ → Scalene.',
    },
  },
  {
    id: 'tri-disc-05-acute',
    order: 5,
    conceptId: 'acute-triangles',
    title: 'Acute Triangles (All Angles Less Than 90°)',
    definition:
      'An acute triangle has ALL three interior angles strictly less than 90°. Even a single 90° or 95° corner disqualifies a triangle from being acute — every corner must be acute.',
    keywords: [
      { term: 'Acute Triangle', meaning: '∠A < 90°, ∠B < 90°, AND ∠C < 90°.' },
      { term: 'Check the Largest Angle', meaning: 'If the single largest angle is under 90°, all three are guaranteed under 90°.' },
    ],
    workedExample:
      'A triangle with angles 52°, 61°, and 67° has a maximum angle of 67° (< 90°), so it is an Acute triangle.',
    readAloudText:
      'An acute triangle has all three interior angles strictly less than 90 degrees. Checking the largest angle tells you immediately.',
    primaryVertices: {
      a: { x: 168, y: 50 },
      b: { x: 88, y: 206 },
      c: { x: 266, y: 194 },
    },
    primaryDisplay: {
      showVertices: true,
      showSideLengths: false,
      showAngles: true,
      caption: 'Every interior angle is strictly below 90° → Acute triangle',
    },
    checkQuestion: {
      id: 'tri-disc-q5',
      conceptId: 'acute-triangles',
      rewardConceptId: 'acute-triangles',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'A triangle has interior angles 88°, 47°, and 45°. What angle type is it?',
      vertices: {
        a: { x: 184, y: 74 },
        b: { x: 100, y: 205 },
        c: { x: 274, y: 205 },
      },
      diagramOptions: {
        showVertices: true,
        showSideLengths: false,
        showAngles: true,
      },
      choices: [
        { value: 'acute', label: 'Acute (all three angles are less than 90°)' },
        { value: 'right', label: 'Right (88° is close to 90°)' },
        { value: 'obtuse', label: 'Obtuse' },
        { value: 'equilateral', label: 'Equilateral' },
      ],
      correctValue: 'acute',
      hints: [
        'Compare the largest angle (88°) strictly against 90°.',
        'Being close to 90° does not make an angle a right angle — it must equal 90°.',
        'Since 88° < 90°, 47° < 90°, and 45° < 90°, all three angles are acute.',
      ],
      conceptExplanation:
        'Even 88° or 89° is strictly less than 90°, so 88°-47°-45° is an Acute triangle.',
      workedSolution: 'Max angle = 88° < 90° → Acute triangle.',
    },
  },
  {
    id: 'tri-disc-06-right',
    order: 6,
    conceptId: 'right-triangles',
    title: 'Right Triangles (One Exact 90° Angle)',
    definition:
      'A right triangle has exactly one 90° interior angle, marked with a small square (∟). The right angle can sit at the top, side, or any rotated position — do not rely on a horizontal base!',
    keywords: [
      { term: 'Right Triangle', meaning: 'Contains one 90° angle (marked ∟); the other two angles are acute.' },
      { term: 'Orientation Independence', meaning: 'A tilted 90° corner is still a right triangle.' },
    ],
    workedExample:
      'Even tilted 135°, vertex B displays the ∟ right-angle square and measures 90°, confirming a Right triangle.',
    readAloudText:
      'A right triangle has exactly one 90 degree interior angle marked with a right-angle square. Even when tilted upside down or sideways, a 90 degree corner makes it a right triangle.',
    primaryVertices: buildRightTriangleVertices(180, 140, 120, 145, 132),
    primaryDisplay: {
      showVertices: true,
      showSideLengths: true,
      showAngles: true,
      showRightAngleBox: true,
      caption: 'Tilted 132°: vertex B is still an exact 90° right angle',
    },
    checkQuestion: {
      id: 'tri-disc-q6',
      conceptId: 'right-triangles',
      rewardConceptId: 'right-triangles',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Look at this tilted triangle with a square corner marker at B. How is it classified by angles?',
      vertices: buildRightTriangleVertices(180, 140, 110, 150, -48),
      diagramOptions: {
        showVertices: true,
        showSideLengths: false,
        showAngles: false,
        showRightAngleBox: true,
      },
      choices: [
        { value: 'right', label: 'Right triangle (one 90° angle)' },
        { value: 'acute', label: 'Acute triangle' },
        { value: 'obtuse', label: 'Obtuse triangle' },
        { value: 'cannot-tell', label: 'Cannot tell without horizontal sides' },
      ],
      correctValue: 'right',
      hints: [
        'Look at the corner symbol at vertex B.',
        'The small square (∟) always indicates 90° regardless of tilt.',
        'One 90° interior angle means it is a Right triangle.',
      ],
      conceptExplanation:
        'The right-angle square at B confirms ∠B = 90°, so the triangle is a Right triangle at any angle of rotation.',
      workedSolution: 'Right-angle square at B → ∠B = 90° → Right triangle.',
    },
  },
  {
    id: 'tri-disc-07-obtuse',
    order: 7,
    conceptId: 'obtuse-triangles',
    title: 'Obtuse Triangles (One Angle Greater Than 90°)',
    definition:
      'An obtuse triangle has exactly one obtuse interior angle — strictly greater than 90° and less than 180°. The other two angles are always acute.',
    keywords: [
      { term: 'Obtuse Triangle', meaning: 'One interior angle > 90° (between 91° and 179°).' },
      { term: 'Only One Obtuse Angle', meaning: 'A triangle can never have two obtuse angles.' },
    ],
    workedExample:
      'With angles 118°, 34°, and 28°, the wide angle at A is 118° (> 90°), making this an Obtuse triangle.',
    readAloudText:
      'An obtuse triangle has one interior angle strictly greater than 90 degrees and less than 180 degrees.',
    primaryVertices: {
      a: { x: 162, y: 120 },
      b: { x: 64, y: 200 },
      c: { x: 294, y: 194 },
    },
    primaryDisplay: {
      showVertices: true,
      showSideLengths: false,
      showAngles: true,
      highlightAngle: 'A',
      caption: 'Vertex A opens wider than 90° → Obtuse triangle',
    },
    checkQuestion: {
      id: 'tri-disc-q7',
      conceptId: 'obtuse-triangles',
      rewardConceptId: 'obtuse-triangles',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Which angle set belongs to an obtuse triangle?',
      vertices: {
        a: { x: 192, y: 124 },
        b: { x: 74, y: 196 },
        c: { x: 296, y: 186 },
      },
      diagramOptions: {
        showVertices: true,
        showSideLengths: false,
        showAngles: true,
      },
      choices: [
        { value: '112-38-30', label: '112°, 38°, 30°' },
        { value: '90-45-45', label: '90°, 45°, 45°' },
        { value: '60-60-60', label: '60°, 60°, 60°' },
        { value: '85-55-40', label: '85°, 55°, 40°' },
      ],
      correctValue: '112-38-30',
      hints: [
        'Find the option containing one angle strictly greater than 90°.',
        '90° is right, and 85° is acute.',
        '112° > 90°, so 112°-38°-30° is obtuse.',
      ],
      conceptExplanation: 'Because 112° is greater than 90°, the triangle is Obtuse.',
      workedSolution: '112° > 90° → Obtuse triangle.',
    },
  },
  {
    id: 'tri-disc-08-double',
    order: 8,
    conceptId: 'triangle-double-classification',
    title: 'Double Classification & Impossible Combinations',
    definition:
      'Every triangle has BOTH a side type and an angle type! For example, a triangle can be Right Isosceles (90° + 2 equal legs) or Obtuse Scalene (> 90° + 3 different sides). However, Right Equilateral and Obtuse Equilateral are IMPOSSIBLE because 3 equal sides lock all 3 angles at 60° (Acute).',
    keywords: [
      { term: 'Double Classification', meaning: 'Naming both angle class and side class together (e.g., Right Isosceles).' },
      { term: 'Impossible Combinations', meaning: 'Right Equilateral & Obtuse Equilateral cannot exist because equal sides force 60°-60°-60° angles.' },
    ],
    workedExample:
      'Two equal legs meeting at 90° form a Right Isosceles triangle. Trying to force 3 equal sides with a 90° angle breaks triangle geometry!',
    readAloudText:
      'Every triangle can be classified by both angles and sides, such as Right Isosceles or Obtuse Scalene. However, a Right Equilateral or Obtuse Equilateral triangle is impossible because three equal sides always lock all three angles at 60 degrees.',
    primaryVertices: buildRightTriangleVertices(180, 140, 125, 125, -20),
    primaryDisplay: {
      showVertices: true,
      showSideLengths: true,
      showAngles: true,
      showSideTicks: true,
      showRightAngleBox: true,
      caption: 'Right Isosceles: two equal sides meeting at an exact 90° corner',
    },
    comparisonVertices: buildEquilateralVertices(180, 140, 140, 0),
    comparisonDisplay: {
      showVertices: true,
      showSideLengths: true,
      showAngles: true,
      showSideTicks: true,
      caption: 'Equilateral locks at 60°-60°-60°: can NEVER be Right (90°) or Obtuse (>90°)',
    },
    checkQuestion: {
      id: 'tri-disc-q8',
      conceptId: 'triangle-double-classification',
      rewardConceptId: 'triangle-double-classification',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Which combination of side and angle types is mathematically IMPOSSIBLE to build?',
      vertices: buildRightTriangleVertices(180, 140, 120, 120, 0),
      diagramOptions: {
        showVertices: true,
        showSideLengths: false,
        showAngles: true,
        showSideTicks: true,
        showRightAngleBox: true,
      },
      choices: [
        { value: 'right-equilateral', label: 'Right Equilateral' },
        { value: 'right-isosceles', label: 'Right Isosceles' },
        { value: 'obtuse-isosceles', label: 'Obtuse Isosceles' },
        { value: 'obtuse-scalene', label: 'Obtuse Scalene' },
      ],
      correctValue: 'right-equilateral',
      hints: [
        'Recall what three equal sides force the three angles to measure.',
        'Equilateral triangles always have three 60° angles.',
        'Can a triangle have three 60° angles AND a 90° angle at the same time? No!',
      ],
      conceptExplanation:
        'An equilateral triangle always has 60°-60°-60° angles, making Right Equilateral and Obtuse Equilateral impossible.',
      workedSolution: 'Equilateral → all angles 60° → cannot contain 90° → Right Equilateral is impossible.',
    },
  },
  {
    id: 'tri-disc-09-invariance',
    order: 9,
    conceptId: 'triangle-invariance',
    title: 'Rotation & Scaling Do Not Change Classification',
    definition:
      'Turning (rotating), sliding (translating), flipping (reflecting), or zooming (uniform scaling) a triangle changes where it sits or how big it looks — NOT its side ratios or interior angles. Always classify from geometric facts, never from orientation!',
    keywords: [
      { term: 'Rotation Invariance', meaning: 'Turning a triangle preserves every side length and every angle.' },
      { term: 'Uniform Scaling', meaning: 'Multiplying all 3 sides by the same factor keeps equal sides equal and keeps every angle unchanged.' },
    ],
    workedExample:
      'Scaling a 3-4-5 Right Scalene triangle by 1.2x yields 3.6-4.8-6.0: the lengths grow equally, and the 90° angle stays 90°!',
    readAloudText:
      'Rotating, flipping, or uniformly scaling a triangle never changes its classification. Side equality ratios and interior angles stay invariant.',
    primaryVertices: buildRightTriangleVertices(180, 138, 100, 135, 0),
    primaryDisplay: {
      showVertices: true,
      showSideLengths: true,
      showAngles: true,
      showRightAngleBox: true,
      caption: 'Original: Right Scalene (90° at B)',
    },
    comparisonVertices: buildCustomRotatedTriangle(
      buildRightTriangleVertices(180, 138, 100, 135, 0),
      142,
      0.85
    ),
    comparisonDisplay: {
      showVertices: true,
      showSideLengths: true,
      showAngles: true,
      showRightAngleBox: true,
      caption: 'Rotated 142° & scaled 0.85x: still Right Scalene (same angles!)',
    },
    checkQuestion: {
      id: 'tri-disc-q9',
      conceptId: 'triangle-invariance',
      rewardConceptId: 'triangle-invariance',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'An Acute Isosceles triangle is rotated 135° clockwise and enlarged uniformly by 1.5x. What is the new triangle?',
      vertices: buildCustomRotatedTriangle(buildIsoscelesVertices(180, 140, 110, 130, 0), 135, 1.05),
      diagramOptions: {
        showVertices: true,
        showSideLengths: true,
        showAngles: true,
        showSideTicks: true,
      },
      choices: [
        { value: 'still-acute-isosceles', label: 'Still Acute Isosceles' },
        { value: 'becomes-scalene', label: 'Becomes Scalene because it grew larger' },
        { value: 'becomes-obtuse', label: 'Becomes Obtuse because it rotated' },
        { value: 'depends-on-base', label: 'Depends on which side is on the bottom' },
      ],
      correctValue: 'still-acute-isosceles',
      hints: [
        'Ask: does rotating a shape change the angle inside any corner?',
        'If two sides are equal and both are multiplied by 1.5, are they still equal?',
        'Both angles and side ratios stay identical under rotation and uniform scaling.',
      ],
      conceptExplanation:
        'Rotation and uniform scaling preserve interior angles and equal-side ratios, so the triangle stays Acute Isosceles.',
      workedSolution: 'Rotation + uniform scaling preserve angle measures & side ratios → still Acute Isosceles.',
    },
  },
];

export const TRIANGLE_EXPLORE_MISSIONS: TriangleExploreMission[] = [
  {
    id: 'exp-tri-equilateral',
    modeRequired: 'free',
    title: 'Mission 1 · Forge an Equilateral Triangle',
    instruction: 'Adjust A, B, and C in Free mode until all 3 sides match within tolerance (all angles near 60°).',
    targetDescription: 'Target: Equilateral (3 equal sides)',
  },
  {
    id: 'exp-tri-right-iso',
    modeRequired: 'free',
    title: 'Mission 2 · Craft a Right Isosceles Triangle',
    instruction: 'Make one corner 90° (±1.5°) while keeping two legs equal in length.',
    targetDescription: 'Target: Right Isosceles (90°-45°-45°)',
  },
  {
    id: 'exp-tri-obtuse-scalene',
    modeRequired: 'free',
    title: 'Mission 3 · Open an Obtuse Scalene Triangle',
    instruction: 'Spread one vertex past 90° while keeping all three side lengths different.',
    targetDescription: 'Target: Obtuse Scalene (max angle > 90°, 3 unequal sides)',
  },
  {
    id: 'exp-tri-constrained-iso',
    modeRequired: 'preserve-isosceles',
    title: 'Mission 4 · Test Equal-Sides Constraint',
    instruction: 'Switch to "Keep AB = AC" mode and drag vertex A up and down to observe how ∠B and ∠C stay matched.',
    targetDescription: 'Mode: Keep AB = AC + move vertex A',
  },
  {
    id: 'exp-tri-rotate-invariant',
    modeRequired: 'rotate',
    title: 'Mission 5 · Verify Rotation Invariance',
    instruction: 'Switch to "Rotate Triangle" and rotate past 90° while watching side lengths & classification stay locked.',
    targetDescription: 'Mode: Rotate Triangle (>= 90° turn)',
  },
  {
    id: 'exp-tri-scale-invariant',
    modeRequired: 'scale',
    title: 'Mission 6 · Verify Scaling Invariance',
    instruction: 'Switch to "Uniform Scale" and resize the triangle to confirm interior angles never change.',
    targetDescription: 'Mode: Uniform Scale (resize != 1.0x)',
  },
];
