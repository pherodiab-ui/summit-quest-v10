import { reconstructTriangleSSS } from '../algorithms/congruenceMath';
import { scaleTriangleByFactor } from '../algorithms/similarityMath';
import {
  SimilarityDiscoverLesson,
  SimilarityExploreMission,
  TriangleVertices,
} from '../types';

const BASE_345: TriangleVertices = reconstructTriangleSSS(4, 5, 3, { x: 60, y: 185 }, 22) ?? {
  a: { x: 60, y: 185 },
  b: { x: 148, y: 185 },
  c: { x: 60, y: 119 },
};

const SCALED_6810: TriangleVertices = scaleTriangleByFactor(BASE_345, 1.5, { x: 100, y: 155 }) ?? {
  a: { x: 40, y: 200 },
  b: { x: 172, y: 200 },
  c: { x: 40, y: 101 },
};

const ACUTE_BASE: TriangleVertices = reconstructTriangleSSS(5, 4.5, 4.2, { x: 55, y: 185 }, 24) ?? {
  a: { x: 55, y: 185 },
  b: { x: 175, y: 185 },
  c: { x: 112, y: 95 },
};

const ACUTE_SCALED: TriangleVertices = scaleTriangleByFactor(ACUTE_BASE, 1.35) ?? ACUTE_BASE;

const OBTUSE_BASE: TriangleVertices = {
  a: { x: 50, y: 185 },
  b: { x: 185, y: 185 },
  c: { x: 92, y: 118 },
};

const PARALLEL_HOST: TriangleVertices = {
  a: { x: 145, y: 35 },
  b: { x: 45, y: 205 },
  c: { x: 245, y: 205 },
};

export const SIMILARITY_PRESETS = {
  tri345: BASE_345,
  tri6810: SCALED_6810,
  triAcuteBase: ACUTE_BASE,
  triAcuteScaled: ACUTE_SCALED,
  triObtuse: OBTUSE_BASE,
  parallelHost: PARALLEL_HOST,
} as const;

