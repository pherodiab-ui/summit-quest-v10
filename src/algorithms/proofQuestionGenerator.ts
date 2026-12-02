import { PROOF_PUZZLES } from '../constants/proofContent';
import { DifficultyTier, ProofQuestion } from '../types';

export function generateStatementReasonQuestions(difficulty: DifficultyTier): ProofQuestion[] {
  const baseDiag = PROOF_PUZZLES['puzzle-midpoint-congruence'].diagram;
  const parDiag = PROOF_PUZZLES['puzzle-parallel-sum'].diagram;
  const simDiag = PROOF_PUZZLES['puzzle-aa-similarity'].diagram;
  const paraQuadDiag = PROOF_PUZZLES['puzzle-parallelogram-sides'].diagram;

  const q1: ProofQuestion = {
    id: `mm11-sr-${difficulty}-1`,
    stageLevelId: 'mm-11-proofs',
    conceptId: 'proof-structure',
    rewardConceptId: 'proof-structure',
    difficulty,
    miniGameId: 'statement-reason-match',
    inputMode: 'multiple-choice',
    prompt:
      'Given: M is the midpoint of segment AC. Statement: AM = MC. Which Reason justifies this step?',
    diagram: baseDiag,
    choices: [
      { value: 'def-midpoint', label: 'Definition of Midpoint' },
      { value: 'reflexive-property', label: 'Reflexive Property' },
      { value: 'vertical-angles', label: 'Vertical Angles Theorem' },
      { value: 'cpctc', label: 'CPCTC' },
    ],
    correctValue: 'def-midpoint',
    hints: [
      'Look directly at the key geometric word in the Given: "midpoint".',
      'What does a midpoint do to segment AC?',
      'Choose Definition of Midpoint.',
    ],
    conceptExplanation: 'A midpoint divides a segment into two congruent parts.',
    workedSolution: 'Statement: AM = MC → Reason: Definition of Midpoint.',
  };

  const q2: ProofQuestion = {
    id: `mm11-sr-${difficulty}-2`,
    stageLevelId: 'mm-11-proofs',
    conceptId: 'angle-theorem-proofs',
    rewardConceptId: 'angle-theorem-proofs',
    difficulty,
    miniGameId: 'statement-reason-match',
    inputMode: 'multiple-choice',
    prompt:
      'Given: DE ∥ BC and transversal AB. Statement: ∠DAB = ∠ABC. Which Reason proves this equality?',
    diagram: parDiag,
    choices: [
      { value: 'alternate-interior-angles', label: 'Alternate Interior Angles Theorem' },
      { value: 'corresponding-angles', label: 'Corresponding Angles Postulate' },
      { value: 'linear-pair', label: 'Linear Pair Postulate' },
      { value: 'visual-guess-invalid', label: 'Angles look equal in the diagram' },
    ],
    correctValue: 'alternate-interior-angles',
    hints: [
      'Trace the Z-pattern formed by D–A–B–C.',
      '∠DAB and ∠ABC lie on opposite sides of transversal AB between parallel lines.',
      'Alternate Interior Angles Theorem justifies ∠DAB = ∠ABC.',
    ],
    conceptExplanation:
      'Opposite sides of a transversal between two parallel lines form equal alternate interior angles.',
    workedSolution: 'Alternate Interior Angles Theorem.',
  };

  const q3: ProofQuestion = {
    id: `mm11-sr-${difficulty}-3`,
    stageLevelId: 'mm-11-proofs',
    conceptId: difficulty === 'beginner' ? 'congruence-proofs' : 'similarity-proofs',
    rewardConceptId: difficulty === 'beginner' ? 'congruence-proofs' : 'similarity-proofs',
    difficulty,
    miniGameId: 'statement-reason-match',
    inputMode: 'multiple-choice',
    prompt:
      difficulty === 'beginner'
        ? 'In shared-edge triangles △ABC and △CDA, Statement: AC = AC. Which Reason justifies this?'
        : difficulty === 'intermediate'
        ? 'After proving △ADE ~ △ABC, Statement: AD / AB = DE / BC. Which Reason justifies this?'
        : 'In parallelogram ABCD, Statement: AB ∥ CD and AD ∥ BC. Which Reason justifies this?',
    diagram:
      difficulty === 'beginner'
        ? PROOF_PUZZLES['puzzle-shared-edge-sas'].diagram
        : difficulty === 'intermediate'
        ? simDiag
        : paraQuadDiag,
    choices:
      difficulty === 'beginner'
        ? [
            { value: 'reflexive-property', label: 'Reflexive Property (shared segment)' },
            { value: 'def-midpoint', label: 'Definition of Midpoint' },
            { value: 'cpctc', label: 'CPCTC' },
            { value: 'symmetric-property', label: 'Symmetric Property' },
          ]
        : difficulty === 'intermediate'
        ? [
            {
              value: 'similar-sides-proportional',
              label: 'Corresponding Sides of Similar Triangles Are Proportional',
            },
            { value: 'cpctc', label: 'CPCTC (sides are equal)' },
            { value: 'aa-similarity', label: 'AA Similarity Criterion' },
            { value: 'pythagorean-theorem', label: 'Pythagorean Theorem' },
          ]
        : [
            {
              value: 'parallelogram-opposite-sides',
              label: 'Definition of Parallelogram (Opposite Sides Parallel)',
            },
            { value: 'asa-congruence', label: 'ASA Triangle Congruence' },
            { value: 'rhombus-equal-sides', label: 'Definition of Rhombus' },
            { value: 'triangle-angle-sum', label: 'Triangle Angle Sum Theorem' },
          ],
    correctValue:
      difficulty === 'beginner'
        ? 'reflexive-property'
        : difficulty === 'intermediate'
        ? 'similar-sides-proportional'
        : 'parallelogram-opposite-sides',
    hints: [
      'Match the exact geometric relation stated in the claim.',
      'Check whether the statement asserts equality of a shared segment, side ratio, or parallel sides.',
      difficulty === 'beginner'
        ? 'Any segment equals itself by the Reflexive Property.'
        : difficulty === 'intermediate'
        ? 'Similarity preserves side ratios, not equal side lengths.'
        : 'Every parallelogram has both pairs of opposite sides parallel by definition.',
    ],
    conceptExplanation:
      difficulty === 'beginner'
        ? 'Shared segments are always congruent to themselves via the Reflexive Property.'
        : difficulty === 'intermediate'
        ? 'Once triangles are proved similar, corresponding side ratios are equal.'
        : 'Parallelogram proofs begin by stating opposite sides are parallel.',
    workedSolution:
      difficulty === 'beginner'
        ? 'Reflexive Property.'
        : difficulty === 'intermediate'
        ? 'Corresponding Sides of Similar Triangles Are Proportional.'
        : 'Definition of Parallelogram.',
  };

  return [q1, q2, q3];
}

