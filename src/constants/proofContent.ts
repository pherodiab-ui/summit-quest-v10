import {
  ProofDiscoverLesson,
  ProofExploreMission,
  ProofPuzzleSpec,
} from '../types';

export const PROOF_PUZZLES: Record<string, ProofPuzzleSpec> = {
  'puzzle-midpoint-congruence': {
    id: 'puzzle-midpoint-congruence',
    title: 'Vertical Angles & Midpoint Congruence Proof',
    prompt:
      'Prove that AB = CD in the intersecting-segments diagram using triangle congruence and CPCTC.',
    givens: [
      { id: 'g1', statement: 'M is midpoint of AC', kind: 'midpoint' },
      { id: 'g2', statement: 'M is midpoint of BD', kind: 'midpoint' },
    ],
    goalStatement: 'AB = CD',
    acceptedGoalStatements: ['CD = AB'],
    statementBank: [
      { id: 's-am-mc', statement: 'AM = MC', helperNote: 'Split segment AC at M' },
      { id: 's-bm-md', statement: 'BM = MD', helperNote: 'Split segment BD at M' },
      { id: 's-vert', statement: '∠AMB = ∠CMD', helperNote: 'Angles across intersection M' },
      { id: 's-cong-ok', statement: '△AMB ≅ △CMD', helperNote: 'Match A↔C, M↔M, B↔D' },
      { id: 's-cong-bad', statement: '△AMB ≅ △CDM', helperNote: 'Check vertex correspondence!' },
      { id: 's-goal', statement: 'AB = CD', helperNote: 'Corresponding parts of congruent triangles' },
      { id: 's-visual', statement: 'AB = CD (looks equal)', helperNote: 'Visual claim' },
    ],
    allowedRuleIds: [
      'def-midpoint',
      'vertical-angles',
      'sas-congruence',
      'sss-congruence',
      'asa-congruence',
      'cpctc',
      'visual-guess-invalid',
    ],
    deductionRules: [
      {
        canonicalStatement: 'AM = MC',
        displayStatement: 'AM = MC',
        kind: 'segment-eq',
        validRules: [{ ruleId: 'def-midpoint', requiredPremiseSets: [['g1']] }],
      },
      {
        canonicalStatement: 'BM = MD',
        displayStatement: 'BM = MD',
        kind: 'segment-eq',
        validRules: [{ ruleId: 'def-midpoint', requiredPremiseSets: [['g2']] }],
      },
      {
        canonicalStatement: '∠AMB = ∠CMD',
        displayStatement: '∠AMB = ∠CMD',
        kind: 'angle-eq',
        validRules: [{ ruleId: 'vertical-angles', requiredPremiseSets: [[]] }],
      },
      {
        canonicalStatement: '△AMB ≅ △CMD',
        displayStatement: '△AMB ≅ △CMD',
        kind: 'triangle-congruence',
        validRules: [
          {
            ruleId: 'sas-congruence',
            requiredPremiseSets: [['AM = MC', 'BM = MD', '∠AMB = ∠CMD']],
          },
        ],
      },
      {
        canonicalStatement: 'AB = CD',
        displayStatement: 'AB = CD',
        kind: 'segment-eq',
        validRules: [{ ruleId: 'cpctc', requiredPremiseSets: [['△AMB ≅ △CMD']] }],
      },
      {
        canonicalStatement: 'AB = CD (looks equal)',
        displayStatement: 'AB = CD (looks equal)',
        kind: 'visual-assumption',
        validRules: [],
        isVisualOnlyTrap: true,
        invalidReason: 'Visual appearance is never a valid deductive justification.',
      },
    ],
    workedProof: [
      {
        statement: 'AM = MC',
        ruleId: 'def-midpoint',
        premiseLabels: ['Given g1 (M is midpoint of AC)'],
        explanation: 'A midpoint splits AC into two equal halves.',
      },
      {
        statement: 'BM = MD',
        ruleId: 'def-midpoint',
        premiseLabels: ['Given g2 (M is midpoint of BD)'],
        explanation: 'A midpoint splits BD into two equal halves.',
      },
      {
        statement: '∠AMB = ∠CMD',
        ruleId: 'vertical-angles',
        premiseLabels: ['Intersecting segments AC and BD at M'],
        explanation: 'Vertical angles across intersection M are equal.',
      },
      {
        statement: '△AMB ≅ △CMD',
        ruleId: 'sas-congruence',
        premiseLabels: ['AM = MC', '∠AMB = ∠CMD', 'BM = MD'],
        explanation: 'Two pairs of sides and their included angle give SAS congruence.',
      },
      {
        statement: 'AB = CD',
        ruleId: 'cpctc',
        premiseLabels: ['△AMB ≅ △CMD'],
        explanation: 'Corresponding sides of congruent triangles are equal.',
      },
    ],
    minExpectedSteps: 5,
    diagram: {
      points: [
        { label: 'A', x: 75, y: 55, labelOffset: { dx: -14, dy: -6 } },
        { label: 'B', x: 255, y: 55, labelOffset: { dx: 10, dy: -6 } },
        { label: 'M', x: 165, y: 120, labelOffset: { dx: 0, dy: -16 } },
        { label: 'C', x: 255, y: 185, labelOffset: { dx: 10, dy: 14 } },
        { label: 'D', x: 75, y: 185, labelOffset: { dx: -14, dy: 14 } },
      ],
      segments: [
        { from: 'A', to: 'B', highlight: true },
        { from: 'C', to: 'D', highlight: true },
        { from: 'A', to: 'C', ticks: 1 },
        { from: 'B', to: 'D', ticks: 2 },
      ],
      angles: [
        { vertex: 'M', rayA: 'A', rayB: 'B', arcs: 1 },
        { vertex: 'M', rayA: 'C', rayB: 'D', arcs: 1 },
      ],
      caption: 'Segments AC and BD intersect at midpoint M.',
    },
    hints: [
      'Each midpoint Given produces one pair of equal segments (AM = MC and BM = MD).',
      'Look at point M where segments AC and BD cross: ∠AMB and ∠CMD are vertical angles.',
      'Combine those two side pairs and the included angle at M with SAS congruence, then finish with CPCTC.',
    ],
    conceptExplanation:
      'Any order of proving AM = MC, BM = MD, and ∠AMB = ∠CMD works before applying SAS congruence and CPCTC.',
  },

  'puzzle-shared-edge-sas': {
    id: 'puzzle-shared-edge-sas',
    title: 'Shared-Side Triangle Congruence Proof',
    prompt:
      'Given AB = CD and ∠BAC = ∠DCA across diagonal AC, prove that BC = DA.',
    givens: [
      { id: 'g1', statement: 'AB = CD', kind: 'segment-eq' },
      { id: 'g2', statement: '∠BAC = ∠DCA', kind: 'angle-eq' },
    ],
    goalStatement: 'BC = DA',
    acceptedGoalStatements: ['AD = BC'],
    statementBank: [
      { id: 's-ac', statement: 'AC = AC', helperNote: 'Shared diagonal' },
      { id: 's-cong', statement: '△ABC ≅ △CDA', helperNote: 'Match A↔C, B↔D, C↔A' },
      { id: 's-cong-bad', statement: '△ABC ≅ △CAD', helperNote: 'Check vertex correspondence!' },
      { id: 's-bc', statement: 'BC = DA', helperNote: 'Corresponding parts' },
      { id: 's-contra', statement: 'AB ≠ CD', helperNote: 'Check Givens' },
    ],
    allowedRuleIds: [
      'reflexive-property',
      'sas-congruence',
      'sss-congruence',
      'asa-congruence',
      'cpctc',
    ],
    deductionRules: [
      {
        canonicalStatement: 'AC = AC',
        displayStatement: 'AC = AC',
        kind: 'segment-eq',
        validRules: [{ ruleId: 'reflexive-property', requiredPremiseSets: [[]] }],
      },
      {
        canonicalStatement: '△ABC ≅ △CDA',
        displayStatement: '△ABC ≅ △CDA',
        kind: 'triangle-congruence',
        validRules: [
          {
            ruleId: 'sas-congruence',
            requiredPremiseSets: [['g1', 'g2', 'AC = AC']],
          },
        ],
      },
      {
        canonicalStatement: 'BC = DA',
        displayStatement: 'BC = DA',
        kind: 'segment-eq',
        validRules: [{ ruleId: 'cpctc', requiredPremiseSets: [['△ABC ≅ △CDA']] }],
      },
      {
        canonicalStatement: 'AB ≠ CD',
        displayStatement: 'AB ≠ CD',
        kind: 'contradiction',
        validRules: [],
        contradictsGiven: true,
        invalidReason: 'This directly contradicts Given g1 (AB = CD).',
      },
    ],
    workedProof: [
      {
        statement: 'AC = AC',
        ruleId: 'reflexive-property',
        premiseLabels: ['Shared edge AC'],
        explanation: 'Diagonal AC belongs to both triangles.',
      },
      {
        statement: '△ABC ≅ △CDA',
        ruleId: 'sas-congruence',
        premiseLabels: ['Given g1 (AB = CD)', 'Given g2 (∠BAC = ∠DCA)', 'AC = AC'],
        explanation: 'Side AB = CD, included angle ∠BAC = ∠DCA, and shared side AC = CA give SAS.',
      },
      {
        statement: 'BC = DA',
        ruleId: 'cpctc',
        premiseLabels: ['△ABC ≅ △CDA'],
        explanation: 'Corresponding sides BC and DA of congruent triangles are equal.',
      },
    ],
    minExpectedSteps: 3,
    diagram: {
      points: [
        { label: 'A', x: 70, y: 180, labelOffset: { dx: -14, dy: 12 } },
        { label: 'B', x: 95, y: 55, labelOffset: { dx: -12, dy: -8 } },
        { label: 'C', x: 260, y: 55, labelOffset: { dx: 12, dy: -8 } },
        { label: 'D', x: 235, y: 180, labelOffset: { dx: 12, dy: 12 } },
      ],
      segments: [
        { from: 'A', to: 'B', ticks: 1 },
        { from: 'B', to: 'C', highlight: true },
        { from: 'C', to: 'D', ticks: 1 },
        { from: 'D', to: 'A', highlight: true },
        { from: 'A', to: 'C', dashed: false },
      ],
      angles: [
        { vertex: 'A', rayA: 'B', rayB: 'C', arcs: 1 },
        { vertex: 'C', rayA: 'D', rayB: 'A', arcs: 1 },
      ],
      caption: 'Two triangles sharing diagonal AC.',
    },
    hints: [
      'Notice segment AC appears in both △ABC and △CDA.',
      'Use the Reflexive Property (AC = AC) together with the two Givens.',
      'Check correspondence: ∠BAC at A matches ∠DCA at C, so △ABC ≅ △CDA by SAS.',
    ],
    conceptExplanation:
      'A shared diagonal gives a free side via the Reflexive Property, enabling SAS congruence and CPCTC.',
  },

  'puzzle-parallel-sum': {
    id: 'puzzle-parallel-sum',
    title: 'Parallel Line Proof of Triangle Angle Sum (180°)',
    prompt:
      'Line DAE is drawn through A parallel to BC (DE ∥ BC). Prove that ∠ABC + ∠BAC + ∠ACB = 180°.',
    givens: [
      { id: 'g1', statement: 'DE ∥ BC', kind: 'parallel' },
      { id: 'g2', statement: 'D, A, E lie on a straight line', kind: 'linear-pair' },
    ],
    goalStatement: '∠ABC + ∠BAC + ∠ACB = 180°',
    statementBank: [
      { id: 's-alt-l', statement: '∠DAB = ∠ABC', helperNote: 'Left Z-angle with AB' },
      { id: 's-alt-r', statement: '∠EAC = ∠ACB', helperNote: 'Right Z-angle with AC' },
      { id: 's-line', statement: '∠DAB + ∠BAC + ∠EAC = 180°', helperNote: 'Angles along line DAE' },
      { id: 's-sub', statement: '∠ABC + ∠BAC + ∠ACB = 180°', helperNote: 'Substitute equal angles' },
      { id: 's-trap', statement: '∠ABC = 60° (looks like equilateral)', helperNote: 'Visual claim' },
    ],
    allowedRuleIds: [
      'alternate-interior-angles',
      'corresponding-angles',
      'linear-pair',
      'transitive-substitution',
      'triangle-angle-sum',
      'visual-guess-invalid',
    ],
    deductionRules: [
      {
        canonicalStatement: '∠DAB = ∠ABC',
        displayStatement: '∠DAB = ∠ABC',
        kind: 'angle-eq',
        validRules: [{ ruleId: 'alternate-interior-angles', requiredPremiseSets: [['g1']] }],
      },
      {
        canonicalStatement: '∠EAC = ∠ACB',
        displayStatement: '∠EAC = ∠ACB',
        kind: 'angle-eq',
        validRules: [{ ruleId: 'alternate-interior-angles', requiredPremiseSets: [['g1']] }],
      },
      {
        canonicalStatement: '∠DAB + ∠BAC + ∠EAC = 180°',
        displayStatement: '∠DAB + ∠BAC + ∠EAC = 180°',
        kind: 'angle-sum',
        validRules: [{ ruleId: 'linear-pair', requiredPremiseSets: [['g2'], []] }],
      },
      {
        canonicalStatement: '∠ABC + ∠BAC + ∠ACB = 180°',
        displayStatement: '∠ABC + ∠BAC + ∠ACB = 180°',
        kind: 'angle-sum',
        validRules: [
          {
            ruleId: 'transitive-substitution',
            requiredPremiseSets: [['∠DAB = ∠ABC', '∠EAC = ∠ACB', '∠DAB + ∠BAC + ∠EAC = 180°']],
          },
        ],
        invalidReason:
          'You cannot cite Triangle Angle Sum to prove Triangle Angle Sum—use Substitution from the parallel-line angles and straight line DAE.',
      },
      {
        canonicalStatement: '∠ABC = 60° (looks like equilateral)',
        displayStatement: '∠ABC = 60° (looks like equilateral)',
        kind: 'visual-assumption',
        validRules: [],
        isVisualOnlyTrap: true,
        invalidReason: 'Never assume angle measures from how a diagram looks.',
      },
    ],
    workedProof: [
      {
        statement: '∠DAB = ∠ABC',
        ruleId: 'alternate-interior-angles',
        premiseLabels: ['Given g1 (DE ∥ BC)'],
        explanation: 'Transversal AB cuts parallel lines DE and BC.',
      },
      {
        statement: '∠EAC = ∠ACB',
        ruleId: 'alternate-interior-angles',
        premiseLabels: ['Given g1 (DE ∥ BC)'],
        explanation: 'Transversal AC cuts parallel lines DE and BC.',
      },
      {
        statement: '∠DAB + ∠BAC + ∠EAC = 180°',
        ruleId: 'linear-pair',
        premiseLabels: ['Given g2 (Straight line DAE)'],
        explanation: 'Three adjacent angles on straight line DAE sum to 180°.',
      },
      {
        statement: '∠ABC + ∠BAC + ∠ACB = 180°',
        ruleId: 'transitive-substitution',
        premiseLabels: ['∠DAB = ∠ABC', '∠EAC = ∠ACB', '∠DAB + ∠BAC + ∠EAC = 180°'],
        explanation: 'Replace ∠DAB with ∠ABC and ∠EAC with ∠ACB.',
      },
    ],
    minExpectedSteps: 4,
    diagram: {
      points: [
        { label: 'D', x: 55, y: 55, labelOffset: { dx: -12, dy: -8 } },
        { label: 'A', x: 165, y: 55, labelOffset: { dx: 0, dy: -12 } },
        { label: 'E', x: 275, y: 55, labelOffset: { dx: 12, dy: -8 } },
        { label: 'B', x: 80, y: 185, labelOffset: { dx: -14, dy: 10 } },
        { label: 'C', x: 255, y: 185, labelOffset: { dx: 14, dy: 10 } },
      ],
      segments: [
        { from: 'D', to: 'E', parallelArrows: 1, highlight: true },
        { from: 'B', to: 'C', parallelArrows: 1, highlight: true },
        { from: 'A', to: 'B' },
        { from: 'A', to: 'C' },
      ],
      angles: [
        { vertex: 'A', rayA: 'D', rayB: 'B', arcs: 1 },
        { vertex: 'B', rayA: 'A', rayB: 'C', arcs: 1 },
        { vertex: 'A', rayA: 'E', rayB: 'C', arcs: 2 },
        { vertex: 'C', rayA: 'A', rayB: 'B', arcs: 2 },
      ],
      caption: 'Auxiliary line DAE parallel to base BC.',
    },
    hints: [
      'Use Alternate Interior Angles (Z-angles) with Given g1 (DE ∥ BC) for both transversals AB and AC.',
      'The three angles along straight line DAE sum to 180° by the Linear Pair / Straight Angle Postulate.',
      'Substitute ∠ABC for ∠DAB and ∠ACB for ∠EAC—never cite Triangle Angle Sum inside its own proof!',
    ],
    conceptExplanation:
      'Proving the Triangle Angle Sum Theorem avoids circularity by projecting the base angles onto straight line DAE using alternate interior angles.',
  },

  'puzzle-aa-similarity': {
    id: 'puzzle-aa-similarity',
    title: 'AA Triangle Similarity & Missing Side Proof',
    prompt:
      'Given DE ∥ BC with AD = 4, AB = 12, and BC = 15, prove that DE = 5 using AA similarity.',
    givens: [
      { id: 'g1', statement: 'DE ∥ BC', kind: 'parallel' },
      { id: 'g2', statement: 'AD = 4, AB = 12, BC = 15', kind: 'given-fact' },
    ],
    goalStatement: 'DE = 5',
    statementBank: [
      { id: 's-corr-b', statement: '∠ADE = ∠ABC', helperNote: 'Corresponding angles at D and B' },
      { id: 's-corr-c', statement: '∠AED = ∠ACB', helperNote: 'Corresponding angles at E and C' },
      { id: 's-refl-a', statement: '∠A = ∠A', helperNote: 'Shared apex angle' },
      { id: 's-sim', statement: '△ADE ~ △ABC', helperNote: 'Similarity statement' },
      { id: 's-prop', statement: 'AD / AB = DE / BC', helperNote: 'Proportional corresponding sides' },
      { id: 's-de', statement: 'DE = 5', helperNote: 'Solve 4 / 12 = DE / 15' },
    ],
    allowedRuleIds: [
      'corresponding-angles',
      'reflexive-property',
      'aa-similarity',
      'similar-sides-proportional',
      'algebraic-simplification',
    ],
    deductionRules: [
      {
        canonicalStatement: '∠ADE = ∠ABC',
        displayStatement: '∠ADE = ∠ABC',
        kind: 'angle-eq',
        validRules: [{ ruleId: 'corresponding-angles', requiredPremiseSets: [['g1']] }],
      },
      {
        canonicalStatement: '∠AED = ∠ACB',
        displayStatement: '∠AED = ∠ACB',
        kind: 'angle-eq',
        validRules: [{ ruleId: 'corresponding-angles', requiredPremiseSets: [['g1']] }],
      },
      {
        canonicalStatement: '∠A = ∠A',
        displayStatement: '∠A = ∠A',
        kind: 'angle-eq',
        validRules: [{ ruleId: 'reflexive-property', requiredPremiseSets: [[]] }],
      },
      {
        canonicalStatement: '△ADE ~ △ABC',
        displayStatement: '△ADE ~ △ABC',
        kind: 'triangle-similarity',
        validRules: [
          {
            ruleId: 'aa-similarity',
            requiredPremiseSets: [
              ['∠ADE = ∠ABC', '∠AED = ∠ACB'],
              ['∠ADE = ∠ABC', '∠A = ∠A'],
              ['∠AED = ∠ACB', '∠A = ∠A'],
            ],
          },
        ],
      },
      {
        canonicalStatement: 'AD / AB = DE / BC',
        displayStatement: 'AD / AB = DE / BC',
        kind: 'proportion',
        validRules: [
          { ruleId: 'similar-sides-proportional', requiredPremiseSets: [['△ADE ~ △ABC']] },
        ],
      },
      {
        canonicalStatement: 'DE = 5',
        displayStatement: 'DE = 5',
        kind: 'segment-eq',
        validRules: [
          {
            ruleId: 'algebraic-simplification',
            requiredPremiseSets: [['AD / AB = DE / BC', 'g2']],
          },
        ],
      },
    ],
    workedProof: [
      {
        statement: '∠ADE = ∠ABC',
        ruleId: 'corresponding-angles',
        premiseLabels: ['Given g1 (DE ∥ BC)'],
        explanation: 'Parallel lines produce equal corresponding angles along transversal AB.',
      },
      {
        statement: '∠A = ∠A',
        ruleId: 'reflexive-property',
        premiseLabels: ['Shared vertex A'],
        explanation: 'Both △ADE and △ABC share angle A.',
      },
      {
        statement: '△ADE ~ △ABC',
        ruleId: 'aa-similarity',
        premiseLabels: ['∠ADE = ∠ABC', '∠A = ∠A'],
        explanation: 'Two equal pairs of angles establish AA similarity.',
      },
      {
        statement: 'AD / AB = DE / BC',
        ruleId: 'similar-sides-proportional',
        premiseLabels: ['△ADE ~ △ABC'],
        explanation: 'Corresponding sides of similar triangles have the same ratio.',
      },
      {
        statement: 'DE = 5',
        ruleId: 'algebraic-simplification',
        premiseLabels: ['AD / AB = DE / BC', 'Given g2'],
        explanation: '4 / 12 = DE / 15 simplifies to 1 / 3 = DE / 15, so DE = 5.',
      },
    ],
    minExpectedSteps: 5,
    diagram: {
      points: [
        { label: 'A', x: 165, y: 35, labelOffset: { dx: 0, dy: -12 } },
        { label: 'D', x: 135, y: 90, labelOffset: { dx: -16, dy: -4 } },
        { label: 'E', x: 200, y: 90, labelOffset: { dx: 14, dy: -4 } },
        { label: 'B', x: 75, y: 195, labelOffset: { dx: -14, dy: 10 } },
        { label: 'C', x: 270, y: 195, labelOffset: { dx: 14, dy: 10 } },
      ],
      segments: [
        { from: 'A', to: 'B', label: '12 (AD=4)' },
        { from: 'A', to: 'C' },
        { from: 'D', to: 'E', parallelArrows: 1, highlight: true, label: 'DE = ?' },
        { from: 'B', to: 'C', parallelArrows: 1, label: '15' },
      ],
      angles: [
        { vertex: 'D', rayA: 'A', rayB: 'E', arcs: 1 },
        { vertex: 'B', rayA: 'A', rayB: 'C', arcs: 1 },
      ],
      caption: 'Nested triangles with DE ∥ BC.',
    },
    hints: [
      'First prove two pairs of angles equal: choose either ∠ADE = ∠ABC & ∠A = ∠A, or ∠ADE = ∠ABC & ∠AED = ∠ACB.',
      'Prove △ADE ~ △ABC using AA Similarity, then set up AD / AB = DE / BC.',
      'Cite both the proportion step and Given g2 when solving DE = 5.',
    ],
    conceptExplanation:
      'AA similarity bridges parallel lines to side proportions: once △ADE ~ △ABC, AD / AB = DE / BC lets you solve for DE.',
  },

  'puzzle-isosceles-base': {
    id: 'puzzle-isosceles-base',
    title: 'Isosceles Triangle Base Angles Theorem Proof',
    prompt:
      'Given AB = AC and angle bisector AD of ∠BAC, prove that ∠B = ∠C.',
    givens: [
      { id: 'g1', statement: 'AB = AC', kind: 'segment-eq' },
      { id: 'g2', statement: 'AD is angle bisector of ∠BAC', kind: 'bisector' },
    ],
    goalStatement: '∠B = ∠C',
    statementBank: [
      { id: 's-ang', statement: '∠BAD = ∠CAD', helperNote: 'Bisector splits ∠BAC' },
      { id: 's-ad', statement: 'AD = AD', helperNote: 'Shared bisector segment' },
      { id: 's-cong', statement: '△ABD ≅ △ACD', helperNote: 'Match A↔A, B↔C, D↔D' },
      { id: 's-goal', statement: '∠B = ∠C', helperNote: 'Base angles' },
    ],
    allowedRuleIds: [
      'def-angle-bisector',
      'reflexive-property',
      'sas-congruence',
      'cpctc',
    ],
    deductionRules: [
      {
        canonicalStatement: '∠BAD = ∠CAD',
        displayStatement: '∠BAD = ∠CAD',
        kind: 'angle-eq',
        validRules: [{ ruleId: 'def-angle-bisector', requiredPremiseSets: [['g2']] }],
      },
      {
        canonicalStatement: 'AD = AD',
        displayStatement: 'AD = AD',
        kind: 'segment-eq',
        validRules: [{ ruleId: 'reflexive-property', requiredPremiseSets: [[]] }],
      },
      {
        canonicalStatement: '△ABD ≅ △ACD',
        displayStatement: '△ABD ≅ △ACD',
        kind: 'triangle-congruence',
        validRules: [
          {
            ruleId: 'sas-congruence',
            requiredPremiseSets: [['g1', '∠BAD = ∠CAD', 'AD = AD']],
          },
        ],
      },
      {
        canonicalStatement: '∠B = ∠C',
        displayStatement: '∠B = ∠C',
        kind: 'angle-eq',
        validRules: [{ ruleId: 'cpctc', requiredPremiseSets: [['△ABD ≅ △ACD']] }],
      },
    ],
    workedProof: [
      {
        statement: '∠BAD = ∠CAD',
        ruleId: 'def-angle-bisector',
        premiseLabels: ['Given g2 (AD is angle bisector of ∠BAC)'],
        explanation: 'An angle bisector splits ∠BAC into two equal halves.',
      },
      {
        statement: 'AD = AD',
        ruleId: 'reflexive-property',
        premiseLabels: ['Shared segment AD'],
        explanation: 'AD is common to both sub-triangles.',
      },
      {
        statement: '△ABD ≅ △ACD',
        ruleId: 'sas-congruence',
        premiseLabels: ['Given g1 (AB = AC)', '∠BAD = ∠CAD', 'AD = AD'],
        explanation: 'Two pairs of sides and their included angle give SAS congruence.',
      },
      {
        statement: '∠B = ∠C',
        ruleId: 'cpctc',
        premiseLabels: ['△ABD ≅ △ACD'],
        explanation: 'Corresponding angles ∠B and ∠C are equal.',
      },
    ],
    minExpectedSteps: 4,
    diagram: {
      points: [
        { label: 'A', x: 165, y: 40, labelOffset: { dx: 0, dy: -12 } },
        { label: 'B', x: 80, y: 185, labelOffset: { dx: -14, dy: 10 } },
        { label: 'C', x: 250, y: 185, labelOffset: { dx: 14, dy: 10 } },
        { label: 'D', x: 165, y: 185, labelOffset: { dx: 0, dy: 16 } },
      ],
      segments: [
        { from: 'A', to: 'B', ticks: 1 },
        { from: 'A', to: 'C', ticks: 1 },
        { from: 'B', to: 'C' },
        { from: 'A', to: 'D', dashed: true },
      ],
      angles: [
        { vertex: 'A', rayA: 'B', rayB: 'D', arcs: 1 },
        { vertex: 'A', rayA: 'D', rayB: 'C', arcs: 1 },
      ],
      caption: 'Isosceles triangle △ABC with angle bisector AD.',
    },
    hints: [
      'Use Definition of Angle Bisector on g2 to get ∠BAD = ∠CAD.',
      'Add shared side AD = AD using the Reflexive Property.',
      'Prove △ABD ≅ △ACD by SAS, then conclude ∠B = ∠C by CPCTC.',
    ],
    conceptExplanation:
      'Drawing the apex angle bisector splits an isosceles triangle into two SAS-congruent halves, proving the base angles equal.',
  },

  'puzzle-parallelogram-sides': {
    id: 'puzzle-parallelogram-sides',
    title: 'Parallelogram Opposite Sides Proof',
    prompt:
      'Given parallelogram ABCD with diagonal AC, prove that opposite sides AB and CD are equal (AB = CD).',
    givens: [{ id: 'g1', statement: 'ABCD is a parallelogram', kind: 'quadrilateral-property' }],
    goalStatement: 'AB = CD',
    statementBank: [
      { id: 's-par1', statement: 'AB ∥ CD', helperNote: 'Opposite sides parallel' },
      { id: 's-par2', statement: 'AD ∥ BC', helperNote: 'Other pair of opposite sides parallel' },
      { id: 's-z1', statement: '∠BAC = ∠DCA', helperNote: 'Alternate interior with AB ∥ CD' },
      { id: 's-z2', statement: '∠BCA = ∠DAC', helperNote: 'Alternate interior with AD ∥ BC' },
      { id: 's-ac', statement: 'AC = AC', helperNote: 'Shared diagonal' },
      { id: 's-cong', statement: '△ABC ≅ △CDA', helperNote: 'Match A↔C, B↔D, C↔A' },
      { id: 's-ab-cd', statement: 'AB = CD', helperNote: 'Conclude opposite sides equal' },
    ],
    allowedRuleIds: [
      'parallelogram-opposite-sides',
      'alternate-interior-angles',
      'reflexive-property',
      'asa-congruence',
      'cpctc',
    ],
    deductionRules: [
      {
        canonicalStatement: 'AB ∥ CD',
        displayStatement: 'AB ∥ CD',
        kind: 'parallel',
        validRules: [{ ruleId: 'parallelogram-opposite-sides', requiredPremiseSets: [['g1']] }],
      },
      {
        canonicalStatement: 'AD ∥ BC',
        displayStatement: 'AD ∥ BC',
        kind: 'parallel',
        validRules: [{ ruleId: 'parallelogram-opposite-sides', requiredPremiseSets: [['g1']] }],
      },
      {
        canonicalStatement: '∠BAC = ∠DCA',
        displayStatement: '∠BAC = ∠DCA',
        kind: 'angle-eq',
        validRules: [{ ruleId: 'alternate-interior-angles', requiredPremiseSets: [['AB ∥ CD']] }],
      },
      {
        canonicalStatement: '∠BCA = ∠DAC',
        displayStatement: '∠BCA = ∠DAC',
        kind: 'angle-eq',
        validRules: [{ ruleId: 'alternate-interior-angles', requiredPremiseSets: [['AD ∥ BC']] }],
      },
      {
        canonicalStatement: 'AC = AC',
        displayStatement: 'AC = AC',
        kind: 'segment-eq',
        validRules: [{ ruleId: 'reflexive-property', requiredPremiseSets: [[]] }],
      },
      {
        canonicalStatement: '△ABC ≅ △CDA',
        displayStatement: '△ABC ≅ △CDA',
        kind: 'triangle-congruence',
        validRules: [
          {
            ruleId: 'asa-congruence',
            requiredPremiseSets: [['∠BAC = ∠DCA', '∠BCA = ∠DAC', 'AC = AC']],
          },
        ],
      },
      {
        canonicalStatement: 'AB = CD',
        displayStatement: 'AB = CD',
        kind: 'segment-eq',
        validRules: [{ ruleId: 'cpctc', requiredPremiseSets: [['△ABC ≅ △CDA']] }],
      },
    ],
    workedProof: [
      {
        statement: 'AB ∥ CD',
        ruleId: 'parallelogram-opposite-sides',
        premiseLabels: ['Given g1 (ABCD is a parallelogram)'],
        explanation: 'Opposite sides of a parallelogram are parallel.',
      },
      {
        statement: 'AD ∥ BC',
        ruleId: 'parallelogram-opposite-sides',
        premiseLabels: ['Given g1 (ABCD is a parallelogram)'],
        explanation: 'The other pair of opposite sides is also parallel.',
      },
      {
        statement: '∠BAC = ∠DCA',
        ruleId: 'alternate-interior-angles',
        premiseLabels: ['AB ∥ CD'],
        explanation: 'Diagonal AC creates alternate interior angles with AB ∥ CD.',
      },
      {
        statement: '∠BCA = ∠DAC',
        ruleId: 'alternate-interior-angles',
        premiseLabels: ['AD ∥ BC'],
        explanation: 'Diagonal AC creates alternate interior angles with AD ∥ BC.',
      },
      {
        statement: 'AC = AC',
        ruleId: 'reflexive-property',
        premiseLabels: ['Shared diagonal AC'],
        explanation: 'Shared side AC is congruent to itself.',
      },
      {
        statement: '△ABC ≅ △CDA',
        ruleId: 'asa-congruence',
        premiseLabels: ['∠BAC = ∠DCA', 'AC = AC', '∠BCA = ∠DAC'],
        explanation: 'Two angles and their included diagonal AC establish ASA congruence.',
      },
      {
        statement: 'AB = CD',
        ruleId: 'cpctc',
        premiseLabels: ['△ABC ≅ △CDA'],
        explanation: 'Corresponding sides AB and CD are equal.',
      },
    ],
    minExpectedSteps: 7,
    diagram: {
      points: [
        { label: 'D', x: 90, y: 60, labelOffset: { dx: -12, dy: -8 } },
        { label: 'C', x: 265, y: 60, labelOffset: { dx: 12, dy: -8 } },
        { label: 'B', x: 225, y: 180, labelOffset: { dx: 12, dy: 12 } },
        { label: 'A', x: 50, y: 180, labelOffset: { dx: -12, dy: 12 } },
      ],
      segments: [
        { from: 'A', to: 'B', parallelArrows: 1, highlight: true },
        { from: 'D', to: 'C', parallelArrows: 1, highlight: true },
        { from: 'A', to: 'D', parallelArrows: 2 },
        { from: 'B', to: 'C', parallelArrows: 2 },
        { from: 'A', to: 'C', dashed: true },
      ],
      angles: [
        { vertex: 'A', rayA: 'B', rayB: 'C', arcs: 1 },
        { vertex: 'C', rayA: 'D', rayB: 'A', arcs: 1 },
      ],
      caption: 'Parallelogram ABCD divided by diagonal AC.',
    },
    hints: [
      'First state AB ∥ CD and AD ∥ BC using the Definition of Parallelogram.',
      'Each parallel pair yields an Alternate Interior Angles pair along diagonal AC.',
      'Combine ∠BAC = ∠DCA, shared side AC = AC, and ∠BCA = ∠DAC with ASA congruence, then finish with CPCTC.',
    ],
    conceptExplanation:
      'A parallelogram guarantees parallel sides, which creates two ASA-congruent triangles along diagonal AC.',
  },

  'puzzle-pythagorean-converse': {
    id: 'puzzle-pythagorean-converse',
    title: 'Pythagorean Converse Right-Angle Proof',
    prompt:
      'Given △PQR with PQ = 5, QR = 12, and PR = 13, prove that ∠Q = 90°.',
    givens: [{ id: 'g1', statement: 'PQ = 5, QR = 12, PR = 13', kind: 'given-fact' }],
    goalStatement: '∠Q = 90°',
    statementBank: [
      { id: 's-sq1', statement: 'PQ² + QR² = 169', helperNote: 'Compute 5² + 12²' },
      { id: 's-sq2', statement: 'PR² = 169', helperNote: 'Compute 13²' },
      { id: 's-eq', statement: 'PQ² + QR² = PR²', helperNote: 'Equate the two values' },
      { id: 's-goal', statement: '∠Q = 90°', helperNote: 'Conclude right angle opposite PR' },
    ],
    allowedRuleIds: [
      'algebraic-simplification',
      'transitive-substitution',
      'pythagorean-converse',
    ],
    deductionRules: [
      {
        canonicalStatement: 'PQ² + QR² = 169',
        displayStatement: 'PQ² + QR² = 169',
        kind: 'pythagorean-relation',
        validRules: [{ ruleId: 'algebraic-simplification', requiredPremiseSets: [['g1']] }],
      },
      {
        canonicalStatement: 'PR² = 169',
        displayStatement: 'PR² = 169',
        kind: 'pythagorean-relation',
        validRules: [{ ruleId: 'algebraic-simplification', requiredPremiseSets: [['g1']] }],
      },
      {
        canonicalStatement: 'PQ² + QR² = PR²',
        displayStatement: 'PQ² + QR² = PR²',
        kind: 'pythagorean-relation',
        validRules: [
          {
            ruleId: 'transitive-substitution',
            requiredPremiseSets: [['PQ² + QR² = 169', 'PR² = 169']],
          },
        ],
      },
      {
        canonicalStatement: '∠Q = 90°',
        displayStatement: '∠Q = 90°',
        kind: 'angle-measure',
        validRules: [
          { ruleId: 'pythagorean-converse', requiredPremiseSets: [['PQ² + QR² = PR²']] },
        ],
      },
    ],
    workedProof: [
      {
        statement: 'PQ² + QR² = 169',
        ruleId: 'algebraic-simplification',
        premiseLabels: ['Given g1'],
        explanation: '5² + 12² = 25 + 144 = 169.',
      },
      {
        statement: 'PR² = 169',
        ruleId: 'algebraic-simplification',
        premiseLabels: ['Given g1'],
        explanation: '13² = 169.',
      },
      {
        statement: 'PQ² + QR² = PR²',
        ruleId: 'transitive-substitution',
        premiseLabels: ['PQ² + QR² = 169', 'PR² = 169'],
        explanation: 'Both expressions equal 169.',
      },
      {
        statement: '∠Q = 90°',
        ruleId: 'pythagorean-converse',
        premiseLabels: ['PQ² + QR² = PR²'],
        explanation: 'By the Pythagorean Converse, the angle opposite longest side PR is 90°.',
      },
    ],
    minExpectedSteps: 4,
    diagram: {
      points: [
        { label: 'P', x: 85, y: 50, labelOffset: { dx: -12, dy: -8 } },
        { label: 'Q', x: 85, y: 185, labelOffset: { dx: -14, dy: 12 } },
        { label: 'R', x: 255, y: 185, labelOffset: { dx: 14, dy: 12 } },
      ],
      segments: [
        { from: 'P', to: 'Q', label: '5' },
        { from: 'Q', to: 'R', label: '12' },
        { from: 'P', to: 'R', label: '13', highlight: true },
      ],
      notToScale: true,
      caption: 'Verify whether △PQR contains a right angle at Q.',
    },
    hints: [
      'Square the two shorter sides and add them: PQ² + QR² = 5² + 12².',
      'Square the longest side PR² = 13², then equate the two results.',
      'Once PQ² + QR² = PR², apply the Converse of the Pythagorean Theorem.',
    ],
    conceptExplanation:
      'The Pythagorean Converse proves a triangle is right-angled when the sum of the two shorter squares equals the longest square.',
  },
};

