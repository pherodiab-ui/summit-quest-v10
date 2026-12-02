import { DifficultyTier, QuadrilateralQuestion } from '../types';
import {
  computeKiteArea,
  computeParallelogramArea,
  computeRectangleAreaPerimeter,
  computeRhombusFromDiagonals,
  computeTrapezoidArea,
  rotateQuadrilateral,
  solveFourthQuadAngle,
} from './quadrilateralMath';
import { QUAD_PRESETS } from '../constants/quadrilateralContent';

/**
 * Deterministic Stage 10 (Quadrilaterals) generators for all 8 Practice mini-games
 * and the Stage 10 Challenge.
 * Uses the inclusive trapezoid convention (>= 1 parallel pair) consistently.
 */

export function generateQuadrilateralSorterQuestions(tier: DifficultyTier): QuadrilateralQuestion[] {
  if (tier === 'beginner') {
    return [
      {
        id: 'quad-sort-b-1',
        stageLevelId: 'mm-10-quadrilaterals',
        conceptId: 'squares',
        rewardConceptId: 'squares',
        difficulty: 'beginner',
        miniGameId: 'quadrilateral-sorter',
        inputMode: 'multiple-choice',
        prompt: 'Look at this shape tilted 45°: all 4 sides are equal AND all 4 corners are 90°. What is its MOST specific classification?',
        diagram: {
          mode: 'quad-polygon',
          vertices: rotateQuadrilateral(QUAD_PRESETS.square, 45),
          sideMarks: { ab: 1, bc: 1, cd: 1, da: 1 },
          rightAngles: { a: true, b: true, c: true, d: true },
        },
        choices: [
          { value: 'square', label: 'Square' },
          { value: 'rhombus-only', label: 'Rhombus ONLY (cannot be a square when tilted)' },
          { value: 'kite-only', label: 'Kite ONLY' },
        ],
        correctValue: 'square',
        misconceptionHints: [
          { triggerValue: 'rhombus-only', message: 'Orientation never changes properties! Four equal sides + four 90° angles is always a square.' },
        ],
        hints: [
          'Check BOTH side equality marks and corner 90° marks.',
          'Rotating a square onto a corner point does NOT remove its 90° angles.',
          'Four equal sides + four right angles = Square.',
        ],
        conceptExplanation: 'Rotating a square by 45° preserves 4 equal sides and 4 right angles—it is still a square.',
        workedSolution: '4 equal sides + 4 right angles ⇒ Square.',
      },
      {
        id: 'quad-sort-b-2',
        stageLevelId: 'mm-10-quadrilaterals',
        conceptId: 'trapezoids',
        rewardConceptId: 'trapezoids',
        difficulty: 'beginner',
        miniGameId: 'quadrilateral-sorter',
        inputMode: 'multiple-choice',
        prompt: 'A convex quadrilateral has EXACTLY one pair of parallel sides and non-equal legs. What is its classification?',
        diagram: {
          mode: 'quad-polygon',
          vertices: QUAD_PRESETS.trapezoid,
          parallelMarks: { ab: 1, cd: 1 },
        },
        choices: [
          { value: 'trapezoid', label: 'Trapezoid' },
          { value: 'parallelogram', label: 'Parallelogram' },
          { value: 'kite', label: 'Kite' },
        ],
        correctValue: 'trapezoid',
        hints: [
          'Count how many pairs of opposite sides are parallel.',
          'A parallelogram needs TWO parallel pairs; this shape has ONE.',
          'At least one pair of parallel sides defines a trapezoid.',
        ],
        conceptExplanation: 'One pair of parallel opposite sides without a second parallel pair is a trapezoid (and not a parallelogram).',
        workedSolution: '1 parallel pair ⇒ Trapezoid.',
      },
    ];
  }

  return [
    {
      id: `quad-sort-${tier}-1`,
      stageLevelId: 'mm-10-quadrilaterals',
      conceptId: 'rhombuses',
      rewardConceptId: 'rhombuses',
      difficulty: tier,
      miniGameId: 'quadrilateral-sorter',
      inputMode: 'multiple-choice',
      prompt:
        tier === 'intermediate'
          ? 'A tilted parallelogram has 4 equal sides (all 7 cm) and corner angles 65° and 115°. How is it MOST accurately classified?'
          : 'A quadrilateral has two pairs of equal adjacent sides (5 cm, 5 cm, 9 cm, 9 cm), NO parallel sides, and perpendicular diagonals. Which classification fits?',
      diagram: {
        mode: 'quad-polygon',
        vertices: tier === 'intermediate' ? QUAD_PRESETS.rhombus : QUAD_PRESETS.kite,
        sideMarks: tier === 'intermediate' ? { ab: 1, bc: 1, cd: 1, da: 1 } : { ab: 1, da: 1, bc: 2, cd: 2 },
        rightAngles: tier === 'intermediate' ? {} : { center: true },
        showDiagonals: tier !== 'intermediate',
      },
      choices:
        tier === 'intermediate'
          ? [
              { value: 'rhombus', label: 'Rhombus (4 equal sides, not 90°)' },
              { value: 'square', label: 'Square' },
              { value: 'rectangle', label: 'Rectangle' },
            ]
          : [
              { value: 'kite', label: 'Kite' },
              { value: 'rhombus', label: 'Rhombus' },
              { value: 'trapezoid', label: 'Trapezoid' },
            ],
      correctValue: tier === 'intermediate' ? 'rhombus' : 'kite',
      hints: [
        'Inspect whether opposite sides OR adjacent sides match.',
        tier === 'intermediate'
          ? 'All 4 sides are equal, but angles are 65°/115° (not 90°).'
          : '5, 5 and 9, 9 are adjacent pairs with zero parallel sides.',
        tier === 'intermediate' ? 'It is a Rhombus (and parallelogram), not a square.' : 'It is a Kite.',
      ],
      conceptExplanation:
        tier === 'intermediate'
          ? 'Four equal sides make a rhombus; without 90° corners it is NOT a square or rectangle.'
          : 'Two pairs of equal adjacent sides with no parallel sides define a kite.',
      workedSolution:
        tier === 'intermediate'
          ? '4 equal sides + non-90° angles ⇒ Rhombus.'
          : 'AB = AD and CB = CD with no parallel sides ⇒ Kite.',
    },
    {
      id: `quad-sort-${tier}-2`,
      stageLevelId: 'mm-10-quadrilaterals',
      conceptId: 'quadrilateral-basics',
      rewardConceptId: 'quadrilateral-basics',
      difficulty: tier,
      miniGameId: 'quadrilateral-sorter',
      inputMode: 'multiple-choice',
      prompt: 'Why is a 4-vertex "bowtie" whose opposite edges cross in the center NOT classified as a standard quadrilateral here?',
      diagram: {
        mode: 'invalid-quad',
        vertices: QUAD_PRESETS.bowtie,
      },
      choices: [
        { value: 'self-intersecting', label: 'It is self-intersecting—non-adjacent edges cross' },
        { value: 'too-many-angles', label: 'Because it has 6 vertices instead of 4' },
        { value: 'always-square', label: 'Actually it IS a valid rhombus' },
      ],
      correctValue: 'self-intersecting',
      hints: [
        'Look at the center where two non-adjacent edges cross.',
        'Simple polygons cannot cross their own edges.',
        'Self-intersecting polygons fail simple quadrilateral definitions.',
      ],
      conceptExplanation: 'A simple quadrilateral requires four edges that meet only at vertices without crossing.',
      workedSolution: 'Crossed opposite edges ⇒ Self-intersecting (invalid simple quadrilateral).',
    },
  ];
}