export const SIMILARITY_DISCOVER_LESSONS: SimilarityDiscoverLesson[] = [
  {
    id: 'sim-lesson-01',
    stageLevelId: 'mm-08-similarity',
    order: 1,
    conceptId: 'similarity-definition',
    title: '1. Congruence vs. Similarity (Same Shape, Scaled Size)',
    definition:
      'Similar triangles (~) have the exact same shape: all corresponding angles are equal, and all corresponding sides scale by one constant factor k. Congruent triangles (≅) are simply similar triangles with k = 1.',
    keyConditions: [
      'Congruent (≅): equal angles AND equal sides (k = 1).',
      'Similar (~): equal angles AND proportional sides (k > 0).',
      'Stretching only width without scaling height changes angles and breaks similarity.',
    ],
    workedExample:
      'A 3-4-5 right triangle and a 6-8-10 right triangle have the same angles (90°, 53.1°, 36.9°) and every side doubles (k = 2). They are similar, not congruent.',
    readAloudText:
      'Similar triangles share the same shape. Corresponding angles stay equal, while every side multiplies by the same scale factor k. Congruent triangles are the special case where k equals 1.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: BASE_345,
        vertexLabels: ['A', 'B', 'C'],
        sideLabels: { ab: '4', bc: '5', ca: '3' },
        rightAngleVertex: 'A',
      },
      secondary: {
        vertices: SCALED_6810,
        vertexLabels: ['P', 'Q', 'R'],
        sideLabels: { ab: '8', bc: '10', ca: '6' },
        rightAngleVertex: 'A',
      },
      scaleFactorLabel: 'k = 2 (Shape preserved)',
      caption: '△ABC ~ △PQR because angles match and every side scales by k = 2.',
    },
    checkQuestion: {
      id: 'sim-d-01',
      stageLevelId: 'mm-08-similarity',
      conceptId: 'similarity-definition',
      rewardConceptId: 'similarity-definition',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'If two triangles are congruent (≅), what is their scale factor k?',
      diagram: {
        mode: 'dual',
        primary: {
          vertices: BASE_345,
          vertexLabels: ['A', 'B', 'C'],
          sideLabels: { ab: '4', bc: '5', ca: '3' },
          rightAngleVertex: 'A',
        },
        secondary: {
          vertices: BASE_345,
          vertexLabels: ['D', 'E', 'F'],
          sideLabels: { ab: '4', bc: '5', ca: '3' },
          rightAngleVertex: 'A',
        },
      },
      choices: [
        { value: 'k1', label: 'k = 1 (Congruent is a special case of similarity)' },
        { value: 'k0', label: 'k = 0 (Sides shrink to zero)' },
        { value: 'k2', label: 'k = 2 (Sides double)' },
        { value: 'none', label: 'Congruent triangles cannot be similar' },
      ],
      correctValue: 'k1',
      hints: [
        'Compare side lengths of two congruent copies: e.g., 5 / 5.',
        'Any side divided by its equal copy equals 1.',
        'Congruence means similar with scale factor k = 1.',
      ],
      conceptExplanation: 'Congruent triangles have matching angles and 1:1 side lengths, so k = 1.',
      workedSolution: 'Ratio of corresponding equal sides = s / s = 1, so congruence is similarity with k = 1.',
    },
  },
  {
    id: 'sim-lesson-02',
    stageLevelId: 'mm-08-similarity',
    order: 2,
    conceptId: 'scale-factor',
    title: '2. Scale Factor k and Inverse Scale Factor 1/k',
    definition:
      'Scale factor depends on direction! From original △ABC to image △DEF, k = (new side) / (old side). Going backward from △DEF to △ABC uses the reciprocal 1/k.',
    keyConditions: [
      'Enlargement: k > 1 (image is larger than original).',
      'Reduction: 0 < k < 1 (image is smaller than original).',
      'Reversing direction flips k to 1/k (e.g., 2 ↔ 1/2 = 0.5).',
    ],
    workedExample:
      'From △ABC (sides 4, 5, 6) to △DEF (sides 6, 7.5, 9), k = 6/4 = 1.5 (or 3/2). From △DEF back to △ABC, k_inv = 4/6 = 2/3.',
    readAloudText:
      'Always check the direction of scaling. Going from small to large gives k greater than 1. Going from large back to small uses the reciprocal 1 over k.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: ACUTE_BASE,
        vertexLabels: ['A', 'B', 'C'],
        sideLabels: { ab: '4', bc: '6', ca: '5' },
      },
      secondary: {
        vertices: ACUTE_SCALED,
        vertexLabels: ['D', 'E', 'F'],
        sideLabels: { ab: '6', bc: '9', ca: '7.5' },
      },
      scaleFactorLabel: 'A→D: k = 1.5 · D→A: k = 2/3',
      caption: 'Direction determines whether k = 3/2 or 2/3.',
    },
    checkQuestion: {
      id: 'sim-d-02',
      stageLevelId: 'mm-08-similarity',
      conceptId: 'scale-factor',
      rewardConceptId: 'scale-factor',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'Scaling from △PQR (base 10) down to △ABC (base 4), what is the scale factor k?',
      diagram: {
        mode: 'dual',
        primary: {
          vertices: SCALED_6810,
          vertexLabels: ['P', 'Q', 'R'],
          sideLabels: { ab: '10', ca: '8' },
        },
        secondary: {
          vertices: BASE_345,
          vertexLabels: ['A', 'B', 'C'],
          sideLabels: { ab: '4', ca: '3.2' },
        },
      },
      correctValue: '0.4',
      acceptedValues: ['2/5', '.4'],
      misconceptionHints: [
        { triggerValue: '2.5', message: '2.5 scales SMALL→LARGE. Here we go LARGE (10) → SMALL (4), so divide 4 / 10!' },
      ],
      hints: [
        'Use target / original = (side in △ABC) / (side in △PQR).',
        'Target base is 4; original base is 10.',
        '4 / 10 = 2/5 = 0.4.',
      ],
      conceptExplanation: 'Reduction from 10 down to 4 gives k = 4/10 = 0.4 (or 2/5).',
      workedSolution: 'k = target / original = 4 / 10 = 0.4.',
    },
  },
  {
    id: 'sim-lesson-03',
    stageLevelId: 'mm-08-similarity',
    order: 3,
    conceptId: 'aa-similarity',
    title: '3. AA Similarity (Angle-Angle)',
    definition:
      'If two angles of one triangle equal two angles of another triangle, the third pair MUST also be equal (since interior angles always sum to 180°). Thus AA alone guarantees similarity!',
    keyConditions: [
      'Only 2 matching angle pairs are needed.',
      'The third angle equals 180° − (∠1 + ∠2) automatically.',
      'AAA is NOT needed for congruence because size is unlocked — it proves similarity!',
    ],
    workedExample:
      '△ABC has angles 50° and 60° (so ∠C = 70°). △DEF has angles 50° and 70° (so ∠E = 60°). Two angle pairs match, so △ABC ~ △DFE by AA!',
    readAloudText:
      'Angle-Angle similarity works because interior angles always sum to 180 degrees. Matching two pairs of angles automatically forces the third pair to match.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: ACUTE_BASE,
        vertexLabels: ['A', 'B', 'C'],
        angleLabels: { a: '50°', b: '60°' },
        angleMarks: { a: 1, b: 2 },
      },
      secondary: {
        vertices: ACUTE_SCALED,
        vertexLabels: ['D', 'E', 'F'],
        angleLabels: { a: '50°', b: '60°' },
        angleMarks: { a: 1, b: 2 },
      },
      scaleFactorLabel: 'AA Similarity',
      caption: 'Only two matching angle pairs are needed to guarantee similarity.',
    },
    checkQuestion: {
      id: 'sim-d-03',
      stageLevelId: 'mm-08-similarity',
      conceptId: 'aa-similarity',
      rewardConceptId: 'aa-similarity',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: '△ABC has angles 45° and 75°. △PQR has angles 45° and 60°. Are they similar by AA?',
      diagram: {
        mode: 'dual',
        primary: {
          vertices: ACUTE_BASE,
          vertexLabels: ['A', 'B', 'C'],
          angleLabels: { a: '45°', b: '75°', c: '?' },
        },
        secondary: {
          vertices: ACUTE_SCALED,
          vertexLabels: ['P', 'Q', 'R'],
          angleLabels: { a: '45°', c: '60°', b: '?' },
        },
        notToScale: true,
      },
      choices: [
        { value: 'yes', label: 'Yes — missing angles are 60° and 75°, so all angles match (AA)' },
        { value: 'no-75', label: 'No — 75° does not appear in △PQR' },
        { value: 'no-sides', label: 'No — we do not know any side lengths' },
        { value: 'congruent', label: 'Yes, and they must be congruent' },
      ],
      correctValue: 'yes',
      hints: [
        'Find the third angle of △ABC: 180° − 45° − 75°.',
        '180° − 120° = 60°! Both triangles have angles {45°, 60°, 75°}.',
        'Two matching angle pairs mean AA similarity holds even without side lengths.',
      ],
      conceptExplanation: 'Calculating the third angle reveals both triangles have 45°, 60°, and 75°, proving AA similarity.',
      workedSolution: '180° − 45° − 75° = 60°. Thus two angles (45° and 60°) match → AA similarity.',
    },
  },
  {
    id: 'sim-lesson-04',
    stageLevelId: 'mm-08-similarity',
    order: 4,
    conceptId: 'sas-similarity',
    title: '4. SAS Similarity (Proportional Sides + Included Angle)',
    definition:
      'Two triangles are similar by SAS if two pairs of sides have the SAME scale ratio k AND the angle INCLUDED strictly between those two sides is equal.',
    keyConditions: [
      'Ratio check: a′/a = b′/b (two side pairs share the same k).',
      'Angle must lie strictly BETWEEN those two proportional sides.',
      'A non-included angle (SSA) does NOT guarantee similarity.',
    ],
    workedExample:
      'In △ABC, AB = 4, AC = 6, ∠A = 50°. In △PQR, PQ = 10, PR = 15, ∠P = 50°. Ratios 10/4 = 2.5 and 15/6 = 2.5 match, and ∠A = ∠P lies between them → SAS ~.',
    readAloudText:
      'For Side-Angle-Side similarity, two side pairs must share the exact same scale ratio, and the congruent angle must sit strictly between those two sides.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: BASE_345,
        vertexLabels: ['A', 'B', 'C'],
        sideLabels: { ab: '4', ca: '6' },
        angleLabels: { a: '50°' },
        angleMarks: { a: 1 },
      },
      secondary: {
        vertices: SCALED_6810,
        vertexLabels: ['P', 'Q', 'R'],
        sideLabels: { ab: '10', ca: '15' },
        angleLabels: { a: '50°' },
        angleMarks: { a: 1 },
      },
      notToScale: true,
      caption: '10/4 = 15/6 = 2.5 and included ∠A = ∠P = 50°.',
    },
    checkQuestion: {
      id: 'sim-d-04',
      stageLevelId: 'mm-08-similarity',
      conceptId: 'sas-similarity',
      rewardConceptId: 'sas-similarity',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Which pair guarantees SAS similarity with sides 6 & 9 enclosing a 40° angle?',
      diagram: {
        mode: 'single',
        primary: {
          vertices: ACUTE_BASE,
          vertexLabels: ['A', 'B', 'C'],
          sideLabels: { ab: '6', ca: '9' },
          angleLabels: { a: '40°' },
        },
        notToScale: true,
      },
      choices: [
        { value: '4-6-40', label: 'Sides 4 and 6 enclosing a 40° angle (ratios 4/6 = 6/9 = 2/3)' },
        { value: '4-8-40', label: 'Sides 4 and 8 enclosing a 40° angle' },
        { value: '4-6-50', label: 'Sides 4 and 6 enclosing a 50° angle' },
        { value: '12-18-ssa', label: 'Sides 12 and 18 with a NON-included 40° angle' },
      ],
      correctValue: '4-6-40',
      hints: [
        'Check both side ratios: (new small)/(6) must equal (new large)/(9).',
        '4/6 = 2/3 and 6/9 = 2/3! Both match.',
        'Also verify the 40° angle is included between those two sides.',
      ],
      conceptExplanation: '4/6 = 6/9 = 2/3 with the same 40° included angle satisfies SAS similarity.',
      workedSolution: 'Side ratios 4/6 = 2/3 and 6/9 = 2/3 match, and included angles are both 40°.',
    },
  },
  {
    id: 'sim-lesson-05',
    stageLevelId: 'mm-08-similarity',
    order: 5,
    conceptId: 'sss-similarity',
    title: '5. SSS Similarity (All Three Side Ratios Equal)',
    definition:
      'If ALL THREE pairs of corresponding sides (smallest-to-smallest, middle-to-middle, largest-to-largest) simplify to the exact same ratio k, the triangles are similar by SSS.',
    keyConditions: [
      'Always sort sides from shortest to longest before dividing!',
      'Every pair must give the SAME k — two matching ratios are not enough for SSS.',
      'Subtracting or adding a constant (e.g. +2 to every side) changes the ratios and breaks similarity.',
    ],
    workedExample:
      'Compare sides (4, 5, 6) and (6, 7.5, 9): 6/4 = 1.5, 7.5/5 = 1.5, 9/6 = 1.5. All three equal 1.5 → SSS ~. Adding +3 to make (7, 8, 9) would fail!',
    readAloudText:
      'For Side-Side-Side similarity, sort each triangle from shortest to longest side and divide corresponding pairs. All three ratios must equal the exact same number.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: ACUTE_BASE,
        vertexLabels: ['A', 'B', 'C'],
        sideLabels: { ab: '4', bc: '6', ca: '5' },
      },
      secondary: {
        vertices: ACUTE_SCALED,
        vertexLabels: ['X', 'Y', 'Z'],
        sideLabels: { ab: '6', bc: '9', ca: '7.5' },
      },
      scaleFactorLabel: 'k = 1.5 on all 3 sides',
      caption: '6/4 = 7.5/5 = 9/6 = 1.5 → SSS Similarity.',
    },
    checkQuestion: {
      id: 'sim-d-05',
      stageLevelId: 'mm-08-similarity',
      conceptId: 'sss-similarity',
      rewardConceptId: 'sss-similarity',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Are triangles with sides (3, 4, 5) and (6, 8, 11) similar by SSS?',
      diagram: {
        mode: 'dual',
        primary: {
          vertices: BASE_345,
          vertexLabels: ['A', 'B', 'C'],
          sideLabels: { ab: '4', bc: '5', ca: '3' },
        },
        secondary: {
          vertices: SCALED_6810,
          vertexLabels: ['D', 'E', 'F'],
          sideLabels: { ab: '8', bc: '11', ca: '6' },
        },
        notToScale: true,
      },
      choices: [
        { value: 'no', label: 'No — 6/3 = 2 and 8/4 = 2, but 11/5 = 2.2 ≠ 2' },
        { value: 'yes', label: 'Yes — two sides double so the third does not matter' },
        { value: 'yes-aa', label: 'Yes by AA similarity' },
        { value: 'congruent', label: 'Yes and congruent' },
      ],
      correctValue: 'no',
      hints: [
        'Compute all three sorted side ratios: 6/3, 8/4, and 11/5.',
        '6/3 = 2 and 8/4 = 2, while 11/5 = 2.2.',
        'Because 2.2 ≠ 2, SSS similarity fails.',
      ],
      conceptExplanation: 'All three side ratios must be equal; 11/5 = 2.2 breaks the 2:1 proportion.',
      workedSolution: 'Ratios are 6/3 = 2, 8/4 = 2, 11/5 = 2.2. Ratios are unequal → NOT similar.',
    },
  },
  {
    id: 'sim-lesson-06',
    stageLevelId: 'mm-08-similarity',
    order: 6,
    conceptId: 'corresponding-proportions',
    title: '6. Corresponding Angles & Proportions',
    definition:
      'Just like congruence, similarity names tell you exact vertex correspondence! From △ABC ~ △PQR, you know ∠A = ∠P, ∠B = ∠Q, ∠C = ∠R, and AB/PQ = BC/QR = AC/PR.',
    keyConditions: [
      'Letter order locks which sides pair together.',
      'Corresponding sides lie opposite equal angles.',
      'Cross-multiplication solves unknown sides cleanly: a/b = c/d → ad = bc.',
    ],
    workedExample:
      'If △ABC ~ △PQR with AB = 5, PQ = 15 (so k = 3), and BC = 7, then QR = 7 × 3 = 21.',
    readAloudText:
      'The order of letters in a similarity statement locks corresponding angles and proportional sides. Match sides opposite equal angles before solving a proportion.',
    diagram: {
      mode: 'dual',
      primary: {
        vertices: BASE_345,
        vertexLabels: ['A', 'B', 'C'],
        sideLabels: { ab: '5', bc: '7' },
        angleMarks: { a: 1, b: 2 },
      },
      secondary: {
        vertices: SCALED_6810,
        vertexLabels: ['P', 'Q', 'R'],
        sideLabels: { ab: '15', bc: 'x' },
        angleMarks: { a: 1, b: 2 },
      },
      notToScale: true,
      caption: '△ABC ~ △PQR: 5 / 15 = 7 / x → x = 21.',
    },
    checkQuestion: {
      id: 'sim-d-06',
      stageLevelId: 'mm-08-similarity',
      conceptId: 'corresponding-proportions',
      rewardConceptId: 'corresponding-proportions',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: '△ABC ~ △DEF. Given AB = 4, DE = 12, and AC = 6, find DF.',
      diagram: {
        mode: 'dual',
        primary: {
          vertices: BASE_345,
          vertexLabels: ['A', 'B', 'C'],
          sideLabels: { ab: '4', ca: '6' },
        },
        secondary: {
          vertices: SCALED_6810,
          vertexLabels: ['D', 'E', 'F'],
          sideLabels: { ab: '12', ca: 'DF = ?' },
        },
        notToScale: true,
      },
      correctValue: '18',
      hints: [
        'Find scale factor k from AB → DE: 12 / 4.',
        'k = 3, so every side in △DEF is 3× its partner in △ABC.',
        'DF corresponds to AC = 6, so DF = 6 × 3 = 18.',
      ],
      conceptExplanation: 'Scale factor DE/AB = 12/4 = 3, so DF = AC × 3 = 6 × 3 = 18.',
      workedSolution: '4/12 = 6/DF → DF = (12 × 6)/4 = 18.',
    },
  },
  {
    id: 'sim-lesson-07',
    stageLevelId: 'mm-08-similarity',
    order: 7,
    conceptId: 'parallel-line-proportionality',
    title: '7. Parallel Lines & Triangle Proportionality (DE ∥ BC)',
    definition:
      'When a line DE cuts sides AB and AC parallel to base BC, corresponding angles match, so △ADE ~ △ABC (by AA). This creates equal side ratios: AD/DB = AE/EC and AD/AB = DE/BC.',
    keyConditions: [
      'Side-splitting shortcut: AD/DB = AE/EC (part-to-part).',
      'CAUTION for base DE: use whole-side ratio AD/AB = DE/BC (NOT AD/DB)!',
      'If DE is tilted and NOT parallel to BC, proportionality fails.',
    ],
    workedExample:
      'With DE ∥ BC, if AD = 4, DB = 6, and AE = 6, then 4/6 = 6/EC → EC = (6 × 6)/4 = 9. Notice AD/AB = 4/10 = 0.4, so DE/BC = 0.4.',
    readAloudText:
      'A line parallel to the base creates a smaller triangle similar to the whole triangle. Side parts are proportional: AD over DB equals AE over EC. For the parallel base DE itself, always compare the whole side AD over AB.',
    diagram: {
      mode: 'parallel-split',
      primary: { vertices: PARALLEL_HOST, vertexLabels: ['A', 'B', 'C'] },
      parallelSplit: {
        vertices: PARALLEL_HOST,
        splitRatioT: 0.4,
        vertexLabels: ['A', 'B', 'C'],
        cutLabels: ['D', 'E'],
        showParallelArrows: true,
        segmentLabels: { ad: '4', db: '6', ae: '6', ec: '9' },
      },
      caption: 'DE ∥ BC makes △ADE ~ △ABC (AA), so 4/6 = 6/9.',
    },
    checkQuestion: {
      id: 'sim-d-07',
      stageLevelId: 'mm-08-similarity',
      conceptId: 'parallel-line-proportionality',
      rewardConceptId: 'parallel-line-proportionality',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'In △ABC with DE ∥ BC, AD = 4, DB = 6, and AE = 6. Find segment EC.',
      diagram: {
        mode: 'parallel-split',
        primary: { vertices: PARALLEL_HOST, vertexLabels: ['A', 'B', 'C'] },
        parallelSplit: {
          vertices: PARALLEL_HOST,
          splitRatioT: 0.4,
          vertexLabels: ['A', 'B', 'C'],
          cutLabels: ['D', 'E'],
          showParallelArrows: true,
          segmentLabels: { ad: '4', db: '6', ae: '6', ec: '?' },
        },
      },
      correctValue: '9',
      hints: [
        'By Triangle Proportionality, AD / DB = AE / EC.',
        'Set up 4 / 6 = 6 / EC.',
        '4 × EC = 36 → EC = 9.',
      ],
      conceptExplanation: 'Parallel DE splits AB and AC proportionally: AD/DB = AE/EC → 4/6 = 6/9.',
      workedSolution: '4/6 = 6/EC → EC = (6 × 6) / 4 = 9.',
    },
  },
  {
    id: 'sim-lesson-08',
    stageLevelId: 'mm-08-similarity',
    order: 8,
    conceptId: 'indirect-measurement',
    title: '8. Shadow & Mirror Indirect Measurement',
    definition:
      'Sun rays hit the ground at the same angle, creating similar right triangles! Mirror reflections also form equal angles (AA similarity), letting you measure tall trees or cliffs without climbing.',
    keyConditions: [
      'Vertical object + horizontal shadow + sun ray forms a right triangle (AA ~).',
      'Always match height/shadow = height/shadow (same units!).',
      'Keep units consistent before dividing or cross-multiplying.',
    ],
    workedExample:
      'A 6 ft explorer casts a 4 ft shadow while a pine tree casts a 12 ft shadow. Since 12/4 = 3, the tree height = 6 × 3 = 18 ft.',
    readAloudText:
      'Sun rays hit objects at the same angle, making shadow triangles similar by Angle-Angle. Divide the tall shadow by the short shadow to get the scale factor, then multiply by the known height.',
    diagram: {
      mode: 'shadow-indirect',
      primary: { vertices: BASE_345 },
      shadowScene: {
        objectTitle: 'Pine Tree',
        observerTitle: 'Explorer',
        objectHeightLabel: 'h = ?',
        objectShadowLabel: '12 ft',
        observerHeightLabel: '6 ft',
        observerShadowLabel: '4 ft',
      },
      caption: 'Equal sun-ray angles create similar right triangles by AA.',
    },
    checkQuestion: {
      id: 'sim-d-08',
      stageLevelId: 'mm-08-similarity',
      conceptId: 'indirect-measurement',
      rewardConceptId: 'indirect-measurement',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      unitSuffix: ' ft',
      prompt: 'A 6 ft hiker casts a 4 ft shadow. Nearby, a pine tree casts a 12 ft shadow. How tall is the tree (ft)?',
      diagram: {
        mode: 'shadow-indirect',
        primary: { vertices: BASE_345 },
        shadowScene: {
          objectTitle: 'Pine Tree',
          observerTitle: 'Hiker',
          objectHeightLabel: 'h = ?',
          objectShadowLabel: '12 ft',
          observerHeightLabel: '6 ft',
          observerShadowLabel: '4 ft',
        },
      },
      correctValue: '18',
      hints: [
        'Compare shadows: 12 ft / 4 ft.',
        'The tree shadow is 3 times longer (k = 3).',
        'Tree height = 6 ft × 3 = 18 ft.',
      ],
      conceptExplanation: 'Shadow scale factor k = 12/4 = 3, so tree height = 6 × 3 = 18 ft.',
      workedSolution: '6 / 4 = h / 12 → h = (6 × 12) / 4 = 18 ft.',
    },
  },
  {
    id: 'sim-lesson-09',
    stageLevelId: 'mm-08-similarity',
    order: 9,
    conceptId: 'area-scaling',
    title: '9. Perimeter Scales by k, Area Scales by k²!',
    definition:
      'Doubling every side of a triangle doubles its perimeter (×k), because perimeter is a 1D length. Area multiplies BOTH base AND height by k, so area multiplies by k × k = k²!',
    keyConditions: [
      'Side & Perimeter ratio = k.',
      'Area ratio = k² (square the scale factor!).',
      'Example: if k = 3, perimeter is 3× larger, while area is 3² = 9× larger.',
    ],
    workedExample:
      'A triangle with perimeter 12 cm and area 6 cm² is scaled by k = 3. New perimeter = 12 × 3 = 36 cm, while new area = 6 × 3² = 6 × 9 = 54 cm².',
    readAloudText:
      'Length and perimeter scale linearly by k, whereas two-dimensional area multiplies both base and height by k, scaling by k squared.',
    diagram: {
      mode: 'area-grid',
      primary: { vertices: BASE_345 },
      areaGrid: {
        k: 3,
        baseLabel: 'base ×3',
        heightLabel: 'height ×3',
        unitLabel: '9 copies fit inside!',
      },
      caption: 'With k = 3, 3 rows of triangles fit vertically (total 1 + 3 + 5 = 9 = 3² copies!).',
    },
    checkQuestion: {
      id: 'sim-d-09',
      stageLevelId: 'mm-08-similarity',
      conceptId: 'area-scaling',
      rewardConceptId: 'area-scaling',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'If a triangle is scaled by k = 3, how many times larger is its AREA?',
      diagram: {
        mode: 'area-grid',
        primary: { vertices: BASE_345 },
        areaGrid: { k: 3, unitLabel: 'k = 3 → Area = ?×' },
      },
      correctValue: '9',
      misconceptionHints: [
        { triggerValue: '3', message: '3× is the PERIMETER ratio! Both base AND height scale by 3, so area scales by 3² = 9.' },
        { triggerValue: '6', message: 'Multiply 3 × 3 (k²), not 3 × 2!' },
      ],
      hints: [
        'Base multiplies by 3 AND height multiplies by 3.',
        'Area ratio = k² = 3 × 3.',
        '3² = 9 times larger.',
      ],
      conceptExplanation: 'Area is 2-dimensional, so it scales by k² = 3² = 9.',
      workedSolution: 'Area_new / Area_old = k² = 3² = 9.',
    },
  },
  {
    id: 'sim-lesson-10',
    stageLevelId: 'mm-08-similarity',
    order: 10,
    conceptId: 'similarity-reasoning',
    title: '10. Guided Similarity Reasoning Chains',
    definition:
      'To solve combined geometry puzzles, follow a 3-step chain: (1) Find matching angles or proportional sides, (2) State the criterion (AA, SAS, or SSS), and (3) Apply the scale factor k (or k² for area).',
    keyConditions: [
      'Vertical angles and shared angles are always congruent.',
      'Parallel segments create alternate interior or corresponding equal angles.',
      'Once similarity is established, proportions solve any unknown segment.',
    ],
    workedExample:
      'In bowtie triangles sharing vertical angle at O with AB ∥ CD, ∠A = ∠D (alternate interior) and ∠AOB = ∠DOC (vertical) → △AOB ~ △DOC (AA) → AB/DC = AO/DO.',
    readAloudText:
      'Follow three steps: identify equal angles or side ratios, name AA, SAS, or SSS similarity, and solve the unknown using scale factor k.',
    diagram: {
      mode: 'parallel-split',
      primary: { vertices: PARALLEL_HOST, vertexLabels: ['A', 'B', 'C'] },
      parallelSplit: {
        vertices: PARALLEL_HOST,
        splitRatioT: 0.5,
        vertexLabels: ['A', 'B', 'C'],
        cutLabels: ['D', 'E'],
        showParallelArrows: true,
        segmentLabels: { ad: '5', db: '5', de: '6', bc: '12' },
      },
      caption: 'Step 1: DE ∥ BC gives AA ~. Step 2: AD/AB = 5/10 = 0.5. Step 3: DE = 0.5 × 12 = 6.',
    },
    checkQuestion: {
      id: 'sim-d-10',
      stageLevelId: 'mm-08-similarity',
      conceptId: 'similarity-reasoning',
      rewardConceptId: 'similarity-reasoning',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'In the figure above with DE ∥ BC, AD = 5, DB = 5, and BC = 12. What is DE?',
      diagram: {
        mode: 'parallel-split',
        primary: { vertices: PARALLEL_HOST, vertexLabels: ['A', 'B', 'C'] },
        parallelSplit: {
          vertices: PARALLEL_HOST,
          splitRatioT: 0.5,
          vertexLabels: ['A', 'B', 'C'],
          cutLabels: ['D', 'E'],
          showParallelArrows: true,
          segmentLabels: { ad: '5', db: '5', de: '?', bc: '12' },
        },
      },
      correctValue: '6',
      misconceptionHints: [
        { triggerValue: '12', message: 'Careful! AD/DB = 5/5 = 1, NOT the whole-side ratio AD/AB = 5/10 = 1/2!' },
      ],
      hints: [
        'To compare parallel base DE to BC, compare whole sides AD and AB.',
        'AB = AD + DB = 5 + 5 = 10, so scale factor k = AD/AB = 5/10 = 0.5.',
        'DE = 0.5 × 12 = 6.',
      ],
      conceptExplanation: 'Whole-triangle ratio AD/AB = 5/(5+5) = 1/2 gives DE = (1/2) × 12 = 6.',
      workedSolution: '△ADE ~ △ABC with k = AD/AB = 5/10 = 0.5 → DE = 0.5 × 12 = 6.',
    },
  },
];