export function generateMissingProofStepQuestions(difficulty: DifficultyTier): ProofQuestion[] {
  const isoPuzzle = PROOF_PUZZLES['puzzle-isosceles-base'];
  const simPuzzle = PROOF_PUZZLES['puzzle-aa-similarity'];
  const pythPuzzle = PROOF_PUZZLES['puzzle-pythagorean-converse'];

  return [
    {
      id: `mm11-ms-${difficulty}-1`,
      stageLevelId: 'mm-11-proofs',
      conceptId: 'congruence-proofs',
      rewardConceptId: 'congruence-proofs',
      difficulty,
      miniGameId: 'missing-proof-step',
      inputMode: 'missing-step',
      prompt: 'Fill in missing Step 3 to complete the two-column proof of ∠B = ∠C.',
      diagram: isoPuzzle.diagram,
      givens: isoPuzzle.givens,
      goalStatement: isoPuzzle.goalStatement,
      missingStepContext: {
        existingSteps: [
          { stepNumber: 1, statement: '∠BAD = ∠CAD', reason: 'Definition of Angle Bisector (g2)' },
          { stepNumber: 2, statement: 'AD = AD', reason: 'Reflexive Property' },
          { stepNumber: 4, statement: '∠B = ∠C', reason: 'CPCTC (Step 3)' },
        ],
        targetStepNumber: 3,
      },
      choices: [
        { value: '△ABD ≅ △ACD (SAS)', label: '△ABD ≅ △ACD | Reason: SAS Congruence' },
        { value: '△ABD ≅ △DCA (SAS)', label: '△ABD ≅ △DCA | Reason: SAS Congruence' },
        { value: '△ABD ≅ △ACD (SSS)', label: '△ABD ≅ △ACD | Reason: SSS Congruence' },
        { value: '△ABD ~ △ACD (AA)', label: '△ABD ~ △ACD | Reason: AA Similarity' },
      ],
      correctValue: '△ABD ≅ △ACD (SAS)',
      hints: [
        'We have AB = AC (Side), ∠BAD = ∠CAD (Angle), and AD = AD (Side).',
        'Angle ∠BAD is between AB and AD, so the criterion is SAS.',
        'Check vertex match: A↔A, B↔C, D↔D gives △ABD ≅ △ACD.',
      ],
      conceptExplanation: 'CPCTC in Step 4 requires Step 3 to prove △ABD ≅ △ACD via SAS.',
      workedSolution: 'Step 3: △ABD ≅ △ACD by SAS Congruence.',
    },
    {
      id: `mm11-ms-${difficulty}-2`,
      stageLevelId: 'mm-11-proofs',
      conceptId: 'similarity-proofs',
      rewardConceptId: 'similarity-proofs',
      difficulty,
      miniGameId: 'missing-proof-step',
      inputMode: 'missing-step',
      prompt: 'Supply missing Step 2 before concluding △ADE ~ △ABC by AA Similarity.',
      diagram: simPuzzle.diagram,
      givens: simPuzzle.givens,
      goalStatement: '△ADE ~ △ABC',
      missingStepContext: {
        existingSteps: [
          { stepNumber: 1, statement: '∠ADE = ∠ABC', reason: 'Corresponding Angles (DE ∥ BC)' },
          { stepNumber: 3, statement: '△ADE ~ △ABC', reason: 'AA Similarity (Steps 1 & 2)' },
        ],
        targetStepNumber: 2,
      },
      choices: [
        { value: '∠A = ∠A', label: '∠A = ∠A | Reason: Reflexive Property' },
        { value: 'AD = DB', label: 'AD = DB | Reason: Definition of Midpoint' },
        { value: 'DE = BC', label: 'DE = BC | Reason: Parallel Sides Equal' },
        { value: '∠ADE + ∠ABC = 180°', label: '∠ADE + ∠ABC = 180° | Reason: Linear Pair' },
      ],
      correctValue: '∠A = ∠A',
      hints: [
        'AA Similarity needs TWO pairs of equal angles.',
        'Which angle belongs to both small △ADE and big △ABC?',
        '∠A = ∠A by the Reflexive Property completes the two angle pairs.',
      ],
      conceptExplanation: 'Shared apex angle ∠A = ∠A gives the second equal angle pair needed for AA.',
      workedSolution: 'Step 2: ∠A = ∠A (Reflexive Property).',
    },
    {
      id: `mm11-ms-${difficulty}-3`,
      stageLevelId: 'mm-11-proofs',
      conceptId: difficulty === 'beginner' ? 'angle-theorem-proofs' : 'pythagorean-proofs',
      rewardConceptId: difficulty === 'beginner' ? 'angle-theorem-proofs' : 'pythagorean-proofs',
      difficulty,
      miniGameId: 'missing-proof-step',
      inputMode: 'missing-step',
      prompt:
        difficulty === 'beginner'
          ? 'Which Step 4 concludes the parallel-line Triangle Angle Sum proof?'
          : 'Supply the missing final Reason after proving PQ² + QR² = PR².',
      diagram:
        difficulty === 'beginner' ? PROOF_PUZZLES['puzzle-parallel-sum'].diagram : pythPuzzle.diagram,
      givens:
        difficulty === 'beginner' ? PROOF_PUZZLES['puzzle-parallel-sum'].givens : pythPuzzle.givens,
      goalStatement:
        difficulty === 'beginner' ? '∠ABC + ∠BAC + ∠ACB = 180°' : '∠Q = 90°',
      missingStepContext:
        difficulty === 'beginner'
          ? {
              existingSteps: [
                { stepNumber: 1, statement: '∠DAB = ∠ABC', reason: 'Alternate Interior Angles' },
                { stepNumber: 2, statement: '∠EAC = ∠ACB', reason: 'Alternate Interior Angles' },
                { stepNumber: 3, statement: '∠DAB + ∠BAC + ∠EAC = 180°', reason: 'Linear Pair / Straight Angle' },
              ],
              targetStepNumber: 4,
            }
          : {
              existingSteps: [
                { stepNumber: 1, statement: 'PQ² + QR² = 169', reason: 'Algebraic Simplification (g1)' },
                { stepNumber: 2, statement: 'PR² = 169', reason: 'Algebraic Simplification (g1)' },
                { stepNumber: 3, statement: 'PQ² + QR² = PR²', reason: 'Transitive / Substitution' },
              ],
              targetStepNumber: 4,
              targetStatement: '∠Q = 90°',
            },
      choices:
        difficulty === 'beginner'
          ? [
              {
                value: 'subst-180',
                label: '∠ABC + ∠BAC + ∠ACB = 180° | Reason: Substitution (Steps 1, 2, 3)',
              },
              {
                value: 'circ-tas',
                label: '∠ABC + ∠BAC + ∠ACB = 180° | Reason: Triangle Angle Sum Theorem',
              },
              {
                value: 'equilateral',
                label: '∠ABC = 60° | Reason: Diagram looks equilateral',
              },
            ]
          : [
              { value: 'pythagorean-converse', label: 'Converse of the Pythagorean Theorem' },
              { value: 'pythagorean-theorem', label: 'Pythagorean Theorem (assumes 90° first)' },
              { value: 'reflexive-property', label: 'Reflexive Property' },
            ],
      correctValue: difficulty === 'beginner' ? 'subst-180' : 'pythagorean-converse',
      hints: [
        difficulty === 'beginner'
          ? 'Replace ∠DAB and ∠EAC inside Step 3 with their equal angles from Steps 1 and 2.'
          : 'You started from side squares a² + b² = c² and deduced a 90° angle.',
        difficulty === 'beginner'
          ? 'Do NOT cite Triangle Angle Sum to prove itself!'
          : 'Going from side lengths to right angle uses the Converse.',
        difficulty === 'beginner'
          ? 'Use Substitution (Steps 1, 2, 3).'
          : 'Converse of the Pythagorean Theorem.',
      ],
      conceptExplanation:
        difficulty === 'beginner'
          ? 'Substitution turns the straight-line sum at A into the interior angle sum of △ABC.'
          : 'Converse of the Pythagorean Theorem infers a 90° angle from a² + b² = c².',
      workedSolution:
        difficulty === 'beginner'
          ? '∠ABC + ∠BAC + ∠ACB = 180° by Substitution.'
          : '∠Q = 90° by Converse of the Pythagorean Theorem.',
    },
  ];
}