export function generateShapeArchitectQuestions(tier: DifficultyTier): QuadrilateralQuestion[] {
  const specs =
    tier === 'beginner'
      ? [
          {
            id: 'quad-arch-b-1',
            family: 'rectangle' as const,
            mustNotBeSquare: true,
            prompt: 'Move the 4 vertices on the grid to build a RECTANGLE that is NOT a square (4 right corners, unequal length & width).',
            initial: { a: { x: 80, y: 60 }, b: { x: 200, y: 80 }, c: { x: 220, y: 170 }, d: { x: 80, y: 160 } },
            conceptId: 'rectangles' as const,
          },
          {
            id: 'quad-arch-b-2',
            family: 'square' as const,
            mustNotBeSquare: false,
            prompt: 'Construct a valid SQUARE on the grid (4 equal sides AND four 90° right angles).',
            initial: { a: { x: 90, y: 60 }, b: { x: 230, y: 60 }, c: { x: 230, y: 160 }, d: { x: 90, y: 160 } },
            conceptId: 'squares' as const,
          },
        ]
      : tier === 'intermediate'
      ? [
          {
            id: 'quad-arch-i-1',
            family: 'rhombus' as const,
            mustNotBeSquare: true,
            prompt: 'Construct a RHOMBUS that is NOT a square (4 equal sides, tilted non-90° corners).',
            initial: { a: { x: 160, y: 50 }, b: { x: 240, y: 120 }, c: { x: 160, y: 180 }, d: { x: 80, y: 120 } },
            conceptId: 'rhombuses' as const,
          },
          {
            id: 'quad-arch-i-2',
            family: 'trapezoid' as const,
            mustNotBeSquare: false,
            prompt: 'Construct a valid TRAPEZOID (at least one pair of parallel horizontal or tilted bases).',
            initial: { a: { x: 90, y: 60 }, b: { x: 210, y: 80 }, c: { x: 260, y: 170 }, d: { x: 60, y: 170 } },
            conceptId: 'trapezoids' as const,
          },
        ]
      : [
          {
            id: 'quad-arch-a-1',
            family: 'kite' as const,
            mustNotBeSquare: true,
            prompt: 'Construct a KITE (not a square) with adjacent equal pairs AB = AD and CB = CD.',
            initial: { a: { x: 160, y: 40 }, b: { x: 230, y: 100 }, c: { x: 150, y: 180 }, d: { x: 100, y: 110 } },
            conceptId: 'kites' as const,
          },
        ];

  return specs.map((s) => {
    const solutionVerts =
      s.family === 'rectangle'
        ? QUAD_PRESETS.rectangle
        : s.family === 'square'
        ? QUAD_PRESETS.square
        : s.family === 'rhombus'
        ? QUAD_PRESETS.rhombus
        : s.family === 'trapezoid'
        ? QUAD_PRESETS.trapezoid
        : QUAD_PRESETS.kite;

    return {
      id: s.id,
      stageLevelId: 'mm-10-quadrilaterals',
      conceptId: s.conceptId,
      rewardConceptId: s.conceptId,
      difficulty: tier,
      miniGameId: 'shape-architect',
      inputMode: 'quad-construct',
      prompt: s.prompt,
      diagram: {
        mode: 'quad-polygon',
        vertices: s.initial,
      },
      constructConfig: {
        targetFamily: s.family,
        initialVertices: s.initial,
        mustNotBeSquare: s.mustNotBeSquare,
      },
      correctValue: JSON.stringify(solutionVerts),
      hints: [
        'Use the Snap-to-Grid vertices or type exact (x, y) coordinates for A, B, C, and D.',
        s.family === 'rectangle'
          ? 'Make opposite sides equal and horizontal/vertical for 90° corners, with width ≠ height.'
          : s.family === 'rhombus'
          ? 'Place A and C vertically centered and B, D horizontally symmetric with different vertical vs. horizontal half-diagonals!'
          : 'Check the live Geometry Analyzer readout below the canvas to confirm side lengths, angles, and parallel pairs.',
        'Make sure edges never cross each other like a bowtie before pressing Check Answer.',
      ],
      conceptExplanation: `Shape Architect verifies non-crossing edges, exact side lengths, interior angles, and parallel pairs for a valid ${s.family}.`,
      workedSolution: `Constructed vertices satisfying all ${s.family} criteria.`,
    };
  });
}

