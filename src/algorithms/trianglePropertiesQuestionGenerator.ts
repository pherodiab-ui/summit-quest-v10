import { DifficultyTier, TrianglePropertyQuestion } from '../types';
import {
  computeValidThirdSideInterval,
  solveExteriorAngle,
  solveIsoscelesAngles,
  solveLinearAngleEquation,
  solveMissingInteriorAngle,
} from './trianglePropertiesMath';

// ============================================================================
// Mini-Game A: Triangle Angle Hunter (`rewardConceptId: 'missing-angles'`)
// ============================================================================
export function generateTriangleAngleHunterQuestions(
  difficulty: DifficultyTier
): TrianglePropertyQuestion[] {
  if (difficulty === 'beginner') {
    const c1 = solveMissingInteriorAngle(68, 47); // 65
    const c2 = solveMissingInteriorAngle(90, 38); // 52
    const c3 = solveMissingInteriorAngle(112, 29); // 39
    return [
      {
        id: 'tah-beg-1',
        conceptId: 'interior-angle-sum',
        rewardConceptId: 'missing-angles',
        difficulty: 'beginner',
        miniGameId: 'triangle-angle-hunter',
        inputMode: 'numeric',
        prompt: 'In △ABC, ∠A = 68° and ∠B = 47°. Find ∠C (in degrees).',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [68, 47, c1],
          angleLabels: { a: '68°', b: '47°', c: '?' },
        },
        correctValue: String(c1),
        unitSuffix: '°',
        misconceptionHints: [
          {
            triggerValue: String(360 - 68 - 47),
            message: 'Triangle interior angles always sum to 180°, not 360°.',
          },
        ],
        hints: [
          'Property: Interior Angle Sum of a triangle.',
          'Rule: ∠A + ∠B + ∠C = 180°.',
          `Add 68° + 47° = 115°, then subtract: 180° - 115° = ${c1}°.`,
        ],
        conceptExplanation: `Interior angles of any triangle sum to 180°, so ∠C = 180° - 115° = ${c1}°.`,
        workedSolution: `∠C = 180° - (68° + 47°) = 180° - 115° = ${c1}°.`,
      },
      {
        id: 'tah-beg-2',
        conceptId: 'interior-angle-sum',
        rewardConceptId: 'missing-angles',
        difficulty: 'beginner',
        miniGameId: 'triangle-angle-hunter',
        inputMode: 'numeric',
        prompt: '△ABC has a right angle at B (90°) and ∠C = 38°. Find ∠A.',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [c2, 90, 38],
          rightAngleVertex: 'B',
          rotationDeg: -16,
          angleLabels: { a: '?', b: '90°', c: '38°' },
        },
        correctValue: String(c2),
        unitSuffix: '°',
        misconceptionHints: [
          {
            triggerValue: String(360 - 90 - 38),
            message: 'Use 180° for the sum of interior angles in a triangle, not 360°.',
          },
        ],
        hints: [
          'Property: Interior Angle Sum in a right triangle.',
          'The square corner marks ∠B = 90°, so ∠A + 90° + 38° = 180°.',
          `Subtract 90° + 38° = 128° from 180° (or 90° - 38°) = ${c2}°.`,
        ],
        conceptExplanation: `In a right triangle, the two acute angles always sum to 90°, so 90° - 38° = ${c2}°.`,
        workedSolution: `∠A = 180° - (90° + 38°) = ${c2}°.`,
      },
      {
        id: 'tah-beg-3',
        conceptId: 'interior-angle-sum',
        rewardConceptId: 'missing-angles',
        difficulty: 'beginner',
        miniGameId: 'triangle-angle-hunter',
        inputMode: 'numeric',
        prompt: 'This obtuse triangle has ∠A = 112° and ∠B = 29°. Calculate ∠C.',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [112, 29, c3],
          angleLabels: { a: '112°', b: '29°', c: '?' },
        },
        correctValue: String(c3),
        unitSuffix: '°',
        hints: [
          'Property: Interior Angle Sum (180°) works for obtuse triangles too.',
          'Rule: 112° + 29° + ∠C = 180°.',
          `112° + 29° = 141°. Subtract: 180° - 141° = ${c3}°.`,
        ],
        conceptExplanation: `Even when one angle is obtuse (> 90°), all three angles still sum to 180°, giving ∠C = ${c3}°.`,
        workedSolution: `∠C = 180° - (112° + 29°) = 180° - 141° = ${c3}°.`,
      },
      {
        id: 'tah-beg-4',
        conceptId: 'equilateral-properties',
        rewardConceptId: 'missing-angles',
        difficulty: 'beginner',
        miniGameId: 'triangle-angle-hunter',
        inputMode: 'numeric',
        prompt: 'All three sides of △ABC have single equal tick marks. What is the measure of ∠B?',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [60, 60, 60],
          equalSideTicks: ['ab', 'bc', 'ca'],
          rotationDeg: 22,
          angleLabels: { a: '', b: '?', c: '' },
        },
        correctValue: '60',
        unitSuffix: '°',
        hints: [
          'Property: Equilateral Triangle Properties.',
          'Equal sides give three equal interior angles: 3 × ∠B = 180°.',
          'Divide 180° ÷ 3 = 60°.',
        ],
        conceptExplanation: 'Every interior angle of an equilateral triangle is 180° ÷ 3 = 60°.',
        workedSolution: '180° ÷ 3 = 60°.',
      },
    ];
  }

  if (difficulty === 'intermediate') {
    const iso1 = solveIsoscelesAngles({ vertexAngleDeg: 46 }); // base 67
    const alg1 = solveLinearAngleEquation(3, 30, 180); // x + 2x + 30 = 180 -> x = 50
    const iso2 = solveIsoscelesAngles({ baseAngleDeg: 58 }); // vertex 64
    return [
      {
        id: 'tah-int-1',
        conceptId: 'isosceles-properties',
        rewardConceptId: 'missing-angles',
        difficulty: 'intermediate',
        miniGameId: 'triangle-angle-hunter',
        inputMode: 'numeric',
        prompt: 'Tick marks show AB = AC and vertex angle ∠A = 46°. Find base angle ∠B.',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [46, iso1.baseAngle, iso1.baseAngle],
          equalSideTicks: ['ab', 'ca'],
          equalAngleArcs: ['B', 'C'],
          angleLabels: { a: '46°', b: '?', c: '' },
        },
        correctValue: String(iso1.baseAngle),
        unitSuffix: '°',
        misconceptionHints: [
          {
            triggerValue: String(180 - 46),
            message: '134° is the sum of BOTH base angles ∠B and ∠C together. Divide 134° by 2!',
          },
        ],
        hints: [
          'Property: Isosceles Triangle base angles opposite equal sides are equal (∠B = ∠C).',
          'Set up 46° + 2(∠B) = 180°.',
          `180° - 46° = 134°, then 134° ÷ 2 = ${iso1.baseAngle}°.`,
        ],
        conceptExplanation: `Equal sides AB = AC force ∠B = ∠C = (180° - 46°) ÷ 2 = ${iso1.baseAngle}°.`,
        workedSolution: `∠B = (180° - 46°) ÷ 2 = 134° ÷ 2 = ${iso1.baseAngle}°.`,
      },
      {
        id: 'tah-int-2',
        conceptId: 'interior-angle-sum',
        rewardConceptId: 'missing-angles',
        difficulty: 'intermediate',
        miniGameId: 'triangle-angle-hunter',
        inputMode: 'numeric',
        prompt: 'In △ABC, ∠A = 30°, ∠B = x°, and ∠C = (2x)°. Solve for x.',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [30, 50, 100],
          notToScale: true,
          angleLabels: { a: '30°', b: 'x°', c: '2x°' },
        },
        correctValue: String(alg1),
        hints: [
          'Property: Interior Angle Sum = 180°.',
          'Write the equation: 30 + x + 2x = 180, which simplifies to 3x + 30 = 180.',
          `Subtract 30: 3x = 150, so x = ${alg1}.`,
        ],
        conceptExplanation: `Combining like terms gives 3x + 30 = 180, so x = ${alg1} (meaning ∠B = 50° and ∠C = 100°).`,
        workedSolution: `30 + x + 2x = 180 → 3x = 150 → x = ${alg1}.`,
      },
      {
        id: 'tah-int-3',
        conceptId: 'isosceles-properties',
        rewardConceptId: 'missing-angles',
        difficulty: 'intermediate',
        miniGameId: 'triangle-angle-hunter',
        inputMode: 'numeric',
        prompt: 'Right-angled at C (90°) with AC = BC. What is the measure of ∠A?',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [45, 45, 90],
          equalSideTicks: ['bc', 'ca'],
          rightAngleVertex: 'C',
          rotationDeg: 28,
          angleLabels: { a: '?', b: '', c: '90°' },
        },
        correctValue: '45',
        unitSuffix: '°',
        hints: [
          'Property: Right Isosceles Triangle (both right angle = 90° and equal base angles).',
          'Because AC = BC, opposite angles ∠B and ∠A are equal.',
          '(180° - 90°) ÷ 2 = 45°.',
        ],
        conceptExplanation: 'Every right isosceles triangle has angles 45°, 45°, and 90°.',
        workedSolution: '∠A = ∠B = (180° - 90°) ÷ 2 = 45°.',
      },
      {
        id: 'tah-int-4',
        conceptId: 'isosceles-properties',
        rewardConceptId: 'missing-angles',
        difficulty: 'intermediate',
        miniGameId: 'triangle-angle-hunter',
        inputMode: 'numeric',
        prompt: 'Tick marks show AB = AC and base angle ∠C = 58°. Find vertex angle ∠A.',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [iso2.vertexAngle, 58, 58],
          equalSideTicks: ['ab', 'ca'],
          angleLabels: { a: '?', b: '', c: '58°' },
        },
        correctValue: String(iso2.vertexAngle),
        unitSuffix: '°',
        hints: [
          'Property: Equal opposite sides give ∠B = ∠C = 58°.',
          'Add both base angles: 58° + 58° = 116°.',
          `Subtract from 180°: 180° - 116° = ${iso2.vertexAngle}°.`,
        ],
        conceptExplanation: `Both base angles are 58°, leaving 180° - 116° = ${iso2.vertexAngle}° for ∠A.`,
        workedSolution: `∠B = ∠C = 58°. ∠A = 180° - (58° + 58°) = ${iso2.vertexAngle}°.`,
      },
    ];
  }

  // Advanced: Algebraic multi-unknown expressions
  const x1 = solveLinearAngleEquation(6, 12, 180); // (2x+10) + (3x-5) + (x+7) = 6x+12 = 180 -> x = 28
  const x2 = solveLinearAngleEquation(5, 25, 180); // 90 + (2x+15) + (3x+10)? No: 90+25=115 => 5x+115=180 => x=13
  const x3 = solveLinearAngleEquation(4, 20, 180); // (x+10) + (2x+5) + (x+5) = 4x+20=180 -> x=40
  return [
    {
      id: 'tah-adv-1',
      conceptId: 'interior-angle-sum',
      rewardConceptId: 'missing-angles',
      difficulty: 'advanced',
      miniGameId: 'triangle-angle-hunter',
      inputMode: 'numeric',
      prompt: 'The interior angles of △ABC are (2x + 10)°, (3x - 5)°, and (x + 7)°. Find the value of x.',
      diagram: {
        kind: 'interior-angles',
        anglesDeg: [66, 79, 35],
        notToScale: true,
        angleLabels: { a: '(2x+10)°', b: '(3x-5)°', c: '(x+7)°' },
      },
      correctValue: String(x1),
      hints: [
        'Property: Interior Angle Sum equals 180°.',
        'Combine x terms and constants: (2x + 3x + x) + (10 - 5 + 7) = 6x + 12 = 180.',
        `Solve 6x = 168 → x = ${x1}.`,
      ],
      conceptExplanation: `6x + 12 = 180 gives x = ${x1} (yielding exact angles 66°, 79°, and 35°).`,
      workedSolution: `(2x+10)+(3x-5)+(x+7) = 180 → 6x + 12 = 180 → 6x = 168 → x = ${x1}.`,
    },
    {
      id: 'tah-adv-2',
      conceptId: 'interior-angle-sum',
      rewardConceptId: 'missing-angles',
      difficulty: 'advanced',
      miniGameId: 'triangle-angle-hunter',
      inputMode: 'numeric',
      prompt: 'Right-angled at B (90°), with ∠A = (2x + 15)° and ∠C = (3x + 10)°. Find ∠A (in degrees, NOT x)!',
      diagram: {
        kind: 'interior-angles',
        anglesDeg: [41, 90, 49],
        rightAngleVertex: 'B',
        notToScale: true,
        angleLabels: { a: '(2x+15)°', b: '90°', c: '(3x+10)°' },
      },
      correctValue: String(2 * x2 + 15), // 2*13+15 = 41
      unitSuffix: '°',
      misconceptionHints: [
        {
          triggerValue: String(x2),
          message: 'x = 13 is just the variable! Substitute x = 13 back into ∠A = (2x + 15)° = 41°.',
        },
      ],
      hints: [
        'First solve for x: 90 + (2x + 15) + (3x + 10) = 180, so 5x + 115 = 180.',
        `5x = 65 gives x = ${x2}. Careful: the question asks for ∠A, not x.`,
        `Substitute x = ${x2} into 2x + 15: 2(${x2}) + 15 = ${2 * x2 + 15}°.`,
      ],
      conceptExplanation: `Solving 5x + 25 = 90 gives x = 13, and substituting back finds ∠A = 2(13) + 15 = 41°.`,
      workedSolution: `90 + (2x+15) + (3x+10) = 180 → 5x = 65 → x = 13. Then ∠A = 2(13) + 15 = 41°.`,
    },
    {
      id: 'tah-adv-3',
      conceptId: 'interior-angle-sum',
      rewardConceptId: 'missing-angles',
      difficulty: 'advanced',
      miniGameId: 'triangle-angle-hunter',
      inputMode: 'numeric',
      prompt: 'In △ABC, ∠A = (x + 10)°, ∠B = (2x + 5)°, and ∠C = (x + 5)°. Find the LARGEST angle in △ABC.',
      diagram: {
        kind: 'interior-angles',
        anglesDeg: [50, 85, 45],
        notToScale: true,
        angleLabels: { a: '(x+10)°', b: '(2x+5)°', c: '(x+5)°' },
      },
      correctValue: String(2 * x3 + 5), // 85
      unitSuffix: '°',
      misconceptionHints: [
        {
          triggerValue: String(x3),
          message: '40 is x, not the largest angle! Compute ∠B = 2(40) + 5 = 85°.',
        },
      ],
      hints: [
        'Sum the three expressions to 180°: 4x + 20 = 180.',
        `4x = 160 gives x = ${x3}.`,
        `Evaluate all three angles: 50°, 85°, and 45°. The largest is ${2 * x3 + 5}°.`,
      ],
      conceptExplanation: `With x = 40, the angles are 50°, 85°, and 45°, making ∠B = 85° the largest.`,
      workedSolution: `4x + 20 = 180 → x = 40. Angles: 50°, 85°, 45°. Largest = 85°.`,
    },
  ];
}

