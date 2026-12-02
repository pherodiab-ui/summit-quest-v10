import { SIMILARITY_PRESETS } from '../constants/similarityContent';
import { DifficultyTier, SimilarityQuestion } from '../types';
import { reconstructTriangleSSS } from './congruenceMath';
import { scaleTriangleByFactor } from './similarityMath';

const T345 = SIMILARITY_PRESETS.tri345;
const T6810 = SIMILARITY_PRESETS.tri6810;
const TACUTE = SIMILARITY_PRESETS.triAcuteBase;
const TACUTE_BIG = SIMILARITY_PRESETS.triAcuteScaled;
const TPARA = SIMILARITY_PRESETS.parallelHost;

const SCALED_2X = scaleTriangleByFactor(T345, 1.45) ?? T6810;

export function generateSimilarityMatcherQuestions(tier: DifficultyTier): SimilarityQuestion[] {
  const bank: Record<DifficultyTier, SimilarityQuestion[]> = {
    beginner: [
      {
        id: `sim-sm-b1`,
        stageLevelId: 'mm-08-similarity',
        conceptId: 'similarity-definition',
        rewardConceptId: 'similarity-definition',
        difficulty: tier,
        miniGameId: 'similarity-matcher',
        inputMode: 'multiple-choice',
        prompt: '△ABC has sides 3, 4, 5. Which triangle is SIMILAR (not congruent) to △ABC?',
        diagram: {
          mode: 'single',
          primary: {
            vertices: T345,
            vertexLabels: ['A', 'B', 'C'],
            sideLabels: { ab: '4', bc: '5', ca: '3' },
            rightAngleVertex: 'A',
          },
        },
        choices: [
          { value: '6-8-10', label: 'Sides 6, 8, 10 (every side × 2)' },
          { value: '5-6-7', label: 'Sides 5, 6, 7 (every side + 2)' },
          { value: '3-4-5', label: 'Sides 3, 4, 5 (congruent twin)' },
          { value: '6-8-12', label: 'Sides 6, 8, 12' },
        ],
        correctValue: '6-8-10',
        misconceptionHints: [
          { triggerValue: '5-6-7', message: 'Adding +2 to every side changes the ratios (5/3 ≠ 6/4 ≠ 7/5)! Similarity uses MULTIPLICATION.' },
          { triggerValue: '3-4-5', message: '3-4-5 is congruent (k = 1), whereas we want a scaled non-congruent similar triangle.' },
        ],
        hints: [
          'Similarity multiplies every side by the same scale factor k (not adding a constant).',
          'Check 6/3, 8/4, and 10/5.',
          'All three ratios equal 2 → 6, 8, 10 is similar!',
        ],
        conceptExplanation: 'Multiplying (3, 4, 5) by k = 2 produces the similar triangle (6, 8, 10).',
        workedSolution: '6/3 = 2, 8/4 = 2, 10/5 = 2. Same scale factor k = 2 (≠ 1).',
      },
      {
        id: `sim-sm-b2`,
        stageLevelId: 'mm-08-similarity',
        conceptId: 'similarity-definition',
        rewardConceptId: 'similarity-definition',
        difficulty: tier,
        miniGameId: 'similarity-matcher',
        inputMode: 'multiple-choice',
        prompt: '△PQR is formed by stretching △ABC horizontally by 2× while keeping height 1×. Are they similar?',
        diagram: {
          mode: 'dual',
          primary: { vertices: TACUTE, vertexLabels: ['A', 'B', 'C'], angleLabels: { a: '55°', b: '55°' } },
          secondary: {
            vertices: { a: { x: 40, y: 185 }, b: { x: 240, y: 185 }, c: { x: 140, y: 120 } },
            vertexLabels: ['P', 'Q', 'R'],
            angleLabels: { a: '33°', b: '33°' },
          },
          notToScale: true,
        },
        choices: [
          { value: 'no', label: 'No — non-uniform stretch changes the angles and breaks similarity' },
          { value: 'yes', label: 'Yes — stretching any triangle keeps it similar' },
          { value: 'congruent', label: 'Yes — they remain congruent' },
        ],
        correctValue: 'no',
        hints: [
          'Compare the base angles before (55°) and after stretching horizontally (33°).',
          'Similar triangles must keep ALL corresponding angles equal.',
          'Horizontal-only stretching changes angles → NOT similar.',
        ],
        conceptExplanation: 'Only uniform scaling (kx = ky) preserves angles and guarantees similarity.',
        workedSolution: 'Angles changed from 55° to 33° under non-uniform stretch, so similarity fails.',
      },
    ],
    intermediate: [
      {
        id: `sim-sm-i1`,
        stageLevelId: 'mm-08-similarity',
        conceptId: 'similarity-definition',
        rewardConceptId: 'similarity-definition',
        difficulty: tier,
        miniGameId: 'similarity-matcher',
        inputMode: 'multiple-choice',
        prompt: 'Two triangles both have angles 35° and 85°. What can you conclude for sure?',
        diagram: {
          mode: 'dual',
          primary: { vertices: TACUTE, vertexLabels: ['A', 'B', 'C'], angleLabels: { a: '35°', b: '85°' } },
          secondary: { vertices: TACUTE_BIG, vertexLabels: ['D', 'E', 'F'], angleLabels: { a: '35°', b: '85°' } },
          notToScale: true,
        },
        choices: [
          { value: 'similar-only', label: 'They are definitely SIMILAR (AA), and may or may not be congruent' },
          { value: 'congruent', label: 'They must be congruent' },
          { value: 'neither', label: 'Neither similar nor congruent' },
        ],
        correctValue: 'similar-only',
        hints: [
          'Matching two angles proves AA similarity.',
          'Do we know any side lengths to confirm k = 1?',
          'No side lengths are given, so they are guaranteed similar (congruent only if k = 1).',
        ],
        conceptExplanation: 'Two matching angles guarantee similarity (AA), while congruence also requires equal size (k = 1).',
        workedSolution: 'AA proves similarity; without matching side evidence, congruence is not guaranteed.',
      },
      {
        id: `sim-sm-i2`,
        stageLevelId: 'mm-08-similarity',
        conceptId: 'similarity-definition',
        rewardConceptId: 'similarity-definition',
        difficulty: tier,
        miniGameId: 'similarity-matcher',
        inputMode: 'multiple-choice',
        prompt: 'Which side triplet is NOT similar to a (4, 5, 6) triangle?',
        diagram: {
          mode: 'single',
          primary: { vertices: TACUTE, vertexLabels: ['A', 'B', 'C'], sideLabels: { ab: '4', ca: '5', bc: '6' } },
        },
        choices: [
          { value: '8-10-12', label: '8, 10, 12' },
          { value: '6-7.5-9', label: '6, 7.5, 9' },
          { value: '6-7-8', label: '6, 7, 8' },
          { value: '2-2.5-3', label: '2, 2.5, 3' },
        ],
        correctValue: '6-7-8',
        hints: [
          'Check ratios against (4, 5, 6).',
          'For (6, 7, 8): 6/4 = 1.5, 7/5 = 1.4, 8/6 = 1.33.',
          '(6, 7, 8) added +2 to every side instead of multiplying by k!',
        ],
        conceptExplanation: '(6, 7, 8) has unequal ratios (1.5, 1.4, 1.33), so it is not similar to (4, 5, 6).',
        workedSolution: '8-10-12 (k=2), 6-7.5-9 (k=1.5), and 2-2.5-3 (k=0.5) are valid; 6-7-8 fails.',
      },
    ],
    advanced: [
      {
        id: `sim-sm-a1`,
        stageLevelId: 'mm-08-similarity',
        conceptId: 'similarity-definition',
        rewardConceptId: 'similarity-definition',
        difficulty: tier,
        miniGameId: 'similarity-matcher',
        inputMode: 'multi-select-similarity',
        prompt: 'Select ALL statements that are ALWAYS true when △ABC ~ △DEF with scale factor k = 1.',
        diagram: {
          mode: 'dual',
          primary: { vertices: T345, vertexLabels: ['A', 'B', 'C'] },
          secondary: { vertices: T345, vertexLabels: ['D', 'E', 'F'] },
          scaleFactorLabel: 'k = 1',
        },
        choices: [
          { value: 'CONGRUENT', label: '△ABC ≅ △DEF (they are congruent)' },
          { value: 'ANGLES', label: '∠A = ∠D, ∠B = ∠E, and ∠C = ∠F' },
          { value: 'AREA1', label: 'Area(△DEF) = Area(△ABC)' },
          { value: 'DOUBLE', label: 'Sides of △DEF are twice as long' },
        ],
        correctValue: 'CONGRUENT|ANGLES|AREA1',
        hints: [
          'k = 1 means every side multiplies by 1 (unchanged).',
          'Equal angles and equal sides mean the triangles are congruent and share equal area.',
          'Select CONGRUENT, ANGLES, and AREA1.',
        ],
        conceptExplanation: 'Congruence is the k = 1 special case of similarity, preserving angles, side lengths, and area.',
        workedSolution: 'When k = 1: △ABC ≅ △DEF, corresponding angles are equal, and Area × 1² = Area.',
      },
      {
        id: `sim-sm-a2`,
        stageLevelId: 'mm-08-similarity',
        conceptId: 'sss-similarity',
        rewardConceptId: 'sss-similarity',
        difficulty: tier,
        miniGameId: 'similarity-matcher',
        inputMode: 'multiple-choice',
        prompt: '△ABC has sides (5, 12, 13). △XYZ has sides (15, 36, 39) in rotated & flipped position. Which holds?',
        diagram: {
          mode: 'dual',
          primary: { vertices: T345, vertexLabels: ['A', 'B', 'C'], sideLabels: { ca: '5', ab: '12', bc: '13' } },
          secondary: { vertices: SCALED_2X, vertexLabels: ['Z', 'Y', 'X'], sideLabels: { ca: '15', ab: '36', bc: '39' } },
        },
        choices: [
          { value: 'sim-k3', label: 'Similar with k = 3 (rotation & reflection preserve similarity)' },
          { value: 'not-sim', label: 'Not similar because △XYZ was flipped and rotated' },
          { value: 'cong', label: 'Congruent because both are right triangles' },
        ],
        correctValue: 'sim-k3',
        hints: [
          'Check ratios 15/5, 36/12, and 39/13.',
          'Does flipping or rotating a triangle change its angles or side lengths?',
          'No! Rigid motions preserve angles, and uniform 3× scaling gives similarity (k = 3).',
        ],
        conceptExplanation: 'Similarity allows rigid motions (rotation, reflection, translation) combined with uniform scaling.',
        workedSolution: '15/5 = 36/12 = 39/13 = 3 → SSS similarity with k = 3.',
      },
    ],
  };
  return bank[tier];
}