export function generateDiagonalDetectiveQuestions(tier: DifficultyTier): QuadrilateralQuestion[] {
  if (tier === 'beginner') {
    return [
      {
        id: 'quad-diag-b-1',
        stageLevelId: 'mm-10-quadrilaterals',
        conceptId: 'rhombuses',
        rewardConceptId: 'rhombuses',
        difficulty: 'beginner',
        miniGameId: 'diagonal-detective',
        inputMode: 'multiple-choice',
        prompt: 'A parallelogram has diagonals that intersect at 90° (perpendicular) and bisect each other, though the diagonals have DIFFERENT lengths (6 cm and 8 cm). Which shape must it be?',
        diagram: {
          mode: 'diagonal-overlay',
          vertices: QUAD_PRESETS.rhombus,
          rightAngles: { center: true },
          showDiagonals: true,
          diagonalLabels: { ac: '8 cm', bd: '6 cm' },
        },
        choices: [
          { value: 'rhombus', label: 'Rhombus (not a square)' },
          { value: 'rectangle', label: 'Rectangle' },
          { value: 'square', label: 'Square' },
        ],
        correctValue: 'rhombus',
        misconceptionHints: [
          { triggerValue: 'square', message: 'A square requires EQUAL diagonals! Diagonals 6 cm and 8 cm are unequal.' },
        ],
        hints: [
          'Perpendicular bisecting diagonals belong to rhombuses and squares.',
          'Check whether the diagonals are equal in length (6 vs 8).',
          'Unequal perpendicular bisecting diagonals = non-square Rhombus.',
        ],
        conceptExplanation: 'A parallelogram with perpendicular diagonals is a rhombus; unequal diagonals prove corners are not 90°.',
        workedSolution: 'Perpendicular + bisecting + unequal diagonals ⇒ Rhombus (not square).',
      },
      {
        id: 'quad-diag-b-2',
        stageLevelId: 'mm-10-quadrilaterals',
        conceptId: 'rectangles',
        rewardConceptId: 'rectangles',
        difficulty: 'beginner',
        miniGameId: 'diagonal-detective',
        inputMode: 'multiple-choice',
        prompt: 'Which diagonal signature GUARANTEES that a general quadrilateral is a rectangle?',
        diagram: {
          mode: 'diagonal-overlay',
          vertices: QUAD_PRESETS.rectangle,
          showDiagonals: true,
        },
        choices: [
          { value: 'equal-and-bisect', label: 'Diagonals are EQUAL in length AND bisect each other' },
          { value: 'equal-only', label: 'Diagonals are equal in length (no bisection check)' },
          { value: 'perp-only', label: 'Diagonals cross at 90° only' },
        ],
        correctValue: 'equal-and-bisect',
        misconceptionHints: [
          { triggerValue: 'equal-only', message: 'Trap! An isosceles trapezoid has equal diagonals without being a rectangle.' },
        ],
        hints: [
          'Bisecting diagonals guarantees a parallelogram.',
          'Equal diagonals inside a parallelogram guarantee 90° corners.',
          'Therefore BOTH equal length AND mutual bisection are required.',
        ],
        conceptExplanation: 'Mutual bisection establishes a parallelogram, and equal diagonals force all four corners to be 90°.',
        workedSolution: 'Equal length + mutual bisection ⇔ Rectangle.',
      },
    ];
  }

  const rh = computeRhombusFromDiagonals(tier === 'intermediate' ? 6 : 10, tier === 'intermediate' ? 8 : 24);
  return [
    {
      id: `quad-diag-${tier}-1`,
      stageLevelId: 'mm-10-quadrilaterals',
      conceptId: 'rhombuses',
      rewardConceptId: 'rhombuses',
      difficulty: tier,
      miniGameId: 'diagonal-detective',
      inputMode: 'numeric',
      prompt:
        tier === 'intermediate'
          ? 'In rhombus ABCD, diagonals AC = 6 cm and BD = 8 cm. Find the length of side AB.'
          : 'In rhombus PQRS, diagonals PR = 10 cm and QS = 24 cm. Find the length of side PQ.',
      diagram: {
        mode: 'diagonal-overlay',
        vertices: QUAD_PRESETS.rhombus,
        rightAngles: { center: true },
        showDiagonals: true,
        diagonalLabels: {
          ac: tier === 'intermediate' ? '6 cm' : '10 cm',
          bd: tier === 'intermediate' ? '8 cm' : '24 cm',
        },
      },
      correctValue: String(rh.sideLength),
      unitSuffix: 'cm',
      hints: [
        'Rhombus diagonals bisect each other at 90°.',
        tier === 'intermediate'
          ? 'Half-diagonals are 3 cm and 4 cm.'
          : 'Half-diagonals are 5 cm and 12 cm.',
        `Use Pythagoras: side = √(${tier === 'intermediate' ? '3² + 4²' : '5² + 12²'}) = ${rh.sideLength} cm.`,
      ],
      conceptExplanation: `Half-diagonals meet at 90°, forming a right triangle whose hypotenuse is side = ${rh.sideLength} cm.`,
      workedSolution: `side = √((d₁/2)² + (d₂/2)²) = ${rh.sideLength} cm.`,
    },
    {
      id: `quad-diag-${tier}-2`,
      stageLevelId: 'mm-10-quadrilaterals',
      conceptId: 'kites',
      rewardConceptId: 'kites',
      difficulty: tier,
      miniGameId: 'diagonal-detective',
      inputMode: 'multiple-choice',
      prompt: 'In a non-rhombus kite, how do its diagonals interact?',
      diagram: {
        mode: 'diagonal-overlay',
        vertices: QUAD_PRESETS.kite,
        rightAngles: { center: true },
        showDiagonals: true,
      },
      choices: [
        { value: 'perp-one-bisects', label: 'They cross at 90°, and ONLY the main symmetry diagonal bisects the other' },
        { value: 'both-bisect', label: 'Both diagonals bisect each other equally' },
        { value: 'parallel-diagonals', label: 'The diagonals are parallel' },
      ],
      correctValue: 'perp-one-bisects',
      hints: [
        'If BOTH diagonals bisected each other, the shape would be a parallelogram/rhombus.',
        'Look at the vertical symmetry diagonal vs the horizontal cross diagonal.',
        'The symmetry diagonal cuts the cross diagonal in half at 90°.',
      ],
      conceptExplanation: 'A kite has perpendicular diagonals where only one diagonal (the line of symmetry) bisects the cross diagonal.',
      workedSolution: 'Diagonals are perpendicular and one bisects the other.',
    },
  ];
}