// ============================================================================
// Mini-Game B: Exterior Angle Detective (`rewardConceptId: 'missing-angles'`)
// ============================================================================
export function generateExteriorAngleDetectiveQuestions(
  difficulty: DifficultyTier
): TrianglePropertyQuestion[] {
  if (difficulty === 'beginner') {
    const ext1 = solveExteriorAngle({ remoteA: 45, remoteB: 62 }); // 107
    const ext2 = solveExteriorAngle({ adjacentInterior: 64 }); // 116
    return [
      {
        id: 'ead-beg-1',
        conceptId: 'exterior-angle-theorem',
        rewardConceptId: 'missing-angles',
        difficulty: 'beginner',
        miniGameId: 'exterior-angle-detective',
        inputMode: 'multiple-choice',
        prompt: 'Side BC is extended past C to form exterior angle x°. Which two angles are its REMOTE INTERIOR angles?',
        diagram: {
          kind: 'exterior-angle',
          anglesDeg: [55, 65, 60],
          extendRay: 'bc-past-c',
          highlightRole: 'all',
          angleLabels: { a: '∠A', b: '∠B', c: '∠ACB', exterior: 'x°' },
        },
        choices: [
          { value: 'A-B', label: '∠A and ∠B (not touching the exterior corner C)' },
          { value: 'B-ACB', label: '∠B and ∠ACB' },
          { value: 'A-ACB', label: '∠A and ∠ACB' },
          { value: 'ACB-only', label: 'Only adjacent angle ∠ACB' },
        ],
        correctValue: 'A-B',
        misconceptionHints: [
          {
            triggerValue: 'ACB-only',
            message: '∠ACB touches the exterior angle on the straight line — that makes ∠ACB the ADJACENT interior angle, not remote.',
          },
        ],
        hints: [
          '"Remote" means far away—angles inside the triangle that do NOT share corner C.',
          'Corner C contains the adjacent interior angle ∠ACB.',
          'The two remote interior angles are ∠A and ∠B.',
        ],
        conceptExplanation: 'Remote interior angles sit at the other two vertices (A and B), opposite the exterior angle at C.',
        workedSolution: '∠ACB is adjacent to exterior x°; the two remote interior angles are ∠A and ∠B.',
      },
      {
        id: 'ead-beg-2',
        conceptId: 'exterior-angle-theorem',
        rewardConceptId: 'missing-angles',
        difficulty: 'beginner',
        miniGameId: 'exterior-angle-detective',
        inputMode: 'numeric',
        prompt: 'Side BC is extended past C. Remote angles are ∠A = 45° and ∠B = 62°. Find exterior angle x°.',
        diagram: {
          kind: 'exterior-angle',
          anglesDeg: [45, 62, 73],
          extendRay: 'bc-past-c',
          highlightRole: 'exterior',
          angleLabels: { a: '45°', b: '62°', c: '', exterior: 'x°' },
        },
        correctValue: String(ext1.exterior),
        unitSuffix: '°',
        misconceptionHints: [
          {
            triggerValue: String(ext1.adjacentInterior),
            message: '73° is the interior angle inside corner C. The exterior angle is outside: 45° + 62° = 107°.',
          },
        ],
        hints: [
          'Property: Exterior Angle Theorem.',
          'Exterior Angle = Remote ∠A + Remote ∠B.',
          `Add 45° + 62° = ${ext1.exterior}°.`,
        ],
        conceptExplanation: `Exterior angle x° = 45° + 62° = ${ext1.exterior}° (and 107° + 73° = 180°).`,
        workedSolution: `x = 45° + 62° = ${ext1.exterior}°.`,
      },
      {
        id: 'ead-beg-3',
        conceptId: 'exterior-angle-theorem',
        rewardConceptId: 'missing-angles',
        difficulty: 'beginner',
        miniGameId: 'exterior-angle-detective',
        inputMode: 'numeric',
        prompt: 'Side BA is extended past A. Adjacent interior angle ∠CAB = 64°. Find the exterior angle at A.',
        diagram: {
          kind: 'exterior-angle',
          anglesDeg: [64, 58, 58],
          extendRay: 'ba-past-a',
          highlightRole: 'adjacent',
          angleLabels: { a: '64°', b: '', c: '', exterior: 'x°' },
        },
        correctValue: String(ext2.exterior),
        unitSuffix: '°',
        hints: [
          'Notice the extended ray BA makes a 180° straight line through vertex A.',
          'Supplementary Rule: Exterior Angle + Adjacent Interior Angle = 180°.',
          `180° - 64° = ${ext2.exterior}°.`,
        ],
        conceptExplanation: `Because an exterior angle and its adjacent interior angle lie on a straight line, 180° - 64° = ${ext2.exterior}°.`,
        workedSolution: `x = 180° - 64° = ${ext2.exterior}°.`,
      },
    ];
  }

  if (difficulty === 'intermediate') {
    const ext1 = solveExteriorAngle({ exterior: 128, remoteA: 53 }); // remoteB = 75, adj = 52
    const ext2 = solveExteriorAngle({ remoteA: 90, remoteB: 34 }); // ext = 124
    return [
      {
        id: 'ead-int-1',
        conceptId: 'exterior-angle-theorem',
        rewardConceptId: 'missing-angles',
        difficulty: 'intermediate',
        miniGameId: 'exterior-angle-detective',
        inputMode: 'numeric',
        prompt: 'Side CA is extended past A forming exterior angle 128°. If remote angle ∠C = 53°, find remote angle ∠B.',
        diagram: {
          kind: 'exterior-angle',
          anglesDeg: [52, 75, 53],
          extendRay: 'ca-past-a',
          rotationDeg: 18,
          highlightRole: 'remote',
          angleLabels: { a: '', b: '?°', c: '53°', exterior: '128°' },
        },
        correctValue: String(ext1.missingRemote),
        unitSuffix: '°',
        misconceptionHints: [
          {
            triggerValue: String(ext1.adjacentInterior),
            message: '52° is the adjacent interior angle at corner A, not remote angle ∠B!',
          },
        ],
        hints: [
          'Property: Exterior Angle = Sum of the two remote interior angles.',
          'Set up 128° = ∠B + 53°.',
          `Subtract: ∠B = 128° - 53° = ${ext1.missingRemote}°.`,
        ],
        conceptExplanation: `128° = ∠B + 53° gives remote angle ∠B = ${ext1.missingRemote}° (and adjacent ∠A = 52°).`,
        workedSolution: `∠B = 128° - 53° = ${ext1.missingRemote}°.`,
      },
      {
        id: 'ead-int-2',
        conceptId: 'exterior-angle-theorem',
        rewardConceptId: 'missing-angles',
        difficulty: 'intermediate',
        miniGameId: 'exterior-angle-detective',
        inputMode: 'numeric',
        prompt: 'Side CB is extended past B. Given ∠A = 90° and ∠C = 34°, find exterior angle y° at B.',
        diagram: {
          kind: 'exterior-angle',
          anglesDeg: [90, 56, 34],
          extendRay: 'cb-past-b',
          highlightRole: 'exterior',
          angleLabels: { a: '90°', b: '', c: '34°', exterior: 'y°' },
        },
        correctValue: String(ext2.exterior),
        unitSuffix: '°',
        hints: [
          'Identify the remote interior angles relative to vertex B: they are ∠A (90°) and ∠C (34°).',
          'Exterior angle y° = ∠A + ∠C.',
          `90° + 34° = ${ext2.exterior}°.`,
        ],
        conceptExplanation: `Remote interior angles at A and C sum to 90° + 34° = ${ext2.exterior}°.`,
        workedSolution: `y = 90° + 34° = ${ext2.exterior}°.`,
      },
      {
        id: 'ead-int-3',
        conceptId: 'exterior-angle-theorem',
        rewardConceptId: 'missing-angles',
        difficulty: 'intermediate',
        miniGameId: 'exterior-angle-detective',
        inputMode: 'numeric',
        prompt: 'Side AC is extended past C forming exterior angle 116°. Find the ADJACENT interior angle ∠ACB.',
        diagram: {
          kind: 'exterior-angle',
          anglesDeg: [50, 66, 64],
          extendRay: 'ac-past-c',
          rotationDeg: -20,
          highlightRole: 'adjacent',
          angleLabels: { a: '', b: '', c: '?°', exterior: '116°' },
        },
        correctValue: '64',
        unitSuffix: '°',
        hints: [
          'Adjacent interior ∠ACB and exterior 116° lie on straight line AC.',
          'Rule: Exterior + Adjacent Interior = 180°.',
          '180° - 116° = 64°.',
        ],
        conceptExplanation: 'Adjacent interior and exterior angles form a 180° linear pair: 180° - 116° = 64°.',
        workedSolution: '∠ACB = 180° - 116° = 64°.',
      },
    ];
  }

  // Advanced: algebraic exterior angle
  // Remote angles (2x+10) and (x+25), exterior = 140 -> 3x+35=140 -> x=35
  const xExt = solveLinearAngleEquation(3, 35, 140); // 35
  // Exterior = 4x, remoteA = x+15, remoteB = 2x+10 -> 4x = 3x + 25 -> x = 25, exterior = 100
  return [
    {
      id: 'ead-adv-1',
      conceptId: 'exterior-angle-theorem',
      rewardConceptId: 'missing-angles',
      difficulty: 'advanced',
      miniGameId: 'exterior-angle-detective',
      inputMode: 'numeric',
      prompt: 'Side BC is extended past C forming exterior angle 140°. Remote angles are ∠A = (2x + 10)° and ∠B = (x + 25)°. Solve for x.',
      diagram: {
        kind: 'exterior-angle',
        anglesDeg: [80, 60, 40],
        extendRay: 'bc-past-c',
        notToScale: true,
        highlightRole: 'all',
        angleLabels: { a: '(2x+10)°', b: '(x+25)°', c: '', exterior: '140°' },
      },
      correctValue: String(xExt),
      hints: [
        'Use the Exterior Angle Theorem: (2x + 10) + (x + 25) = 140.',
        'Simplify: 3x + 35 = 140.',
        `3x = 105 → x = ${xExt}.`,
      ],
      conceptExplanation: `Combining (2x + 10) + (x + 25) = 140 gives 3x = 105, so x = ${xExt} (angles 80° and 60°).`,
      workedSolution: `3x + 35 = 140 → 3x = 105 → x = ${xExt}.`,
    },
    {
      id: 'ead-adv-2',
      conceptId: 'exterior-angle-theorem',
      rewardConceptId: 'missing-angles',
      difficulty: 'advanced',
      miniGameId: 'exterior-angle-detective',
      inputMode: 'numeric',
      prompt: 'Side BA is extended past A forming exterior angle (4x)°. Remote angles are ∠B = (x + 15)° and ∠C = (2x + 10)°. Find the EXTERIOR angle in degrees.',
      diagram: {
        kind: 'exterior-angle',
        anglesDeg: [80, 40, 60],
        extendRay: 'ba-past-a',
        notToScale: true,
        highlightRole: 'exterior',
        angleLabels: { a: '', b: '(x+15)°', c: '(2x+10)°', exterior: '4x°' },
      },
      correctValue: '100',
      unitSuffix: '°',
      misconceptionHints: [
        {
          triggerValue: '25',
          message: '25 is x, but the question asks for the EXTERIOR angle (4x)° = 4(25) = 100°!',
        },
      ],
      hints: [
        'Set Exterior = Sum of Remote Interiors: 4x = (x + 15) + (2x + 10).',
        '4x = 3x + 25 gives x = 25.',
        'Compute the exterior angle 4x = 4 × 25 = 100°.',
      ],
      conceptExplanation: 'Solving 4x = 3x + 25 yields x = 25, so the exterior angle is 4(25) = 100° (and interior ∠A = 80°).',
      workedSolution: '4x = 3x + 25 → x = 25. Exterior angle = 4(25) = 100°.',
    },
    {
      id: 'ead-adv-3',
      conceptId: 'exterior-angle-theorem',
      rewardConceptId: 'missing-angles',
      difficulty: 'advanced',
      miniGameId: 'exterior-angle-detective',
      inputMode: 'numeric',
      prompt: 'Side BC is extended past C. If AB = AC (isosceles), and the exterior angle at C is 118°, find vertex angle ∠A.',
      diagram: {
        kind: 'exterior-angle',
        anglesDeg: [56, 62, 62],
        extendRay: 'bc-past-c',
        equalSideTicks: ['ab', 'ca'],
        highlightRole: 'all',
        angleLabels: { a: '?°', b: '', c: '', exterior: '118°' },
      },
      correctValue: '56',
      unitSuffix: '°',
      hints: [
        'Step 1: Use straight line at C to find base angle ∠ACB = 180° - 118° = 62°.',
        'Step 2: Because AB = AC, the other base angle ∠B is also 62°.',
        'Step 3: Exterior 118° = ∠A + 62° (or 180° - 124°), so ∠A = 56°.',
      ],
      conceptExplanation: 'Adjacent base angle ∠C = 62° forces ∠B = 62°, leaving ∠A = 118° - 62° = 56°.',
      workedSolution: '∠ACB = 180° - 118° = 62°. Since AB = AC, ∠B = 62°. ∠A = 118° - 62° = 56°.',
    },
  ];
}