export function generateProofSequenceQuestions(difficulty: DifficultyTier): ProofQuestion[] {
  const q1: ProofQuestion = {
    id: `mm11-seq-${difficulty}-1`,
    stageLevelId: 'mm-11-proofs',
    conceptId: 'congruence-proofs',
    rewardConceptId: 'congruence-proofs',
    difficulty,
    miniGameId: 'proof-sequence',
    inputMode: 'proof-sequence',
    prompt:
      'Arrange these proof steps into a valid deductive order to prove AB = CD (any valid prerequisite order is accepted!).',
    diagram: PROOF_PUZZLES['puzzle-midpoint-congruence'].diagram,
    givens: PROOF_PUZZLES['puzzle-midpoint-congruence'].givens,
    goalStatement: 'AB = CD',
    sequenceItems: [
      { id: 'seq-am', statement: 'AM = MC (Def. of Midpoint)', ruleId: 'def-midpoint', dependsOn: [] },
      { id: 'seq-bm', statement: 'BM = MD (Def. of Midpoint)', ruleId: 'def-midpoint', dependsOn: [] },
      { id: 'seq-vert', statement: '∠AMB = ∠CMD (Vertical Angles)', ruleId: 'vertical-angles', dependsOn: [] },
      {
        id: 'seq-sas',
        statement: '△AMB ≅ △CMD (SAS Congruence)',
        ruleId: 'sas-congruence',
        dependsOn: ['seq-am', 'seq-bm', 'seq-vert'],
      },
      { id: 'seq-cpctc', statement: 'AB = CD (CPCTC)', ruleId: 'cpctc', dependsOn: ['seq-sas'] },
    ],
    correctValue: 'seq-am,seq-bm,seq-vert,seq-sas,seq-cpctc',
    hints: [
      'The three equality steps (AM = MC, BM = MD, ∠AMB = ∠CMD) can appear in any order first.',
      'SAS Congruence must appear AFTER all three equalities.',
      'CPCTC is always the final step after △AMB ≅ △CMD.',
    ],
    conceptExplanation:
      'Valid proofs allow permuting independent prerequisites, as long as SAS follows all three parts and precedes CPCTC.',
    workedSolution: 'Any ordering with {AM=MC, BM=MD, ∠AMB=∠CMD} → △AMB≅△CMD → AB=CD is valid.',
  };

  const q2: ProofQuestion = {
    id: `mm11-seq-${difficulty}-2`,
    stageLevelId: 'mm-11-proofs',
    conceptId: difficulty === 'beginner' ? 'angle-theorem-proofs' : 'quadrilateral-proofs',
    rewardConceptId: difficulty === 'beginner' ? 'angle-theorem-proofs' : 'quadrilateral-proofs',
    difficulty,
    miniGameId: 'proof-sequence',
    inputMode: 'proof-sequence',
    prompt:
      difficulty === 'beginner'
        ? 'Order the proof of the Triangle Angle Sum Theorem from parallel line DE ∥ BC.'
        : 'Order the Parallelogram Opposite Sides proof (multiple parallel/angle step orders are valid!).',
    diagram:
      difficulty === 'beginner'
        ? PROOF_PUZZLES['puzzle-parallel-sum'].diagram
        : PROOF_PUZZLES['puzzle-parallelogram-sides'].diagram,
    givens:
      difficulty === 'beginner'
        ? PROOF_PUZZLES['puzzle-parallel-sum'].givens
        : PROOF_PUZZLES['puzzle-parallelogram-sides'].givens,
    goalStatement:
      difficulty === 'beginner' ? '∠ABC + ∠BAC + ∠ACB = 180°' : 'AB = CD',
    sequenceItems:
      difficulty === 'beginner'
        ? [
            { id: 'p-z1', statement: '∠DAB = ∠ABC (Alternate Interior)', ruleId: 'alternate-interior-angles', dependsOn: [] },
            { id: 'p-z2', statement: '∠EAC = ∠ACB (Alternate Interior)', ruleId: 'alternate-interior-angles', dependsOn: [] },
            { id: 'p-line', statement: '∠DAB + ∠BAC + ∠EAC = 180° (Straight Line)', ruleId: 'linear-pair', dependsOn: [] },
            {
              id: 'p-sub',
              statement: '∠ABC + ∠BAC + ∠ACB = 180° (Substitution)',
              ruleId: 'transitive-substitution',
              dependsOn: ['p-z1', 'p-z2', 'p-line'],
            },
          ]
        : [
            { id: 'q-par', statement: 'AB ∥ CD and AD ∥ BC (Def. Parallelogram)', ruleId: 'parallelogram-opposite-sides', dependsOn: [] },
            { id: 'q-z1', statement: '∠BAC = ∠DCA (Alt. Interior)', ruleId: 'alternate-interior-angles', dependsOn: ['q-par'] },
            { id: 'q-z2', statement: '∠BCA = ∠DAC (Alt. Interior)', ruleId: 'alternate-interior-angles', dependsOn: ['q-par'] },
            { id: 'q-ac', statement: 'AC = AC (Reflexive Property)', ruleId: 'reflexive-property', dependsOn: [] },
            {
              id: 'q-asa',
              statement: '△ABC ≅ △CDA (ASA Congruence)',
              ruleId: 'asa-congruence',
              dependsOn: ['q-z1', 'q-z2', 'q-ac'],
            },
            { id: 'q-cp', statement: 'AB = CD (CPCTC)', ruleId: 'cpctc', dependsOn: ['q-asa'] },
          ],
    correctValue:
      difficulty === 'beginner'
        ? 'p-z1,p-z2,p-line,p-sub'
        : 'q-par,q-z1,q-z2,q-ac,q-asa,q-cp',
    hints: [
      difficulty === 'beginner'
        ? 'Establish both Z-angle pairs and the straight-line 180° equation before substituting.'
        : 'Parallel sides must come before Alternate Interior Angles.',
      'Check which step every triangle congruence or substitution step depends on.',
      'Finish with the target conclusion at the end.',
    ],
    conceptExplanation:
      difficulty === 'beginner'
        ? 'All three angle facts feed the final substitution step.'
        : 'Parallel sides unlock alternate interior angles, which combine with AC = AC for ASA and CPCTC.',
    workedSolution:
      difficulty === 'beginner'
        ? 'Establish ∠DAB=∠ABC, ∠EAC=∠ACB, and ∠DAB+∠BAC+∠EAC=180° in any order, then Substitute.'
        : 'Def. Parallelogram → Alternate Interior Angles (+ Reflexive AC=AC anytime before ASA) → ASA → CPCTC.',
  };

  return [q1, q2];
}