export function generateQuadAngleHunterQuestions(tier: DifficultyTier): QuadrilateralQuestion[] {
  const angles =
    tier === 'beginner'
      ? { a: 70, b: 110, c: 80 }
      : tier === 'intermediate'
      ? { a: 84, b: 96, c: 105 }
      : { a: 62, b: 128, c: 95 };
  const solved = solveFourthQuadAngle(angles.a, angles.b, angles.c);

  const paraAngle = tier === 'beginner' ? 72 : tier === 'intermediate' ? 58 : 134;
  const adjacent = 180 - paraAngle;

  return [
    {
      id: `quad-ang-${tier}-1`,
      stageLevelId: 'mm-10-quadrilaterals',
      conceptId: 'quadrilateral-basics',
      rewardConceptId: 'quadrilateral-basics',
      difficulty: tier,
      miniGameId: 'quad-angle-hunter',
      inputMode: 'numeric',
      prompt: `Three interior angles of a quadrilateral measure ${angles.a}°, ${angles.b}°, and ${angles.c}°. Find the fourth interior angle.`,
      diagram: {
        mode: 'quad-polygon',
        vertices: { a: { x: 80, y: 60 }, b: { x: 230, y: 48 }, c: { x: 260, y: 165 }, d: { x: 70, y: 175 } },
        angleLabels: { a: `${angles.a}°`, b: `${angles.b}°`, c: `${angles.c}°`, d: '?°' },
      },
      correctValue: String(solved.fourthAngle),
      unitSuffix: '°',
      hints: [
        'Interior angles of any quadrilateral sum to 360°.',
        `Sum of known angles: ${angles.a + angles.b + angles.c}°.`,
        `360° − ${angles.a + angles.b + angles.c}° = ${solved.fourthAngle}°.`,
      ],
      conceptExplanation: `Sum of all 4 angles is 360°, so ∠D = 360° − ${angles.a + angles.b + angles.c}° = ${solved.fourthAngle}°.`,
      workedSolution: `∠D = 360° − (${angles.a}° + ${angles.b}° + ${angles.c}°) = ${solved.fourthAngle}°.`,
    },
    {
      id: `quad-ang-${tier}-2`,
      stageLevelId: 'mm-10-quadrilaterals',
      conceptId: 'parallelograms',
      rewardConceptId: 'parallelograms',
      difficulty: tier,
      miniGameId: 'quad-angle-hunter',
      inputMode: 'numeric',
      prompt: `In parallelogram ABCD, ∠A = ${paraAngle}°. Find the measure of consecutive (adjacent) angle ∠B.`,
      diagram: {
        mode: 'quad-polygon',
        vertices: QUAD_PRESETS.parallelogram,
        parallelMarks: { ab: 1, cd: 1, bc: 2, da: 2 },
        angleLabels: { a: `${paraAngle}°`, b: '?°' },
      },
      correctValue: String(adjacent),
      unitSuffix: '°',
      hints: [
        'Adjacent angles of a parallelogram are supplementary (180°).',
        `Subtract ${paraAngle}° from 180°.`,
        `180° − ${paraAngle}° = ${adjacent}°.`,
      ],
      conceptExplanation: `Co-interior angles between parallel sides sum to 180°, giving ∠B = 180° − ${paraAngle}° = ${adjacent}°.`,
      workedSolution: `∠B = 180° − ${paraAngle}° = ${adjacent}°.`,
    },
  ];
}

