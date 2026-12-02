import { CongruenceQuestion, DifficultyTier } from '../types';
import { applyRigidTransform, reconstructTriangleRHS, reconstructTriangleSAS } from './congruenceMath';
import { CONGRUENCE_PRESETS } from '../constants/congruenceContent';

function filterByTier(
  bank: CongruenceQuestion[],
  difficulty: DifficultyTier
): CongruenceQuestion[] {
  const exact = bank.filter((q) => q.difficulty === difficulty);
  if (exact.length >= 3) return exact;
  const fallback = bank.filter((q) => q.difficulty !== difficulty);
  return [...exact, ...fallback].slice(0, Math.min(3, bank.length));
}

// ============================================================
// 1. Triangle Twin (identify congruent vs scaled/different triangles)
// ============================================================

const TRIANGLE_TWIN_BANK: CongruenceQuestion[] = [
  {
    id: 's7-tt-b1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'congruence-definition',
    rewardConceptId: 'congruence-definition',
    difficulty: 'beginner',
    miniGameId: 'triangle-twin',
    inputMode: 'multiple-choice',
    prompt: 'Reference △ABC has sides 3, 4, 5. Which candidate is its true CONGRUENT twin?',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['right-345'],
        vertexLabels: ['A', 'B', 'C'],
        sideLabels: { ab: '4', bc: '5', ca: '3' },
        rightAngleVertex: 'A',
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['right-345-rotated'],
        vertexLabels: ['D', 'E', 'F'],
        sideLabels: { ab: '4', bc: '5', ca: '3' },
        rightAngleVertex: 'A',
      },
      caption: 'Compare side lengths carefully — rotation does not change size',
    },
    choices: [
      { value: 'def-345', label: '△DEF rotated 55° with sides 3, 4, 5' },
      { value: 'pqr-6810', label: '△PQR with doubled sides 6, 8, 10' },
      { value: 'xyz-346', label: '△XYZ with sides 3, 4, 6' },
      { value: 'mno-445', label: '△MNO with sides 4, 4, 5' },
    ],
    correctValue: 'def-345',
    hints: [
      'A congruent twin must match BOTH shape and exact side lengths.',
      '6-8-10 has the same angles, but all sides are doubled (scaled ×2).',
      '△DEF with sides 3, 4, 5 (just rotated) is the true twin.',
    ],
    conceptExplanation: 'Rotation is a rigid motion, whereas scaling 3-4-5 to 6-8-10 changes size.',
    workedSolution: 'Only △DEF preserves the exact 3, 4, 5 side lengths.',
  },
  {
    id: 's7-tt-b2',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'rigid-transformations',
    rewardConceptId: 'rigid-transformations',
    difficulty: 'beginner',
    miniGameId: 'triangle-twin',
    inputMode: 'multiple-choice',
    prompt: '△ABC (sides 5, 7, 8) is mirror-flipped across a vertical line into △MNP. Are they congruent?',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['A', 'B', 'C'],
        sideLabels: { ab: '7', bc: '8', ca: '5' },
      },
      secondary: {
        vertices: applyRigidTransform(CONGRUENCE_PRESETS['scalene-131415'], {
          dx: 0,
          dy: 0,
          rotationDeg: 0,
          reflectX: true,
        }),
        vertexLabels: ['M', 'N', 'P'],
        sideLabels: { ab: '7', bc: '8', ca: '5' },
      },
      showRigidTransformArrows: true,
    },
    choices: [
      { value: 'yes-reflect', label: 'Yes — reflection preserves every side length and angle' },
      { value: 'no-flipped', label: 'No — mirror flipping reverses order so they are never congruent' },
      { value: 'only-right', label: 'Only if the triangle has a 90° angle' },
      { value: 'insufficient', label: 'Cannot tell without knowing perimeter' },
    ],
    correctValue: 'yes-reflect',
    hints: [
      'Think of cutting a paper triangle out and turning it face-down.',
      'Does flipping paper stretch or shrink its edges?',
      'Reflection is a rigid transformation, so △ABC ≅ △MNP.',
    ],
    conceptExplanation: 'Reflections change orientation (handedness) without altering distances or angles.',
    workedSolution: 'Reflection is an isometry: sides 5, 7, 8 remain 5, 7, 8.',
  },
  {
    id: 's7-tt-b3',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'congruence-definition',
    rewardConceptId: 'congruence-definition',
    difficulty: 'beginner',
    miniGameId: 'triangle-twin',
    inputMode: 'multiple-choice',
    prompt: 'A 3-4-5 triangle and a 6-8-10 triangle both have angles 37°, 53°, 90°. Why are they NOT congruent?',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['right-345'],
        vertexLabels: ['A', 'B', 'C'],
        sideLabels: { ab: '4', bc: '5', ca: '3' },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scaled-6810'],
        vertexLabels: ['X', 'Y', 'Z'],
        sideLabels: { ab: '8', bc: '10', ca: '6' },
      },
    },
    choices: [
      { value: 'different-size', label: 'They are similar (same angles) but have different side lengths (scale ×2)' },
      { value: 'different-angles', label: 'Their angles add up to 360° instead of 180°' },
      { value: 'not-right', label: '6-8-10 is not a right triangle' },
      { value: 'are-congruent', label: 'They actually ARE congruent by AAA' },
    ],
    correctValue: 'different-size',
    hints: [
      'Both triangles have angles 37°, 53°, 90°.',
      'Compare side lengths: 3, 4, 5 vs 6, 8, 10.',
      'Congruence demands equal size as well as equal shape.',
    ],
    conceptExplanation: '6-8-10 is a scaled (similar) enlargement of 3-4-5 with factor 2, not congruent.',
    workedSolution: 'Sides 6≠3, 8≠4, 10≠5, so they are similar, not congruent.',
  },
  {
    id: 's7-tt-i1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'congruence-definition',
    rewardConceptId: 'congruence-definition',
    difficulty: 'intermediate',
    miniGameId: 'triangle-twin',
    inputMode: 'multiple-choice',
    prompt: 'Two right triangles share identical perimeter 24: one is 6-8-10 and another triangle is 8-8-8. Are they congruent?',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scaled-6810'],
        vertexLabels: ['A', 'B', 'C'],
        sideLabels: { ab: '8', bc: '10', ca: '6' },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS.equilateral,
        vertexLabels: ['D', 'E', 'F'],
        sideLabels: { ab: '8', bc: '8', ca: '8' },
      },
      notToScale: true,
    },
    choices: [
      { value: 'no-sides-differ', label: 'No — equal perimeter does not make side pairs or angles equal' },
      { value: 'yes-perim', label: 'Yes — any two triangles with perimeter 24 are congruent' },
      { value: 'yes-both-8', label: 'Yes — both have at least one side of length 8' },
      { value: 'yes-same-area', label: 'Yes — equal perimeter always guarantees equal area' },
    ],
    correctValue: 'no-sides-differ',
    hints: [
      'Check if 6, 8, 10 matches 8, 8, 8.',
      '6-8-10 is a right scalene triangle; 8-8-8 is equilateral (60°-60°-60°).',
      'Equal perimeter alone never guarantees congruence.',
    ],
    conceptExplanation: 'Equal perimeter does not imply matching individual sides or angles.',
    workedSolution: '{6, 8, 10} ≠ {8, 8, 8}, so they are not congruent.',
  },
  {
    id: 's7-tt-i2',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'rigid-transformations',
    rewardConceptId: 'rigid-transformations',
    difficulty: 'intermediate',
    miniGameId: 'triangle-twin',
    inputMode: 'multiple-choice',
    prompt: 'Triangle T₁ has vertices (0,0), (4,0), (0,3). Triangle T₂ has vertices (2,1), (2,5), (-1,1). Are T₁ and T₂ congruent?',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['right-345'],
        vertexLabels: ['A', 'B', 'C'],
        sideLabels: { ab: '4', bc: '5', ca: '3' },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['right-345-rotated'],
        vertexLabels: ['P', 'Q', 'R'],
        sideLabels: { ab: '4', bc: '5', ca: '3' },
      },
    },
    choices: [
      { value: 'yes-345', label: 'Yes — both have exact legs 3 and 4 meeting at 90° (hypotenuse 5)' },
      { value: 'no-negative', label: 'No — (-1,1) has a negative coordinate' },
      { value: 'no-vertical', label: 'No — T₂ has a vertical leg of length 4 instead of horizontal' },
      { value: 'scaled', label: 'No — T₂ is scaled by factor 2' },
    ],
    correctValue: 'yes-345',
    hints: [
      'Compute edge lengths of T₂: |(2,1)-(2,5)| = 4 and |(2,1)-(-1,1)| = 3.',
      'The vertical segment and horizontal segment meet at 90° at (2,1).',
      'Both are exact 3-4-5 right triangles → Congruent!',
    ],
    conceptExplanation: 'Distance calculations confirm both triangles have side set {3, 4, 5}.',
    workedSolution: 'T₂ has legs 4 and 3 at right angle (2,1), giving hypotenuse 5 — congruent to T₁.',
  },
  {
    id: 's7-tt-a1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'congruence-definition',
    rewardConceptId: 'congruence-definition',
    difficulty: 'advanced',
    miniGameId: 'triangle-twin',
    inputMode: 'multiple-choice',
    prompt: 'Triangle 1 has sides 5, 12, 13. Triangle 2 has two perpendicular legs 5 and 12. Triangle 3 has legs 10 and 24 at 90°. Which pair is congruent?',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: reconstructTriangleRHS(13, 5, { x: 65, y: 205 }, 11)!,
        vertexLabels: ['A', 'B', 'C'],
        sideLabels: { ab: '5', bc: '13', ca: '12' },
      },
      secondary: {
        vertices: reconstructTriangleRHS(13, 5, { x: 65, y: 205 }, 11)!,
        vertexLabels: ['D', 'E', 'F'],
        sideLabels: { ab: '5', ca: '12' },
        rightAngleVertex: 'A',
      },
      notToScale: true,
    },
    choices: [
      { value: 't1-t2', label: 'Triangle 1 and Triangle 2 (both are 5-12-13 right triangles)' },
      { value: 't1-t3', label: 'Triangle 1 and Triangle 3 (10-24-26 is the same shape)' },
      { value: 't2-t3', label: 'Triangle 2 and Triangle 3 (both are right triangles)' },
      { value: 'all-three', label: 'All three triangles are mutually congruent' },
    ],
    correctValue: 't1-t2',
    hints: [
      'Check Triangle 2 hypotenuse: 5² + 12² = 25 + 144 = 169 = 13².',
      'Triangle 3 is doubled (10-24-26), so it is similar (×2) not congruent.',
      'Triangle 1 and Triangle 2 share sides 5, 12, 13.',
    ],
    conceptExplanation: 'Perpendicular legs 5 and 12 force hypotenuse 13, matching Triangle 1 by SSS/SAS.',
    workedSolution: 'T₂ has sides 5, 12, 13 matching T₁; T₃ has 10, 24, 26 (scale 2).',
  },
];