// ============================================================================
// Mini-Game C: Isosceles Mystery (`rewardConceptId: 'triangle-properties'`)
// ============================================================================
export function generateIsoscelesMysteryQuestions(
  difficulty: DifficultyTier
): TrianglePropertyQuestion[] {
  if (difficulty === 'beginner') {
    const iso1 = solveIsoscelesAngles({ vertexAngleDeg: 50 }); // 65
    return [
      {
        id: 'iso-beg-1',
        conceptId: 'isosceles-properties',
        rewardConceptId: 'triangle-properties',
        difficulty: 'beginner',
        miniGameId: 'isosceles-mystery',
        inputMode: 'numeric',
        prompt: 'Equal tick marks indicate AB = AC. If ∠A = 50°, find base angle ∠C.',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [50, iso1.baseAngle, iso1.baseAngle],
          equalSideTicks: ['ab', 'ca'],
          equalAngleArcs: ['B', 'C'],
          angleLabels: { a: '50°', b: '', c: '?' },
        },
        correctValue: String(iso1.baseAngle),
        unitSuffix: '°',
        hints: [
          'Property: Equal sides AB and AC sit opposite equal angles ∠C and ∠B.',
          'Set up 50° + 2(∠C) = 180°.',
          '130° ÷ 2 = 65°.',
        ],
        conceptExplanation: 'Opposite equal sides AB = AC give ∠B = ∠C = (180° - 50°) ÷ 2 = 65°.',
        workedSolution: '∠C = (180° - 50°) ÷ 2 = 65°.',
      },
      {
        id: 'iso-beg-2',
        conceptId: 'isosceles-properties',
        rewardConceptId: 'triangle-properties',
        difficulty: 'beginner',
        miniGameId: 'isosceles-mystery',
        inputMode: 'numeric',
        prompt: 'In △ABC, explicit angle measurements show ∠B = 54° and ∠C = 54°. If AB = 9.5 cm, what is the length of AC (in cm)?',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [72, 54, 54],
          equalAngleArcs: ['B', 'C'],
          angleLabels: { a: '', b: '54°', c: '54°' },
          sideLabels: { ab: '9.5 cm', ca: '? cm' },
        },
        correctValue: '9.5',
        unitSuffix: ' cm',
        hints: [
          'Converse Property: Equal interior angles have equal opposite sides!',
          '∠B (54°) is opposite AC, and ∠C (54°) is opposite AB.',
          'Since ∠B = ∠C, AC = AB = 9.5 cm.',
        ],
        conceptExplanation: 'By the Converse of the Isosceles Triangle Theorem, ∠B = ∠C forces opposite sides AC = AB = 9.5 cm.',
        workedSolution: '∠B = ∠C = 54° ⇒ opposite sides AC and AB are equal, so AC = 9.5 cm.',
      },
      {
        id: 'iso-beg-3',
        conceptId: 'equilateral-properties',
        rewardConceptId: 'triangle-properties',
        difficulty: 'beginner',
        miniGameId: 'isosceles-mystery',
        inputMode: 'multiple-choice',
        prompt: 'Why is an equilateral triangle ALWAYS also considered an isosceles triangle?',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [60, 60, 60],
          equalSideTicks: ['ab', 'bc', 'ca'],
          angleLabels: { a: '60°', b: '60°', c: '60°' },
        },
        choices: [
          { value: 'at-least-two', label: 'Because it has at least two equal sides (and equal base angles)' },
          { value: 'right-angle', label: 'Because it contains a 90° angle' },
          { value: 'not-isosceles', label: 'It is NOT isosceles — equilateral triangles have no equal sides' },
          { value: 'sum-360', label: 'Because its angles sum to 360°' },
        ],
        correctValue: 'at-least-two',
        hints: [
          'Think about the inclusive mathematical definition of isosceles.',
          'An isosceles triangle has AT LEAST two equal sides.',
          'Having 3 equal sides automatically satisfies having at least 2 equal sides!',
        ],
        conceptExplanation: 'Every equilateral triangle has three equal sides (so at least two equal sides), making it a special case of isosceles.',
        workedSolution: '3 equal sides ≥ 2 equal sides, so all equilateral triangles satisfy the inclusive isosceles property.',
      },
    ];
  }

  if (difficulty === 'intermediate') {
    const isoVertex = solveIsoscelesAngles({ baseAngleDeg: 68 }); // 44
    return [
      {
        id: 'iso-int-1',
        conceptId: 'isosceles-properties',
        rewardConceptId: 'triangle-properties',
        difficulty: 'intermediate',
        miniGameId: 'isosceles-mystery',
        inputMode: 'numeric',
        prompt: 'Rotated △ABC has equal tick marks on BC and CA (BC = CA). If ∠A = 68°, find ∠C.',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [68, 68, isoVertex.vertexAngle],
          equalSideTicks: ['bc', 'ca'],
          rotationDeg: 35,
          angleLabels: { a: '68°', b: '', c: '?' },
        },
        correctValue: String(isoVertex.vertexAngle),
        unitSuffix: '°',
        misconceptionHints: [
          {
            triggerValue: '68',
            message: 'Look carefully at which two sides have ticks! BC = CA means opposite angles ∠A and ∠B are equal (68°), while ∠C is the vertex angle.',
          },
        ],
        hints: [
          'Check WHICH sides have tick marks: BC and CA are equal (they meet at vertex C!).',
          'Angles opposite BC and CA are ∠A and ∠B, so ∠B = ∠A = 68°.',
          `Subtract both from 180°: ∠C = 180° - (68° + 68°) = ${isoVertex.vertexAngle}°.`,
        ],
        conceptExplanation: `Because BC = CA, ∠C is the vertex angle and ∠A = ∠B = 68°, leaving ∠C = ${isoVertex.vertexAngle}°.`,
        workedSolution: `BC = CA ⇒ ∠B = ∠A = 68°. ∠C = 180° - 2(68°) = ${isoVertex.vertexAngle}°.`,
      },
      {
        id: 'iso-int-2',
        conceptId: 'isosceles-properties',
        rewardConceptId: 'triangle-properties',
        difficulty: 'intermediate',
        miniGameId: 'isosceles-mystery',
        inputMode: 'numeric',
        prompt: 'In schematic △ABC, ∠A = 60° and ∠B = 60°. Given side AB = 7.4 m, what is the length of side BC (in m)?',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [60, 60, 60],
          notToScale: true,
          angleLabels: { a: '60°', b: '60°', c: '' },
          sideLabels: { ab: '7.4 m', bc: '? m' },
        },
        correctValue: '7.4',
        unitSuffix: ' m',
        hints: [
          'First find ∠C using the 180° angle sum: 180° - 60° - 60° = 60°.',
          'All three angles are 60°, so △ABC is equiangular and therefore equilateral!',
          'All three sides must equal 7.4 m.',
        ],
        conceptExplanation: 'Two 60° angles force the third angle to be 60°, making the triangle equilateral so BC = AB = 7.4 m.',
        workedSolution: '∠C = 180° - 120° = 60°. All angles 60° ⇒ equilateral ⇒ BC = 7.4 m.',
      },
      {
        id: 'iso-int-3',
        conceptId: 'isosceles-properties',
        rewardConceptId: 'triangle-properties',
        difficulty: 'intermediate',
        miniGameId: 'isosceles-mystery',
        inputMode: 'numeric',
        prompt: 'In △ABC, AB = AC and ∠A = (2x)° while each base angle is (3x + 10)°. Solve for x.',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [45, 67.5, 67.5],
          equalSideTicks: ['ab', 'ca'],
          notToScale: true,
          angleLabels: { a: '2x°', b: '(3x+10)°', c: '' },
        },
        correctValue: '20',
        hints: [
          'Because AB = AC, BOTH ∠B and ∠C equal (3x + 10)°.',
          'Sum all three: 2x + (3x + 10) + (3x + 10) = 180 → 8x + 20 = 180.',
          '8x = 160 → x = 20.',
        ],
        conceptExplanation: 'Including BOTH equal base angles gives 8x + 20 = 180, so x = 20 (angles 40°, 70°, 70°).',
        workedSolution: '2x + 2(3x + 10) = 180 → 8x + 20 = 180 → 8x = 160 → x = 20.',
      },
    ];
  }

  // Advanced
  return [
    {
      id: 'iso-adv-1',
      conceptId: 'isosceles-properties',
      rewardConceptId: 'triangle-properties',
      difficulty: 'advanced',
      miniGameId: 'isosceles-mystery',
      inputMode: 'numeric',
      prompt: 'Given BC = CA (single ticks), ∠A = 65°, and side BC is extended past C. What is the exterior angle at C?',
      diagram: {
        kind: 'exterior-angle',
        anglesDeg: [65, 65, 50],
        extendRay: 'bc-past-c',
        equalSideTicks: ['bc', 'ca'],
        highlightRole: 'exterior',
        angleLabels: { a: '65°', b: '', c: '', exterior: '?°' },
      },
      correctValue: '130',
      unitSuffix: '°',
      hints: [
        'BC = CA means opposite angles ∠A and ∠B are both 65°.',
        'Note that ∠A and ∠B are the two REMOTE interior angles for the exterior angle at C!',
        'Exterior angle at C = 65° + 65° = 130°.',
      ],
      conceptExplanation: 'BC = CA forces ∠B = ∠A = 65°, and by the Exterior Angle Theorem the exterior angle at C equals 65° + 65° = 130°.',
      workedSolution: '∠B = ∠A = 65°. Exterior at C = ∠A + ∠B = 130°.',
    },
    {
      id: 'iso-adv-2',
      conceptId: 'isosceles-properties',
      rewardConceptId: 'triangle-properties',
      difficulty: 'advanced',
      miniGameId: 'isosceles-mystery',
      inputMode: 'numeric',
      prompt: 'In schematic △ABC (Not Drawn to Scale), ∠B = ∠C, AB = 3x + 2, and AC = 2x + 9. Find the actual length of AC.',
      diagram: {
        kind: 'interior-angles',
        anglesDeg: [46, 67, 67],
        equalAngleArcs: ['B', 'C'],
        notToScale: true,
        angleLabels: { a: '', b: '●', c: '●' },
        sideLabels: { ab: '3x + 2', ca: '2x + 9' },
      },
      correctValue: '23',
      misconceptionHints: [
        {
          triggerValue: '7',
          message: '7 is x! Substitute x = 7 back into AC = 2x + 9 = 2(7) + 9 = 23.',
        },
      ],
      hints: [
        'Since ∠B = ∠C, opposite sides AB and AC are equal: 3x + 2 = 2x + 9.',
        'Subtract 2x and 2: x = 7.',
        'Substitute x = 7: AC = 2(7) + 9 = 23.',
      ],
      conceptExplanation: 'Equal opposite angles force 3x + 2 = 2x + 9 (x = 7), giving AB = AC = 23.',
      workedSolution: '3x + 2 = 2x + 9 → x = 7 → AC = 2(7) + 9 = 23.',
    },
  ];
}