export function generateAreaExpeditionQuestions(tier: DifficultyTier): QuadrilateralQuestion[] {
  if (tier === 'beginner') {
    const para = computeParallelogramArea(10, 4);
    const trap = computeTrapezoidArea(6, 10, 5);
    return [
      {
        id: 'quad-area-b-1',
        stageLevelId: 'mm-10-quadrilaterals',
        conceptId: 'quadrilateral-area-perimeter',
        rewardConceptId: 'quadrilateral-area-perimeter',
        difficulty: 'beginner',
        miniGameId: 'area-expedition',
        inputMode: 'numeric',
        prompt: 'A parallelogram has base 10 cm, slanted edge 6 cm, and perpendicular height 4 cm. Calculate its AREA.',
        diagram: {
          mode: 'area-height',
          vertices: QUAD_PRESETS.parallelogram,
          sideLabels: { cd: 'b = 10 cm', bc: 'slant = 6 cm' },
          heightLine: { from: { x: 100, y: 65 }, to: { x: 100, y: 165 }, label: 'h = 4 cm' },
        },
        correctValue: String(para.area),
        unitSuffix: 'cm²',
        misconceptionHints: [
          { triggerValue: '60', message: 'Avoid multiplying by the slanted side (6 cm)! Area uses perpendicular height (4 cm).' },
        ],
        hints: [
          'Area of a parallelogram is base × perpendicular height.',
          'Ignore the slanted side 6 cm; use h = 4 cm.',
          '10 × 4 = 40 cm².',
        ],
        conceptExplanation: 'Base (10 cm) × perpendicular height (4 cm) = 40 cm².',
        workedSolution: 'Area = 10 × 4 = 40 cm².',
      },
      {
        id: 'quad-area-b-2',
        stageLevelId: 'mm-10-quadrilaterals',
        conceptId: 'trapezoids',
        rewardConceptId: 'trapezoids',
        difficulty: 'beginner',
        miniGameId: 'area-expedition',
        inputMode: 'numeric',
        prompt: 'A trapezoid has parallel bases 6 cm and 10 cm and perpendicular height 5 cm. Find its AREA.',
        diagram: {
          mode: 'area-height',
          vertices: QUAD_PRESETS.trapezoid,
          parallelMarks: { ab: 1, cd: 1 },
          sideLabels: { ab: '6 cm', cd: '10 cm' },
          heightLine: { from: { x: 105, y: 65 }, to: { x: 105, y: 165 }, label: '5 cm' },
        },
        correctValue: String(trap.area),
        unitSuffix: 'cm²',
        hints: [
          'Use Area = ½(b₁ + b₂) · h.',
          'Average the bases: (6 + 10) / 2 = 8 cm.',
          '8 × 5 = 40 cm².',
        ],
        conceptExplanation: '½(6 + 10) × 5 = 8 × 5 = 40 cm².',
        workedSolution: 'Area = ½(6 + 10) × 5 = 40 cm².',
      },
    ];
  }

  if (tier === 'intermediate') {
    const rh = computeRhombusFromDiagonals(6, 8);
    const kt = computeKiteArea(8, 12);
    return [
      {
        id: 'quad-area-i-1',
        stageLevelId: 'mm-10-quadrilaterals',
        conceptId: 'rhombuses',
        rewardConceptId: 'rhombuses',
        difficulty: 'intermediate',
        miniGameId: 'area-expedition',
        inputMode: 'numeric',
        prompt: 'A rhombus has diagonals 6 cm and 8 cm. Calculate its AREA.',
        diagram: {
          mode: 'diagonal-overlay',
          vertices: QUAD_PRESETS.rhombus,
          rightAngles: { center: true },
          showDiagonals: true,
          diagonalLabels: { ac: '6 cm', bd: '8 cm' },
        },
        correctValue: String(rh.area),
        unitSuffix: 'cm²',
        misconceptionHints: [
          { triggerValue: '48', message: '48 is d₁ × d₂ (the enclosing rectangle). Divide by 2 for the rhombus!' },
        ],
        hints: [
          'Area of a rhombus = ½ × d₁ × d₂.',
          'Multiply 6 × 8 = 48.',
          'Half of 48 is 24 cm².',
        ],
        conceptExplanation: 'Perpendicular diagonals yield Area = ½ × 6 × 8 = 24 cm².',
        workedSolution: 'Area = ½(6)(8) = 24 cm².',
      },
      {
        id: 'quad-area-i-2',
        stageLevelId: 'mm-10-quadrilaterals',
        conceptId: 'kites',
        rewardConceptId: 'kites',
        difficulty: 'intermediate',
        miniGameId: 'area-expedition',
        inputMode: 'numeric',
        prompt: 'A kite has diagonals 8 cm and 12 cm. Calculate its AREA.',
        diagram: {
          mode: 'diagonal-overlay',
          vertices: QUAD_PRESETS.kite,
          rightAngles: { center: true },
          showDiagonals: true,
          diagonalLabels: { ac: '12 cm', bd: '8 cm' },
        },
        correctValue: String(kt.area),
        unitSuffix: 'cm²',
        hints: [
          'A kite has perpendicular diagonals, so Area = ½ × d₁ × d₂.',
          '½ × 8 × 12 = 4 × 12.',
          'Area = 48 cm².',
        ],
        conceptExplanation: '½ × 8 × 12 = 48 cm².',
        workedSolution: 'Area = ½(8)(12) = 48 cm².',
      },
    ];
  }

  const rect = computeRectangleAreaPerimeter(6, 8);
  const trapAdv = computeTrapezoidArea(9, 15, 7);
  return [
    {
      id: 'quad-area-a-1',
      stageLevelId: 'mm-10-quadrilaterals',
      conceptId: 'rectangles',
      rewardConceptId: 'rectangles',
      difficulty: 'advanced',
      miniGameId: 'area-expedition',
      inputMode: 'numeric',
      prompt: 'A rectangle has diagonal 10 cm and width 6 cm. First find its height using Pythagoras, then find its AREA.',
      diagram: {
        mode: 'diagonal-overlay',
        vertices: QUAD_PRESETS.rectangle,
        rightAngles: { a: true, b: true, c: true, d: true },
        sideLabels: { cd: '6 cm', bc: 'h = ?' },
        diagonalLabels: { ac: '10 cm' },
        showDiagonals: true,
      },
      correctValue: String(rect.area),
      unitSuffix: 'cm²',
      hints: [
        'Use Pythagoras to find height: h² = 10² − 6² = 100 − 36 = 64.',
        'So height h = 8 cm.',
        'Area = 6 × 8 = 48 cm².',
      ],
      conceptExplanation: 'A 6–8–10 right triangle gives height 8 cm and area 6 × 8 = 48 cm².',
      workedSolution: 'h = √(10² − 6²) = 8 cm ⇒ Area = 6 × 8 = 48 cm².',
    },
    {
      id: 'quad-area-a-2',
      stageLevelId: 'mm-10-quadrilaterals',
      conceptId: 'trapezoids',
      rewardConceptId: 'trapezoids',
      difficulty: 'advanced',
      miniGameId: 'area-expedition',
      inputMode: 'numeric',
      prompt: 'A trapezoid has parallel bases 9 m and 15 m, slanted legs 8 m and 9 m, and perpendicular height 7 m. Find its AREA.',
      diagram: {
        mode: 'area-height',
        vertices: QUAD_PRESETS.trapezoid,
        parallelMarks: { ab: 1, cd: 1 },
        sideLabels: { ab: '9 m', cd: '15 m', bc: '9 m slant' },
        heightLine: { from: { x: 105, y: 65 }, to: { x: 105, y: 165 }, label: 'h = 7 m' },
      },
      correctValue: String(trapAdv.area),
      unitSuffix: 'm²',
      hints: [
        'Do not use the slanted legs for area; use bases 9 m, 15 m and height 7 m.',
        'Average base = (9 + 15) / 2 = 12 m.',
        '12 × 7 = 84 m².',
      ],
      conceptExplanation: '½(9 + 15) × 7 = 12 × 7 = 84 m².',
      workedSolution: 'Area = ½(9 + 15)(7) = 84 m².',
    },
  ];
}