export const PROOF_DISCOVER_LESSONS: ProofDiscoverLesson[] = [
  {
    id: 'mm11-lesson-1',
    stageLevelId: 'mm-11-proofs',
    order: 1,
    conceptId: 'proof-structure',
    title: '1. Givens vs. Visual Guesses',
    definition:
      'A mathematical proof shows why a statement MUST be true in every valid case—not just because a sketch happens to look balanced.',
    keyRules: [
      'Start strictly from Given facts, definitions, and established theorems.',
      'Never cite "the diagram looks equal" or "it looks like 90°" as a proof reason.',
      'Diagrams marked "Not Drawn to Scale" intentionally punish visual guessing.',
    ],
    workedExample:
      'Even if two angles appear acute in a drawing, only an equality marking or theorem like Vertical Angles lets you write ∠1 = ∠2.',
    readAloudText:
      'Lesson 1. Givens versus visual guesses. A proof must deduce facts from Givens and theorems, never from how a sketch looks.',
    diagram: {
      points: [
        { label: 'A', x: 75, y: 65, labelOffset: { dx: -12, dy: -8 } },
        { label: 'B', x: 255, y: 175, labelOffset: { dx: 12, dy: 10 } },
        { label: 'C', x: 255, y: 65, labelOffset: { dx: 12, dy: -8 } },
        { label: 'D', x: 75, y: 175, labelOffset: { dx: -12, dy: 10 } },
        { label: 'M', x: 165, y: 120, labelOffset: { dx: 0, dy: -16 } },
      ],
      segments: [
        { from: 'A', to: 'B' },
        { from: 'C', to: 'D' },
      ],
      angles: [
        { vertex: 'M', rayA: 'A', rayB: 'C', arcs: 1 },
        { vertex: 'M', rayA: 'D', rayB: 'B', arcs: 1 },
      ],
      notToScale: true,
      caption: 'Vertical angles ∠AMC and ∠DMB are always equal by theorem.',
    },
    checkQuestion: {
      id: 'mm11-d1-check',
      stageLevelId: 'mm-11-proofs',
      conceptId: 'proof-structure',
      rewardConceptId: 'proof-structure',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Which reason is VALID inside a formal two-column proof?',
      diagram: {
        points: [
          { label: 'A', x: 75, y: 65 },
          { label: 'B', x: 255, y: 175 },
          { label: 'C', x: 255, y: 65 },
          { label: 'D', x: 75, y: 175 },
          { label: 'M', x: 165, y: 120 },
        ],
        segments: [
          { from: 'A', to: 'B' },
          { from: 'C', to: 'D' },
        ],
        notToScale: true,
      },
      choices: [
        { value: 'vert', label: '∠AMC = ∠DMB because Vertical Angles Theorem applies to intersecting lines' },
        { value: 'looks', label: '∠AMC = ∠DMB because the two angles look the same size' },
        { value: 'protractor', label: 'AB = CD because I eyeballed the screen width' },
        { value: 'assume-90', label: '∠AMC = 90° because the lines look almost perpendicular' },
      ],
      correctValue: 'vert',
      hints: [
        'Reject any option based on "looks" or eyeballing.',
        'Look for a mathematical theorem tied to intersecting lines.',
        'Vertical Angles Theorem is always valid when two straight lines intersect.',
      ],
      conceptExplanation:
        'Vertical Angles Theorem guarantees ∠AMC = ∠DMB whenever two straight lines cross, regardless of drawing scale.',
      workedSolution: 'Correct choice: Vertical Angles Theorem.',
    },
  },
  {
    id: 'mm11-lesson-2',
    stageLevelId: 'mm-11-proofs',
    order: 2,
    conceptId: 'proof-structure',
    title: '2. Anatomy of a Two-Column Proof',
    definition:
      'Every step in a two-column proof pairs a geometric Statement on the left with a justifying Reason and its cited Premises on the right.',
    keyRules: [
      'Statement column: states one clear mathematical fact.',
      'Reason column: names the Given, Definition, Postulate, or Theorem justifying that fact.',
      'Premise links: every deduced step must cite only Givens or steps proved EARLIER—never itself or a later step.',
    ],
    workedExample:
      'Step 1: AM = MC (Reason: Definition of Midpoint, citing Given "M is midpoint of AC").',
    readAloudText:
      'Lesson 2. Anatomy of a two-column proof. Statements go on the left, reasons and earlier premises go on the right.',
    diagram: PROOF_PUZZLES['puzzle-midpoint-congruence'].diagram,
    sampleRows: [
      { stepNumber: 1, statement: 'AM = MC', reason: 'Definition of Midpoint (Given g1)' },
      { stepNumber: 2, statement: 'BM = MD', reason: 'Definition of Midpoint (Given g2)' },
      { stepNumber: 3, statement: '∠AMB = ∠CMD', reason: 'Vertical Angles Theorem' },
      { stepNumber: 4, statement: '△AMB ≅ △CMD', reason: 'SAS Congruence (Steps 1, 2, 3)' },
    ],
    checkQuestion: {
      id: 'mm11-d2-check',
      stageLevelId: 'mm-11-proofs',
      conceptId: 'proof-structure',
      rewardConceptId: 'proof-structure',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'If Step 2 states AM = MC from "M is midpoint of AC", which step number CAN Step 4 legally cite as a premise?',
      diagram: PROOF_PUZZLES['puzzle-midpoint-congruence'].diagram,
      choices: [
        { value: 'earlier', label: 'Any Given or earlier proved step (Steps 1, 2, or 3)' },
        { value: 'self', label: 'Step 4 itself (circular citation)' },
        { value: 'later', label: 'Step 5, even though Step 5 has not been proved yet' },
        { value: 'goal', label: 'The unproved final target conclusion' },
      ],
      correctValue: 'earlier',
      hints: [
        'Proof dependencies always flow forward from Givens toward the conclusion.',
        'Citing yourself or a future step creates circular logic.',
        'Step 4 may cite Givens and Steps 1, 2, or 3.',
      ],
      conceptExplanation:
        'A valid proof forms a forward dependency chain (a DAG): every step depends only on Givens or earlier valid steps.',
      workedSolution: 'Step 4 can cite Givens or earlier Steps 1–3.',
    },
  },
  {
    id: 'mm11-lesson-3',
    stageLevelId: 'mm-11-proofs',
    order: 3,
    conceptId: 'angle-theorem-proofs',
    title: '3. Proving Angle & Parallel-Line Theorems',
    definition:
      'Parallel-line Z-angles (Alternate Interior), F-angles (Corresponding), and Linear Pairs let us prove why every triangle has angles summing to 180°.',
    keyRules: [
      'Draw auxiliary line DAE through vertex A parallel to BC.',
      'Prove ∠DAB = ∠ABC and ∠EAC = ∠ACB via Alternate Interior Angles.',
      'Combine with ∠DAB + ∠BAC + ∠EAC = 180° (straight line) using Substitution.',
    ],
    workedExample:
      'Substituting equal alternate interior angles into the straight angle at A immediately yields ∠ABC + ∠BAC + ∠ACB = 180° without assuming the theorem!',
    readAloudText:
      'Lesson 3. Proving angle and parallel-line theorems. Parallel line DAE turns triangle angles into a straight 180-degree line.',
    diagram: PROOF_PUZZLES['puzzle-parallel-sum'].diagram,
    checkQuestion: {
      id: 'mm11-d3-check',
      stageLevelId: 'mm-11-proofs',
      conceptId: 'angle-theorem-proofs',
      rewardConceptId: 'angle-theorem-proofs',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'When DE ∥ BC, which theorem proves ∠DAB = ∠ABC?',
      diagram: PROOF_PUZZLES['puzzle-parallel-sum'].diagram,
      choices: [
        { value: 'alternate-interior-angles', label: 'Alternate Interior Angles Theorem' },
        { value: 'triangle-angle-sum', label: 'Triangle Angle Sum Theorem' },
        { value: 'vertical-angles', label: 'Vertical Angles Theorem' },
        { value: 'cpctc', label: 'CPCTC' },
      ],
      correctValue: 'alternate-interior-angles',
      hints: [
        'Trace the Z-shape along D → A → B → C.',
        'The lines DE and BC are parallel.',
        'Alternate Interior Angles are equal along transversal AB.',
      ],
      conceptExplanation:
        'Transversal AB creates alternate interior angles ∠DAB and ∠ABC between parallel lines DE and BC.',
      workedSolution: 'Alternate Interior Angles Theorem.',
    },
  },
  {
    id: 'mm11-lesson-4',
    stageLevelId: 'mm-11-proofs',
    order: 4,
    conceptId: 'congruence-proofs',
    title: '4. Triangle Congruence Proofs & CPCTC',
    definition:
      'To prove two sides or angles equal in different triangles, first prove the triangles congruent (SSS, SAS, ASA, AAS, RHS), then apply CPCTC.',
    keyRules: [
      'Shared edges give a free congruent side via the Reflexive Property (AC = AC).',
      'Always match vertex correspondence letter-by-letter (e.g., △ABC ≅ △CDA, not △CAD).',
      'CPCTC stands for Corresponding Parts of Congruent Triangles are Congruent/Equal.',
    ],
    workedExample:
      'If △ABC ≅ △CDA, then matching letters give AB = CD, BC = DA, and ∠B = ∠D.',
    readAloudText:
      'Lesson 4. Triangle congruence proofs and CPCTC. Prove triangle congruence first, then match corresponding vertices.',
    diagram: PROOF_PUZZLES['puzzle-shared-edge-sas'].diagram,
    checkQuestion: {
      id: 'mm11-d4-check',
      stageLevelId: 'mm-11-proofs',
      conceptId: 'congruence-proofs',
      rewardConceptId: 'congruence-proofs',
      difficulty: 'intermediate',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Once you prove △ABC ≅ △CDA, which theorem proves BC = DA?',
      diagram: PROOF_PUZZLES['puzzle-shared-edge-sas'].diagram,
      choices: [
        { value: 'cpctc', label: 'CPCTC (Corresponding Parts of Congruent Triangles)' },
        { value: 'reflexive-property', label: 'Reflexive Property' },
        { value: 'aa-similarity', label: 'AA Similarity' },
        { value: 'linear-pair', label: 'Linear Pair Postulate' },
      ],
      correctValue: 'cpctc',
      hints: [
        'B corresponds to D and C corresponds to A.',
        'Both segments belong to already-proved congruent triangles.',
        'Use CPCTC.',
      ],
      conceptExplanation:
        'CPCTC unlocks every matching side and angle equality immediately after congruence is established.',
      workedSolution: 'CPCTC.',
    },
  },
  {
    id: 'mm11-lesson-5',
    stageLevelId: 'mm-11-proofs',
    order: 5,
    conceptId: 'similarity-proofs',
    title: '5. Similarity Proofs & Proportional Reasoning',
    definition:
      'When DE ∥ BC cuts across △ABC, Corresponding Angles prove △ADE ~ △ABC by AA Similarity, unlocking AD / AB = DE / BC.',
    keyRules: [
      'Find two pairs of equal angles (e.g., ∠ADE = ∠ABC and shared angle ∠A = ∠A).',
      'State △ADE ~ △ABC by AA Similarity.',
      'Write matching full-side proportions (AD / AB = DE / BC, never AD / DB for base DE / BC).',
    ],
    workedExample:
      'With AD = 4, AB = 12, and BC = 15, AD / AB = DE / BC gives 4 / 12 = DE / 15, so DE = 5.',
    readAloudText:
      'Lesson 5. Similarity proofs. AA similarity leads directly to proportional corresponding sides.',
    diagram: PROOF_PUZZLES['puzzle-aa-similarity'].diagram,
    checkQuestion: {
      id: 'mm11-d5-check',
      stageLevelId: 'mm-11-proofs',
      conceptId: 'similarity-proofs',
      rewardConceptId: 'similarity-proofs',
      difficulty: 'intermediate',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'From △ADE ~ △ABC, which proportion correctly includes bases DE and BC?',
      diagram: PROOF_PUZZLES['puzzle-aa-similarity'].diagram,
      choices: [
        { value: 'full', label: 'AD / AB = DE / BC' },
        { value: 'split-trap', label: 'AD / DB = DE / BC' },
        { value: 'flipped', label: 'AD / AB = BC / DE' },
        { value: 'diff', label: 'AB - AD = BC - DE' },
      ],
      correctValue: 'full',
      hints: [
        'Base DE belongs to small triangle △ADE; base BC belongs to full triangle △ABC.',
        'Compare full side AB of △ABC with side AD of △ADE.',
        'Correct ratio: AD / AB = DE / BC.',
      ],
      conceptExplanation:
        'Always compare side of small triangle to full corresponding side of large triangle when involving parallel bases DE and BC.',
      workedSolution: 'AD / AB = DE / BC.',
    },
  },
  {
    id: 'mm11-lesson-6',
    stageLevelId: 'mm-11-proofs',
    order: 6,
    conceptId: 'quadrilateral-proofs',
    title: '6. Proving Isosceles & Parallelogram Properties',
    definition:
      'Class properties of isosceles triangles and quadrilaterals are proved by slicing the figure with an auxiliary bisector or diagonal.',
    keyRules: [
      'Isosceles Base Angles: angle bisector AD yields △ABD ≅ △ACD (SAS) -> ∠B = ∠C.',
      'Parallelogram Opposite Sides: diagonal AC creates two pairs of Alternate Interior Angles -> △ABC ≅ △CDA (ASA) -> AB = CD.',
      'Pythagorean Converse: compute a² + b² and c², show equality, then conclude the right angle.',
    ],
    workedExample:
      'Drawing diagonal AC inside parallelogram ABCD turns parallel-side definitions into congruent triangles!',
    readAloudText:
      'Lesson 6. Proving isosceles and parallelogram properties using auxiliary diagonals.',
    diagram: PROOF_PUZZLES['puzzle-parallelogram-sides'].diagram,
    checkQuestion: {
      id: 'mm11-d6-check',
      stageLevelId: 'mm-11-proofs',
      conceptId: 'quadrilateral-proofs',
      rewardConceptId: 'quadrilateral-proofs',
      difficulty: 'intermediate',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'In parallelogram ABCD with diagonal AC, which criterion proves △ABC ≅ △CDA?',
      diagram: PROOF_PUZZLES['puzzle-parallelogram-sides'].diagram,
      choices: [
        { value: 'asa', label: 'ASA (two alternate-interior angle pairs + shared side AC)' },
        { value: 'ssa', label: 'SSA (side-side-angle)' },
        { value: 'aaa', label: 'AAA (three equal angles)' },
        { value: 'rhs', label: 'RHS (right-angle hypotenuse side)' },
      ],
      correctValue: 'asa',
      hints: [
        'Parallelograms do not have to contain 90° angles.',
        'AAA proves similarity, not congruence.',
        'Two pairs of alternate interior angles flank shared diagonal AC: ASA!',
      ],
      conceptExplanation:
        'Alternate interior angles at A and C surround the shared diagonal AC, giving ASA congruence.',
      workedSolution: 'ASA Congruence.',
    },
  },
  {
    id: 'mm11-lesson-7',
    stageLevelId: 'mm-11-proofs',
    order: 7,
    conceptId: 'proof-structure',
    title: '7. Proof Detective: Catching Invalid Logic',
    definition:
      'Skilled geometers test proofs by hunting for circular reasoning, SSA/AAA traps, flipped vertex correspondence, and unproven visual claims.',
    keyRules: [
      'Circular reasoning: citing the statement you are trying to prove inside its own proof.',
      'Invalid criteria: SSA and AAA never prove triangle congruence.',
      'Mismatched correspondence: △ABC ≅ △CAD is false if ∠B matches ∠D, not ∠A.',
    ],
    workedExample:
      'If a proof says "Step 3: △ABC ≅ △DEF by AAA", reject that step—AAA only proves similarity, never congruence!',
    readAloudText:
      'Lesson 7. Proof Detective. Catch circular reasoning, SSA and AAA traps, and vertex correspondence errors.',
    diagram: PROOF_PUZZLES['puzzle-isosceles-base'].diagram,
    checkQuestion: {
      id: 'mm11-d7-check',
      stageLevelId: 'mm-11-proofs',
      conceptId: 'proof-structure',
      rewardConceptId: 'proof-structure',
      difficulty: 'advanced',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Which step contains a fatal logical flaw when trying to prove ∠B = ∠C?',
      diagram: PROOF_PUZZLES['puzzle-isosceles-base'].diagram,
      choices: [
        { value: 'circular', label: 'Using "∠B = ∠C (Given)" even though ∠B = ∠C is the target goal' },
        { value: 'refl', label: 'Using AD = AD by the Reflexive Property' },
        { value: 'bisect', label: 'Using ∠BAD = ∠CAD by Definition of Angle Bisector' },
        { value: 'cpctc', label: 'Concluding ∠B = ∠C by CPCTC after △ABD ≅ △ACD' },
      ],
      correctValue: 'circular',
      hints: [
        'Check whether any step assumes what we were asked to prove.',
        'Reflexive Property, Angle Bisector Definition, and CPCTC after SAS are all valid.',
        'Claiming the target goal ∠B = ∠C as a Given is circular reasoning!',
      ],
      conceptExplanation:
        'Assuming the conclusion as a Given is circular reasoning and invalidates the entire proof.',
      workedSolution: 'Claiming ∠B = ∠C (Given) is circular reasoning.',
    },
  },
];