export const SIMILARITY_EXPLORE_MISSIONS: SimilarityExploreMission[] = [
  {
    id: 'sim-explore-01-transform',
    stageLevelId: 'mm-08-similarity',
    labId: 'similarity-transform-lab',
    title: 'Lab 1: Uniform Scale vs. Non-Uniform Stretch',
    instruction:
      'Test both uniform scaling (kx = ky) and non-uniform stretch (kx ≠ ky). Observe how uniform scaling preserves every angle while non-uniform stretching bends the angles and destroys similarity!',
    targetDescription:
      'Set Uniform Scale to k = 1.50 (angles locked!) and compare against a non-uniform stretch test.',
  },
  {
    id: 'sim-explore-02-criteria',
    stageLevelId: 'mm-08-similarity',
    labId: 'similarity-criteria-lab',
    title: 'Lab 2: AA, SAS & SSS Similarity Explorer',
    instruction:
      'Switch between AA, SAS, SSS, and the SSA Trap. Notice how AA locks all 3 angles, SSS checks all 3 sorted ratios, and SSA with a non-included angle fails.',
    targetDescription:
      'Inspect at least two valid criteria (AA/SAS/SSS) AND test the SSA / unequal-ratio counterexample.',
  },
  {
    id: 'sim-explore-03-parallel',
    stageLevelId: 'mm-08-similarity',
    labId: 'parallel-line-lab',
    title: 'Lab 3: Parallel Split (DE ∥ BC) vs. Tilted Cut',
    instruction:
      'Slide D along side AB while DE stays parallel to BC, watching AD/DB = AE/EC stay locked. Then toggle "Tilt Segment" to break parallelism and watch the ratios diverge!',
    targetDescription:
      'Verify AD/DB = AE/EC when DE ∥ BC, and observe unequal ratios when tilted.',
  },
  {
    id: 'sim-explore-04-area',
    stageLevelId: 'mm-08-similarity',
    labId: 'area-scaling-lab',
    title: 'Lab 4: Why Area Scales by k² (Not k)',
    instruction:
      'Adjust scale factor k = 1, 2, 3, 4 and count how many copies of the base triangle tile inside the enlarged triangle.',
    targetDescription:
      'Compare k = 2 (4 area tiles) and k = 3 (9 area tiles) to verify Area Ratio = k².',
  },
];