export function generateTriangleTwinQuestions(difficulty: DifficultyTier): CongruenceQuestion[] {
  return filterByTier(TRIANGLE_TWIN_BANK, difficulty);
}

// ============================================================
// 2. Superposition Challenge (Interactive Rigid Motion Align)
// ============================================================

const SUPERPOSITION_BANK: CongruenceQuestion[] = [
  {
    id: 's7-sup-b1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'rigid-transformations',
    rewardConceptId: 'rigid-transformations',
    difficulty: 'beginner',
    miniGameId: 'superposition-challenge',
    inputMode: 'superposition-align',
    prompt: 'Slide (Translate) the green triangle directly onto the dashed target △ABC using the X and Y sliders.',
    diagram: {
      mode: 'overlay',
      primary: { vertices: CONGRUENCE_PRESETS['right-345'], vertexLabels: ['A', 'B', 'C'] },
    },
    superpositionConfig: {
      targetVertices: CONGRUENCE_PRESETS['right-345'],
      initialMovableVertices: applyRigidTransform(CONGRUENCE_PRESETS['right-345'], {
        dx: 90,
        dy: -40,
        rotationDeg: 0,
        reflectX: false,
      }),
    },
    correctValue: 'aligned',
    hints: [
      'The orientation already matches — only translation (dx, dy) is needed.',
      'Move dx around -90 px left and dy around +40 px down.',
      'Keep adjusting until all 3 corners align inside the dashed outline!',
    ],
    conceptExplanation: 'Pure translation slides every vertex by the same (dx, dy) vector.',
    workedSolution: 'Apply dx = -90, dy = +40 with 0° rotation and no flip.',
  },
  {
    id: 's7-sup-b2',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'rigid-transformations',
    rewardConceptId: 'rigid-transformations',
    difficulty: 'beginner',
    miniGameId: 'superposition-challenge',
    inputMode: 'superposition-align',
    prompt: 'Rotate and slide the movable triangle onto △ABC to prove congruence by superposition.',
    diagram: {
      mode: 'overlay',
      primary: { vertices: CONGRUENCE_PRESETS['right-345'], vertexLabels: ['A', 'B', 'C'] },
    },
    superpositionConfig: {
      targetVertices: CONGRUENCE_PRESETS['right-345'],
      initialMovableVertices: applyRigidTransform(CONGRUENCE_PRESETS['right-345'], {
        dx: 70,
        dy: -20,
        rotationDeg: 90,
        reflectX: false,
      }),
    },
    correctValue: 'aligned',
    hints: [
      'First turn the rotation slider back around -90° (or 270°) so the right angle sits at bottom-left.',
      'Then slide dx near -70 and dy near +20.',
      'Fine-tune until all 3 corners lock onto A, B, and C.',
    ],
    conceptExplanation: 'Combining rotation and translation superimposes congruent shapes without altering size.',
    workedSolution: 'Rotate -90° and translate (-70, +20) to superimpose cleanly.',
  },
  {
    id: 's7-sup-b3',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'rigid-transformations',
    rewardConceptId: 'rigid-transformations',
    difficulty: 'beginner',
    miniGameId: 'superposition-challenge',
    inputMode: 'multiple-choice',
    prompt: 'Why is an interactive "Scale ×1.5" button NEVER allowed as part of a Congruence Superposition proof?',
    diagram: {
      mode: 'single',
      primary: { vertices: CONGRUENCE_PRESETS['right-345'], vertexLabels: ['A', 'B', 'C'] },
    },
    choices: [
      { value: 'changes-size', label: 'Scaling stretches or shrinks side lengths, breaking congruence' },
      { value: 'rotates-too-much', label: 'Scaling always rotates a triangle by 180°' },
      { value: 'changes-angles', label: 'Scaling turns right angles into acute angles' },
      { value: 'it-is-allowed', label: 'Scaling IS allowed whenever angles stay equal' },
    ],
    correctValue: 'changes-size',
    hints: [
      'Congruence requires equal angles AND equal side lengths.',
      'Does ×1.5 keep side lengths 3, 4, 5 unchanged?',
      'No — scaling preserves shape (similarity) but destroys equal size.',
    ],
    conceptExplanation: 'Only rigid motions (translation, rotation, reflection) preserve congruence.',
    workedSolution: 'Scaling changes size, so it cannot verify congruence.',
  },
  {
    id: 's7-sup-i1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'rigid-transformations',
    rewardConceptId: 'rigid-transformations',
    difficulty: 'intermediate',
    miniGameId: 'superposition-challenge',
    inputMode: 'superposition-align',
    prompt: 'This triangle was mirror-flipped AND shifted! Toggle Mirror Flip, then align it onto △ABC.',
    diagram: {
      mode: 'overlay',
      primary: { vertices: CONGRUENCE_PRESETS['right-345'], vertexLabels: ['A', 'B', 'C'] },
    },
    superpositionConfig: {
      targetVertices: CONGRUENCE_PRESETS['right-345'],
      initialMovableVertices: applyRigidTransform(CONGRUENCE_PRESETS['right-345'], {
        dx: 85,
        dy: -15,
        rotationDeg: 0,
        reflectX: true,
      }),
      requireReflectionHint: true,
    },
    correctValue: 'aligned',
    hints: [
      'Notice the right angle points the opposite direction — turning alone cannot match a mirror image!',
      'Click Mirror Flip (Reflect) once to reverse handedness.',
      'Then translate left (around dx = -85, dy = +15) to match △ABC.',
    ],
    conceptExplanation: 'Opposite-handed congruent triangles require a reflection in addition to translation/rotation.',
    workedSolution: 'Reflect horizontally, then translate (-85, +15) onto △ABC.',
  },
  {
    id: 's7-sup-a1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'rigid-transformations',
    rewardConceptId: 'rigid-transformations',
    difficulty: 'advanced',
    miniGameId: 'superposition-challenge',
    inputMode: 'superposition-align',
    prompt: 'Master Superposition: Mirror-flip, rotate, and translate this scalene triangle onto target △ABC!',
    diagram: {
      mode: 'overlay',
      primary: { vertices: CONGRUENCE_PRESETS['scalene-131415'], vertexLabels: ['A', 'B', 'C'] },
    },
    superpositionConfig: {
      targetVertices: CONGRUENCE_PRESETS['scalene-131415'],
      initialMovableVertices: applyRigidTransform(CONGRUENCE_PRESETS['scalene-131415'], {
        dx: 60,
        dy: -25,
        rotationDeg: 45,
        reflectX: true,
      }),
      requireReflectionHint: true,
    },
    correctValue: 'aligned',
    hints: [
      'Notice the shorter steep side is flipped to the opposite direction — enable Mirror Flip first.',
      'Adjust Rotation carefully (try +45° or -45° after flipping!) until edges become parallel to △ABC.',
      'Translate (dx ≈ -60, dy ≈ +25) until all 3 corners snap within target tolerance.',
    ],
    conceptExplanation: 'Every pair of congruent triangles can be matched using at most reflection + rotation + translation.',
    workedSolution: 'Flip horizontally, rotate +45° to match slope, and translate (-60, +25).',
  },
];