export function generateScaleMasterQuestions(tier: DifficultyTier): SimilarityQuestion[] {
  const refA = reconstructTriangleSSS(4, 5, 3, { x: 85, y: 155 }, 16) ?? T345;
  const refB = reconstructTriangleSSS(4, 4.5, 3.8, { x: 85, y: 155 }, 16) ?? TACUTE;

  const makeQ = (
    id: string,
    prompt: string,
    targetK: number,
    initialK: number,
    vertices = refA,
    allowNonUniformTrap = false
  ): SimilarityQuestion => ({
    id,
    stageLevelId: 'mm-08-similarity',
    conceptId: 'scale-factor',
    rewardConceptId: 'scale-factor',
    difficulty: tier,
    miniGameId: 'scale-master',
    inputMode: 'scale-construct',
    prompt,
    diagram: {
      mode: 'single',
      primary: { vertices, vertexLabels: ['A', 'B', 'C'] },
    },
    scaleConstructConfig: {
      referenceVertices: vertices,
      targetScaleFactor: targetK,
      initialScaleFactor: initialK,
      minScale: 0.4,
      maxScale: 2.5,
      stepScale: 0.1,
      toleranceScale: 0.06,
      allowNonUniformTrap,
    },
    correctValue: String(targetK),
    hints: [
      'Similarity requires uniform scaling: keep horizontal and vertical scales equal!',
      `Adjust the scale slider until scale factor k = ${targetK}.`,
      `Target scale factor is ${targetK}× (${targetK > 1 ? 'enlargement' : targetK < 1 ? 'reduction' : 'congruent copy'}).`,
    ],
    conceptExplanation: `Uniform scaling by k = ${targetK} preserves every interior angle while multiplying all sides by ${targetK}.`,
    workedSolution: `Set uniform scale kx = ky = ${targetK} so every corresponding side ratio equals ${targetK}.`,
  });

  if (tier === 'beginner') {
    return [
      makeQ('sim-scale-b1', 'Build a similar triangle enlarged by scale factor k = 1.5.', 1.5, 1.0, refA),
      makeQ('sim-scale-b2', 'Build a similar triangle reduced by scale factor k = 0.5.', 0.5, 1.2, refA),
    ];
  }
  if (tier === 'intermediate') {
    return [
      makeQ('sim-scale-i1', 'Build a similar copy of △ABC scaled uniformly by k = 1.8.', 1.8, 1.0, refB, true),
      makeQ('sim-scale-i2', 'Scale △ABC down uniformly to k = 0.7 (avoid non-uniform stretching!).', 0.7, 1.4, refB, true),
    ];
  }
  return [
    makeQ('sim-scale-a1', 'Construct a similar triangle with scale factor k = 3/2 (1.5) while keeping kx = ky.', 1.5, 0.8, refB, true),
    makeQ('sim-scale-a2', 'Construct a congruent twin inside the similarity builder (scale factor k = 1.0).', 1.0, 1.7, refA, true),
  ];
}