export const PROOF_EXPLORE_MISSIONS: ProofExploreMission[] = [
  {
    id: 'mm11-explore-1',
    stageLevelId: 'mm-11-proofs',
    labId: 'dependency-graph-lab',
    title: 'Proof Dependency Graph Inspector',
    instruction:
      'Inspect how Givens feed deductive steps—notice you can swap independent steps (like AM = MC and BM = MD), but never place SAS before its prerequisites!',
    targetDescription: 'Test a valid step swap and observe why SAS requires all 3 premises first.',
  },
  {
    id: 'mm11-explore-2',
    stageLevelId: 'mm-11-proofs',
    labId: 'congruence-ssa-lab',
    title: 'Why SAS Works & SSA Fails',
    instruction:
      'Toggle the swinging second triangle edge in the SSA ambiguity simulator to see why two different triangles satisfy SSA while SAS locks one unique triangle.',
    targetDescription: 'Compare the unique SAS triangle with the two distinct SSA triangles.',
  },
  {
    id: 'mm11-explore-3',
    stageLevelId: 'mm-11-proofs',
    labId: 'parallel-sum-proof-lab',
    title: 'Parallel-Line Angle Sum Explorer',
    instruction:
      'Adjust base angles B and C and watch the Z-angles copy onto the straight line at A, always keeping ∠DAB + ∠BAC + ∠EAC = 180°.',
    targetDescription: 'Verify that ∠DAB + ∠BAC + ∠EAC stays 180° across two distinct triangles.',
  },
  {
    id: 'mm11-explore-4',
    stageLevelId: 'mm-11-proofs',
    labId: 'flaw-inspector-lab',
    title: 'Proof Flaw & Correspondence Inspector',
    instruction:
      'Audit three broken proofs (circular claim, visual guess, and scrambled vertex order) and toggle their fixes to see live validation feedback.',
    targetDescription: 'Inspect all three flaw repairs in the flaw lab.',
  },
];