// ============================================================================
// Mini-Game D: Triangle Builder (`activityType: 'geometric-construction'`)
// ============================================================================
export function generateTriangleBuilderQuestions(
  difficulty: DifficultyTier
): TrianglePropertyQuestion[] {
  if (difficulty === 'beginner') {
    return [
      {
        id: 'tb-beg-1',
        conceptId: 'triangle-inequality',
        rewardConceptId: 'triangle-inequality',
        difficulty: 'beginner',
        miniGameId: 'triangle-builder',
        inputMode: 'multiple-choice',
        prompt: 'Which side-length triplet forms a VALID non-degenerate triangle?',
        diagram: {
          kind: 'triangle-sides',
          sideAB: 3,
          sideBC: 7,
          sideCA: 4,
          labels: { ab: 'Test', bc: 'Compare', ca: 'Pairs' },
          caption: 'Check the two shorter sides against the longest side.',
        },
        choices: [
          { value: '3-4-7', label: '3 cm, 4 cm, 7 cm' },
          { value: '2-5-8', label: '2 cm, 5 cm, 8 cm' },
          { value: '4-6-9', label: '4 cm, 6 cm, 9 cm' },
          { value: '5-5-10', label: '5 cm, 5 cm, 10 cm' },
        ],
        correctValue: '4-6-9',
        misconceptionHints: [
          {
            triggerValue: '3-4-7',
            message: '3 + 4 = 7 equals the third side, collapsing into a flat line (degenerate). Strict > is required!',
          },
          {
            triggerValue: '5-5-10',
            message: '5 + 5 = 10 collapses flat into a line segment, not a triangle.',
          },
        ],
        hints: [
          'Add the two shorter lengths and check if the sum is STRICTLY GREATER (>) than the longest side.',
          '3 + 4 = 7 (equal), 2 + 5 = 7 < 8 (too short), 5 + 5 = 10 (equal).',
          'Only 4 + 6 = 10 > 9 satisfies the strict triangle inequality.',
        ],
        conceptExplanation: '4 + 6 = 10 > 9 strictly, whereas 3 + 4 = 7 and 5 + 5 = 10 are degenerate boundaries.',
        workedSolution: '4 + 6 = 10 > 9 is the only triplet satisfying strict a + b > c.',
      },
      {
        id: 'tb-beg-2',
        conceptId: 'triangle-inequality',
        rewardConceptId: 'triangle-inequality',
        difficulty: 'beginner',
        miniGameId: 'triangle-builder',
        inputMode: 'side-lengths-build',
        prompt: 'Fixed sides are a = 4 u and b = 5 u. Adjust side c so the three segments form a VALID non-degenerate triangle, then click Check Triangle Build.',
        diagram: {
          kind: 'triangle-sides',
          sideAB: 4,
          sideBC: 5,
          sideCA: 9,
          labels: { ab: '4 u', bc: '5 u', ca: 'c' },
        },
        sideBuildConstraints: {
          fixedA: 4,
          fixedB: 5,
          minSide: 1,
          maxSide: 12,
          step: 1,
          unitLabel: 'u',
        },
        correctValue: 'valid-build',
        hints: [
          'Property: |4 - 5| < c < 4 + 5.',
          'Side c must be strictly between 1 and 9 (so c cannot be 1 or 9!).',
          'Try setting c = 6, 7, or 8, then check.',
        ],
        conceptExplanation: 'Any side c strictly inside 1 < c < 9 makes all three triangle inequalities pass.',
        workedSolution: '|4 - 5| < c < 4 + 5 ⇒ 1 < c < 9 (for example, c = 6 u).',
      },
      {
        id: 'tb-beg-3',
        conceptId: 'triangle-inequality',
        rewardConceptId: 'triangle-inequality',
        difficulty: 'beginner',
        miniGameId: 'triangle-builder',
        inputMode: 'multiple-choice',
        prompt: 'Which inequality fails for side lengths a = 3, b = 5, and c = 10?',
        diagram: {
          kind: 'triangle-sides',
          sideAB: 3,
          sideBC: 10,
          sideCA: 5,
          labels: { ab: 'a = 3', bc: 'c = 10', ca: 'b = 5' },
        },
        choices: [
          { value: 'ab-gt-c', label: 'a + b > c  (since 3 + 5 = 8 is NOT > 10)' },
          { value: 'ac-gt-b', label: 'a + c > b' },
          { value: 'bc-gt-a', label: 'b + c > a' },
          { value: 'all-pass', label: 'None fail — it is valid' },
        ],
        correctValue: 'ab-gt-c',
        hints: [
          'Test each sum: 3 + 5 vs 10, 3 + 10 vs 5, and 5 + 10 vs 3.',
          '3 + 5 = 8, which is smaller than 10.',
          'Therefore a + b > c is violated.',
        ],
        conceptExplanation: 'Because 3 + 5 = 8 < 10, segments a and b cannot bridge across c = 10.',
        workedSolution: 'a + b = 3 + 5 = 8 < 10, so a + b > c fails.',
      },
    ];
  }

  if (difficulty === 'intermediate') {
    const interval = computeValidThirdSideInterval(4, 7); // 3 < c < 11
    return [
      {
        id: 'tb-int-1',
        conceptId: 'triangle-inequality',
        rewardConceptId: 'triangle-inequality',
        difficulty: 'intermediate',
        miniGameId: 'triangle-builder',
        inputMode: 'interval',
        prompt: 'Two sides of a triangle measure 4 cm and 7 cm. Enter the strict valid interval for the third side c (for example: 2 < c < 9).',
        diagram: {
          kind: 'triangle-sides',
          sideAB: 4,
          sideBC: 7,
          sideCA: 6,
          labels: { ab: '4 cm', bc: '7 cm', ca: 'c' },
          notToScale: true,
        },
        expectedInterval: {
          minExclusive: interval.minExclusive,
          maxExclusive: interval.maxExclusive,
        },
        correctValue: interval.formattedInterval,
        hints: [
          'Property: |a - b| < c < a + b.',
          'Lower bound: |7 - 4| = 3. Upper bound: 4 + 7 = 11.',
          'Write the strict interval using < signs: 3 < c < 11.',
        ],
        conceptExplanation: 'The third side c must exceed the difference (7 - 4 = 3) and stay below the sum (4 + 7 = 11).',
        workedSolution: '|4 - 7| < c < 4 + 7 → 3 < c < 11.',
      },
      {
        id: 'tb-int-2',
        conceptId: 'triangle-inequality',
        rewardConceptId: 'triangle-inequality',
        difficulty: 'intermediate',
        miniGameId: 'triangle-builder',
        inputMode: 'multi-select-integers',
        prompt: 'Two sides are 3 u and 6 u. Select ALL integer lengths from the list that can form a valid third side c.',
        diagram: {
          kind: 'triangle-sides',
          sideAB: 3,
          sideBC: 6,
          sideCA: 5,
          labels: { ab: '3 u', bc: '6 u', ca: 'c' },
          notToScale: true,
        },
        integerOptions: [2, 3, 4, 6, 8, 9, 10],
        correctValue: '4,6,8',
        hints: [
          'Compute the strict interval: |6 - 3| < c < 6 + 3, so 3 < c < 9.',
          'Boundary values 3 and 9 create degenerate flat lines and are NOT valid!',
          'Choose integers strictly between 3 and 9: 4, 6, and 8.',
        ],
        conceptExplanation: 'Since 3 < c < 9 strictly, 4, 6, and 8 are valid while 3 and 9 are degenerate boundaries.',
        workedSolution: '|3 - 6| < c < 3 + 6 ⇒ 3 < c < 9. Valid options: 4, 6, 8.',
      },
      {
        id: 'tb-int-3',
        conceptId: 'triangle-inequality',
        rewardConceptId: 'triangle-inequality',
        difficulty: 'intermediate',
        miniGameId: 'triangle-builder',
        inputMode: 'side-lengths-build',
        prompt: 'Keep side a = 5 u and adjust sides b and c to construct a valid ISOSCELES (two equal sides) triangle.',
        diagram: {
          kind: 'triangle-sides',
          sideAB: 5,
          sideBC: 5,
          sideCA: 6,
          labels: { ab: 'a = 5', bc: 'b', ca: 'c' },
        },
        sideBuildConstraints: {
          fixedA: 5,
          minSide: 2,
          maxSide: 12,
          step: 1,
          requireIsosceles: true,
          unitLabel: 'u',
        },
        correctValue: 'valid-isosceles-build',
        hints: [
          'You need two equal sides AND all three triangle inequalities satisfied.',
          'Example: if a = 5 and b = 5, then c can be any length in 0 < c < 10.',
          'Or set b = c = 7 so 5 + 7 > 7 and 7 + 7 > 5.',
        ],
        conceptExplanation: 'Any isosceles combination passing strict triangle inequality closes into a valid isosceles triangle.',
        workedSolution: 'For example, a = 5, b = 5, c = 6 (5 + 5 > 6) or a = 5, b = 6, c = 6.',
      },
    ];
  }

  // Advanced
  const advInt = computeValidThirdSideInterval(9, 14); // 5 < c < 23
  return [
    {
      id: 'tb-adv-1',
      conceptId: 'triangle-inequality',
      rewardConceptId: 'triangle-inequality',
      difficulty: 'advanced',
      miniGameId: 'triangle-builder',
      inputMode: 'numeric',
      prompt: 'An isosceles triangle has sides of length 4 cm and 10 cm. What MUST the third side length be (in cm)?',
      diagram: {
        kind: 'triangle-sides',
        sideAB: 10,
        sideBC: 4,
        sideCA: 10,
        notToScale: true,
        labels: { ab: '10 cm?', bc: '4 cm', ca: '10 cm?' },
      },
      correctValue: '10',
      unitSuffix: ' cm',
      misconceptionHints: [
        {
          triggerValue: '4',
          message: 'Test (4, 4, 10): 4 + 4 = 8 < 10! That fails the triangle inequality, so the third side CANNOT be 4.',
        },
      ],
      hints: [
        'Since the triangle is isosceles, the third side must be either 4 cm or 10 cm.',
        'Check (4, 4, 10): 4 + 4 = 8 < 10 (impossible!).',
        'Check (4, 10, 10): 4 + 10 = 14 > 10 (valid!). So it must be 10 cm.',
      ],
      conceptExplanation: 'Triangle inequality rules out 4 cm (since 4 + 4 < 10), uniquely forcing the third side to be 10 cm.',
      workedSolution: '4 + 4 = 8 < 10 (invalid). 4 + 10 = 14 > 10 (valid) ⇒ third side = 10 cm.',
    },
    {
      id: 'tb-adv-2',
      conceptId: 'triangle-inequality',
      rewardConceptId: 'triangle-inequality',
      difficulty: 'advanced',
      miniGameId: 'triangle-builder',
      inputMode: 'numeric',
      prompt: 'Two sides are 9 m and 14 m. How many DIFFERENT INTEGER values are possible for the third side c?',
      diagram: {
        kind: 'triangle-sides',
        sideAB: 9,
        sideBC: 14,
        sideCA: 12,
        notToScale: true,
        labels: { ab: '9 m', bc: '14 m', ca: 'c' },
      },
      correctValue: String(advInt.integerCandidates.length), // 6..22 -> 17 integers
      misconceptionHints: [
        {
          triggerValue: '19',
          message: 'Be careful not to include the boundary numbers 5 and 23 — strict inequality allows 6 through 22 (17 values).',
        },
      ],
      hints: [
        'Find the strict interval first: |14 - 9| < c < 14 + 9 → 5 < c < 23.',
        'Smallest integer is 6; largest integer is 22.',
        'Count integers from 6 to 22 inclusive: 22 - 6 + 1 = 17.',
      ],
      conceptExplanation: `From 5 < c < 23, the valid integers are 6 through 22, which gives ${advInt.integerCandidates.length} integers.`,
      workedSolution: '5 < c < 23 ⇒ integers 6..22 ⇒ 22 - 6 + 1 = 17 possible integers.',
    },
    {
      id: 'tb-adv-3',
      conceptId: 'triangle-inequality',
      rewardConceptId: 'triangle-inequality',
      difficulty: 'advanced',
      miniGameId: 'triangle-builder',
      inputMode: 'side-lengths-build',
      prompt: 'Keep side a = 8 u and adjust sides b and c to build a valid SCALENE triangle (all 3 sides different).',
      diagram: {
        kind: 'triangle-sides',
        sideAB: 8,
        sideBC: 6,
        sideCA: 9,
        labels: { ab: 'a = 8', bc: 'b', ca: 'c' },
      },
      sideBuildConstraints: {
        fixedA: 8,
        minSide: 3,
        maxSide: 12,
        step: 1,
        requireScalene: true,
        unitLabel: 'u',
      },
      correctValue: 'valid-scalene-build',
      hints: [
        'Choose b ≠ 8 and c ≠ 8 with b ≠ c.',
        'Verify that the two shortest sides add up to strictly more than the longest side.',
        'For example: a = 8, b = 5, c = 6 (5 + 6 = 11 > 8).',
      ],
      conceptExplanation: 'Any triplet of three distinct sides satisfying strict triangle inequality forms a valid scalene triangle.',
      workedSolution: 'Example: a = 8, b = 5, c = 6 (all distinct, and 5 + 6 > 8).',
    },
  ];
}