export function generateRatioDetectiveQuestions(tier: DifficultyTier): SimilarityQuestion[] {
  const bank: Record<DifficultyTier, SimilarityQuestion[]> = {
    beginner: [
      {
        id: 'sim-rd-b1',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'scale-factor',
        rewardConceptId: 'scale-factor',
        difficulty: tier,
        miniGameId: 'ratio-detective',
        inputMode: 'numeric',
        prompt: 'From △ABC (sides 3, 4, 5) to △PQR (sides 6, 8, 10), what is the scale factor k?',
        diagram: {
          mode: 'dual',
          primary: { vertices: T345, vertexLabels: ['A', 'B', 'C'], sideLabels: { ab: '4', bc: '5', ca: '3' } },
          secondary: { vertices: T6810, vertexLabels: ['P', 'Q', 'R'], sideLabels: { ab: '8', bc: '10', ca: '6' } },
        },
        correctValue: '2',
        hints: ['Divide image side by original side: PQ / AB.', '8 / 4 = 2.', 'Check 10/5 = 2 and 6/3 = 2.'],
        conceptExplanation: 'Every side doubled going from △ABC to △PQR, so k = 2.',
        workedSolution: 'k = 6/3 = 8/4 = 10/5 = 2.',
      },
      {
        id: 'sim-rd-b2',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'scale-factor',
        rewardConceptId: 'scale-factor',
        difficulty: tier,
        miniGameId: 'ratio-detective',
        inputMode: 'numeric',
        prompt: 'Now go BACKWARD: from △PQR (6, 8, 10) down to △ABC (3, 4, 5), what is the inverse scale factor 1/k?',
        diagram: {
          mode: 'dual',
          primary: { vertices: T6810, vertexLabels: ['P', 'Q', 'R'], sideLabels: { ab: '8', bc: '10', ca: '6' } },
          secondary: { vertices: T345, vertexLabels: ['A', 'B', 'C'], sideLabels: { ab: '4', bc: '5', ca: '3' } },
        },
        correctValue: '0.5',
        acceptedValues: ['1/2', '.5'],
        misconceptionHints: [
          { triggerValue: '2', message: '2 goes small→large! Going large (6,8,10) → small (3,4,5) uses the reciprocal 1/2 = 0.5.' },
        ],
        hints: ['Divide target (small) by original (large): 3 / 6.', '3/6 simplifies to 1/2.', 'You can enter 0.5 or 1/2.'],
        conceptExplanation: 'Going from large to small flips the scale factor to its reciprocal 1/k = 1/2 = 0.5.',
        workedSolution: 'k_inv = 3/6 = 1/2 = 0.5.',
      },
    ],
    intermediate: [
      {
        id: 'sim-rd-i1',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'scale-factor',
        rewardConceptId: 'scale-factor',
        difficulty: tier,
        miniGameId: 'ratio-detective',
        inputMode: 'numeric',
        prompt: '△ABC (4, 5, 6) scales to △DEF (6, 7.5, 9). Find the scale factor k (decimal or fraction).',
        diagram: {
          mode: 'dual',
          primary: { vertices: TACUTE, vertexLabels: ['A', 'B', 'C'], sideLabels: { ab: '4', ca: '5', bc: '6' } },
          secondary: { vertices: TACUTE_BIG, vertexLabels: ['D', 'E', 'F'], sideLabels: { ab: '6', ca: '7.5', bc: '9' } },
        },
        correctValue: '1.5',
        acceptedValues: ['3/2'],
        hints: ['Divide 6 / 4 or 9 / 6.', '6/4 simplifies to 3/2.', '3/2 = 1.5.'],
        conceptExplanation: 'k = 6/4 = 9/6 = 3/2 = 1.5.',
        workedSolution: 'k = 6 / 4 = 3 / 2 = 1.5.',
      },
      {
        id: 'sim-rd-i2',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'scale-factor',
        rewardConceptId: 'scale-factor',
        difficulty: tier,
        miniGameId: 'ratio-detective',
        inputMode: 'numeric',
        prompt: 'What is the inverse scale factor going back from (6, 7.5, 9) to (4, 5, 6)? Enter a fraction like 2/3.',
        diagram: {
          mode: 'dual',
          primary: { vertices: TACUTE_BIG, vertexLabels: ['D', 'E', 'F'], sideLabels: { ab: '6', bc: '9' } },
          secondary: { vertices: TACUTE, vertexLabels: ['A', 'B', 'C'], sideLabels: { ab: '4', bc: '6' } },
        },
        correctValue: '2/3',
        acceptedValues: ['0.67', '0.667', '4/6', '6/9'],
        hints: ['Divide small side by large side: 4 / 6.', '4/6 = 2/3.', 'Enter 2/3 cleanly as a fraction!'],
        conceptExplanation: 'The inverse of 3/2 is its reciprocal 2/3.',
        workedSolution: 'k_inv = 4/6 = 2/3 ≈ 0.67.',
      },
    ],
    advanced: [
      {
        id: 'sim-rd-a1',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'scale-factor',
        rewardConceptId: 'scale-factor',
        difficulty: tier,
        miniGameId: 'ratio-detective',
        inputMode: 'numeric',
        prompt: '△ABC ~ △DEF with perimeter(△ABC) = 18 cm and perimeter(△DEF) = 45 cm. Find k from △ABC → △DEF.',
        diagram: {
          mode: 'dual',
          primary: { vertices: TACUTE, vertexLabels: ['A', 'B', 'C'], sideLabels: { bc: 'P = 18' } },
          secondary: { vertices: TACUTE_BIG, vertexLabels: ['D', 'E', 'F'], sideLabels: { bc: 'P = 45' } },
        },
        correctValue: '2.5',
        acceptedValues: ['5/2'],
        hints: ['Perimeter is 1D length, so Perimeter(new) / Perimeter(old) = k!', 'Divide 45 / 18.', 'Both divide by 9: 5/2 = 2.5.'],
        conceptExplanation: 'The ratio of perimeters of similar triangles equals the linear scale factor k.',
        workedSolution: 'k = 45 / 18 = 5 / 2 = 2.5.',
      },
    ],
  };
  return bank[tier];
}