export function generateProofDetectiveQuestions(difficulty: DifficultyTier): ProofQuestion[] {
  const q1: ProofQuestion = {
    id: `mm11-det-${difficulty}-1`,
    stageLevelId: 'mm-11-proofs',
    conceptId: 'proof-structure',
    rewardConceptId: 'proof-structure',
    difficulty,
    miniGameId: 'proof-detective',
    inputMode: 'flaw-detective',
    prompt: 'Click the step that contains a fatal logical flaw (Visual Guess / Invalid Criterion).',
    diagram: PROOF_PUZZLES['puzzle-shared-edge-sas'].diagram,
    flawSteps: [
      { id: 'f1', stepNumber: 1, statement: 'AB = CD', reason: 'Given', isFlawed: false },
      { id: 'f2', stepNumber: 2, statement: 'AC = AC', reason: 'Reflexive Property', isFlawed: false },
      {
        id: 'f3',
        stepNumber: 3,
        statement: '∠B = ∠D',
        reason: 'Angles look equal in the sketch',
        isFlawed: true,
        flawDescription: 'Visual guessing ("looks equal") is never valid evidence in a proof.',
      },
      { id: 'f4', stepNumber: 4, statement: '△ABC ≅ △CDA', reason: 'SAS Congruence', isFlawed: false },
    ],
    correctValue: 'f3',
    hints: [
      'Givens and the Reflexive Property are valid.',
      'Check whether Step 3 uses a real theorem or visual appearance.',
      'Step 3 claims ∠B = ∠D simply because they look equal!',
    ],
    conceptExplanation:
      'Visual assumptions cannot justify equality—only Givens, definitions, or theorems can.',
    workedSolution: 'Flawed Step: Step 3 (visual guess instead of Given or theorem).',
  };

  const q2: ProofQuestion = {
    id: `mm11-det-${difficulty}-2`,
    stageLevelId: 'mm-11-proofs',
    conceptId: 'congruence-proofs',
    rewardConceptId: 'congruence-proofs',
    difficulty,
    miniGameId: 'proof-detective',
    inputMode: 'flaw-detective',
    prompt:
      difficulty === 'beginner'
        ? 'Find the step with a vertex correspondence error or invalid congruence criterion.'
        : difficulty === 'intermediate'
        ? 'Spot the circular reasoning flaw in this attempted proof of ∠B = ∠C.'
        : 'Find the invalid proportion/reasoning step in this similarity proof.',
    diagram:
      difficulty === 'beginner'
        ? PROOF_PUZZLES['puzzle-midpoint-congruence'].diagram
        : difficulty === 'intermediate'
        ? PROOF_PUZZLES['puzzle-isosceles-base'].diagram
        : PROOF_PUZZLES['puzzle-aa-similarity'].diagram,
    flawSteps:
      difficulty === 'beginner'
        ? [
            { id: 'b1', stepNumber: 1, statement: 'AM = MC', reason: 'Definition of Midpoint', isFlawed: false },
            { id: 'b2', stepNumber: 2, statement: 'BM = MD', reason: 'Definition of Midpoint', isFlawed: false },
            { id: 'b3', stepNumber: 3, statement: '∠AMB = ∠CMD', reason: 'Vertical Angles Theorem', isFlawed: false },
            {
              id: 'b4',
              stepNumber: 4,
              statement: '△AMB ≅ △CDM',
              reason: 'SAS Congruence',
              isFlawed: true,
              flawDescription:
                'Wrong vertex order! Vertex M corresponds to M (not D), and B corresponds to D. Should be △AMB ≅ △CMD.',
            },
          ]
        : difficulty === 'intermediate'
        ? [
            { id: 'i1', stepNumber: 1, statement: 'AB = AC', reason: 'Given', isFlawed: false },
            {
              id: 'i2',
              stepNumber: 2,
              statement: '∠B = ∠C',
              reason: 'Given in conclusion',
              isFlawed: true,
              flawDescription:
                'Circular reasoning: ∠B = ∠C is the target statement to prove, not a Given!',
            },
            { id: 'i3', stepNumber: 3, statement: '∠BAD = ∠CAD', reason: 'Def. Angle Bisector', isFlawed: false },
            { id: 'i4', stepNumber: 4, statement: '△ABD ≅ △ACD', reason: 'AAS Congruence', isFlawed: false },
          ]
        : [
            { id: 'a1', stepNumber: 1, statement: '∠ADE = ∠ABC', reason: 'Corresponding Angles', isFlawed: false },
            { id: 'a2', stepNumber: 2, statement: '∠A = ∠A', reason: 'Reflexive Property', isFlawed: false },
            { id: 'a3', stepNumber: 3, statement: '△ADE ~ △ABC', reason: 'AA Similarity', isFlawed: false },
            {
              id: 'a4',
              stepNumber: 4,
              statement: 'AD / DB = DE / BC',
              reason: 'Corresponding Sides Proportional',
              isFlawed: true,
              flawDescription:
                'DB is not a side of △ABC! The proportion involving parallel bases DE and BC must use full side AB: AD / AB = DE / BC.',
            },
          ],
    correctValue:
      difficulty === 'beginner' ? 'b4' : difficulty === 'intermediate' ? 'i2' : 'a4',
    hints: [
      'Read each step carefully against the diagram letters and the proof goal.',
      difficulty === 'beginner'
        ? 'Check whether M matches M across △AMB and △CDM.'
        : difficulty === 'intermediate'
        ? 'Check if a step already assumes the goal ∠B = ∠C.'
        : 'Compare segment DB against the sides of full triangle △ABC.',
      difficulty === 'beginner'
        ? 'Step 4 scrambles vertices D and M.'
        : difficulty === 'intermediate'
        ? 'Step 2 assumes the goal as a Given.'
        : 'Step 4 uses partial segment DB instead of full side AB.',
    ],
    conceptExplanation:
      difficulty === 'beginner'
        ? 'Every letter in △AMB ≅ △CMD encodes an exact vertex mapping.'
        : difficulty === 'intermediate'
        ? 'Assuming the conclusion inside its own proof is circular reasoning.'
        : 'Corresponding sides of △ADE and △ABC are AD and AB, not AD and DB.',
    workedSolution:
      difficulty === 'beginner'
        ? 'Step 4 has mismatched vertex correspondence (△AMB ≅ △CDM).'
        : difficulty === 'intermediate'
        ? 'Step 2 is circular reasoning.'
        : 'Step 4 uses non-triangle segment DB instead of full side AB.',
  };

  return [q1, q2];
}