export function generatePerimeterQuestQuestions(tier: DifficultyTier): QuadrilateralQuestion[] {
  const rh = computeRhombusFromDiagonals(tier === 'beginner' ? 6 : 10, tier === 'beginner' ? 8 : 24);
  const sqSide = tier === 'beginner' ? 6 : tier === 'intermediate' ? 9 : 12;

  return [
    {
      id: `quad-per-${tier}-1`,
      stageLevelId: 'mm-10-quadrilaterals',
      conceptId: 'quadrilateral-area-perimeter',
      rewardConceptId: 'quadrilateral-area-perimeter',
      difficulty: tier,
      miniGameId: 'perimeter-quest',
      inputMode: 'numeric',
      prompt: `A square has side length ${sqSide} cm. Find its PERIMETER.`,
      diagram: {
        mode: 'quad-polygon',
        vertices: QUAD_PRESETS.square,
        sideMarks: { ab: 1, bc: 1, cd: 1, da: 1 },
        sideLabels: { ab: `${sqSide} cm` },
        rightAngles: { a: true, b: true, c: true, d: true },
      },
      correctValue: String(4 * sqSide),
      unitSuffix: 'cm',
      misconceptionHints: [
        { triggerValue: String(sqSide * sqSide), message: `${sqSide * sqSide} is the AREA (s²). Perimeter adds all 4 sides (4s)!` },
      ],
      hints: [
        'Perimeter is the total boundary distance around all 4 sides.',
        `Multiply 4 × ${sqSide}.`,
        `4 × ${sqSide} = ${4 * sqSide} cm.`,
      ],
      conceptExplanation: `All four equal sides sum to 4 × ${sqSide} = ${4 * sqSide} cm.`,
      workedSolution: `Perimeter = 4 × ${sqSide} = ${4 * sqSide} cm.`,
    },
    {
      id: `quad-per-${tier}-2`,
      stageLevelId: 'mm-10-quadrilaterals',
      conceptId: 'rhombuses',
      rewardConceptId: 'rhombuses',
      difficulty: tier,
      miniGameId: 'perimeter-quest',
      inputMode: 'numeric',
      prompt:
        tier === 'beginner'
          ? 'A rhombus has diagonals 6 cm and 8 cm. Find its total PERIMETER.'
          : 'A rhombus has diagonals 10 cm and 24 cm. Find its total PERIMETER.',
      diagram: {
        mode: 'diagonal-overlay',
        vertices: QUAD_PRESETS.rhombus,
        rightAngles: { center: true },
        showDiagonals: true,
        diagonalLabels: {
          ac: tier === 'beginner' ? '6 cm' : '10 cm',
          bd: tier === 'beginner' ? '8 cm' : '24 cm',
        },
      },
      correctValue: String(rh.perimeter),
      unitSuffix: 'cm',
      hints: [
        'First find ONE side length using the half-diagonals as legs of a right triangle.',
        `One side = ${rh.sideLength} cm.`,
        `Multiply the side by 4: 4 × ${rh.sideLength} = ${rh.perimeter} cm.`,
      ],
      conceptExplanation: `Each side is ${rh.sideLength} cm, so Perimeter = 4 × ${rh.sideLength} = ${rh.perimeter} cm.`,
      workedSolution: `side = ${rh.sideLength} cm ⇒ Perimeter = 4 × ${rh.sideLength} = ${rh.perimeter} cm.`,
    },
  ];
}