export function generateSuperpositionQuestions(difficulty: DifficultyTier): CongruenceQuestion[] {
  return filterByTier(SUPERPOSITION_BANK, difficulty);
}

// ============================================================
// 3. Congruence Detective (Identify Theorem SSS/SAS/ASA/AAS/RHS/Insufficient)
// ============================================================

const DETECTIVE_BANK: CongruenceQuestion[] = [
  {
    id: 's7-det-b1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'congruence-sss',
    rewardConceptId: 'congruence-sss',
    difficulty: 'beginner',
    miniGameId: 'congruence-detective',
    inputMode: 'multiple-choice',
    prompt: 'Two triangles share 3 equal marked side pairs (1 tick, 2 ticks, 3 ticks). Which theorem proves congruence?',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['A', 'B', 'C'],
        sideMarks: { ab: 1, bc: 2, ca: 3 },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['D', 'E', 'F'],
        sideMarks: { ab: 1, bc: 2, ca: 3 },
      },
    },
    choices: [
      { value: 'SSS', label: 'SSS (Side-Side-Side)' },
      { value: 'SAS', label: 'SAS (Side-Angle-Side)' },
      { value: 'ASA', label: 'ASA (Angle-Side-Angle)' },
      { value: 'insufficient', label: 'Insufficient' },
    ],
    correctValue: 'SSS',
    hints: [
      'Count only marked elements: 3 pairs of sides, 0 pairs of angles.',
      'When all three sides match, the triangle cannot flex.',
      'Choose SSS.',
    ],
    conceptExplanation: 'Three pairs of equal sides establish congruence by SSS.',
    workedSolution: 'AB=DE, BC=EF, CA=FD → SSS.',
  },
  {
    id: 's7-det-b2',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'congruence-sas',
    rewardConceptId: 'congruence-sas',
    difficulty: 'beginner',
    miniGameId: 'congruence-detective',
    inputMode: 'multiple-choice',
    prompt: 'Given AB = DE = 5, AC = DF = 7, and included ∠A = ∠D = 60°. Which criterion applies?',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: reconstructTriangleSAS(5, 60, 7, { x: 60, y: 205 }, 20)!,
        vertexLabels: ['A', 'B', 'C'],
        sideMarks: { ab: 1, ca: 2 },
        angleMarks: { a: 1 },
        sideLabels: { ab: '5', ca: '7' },
        angleLabels: { a: '60°' },
      },
      secondary: {
        vertices: reconstructTriangleSAS(5, 60, 7, { x: 60, y: 205 }, 20)!,
        vertexLabels: ['D', 'E', 'F'],
        sideMarks: { ab: 1, ca: 2 },
        angleMarks: { a: 1 },
        sideLabels: { ab: '5', ca: '7' },
        angleLabels: { a: '60°' },
      },
    },
    choices: [
      { value: 'SAS', label: 'SAS (Side-Angle-Side)' },
      { value: 'SSA', label: 'SSA (Insufficient)' },
      { value: 'ASA', label: 'ASA (Angle-Side-Angle)' },
      { value: 'RHS', label: 'RHS (Right-Hypotenuse-Side)' },
    ],
    correctValue: 'SAS',
    hints: [
      'Two sides (5 and 7) meet right at ∠A (60°).',
      'Because 60° sits BETWEEN sides 5 and 7, it is the included angle.',
      'Two sides + included angle = SAS.',
    ],
    conceptExplanation: '∠A is formed by AB and AC, so AB=5, ∠A=60°, AC=7 satisfies SAS.',
    workedSolution: 'Included angle 60° between sides 5 and 7 proves congruence by SAS.',
  },
  {
    id: 's7-det-b3',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'congruence-asa',
    rewardConceptId: 'congruence-asa',
    difficulty: 'beginner',
    miniGameId: 'congruence-detective',
    inputMode: 'multiple-choice',
    prompt: 'Given ∠A = ∠D = 42°, included side AB = DE = 9, and ∠B = ∠E = 75°. Which theorem applies?',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['A', 'B', 'C'],
        angleMarks: { a: 1, b: 2 },
        sideMarks: { ab: 1 },
        angleLabels: { a: '42°', b: '75°' },
        sideLabels: { ab: '9' },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['D', 'E', 'F'],
        angleMarks: { a: 1, b: 2 },
        sideMarks: { ab: 1 },
        angleLabels: { a: '42°', b: '75°' },
        sideLabels: { ab: '9' },
      },
    },
    choices: [
      { value: 'ASA', label: 'ASA (Angle-Side-Angle)' },
      { value: 'AAS', label: 'AAS (Angle-Angle-Side)' },
      { value: 'SAS', label: 'SAS (Side-Angle-Side)' },
      { value: 'insufficient', label: 'Insufficient (AAA)' },
    ],
    correctValue: 'ASA',
    hints: [
      'Two angles (42° and 75°) and one side (9) are given.',
      'Does side AB lie right between vertices A and B?',
      'Yes! Two angles + included side = ASA.',
    ],
    conceptExplanation: 'Side AB sits directly between ∠A and ∠B, matching ASA.',
    workedSolution: '∠A, AB, ∠B match ∠D, DE, ∠E → ASA.',
  },
  {
    id: 's7-det-i1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'congruence-rhs',
    rewardConceptId: 'congruence-rhs',
    difficulty: 'intermediate',
    miniGameId: 'congruence-detective',
    inputMode: 'multiple-choice',
    prompt: 'Right triangles △ABC and △DEF have ∠A=∠D=90°, hypotenuse BC=EF=10, and leg AB=DE=6. Which criterion applies?',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['right-345'],
        vertexLabels: ['A', 'B', 'C'],
        rightAngleVertex: 'A',
        sideLabels: { bc: '10', ab: '6' },
        sideMarks: { bc: 2, ab: 1 },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['right-345-rotated'],
        vertexLabels: ['D', 'E', 'F'],
        rightAngleVertex: 'A',
        sideLabels: { bc: '10', ab: '6' },
        sideMarks: { bc: 2, ab: 1 },
      },
    },
    choices: [
      { value: 'RHS', label: 'RHS / HL (Right angle–Hypotenuse–Side)' },
      { value: 'SAS', label: 'SAS (Side-Angle-Side)' },
      { value: 'insufficient', label: 'Insufficient (SSA)' },
      { value: 'ASA', label: 'ASA (Angle-Side-Angle)' },
    ],
    correctValue: 'RHS',
    hints: [
      'Notice the 90° angle is NOT between hypotenuse BC (10) and leg AB (6)!',
      'Normally SSA fails — EXCEPT when the angle is 90° opposite the hypotenuse!',
      '90° + Hypotenuse (10) + Leg (6) = RHS / HL.',
    ],
    conceptExplanation: 'RHS (HL) guarantees congruence when right angle, hypotenuse, and a leg match.',
    workedSolution: 'Right angle at A/D, hypotenuse 10, leg 6 → RHS (forces remaining leg = 8).',
  },
  {
    id: 's7-det-i2',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'congruence-aas',
    rewardConceptId: 'congruence-aas',
    difficulty: 'intermediate',
    miniGameId: 'congruence-detective',
    inputMode: 'multiple-choice',
    prompt: 'Triangles share ∠A = ∠D = 40°, ∠B = ∠E = 75°, and NON-INCLUDED side BC = EF = 11. Which criterion directly matches?',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['A', 'B', 'C'],
        angleMarks: { a: 1, b: 2 },
        sideMarks: { bc: 1 },
        angleLabels: { a: '40°', b: '75°' },
        sideLabels: { bc: '11' },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['D', 'E', 'F'],
        angleMarks: { a: 1, b: 2 },
        sideMarks: { bc: 1 },
        angleLabels: { a: '40°', b: '75°' },
        sideLabels: { bc: '11' },
      },
    },
    choices: [
      { value: 'AAS', label: 'AAS (Angle-Angle-Side)' },
      { value: 'ASA', label: 'ASA (Angle-Side-Angle)' },
      { value: 'SAS', label: 'SAS (Side-Angle-Side)' },
      { value: 'insufficient', label: 'Insufficient (needs included side)' },
    ],
    correctValue: 'AAS',
    hints: [
      'BC is opposite ∠A, NOT the side AB between ∠A and ∠B.',
      'Two angles followed by a non-included side is AAS.',
      'And BC corresponds to EF because both face the 40° angle.',
    ],
    conceptExplanation: 'Two matching angles and one non-included corresponding side satisfy AAS.',
    workedSolution: '∠A=40°, ∠B=75°, side BC=11 (opposite ∠A) matches ∠D, ∠E, EF → AAS.',
  },
  {
    id: 's7-det-a1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'congruence-sas',
    rewardConceptId: 'congruence-sas',
    difficulty: 'advanced',
    miniGameId: 'congruence-detective',
    inputMode: 'multi-select-criteria',
    prompt: 'Shared-edge figure: △ABD and △CBD share side BD (BD = BD by reflexive property), with AD = CD = 8 and ∠ADB = ∠CDB = 90°. Select ALL valid criteria that directly prove △ABD ≅ △CBD from these facts!',
    diagram: {
      mode: 'shared-edge',
      primary: {
        vertices: { a: { x: 75, y: 195 }, b: { x: 165, y: 75 }, c: { x: 165, y: 195 } },
        vertexLabels: ['A', 'B', 'D'],
        sideMarks: { ca: 1 },
        rightAngleVertex: 'C',
      },
      secondary: {
        vertices: { a: { x: 255, y: 195 }, b: { x: 165, y: 75 }, c: { x: 165, y: 195 } },
        vertexLabels: ['C', 'B', 'D'],
        sideMarks: { ca: 1 },
        rightAngleVertex: 'C',
      },
      sharedLabel: 'Shared BD',
    },
    choices: [
      { value: 'SAS', label: 'SAS (AD=CD, ∠ADB=∠CDB=90°, shared BD=BD)' },
      { value: 'SSS', label: 'SSS (all 3 sides given)' },
      { value: 'RHS', label: 'RHS (hypotenuse AB=CB was already given)' },
      { value: 'ASA', label: 'ASA (angles at B were already given)' },
    ],
    correctValue: 'SAS',
    hints: [
      'Wait! Is the hypotenuse AB = CB marked as given, or are the two legs AD=CD and shared BD given?',
      'Look at where ∠ADB = 90° sits: it is right between leg AD and shared leg BD!',
      'Two legs and the included 90° angle prove congruence by SAS (NOT RHS, since hypotenuse wasn’t given yet!).',
    ],
    conceptExplanation: 'Without the hypotenuse given, two legs meeting at a 90° angle prove congruence via SAS!',
    workedSolution: 'AD = CD, ∠ADB = ∠CDB = 90° (included), BD = BD → SAS.',
  },
];