export function generateSimilarityInspectorQuestions(tier: DifficultyTier): SimilarityQuestion[] {
  const bank: Record<DifficultyTier, SimilarityQuestion[]> = {
    beginner: [
      {
        id: 'sim-si-b1',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'aa-similarity',
        rewardConceptId: 'aa-similarity',
        difficulty: tier,
        miniGameId: 'similarity-inspector',
        inputMode: 'multiple-choice',
        prompt: '△ABC has angles 50° and 60°. △DEF has angles 50° and 60°. Which similarity criterion applies?',
        diagram: {
          mode: 'dual',
          primary: { vertices: TACUTE, vertexLabels: ['A', 'B', 'C'], angleLabels: { a: '50°', b: '60°' }, angleMarks: { a: 1, b: 2 } },
          secondary: { vertices: TACUTE_BIG, vertexLabels: ['D', 'E', 'F'], angleLabels: { a: '50°', b: '60°' }, angleMarks: { a: 1, b: 2 } },
        },
        choices: [
          { value: 'AA', label: 'AA Similarity' },
          { value: 'SAS', label: 'SAS Similarity' },
          { value: 'SSS', label: 'SSS Similarity' },
          { value: 'insufficient', label: 'Insufficient / Not Similar' },
        ],
        correctValue: 'AA',
        hints: ['Count how many matching pairs of angles are given.', 'Two angle pairs match (50° and 60°).', 'That is AA Similarity.'],
        conceptExplanation: 'Two congruent angle pairs force the third pair (70°) to match → AA similarity.',
        workedSolution: '∠A = ∠D = 50° and ∠B = ∠E = 60° → AA Similarity.',
      },
      {
        id: 'sim-si-b2',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'sss-similarity',
        rewardConceptId: 'sss-similarity',
        difficulty: tier,
        miniGameId: 'similarity-inspector',
        inputMode: 'multiple-choice',
        prompt: '△ABC has sides (4, 5, 6) and △DEF has sides (6, 7.5, 9). Which criterion proves similarity?',
        diagram: {
          mode: 'dual',
          primary: { vertices: TACUTE, vertexLabels: ['A', 'B', 'C'], sideLabels: { ab: '4', ca: '5', bc: '6' } },
          secondary: { vertices: TACUTE_BIG, vertexLabels: ['D', 'E', 'F'], sideLabels: { ab: '6', ca: '7.5', bc: '9' } },
        },
        choices: [
          { value: 'SSS', label: 'SSS Similarity (all ratios = 1.5)' },
          { value: 'AA', label: 'AA Similarity' },
          { value: 'SAS', label: 'SAS Similarity' },
          { value: 'insufficient', label: 'Insufficient / Not Similar' },
        ],
        correctValue: 'SSS',
        hints: ['No angles are marked; all three sides are given.', 'Check 6/4, 7.5/5, and 9/6.', 'All three ratios equal 1.5 → SSS Similarity.'],
        conceptExplanation: 'Three pairs of proportional sides prove SSS similarity.',
        workedSolution: '6/4 = 7.5/5 = 9/6 = 1.5 → SSS Similarity.',
      },
    ],
    intermediate: [
      {
        id: 'sim-si-i1',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'sas-similarity',
        rewardConceptId: 'sas-similarity',
        difficulty: tier,
        miniGameId: 'similarity-inspector',
        inputMode: 'multiple-choice',
        prompt: 'AB = 6, AC = 9, ∠A = 42°. DE = 4, DF = 6, ∠D = 42°. Which criterion applies?',
        diagram: {
          mode: 'dual',
          primary: { vertices: T345, vertexLabels: ['A', 'B', 'C'], sideLabels: { ab: '6', ca: '9' }, angleLabels: { a: '42°' } },
          secondary: { vertices: T6810, vertexLabels: ['D', 'E', 'F'], sideLabels: { ab: '4', ca: '6' }, angleLabels: { a: '42°' } },
          notToScale: true,
        },
        choices: [
          { value: 'SAS', label: 'SAS Similarity' },
          { value: 'AA', label: 'AA Similarity' },
          { value: 'SSS', label: 'SSS Similarity' },
          { value: 'insufficient', label: 'Insufficient (SSA trap)' },
        ],
        correctValue: 'SAS',
        hints: [
          'Check ratios of AB/DE and AC/DF: 4/6 = 2/3 and 6/9 = 2/3.',
          'Check where ∠A lies relative to AB and AC.',
          '∠A is strictly INCLUDED between AB and AC → SAS Similarity.',
        ],
        conceptExplanation: 'Equal included angle (42°) + equal adjacent side ratios (2/3) prove SAS similarity.',
        workedSolution: 'DE/AB = 4/6 = 2/3, DF/AC = 6/9 = 2/3, and included ∠A = ∠D = 42° → SAS.',
      },
      {
        id: 'sim-si-i2',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'sas-similarity',
        rewardConceptId: 'sas-similarity',
        difficulty: tier,
        miniGameId: 'similarity-inspector',
        inputMode: 'multiple-choice',
        prompt: 'AB = 6, BC = 8, ∠A = 35°. DE = 9, EF = 12, ∠D = 35°. Is similarity guaranteed?',
        diagram: {
          mode: 'dual',
          primary: { vertices: T345, vertexLabels: ['A', 'B', 'C'], sideLabels: { ab: '6', bc: '8' }, angleLabels: { a: '35°' } },
          secondary: { vertices: T6810, vertexLabels: ['D', 'E', 'F'], sideLabels: { ab: '9', bc: '12' }, angleLabels: { a: '35°' } },
          notToScale: true,
        },
        choices: [
          { value: 'insufficient', label: 'Insufficient — ∠A is NOT included between AB and BC (SSA)' },
          { value: 'SAS', label: 'SAS Similarity' },
          { value: 'SSS', label: 'SSS Similarity' },
        ],
        correctValue: 'insufficient',
        misconceptionHints: [
          { triggerValue: 'SAS', message: 'Watch carefully! Sides are AB and BC, which meet at ∠B, NOT ∠A! That makes this SSA, not SAS.' },
        ],
        hints: [
          'Which vertex lies BETWEEN sides AB and BC?',
          '∠B lies between AB and BC; ∠A is non-included!',
          'SSA (proportional sides + non-included angle) does NOT guarantee similarity.',
        ],
        conceptExplanation: 'Even with equal ratios 9/6 = 12/8 = 1.5, a non-included angle (SSA) does not lock similarity.',
        workedSolution: '∠A is opposite BC, not between AB and BC → SSA → Insufficient.',
      },
    ],
    advanced: [
      {
        id: 'sim-si-a1',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'sss-similarity',
        rewardConceptId: 'sss-similarity',
        difficulty: tier,
        miniGameId: 'similarity-inspector',
        inputMode: 'multiple-choice',
        prompt: 'Triangle 1 has sides (3, 4, 5). Triangle 2 has sides (6, 8, 11). Which conclusion is accurate?',
        diagram: {
          mode: 'dual',
          primary: { vertices: T345, vertexLabels: ['A', 'B', 'C'], sideLabels: { ca: '3', ab: '4', bc: '5' } },
          secondary: { vertices: T6810, vertexLabels: ['D', 'E', 'F'], sideLabels: { ca: '6', ab: '8', bc: '11' } },
          notToScale: true,
        },
        choices: [
          { value: 'insufficient', label: 'Not similar — third ratio 11/5 = 2.2 disagrees with 6/3 = 2' },
          { value: 'SSS', label: 'SSS Similarity (k = 2)' },
          { value: 'SAS', label: 'SAS Similarity' },
        ],
        correctValue: 'insufficient',
        hints: [
          'Divide all three pairs: 6/3, 8/4, 11/5.',
          '6/3 = 2 and 8/4 = 2, but 11/5 = 2.2.',
          'Since ratios are unequal, SSS similarity fails.',
        ],
        conceptExplanation: 'All three side ratios must agree identically for SSS similarity.',
        workedSolution: '6/3 = 2, 8/4 = 2, 11/5 = 2.2 ≠ 2 → Not similar.',
      },
    ],
  };
  return bank[tier];
}