export function generateFamilyTreeQuestions(tier: DifficultyTier): QuadrilateralQuestion[] {
  if (tier === 'beginner') {
    return [
      {
        id: 'quad-fam-b-1',
        stageLevelId: 'mm-10-quadrilaterals',
        conceptId: 'quadrilateral-hierarchy',
        rewardConceptId: 'quadrilateral-hierarchy',
        difficulty: 'beginner',
        miniGameId: 'family-tree-challenge',
        inputMode: 'multi-select-families',
        prompt: 'A shape has 4 equal sides and four 90° corners (a square). Select ALL parent groups it ALWAYS belongs to (inclusive trapezoid rule).',
        diagram: { mode: 'hierarchy-tree', highlightFamily: 'square' },
        choices: [
          { value: 'rectangle', label: 'Rectangle' },
          { value: 'rhombus', label: 'Rhombus' },
          { value: 'parallelogram', label: 'Parallelogram' },
          { value: 'trapezoid', label: 'Trapezoid (inclusive)' },
        ],
        correctValue: 'parallelogram|rectangle|rhombus|trapezoid',
        hints: [
          'Squares inherit from both Rectangles and Rhombuses.',
          'Both of those inherit from Parallelogram and Inclusive Trapezoid.',
          'Select all four parent boxes.',
        ],
        conceptExplanation: 'A square satisfies Rectangle, Rhombus, Parallelogram, and Inclusive Trapezoid.',
        workedSolution: 'All four belong above Square in the inclusive family tree.',
      },
      {
        id: 'quad-fam-b-2',
        stageLevelId: 'mm-10-quadrilaterals',
        conceptId: 'rectangles',
        rewardConceptId: 'rectangles',
        difficulty: 'beginner',
        miniGameId: 'family-tree-challenge',
        inputMode: 'multiple-choice',
        prompt: 'Consider a 6 cm by 8 cm rectangle. Does it classify as a RHOMBUS?',
        diagram: {
          mode: 'quad-polygon',
          vertices: QUAD_PRESETS.rectangle,
          sideLabels: { ab: '8 cm', bc: '6 cm' },
          rightAngles: { a: true, b: true, c: true, d: true },
        },
        choices: [
          { value: 'no', label: 'No — a rhombus requires all 4 sides to be equal (6 ≠ 8)' },
          { value: 'yes', label: 'Yes — every rectangle is automatically a rhombus' },
        ],
        correctValue: 'no',
        hints: [
          'Check side lengths: adjacent sides are 6 cm and 8 cm.',
          'A rhombus requires ALL four sides to have the exact same length.',
          'Only a square is both a rectangle and a rhombus.',
        ],
        conceptExplanation: 'A non-square 6 × 8 rectangle fails the 4-equal-sides rule of a rhombus.',
        workedSolution: 'No: 6 ≠ 8, so not a rhombus.',
      },
    ];
  }

  return [
    {
      id: `quad-fam-${tier}-1`,
      stageLevelId: 'mm-10-quadrilaterals',
      conceptId: 'quadrilateral-hierarchy',
      rewardConceptId: 'quadrilateral-hierarchy',
      difficulty: tier,
      miniGameId: 'family-tree-challenge',
      inputMode: 'multiple-choice',
      prompt:
        tier === 'intermediate'
          ? 'Which statement is ALWAYS true: "A parallelogram is a rectangle" or "A rectangle is a parallelogram"?'
          : 'Is a rhombus ALWAYS a kite under the standard inclusive side-equality definition?',
      diagram: { mode: 'hierarchy-tree', highlightFamily: tier === 'intermediate' ? 'parallelogram' : 'kite' },
      choices:
        tier === 'intermediate'
          ? [
              { value: 'rect-is-para', label: 'A rectangle is ALWAYS a parallelogram' },
              { value: 'para-is-rect', label: 'A parallelogram is ALWAYS a rectangle' },
              { value: 'neither', label: 'Neither is true' },
            ]
          : [
              { value: 'yes-rhomb-kite', label: 'Yes — 4 equal sides automatically gives 2 pairs of equal adjacent sides' },
              { value: 'no-never', label: 'No — kites cannot have 4 equal sides' },
            ],
      correctValue: tier === 'intermediate' ? 'rect-is-para' : 'yes-rhomb-kite',
      hints: [
        'Trace the hierarchy arrows upward from child to parent.',
        tier === 'intermediate'
          ? 'Rectangles are parallelograms with 90° angles added.'
          : 'In a rhombus, AB = BC and CD = DA both hold because all 4 sides are equal!',
        tier === 'intermediate' ? 'Rectangle → Parallelogram is ALWAYS true.' : 'Yes: every rhombus satisfies the adjacent-equal-pairs kite condition.',
      ],
      conceptExplanation:
        tier === 'intermediate'
          ? 'Every rectangle has two pairs of parallel sides, so every rectangle is a parallelogram.'
          : 'With all 4 sides equal, adjacent pairs AB=AD and CB=CD hold automatically, making every rhombus a special kite.',
      workedSolution:
        tier === 'intermediate'
          ? 'Every rectangle is a parallelogram.'
          : 'Yes: AB=BC=CD=DA implies AB=AD and CB=CD.',
    },
  ];
}