export function generateCongruenceDetectiveQuestions(
  difficulty: DifficultyTier
): CongruenceQuestion[] {
  return filterByTier(DETECTIVE_BANK, difficulty);
}

// ============================================================
// 4. Triangle Replica (Interactive Construction Mini-Game)
// ============================================================

const REPLICA_BANK: CongruenceQuestion[] = [
  {
    id: 's7-rep-b1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'congruence-sss',
    rewardConceptId: 'congruence-sss',
    difficulty: 'beginner',
    miniGameId: 'triangle-replica',
    inputMode: 'triangle-replica',
    prompt: 'Construct a congruent replica of the reference 3-4-5 right triangle (sides 3.0 u, 4.0 u, 5.0 u) by dragging or nudging vertices P, Q, R, then click Check Construction.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['right-345'],
        vertexLabels: ['A', 'B', 'C'],
        sideLabels: { ab: '4.0 u', bc: '5.0 u', ca: '3.0 u' },
      },
    },
    replicaConfig: {
      referenceVertices: CONGRUENCE_PRESETS['right-345'],
      initialMovableVertices: {
        a: { x: 65, y: 195 },
        b: { x: 165, y: 195 },
        c: { x: 105, y: 135 },
      },
      tolerancePx: 8,
    },
    correctValue: 'replica-345',
    hints: [
      'Side PQ is already 4.0 u (100 px). You need side PR = 3.0 u (75 px) and QR = 5.0 u (125 px).',
      'Look at vertex R: move it left above P so ∠P becomes 90°.',
      'Keep adjusting R until live side readouts show 3.0 u, 4.0 u, and 5.0 u!',
    ],
    conceptExplanation: 'By SSS, matching all three side lengths guarantees your built triangle is congruent to △ABC.',
    workedSolution: 'Align vertex R vertically over P at distance 3.0 u (75 px) so sides are 3, 4, 5.',
  },
  {
    id: 's7-rep-i1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'congruence-sas',
    rewardConceptId: 'congruence-sas',
    difficulty: 'intermediate',
    miniGameId: 'triangle-replica',
    inputMode: 'triangle-replica',
    prompt: 'Build an isosceles congruent replica matching the reference triangle (base QR = 4.8 u, equal legs PQ = PR = 6.0 u).',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['isosceles-acute'],
        vertexLabels: ['A', 'B', 'C'],
      },
    },
    replicaConfig: {
      referenceVertices: CONGRUENCE_PRESETS['isosceles-acute'],
      initialMovableVertices: {
        a: { x: 155, y: 95 },
        b: { x: 65, y: 200 },
        c: { x: 185, y: 200 },
      },
      tolerancePx: 9,
    },
    correctValue: 'replica-iso',
    hints: [
      'Notice base BC = 120 px (4.8 u) is already matched on QR.',
      'For symmetry, vertex P should sit directly above the midpoint of QR.',
      'Adjust P up and left until both legs PQ and PR match the reference leg lengths!',
    ],
    conceptExplanation: 'Matching all three side lengths (even in a mirrored or shifted spot) satisfies SSS congruence.',
    workedSolution: 'Center apex P over QR midpoint and set height to match all 3 reference side lengths.',
  },
  {
    id: 's7-rep-a1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'congruence-sss',
    rewardConceptId: 'congruence-sss',
    difficulty: 'advanced',
    miniGameId: 'triangle-replica',
    inputMode: 'triangle-replica',
    prompt: 'Build a congruent replica of this scalene triangle! Side lengths must match the reference triangle in ANY rotated or reflected orientation.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['A', 'B', 'C'],
      },
    },
    replicaConfig: {
      referenceVertices: CONGRUENCE_PRESETS['scalene-131415'],
      initialMovableVertices: {
        a: { x: 55, y: 200 },
        b: { x: 195, y: 200 },
        c: { x: 145, y: 105 },
      },
      tolerancePx: 9,
    },
    correctValue: 'replica-scalene',
    hints: [
      'Check the reference sorted side lengths shown in the header.',
      'Side PQ is already 5.6 u (140 px). Adjust R left and up to set PR ≈ 5.2 u and QR ≈ 6.0 u.',
      'Click Check Construction once all 3 sorted side lengths match within tolerance!',
    ],
    conceptExplanation: 'Congruence is orientation-free: any rotated or reflected copy with matching SSS is valid.',
    workedSolution: 'Adjust vertex R to match all three sorted side lengths of △ABC.',
  },
];