export function generateMissingSideHunterQuestions(tier: DifficultyTier): SimilarityQuestion[] {
  const bank: Record<DifficultyTier, SimilarityQuestion[]> = {
    beginner: [
      {
        id: 'sim-msh-b1',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'corresponding-proportions',
        rewardConceptId: 'corresponding-proportions',
        difficulty: tier,
        miniGameId: 'missing-side-hunter',
        inputMode: 'numeric',
        prompt: '△ABC ~ △PQR. AB = 4, PQ = 12, BC = 5. Find QR.',
        diagram: {
          mode: 'dual',
          primary: { vertices: T345, vertexLabels: ['A', 'B', 'C'], sideLabels: { ab: '4', bc: '5' } },
          secondary: { vertices: T6810, vertexLabels: ['P', 'Q', 'R'], sideLabels: { ab: '12', bc: 'x' } },
          notToScale: true,
        },
        correctValue: '15',
        hints: ['Scale factor k = PQ / AB = 12 / 4.', 'k = 3.', 'QR = 5 × 3 = 15.'],
        conceptExplanation: 'Corresponding sides scale by the same k = 3, giving QR = 15.',
        workedSolution: '4/12 = 5/x → x = 15.',
      },
      {
        id: 'sim-msh-b2',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'corresponding-proportions',
        rewardConceptId: 'corresponding-proportions',
        difficulty: tier,
        miniGameId: 'missing-side-hunter',
        inputMode: 'numeric',
        prompt: '△ABC ~ △DEF with scale factor 2.5 (from △ABC → △DEF). If AC = 6, find DF.',
        diagram: {
          mode: 'dual',
          primary: { vertices: TACUTE, vertexLabels: ['A', 'B', 'C'], sideLabels: { ca: '6' } },
          secondary: { vertices: TACUTE_BIG, vertexLabels: ['D', 'E', 'F'], sideLabels: { ca: 'DF = ?' } },
          scaleFactorLabel: 'k = 2.5',
          notToScale: true,
        },
        correctValue: '15',
        hints: ['AC corresponds to DF (1st & 3rd letters).', 'Multiply AC by k = 2.5.', '6 × 2.5 = 15.'],
        conceptExplanation: 'DF corresponds to AC, so DF = 6 × 2.5 = 15.',
        workedSolution: 'DF = k × AC = 2.5 × 6 = 15.',
      },
    ],
    intermediate: [
      {
        id: 'sim-msh-i1',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'corresponding-proportions',
        rewardConceptId: 'corresponding-proportions',
        difficulty: tier,
        miniGameId: 'missing-side-hunter',
        inputMode: 'numeric',
        prompt: '△ABC ~ △FED (watch letter order!). AB = 8, BC = 10, FE = 12. Find ED.',
        diagram: {
          mode: 'dual',
          primary: { vertices: TACUTE, vertexLabels: ['A', 'B', 'C'], sideLabels: { ab: '8', bc: '10' } },
          secondary: { vertices: TACUTE_BIG, vertexLabels: ['F', 'E', 'D'], sideLabels: { ab: '12', bc: 'ED = ?' } },
          notToScale: true,
        },
        correctValue: '15',
        hints: [
          'In △ABC ~ △FED: AB ↔ FE and BC ↔ ED.',
          'Scale factor k = FE / AB = 12 / 8 = 1.5.',
          'ED = BC × 1.5 = 10 × 1.5 = 15.',
        ],
        conceptExplanation: 'Matching letters strictly gives AB/FE = BC/ED → 8/12 = 10/ED → ED = 15.',
        workedSolution: 'k = 12/8 = 1.5; ED = 10 × 1.5 = 15.',
      },
    ],
    advanced: [
      {
        id: 'sim-msh-a1',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'corresponding-proportions',
        rewardConceptId: 'corresponding-proportions',
        difficulty: tier,
        miniGameId: 'missing-side-hunter',
        inputMode: 'numeric',
        prompt: '△ABC ~ △XYZ. AB = 9, XY = 6, XZ = 8.4. Find AC.',
        diagram: {
          mode: 'dual',
          primary: { vertices: TACUTE_BIG, vertexLabels: ['A', 'B', 'C'], sideLabels: { ab: '9', ca: 'AC = ?' } },
          secondary: { vertices: TACUTE, vertexLabels: ['X', 'Y', 'Z'], sideLabels: { ab: '6', ca: '8.4' } },
          notToScale: true,
        },
        correctValue: '12.6',
        acceptedValues: ['63/5'],
        hints: ['Going from △XYZ → △ABC, k = 9 / 6 = 1.5.', 'Multiply XZ = 8.4 by 1.5.', '8.4 × 1.5 = 12.6.'],
        conceptExplanation: 'Scale factor from △XYZ to △ABC is 9/6 = 1.5, so AC = 8.4 × 1.5 = 12.6.',
        workedSolution: 'AC / 8.4 = 9 / 6 = 1.5 → AC = 12.6.',
      },
    ],
  };
  return bank[tier];
}