export function generateCongruenceProofBuilderQuestions(difficulty: DifficultyTier): ProofQuestion[] {
  const puzzle =
    difficulty === 'beginner'
      ? PROOF_PUZZLES['puzzle-shared-edge-sas']
      : difficulty === 'intermediate'
      ? PROOF_PUZZLES['puzzle-midpoint-congruence']
      : PROOF_PUZZLES['puzzle-isosceles-base'];

  return [
    {
      id: `mm11-cong-builder-${difficulty}-1`,
      stageLevelId: 'mm-11-proofs',
      conceptId: 'congruence-proofs',
      rewardConceptId: 'congruence-proofs',
      difficulty,
      miniGameId: 'congruence-proof-builder',
      inputMode: 'two-column-builder',
      prompt: puzzle.prompt,
      diagram: puzzle.diagram,
      proofPuzzle: puzzle,
      correctValue: 'complete-proof',
      hints: puzzle.hints,
      conceptExplanation: puzzle.conceptExplanation,
      workedSolution: puzzle.workedProof
        .map((s, idx) => `Step ${idx + 1}: ${s.statement} (${s.ruleId})`)
        .join(' → '),
    },
  ];
}

export function generateSimilarityProofBuilderQuestions(difficulty: DifficultyTier): ProofQuestion[] {
  const simPuzzle = PROOF_PUZZLES['puzzle-aa-similarity'];
  const qBuilder: ProofQuestion = {
    id: `mm11-sim-builder-${difficulty}-1`,
    stageLevelId: 'mm-11-proofs',
    conceptId: 'similarity-proofs',
    rewardConceptId: 'similarity-proofs',
    difficulty,
    miniGameId: 'similarity-proof-builder',
    inputMode: 'two-column-builder',
    prompt: simPuzzle.prompt,
    diagram: simPuzzle.diagram,
    proofPuzzle: simPuzzle,
    correctValue: 'complete-proof',
    hints: simPuzzle.hints,
    conceptExplanation: simPuzzle.conceptExplanation,
    workedSolution: simPuzzle.workedProof
      .map((s, idx) => `Step ${idx + 1}: ${s.statement} (${s.ruleId})`)
      .join(' → '),
  };

  if (difficulty === 'beginner') {
    return [qBuilder];
  }

  return [
    qBuilder,
    {
      id: `mm11-sim-check-${difficulty}-2`,
      stageLevelId: 'mm-11-proofs',
      conceptId: 'similarity-proofs',
      rewardConceptId: 'similarity-proofs',
      difficulty,
      miniGameId: 'similarity-proof-builder',
      inputMode: 'multiple-choice',
      prompt:
        'Suppose △XYZ has sides 6, 9, 12 and △PQR has sides 10, 15, 20. Which similarity theorem proves △XYZ ~ △PQR?',
      diagram: {
        points: [
          { label: 'X', x: 60, y: 150 },
          { label: 'Y', x: 130, y: 65 },
          { label: 'Z', x: 160, y: 150 },
          { label: 'P', x: 185, y: 170 },
          { label: 'Q', x: 275, y: 40 },
          { label: 'R', x: 315, y: 170 },
        ],
        segments: [
          { from: 'X', to: 'Y', label: '6' },
          { from: 'Y', to: 'Z', label: '9' },
          { from: 'Z', to: 'X', label: '12' },
          { from: 'P', to: 'Q', label: '10' },
          { from: 'Q', to: 'R', label: '15' },
          { from: 'R', to: 'P', label: '20' },
        ],
        notToScale: true,
      },
      choices: [
        { value: 'sss-similarity', label: 'SSS Similarity (all three ratios equal 3 : 5)' },
        { value: 'aa-similarity', label: 'AA Similarity (no angle measures are given)' },
        { value: 'sss-congruence', label: 'SSS Congruence' },
        { value: 'insufficient', label: 'Insufficient evidence' },
      ],
      correctValue: 'sss-similarity',
      hints: [
        'Divide each side of △XYZ by its matching side in △PQR.',
        '6/10 = 3/5, 9/15 = 3/5, and 12/20 = 3/5.',
        'Three equal side ratios establish SSS Similarity.',
      ],
      conceptExplanation: 'All three pairs share scale factor 5/3 (ratio 3:5), proving SSS Similarity.',
      workedSolution: 'SSS Similarity Criterion.',
    },
  ];
}