export function generateTriangleReplicaQuestions(difficulty: DifficultyTier): CongruenceQuestion[] {
  return filterByTier(REPLICA_BANK, difficulty);
}

// ============================================================
// 5. Correspondence Quest (Exact Vertex Order + Symmetry Equivalence)
// ============================================================

const CORRESPONDENCE_BANK: CongruenceQuestion[] = [
  {
    id: 's7-cor-b1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'vertex-correspondence',
    rewardConceptId: 'vertex-correspondence',
    difficulty: 'beginner',
    miniGameId: 'correspondence-quest',
    inputMode: 'correspondence-match',
    prompt: 'In two scalene congruent triangles: ∠A = ∠F = 90°, ∠B = ∠E = 37°, ∠C = ∠D = 53°. Write △ABC ≅ △___ (choose or type the 3 letters).',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['right-345'],
        vertexLabels: ['A', 'B', 'C'],
        rightAngleVertex: 'A',
        angleLabels: { b: '37°', c: '53°' },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['right-345-reflected'],
        vertexLabels: ['F', 'E', 'D'],
        rightAngleVertex: 'A',
        angleLabels: { b: '37°', c: '53°' },
      },
    },
    correspondenceConfig: {
      sourceLabels: ['A', 'B', 'C'],
      targetLabels: ['F', 'E', 'D'],
      sourceVertices: CONGRUENCE_PRESETS['right-345'],
      targetVertices: CONGRUENCE_PRESETS['right-345-reflected'],
    },
    choices: [
      { value: 'FED', label: '△FED' },
      { value: 'DEF', label: '△DEF' },
      { value: 'EFD', label: '△EFD' },
      { value: 'FDE', label: '△FDE' },
    ],
    correctValue: 'FED',
    hints: [
      'First corner A is 90° — which corner in the second triangle is 90°?',
      'Second corner B is 37° (matches E), third corner C is 53° (matches D).',
      'Order A-B-C pairs with F-E-D → FED.',
    ],
    conceptExplanation: 'Matching vertices by equal angles gives △ABC ≅ △FED.',
    workedSolution: 'A(90°)↔F, B(37°)↔E, C(53°)↔D → △ABC ≅ △FED.',
  },
  {
    id: 's7-cor-b2',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'vertex-correspondence',
    rewardConceptId: 'vertex-correspondence',
    difficulty: 'beginner',
    miniGameId: 'correspondence-quest',
    inputMode: 'correspondence-match',
    prompt: 'If AB = YZ, BC = ZX, and CA = XY, complete the statement △ABC ≅ △___.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['A', 'B', 'C'],
        sideMarks: { ab: 1, bc: 2, ca: 3 },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['Y', 'Z', 'X'],
        sideMarks: { ab: 1, bc: 2, ca: 3 },
      },
    },
    choices: [
      { value: 'YZX', label: '△YZX' },
      { value: 'XYZ', label: '△XYZ' },
      { value: 'ZYX', label: '△ZYX' },
      { value: 'XZY', label: '△XZY' },
    ],
    correctValue: 'YZX',
    hints: [
      'Vertex A is opposite side BC. Side BC matches ZX, so A matches Y!',
      'Vertex B is opposite CA (= XY), so B matches Z.',
      'Vertex C is opposite AB (= YZ), so C matches X → YZX.',
    ],
    conceptExplanation: 'Each vertex corresponds to the corner opposite its matching equal side.',
    workedSolution: 'A↔Y, B↔Z, C↔X → △ABC ≅ △YZX.',
  },
  {
    id: 's7-cor-i1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'vertex-correspondence',
    rewardConceptId: 'vertex-correspondence',
    difficulty: 'intermediate',
    miniGameId: 'correspondence-quest',
    inputMode: 'correspondence-match',
    prompt: 'Symmetry Check: △ABC and △PQR are congruent ISOSCELES triangles with AB=AC=PQ=PR and base BC=QR. Enter ANY valid correspondence △ABC ≅ △___ (e.g., PQR or PRQ).',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['isosceles-acute'],
        vertexLabels: ['A', 'B', 'C'],
        sideMarks: { ab: 1, ca: 1, bc: 2 },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['isosceles-acute'],
        vertexLabels: ['P', 'Q', 'R'],
        sideMarks: { ab: 1, ca: 1, bc: 2 },
      },
    },
    correspondenceConfig: {
      sourceLabels: ['A', 'B', 'C'],
      targetLabels: ['P', 'Q', 'R'],
      sourceVertices: CONGRUENCE_PRESETS['isosceles-acute'],
      targetVertices: CONGRUENCE_PRESETS['isosceles-acute'],
    },
    correctValue: 'PQR',
    acceptedValues: ['PQR', 'PRQ'],
    hints: [
      'Apex A lies between the two equal legs, so A MUST correspond to apex P.',
      'Base angles ∠B and ∠C are equal, and ∠Q = ∠R.',
      'Therefore BOTH PQR and PRQ are mathematically valid correspondences!',
    ],
    conceptExplanation: 'An isosceles (non-equilateral) triangle has 2 valid mirror-symmetric vertex correspondences!',
    workedSolution: 'A↔P is fixed, while base vertices (B,C) can map to (Q,R) or (R,Q): PQR or PRQ.',
  },
  {
    id: 's7-cor-a1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'vertex-correspondence',
    rewardConceptId: 'vertex-correspondence',
    difficulty: 'advanced',
    miniGameId: 'correspondence-quest',
    inputMode: 'correspondence-match',
    prompt: '△ABC and △XYZ are congruent EQUILATERAL triangles. Enter any valid congruence statement △ABC ≅ △___.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS.equilateral,
        vertexLabels: ['A', 'B', 'C'],
        sideMarks: { ab: 1, bc: 1, ca: 1 },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS.equilateral,
        vertexLabels: ['X', 'Y', 'Z'],
        sideMarks: { ab: 1, bc: 1, ca: 1 },
      },
    },
    correspondenceConfig: {
      sourceLabels: ['A', 'B', 'C'],
      targetLabels: ['X', 'Y', 'Z'],
      sourceVertices: CONGRUENCE_PRESETS.equilateral,
      targetVertices: CONGRUENCE_PRESETS.equilateral,
    },
    correctValue: 'XYZ',
    acceptedValues: ['XYZ', 'XZY', 'YXZ', 'YZX', 'ZXY', 'ZYX'],
    hints: [
      'All three sides and all three 60° angles are equal.',
      'Any corner of △ABC matches any corner of △XYZ.',
      'All 6 orderings of X, Y, Z are valid!',
    ],
    conceptExplanation: 'An equilateral triangle has 6 symmetry mappings, so all 6 vertex permutations are valid.',
    workedSolution: 'XYZ, XZY, YXZ, YZX, ZXY, ZYX are all valid correspondences.',
  },
];