export function generateParallelPathQuestions(tier: DifficultyTier): SimilarityQuestion[] {
  const bank: Record<DifficultyTier, SimilarityQuestion[]> = {
    beginner: [
      {
        id: 'sim-pp-b1',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'parallel-line-proportionality',
        rewardConceptId: 'parallel-line-proportionality',
        difficulty: tier,
        miniGameId: 'parallel-path',
        inputMode: 'numeric',
        prompt: 'DE ∥ BC in △ABC. Given AD = 4, DB = 6, and AE = 6, find EC.',
        diagram: {
          mode: 'parallel-split',
          primary: { vertices: TPARA, vertexLabels: ['A', 'B', 'C'] },
          parallelSplit: {
            vertices: TPARA,
            splitRatioT: 0.4,
            vertexLabels: ['A', 'B', 'C'],
            cutLabels: ['D', 'E'],
            showParallelArrows: true,
            segmentLabels: { ad: '4', db: '6', ae: '6', ec: 'EC = ?' },
          },
        },
        correctValue: '9',
        hints: ['Use AD / DB = AE / EC.', '4 / 6 = 6 / EC.', '4 × EC = 36 → EC = 9.'],
        conceptExplanation: 'Parallel DE splits AB and AC proportionally: AD/DB = AE/EC.',
        workedSolution: '4/6 = 6/EC → EC = 36/4 = 9.',
      },
      {
        id: 'sim-pp-b2',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'parallel-line-proportionality',
        rewardConceptId: 'parallel-line-proportionality',
        difficulty: tier,
        miniGameId: 'parallel-path',
        inputMode: 'numeric',
        prompt: 'DE ∥ BC. If AD = 3, DB = 6, and AE = 4, find EC.',
        diagram: {
          mode: 'parallel-split',
          primary: { vertices: TPARA, vertexLabels: ['A', 'B', 'C'] },
          parallelSplit: {
            vertices: TPARA,
            splitRatioT: 0.33,
            vertexLabels: ['A', 'B', 'C'],
            cutLabels: ['D', 'E'],
            showParallelArrows: true,
            segmentLabels: { ad: '3', db: '6', ae: '4', ec: 'EC = ?' },
          },
        },
        correctValue: '8',
        hints: ['Compare AD and DB: 3 / 6 = 1/2.', 'So AE / EC = 1/2 as well.', '4 / EC = 1/2 → EC = 8.'],
        conceptExplanation: 'DB is twice AD (6 = 2 × 3), so EC is twice AE (8 = 2 × 4).',
        workedSolution: '3/6 = 4/EC → EC = 8.',
      },
    ],
    intermediate: [
      {
        id: 'sim-pp-i1',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'parallel-line-proportionality',
        rewardConceptId: 'parallel-line-proportionality',
        difficulty: tier,
        miniGameId: 'parallel-path',
        inputMode: 'numeric',
        prompt: 'DE ∥ BC. AD = 4, DB = 6, and whole base BC = 15. Find parallel segment DE!',
        diagram: {
          mode: 'parallel-split',
          primary: { vertices: TPARA, vertexLabels: ['A', 'B', 'C'] },
          parallelSplit: {
            vertices: TPARA,
            splitRatioT: 0.4,
            vertexLabels: ['A', 'B', 'C'],
            cutLabels: ['D', 'E'],
            showParallelArrows: true,
            segmentLabels: { ad: '4', db: '6', de: 'DE = ?', bc: '15' },
          },
        },
        correctValue: '6',
        misconceptionHints: [
          { triggerValue: '10', message: 'Watch the base trap! Compare AD to WHOLE side AB = 4 + 6 = 10, NOT to DB = 6!' },
        ],
        hints: [
          'For parallel bases DE and BC, compare whole triangles △ADE ~ △ABC.',
          'Whole side AB = AD + DB = 4 + 6 = 10, so AD/AB = 4/10 = 0.4.',
          'DE = 0.4 × 15 = 6.',
        ],
        conceptExplanation: 'Parallel base ratio uses the full side ratio AD/AB = 4/10 = 0.4, giving DE = 6.',
        workedSolution: 'AB = 4 + 6 = 10 → DE/15 = 4/10 → DE = 6.',
      },
    ],
    advanced: [
      {
        id: 'sim-pp-a1',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'parallel-line-proportionality',
        rewardConceptId: 'parallel-line-proportionality',
        difficulty: tier,
        miniGameId: 'parallel-path',
        inputMode: 'multiple-choice',
        prompt: 'In △ABC, AD = 5, DB = 7, AE = 6, and EC = 9. Is segment DE parallel to BC?',
        diagram: {
          mode: 'parallel-split',
          primary: { vertices: TPARA, vertexLabels: ['A', 'B', 'C'] },
          parallelSplit: {
            vertices: TPARA,
            splitRatioT: 0.42,
            nonParallelDelta: 0.08,
            vertexLabels: ['A', 'B', 'C'],
            cutLabels: ['D', 'E'],
            showParallelArrows: false,
            segmentLabels: { ad: '5', db: '7', ae: '6', ec: '9' },
          },
        },
        choices: [
          { value: 'no', label: 'No — 5/7 ≈ 0.714 while 6/9 ≈ 0.667 (unequal ratios)' },
          { value: 'yes', label: 'Yes — 5/7 equals 6/9' },
        ],
        correctValue: 'no',
        hints: ['Check whether AD/DB equals AE/EC.', '5 × 9 = 45, while 7 × 6 = 42.', 'Since 45 ≠ 42, ratios are unequal → NOT parallel.'],
        conceptExplanation: 'By the Converse of Triangle Proportionality, unequal side ratios prove DE is NOT parallel to BC.',
        workedSolution: '5/7 ≠ 6/9 (45 ≠ 42), so DE is tilted and not parallel to BC.',
      },
    ],
  };
  return bank[tier];
}