// ============================================================================
// Mini-Game E: Side–Angle Detective (`rewardConceptId: 'triangle-properties'`)
// ============================================================================
export function generateSideAngleDetectiveQuestions(
  difficulty: DifficultyTier
): TrianglePropertyQuestion[] {
  if (difficulty === 'beginner') {
    return [
      {
        id: 'sad-beg-1',
        conceptId: 'side-angle-relationships',
        rewardConceptId: 'triangle-properties',
        difficulty: 'beginner',
        miniGameId: 'side-angle-detective',
        inputMode: 'multiple-choice',
        prompt: 'In △ABC, side lengths are AB = 5 cm, BC = 9 cm, and CA = 7 cm. Which interior angle is the SMALLEST?',
        diagram: {
          kind: 'triangle-sides',
          sideAB: 5,
          sideBC: 9,
          sideCA: 7,
          labels: { ab: '5 cm', bc: '9 cm', ca: '7 cm' },
        },
        choices: [
          { value: 'A', label: '∠A (opposite BC)' },
          { value: 'B', label: '∠B (opposite CA)' },
          { value: 'C', label: '∠C (opposite AB)' },
          { value: 'none', label: 'Cannot be determined' },
        ],
        correctValue: 'C',
        misconceptionHints: [
          {
            triggerValue: 'A',
            message: '∠A touches AB, so AB is adjacent to ∠A. Look directly ACROSS from the shortest side AB (5 cm) to find ∠C!',
          },
        ],
        hints: [
          'Property: The smallest angle is opposite the shortest side.',
          'The shortest side is AB = 5 cm.',
          'The vertex across from AB is C, so ∠C is smallest.',
        ],
        conceptExplanation: 'Opposite the shortest side AB (5 cm) sits the smallest interior angle, ∠C.',
        workedSolution: 'Shortest side AB = 5 cm ⇒ opposite vertex is C ⇒ ∠C is smallest.',
      },
      {
        id: 'sad-beg-2',
        conceptId: 'side-angle-relationships',
        rewardConceptId: 'triangle-properties',
        difficulty: 'beginner',
        miniGameId: 'side-angle-detective',
        inputMode: 'multiple-choice',
        prompt: 'In △ABC, ∠A = 32°, ∠B = 98°, and ∠C = 50°. Which side is the LONGEST?',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [32, 98, 50],
          angleLabels: { a: '32°', b: '98°', c: '50°' },
        },
        choices: [
          { value: 'AB', label: 'Side AB' },
          { value: 'BC', label: 'Side BC' },
          { value: 'CA', label: 'Side CA' },
          { value: 'equal', label: 'All sides are equal' },
        ],
        correctValue: 'CA',
        misconceptionHints: [
          {
            triggerValue: 'AB',
            message: 'Side AB touches ∠B (98°). The side OPPOSITE ∠B is the side joining A and C: side CA!',
          },
        ],
        hints: [
          'Find the largest angle first: ∠B = 98°.',
          'Look directly across from vertex B.',
          'The segment connecting the other two letters (C and A) is CA.',
        ],
        conceptExplanation: 'Largest angle ∠B (98°) sits opposite side CA, making CA the longest side.',
        workedSolution: 'Largest angle = ∠B (98°) ⇒ opposite side CA is longest.',
      },
      {
        id: 'sad-beg-3',
        conceptId: 'side-angle-relationships',
        rewardConceptId: 'triangle-properties',
        difficulty: 'beginner',
        miniGameId: 'side-angle-detective',
        inputMode: 'multiple-choice',
        prompt: 'In △ABC, AB = 8 u, BC = 8 u, and CA = 5 u. Which two angles MUST be equal?',
        diagram: {
          kind: 'triangle-sides',
          sideAB: 8,
          sideBC: 8,
          sideCA: 5,
          labels: { ab: '8 u', bc: '8 u', ca: '5 u' },
        },
        choices: [
          { value: 'A-C', label: '∠A and ∠C (opposite BC and AB)' },
          { value: 'A-B', label: '∠A and ∠B' },
          { value: 'B-C', label: '∠B and ∠C' },
          { value: 'all', label: 'All three angles are equal' },
        ],
        correctValue: 'A-C',
        hints: [
          'Opposite AB (8 u) is ∠C; opposite BC (8 u) is ∠A.',
          'Equal sides always have equal opposite angles.',
          'Therefore ∠A = ∠C.',
        ],
        conceptExplanation: 'Equal sides AB and BC face opposite angles ∠C and ∠A, so ∠A = ∠C.',
        workedSolution: 'AB = BC = 8 u ⇒ opposite angles ∠C = ∠A.',
      },
    ];
  }

  if (difficulty === 'intermediate') {
    return [
      {
        id: 'sad-int-1',
        conceptId: 'side-angle-relationships',
        rewardConceptId: 'triangle-properties',
        difficulty: 'intermediate',
        miniGameId: 'side-angle-detective',
        inputMode: 'multiple-choice',
        prompt: 'In △ABC, AB = 6 cm, BC = 10 cm, and CA = 8 cm. Order the INTERIOR ANGLES from LARGEST to SMALLEST.',
        diagram: {
          kind: 'triangle-sides',
          sideAB: 6,
          sideBC: 10,
          sideCA: 8,
          labels: { ab: '6 cm', bc: '10 cm', ca: '8 cm' },
        },
        choices: [
          { value: 'A-B-C', label: '∠A > ∠B > ∠C' },
          { value: 'C-B-A', label: '∠C > ∠B > ∠A' },
          { value: 'B-C-A', label: '∠B > ∠C > ∠A' },
          { value: 'A-C-B', label: '∠A > ∠C > ∠B' },
        ],
        correctValue: 'A-B-C',
        hints: [
          'First order the sides longest to shortest: BC (10) > CA (8) > AB (6).',
          'Match each side to its opposite angle: BC ↔ ∠A, CA ↔ ∠B, AB ↔ ∠C.',
          'Therefore ∠A > ∠B > ∠C.',
        ],
        conceptExplanation: 'Side order BC > CA > AB directly produces opposite-angle order ∠A > ∠B > ∠C.',
        workedSolution: 'BC (10) > CA (8) > AB (6) ⇒ ∠A > ∠B > ∠C.',
      },
      {
        id: 'sad-int-2',
        conceptId: 'side-angle-relationships',
        rewardConceptId: 'triangle-properties',
        difficulty: 'intermediate',
        miniGameId: 'side-angle-detective',
        inputMode: 'multiple-choice',
        prompt: 'In △ABC, ∠A = 44° and ∠B = 72° (∠C is unlabelled). Order the SIDES from SHORTEST to LONGEST.',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [44, 72, 64],
          angleLabels: { a: '44°', b: '72°', c: '?' },
        },
        choices: [
          { value: 'BC-AB-CA', label: 'BC < AB < CA' },
          { value: 'AB-BC-CA', label: 'AB < BC < CA' },
          { value: 'BC-CA-AB', label: 'BC < CA < AB' },
          { value: 'CA-AB-BC', label: 'CA < AB < BC' },
        ],
        correctValue: 'BC-AB-CA',
        hints: [
          'First find the missing angle: ∠C = 180° - (44° + 72°) = 64°.',
          'Order angles smallest to largest: ∠A (44°) < ∠C (64°) < ∠B (72°).',
          'Match opposite sides: BC < AB < CA.',
        ],
        conceptExplanation: 'Since ∠C = 64°, ∠A < ∠C < ∠B forces opposite sides BC < AB < CA.',
        workedSolution: '∠C = 64°. Angles 44° < 64° < 72° (∠A < ∠C < ∠B) ⇒ BC < AB < CA.',
      },
      {
        id: 'sad-int-3',
        conceptId: 'side-angle-relationships',
        rewardConceptId: 'triangle-properties',
        difficulty: 'intermediate',
        miniGameId: 'side-angle-detective',
        inputMode: 'multiple-choice',
        prompt: 'In △ABC, AB = 9 u, BC = 9 u, and CA = 13 u. Which relationship describes the angles accurately (handling the equal tie)?',
        diagram: {
          kind: 'triangle-sides',
          sideAB: 9,
          sideBC: 9,
          sideCA: 13,
          labels: { ab: '9 u', bc: '9 u', ca: '13 u' },
        },
        choices: [
          { value: 'B-gt-AeqC', label: '∠B > ∠A = ∠C' },
          { value: 'A-gt-BeqC', label: '∠A > ∠B = ∠C' },
          { value: 'B-gt-A-gt-C', label: '∠B > ∠A > ∠C (no ties)' },
          { value: 'all-eq', label: '∠A = ∠B = ∠C' },
        ],
        correctValue: 'B-gt-AeqC',
        hints: [
          'Longest side CA = 13 u sits opposite ∠B.',
          'Equal sides AB = BC = 9 u sit opposite ∠C and ∠A.',
          'So ∠B is strictly largest, while ∠A = ∠C tie!',
        ],
        conceptExplanation: 'CA (13) > AB = BC (9) gives ∠B > ∠A = ∠C.',
        workedSolution: 'CA > AB = BC ⇒ opposite angles obey ∠B > ∠A = ∠C.',
      },
    ];
  }

  // Advanced
  return [
    {
      id: 'sad-adv-1',
      conceptId: 'side-angle-relationships',
      rewardConceptId: 'triangle-properties',
      difficulty: 'advanced',
      miniGameId: 'side-angle-detective',
      inputMode: 'multiple-choice',
      prompt: 'Side BC is extended past C forming exterior angle 132°. Inside, ∠B = 66°. Compare the lengths of AB, BC, and CA.',
      diagram: {
        kind: 'exterior-angle',
        anglesDeg: [66, 66, 48],
        extendRay: 'bc-past-c',
        highlightRole: 'all',
        angleLabels: { a: '', b: '66°', c: '', exterior: '132°' },
      },
      choices: [
        { value: 'BCeqCA-gt-AB', label: 'BC = CA > AB' },
        { value: 'ABeqCA-gt-BC', label: 'AB = CA > BC' },
        { value: 'AB-gt-BC-gt-CA', label: 'AB > BC > CA' },
        { value: 'BC-gt-CA-gt-AB', label: 'BC > CA > AB' },
      ],
      correctValue: 'BCeqCA-gt-AB',
      hints: [
        'Find all 3 angles first: ∠A = 132° - 66° = 66°, and ∠C = 180° - 132° = 48°.',
        'Angles are ∠A = 66°, ∠B = 66°, ∠C = 48°, so ∠A = ∠B > ∠C.',
        'Opposite sides match: BC = CA > AB.',
      ],
      conceptExplanation: 'Finding ∠A = 66° and ∠C = 48° reveals ∠A = ∠B > ∠C, which forces opposite sides BC = CA > AB.',
      workedSolution: '∠A = 132° - 66° = 66°, ∠C = 48°. ∠A = ∠B > ∠C ⇒ BC = CA > AB.',
    },
    {
      id: 'sad-adv-2',
      conceptId: 'side-angle-relationships',
      rewardConceptId: 'triangle-properties',
      difficulty: 'advanced',
      miniGameId: 'side-angle-detective',
      inputMode: 'multiple-choice',
      prompt: 'In schematic △ABC, ∠A = (x + 20)°, ∠B = (x + 10)°, and ∠C = x°. Which side is the SHORTEST?',
      diagram: {
        kind: 'interior-angles',
        anglesDeg: [70, 60, 50],
        notToScale: true,
        angleLabels: { a: '(x+20)°', b: '(x+10)°', c: 'x°' },
      },
      choices: [
        { value: 'AB', label: 'Side AB (opposite ∠C)' },
        { value: 'BC', label: 'Side BC (opposite ∠A)' },
        { value: 'CA', label: 'Side CA (opposite ∠B)' },
        { value: 'all', label: 'All sides are equal' },
      ],
      correctValue: 'AB',
      hints: [
        'You do not even need x (though 3x + 30 = 180 gives x = 50)! Compare x, x + 10, and x + 20.',
        '∠C = x° is clearly the smallest angle (50° < 60° < 70°).',
        'The side opposite ∠C is AB.',
      ],
      conceptExplanation: '∠C = 50° is the smallest interior angle, so its opposite side AB is shortest.',
      workedSolution: '3x + 30 = 180 ⇒ x = 50°. ∠C (50°) < ∠B (60°) < ∠A (70°) ⇒ AB is shortest.',
    },
  ];
}