export function generateCorrespondenceQuestQuestions(
  difficulty: DifficultyTier
): CongruenceQuestion[] {
  return filterByTier(CORRESPONDENCE_BANK, difficulty);
}

// ============================================================
// 6. False Evidence (Spot Invalid AAA / SSA / Non-Included Traps)
// ============================================================

const FALSE_EVIDENCE_BANK: CongruenceQuestion[] = [
  {
    id: 's7-fe-b1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'insufficient-congruence',
    rewardConceptId: 'insufficient-congruence',
    difficulty: 'beginner',
    miniGameId: 'false-evidence',
    inputMode: 'multiple-choice',
    prompt: 'A student claims: "∠A=∠P=50°, ∠B=∠Q=60°, ∠C=∠R=70°, so △ABC ≅ △PQR by AAA!" What is wrong with this claim?',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['right-345'],
        vertexLabels: ['A', 'B', 'C'],
        angleLabels: { a: '50°', b: '60°', c: '70°' },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scaled-6810'],
        vertexLabels: ['P', 'Q', 'R'],
        angleLabels: { a: '50°', b: '60°', c: '70°' },
      },
      notToScale: true,
    },
    choices: [
      { value: 'aaa-not-congruence', label: 'AAA only guarantees similarity (same shape), NOT equal side sizes' },
      { value: 'angles-dont-sum', label: '50° + 60° + 70° does not equal 180°' },
      { value: 'need-4-angles', label: 'A triangle needs 4 matching angles for congruence' },
      { value: 'nothing-wrong', label: 'Nothing is wrong — AAA proves congruence' },
    ],
    correctValue: 'aaa-not-congruence',
    hints: [
      'Check 50 + 60 + 70 = 180° — the angles themselves are valid.',
      'Can a tiny triangle and a giant poster triangle both have 50°, 60°, 70°?',
      'Yes! At least ONE side length is required for congruence.',
    ],
    conceptExplanation: 'AAA never locks size; scaled triangles have identical angles.',
    workedSolution: 'AAA guarantees similarity, not congruence.',
  },
  {
    id: 's7-fe-b2',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'insufficient-congruence',
    rewardConceptId: 'insufficient-congruence',
    difficulty: 'beginner',
    miniGameId: 'false-evidence',
    inputMode: 'multiple-choice',
    prompt: 'Spot the trap! Both triangles have ∠A = 30°, adjacent side AC = 10, and opposite side BC = 7. Does this guarantee congruence?',
    diagram: {
      mode: 'single',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['A', 'B', 'C'],
        angleLabels: { a: '30°' },
        sideLabels: { ca: '10', bc: '7' },
      },
      notToScale: true,
    },
    choices: [
      { value: 'ssa-ambiguous', label: 'No — SSA is ambiguous: two DIFFERENT noncongruent triangles fit (30°, 7, 10)' },
      { value: 'yes-sas', label: 'Yes — it proves congruence by SAS' },
      { value: 'yes-rhs', label: 'Yes — it proves congruence by RHS' },
      { value: 'impossible', label: 'Impossible — no triangle can have side 7 opposite 30°' },
    ],
    correctValue: 'ssa-ambiguous',
    hints: [
      'Check whether ∠A (30°) sits between sides AC (10) and BC (7).',
      'AC and BC meet at C, NOT at A! So ∠A is non-included (SSA).',
      'Side 7 can swing to two spots on ray AB (AB ≈ 13.56 or AB ≈ 3.76)!',
    ],
    conceptExplanation: 'SSA (A=30°, a=7, b=10) produces 2 distinct noncongruent triangles.',
    workedSolution: 'Since 10·sin(30°)=5 < 7 < 10, two distinct triangles exist — SSA fails.',
  },
  {
    id: 's7-fe-i1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'insufficient-congruence',
    rewardConceptId: 'insufficient-congruence',
    difficulty: 'intermediate',
    miniGameId: 'false-evidence',
    inputMode: 'multiple-choice',
    prompt: 'Triangle 1 has AB=6, BC=8, ∠B=50°. Triangle 2 has DE=6, EF=8, ∠D=50°. Are they guaranteed congruent by SAS?',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['A', 'B', 'C'],
        sideLabels: { ab: '6', bc: '8' },
        angleLabels: { b: '50°' },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['D', 'E', 'F'],
        sideLabels: { ab: '6', bc: '8' },
        angleLabels: { a: '50°' },
      },
      notToScale: true,
    },
    choices: [
      { value: 'no-not-included', label: 'No — ∠B is included in Triangle 1, but ∠D is NOT included between DE and EF!' },
      { value: 'yes-sas', label: 'Yes — both have 6, 8, and 50°' },
      { value: 'yes-aas', label: 'Yes — by AAS' },
      { value: 'yes-sss', label: 'Yes — by SSS' },
    ],
    correctValue: 'no-not-included',
    hints: [
      'In Triangle 1, ∠B sits between sides AB (6) and BC (8) → SAS.',
      'In Triangle 2, sides DE (6) and EF (8) meet at E — NOT at D!',
      'So Triangle 2 only has SSA, not SAS.',
    ],
    conceptExplanation: 'For SAS, the equal angle MUST be in the corresponding included position in BOTH triangles.',
    workedSolution: '∠D is not between DE and EF, so Triangle 2 has SSA rather than SAS.',
  },
  {
    id: 's7-fe-a1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'insufficient-congruence',
    rewardConceptId: 'insufficient-congruence',
    difficulty: 'advanced',
    miniGameId: 'false-evidence',
    inputMode: 'multiple-choice',
    prompt: '△ABC has ∠A=40°, ∠B=65°, BC=10. △DEF has ∠D=40°, ∠E=65°, DE=10. A student writes "Both have 40°, 65°, and side 10 → Congruent by AAS!" Spot the error!',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['A', 'B', 'C'],
        angleLabels: { a: '40°', b: '65°' },
        sideLabels: { bc: '10' },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['D', 'E', 'F'],
        angleLabels: { a: '40°', b: '65°' },
        sideLabels: { ab: '10' },
      },
      notToScale: true,
    },
    choices: [
      { value: 'wrong-position', label: 'Side 10 is opposite 40° in △ABC (BC), but included between 40° & 65° in △DEF (DE)!' },
      { value: 'angles-bad', label: '40° and 65° cannot exist in the same triangle' },
      { value: 'aas-invalid', label: 'AAS is never a valid congruence theorem' },
      { value: 'no-error', label: 'There is no error — they are congruent' },
    ],
    correctValue: 'wrong-position',
    hints: [
      'Check which angles face side 10 in each triangle.',
      'In △ABC, BC=10 faces 40°. In △DEF, DE=10 faces ∠F = 75°!',
      'Non-corresponding sides with length 10 create two different-sized similar triangles.',
    ],
    conceptExplanation: 'AAS requires the equal side to sit in the SAME corresponding position relative to the angles.',
    workedSolution: 'BC faces 40° whereas DE faces 75°; the side length 10 does not correspond.',
  },
];

export function generateFalseEvidenceQuestions(difficulty: DifficultyTier): CongruenceQuestion[] {
  return filterByTier(FALSE_EVIDENCE_BANK, difficulty);
}

// ============================================================
// 7. Congruence Puzzle (CPCTC Unknown Sides & Angles)
// ============================================================

