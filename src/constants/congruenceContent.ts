import {
  CongruenceDiscoverLesson,
  CongruenceExploreMission,
  TriangleVertices,
} from '../types';
import { applyRigidTransform } from '../algorithms/congruenceMath';

export const CONGRUENCE_PRESETS: Record<
  | 'right-345'
  | 'right-345-rotated'
  | 'right-345-reflected'
  | 'scaled-6810'
  | 'scalene-131415'
  | 'isosceles-acute'
  | 'equilateral',
  TriangleVertices
> = {
  // 25 px = 1 unit -> AC = 3, AB = 4, BC = 5
  'right-345': {
    a: { x: 65, y: 195 },
    b: { x: 165, y: 195 },
    c: { x: 65, y: 120 },
  },
  'right-345-rotated': applyRigidTransform(
    {
      a: { x: 65, y: 195 },
      b: { x: 165, y: 195 },
      c: { x: 65, y: 120 },
    },
    { dx: 0, dy: -10, rotationDeg: 55, reflectX: false }
  ),
  'right-345-reflected': applyRigidTransform(
    {
      a: { x: 65, y: 195 },
      b: { x: 165, y: 195 },
      c: { x: 65, y: 120 },
    },
    { dx: 0, dy: 0, rotationDeg: -25, reflectX: true }
  ),
  // Scaled x2 -> NOT congruent to 3-4-5!
  'scaled-6810': {
    a: { x: 45, y: 215 },
    b: { x: 205, y: 215 },
    c: { x: 45, y: 95 },
  },
  'scalene-131415': {
    a: { x: 55, y: 200 },
    b: { x: 195, y: 200 },
    c: { x: 105, y: 80 },
  },
  'isosceles-acute': {
    a: { x: 125, y: 65 },
    b: { x: 65, y: 200 },
    c: { x: 185, y: 200 },
  },
  equilateral: {
    a: { x: 125, y: 69 },
    b: { x: 60, y: 181.58 },
    c: { x: 190, y: 181.58 },
  },
};