// ============================================================================
// Mini-Game F: Geometry Puzzle Lab (`multi-step`, guided step-by-step)
// ============================================================================
export function generateGeometryPuzzleLabQuestions(
  difficulty: DifficultyTier
): TrianglePropertyQuestion[] {
  if (difficulty === 'beginner') {
    return [
      {
        id: 'gpl-beg-1',
        conceptId: 'combined-triangle-reasoning',
        rewardConceptId: 'triangle-properties',
        difficulty: 'beginner',
        miniGameId: 'geometry-puzzle-lab',
        inputMode: 'multi-step',
        prompt: 'Two-Step Puzzle: Side BC is extended past C forming exterior angle 125°. Given ∠A = 70°, find ∠B step by step.',
        diagram: {
          kind: 'exterior-angle',
          anglesDeg: [70, 55, 55],
          extendRay: 'bc-past-c',
          highlightRole: 'all',
          angleLabels: { a: '70°', b: '?°', c: '', exterior: '125°' },
        },
        steps: [
          {
            id: 'gpl-beg-1-s1',
            prompt: 'Step 1: Choose a property to start unlocking the missing interior angle(s):',
            propertyChoices: [
              { value: 'ext-theorem', label: 'Exterior Angle = Sum of Remote Interiors (125° = 70° + ∠B)' },
              { value: 'linear-pair', label: 'Straight Line Linear Pair at C (180° - 125° = ∠ACB)' },
              { value: 'equilateral', label: 'All angles equal 60°' },
            ],
            correctProperty: 'ext-theorem',
            acceptedProperties: ['ext-theorem', 'linear-pair'],
            answerPrompt: 'Compute the angle unlocked by your Step 1 equation (either ∠B directly or adjacent ∠ACB = 55°):',
            inputMode: 'numeric',
            correctValue: '55',
            stepExplanation: 'Both valid paths give 55°! (125° - 70° = 55° directly for ∠B, or 180° - 125° = 55° for ∠ACB).',
          },
          {
            id: 'gpl-beg-1-s2',
            prompt: 'Step 2: Verify the remaining interior angle sum property inside △ABC:',
            propertyChoices: [
              { value: 'angle-sum', label: 'Triangle Interior Angle Sum (∠A + ∠B + ∠C = 180°)' },
              { value: 'inequality', label: 'Triangle Inequality (a + b > c)' },
            ],
            correctProperty: 'angle-sum',
            answerPrompt: 'State the final measure of ∠B (in degrees):',
            inputMode: 'numeric',
            correctValue: '55',
            stepExplanation: '∠A (70°) + ∠B (55°) + ∠C (55°) = 180°, confirming ∠B = 55°.',
          },
        ],
        correctValue: '{"allStepsCorrect":true}',
        hints: [
          'You can either subtract 180° - 125° = 55° for ∠C first, or use 125° = 70° + ∠B directly.',
          'Then verify ∠A + ∠B + ∠C = 70° + 55° + 55° = 180°.',
          'Final answer for ∠B is 55°.',
        ],
        conceptExplanation: 'Both the Exterior Angle Theorem and Linear Pair + 180° Angle Sum confirm ∠B = 55°.',
        workedSolution: '∠B = 125° - 70° = 55° (check: ∠C = 180° - 125° = 55°, 70 + 55 + 55 = 180°).',
      },
    ];
  }

  if (difficulty === 'intermediate') {
    return [
      {
        id: 'gpl-int-1',
        conceptId: 'combined-triangle-reasoning',
        rewardConceptId: 'triangle-properties',
        difficulty: 'intermediate',
        miniGameId: 'geometry-puzzle-lab',
        inputMode: 'multi-step',
        prompt: 'Parallel-Triangle Puzzle: Line DE passes through A parallel to BC. Top-left Z-angle ∠DAB = 48° and right angle ∠EAC = 67°. Find ∠B and ∠BAC.',
        diagram: {
          kind: 'parallel-triangle',
          topLeftAngleDeg: 48,
          topRightAngleDeg: 67,
          labels: {
            topLeft: '48°',
            topRight: '67°',
            apexInterior: '?°',
            leftBase: '∠B',
            rightBase: '∠C',
          },
          highlightLeftZ: true,
          highlightRightZ: true,
        },
        steps: [
          {
            id: 'gpl-int-1-s1',
            prompt: 'Step 1: Which parallel-line rule transfers 48° down to ∠B?',
            propertyChoices: [
              { value: 'alt-interior', label: 'Alternate Interior Angles (Z-pattern on parallel lines)' },
              { value: 'isosceles', label: 'Isosceles Base Angles' },
              { value: 'inequality', label: 'Triangle Inequality Theorem' },
            ],
            correctProperty: 'alt-interior',
            answerPrompt: 'What is ∠B (in degrees)?',
            inputMode: 'numeric',
            correctValue: '48',
            stepExplanation: 'Alternate interior angles on parallel lines DE ∥ BC are equal, so ∠B = 48°.',
          },
          {
            id: 'gpl-int-1-s2',
            prompt: 'Step 2: Now find the top interior triangle angle ∠BAC:',
            propertyChoices: [
              { value: 'angle-sum-or-straight', label: 'Straight Line at A / Triangle Interior Angle Sum (180°)' },
              { value: 'ext-theorem', label: 'Exterior Angle Theorem' },
            ],
            correctProperty: 'angle-sum-or-straight',
            answerPrompt: 'Calculate ∠BAC = 180° - (48° + 67°):',
            inputMode: 'numeric',
            correctValue: '65',
            stepExplanation: '180° - (48° + 67°) = 180° - 115° = 65°.',
          },
        ],
        correctValue: '{"allStepsCorrect":true}',
        hints: [
          'Follow the Z-shape from top-left 48° down to corner B.',
          'Similarly, ∠C = 67° by alternate interior angles (or use the 180° straight line along the top parallel line).',
          '180° - (48° + 67°) = 65°.',
        ],
        conceptExplanation: 'Parallel lines DE ∥ BC transfer base angles up to A, confirming ∠A + ∠B + ∠C = 65° + 48° + 67° = 180°.',
        workedSolution: 'Step 1: ∠B = 48° (alt. interior). Step 2: ∠BAC = 180° - 48° - 67° = 65°.',
      },
      {
        id: 'gpl-int-2',
        conceptId: 'combined-triangle-reasoning',
        rewardConceptId: 'triangle-properties',
        difficulty: 'intermediate',
        miniGameId: 'geometry-puzzle-lab',
        inputMode: 'multi-step',
        prompt: 'Inequality & Range Puzzle: Two sides of △ABC are AB = 5 cm and BC = 9 cm. Find the third side interval and pick the valid integer.',
        diagram: {
          kind: 'triangle-sides',
          sideAB: 5,
          sideBC: 9,
          sideCA: 7,
          notToScale: true,
          labels: { ab: '5 cm', bc: '9 cm', ca: 'c' },
        },
        steps: [
          {
            id: 'gpl-int-2-s1',
            prompt: 'Step 1: Which theorem determines the valid range of third side c?',
            propertyChoices: [
              { value: 'tri-ineq', label: 'Triangle Inequality Theorem (|a - b| < c < a + b)' },
              { value: 'angle-sum', label: 'Interior Angle Sum (180°)' },
            ],
            correctProperty: 'tri-ineq',
            answerPrompt: 'Enter the strict open interval for c (e.g. 4 < c < 14):',
            inputMode: 'interval',
            correctValue: '4 < c < 14',
            stepExplanation: '|9 - 5| = 4 and 5 + 9 = 14, giving strict interval 4 < c < 14.',
          },
          {
            id: 'gpl-int-2-s2',
            prompt: 'Step 2: Apply strict inequality (> and <) to pick a valid integer length for side c:',
            propertyChoices: [
              { value: 'strict', label: 'Strict Inequality Rule (exclude 4 and 14)' },
              { value: 'inclusive', label: 'Equality is allowed' },
            ],
            correctProperty: 'strict',
            answerPrompt: 'Which integer is valid?',
            inputMode: 'multiple-choice',
            choices: [
              { value: '4', label: '4 cm' },
              { value: '11', label: '11 cm' },
              { value: '14', label: '14 cm' },
            ],
            correctValue: '11',
            stepExplanation: '4 and 14 collapse into degenerate flat lines; 11 cm lies strictly inside 4 < c < 14.',
          },
        ],
        correctValue: '{"allStepsCorrect":true}',
        hints: [
          'Lower bound = 9 - 5 = 4; Upper bound = 9 + 5 = 14.',
          'Exclude 4 and 14 because equality collapses flat.',
          '11 cm satisfies 4 < 11 < 14.',
        ],
        conceptExplanation: 'Strict inequality gives 4 < c < 14, making 11 cm valid while 4 cm and 14 cm are degenerate.',
        workedSolution: 'Step 1: 4 < c < 14. Step 2: 11 cm is strictly inside the interval.',
      },
    ];
  }

  // Advanced
  return [
    {
      id: 'gpl-adv-1',
      conceptId: 'combined-triangle-reasoning',
      rewardConceptId: 'triangle-properties',
      difficulty: 'advanced',
      miniGameId: 'geometry-puzzle-lab',
      inputMode: 'multi-step',
      prompt: 'Algebraic Isosceles + Exterior Puzzle: In △ABC, AB = AC, ∠A = (2x)°, and base angle ∠B = (2x + 15)°. Solve for x, then find the exterior angle at C.',
      diagram: {
        kind: 'exterior-angle',
        anglesDeg: [50, 65, 65],
        extendRay: 'bc-past-c',
        equalSideTicks: ['ab', 'ca'],
        notToScale: true,
        highlightRole: 'exterior',
        angleLabels: { a: '2x°', b: '(2x+15)°', c: '', exterior: 'ext°' },
      },
      steps: [
        {
          id: 'gpl-adv-1-s1',
          prompt: 'Step 1: Use Isosceles Properties + 180° Sum to build an equation for x:',
          propertyChoices: [
            { value: 'iso-sum', label: 'Isosceles Equal Base Angles (∠C = ∠B) + 180° Sum' },
            { value: 'alt-int', label: 'Alternate Interior Angles' },
          ],
          correctProperty: 'iso-sum',
          answerPrompt: 'Solve 2x + (2x + 15) + (2x + 15) = 180 for x:',
          inputMode: 'numeric',
          correctValue: '25',
          stepExplanation: '6x + 30 = 180 → 6x = 150 → x = 25.',
        },
        {
          id: 'gpl-adv-1-s2',
          prompt: 'Step 2: Now find the exterior angle at C using ∠A = 50° and ∠B = 65°:',
          propertyChoices: [
            { value: 'ext-or-supp', label: 'Exterior Angle Theorem (∠A + ∠B) or Straight Line (180° - ∠C)' },
            { value: 'tri-ineq', label: 'Triangle Inequality' },
          ],
          correctProperty: 'ext-or-supp',
          answerPrompt: 'Calculate the exterior angle at C (in degrees):',
          inputMode: 'numeric',
          correctValue: '115',
          stepExplanation: '∠A = 2(25) = 50° and ∠B = 2(25) + 15 = 65°, so exterior at C = 50° + 65° = 115°.',
        },
      ],
      correctValue: '{"allStepsCorrect":true}',
      hints: [
        'Don’t forget BOTH base angles ∠B and ∠C are (2x + 15)°!',
        '6x + 30 = 180 gives x = 25, so ∠A = 50° and ∠B = ∠C = 65°.',
        'Exterior angle at C = 50° + 65° = 115° (or 180° - 65° = 115°).',
      ],
      conceptExplanation: 'Combining isosceles base-angle equality (x = 25) with the exterior angle theorem finds ext = 115°.',
      workedSolution: '6x + 30 = 180 → x = 25. ∠A = 50°, ∠B = 65° ⇒ Exterior at C = 115°.',
    },
  ];
}