const PUZZLE_BANK: CongruenceQuestion[] = [
  {
    id: 's7-puz-b1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'cpctc-reasoning',
    rewardConceptId: 'cpctc-reasoning',
    difficulty: 'beginner',
    miniGameId: 'congruence-puzzle',
    inputMode: 'numeric',
    prompt: '△ABC ≅ △DEF. If AC = 9 cm and BC = 12 cm, how long is DF (in cm)?',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['right-345'],
        vertexLabels: ['A', 'B', 'C'],
        sideLabels: { bc: '12', ca: '9' },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['right-345-rotated'],
        vertexLabels: ['D', 'E', 'F'],
        sideLabels: { ca: '?' },
      },
      notToScale: true,
    },
    correctValue: '9',
    unitSuffix: ' cm',
    hints: [
      'Use the vertex order △ABC ≅ △DEF.',
      '1st and 3rd letters A,C match 1st and 3rd letters D,F.',
      'So DF = AC = 9 cm.',
    ],
    conceptExplanation: 'By CPCTC, AC corresponds directly to DF.',
    workedSolution: 'A↔D and C↔F → DF = AC = 9 cm.',
  },
  {
    id: 's7-puz-b2',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'cpctc-reasoning',
    rewardConceptId: 'cpctc-reasoning',
    difficulty: 'beginner',
    miniGameId: 'congruence-puzzle',
    inputMode: 'numeric',
    prompt: '△ABC ≅ △FED. If ∠A = 48° and ∠B = 72°, what is the measure of ∠D (in degrees)?',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['A', 'B', 'C'],
        angleLabels: { a: '48°', b: '72°' },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['F', 'E', 'D'],
        angleLabels: { c: '?' },
      },
      notToScale: true,
    },
    correctValue: '60',
    unitSuffix: '°',
    hints: [
      'From △ABC ≅ △FED, vertex D matches vertex C (both 3rd position).',
      'Find ∠C first: 180° − 48° − 72°.',
      '180° − 120° = 60°, so ∠D = ∠C = 60°.',
    ],
    conceptExplanation: 'Combining the 180° angle sum with vertex correspondence gives ∠D = ∠C = 60°.',
    workedSolution: '∠C = 180 − (48 + 72) = 60°; since C↔D, ∠D = 60°.',
  },
  {
    id: 's7-puz-i1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'cpctc-reasoning',
    rewardConceptId: 'cpctc-reasoning',
    difficulty: 'intermediate',
    miniGameId: 'congruence-puzzle',
    inputMode: 'numeric',
    prompt: '△PQR ≅ △LMN. If PQ = 3x − 1 and LM = 14, find x.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['P', 'Q', 'R'],
        sideLabels: { ab: '3x − 1' },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['L', 'M', 'N'],
        sideLabels: { ab: '14' },
      },
      notToScale: true,
    },
    correctValue: '5',
    hints: [
      'P↔L and Q↔M, so PQ = LM.',
      'Solve 3x − 1 = 14.',
      '3x = 15 → x = 5.',
    ],
    conceptExplanation: 'Equating corresponding sides PQ and LM produces 3x − 1 = 14 → x = 5.',
    workedSolution: '3x − 1 = 14 → 3x = 15 → x = 5.',
  },
  {
    id: 's7-puz-a1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'cpctc-reasoning',
    rewardConceptId: 'cpctc-reasoning',
    difficulty: 'advanced',
    miniGameId: 'congruence-puzzle',
    inputMode: 'numeric',
    prompt: '△ABC ≅ △ZYX. If ∠A = (4x + 8)°, ∠Y = 52°, and ∠X = 68°, solve for x.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['A', 'B', 'C'],
        angleLabels: { a: '4x+8' },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['Z', 'Y', 'X'],
        angleLabels: { b: '52°', c: '68°' },
      },
      notToScale: true,
    },
    correctValue: '13',
    hints: [
      'First find ∠Z inside △ZYX: 180° − 52° − 68° = 60°.',
      'Since △ABC ≅ △ZYX, first letter A matches first letter Z → ∠A = ∠Z = 60°.',
      'Solve 4x + 8 = 60 → 4x = 52 → x = 13.',
    ],
    conceptExplanation: 'Use triangle angle sum on △ZYX to find ∠Z = 60°, then match ∠A = ∠Z.',
    workedSolution: '∠Z = 180 − 52 − 68 = 60°. 4x + 8 = 60 → 4x = 52 → x = 13.',
  },
];

export function generateCongruencePuzzleQuestions(difficulty: DifficultyTier): CongruenceQuestion[] {
  return filterByTier(PUZZLE_BANK, difficulty);
}

// ============================================================
// 8. Reasoning Master (Guided Multi-Step Congruence Reasoning)
// NOTE: Tagged as geometry-problem (NOT mathematical-proof; Proof Builder is Phase 8)
// ============================================================