export function generateShadowExplorerQuestions(tier: DifficultyTier): SimilarityQuestion[] {
  const bank: Record<DifficultyTier, SimilarityQuestion[]> = {
    beginner: [
      {
        id: 'sim-se-b1',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'indirect-measurement',
        rewardConceptId: 'indirect-measurement',
        difficulty: tier,
        miniGameId: 'shadow-explorer',
        inputMode: 'numeric',
        unitSuffix: ' ft',
        prompt: 'A 6 ft explorer casts a 4 ft shadow while a pine tree casts a 12 ft shadow. Find the tree height (ft).',
        diagram: {
          mode: 'shadow-indirect',
          primary: { vertices: T345 },
          shadowScene: {
            objectTitle: 'Pine Tree',
            observerTitle: 'Explorer',
            objectHeightLabel: 'h = ?',
            objectShadowLabel: '12 ft',
            observerHeightLabel: '6 ft',
            observerShadowLabel: '4 ft',
          },
        },
        correctValue: '18',
        hints: ['Shadow scale factor k = 12 / 4 = 3.', 'Multiply explorer height (6 ft) by 3.', '6 × 3 = 18 ft.'],
        conceptExplanation: 'Equal sun angles make shadow triangles AA similar: h = 6 × (12/4) = 18 ft.',
        workedSolution: '6/4 = h/12 → h = 72/4 = 18 ft.',
      },
    ],
    intermediate: [
      {
        id: 'sim-se-i1',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'indirect-measurement',
        rewardConceptId: 'indirect-measurement',
        difficulty: tier,
        miniGameId: 'shadow-explorer',
        inputMode: 'numeric',
        unitSuffix: ' m',
        prompt: 'A 1.6 m trail post casts a 2 m shadow. A lookout tower casts a 17.5 m shadow. Find the tower height (m).',
        diagram: {
          mode: 'shadow-indirect',
          primary: { vertices: T345 },
          shadowScene: {
            objectTitle: 'Lookout Tower',
            observerTitle: 'Trail Post',
            objectHeightLabel: 'h = ?',
            objectShadowLabel: '17.5 m',
            observerHeightLabel: '1.6 m',
            observerShadowLabel: '2 m',
          },
        },
        correctValue: '14',
        hints: ['Divide shadows: 17.5 / 2 = 8.75.', 'Multiply 1.6 × 8.75 (or solve 1.6 × 17.5 / 2).', '1.6 × 17.5 = 28 → 28 / 2 = 14 m.'],
        conceptExplanation: 'Height / shadow stays constant: 1.6 / 2 = h / 17.5 → h = 14 m.',
        workedSolution: 'h = (1.6 × 17.5) / 2 = 14 m.',
      },
    ],
    advanced: [
      {
        id: 'sim-se-a1',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'indirect-measurement',
        rewardConceptId: 'indirect-measurement',
        difficulty: tier,
        miniGameId: 'shadow-explorer',
        inputMode: 'numeric',
        unitSuffix: ' ft',
        prompt: 'A 5 ft student stands 6 ft from a flat ground mirror and sees the top of a cliff marker 24 ft past the mirror. How tall is the marker?',
        diagram: {
          mode: 'shadow-indirect',
          primary: { vertices: T345 },
          shadowScene: {
            objectTitle: 'Cliff Marker (24 ft from mirror)',
            observerTitle: 'Student (6 ft from mirror)',
            objectHeightLabel: 'h = ?',
            objectShadowLabel: '24 ft',
            observerHeightLabel: '5 ft',
            observerShadowLabel: '6 ft',
          },
        },
        correctValue: '20',
        hints: ['Equal reflection angles create AA similar right triangles.', 'Distance scale factor = 24 / 6 = 4.', 'Marker height = 5 × 4 = 20 ft.'],
        conceptExplanation: 'Mirror reflection produces equal ground angles (AA ~), so h = 5 × (24/6) = 20 ft.',
        workedSolution: '5/6 = h/24 → h = 20 ft.',
      },
    ],
  };
  return bank[tier];
}

export function generateAreaScalingQuestions(tier: DifficultyTier): SimilarityQuestion[] {
  const bank: Record<DifficultyTier, SimilarityQuestion[]> = {
    beginner: [
      {
        id: 'sim-as-b1',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'area-scaling',
        rewardConceptId: 'area-scaling',
        difficulty: tier,
        miniGameId: 'area-scaling-challenge',
        inputMode: 'numeric',
        unitSuffix: ' cm²',
        prompt: 'A triangle with Area = 8 cm² is uniformly scaled by k = 3. What is the new Area (cm²)?',
        diagram: {
          mode: 'area-grid',
          primary: { vertices: T345 },
          areaGrid: { k: 3, baseLabel: 'Area_old = 8 cm²', unitLabel: 'k = 3 → Area × k²' },
        },
        correctValue: '72',
        misconceptionHints: [
          { triggerValue: '24', message: '24 multiplies by k (3)! Perimeter scales by k, while AREA scales by k² = 3² = 9!' },
        ],
        hints: ['Area scales by k², not k.', 'Compute k² = 3² = 9.', 'New Area = 8 × 9 = 72 cm².'],
        conceptExplanation: 'Both base and height triple, so Area multiplies by 3² = 9 (8 × 9 = 72 cm²).',
        workedSolution: 'Area_new = 8 × 3² = 8 × 9 = 72 cm².',
      },
    ],
    intermediate: [
      {
        id: 'sim-as-i1',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'area-scaling',
        rewardConceptId: 'area-scaling',
        difficulty: tier,
        miniGameId: 'area-scaling-challenge',
        inputMode: 'numeric',
        unitSuffix: ' cm',
        prompt: 'A triangle has Perimeter = 14 cm and Area = 10 cm². Scaled by k = 2.5, what is the new PERIMETER (cm)?',
        diagram: {
          mode: 'area-grid',
          primary: { vertices: T345 },
          areaGrid: { k: 2, baseLabel: 'P = 14 cm, A = 10 cm²', unitLabel: 'k = 2.5 → Perimeter = ?' },
        },
        correctValue: '35',
        misconceptionHints: [
          { triggerValue: '87.5', message: '87.5 multiplies by k²! Remember: PERIMETER is 1D length, so it scales by k = 2.5 (not k²).' },
        ],
        hints: ['Is perimeter a 1D length or a 2D area?', 'Perimeter scales linearly by k (not k²).', '14 × 2.5 = 35 cm.'],
        conceptExplanation: 'Perimeter scales by k (14 × 2.5 = 35 cm), while area scales by k².',
        workedSolution: 'Perimeter_new = 14 × 2.5 = 35 cm.',
      },
    ],
    advanced: [
      {
        id: 'sim-as-a1',
        stageLevelId: 'mm-08-similarity',
        conceptId: 'area-scaling',
        rewardConceptId: 'area-scaling',
        difficulty: tier,
        miniGameId: 'area-scaling-challenge',
        inputMode: 'numeric',
        prompt: '△ABC ~ △DEF. Area(△ABC) = 12 and Area(△DEF) = 108. What is the side scale factor k?',
        diagram: {
          mode: 'dual',
          primary: { vertices: TACUTE, vertexLabels: ['A', 'B', 'C'], sideLabels: { bc: 'Area = 12' } },
          secondary: { vertices: TACUTE_BIG, vertexLabels: ['D', 'E', 'F'], sideLabels: { bc: 'Area = 108' } },
        },
        correctValue: '3',
        misconceptionHints: [
          { triggerValue: '9', message: '9 is the AREA ratio (k² = 108/12 = 9)! Take √9 to find the side scale factor k.' },
        ],
        hints: ['First divide Area(△DEF) / Area(△ABC) = 108 / 12 = 9.', 'That equals k², NOT k.', 'Take √9 = 3.'],
        conceptExplanation: 'Since Area ratio = k² = 9, the side scale factor is √9 = 3.',
        workedSolution: 'k² = 108 / 12 = 9 → k = √9 = 3.',
      },
    ],
  };
  return bank[tier];
}