export function generateQuadReasoningQuestions(tier: DifficultyTier): QuadrilateralQuestion[] {
  const d1 = tier === 'advanced' ? 12 : 6;
  const d2 = tier === 'advanced' ? 16 : 8;
  const rh = computeRhombusFromDiagonals(d1, d2);

  return [
    {
      id: `quad-reason-${tier}-1`,
      stageLevelId: 'mm-10-quadrilaterals',
      conceptId: 'quadrilateral-area-perimeter',
      rewardConceptId: 'quadrilateral-area-perimeter',
      difficulty: tier,
      miniGameId: 'quadrilateral-reasoning',
      inputMode: 'reasoning-steps',
      prompt: `Guided 4-step synthesis: A rhombus has diagonals d₁ = ${d1} cm and d₂ = ${d2} cm. Deduce its properties, area, and perimeter.`,
      diagram: {
        mode: 'diagonal-overlay',
        vertices: QUAD_PRESETS.rhombus,
        rightAngles: { center: true },
        showDiagonals: true,
        diagonalLabels: { ac: `${d1} cm`, bd: `${d2} cm` },
      },
      reasoningSteps: [
        {
          id: 'step-1-diag',
          prompt: 'Step 1 — How do the diagonals divide each other?',
          choices: [
            { value: 'bisect-90', label: `They bisect each other at 90°, forming legs ${d1 / 2} cm and ${d2 / 2} cm` },
            { value: 'not-bisect', label: 'They do not bisect each other' },
          ],
          correctValue: 'bisect-90',
          stepExplanation: `Rhombus diagonals bisect each other at 90°, giving half-diagonals ${d1 / 2} and ${d2 / 2}.`,
        },
        {
          id: 'step-2-side',
          prompt: 'Step 2 — Use Pythagoras on one inner right triangle to find side length:',
          choices: [
            { value: String(rh.sideLength), label: `${rh.sideLength} cm` },
            { value: String(d1 + d2), label: `${d1 + d2} cm` },
          ],
          correctValue: String(rh.sideLength),
          stepExplanation: `side = √(${d1 / 2}² + ${d2 / 2}²) = ${rh.sideLength} cm.`,
        },
        {
          id: 'step-3-area',
          prompt: 'Step 3 — Compute total AREA of the rhombus:',
          choices: [
            { value: String(rh.area), label: `${rh.area} cm² (½ · ${d1} · ${d2})` },
            { value: String(d1 * d2), label: `${d1 * d2} cm² (${d1} · ${d2})` },
          ],
          correctValue: String(rh.area),
          stepExplanation: `Area = ½ × ${d1} × ${d2} = ${rh.area} cm².`,
        },
        {
          id: 'step-4-perim',
          prompt: 'Step 4 — Compute total PERIMETER (all 4 equal sides):',
          choices: [
            { value: String(rh.perimeter), label: `${rh.perimeter} cm (4 × ${rh.sideLength})` },
            { value: String(rh.sideLength * 2), label: `${rh.sideLength * 2} cm` },
          ],
          correctValue: String(rh.perimeter),
          stepExplanation: `Perimeter = 4 × ${rh.sideLength} = ${rh.perimeter} cm.`,
        },
      ],
      correctValue: 'complete',
      hints: [
        'Half-diagonals form right-triangle legs meeting at 90°.',
        `Side = √(${d1 / 2}² + ${d2 / 2}²) = ${rh.sideLength} cm; Area = ½·d₁·d₂ = ${rh.area} cm².`,
        `Perimeter = 4 × ${rh.sideLength} = ${rh.perimeter} cm.`,
      ],
      conceptExplanation: `Combining diagonal geometry with Pythagoras gives side ${rh.sideLength} cm, area ${rh.area} cm², and perimeter ${rh.perimeter} cm.`,
      workedSolution: `side = ${rh.sideLength} cm, Area = ${rh.area} cm², Perimeter = ${rh.perimeter} cm.`,
    },
  ];
}

export function generateStage10ChallengeQuestions(tier: DifficultyTier): QuadrilateralQuestion[] {
  const q1 = generateQuadAngleHunterQuestions(tier)[0];
  const q2 = generateQuadAngleHunterQuestions(tier)[1];
  const q3 = generateQuadrilateralSorterQuestions(tier)[0];
  const q4 = generateDiagonalDetectiveQuestions(tier)[0];
  const q5 = generateAreaExpeditionQuestions(tier)[0];
  const q6 = generateAreaExpeditionQuestions(tier)[1] ?? generateAreaExpeditionQuestions('intermediate')[1];
  const q7 = generatePerimeterQuestQuestions(tier)[1];
  const q8 = generateFamilyTreeQuestions(tier)[0];
  const q9 = generateQuadReasoningQuestions(tier)[0];

  return [q1, q2, q3, q4, q5, q6, q7, q8, q9].map((item, idx) => ({
    ...item,
    id: `quad-chal-${tier}-${idx + 1}`,
    miniGameId: 'quadrilaterals-challenge',
  }));
}