const REASONING_MASTER_BANK: CongruenceQuestion[] = [
  {
    id: 's7-rm-b1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'cpctc-reasoning',
    rewardConceptId: 'cpctc-reasoning',
    difficulty: 'beginner',
    miniGameId: 'reasoning-master',
    inputMode: 'reasoning-steps',
    prompt: 'Bowtie Reasoning: Lines AC and BD cross at E, with AE = CE and BE = DE. Follow the 3 guided steps to show AB = CD.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['A', 'B', 'E'],
        sideMarks: { ab: 1, bc: 2 },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['C', 'D', 'E'],
        sideMarks: { ab: 1, bc: 2 },
      },
      notToScale: true,
      caption: 'Crossing segments create vertically opposite angles at E',
    },
    reasoningSteps: [
      {
        id: 'step-1',
        prompt: 'Step 1: Why does ∠AEB = ∠CED at the crossing point E?',
        choices: [
          { value: 'vertically-opposite', label: 'Vertically opposite angles are equal' },
          { value: 'cpctc-early', label: 'By CPCTC (since triangles are already congruent)' },
          { value: 'right-angle', label: 'All intersecting lines form 90° angles' },
        ],
        correctValue: 'vertically-opposite',
        stepExplanation: 'Avoid circular reasoning! Vertically opposite angles match before proving congruence.',
      },
      {
        id: 'step-2',
        prompt: 'Step 2: Which criterion now establishes △AEB ≅ △CED?',
        choices: [
          { value: 'SAS', label: 'SAS (AE=CE, included ∠AEB=∠CED, BE=DE)' },
          { value: 'SSS', label: 'SSS (AB=CD is already known)' },
          { value: 'RHS', label: 'RHS (right angle + hypotenuse)' },
        ],
        correctValue: 'SAS',
        stepExplanation: 'AE=CE and BE=DE enclose ∠AEB=∠CED at vertex E → SAS.',
      },
      {
        id: 'step-3',
        prompt: 'Step 3: How do we conclude AB = CD?',
        choices: [
          { value: 'cpctc', label: 'Corresponding sides of congruent triangles are equal (CPCTC)' },
          { value: 'aaa', label: 'By AAA similarity' },
          { value: 'midpoint', label: 'Because AB and CD are always parallel' },
        ],
        correctValue: 'cpctc',
        stepExplanation: 'Once △AEB ≅ △CED, corresponding sides AB and CD must be equal.',
      },
    ],
    correctValue: 'rm-bowtie',
    hints: [
      'Never assume AB = CD (what you want to prove!) inside Step 1 or Step 2.',
      'Step 1 uses vertically opposite angles at E.',
      'Two sides + included vertical angle → SAS → CPCTC.',
    ],
    conceptExplanation: 'Vertically opposite angles + two equal segment pairs yield SAS congruence and AB = CD.',
    workedSolution: '1) ∠AEB=∠CED (vertically opposite) → 2) △AEB≅△CED (SAS) → 3) AB=CD (CPCTC).',
  },
  {
    id: 's7-rm-i1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'cpctc-reasoning',
    rewardConceptId: 'cpctc-reasoning',
    difficulty: 'intermediate',
    miniGameId: 'reasoning-master',
    inputMode: 'reasoning-steps',
    prompt: 'Shared-Side Reasoning: In △ABD and △CBD, AD = CD and BD bisects ∠ADC (∠ADB = ∠CDB). Guide the chain showing ∠A = ∠C.',
    diagram: {
      mode: 'shared-edge',
      primary: {
        vertices: { a: { x: 75, y: 195 }, b: { x: 165, y: 75 }, c: { x: 165, y: 195 } },
        vertexLabels: ['A', 'B', 'D'],
        sideMarks: { ca: 1 },
        angleMarks: { c: 1 },
      },
      secondary: {
        vertices: { a: { x: 255, y: 195 }, b: { x: 165, y: 75 }, c: { x: 165, y: 195 } },
        vertexLabels: ['C', 'B', 'D'],
        sideMarks: { ca: 1 },
        angleMarks: { c: 1 },
      },
      sharedLabel: 'Shared BD',
    },
    reasoningSteps: [
      {
        id: 'step-1',
        prompt: 'Step 1: Which extra shared measurement connects both triangles?',
        choices: [
          { value: 'bd-shared', label: 'BD = BD (common / shared side)' },
          { value: 'ab-cb', label: 'AB = CB (already assumed equal)' },
          { value: 'ac-90', label: '∠A = ∠C = 90° automatically' },
        ],
        correctValue: 'bd-shared',
        stepExplanation: 'Both triangles share side BD (reflexive property), whereas AB=CB is not given yet.',
      },
      {
        id: 'step-2',
        prompt: 'Step 2: Which theorem proves △ABD ≅ △CBD?',
        choices: [
          { value: 'SAS', label: 'SAS (AD=CD, ∠ADB=∠CDB, BD=BD)' },
          { value: 'ASA', label: 'ASA (∠A=∠C already known)' },
          { value: 'SSA', label: 'SSA (Side-Side-Angle)' },
        ],
        correctValue: 'SAS',
        stepExplanation: 'Angle ∠ADB sits between AD and shared BD → SAS.',
      },
      {
        id: 'step-3',
        prompt: 'Step 3: Why must ∠A = ∠C?',
        choices: [
          { value: 'cpctc', label: 'Corresponding angles of congruent triangles △ABD ≅ △CBD match' },
          { value: 'vert-opp', label: 'They are vertically opposite angles' },
          { value: 'supplementary', label: 'They sum to 180°' },
        ],
        correctValue: 'cpctc',
        stepExplanation: 'First letters A and C match in △ABD ≅ △CBD, so ∠A = ∠C.',
      },
    ],
    correctValue: 'rm-shared',
    hints: [
      'A shared edge between two adjacent triangles always equals itself (BD = BD).',
      'The angle at D sits right between AD and BD.',
      'SAS congruence gives ∠A = ∠C via corresponding parts.',
    ],
    conceptExplanation: 'Shared side BD plus given AD=CD and ∠ADB=∠CDB establishes SAS and ∠A=∠C.',
    workedSolution: 'BD=BD (shared) + SAS → △ABD ≅ △CBD → ∠A=∠C.',
  },
  {
    id: 's7-rm-a1',
    stageLevelId: 'mm-07-congruence',
    conceptId: 'congruence-aas',
    rewardConceptId: 'congruence-aas',
    difficulty: 'advanced',
    miniGameId: 'reasoning-master',
    inputMode: 'reasoning-steps',
    prompt: 'Equivalent Reasoning Check: Parallel lines AB ∥ CD and equal segments AB = CD meet along transversal BD (with crossing diagonals AC & BD at E). Complete the reasoning for △ABE ≅ △CDE.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['A', 'B', 'E'],
        sideMarks: { ab: 1 },
        angleMarks: { a: 1, b: 2 },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['C', 'D', 'E'],
        sideMarks: { ab: 1 },
        angleMarks: { a: 1, b: 2 },
      },
      notToScale: true,
    },
    reasoningSteps: [
      {
        id: 'step-1',
        prompt: 'Step 1: Using AB ∥ CD, identify an equal pair of alternate interior angles.',
        choices: [
          { value: 'alt-int-b-d', label: '∠ABE = ∠CDE (alternate interior angles on transversal BD)' },
          { value: 'alt-int-a-c', label: '∠BAE = ∠DCE (alternate interior angles on transversal AC)' },
          { value: 'co-int', label: '∠ABE + ∠CDE = 180° (co-interior)' },
        ],
        correctValue: 'alt-int-b-d',
        acceptedValues: ['alt-int-b-d', 'alt-int-a-c'],
        stepExplanation: 'Either alternate interior pair (∠ABE=∠CDE or ∠BAE=∠DCE) is valid from AB ∥ CD!',
      },
      {
        id: 'step-2',
        prompt: 'Step 2: Choose a second valid angle pair (vertical angles at E or the other alternate interior pair).',
        choices: [
          { value: 'vert-e', label: '∠AEB = ∠CED (vertically opposite angles at E)' },
          { value: 'other-alt-int', label: 'Second alternate interior pair (∠BAE = ∠DCE or ∠ABE = ∠CDE)' },
          { value: 'assume-be-de', label: 'BE = DE because E is already proven a midpoint' },
        ],
        correctValue: 'vert-e',
        acceptedValues: ['vert-e', 'other-alt-int'],
        stepExplanation: 'Both vertically opposite angles and the second alternate interior pair are valid without assuming E is a midpoint!',
      },
      {
        id: 'step-3',
        prompt: 'Step 3: With AB = CD and two angle pairs equal, which valid criterion(s) apply?',
        choices: [
          { value: 'ASA', label: 'ASA (using ∠BAE=∠DCE, AB=CD, ∠ABE=∠CDE)' },
          { value: 'AAS', label: 'AAS (using one alternate interior angle, vertical ∠E, and side AB=CD)' },
          { value: 'AAA', label: 'AAA (three angles only)' },
        ],
        correctValue: 'ASA',
        acceptedValues: ['ASA', 'AAS'],
        stepExplanation: 'Depending on which two angle pairs you chose in Steps 1–2, BOTH ASA and AAS are valid congruence paths!',
      },
    ],
    correctValue: 'rm-parallel-equiv',
    hints: [
      'Parallel lines AB ∥ CD give two valid pairs of alternate interior angles.',
      'Vertical angles at E are also always equal — never assume E is the midpoint before proving congruence!',
      'Both ASA (if both alternate interior pairs used) and AAS (if vertical angles used) are valid here.',
    ],
    conceptExplanation: 'Multiple valid reasoning chains exist (ASA via two alt-int pairs or AAS via one alt-int + vertical angles).',
    workedSolution: 'AB∥CD gives alt-int angles; combine with vertical angles (AAS) or 2nd alt-int pair (ASA).',
  },
];

export function generateReasoningMasterQuestions(
  difficulty: DifficultyTier
): CongruenceQuestion[] {
  return filterByTier(REASONING_MASTER_BANK, difficulty);
}

// ============================================================
// Stage 07 Challenge Deck (Untimed, 3 Selectable Tiers)
// ============================================================

export function generateStage7ChallengeQuestions(
  difficulty: DifficultyTier
): CongruenceQuestion[] {
  const beginnerDeck: CongruenceQuestion[] = [
    TRIANGLE_TWIN_BANK[0],
    TRIANGLE_TWIN_BANK[1],
    DETECTIVE_BANK[0],
    DETECTIVE_BANK[1],
    DETECTIVE_BANK[2],
    FALSE_EVIDENCE_BANK[0],
    CORRESPONDENCE_BANK[0],
    PUZZLE_BANK[0],
  ];

  const intermediateDeck: CongruenceQuestion[] = [
    TRIANGLE_TWIN_BANK[3],
    DETECTIVE_BANK[3],
    DETECTIVE_BANK[4],
    FALSE_EVIDENCE_BANK[1],
    FALSE_EVIDENCE_BANK[2],
    CORRESPONDENCE_BANK[2],
    PUZZLE_BANK[2],
    REASONING_MASTER_BANK[1],
  ];

  const advancedDeck: CongruenceQuestion[] = [
    TRIANGLE_TWIN_BANK[5],
    DETECTIVE_BANK[5],
    FALSE_EVIDENCE_BANK[3],
    CORRESPONDENCE_BANK[3],
    PUZZLE_BANK[3],
    REASONING_MASTER_BANK[2],
    REPLICA_BANK[2],
    SUPERPOSITION_BANK[4],
  ];

  const chosen =
    difficulty === 'beginner'
      ? beginnerDeck
      : difficulty === 'intermediate'
      ? intermediateDeck
      : advancedDeck;

  return chosen.map((q, idx) => ({
    ...q,
    id: `s7-chal-${difficulty}-${idx + 1}-${q.id}`,
    miniGameId: 'congruence-challenge',
    difficulty,
  }));
}