export const CONGRUENCE_DISCOVER_LESSONS: CongruenceDiscoverLesson[] = [
  {
    id: 's7-les-01-definition',
    stageLevelId: 'mm-07-congruence',
    order: 1,
    conceptId: 'congruence-definition',
    title: '1. What Does Congruent (≅) Mean?',
    definition:
      'Two triangles are congruent (written △ABC ≅ △DEF) when they have the EXACT same shape AND the EXACT same size. If you could lift one triangle and place it flat on top of the other (even turned or flipped), every side and every angle matches.',
    keyConditions: [
      'All 3 pairs of corresponding sides have equal length.',
      'All 3 pairs of corresponding interior angles have equal measure.',
      'Same shape alone (just stretched or shrunk) is NOT congruent.',
    ],
    workedExample:
      'A 3-4-5 triangle turned sideways is still congruent to another 3-4-5 triangle. A 6-8-10 triangle has the same angles, but its sides are doubled — so it is NOT congruent.',
    readAloudText:
      'Two triangles are congruent when they have both the exact same shape and the exact same size. Turning or flipping a triangle keeps it congruent, while stretching or shrinking breaks congruence.',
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
      caption: '△ABC ≅ △DEF: identical 3-4-5 side lengths and angles despite rotation',
    },
    checkQuestion: {
      id: 's7-les-01-q',
      stageLevelId: 'mm-07-congruence',
      conceptId: 'congruence-definition',
      rewardConceptId: 'congruence-definition',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Which pair of triangles is ALWAYS congruent?',
      diagram: {
        mode: 'dual',
        primary: {
          vertices: CONGRUENCE_PRESETS['right-345'],
          vertexLabels: ['A', 'B', 'C'],
          sideLabels: { ab: '4', bc: '5', ca: '3' },
        },
        secondary: {
          vertices: CONGRUENCE_PRESETS['scaled-6810'],
          vertexLabels: ['P', 'Q', 'R'],
          sideLabels: { ab: '8', bc: '10', ca: '6' },
        },
      },
      choices: [
        { value: 'same-size-shape', label: 'Two triangles with sides 3, 4, 5 and sides 3, 4, 5 (one rotated)' },
        { value: 'doubled-sides', label: 'A 3-4-5 triangle and a 6-8-10 triangle' },
        { value: 'same-angles-only', label: 'Any two triangles with angles 50°, 60°, 70°' },
        { value: 'same-perimeter', label: 'Two triangles with perimeter 12 but sides 3-4-5 and 4-4-4' },
      ],
      correctValue: 'same-size-shape',
      hints: [
        'Congruent means BOTH equal angles AND equal side lengths.',
        'Scaling 3-4-5 up to 6-8-10 changes size.',
        'Rotation preserves every side and angle, so both 3-4-5 triangles are congruent.',
      ],
      conceptExplanation: 'Congruence requires exact equality of both shape and size.',
      workedSolution: 'Two 3-4-5 triangles remain congruent regardless of rotation or reflection.',
    },
  },
  {
    id: 's7-les-02-rigid-transforms',
    stageLevelId: 'mm-07-congruence',
    order: 2,
    conceptId: 'rigid-transformations',
    title: '2. Rigid Motions Preserve Congruence',
    definition:
      'Translation (sliding), Rotation (turning), and Reflection (mirror flipping) are rigid motions (isometries): they move a triangle without changing side lengths or angles. Dilation (scaling) changes size, so it does NOT preserve congruence.',
    keyConditions: [
      'Translate (dx, dy), Rotate (θ°), and Reflect preserve all lengths and angles.',
      'Superposition tests congruence by sliding, rotating, and flipping one triangle onto another.',
      'Scaling (factor k ≠ 1) creates a different-sized triangle and is NOT rigid.',
    ],
    workedExample:
      'Reflecting △ABC across a vertical mirror and turning it 40° leaves side lengths 13, 14, 15 completely unchanged.',
    readAloudText:
      'Rigid motions are translations, rotations, and reflections. They move or flip a triangle without changing its side lengths or angle measures. Scaling changes size, so it is not a rigid motion.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['right-345'],
        vertexLabels: ['A', 'B', 'C'],
        sideMarks: { ab: 2, bc: 3, ca: 1 },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['right-345-reflected'],
        vertexLabels: ['M', 'N', 'P'],
        sideMarks: { ab: 2, bc: 3, ca: 1 },
      },
      showRigidTransformArrows: true,
      caption: 'Mirror flip + turn preserves every side and angle',
    },
    checkQuestion: {
      id: 's7-les-02-q',
      stageLevelId: 'mm-07-congruence',
      conceptId: 'rigid-transformations',
      rewardConceptId: 'rigid-transformations',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Which action breaks congruence because it is NOT a rigid transformation?',
      diagram: {
        mode: 'single',
        primary: {
          vertices: CONGRUENCE_PRESETS['right-345'],
          vertexLabels: ['A', 'B', 'C'],
        },
      },
      choices: [
        { value: 'scale', label: 'Scaling all sides by a factor of 1.5' },
        { value: 'reflect', label: 'Reflecting (mirror flipping) across a vertical line' },
        { value: 'rotate', label: 'Rotating 90° clockwise around its center' },
        { value: 'translate', label: 'Sliding 80 pixels right and 20 pixels up' },
      ],
      correctValue: 'scale',
      hints: [
        'Rigid motions keep every distance between vertices identical.',
        'Translating, rotating, and reflecting never stretch or shrink sides.',
        'Scaling by 1.5 multiplies every side length by 1.5.',
      ],
      conceptExplanation: 'Only rigid motions (translate, rotate, reflect) preserve congruence.',
      workedSolution: 'Scaling alters side lengths, breaking congruence when k ≠ 1.',
    },
  },
  {
    id: 's7-les-03-correspondence',
    stageLevelId: 'mm-07-congruence',
    order: 3,
    conceptId: 'vertex-correspondence',
    title: '3. Vertex Correspondence Order Matters',
    definition:
      'When writing △ABC ≅ △FED, letter order tells you exactly which corners and sides match: 1st matches 1st (A ↔ F), 2nd matches 2nd (B ↔ E), and 3rd matches 3rd (C ↔ D).',
    keyConditions: [
      'A ↔ F, B ↔ E, C ↔ D means ∠A = ∠F, ∠B = ∠E, ∠C = ∠D.',
      'Adjacent letter pairs give equal sides: AB = FE, BC = ED, CA = DF.',
      'Reordering target letters swaps which sides match — check angles or tick marks carefully!',
    ],
    workedExample:
      'If ∠A = 90°, ∠B = 37°, ∠C = 53° and in △DEF we have ∠F = 90°, ∠E = 37°, ∠D = 53°, then △ABC ≅ △FED.',
    readAloudText:
      'In a congruence statement, letter order matters. Each position matches the corresponding corner: first letter to first letter, second to second, and third to third.',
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
      caption: 'Right angle A matches F, 37° B matches E, 53° C matches D → △ABC ≅ △FED',
    },
    checkQuestion: {
      id: 's7-les-03-q',
      stageLevelId: 'mm-07-congruence',
      conceptId: 'vertex-correspondence',
      rewardConceptId: 'vertex-correspondence',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'correspondence-match',
      prompt: 'If △ABC ≅ △PQR has ∠A↔∠Q, ∠B↔∠R, and ∠C↔∠P, complete △ABC ≅ △___ (3 letters).',
      diagram: {
        mode: 'dual',
        primary: {
          vertices: CONGRUENCE_PRESETS['scalene-131415'],
          vertexLabels: ['A', 'B', 'C'],
          angleMarks: { a: 1, b: 2, c: 3 },
        },
        secondary: {
          vertices: CONGRUENCE_PRESETS['scalene-131415'],
          vertexLabels: ['Q', 'R', 'P'],
          angleMarks: { a: 1, b: 2, c: 3 },
        },
      },
      choices: [
        { value: 'QRP', label: '△QRP' },
        { value: 'PQR', label: '△PQR' },
        { value: 'RPQ', label: '△RPQ' },
        { value: 'PRQ', label: '△PRQ' },
      ],
      correctValue: 'QRP',
      hints: [
        'Write the partner of A first, then the partner of B, then the partner of C.',
        'A matches Q, B matches R, C matches P.',
        'Put them in order: QRP.',
      ],
      conceptExplanation: 'Matching vertices position-by-position yields △ABC ≅ △QRP.',
      workedSolution: 'A↔Q, B↔R, C↔P gives △ABC ≅ △QRP.',
    },
  },
  {
    id: 's7-les-04-sss',
    stageLevelId: 'mm-07-congruence',
    order: 4,
    conceptId: 'congruence-sss',
    title: '4. SSS (Side–Side–Side)',
    definition:
      'If all three sides of one triangle are equal in length to all three corresponding sides of another triangle, the triangles MUST be congruent (SSS). Triangles are rigid — locking three side lengths locks all three angles.',
    keyConditions: [
      'AB = DE, BC = EF, and CA = FD (with matching tick counts 1, 2, 3).',
      'No angle measurements are needed once all 3 side pairs match.',
    ],
    workedExample:
      'Two triangles both have sides 5 cm, 7 cm, and 9 cm. No matter how you turn or flip them, they lock into congruent shapes by SSS.',
    readAloudText:
      'Side-Side-Side, or SSS, guarantees congruence when all three pairs of corresponding sides are equal. Locking three side lengths locks the entire triangle shape.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['A', 'B', 'C'],
        sideMarks: { ab: 1, bc: 2, ca: 3 },
        sideLabels: { ab: '7', bc: '8', ca: '6' },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['D', 'E', 'F'],
        sideMarks: { ab: 1, bc: 2, ca: 3 },
        sideLabels: { ab: '7', bc: '8', ca: '6' },
      },
      caption: 'Three matching side pairs → Congruent by SSS',
    },
    checkQuestion: {
      id: 's7-les-04-q',
      stageLevelId: 'mm-07-congruence',
      conceptId: 'congruence-sss',
      rewardConceptId: 'congruence-sss',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Which congruence theorem applies when only sides AB=DE=5, BC=EF=8, CA=FD=9 are given?',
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
        { value: 'AAA', label: 'AAA (Angle-Angle-Angle)' },
      ],
      correctValue: 'SSS',
      hints: [
        'Count how many side pairs vs angle pairs are marked.',
        'All three pairs of corresponding sides are known.',
        'Three matching sides = SSS.',
      ],
      conceptExplanation: 'Three pairs of equal corresponding sides satisfy SSS congruence.',
      workedSolution: 'Since AB=DE, BC=EF, and CA=FD, the triangles are congruent by SSS.',
    },
  },
  {
    id: 's7-les-05-sas',
    stageLevelId: 'mm-07-congruence',
    order: 5,
    conceptId: 'congruence-sas',
    title: '5. SAS (Side–Angle–Side) & Included Angle',
    definition:
      'If two sides and the INCLUDED angle (the corner formed where those two sides meet) of one triangle match two sides and the included angle of another, the triangles are congruent by SAS.',
    keyConditions: [
      'The angle MUST sit directly between the two marked sides (e.g. AB, ∠B, BC).',
      'If the angle is NOT between the two sides, it is SSA — NOT valid SAS!',
    ],
    workedExample:
      'With AB = 5, ∠A = 60°, AC = 7, the angle ∠A sits right between AB and AC, fixing side BC by the hinge rule → SAS!',
    readAloudText:
      'Side-Angle-Side, or SAS, requires two pairs of sides and the included angle tucked right between those two sides. If the angle is not between the two sides, SAS does not apply.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['A', 'B', 'C'],
        sideMarks: { ab: 1, ca: 2 },
        angleMarks: { a: 1 },
        sideLabels: { ab: '5', ca: '7' },
        angleLabels: { a: '60°' },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['D', 'E', 'F'],
        sideMarks: { ab: 1, ca: 2 },
        angleMarks: { a: 1 },
        sideLabels: { ab: '5', ca: '7' },
        angleLabels: { a: '60°' },
      },
      caption: '∠A and ∠D sit BETWEEN the two marked sides → SAS',
    },
    checkQuestion: {
      id: 's7-les-05-q',
      stageLevelId: 'mm-07-congruence',
      conceptId: 'congruence-sas',
      rewardConceptId: 'congruence-sas',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'If AB = DE and BC = EF, which angle MUST be equal to apply SAS?',
      diagram: {
        mode: 'dual',
        primary: {
          vertices: CONGRUENCE_PRESETS['scalene-131415'],
          vertexLabels: ['A', 'B', 'C'],
          sideMarks: { ab: 1, bc: 2 },
        },
        secondary: {
          vertices: CONGRUENCE_PRESETS['scalene-131415'],
          vertexLabels: ['D', 'E', 'F'],
          sideMarks: { ab: 1, bc: 2 },
        },
      },
      choices: [
        { value: 'B=E', label: '∠B = ∠E (the included angle where AB and BC meet)' },
        { value: 'A=D', label: '∠A = ∠D (not between AB and BC)' },
        { value: 'C=F', label: '∠C = ∠F (not between AB and BC)' },
        { value: 'any', label: 'Any angle in the triangle works equally well' },
      ],
      correctValue: 'B=E',
      hints: [
        'Which letter appears in both side AB and side BC?',
        'AB and BC meet at vertex B.',
        'So ∠B (matched with ∠E) is the included angle.',
      ],
      conceptExplanation: 'SAS requires the angle directly formed by the two known sides.',
      workedSolution: 'Sides AB and BC share vertex B, so ∠B = ∠E is the included angle.',
    },
  },
  {
    id: 's7-les-06-asa',
    stageLevelId: 'mm-07-congruence',
    order: 6,
    conceptId: 'congruence-asa',
    title: '6. ASA (Angle–Side–Angle)',
    definition:
      'If two angles and the INCLUDED side between them (the side connecting those two vertices) match between two triangles, the triangles are congruent by ASA.',
    keyConditions: [
      'Two pairs of corresponding angles match (e.g. ∠A = ∠D and ∠B = ∠E).',
      'The equal side is directly between those two angles (AB = DE).',
    ],
    workedExample:
      'Knowing ∠A = 45°, AB = 8, and ∠B = 70° forces the two rays from A and B to cross at exactly one third vertex C!',
    readAloudText:
      'Angle-Side-Angle, or ASA, guarantees congruence when two angles and the side connecting their vertices are equal.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['A', 'B', 'C'],
        angleMarks: { a: 1, b: 2 },
        sideMarks: { ab: 1 },
        sideLabels: { ab: '8' },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['D', 'E', 'F'],
        angleMarks: { a: 1, b: 2 },
        sideMarks: { ab: 1 },
        sideLabels: { ab: '8' },
      },
      caption: 'Side AB connects ∠A and ∠B → Congruent by ASA',
    },
    checkQuestion: {
      id: 's7-les-06-q',
      stageLevelId: 'mm-07-congruence',
      conceptId: 'congruence-asa',
      rewardConceptId: 'congruence-asa',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Given ∠A = ∠D = 50°, ∠B = ∠E = 65°, and included side AB = DE = 9, which theorem proves congruence?',
      diagram: {
        mode: 'dual',
        primary: {
          vertices: CONGRUENCE_PRESETS['scalene-131415'],
          vertexLabels: ['A', 'B', 'C'],
          angleMarks: { a: 1, b: 2 },
          sideMarks: { ab: 1 },
        },
        secondary: {
          vertices: CONGRUENCE_PRESETS['scalene-131415'],
          vertexLabels: ['D', 'E', 'F'],
          angleMarks: { a: 1, b: 2 },
          sideMarks: { ab: 1 },
        },
      },
      choices: [
        { value: 'ASA', label: 'ASA (Angle-Side-Angle)' },
        { value: 'SAS', label: 'SAS (Side-Angle-Side)' },
        { value: 'SSS', label: 'SSS (Side-Side-Side)' },
        { value: 'RHS', label: 'RHS (Right-Hypotenuse-Side)' },
      ],
      correctValue: 'ASA',
      hints: [
        'Two angles and one side are equal.',
        'Side AB touches both ∠A and ∠B.',
        'Side between two angles = ASA.',
      ],
      conceptExplanation: 'Two angles and their included connecting side satisfy ASA.',
      workedSolution: '∠A, side AB, and ∠B match ∠D, DE, and ∠E in order → ASA.',
    },
  },
  {
    id: 's7-les-07-aas',
    stageLevelId: 'mm-07-congruence',
    order: 7,
    conceptId: 'congruence-aas',
    title: '7. AAS (Angle–Angle–Side)',
    definition:
      'If two angles and a NON-INCLUDED corresponding side match, the triangles are congruent by AAS. Why? Knowing 2 angles automatically determines the 3rd angle (180° sum), which turns AAS into ASA!',
    keyConditions: [
      'Two pairs of corresponding angles match.',
      'One pair of corresponding sides OUTSIDE the two angles matches (e.g. BC = EF opposite ∠A and ∠D).',
      'Always match the side opposite the SAME corresponding angle.',
    ],
    workedExample:
      'If ∠A = ∠D = 40°, ∠B = ∠E = 75°, and BC = EF = 10 (opposite ∠A and ∠D), both triangles also have ∠C = ∠F = 65°, proving △ABC ≅ △DEF by AAS.',
    readAloudText:
      'Angle-Angle-Side, or AAS, guarantees congruence when two angles and a non-included corresponding side are equal, because knowing two angles automatically fixes the third angle.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['A', 'B', 'C'],
        angleMarks: { a: 1, b: 2 },
        sideMarks: { bc: 1 },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['D', 'E', 'F'],
        angleMarks: { a: 1, b: 2 },
        sideMarks: { bc: 1 },
      },
      caption: 'Two angles + side opposite ∠A/∠D (not between A and B) → AAS',
    },
    checkQuestion: {
      id: 's7-les-07-q',
      stageLevelId: 'mm-07-congruence',
      conceptId: 'congruence-aas',
      rewardConceptId: 'congruence-aas',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Why does AAS automatically guarantee congruence just like ASA?',
      diagram: {
        mode: 'single',
        primary: {
          vertices: CONGRUENCE_PRESETS['scalene-131415'],
          vertexLabels: ['A', 'B', 'C'],
          angleMarks: { a: 1, b: 2 },
          sideMarks: { bc: 1 },
        },
      },
      choices: [
        { value: 'third-angle', label: 'The 180° angle sum fixes the 3rd angle too, locking the included side' },
        { value: 'same-area', label: 'All triangles with two matching angles have the same perimeter' },
        { value: 'rhs-rule', label: 'Every AAS triangle must contain a 90° right angle' },
        { value: 'does-not', label: 'AAS does NOT guarantee congruence' },
      ],
      correctValue: 'third-angle',
      hints: [
        'Remember the three interior angles of a triangle always sum to 180°.',
        'If two angles match, the third angle must match as well.',
        'Once all three angles match, the known side becomes an included side for ASA.',
      ],
      conceptExplanation: 'Knowing two angles determines the third (180° − sum), reducing AAS to ASA.',
      workedSolution: 'The 180° triangle sum makes the third angles equal, linking AAS to ASA.',
    },
  },
  {
    id: 's7-les-08-rhs',
    stageLevelId: 'mm-07-congruence',
    order: 8,
    conceptId: 'congruence-rhs',
    title: '8. RHS / HL (Right Angle–Hypotenuse–Side)',
    definition:
      'In right triangles ONLY, if the right angle (90°), the hypotenuse (longest side opposite 90°), and one leg match, the triangles are congruent by RHS (also called HL: Hypotenuse-Leg).',
    keyConditions: [
      'R: Both triangles have a 90° right angle.',
      'H: Both hypotenuses (opposite 90°) have the same length.',
      'S: One corresponding leg has the same length.',
    ],
    workedExample:
      'Two right triangles each have hypotenuse 10 cm and one leg 6 cm. By the 3-4-5 ratio (6-8-10), the remaining leg MUST be 8 cm, making them congruent by RHS.',
    readAloudText:
      'For right triangles, RHS or Hypotenuse-Leg proves congruence when both triangles have a ninety-degree angle, equal hypotenuses, and one equal leg.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['right-345'],
        vertexLabels: ['A', 'B', 'C'],
        rightAngleVertex: 'A',
        sideLabels: { bc: '10', ca: '6' },
        sideMarks: { bc: 2, ca: 1 },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['right-345-rotated'],
        vertexLabels: ['D', 'E', 'F'],
        rightAngleVertex: 'A',
        sideLabels: { bc: '10', ca: '6' },
        sideMarks: { bc: 2, ca: 1 },
      },
      caption: '90° angle + Hypotenuse (10) + Leg (6) → Congruent by RHS / HL',
    },
    checkQuestion: {
      id: 's7-les-08-q',
      stageLevelId: 'mm-07-congruence',
      conceptId: 'congruence-rhs',
      rewardConceptId: 'congruence-rhs',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Be careful! Which markings prove congruence by RHS (Hypotenuse-Leg), NOT SAS?',
      diagram: {
        mode: 'dual',
        primary: {
          vertices: CONGRUENCE_PRESETS['right-345'],
          vertexLabels: ['A', 'B', 'C'],
          rightAngleVertex: 'A',
          sideMarks: { bc: 2, ca: 1 },
        },
        secondary: {
          vertices: CONGRUENCE_PRESETS['right-345'],
          vertexLabels: ['D', 'E', 'F'],
          rightAngleVertex: 'A',
          sideMarks: { bc: 2, ca: 1 },
        },
      },
      choices: [
        { value: 'right-hyp-leg', label: '∠A=∠D=90°, hypotenuse BC=EF=10, and leg AC=DF=6' },
        { value: 'two-legs-90', label: '∠A=∠D=90° and legs AB=DE=4, AC=DF=3 (no hypotenuse given)' },
        { value: 'any-two-sides', label: 'Two sides 6 and 10 with a 40° non-included angle' },
        { value: 'angles-only', label: 'Angles 90°, 37°, 53° with no sides given' },
      ],
      correctValue: 'right-hyp-leg',
      hints: [
        'RHS stands for Right angle + Hypotenuse + Side (leg).',
        'If two legs meet at 90°, that is actually SAS!',
        'You specifically need the 90° angle, hypotenuse opposite 90°, and one leg.',
      ],
      conceptExplanation: 'RHS requires a 90° angle, equal hypotenuse, and one equal leg.',
      workedSolution: 'Two legs with 90° between them is SAS; 90° + hypotenuse + leg is RHS.',
    },
  },
  {
    id: 's7-les-09-insufficient',
    stageLevelId: 'mm-07-congruence',
    order: 9,
    conceptId: 'insufficient-congruence',
    title: '9. Traps! Why AAA & SSA Are Insufficient',
    definition:
      'Knowing all 3 angles (AAA) locks the shape but NOT the size (triangles can be scaled copies). Knowing two sides and a non-included angle (SSA) can allow TWO different non-congruent triangles to hinge into place!',
    keyConditions: [
      'AAA = same shape, different sizes allowed (Similar, NOT necessarily Congruent).',
      'SSA = ambiguous case! Two distinct noncongruent triangles can satisfy ∠A=30°, a=7, b=10.',
      'Only when the non-included angle is 90° opposite the longest side (RHS) does it lock uniquely.',
    ],
    workedExample:
      'With ∠A = 30°, b = 10, a = 7, the opposite side length 7 can swing inward OR outward to hit the base ray, forming two different third sides (~13.56 and ~3.76)!',
    readAloudText:
      'Watch out for AAA and SSA! Angle-Angle-Angle locks shape but not size. Side-Side-Angle is ambiguous because two different triangles can share the same two sides and non-included angle.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['right-345'],
        vertexLabels: ['A', 'B', 'C'],
        angleLabels: { a: '90°', b: '37°', c: '53°' },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scaled-6810'],
        vertexLabels: ['P', 'Q', 'R'],
        angleLabels: { a: '90°', b: '37°', c: '53°' },
      },
      caption: 'AAA trap: identical 90°-37°-53° angles, completely different sizes!',
    },
    checkQuestion: {
      id: 's7-les-09-q',
      stageLevelId: 'mm-07-congruence',
      conceptId: 'insufficient-congruence',
      rewardConceptId: 'insufficient-congruence',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Which two combinations CANNOT guarantee triangle congruence in general?',
      diagram: {
        mode: 'single',
        primary: {
          vertices: CONGRUENCE_PRESETS['scalene-131415'],
          vertexLabels: ['A', 'B', 'C'],
          angleLabels: { a: '30°' },
          sideLabels: { ca: '10', bc: '7' },
        },
      },
      choices: [
        { value: 'AAA-SSA', label: 'AAA and SSA' },
        { value: 'SSS-SAS', label: 'SSS and SAS' },
        { value: 'ASA-AAS', label: 'ASA and AAS' },
        { value: 'SAS-RHS', label: 'SAS and RHS' },
      ],
      correctValue: 'AAA-SSA',
      hints: [
        'AAA has zero side lengths — can the triangle grow bigger?',
        'SSA puts the angle outside the two known sides — can the far side swing to two spots?',
        'AAA and SSA are both insufficient for congruence.',
      ],
      conceptExplanation: 'AAA misses scale, and SSA admits an ambiguous two-triangle hinge.',
      workedSolution: 'AAA and SSA are the two classic non-congruence traps.',
    },
  },
  {
    id: 's7-les-10-cpctc',
    stageLevelId: 'mm-07-congruence',
    order: 10,
    conceptId: 'cpctc-reasoning',
    title: '10. Using Congruence (CPCTC) to Find Unknowns',
    definition:
      'Once you establish △ABC ≅ △DEF using SSS, SAS, ASA, AAS, or RHS, EVERY remaining pair of corresponding sides and angles must also be equal (CPCTC: Corresponding Parts of Congruent Triangles are Congruent).',
    keyConditions: [
      'Step 1: Verify congruence using a valid criterion (SSS, SAS, ASA, AAS, or RHS).',
      'Step 2: Write vertices in exact corresponding order.',
      'Step 3: Equate corresponding unknown sides or angles to solve!',
    ],
    workedExample:
      'If △ABC ≅ △DEF by SAS and BC = 11 cm while EF = 2x + 3, then BC = EF gives 2x + 3 = 11, so x = 4.',
    readAloudText:
      'Once two triangles are shown congruent by SSS, SAS, ASA, AAS, or RHS, all of their remaining corresponding sides and angles must also match. We use this to solve for unknown lengths and angles.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['A', 'B', 'C'],
        sideMarks: { ab: 1, ca: 2 },
        angleMarks: { a: 1 },
        sideLabels: { bc: '11 cm' },
      },
      secondary: {
        vertices: CONGRUENCE_PRESETS['scalene-131415'],
        vertexLabels: ['D', 'E', 'F'],
        sideMarks: { ab: 1, ca: 2 },
        angleMarks: { a: 1 },
        sideLabels: { bc: '2x + 3' },
      },
      notToScale: true,
      caption: 'Triangles congruent by SAS → BC = EF → 2x + 3 = 11',
    },
    checkQuestion: {
      id: 's7-les-10-q',
      stageLevelId: 'mm-07-congruence',
      conceptId: 'cpctc-reasoning',
      rewardConceptId: 'cpctc-reasoning',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'Since △ABC ≅ △DEF, BC = EF. If BC = 11 and EF = 2x + 3, find x.',
      diagram: {
        mode: 'dual',
        primary: {
          vertices: CONGRUENCE_PRESETS['scalene-131415'],
          vertexLabels: ['A', 'B', 'C'],
          sideLabels: { bc: '11' },
        },
        secondary: {
          vertices: CONGRUENCE_PRESETS['scalene-131415'],
          vertexLabels: ['D', 'E', 'F'],
          sideLabels: { bc: '2x + 3' },
        },
        notToScale: true,
      },
      correctValue: '4',
      hints: [
        'Because △ABC ≅ △DEF, corresponding side BC equals EF.',
        'Set up the equation: 2x + 3 = 11.',
        'Subtract 3 (2x = 8) and divide by 2: x = 4.',
      ],
      conceptExplanation: 'Corresponding parts of congruent triangles are equal, giving 2x + 3 = 11 → x = 4.',
      workedSolution: 'BC = EF → 2x + 3 = 11 → 2x = 8 → x = 4.',
    },
  },
];