// ============================================================================
// Stage 3 Challenge Assessment across 3 Difficulty Tiers (`mm-03-challenge`)
// ============================================================================
export function generateTrianglePropertiesChallengeQuestions(
  difficulty: DifficultyTier
): TrianglePropertyQuestion[] {
  if (difficulty === 'beginner') {
    const c1 = solveMissingInteriorAngle(72, 43); // 65
    const ext = solveExteriorAngle({ remoteA: 42, remoteB: 63 }); // 105
    const iso = solveIsoscelesAngles({ vertexAngleDeg: 44 }); // 68
    return [
      {
        id: 'prop-chal-beg-1',
        conceptId: 'interior-angle-sum',
        rewardConceptId: 'triangle-properties',
        difficulty: 'beginner',
        miniGameId: 'properties-challenge',
        inputMode: 'numeric',
        prompt: 'In △ABC, ∠A = 72° and ∠B = 43°. Find ∠C.',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [72, 43, c1],
          angleLabels: { a: '72°', b: '43°', c: '?' },
        },
        correctValue: String(c1),
        unitSuffix: '°',
        hints: [
          'Property: Interior angles sum to 180°.',
          '72° + 43° = 115°.',
          `180° - 115° = ${c1}°.`,
        ],
        conceptExplanation: `Triangle interior angles sum to 180°, giving ∠C = ${c1}°.`,
        workedSolution: `∠C = 180° - (72° + 43°) = ${c1}°.`,
      },
      {
        id: 'prop-chal-beg-2',
        conceptId: 'exterior-angle-theorem',
        rewardConceptId: 'triangle-properties',
        difficulty: 'beginner',
        miniGameId: 'properties-challenge',
        inputMode: 'numeric',
        prompt: 'Side BC is extended past C. Remote angles are ∠A = 42° and ∠B = 63°. Find exterior angle x°.',
        diagram: {
          kind: 'exterior-angle',
          anglesDeg: [42, 63, 75],
          extendRay: 'bc-past-c',
          highlightRole: 'exterior',
          angleLabels: { a: '42°', b: '63°', c: '', exterior: 'x°' },
        },
        correctValue: String(ext.exterior),
        unitSuffix: '°',
        hints: [
          'Property: Exterior Angle Theorem.',
          'Exterior angle equals the sum of the two remote interior angles.',
          `42° + 63° = ${ext.exterior}°.`,
        ],
        conceptExplanation: `Exterior angle x° = 42° + 63° = ${ext.exterior}°.`,
        workedSolution: `x = 42° + 63° = ${ext.exterior}°.`,
      },
      {
        id: 'prop-chal-beg-3',
        conceptId: 'isosceles-properties',
        rewardConceptId: 'triangle-properties',
        difficulty: 'beginner',
        miniGameId: 'properties-challenge',
        inputMode: 'numeric',
        prompt: 'Tick marks show AB = AC and ∠A = 44°. Find base angle ∠B.',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [44, iso.baseAngle, iso.baseAngle],
          equalSideTicks: ['ab', 'ca'],
          angleLabels: { a: '44°', b: '?', c: '' },
        },
        correctValue: String(iso.baseAngle),
        unitSuffix: '°',
        hints: [
          'Property: Equal opposite sides give ∠B = ∠C.',
          '180° - 44° = 136° shared equally between ∠B and ∠C.',
          `136° ÷ 2 = ${iso.baseAngle}°.`,
        ],
        conceptExplanation: `Base angles ∠B and ∠C each equal (180° - 44°) ÷ 2 = ${iso.baseAngle}°.`,
        workedSolution: `∠B = (180° - 44°) ÷ 2 = ${iso.baseAngle}°.`,
      },
      {
        id: 'prop-chal-beg-4',
        conceptId: 'equilateral-properties',
        rewardConceptId: 'triangle-properties',
        difficulty: 'beginner',
        miniGameId: 'properties-challenge',
        inputMode: 'numeric',
        prompt: 'In equilateral △ABC, side AB = 7.5 cm. What is the measure of interior angle ∠C (in degrees)?',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [60, 60, 60],
          equalSideTicks: ['ab', 'bc', 'ca'],
          sideLabels: { ab: '7.5 cm' },
          angleLabels: { a: '', b: '', c: '?' },
        },
        correctValue: '60',
        unitSuffix: '°',
        hints: [
          'Side length does not change interior angles in an equilateral triangle.',
          'All three angles are equal and sum to 180°.',
          '180° ÷ 3 = 60°.',
        ],
        conceptExplanation: 'Regardless of side length, every equilateral triangle has three 60° angles.',
        workedSolution: '180° ÷ 3 = 60°.',
      },
      {
        id: 'prop-chal-beg-5',
        conceptId: 'triangle-inequality',
        rewardConceptId: 'triangle-properties',
        difficulty: 'beginner',
        miniGameId: 'properties-challenge',
        inputMode: 'multiple-choice',
        prompt: 'Can lengths 3 cm, 4 cm, and 7 cm form a non-degenerate triangle?',
        diagram: {
          kind: 'triangle-sides',
          sideAB: 3,
          sideBC: 7,
          sideCA: 4,
          labels: { ab: '3 cm', bc: '7 cm', ca: '4 cm' },
        },
        choices: [
          { value: 'no-degenerate', label: 'No — 3 + 4 = 7 collapses flat (degenerate)' },
          { value: 'yes', label: 'Yes — it makes a valid triangle' },
          { value: 'no-too-long', label: 'No — 3 + 4 is greater than 7' },
          { value: 'unknown', label: 'Need angle measures first' },
        ],
        correctValue: 'no-degenerate',
        hints: [
          'Check 3 + 4 compared to 7.',
          'Strict triangle inequality requires a + b > c, not equal!',
          '3 + 4 = 7 collapses flat into a line segment.',
        ],
        conceptExplanation: '3 + 4 = 7 equals the third side, forming a zero-area degenerate segment.',
        workedSolution: '3 + 4 = 7 (not strictly > 7) ⇒ degenerate, not a triangle.',
      },
      {
        id: 'prop-chal-beg-6',
        conceptId: 'side-angle-relationships',
        rewardConceptId: 'triangle-properties',
        difficulty: 'beginner',
        miniGameId: 'properties-challenge',
        inputMode: 'multiple-choice',
        prompt: 'In △ABC, AB = 5, BC = 12, and CA = 9. Which angle is the LARGEST?',
        diagram: {
          kind: 'triangle-sides',
          sideAB: 5,
          sideBC: 12,
          sideCA: 9,
          labels: { ab: '5', bc: '12', ca: '9' },
        },
        choices: [
          { value: 'A', label: '∠A (opposite BC)' },
          { value: 'B', label: '∠B (opposite CA)' },
          { value: 'C', label: '∠C (opposite AB)' },
        ],
        correctValue: 'A',
        hints: [
          'Find the longest side: BC = 12.',
          'Look opposite BC to find the vertex not on BC.',
          '∠A is opposite BC.',
        ],
        conceptExplanation: 'Longest side BC (12) faces ∠A, making ∠A the largest angle.',
        workedSolution: 'Longest side BC = 12 ⇒ opposite angle ∠A is largest.',
      },
      {
        id: 'prop-chal-beg-7',
        conceptId: 'triangle-inequality',
        rewardConceptId: 'triangle-properties',
        difficulty: 'beginner',
        miniGameId: 'properties-challenge',
        inputMode: 'side-lengths-build',
        prompt: 'Build a valid triangle with fixed sides a = 3 u and b = 6 u by adjusting side c, then click Check Construction.',
        diagram: {
          kind: 'triangle-sides',
          sideAB: 3,
          sideBC: 6,
          sideCA: 9,
          labels: { ab: '3 u', bc: '6 u', ca: 'c' },
        },
        sideBuildConstraints: {
          fixedA: 3,
          fixedB: 6,
          minSide: 1,
          maxSide: 12,
          step: 1,
          unitLabel: 'u',
        },
        correctValue: 'valid-build',
        hints: [
          'Use |6 - 3| < c < 6 + 3 → 3 < c < 9.',
          'Avoid boundaries 3 and 9.',
          'Set c = 5, 6, 7, or 8.',
        ],
        conceptExplanation: 'Any c strictly inside 3 < c < 9 satisfies the triangle inequality.',
        workedSolution: '3 < c < 9 (for example c = 5 u).',
      },
    ];
  }

  if (difficulty === 'intermediate') {
    const ext = solveExteriorAngle({ exterior: 124, remoteA: 56 }); // 68
    const interval = computeValidThirdSideInterval(5, 8); // 3 < c < 13
    return [
      {
        id: 'prop-chal-int-1',
        conceptId: 'interior-angle-sum',
        rewardConceptId: 'triangle-properties',
        difficulty: 'intermediate',
        miniGameId: 'properties-challenge',
        inputMode: 'numeric',
        prompt: 'In △ABC, ∠A = 28° and ∠B = 62°. Find ∠C.',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [28, 62, 90],
          angleLabels: { a: '28°', b: '62°', c: '?' },
        },
        correctValue: '90',
        unitSuffix: '°',
        hints: [
          'Add 28° + 62° = 90°.',
          'Subtract from 180°.',
          '∠C = 90° (a right triangle!).',
        ],
        conceptExplanation: '28° + 62° = 90°, leaving 180° - 90° = 90° for ∠C.',
        workedSolution: '∠C = 180° - (28° + 62°) = 90°.',
      },
      {
        id: 'prop-chal-int-2',
        conceptId: 'exterior-angle-theorem',
        rewardConceptId: 'triangle-properties',
        difficulty: 'intermediate',
        miniGameId: 'properties-challenge',
        inputMode: 'numeric',
        prompt: 'Side BC is extended past C forming exterior angle 124°. If remote angle ∠A = 56°, find ∠B.',
        diagram: {
          kind: 'exterior-angle',
          anglesDeg: [56, 68, 56],
          extendRay: 'bc-past-c',
          highlightRole: 'remote',
          angleLabels: { a: '56°', b: '?°', c: '', exterior: '124°' },
        },
        correctValue: String(ext.missingRemote),
        unitSuffix: '°',
        hints: [
          'Exterior Angle = Remote ∠A + Remote ∠B.',
          '124° = 56° + ∠B.',
          '124° - 56° = 68°.',
        ],
        conceptExplanation: 'Remote angle ∠B = 124° - 56° = 68° (making △ABC isosceles with ∠A = ∠C = 56°!).',
        workedSolution: '∠B = 124° - 56° = 68°.',
      },
      {
        id: 'prop-chal-int-3',
        conceptId: 'isosceles-properties',
        rewardConceptId: 'triangle-properties',
        difficulty: 'intermediate',
        miniGameId: 'properties-challenge',
        inputMode: 'numeric',
        prompt: 'In rotated △ABC, AB = BC (equal tick marks) and ∠A = 57°. Find vertex angle ∠B.',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [57, 66, 57],
          equalSideTicks: ['ab', 'bc'],
          rotationDeg: -25,
          angleLabels: { a: '57°', b: '?°', c: '' },
        },
        correctValue: '66',
        unitSuffix: '°',
        hints: [
          'AB = BC means opposite angles ∠C and ∠A are equal: ∠C = 57°.',
          'Add 57° + 57° = 114°.',
          '180° - 114° = 66°.',
        ],
        conceptExplanation: 'Equal sides AB = BC force ∠C = ∠A = 57°, leaving ∠B = 66°.',
        workedSolution: '∠C = ∠A = 57° ⇒ ∠B = 180° - 114° = 66°.',
      },
      {
        id: 'prop-chal-int-4',
        conceptId: 'equilateral-properties',
        rewardConceptId: 'triangle-properties',
        difficulty: 'intermediate',
        miniGameId: 'properties-challenge',
        inputMode: 'numeric',
        prompt: 'In △ABC, ∠A = 60° and ∠B = 60°. If AB = 12 cm, what is the perimeter of △ABC (in cm)?',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [60, 60, 60],
          notToScale: true,
          angleLabels: { a: '60°', b: '60°', c: '' },
          sideLabels: { ab: '12 cm' },
        },
        correctValue: '36',
        unitSuffix: ' cm',
        hints: [
          '∠C = 180° - 60° - 60° = 60°, so all three angles are 60°.',
          'An equiangular triangle is equilateral: all three sides equal 12 cm.',
          'Perimeter = 12 + 12 + 12 = 36 cm.',
        ],
        conceptExplanation: 'All three angles being 60° forces all three sides to equal 12 cm, giving perimeter 36 cm.',
        workedSolution: '∠C = 60° ⇒ equilateral ⇒ sides = 12 cm each ⇒ 3 × 12 = 36 cm.',
      },
      {
        id: 'prop-chal-int-5',
        conceptId: 'triangle-inequality',
        rewardConceptId: 'triangle-properties',
        difficulty: 'intermediate',
        miniGameId: 'properties-challenge',
        inputMode: 'interval',
        prompt: 'Two sides are 5 cm and 8 cm. Write the strict valid range for the third side c (e.g. 2 < c < 10).',
        diagram: {
          kind: 'triangle-sides',
          sideAB: 5,
          sideBC: 8,
          sideCA: 7,
          notToScale: true,
          labels: { ab: '5 cm', bc: '8 cm', ca: 'c' },
        },
        expectedInterval: {
          minExclusive: interval.minExclusive,
          maxExclusive: interval.maxExclusive,
        },
        correctValue: interval.formattedInterval,
        hints: [
          'Apply |a - b| < c < a + b.',
          'Lower bound: 8 - 5 = 3; Upper bound: 5 + 8 = 13.',
          'Enter 3 < c < 13.',
        ],
        conceptExplanation: 'Side c must satisfy 3 < c < 13 strictly.',
        workedSolution: '|8 - 5| < c < 8 + 5 → 3 < c < 13.',
      },
      {
        id: 'prop-chal-int-6',
        conceptId: 'side-angle-relationships',
        rewardConceptId: 'triangle-properties',
        difficulty: 'intermediate',
        miniGameId: 'properties-challenge',
        inputMode: 'multiple-choice',
        prompt: 'In △ABC, ∠A = 48° and ∠B = 76°. Order the SIDES from LONGEST to SHORTEST.',
        diagram: {
          kind: 'interior-angles',
          anglesDeg: [48, 76, 56],
          angleLabels: { a: '48°', b: '76°', c: '?' },
        },
        choices: [
          { value: 'CA-AB-BC', label: 'CA > AB > BC' },
          { value: 'CA-BC-AB', label: 'CA > BC > AB' },
          { value: 'AB-CA-BC', label: 'AB > CA > BC' },
          { value: 'BC-AB-CA', label: 'BC > AB > CA' },
        ],
        correctValue: 'CA-AB-BC',
        hints: [
          'First find ∠C = 180° - (48° + 76°) = 56°.',
          'Order angles largest to smallest: ∠B (76°) > ∠C (56°) > ∠A (48°).',
          'Match opposite sides: CA > AB > BC.',
        ],
        conceptExplanation: '∠B > ∠C > ∠A directly forces opposite sides CA > AB > BC.',
        workedSolution: '∠C = 56°. ∠B (76°) > ∠C (56°) > ∠A (48°) ⇒ CA > AB > BC.',
      },
      {
        id: 'prop-chal-int-7',
        conceptId: 'combined-triangle-reasoning',
        rewardConceptId: 'triangle-properties',
        difficulty: 'intermediate',
        miniGameId: 'properties-challenge',
        inputMode: 'numeric',
        prompt: 'Line DE passes through A parallel to BC. Top-left Z-angle is 52° and ∠C = 63°. Find apex angle ∠BAC.',
        diagram: {
          kind: 'parallel-triangle',
          topLeftAngleDeg: 52,
          topRightAngleDeg: 63,
          labels: {
            topLeft: '52°',
            topRight: '',
            apexInterior: '?°',
            leftBase: '',
            rightBase: '63°',
          },
          highlightLeftZ: true,
        },
        correctValue: '65',
        unitSuffix: '°',
        hints: [
          'Alternate interior angles transfer 52° down to ∠B.',
          'Now ∠B = 52° and ∠C = 63° inside △ABC.',
          '180° - (52° + 63°) = 65°.',
        ],
        conceptExplanation: 'Alternate interior angles give ∠B = 52°, leaving ∠BAC = 180° - 115° = 65°.',
        workedSolution: '∠B = 52° (alt. int.). ∠BAC = 180° - 52° - 63° = 65°.',
      },
      {
        id: 'prop-chal-int-8',
        conceptId: 'triangle-inequality',
        rewardConceptId: 'triangle-properties',
        difficulty: 'intermediate',
        miniGameId: 'properties-challenge',
        inputMode: 'multi-select-integers',
        prompt: 'Two sides of a triangle are 4 u and 6 u. Select ALL valid integer lengths for the third side c.',
        diagram: {
          kind: 'triangle-sides',
          sideAB: 4,
          sideBC: 6,
          sideCA: 5,
          notToScale: true,
          labels: { ab: '4 u', bc: '6 u', ca: 'c' },
        },
        integerOptions: [2, 3, 5, 8, 10, 11],
        correctValue: '3,5,8',
        hints: [
          'Compute 6 - 4 < c < 6 + 4 → 2 < c < 10.',
          'Exclude 2 and 10 because equality makes a flat segment.',
          'Select 3, 5, and 8.',
        ],
        conceptExplanation: 'Strictly between 2 and 10, the valid integers from the list are 3, 5, and 8.',
        workedSolution: '2 < c < 10 ⇒ valid choices: 3, 5, 8.',
      },
    ];
  }

  // Advanced: algebraic & multi-step Challenge
  const xAlg = solveLinearAngleEquation(6, 0, 180); // x + 2x + 3x = 180 -> 30
  return [
    {
      id: 'prop-chal-adv-1',
      conceptId: 'interior-angle-sum',
      rewardConceptId: 'triangle-properties',
      difficulty: 'advanced',
      miniGameId: 'properties-challenge',
      inputMode: 'numeric',
      prompt: 'The interior angles of △ABC are x°, (2x)°, and (3x)°. Find the LARGEST interior angle in degrees.',
      diagram: {
        kind: 'interior-angles',
        anglesDeg: [30, 60, 90],
        notToScale: true,
        angleLabels: { a: 'x°', b: '2x°', c: '3x°' },
      },
      correctValue: String(3 * xAlg),
      unitSuffix: '°',
      misconceptionHints: [
        {
          triggerValue: String(xAlg),
          message: '30 is x! The largest angle is 3x = 90°.',
        },
      ],
      hints: [
        'x + 2x + 3x = 180 → 6x = 180.',
        'x = 30.',
        'Largest angle is 3(30°) = 90°.',
      ],
      conceptExplanation: 'x = 30 produces angles 30°, 60°, and 90°, so the largest angle is 90°.',
      workedSolution: '6x = 180 ⇒ x = 30. Largest = 3(30°) = 90°.',
    },
    {
      id: 'prop-chal-adv-2',
      conceptId: 'exterior-angle-theorem',
      rewardConceptId: 'triangle-properties',
      difficulty: 'advanced',
      miniGameId: 'properties-challenge',
      inputMode: 'numeric',
      prompt: 'Side BC is extended past C forming exterior angle (5x - 10)°. Remote angles are ∠A = (2x + 5)° and ∠B = (x + 25)°. Solve for x.',
      diagram: {
        kind: 'exterior-angle',
        anglesDeg: [45, 45, 90],
        extendRay: 'bc-past-c',
        notToScale: true,
        highlightRole: 'all',
        angleLabels: { a: '(2x+5)°', b: '(x+25)°', c: '', exterior: '(5x-10)°' },
      },
      correctValue: '20',
      hints: [
        'Set Exterior = Sum of Remote Interiors: 5x - 10 = (2x + 5) + (x + 25).',
        '5x - 10 = 3x + 30 → 2x = 40.',
        'x = 20.',
      ],
      conceptExplanation: '5x - 10 = 3x + 30 simplifies to 2x = 40, giving x = 20 (exterior 90°, remote angles 45° and 45°).',
      workedSolution: '5x - 10 = 3x + 30 ⇒ 2x = 40 ⇒ x = 20.',
    },
    {
      id: 'prop-chal-adv-3',
      conceptId: 'isosceles-properties',
      rewardConceptId: 'triangle-properties',
      difficulty: 'advanced',
      miniGameId: 'properties-challenge',
      inputMode: 'numeric',
      prompt: 'In schematic △ABC, ∠A = ∠C, AB = 4x - 3, and BC = 2x + 7. Find the side length AB.',
      diagram: {
        kind: 'interior-angles',
        anglesDeg: [65, 50, 65],
        equalAngleArcs: ['A', 'C'],
        notToScale: true,
        angleLabels: { a: '●', b: '', c: '●' },
        sideLabels: { ab: '4x - 3', bc: '2x + 7' },
      },
      correctValue: '17',
      misconceptionHints: [
        {
          triggerValue: '5',
          message: '5 is x! Substitute x = 5 into AB = 4(5) - 3 = 17.',
        },
      ],
      hints: [
        'Equal angles ∠A = ∠C force opposite sides BC = AB.',
        '4x - 3 = 2x + 7 → 2x = 10 → x = 5.',
        'Substitute x = 5: AB = 4(5) - 3 = 17.',
      ],
      conceptExplanation: '∠A = ∠C forces BC = AB (x = 5), so AB = 4(5) - 3 = 17.',
      workedSolution: '4x - 3 = 2x + 7 ⇒ x = 5 ⇒ AB = 4(5) - 3 = 17.',
    },
    {
      id: 'prop-chal-adv-4',
      conceptId: 'triangle-inequality',
      rewardConceptId: 'triangle-properties',
      difficulty: 'advanced',
      miniGameId: 'properties-challenge',
      inputMode: 'numeric',
      prompt: 'An isosceles triangle has sides 6 cm and 13 cm. What MUST the third side be (in cm)?',
      diagram: {
        kind: 'triangle-sides',
        sideAB: 13,
        sideBC: 6,
        sideCA: 13,
        notToScale: true,
        labels: { ab: '13 cm?', bc: '6 cm', ca: '13 cm?' },
      },
      correctValue: '13',
      unitSuffix: ' cm',
      hints: [
        'Test 6 cm: 6 + 6 = 12 < 13 (fails inequality!).',
        'Test 13 cm: 6 + 13 = 19 > 13 (valid!).',
        'Third side must be 13 cm.',
      ],
      conceptExplanation: 'Because 6 + 6 < 13 fails, the third side of the isosceles triangle must be 13 cm.',
      workedSolution: '6 + 6 = 12 < 13 (invalid); 6 + 13 = 19 > 13 (valid) ⇒ 13 cm.',
    },
    {
      id: 'prop-chal-adv-5',
      conceptId: 'side-angle-relationships',
      rewardConceptId: 'triangle-properties',
      difficulty: 'advanced',
      miniGameId: 'properties-challenge',
      inputMode: 'multiple-choice',
      prompt: 'Side BC is extended past C forming exterior angle 120°. Inside, ∠B = 60°. Order the SIDES of △ABC.',
      diagram: {
        kind: 'exterior-angle',
        anglesDeg: [60, 60, 60],
        extendRay: 'bc-past-c',
        highlightRole: 'all',
        angleLabels: { a: '', b: '60°', c: '', exterior: '120°' },
      },
      choices: [
        { value: 'all-eq', label: 'AB = BC = CA (all sides equal!)' },
        { value: 'AB-gt-BC', label: 'AB > BC > CA' },
        { value: 'CA-eq-BC', label: 'CA = BC > AB' },
        { value: 'cannot-tell', label: 'Not enough information' },
      ],
      correctValue: 'all-eq',
      hints: [
        'Find ∠A = 120° - 60° = 60° and ∠C = 180° - 120° = 60°.',
        'All three angles are 60°!',
        'Equal angles force all three sides to be equal.',
      ],
      conceptExplanation: 'Finding ∠A = 60° and ∠C = 60° proves the triangle is equilateral (AB = BC = CA).',
      workedSolution: '∠A = 120° - 60° = 60° and ∠C = 180° - 120° = 60° ⇒ equilateral ⇒ AB = BC = CA.',
    },
    {
      id: 'prop-chal-adv-6',
      conceptId: 'combined-triangle-reasoning',
      rewardConceptId: 'triangle-properties',
      difficulty: 'advanced',
      miniGameId: 'properties-challenge',
      inputMode: 'numeric',
      prompt: 'Line DE passes through A parallel to BC. Top-left Z-angle is (2x)°, right Z-angle is 70°, and apex ∠BAC = (x + 20)°. Solve for x.',
      diagram: {
        kind: 'parallel-triangle',
        topLeftAngleDeg: 60,
        topRightAngleDeg: 70,
        notToScale: true,
        labels: {
          topLeft: '2x°',
          topRight: '70°',
          apexInterior: '(x+20)°',
          leftBase: '',
          rightBase: '',
        },
        highlightLeftZ: true,
        highlightRightZ: true,
      },
      correctValue: '30',
      hints: [
        'Along straight line DE through A, all three angles sum to 180°.',
        '2x + (x + 20) + 70 = 180 → 3x + 90 = 180.',
        '3x = 90 → x = 30.',
      ],
      conceptExplanation: 'Straight-line angle sum at A gives 3x + 90 = 180, so x = 30 (angles 60°, 50°, 70°).',
      workedSolution: '2x + (x + 20) + 70 = 180 ⇒ 3x + 90 = 180 ⇒ 3x = 90 ⇒ x = 30.',
    },
    {
      id: 'prop-chal-adv-7',
      conceptId: 'triangle-inequality',
      rewardConceptId: 'triangle-properties',
      difficulty: 'advanced',
      miniGameId: 'properties-challenge',
      inputMode: 'side-lengths-build',
      prompt: 'Keep fixed side a = 7 u and adjust b and c to construct a valid SCALENE triangle.',
      diagram: {
        kind: 'triangle-sides',
        sideAB: 7,
        sideBC: 5,
        sideCA: 8,
        labels: { ab: 'a = 7', bc: 'b', ca: 'c' },
      },
      sideBuildConstraints: {
        fixedA: 7,
        minSide: 3,
        maxSide: 12,
        step: 1,
        requireScalene: true,
        unitLabel: 'u',
      },
      correctValue: 'valid-scalene-build',
      hints: [
        'Pick b and c different from 7 and different from each other.',
        'Check that the two shorter sides add up to strictly more than the longest side.',
        'Example: a = 7, b = 5, c = 6 (5 + 6 = 11 > 7).',
      ],
      conceptExplanation: 'Three distinct sides satisfying strict triangle inequality form a valid scalene triangle.',
      workedSolution: 'For example: a = 7, b = 5, c = 6.',
    },
  ];
}