export function generateIndependentProofQuestions(difficulty: DifficultyTier): ProofQuestion[] {
  const puzzle =
    difficulty === 'beginner'
      ? PROOF_PUZZLES['puzzle-parallel-sum']
      : difficulty === 'intermediate'
      ? PROOF_PUZZLES['puzzle-pythagorean-converse']
      : PROOF_PUZZLES['puzzle-parallelogram-sides'];

  return [
    {
      id: `mm11-ind-${difficulty}-1`,
      stageLevelId: 'mm-11-proofs',
      conceptId:
        difficulty === 'beginner'
          ? 'angle-theorem-proofs'
          : difficulty === 'intermediate'
          ? 'pythagorean-proofs'
          : 'quadrilateral-proofs',
      rewardConceptId:
        difficulty === 'beginner'
          ? 'angle-theorem-proofs'
          : difficulty === 'intermediate'
          ? 'pythagorean-proofs'
          : 'quadrilateral-proofs',
      difficulty,
      miniGameId: 'independent-geometry-proof',
      inputMode: 'two-column-builder',
      prompt: puzzle.prompt,
      diagram: puzzle.diagram,
      proofPuzzle: puzzle,
      correctValue: 'complete-proof',
      hints: puzzle.hints,
      conceptExplanation: puzzle.conceptExplanation,
      workedSolution: puzzle.workedProof
        .map((s, idx) => `Step ${idx + 1}: ${s.statement} (${s.ruleId})`)
        .join(' → '),
    },
  ];
}

export function generateStage11ChallengeQuestions(difficulty: DifficultyTier): ProofQuestion[] {
  const sr = generateStatementReasonQuestions(difficulty);
  const ms = generateMissingProofStepQuestions(difficulty);
  const seq = generateProofSequenceQuestions(difficulty);
  const det = generateProofDetectiveQuestions(difficulty);
  const cong = generateCongruenceProofBuilderQuestions(difficulty);
  const ind = generateIndependentProofQuestions(difficulty);

  return [
    { ...sr[0], id: `mm11-ch-${difficulty}-1`, miniGameId: 'proofs-challenge' },
    { ...ms[0], id: `mm11-ch-${difficulty}-2`, miniGameId: 'proofs-challenge' },
    { ...seq[0], id: `mm11-ch-${difficulty}-3`, miniGameId: 'proofs-challenge' },
    { ...det[1], id: `mm11-ch-${difficulty}-4`, miniGameId: 'proofs-challenge' },
    { ...cong[0], id: `mm11-ch-${difficulty}-5`, miniGameId: 'proofs-challenge' },
    { ...ind[0], id: `mm11-ch-${difficulty}-6`, miniGameId: 'proofs-challenge' },
  ];
}