export function generateSimilarityReasoningQuestions(tier: DifficultyTier): SimilarityQuestion[] {
  const mkChain = (
    id: string,
    prompt: string,
    diagram: SimilarityQuestion['diagram'],
    step1Prompt: string,
    step1Choices: { value: string; label: string }[],
    step1Answer: string,
    step1Exp: string,
    step2Answer: 'AA' | 'SAS' | 'SSS',
    step2Exp: string,
    step3Prompt: string,
    step3Choices: { value: string; label: string }[],
    step3Answer: string,
    step3Exp: string,
    explanation: string
  ): SimilarityQuestion => ({
    id,
    stageLevelId: 'mm-08-similarity',
    conceptId: 'similarity-reasoning',
    rewardConceptId: 'similarity-reasoning',
    difficulty: tier,
    miniGameId: 'similarity-reasoning',
    inputMode: 'reasoning-steps',
    prompt,
    diagram,
    reasoningSteps: [
      { id: 's1', prompt: step1Prompt, choices: step1Choices, correctValue: step1Answer, stepExplanation: step1Exp },
      {
        id: 's2',
        prompt: 'Step 2: Choose the similarity criterion proven by Step 1.',
        choices: [
          { value: 'AA', label: 'AA Similarity' },
          { value: 'SAS', label: 'SAS Similarity' },
          { value: 'SSS', label: 'SSS Similarity' },
        ],
        correctValue: step2Answer,
        stepExplanation: step2Exp,
      },
      { id: 's3', prompt: step3Prompt, choices: step3Choices, correctValue: step3Answer, stepExplanation: step3Exp },
    ],
    correctValue: step3Answer,
    hints: [step1Exp, step2Exp, step3Exp],
    conceptExplanation: explanation,
    workedSolution: `${step1Exp} ${step2Exp} ${step3Exp}`,
  });

  if (tier === 'beginner') {
    return [
      mkChain(
        'sim-sr-b1',
        'Complete the 3-step similarity chain when DE ∥ BC with AD = 4, DB = 4, and BC = 10.',
        {
          mode: 'parallel-split',
          primary: { vertices: TPARA, vertexLabels: ['A', 'B', 'C'] },
          parallelSplit: {
            vertices: TPARA,
            splitRatioT: 0.5,
            vertexLabels: ['A', 'B', 'C'],
            cutLabels: ['D', 'E'],
            showParallelArrows: true,
            segmentLabels: { ad: '4', db: '4', de: '?', bc: '10' },
          },
        },
        'Step 1: Why are △ADE and △ABC guaranteed to have matching angles?',
        [
          { value: 'corr', label: 'Shared ∠A and corresponding angles at DE ∥ BC' },
          { value: 'sss', label: 'Three side lengths are equal' },
        ],
        'corr',
        'Parallel lines DE ∥ BC make ∠ADE = ∠B and ∠AED = ∠C (corresponding angles).',
        'AA',
        'Two congruent angle pairs give AA similarity.',
        'Step 3: Using k = AD/AB = 4/8 = 0.5, what is DE?',
        [
          { value: '5', label: 'DE = 5' },
          { value: '10', label: 'DE = 10' },
          { value: '20', label: 'DE = 20' },
        ],
        '5',
        'Whole side AB = 4 + 4 = 8, so k = 4/8 = 0.5 and DE = 0.5 × 10 = 5.',
        'Parallel lines give AA similarity, and whole-side ratio 4/8 = 0.5 gives DE = 5.'
      ),
    ];
  }

  if (tier === 'intermediate') {
    return [
      mkChain(
        'sim-sr-i1',
        'Guide the 3-step chain comparing △ABC (AB=6, AC=8, ∠A=55°) and △DEF (DE=9, DF=12, ∠D=55°).',
        {
          mode: 'dual',
          primary: { vertices: TACUTE, vertexLabels: ['A', 'B', 'C'], sideLabels: { ab: '6', ca: '8' }, angleLabels: { a: '55°' } },
          secondary: { vertices: TACUTE_BIG, vertexLabels: ['D', 'E', 'F'], sideLabels: { ab: '9', ca: '12' }, angleLabels: { a: '55°' } },
        },
        'Step 1: Verify the proportion and included angle.',
        [
          { value: 'ok', label: '9/6 = 12/8 = 1.5 and included ∠A = ∠D = 55°' },
          { value: 'no', label: 'Angles are vertical only' },
        ],
        'ok',
        'Both ratios equal 1.5 and the 55° angle sits strictly between AB & AC (and DE & DF).',
        'SAS',
        'Proportional adjacent sides + equal included angle = SAS similarity.',
        'Step 3: If Area(△ABC) = 16, what is Area(△DEF)?',
        [
          { value: '24', label: '24 (16 × 1.5)' },
          { value: '36', label: '36 (16 × 1.5² = 16 × 2.25)' },
        ],
        '36',
        'Area scales by k² = 1.5² = 2.25 → 16 × 2.25 = 36.',
        'SAS proves △ABC ~ △DEF with k = 1.5, so Area scales by 2.25 to 36.'
      ),
    ];
  }

  return [
    mkChain(
      'sim-sr-a1',
      'Verify similarity and indirect shadow scale for a 5 ft post (4 ft shadow) vs. tree (20 ft shadow).',
      {
        mode: 'shadow-indirect',
        primary: { vertices: T345 },
        shadowScene: {
          objectTitle: 'Tree',
          observerTitle: 'Post',
          objectHeightLabel: 'h = ?',
          objectShadowLabel: '20 ft',
          observerHeightLabel: '5 ft',
          observerShadowLabel: '4 ft',
        },
      },
      'Step 1: Which two angle facts make the right triangles similar?',
      [
        { value: 'right-sun', label: '90° vertical ground angle + equal sun-ray elevation angle' },
        { value: 'sss', label: 'All three side lengths are known' },
      ],
      'right-sun',
      'Right angles (90°) plus parallel sun rays give two congruent angles.',
      'AA',
      'Two equal angle pairs prove AA similarity.',
      'Step 3: Solve h using shadow ratio k = 20 / 4 = 5.',
      [
        { value: '25', label: 'h = 25 ft' },
        { value: '16', label: 'h = 16 ft' },
      ],
      '25',
      'h = 5 ft × 5 = 25 ft.',
      'AA similarity with shadow factor k = 20/4 = 5 yields height 25 ft.'
    ),
  ];
}

export function generateStage8ChallengeQuestions(difficulty: DifficultyTier): SimilarityQuestion[] {
  const m1 = generateRatioDetectiveQuestions(difficulty)[0];
  const m2 = generateSimilarityInspectorQuestions(difficulty)[0];
  const m3 = generateMissingSideHunterQuestions(difficulty)[0];
  const m4 = generateParallelPathQuestions(difficulty)[0];
  const m5 = generateShadowExplorerQuestions(difficulty)[0];
  const m6 = generateAreaScalingQuestions(difficulty)[0];

  return [m1, m2, m3, m4, m5, m6].map((q, idx) => ({
    ...q,
    id: `sim-ch-${difficulty}-${idx + 1}`,
    miniGameId: 'similarity-challenge',
  }));
}