export const CONGRUENCE_EXPLORE_MISSIONS: CongruenceExploreMission[] = [
  {
    id: 's7-exp-superposition',
    stageLevelId: 'mm-07-congruence',
    labId: 'superposition-lab',
    title: 'Mission 1: Superposition & Scaling Test',
    instruction:
      'Use Translate, Rotate, and Mirror Flip to align the movable triangle directly on top of △ABC, AND toggle the Scale Counterexample once to observe why scaling breaks congruence.',
    targetDescription:
      'Overlap target within tolerance using rigid motions, then inspect the non-congruent scaling toggle.',
  },
  {
    id: 's7-exp-criteria',
    stageLevelId: 'mm-07-congruence',
    labId: 'criteria-lab',
    title: 'Mission 2: Congruence Criteria Builder',
    instruction:
      'Switch between at least 3 valid congruence modes (SSS, SAS, ASA, AAS, RHS) and vary the sliders to verify each set of constraints locks one unique rigid triangle.',
    targetDescription: 'Inspect 3 distinct valid congruence criteria modes in the builder.',
  },
  {
    id: 's7-exp-insufficient',
    stageLevelId: 'mm-07-congruence',
    labId: 'insufficient-lab',
    title: 'Mission 3: AAA & SSA Ambiguity Explorer',
    instruction:
      'Inspect BOTH the AAA Size-Changer (same angles, changing sides) AND the SSA Two-Triangle Ambiguous Hinge (∠A=30°, a=7, b=10 showing Solution 1 vs Solution 2).',
    targetDescription: 'Test AAA scaling AND toggle between both non-congruent SSA triangles.',
  },
];
