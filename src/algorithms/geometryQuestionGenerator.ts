import { DifficultyTier, GeometryQuestion } from '../types';
import {
  classifyAngle,
  computeComplement,
  computeRemainingAroundPoint,
  computeSupplement,
  computeTransversalAngles,
  computeVerticallyOpposite,
} from './geometryMath';

const ANGLE_CLASS_CHOICES = [
  { value: 'acute', label: 'Acute (< 90°)' },
  { value: 'right', label: 'Right (= 90°)' },
  { value: 'obtuse', label: 'Obtuse (90° < θ < 180°)' },
  { value: 'straight', label: 'Straight (= 180°)' },
  { value: 'reflex', label: 'Reflex (> 180°)' },
];

export function generateAngleSorterQuestions(difficulty: DifficultyTier): GeometryQuestion[] {
  const specsByTier: Record<
    DifficultyTier,
    { angleDeg: number; baseRot: number; idSuffix: string }[]
  > = {
    beginner: [
      { angleDeg: 40, baseRot: 0, idSuffix: 'b1' },
      { angleDeg: 90, baseRot: 0, idSuffix: 'b2' },
      { angleDeg: 130, baseRot: 0, idSuffix: 'b3' },
      { angleDeg: 180, baseRot: 0, idSuffix: 'b4' },
      { angleDeg: 240, baseRot: 0, idSuffix: 'b5' },
    ],
    intermediate: [
      { angleDeg: 35, baseRot: 45, idSuffix: 'i1' },
      { angleDeg: 90, baseRot: 35, idSuffix: 'i2' },
      { angleDeg: 145, baseRot: 120, idSuffix: 'i3' },
      { angleDeg: 180, baseRot: 60, idSuffix: 'i4' },
      { angleDeg: 285, baseRot: 25, idSuffix: 'i5' },
    ],
    advanced: [
      { angleDeg: 89, baseRot: 25, idSuffix: 'a1' },
      { angleDeg: 91, baseRot: 145, idSuffix: 'a2' },
      { angleDeg: 179, baseRot: 30, idSuffix: 'a3' },
      { angleDeg: 181, baseRot: 200, idSuffix: 'a4' },
      { angleDeg: 90, baseRot: 135, idSuffix: 'a5' },
    ],
  };

  return specsByTier[difficulty].map((item, idx) => {
    const expectedClass = classifyAngle(item.angleDeg);
    return {
      id: `sorter-${difficulty}-${item.idSuffix}`,
      conceptId: 'angle-types',
      rewardConceptId: 'angle-classification',
      difficulty,
      miniGameId: 'angle-sorter',
      inputMode: 'multiple-choice',
      prompt: `Question ${idx + 1}: Classify the ${item.angleDeg}° angle shown below.`,
      diagram: {
        kind: 'single-angle',
        angleDeg: item.angleDeg,
        baseRotationDeg: item.baseRot,
        showMeasurement: difficulty !== 'advanced' ? true : true,
      },
      choices: ANGLE_CLASS_CHOICES,
      correctValue: expectedClass,
      hints: [
        'Compare the degree opening to the key boundaries: 90° and 180°.',
        'Acute is 0°–90°, Right is exactly 90°, Obtuse is 90°–180°, Straight is 180°, Reflex is 180°–360°.',
        `${item.angleDeg}° falls in the ${expectedClass} range.`,
      ],
      conceptExplanation: `An angle measuring ${item.angleDeg}° is classified as ${expectedClass} regardless of which direction the rays are rotated.`,
      workedSolution: `Because ${item.angleDeg}° matches the ${expectedClass} rule, select ${expectedClass}.`,
    };
  });
}

export function generateProtractorQuestions(difficulty: DifficultyTier): GeometryQuestion[] {
  const specsByTier: Record<
    DifficultyTier,
    { mode: 'protractor-measure' | 'protractor-construct'; targetDeg: number; suffix: string }[]
  > = {
    beginner: [
      { mode: 'protractor-measure', targetDeg: 40, suffix: 'b1' },
      { mode: 'protractor-construct', targetDeg: 90, suffix: 'b2' },
      { mode: 'protractor-measure', targetDeg: 120, suffix: 'b3' },
      { mode: 'protractor-construct', targetDeg: 60, suffix: 'b4' },
    ],
    intermediate: [
      { mode: 'protractor-measure', targetDeg: 35, suffix: 'i1' },
      { mode: 'protractor-construct', targetDeg: 135, suffix: 'i2' },
      { mode: 'protractor-measure', targetDeg: 75, suffix: 'i3' },
      { mode: 'protractor-construct', targetDeg: 155, suffix: 'i4' },
    ],
    advanced: [
      { mode: 'protractor-measure', targetDeg: 68, suffix: 'a1' },
      { mode: 'protractor-construct', targetDeg: 112, suffix: 'a2' },
      { mode: 'protractor-measure', targetDeg: 147, suffix: 'a3' },
      { mode: 'protractor-construct', targetDeg: 28, suffix: 'a4' },
    ],
  };

  return specsByTier[difficulty].map((item, idx) => {
    const isMeasure = item.mode === 'protractor-measure';
    const tolerance = difficulty === 'advanced' ? 2 : 3;
    return {
      id: `protractor-${difficulty}-${item.suffix}`,
      conceptId: 'angle-types',
      rewardConceptId: 'angle-measurement',
      difficulty,
      miniGameId: 'protractor-challenge',
      inputMode: item.mode,
      prompt: isMeasure
        ? `Question ${idx + 1}: Align the virtual protractor with the vertex and read the displayed angle in degrees.`
        : `Question ${idx + 1}: Use the interactive ray control to construct an angle of ${item.targetDeg}° (±${tolerance}°).`,
      diagram: {
        kind: 'single-angle',
        angleDeg: item.targetDeg,
        baseRotationDeg: 0,
        showMeasurement: false,
      },
      correctValue: String(item.targetDeg),
      toleranceDeg: tolerance,
      hints: [
        isMeasure
          ? 'Center the protractor crosshairs directly over vertex B, with 0° along the right baseline.'
          : `Compare ${item.targetDeg}° to 90° to know whether it stops before vertical (acute) or goes past vertical (obtuse).`,
        isMeasure
          ? 'Follow the second ray outward to read the inner/outer tick mark.'
          : `Use the 5° and 1° arrow steppers or drag handle until the readout approaches ${item.targetDeg}°.`,
        `Target measurement is ${item.targetDeg}° (accepted within ±${tolerance}°).`,
      ],
      conceptExplanation: isMeasure
        ? `Reading a protractor from 0° on the baseline ray shows this angle measures ${item.targetDeg}°.`
        : `Turning the ray ${item.targetDeg}° counter-clockwise from the baseline produces the target angle.`,
      workedSolution: `Align 0° with ray BC; ray BA points to ${item.targetDeg}°.`,
    };
  });
}

export function generateMissingAngleQuestions(difficulty: DifficultyTier): GeometryQuestion[] {
  if (difficulty === 'beginner') {
    const c1 = computeComplement(35);
    const s1 = computeSupplement(110);
    const v1 = computeVerticallyOpposite(48);
    const c2 = computeComplement(62);
    return [
      {
        id: 'missing-b-1',
        conceptId: 'complementary-angles',
        rewardConceptId: 'missing-angles',
        difficulty: 'beginner',
        miniGameId: 'missing-angle',
        inputMode: 'numeric',
        prompt: 'Question 1: Two complementary angles form a 90° right corner. One angle is 35°. Find angle b.',
        diagram: { kind: 'complementary-pair', angleADeg: 35, unknownSide: 'b' },
        correctValue: String(c1),
        toleranceDeg: 0,
        hints: [
          'The corner square marks a 90° right angle.',
          'Complementary angles satisfy a + b = 90°.',
          `90° − 35° = ${c1}°.`,
        ],
        conceptExplanation: 'Complementary angles add up to 90°.',
        workedSolution: `90° − 35° = ${c1}°.`,
      },
      {
        id: 'missing-b-2',
        conceptId: 'supplementary-angles',
        rewardConceptId: 'missing-angles',
        difficulty: 'beginner',
        miniGameId: 'missing-angle',
        inputMode: 'numeric',
        prompt: 'Question 2: Two angles lie along a straight 180° line. One measures 110°. Find angle b.',
        diagram: { kind: 'supplementary-pair', angleADeg: 110, unknownSide: 'b' },
        correctValue: String(s1),
        toleranceDeg: 0,
        hints: [
          'Notice the straight baseline forming 180°.',
          'Supplementary angles obey a + b = 180°.',
          `180° − 110° = ${s1}°.`,
        ],
        conceptExplanation: 'Angles forming a straight line are supplementary and sum to 180°.',
        workedSolution: `180° − 110° = ${s1}°.`,
      },
      {
        id: 'missing-b-3',
        conceptId: 'vertically-opposite-angles',
        rewardConceptId: 'missing-angles',
        difficulty: 'beginner',
        miniGameId: 'missing-angle',
        inputMode: 'numeric',
        prompt: 'Question 3: Two straight lines cross. Find vertically opposite angle x.',
        diagram: { kind: 'vertically-opposite', angleADeg: 48, highlightPair: 'opposite', askFor: 'opposite' },
        correctValue: String(v1),
        toleranceDeg: 0,
        hints: [
          'Look directly across the intersection vertex.',
          'Vertically opposite angles are always equal.',
          `Since the given angle is 48°, x = ${v1}°.`,
        ],
        conceptExplanation: 'Vertically opposite angles across two intersecting lines are equal.',
        workedSolution: `x = ${v1}° by vertically opposite angles.`,
      },
      {
        id: 'missing-b-4',
        conceptId: 'complementary-angles',
        rewardConceptId: 'missing-angles',
        difficulty: 'beginner',
        miniGameId: 'missing-angle',
        inputMode: 'numeric',
        prompt: 'Question 4: Two angles are complementary. If angle a = 62°, find angle b.',
        diagram: { kind: 'complementary-pair', angleADeg: 62, unknownSide: 'b' },
        correctValue: String(c2),
        toleranceDeg: 0,
        hints: [
          'Use the 90° right-angle relationship.',
          'Subtract the known angle from 90°.',
          `90° − 62° = ${c2}°.`,
        ],
        conceptExplanation: 'Complementary angles total 90°.',
        workedSolution: `90° − 62° = ${c2}°.`,
      },
    ];
  }

  if (difficulty === 'intermediate') {
    const p1 = computeRemainingAroundPoint([95, 115]);
    const adjSupp = computeSupplement(64);
    const comp2 = computeComplement(27);
    const p2 = computeRemainingAroundPoint([80, 110, 75]);
    return [
      {
        id: 'missing-i-1',
        conceptId: 'angles-around-point',
        rewardConceptId: 'missing-angles',
        difficulty: 'intermediate',
        miniGameId: 'missing-angle',
        inputMode: 'numeric',
        prompt: 'Question 1: Angles around a central vertex measure 95°, 115°, and x. Calculate x.',
        diagram: { kind: 'around-point', anglesDeg: [95, 115, p1], unknownIndex: 2 },
        correctValue: String(p1),
        toleranceDeg: 0,
        hints: [
          'The angles complete a full turn around the center point.',
          'Angles around a point sum to 360°.',
          `95° + 115° = 210°, so 360° − 210° = ${p1}°.`,
        ],
        conceptExplanation: 'All angles around a single vertex point add up to 360°.',
        workedSolution: `360° − (95° + 115°) = ${p1}°.`,
      },
      {
        id: 'missing-i-2',
        conceptId: 'vertically-opposite-angles',
        rewardConceptId: 'missing-angles',
        difficulty: 'intermediate',
        miniGameId: 'missing-angle',
        inputMode: 'numeric',
        prompt: 'Question 2: Two straight lines cross making a 64° angle. Find the adjacent supplementary angle y.',
        diagram: { kind: 'vertically-opposite', angleADeg: 64, highlightPair: 'adjacent', askFor: 'adjacent' },
        correctValue: String(adjSupp),
        toleranceDeg: 0,
        hints: [
          'Notice that 64° and y lie together along one straight line.',
          'Adjacent angles on a straight line are supplementary (sum = 180°).',
          `180° − 64° = ${adjSupp}°.`,
        ],
        conceptExplanation: 'Adjacent angles along an intersecting straight line sum to 180°.',
        workedSolution: `180° − 64° = ${adjSupp}°.`,
      },
      {
        id: 'missing-i-3',
        conceptId: 'complementary-angles',
        rewardConceptId: 'missing-angles',
        difficulty: 'intermediate',
        miniGameId: 'missing-angle',
        inputMode: 'numeric',
        prompt: 'Question 3: Angle a and 27° are complementary. Find missing angle a.',
        diagram: { kind: 'complementary-pair', angleADeg: 27, unknownSide: 'b' },
        correctValue: String(comp2),
        toleranceDeg: 0,
        hints: [
          'The right-angle marker tells us the total is 90°.',
          'Use a + 27° = 90°.',
          `90° − 27° = ${comp2}°.`,
        ],
        conceptExplanation: 'Two angles forming a right angle add to 90°.',
        workedSolution: `90° − 27° = ${comp2}°.`,
      },
      {
        id: 'missing-i-4',
        conceptId: 'angles-around-point',
        rewardConceptId: 'missing-angles',
        difficulty: 'intermediate',
        miniGameId: 'missing-angle',
        inputMode: 'numeric',
        prompt: 'Question 4: Four angles around a point measure 80°, 110°, 75°, and x. Find x.',
        diagram: { kind: 'around-point', anglesDeg: [80, 110, 75, p2], unknownIndex: 3 },
        correctValue: String(p2),
        toleranceDeg: 0,
        hints: [
          'Angles completing a full circle around one point total 360°.',
          'First sum the three known angles: 80 + 110 + 75.',
          `265° + x = 360°, so x = 360° − 265° = ${p2}°.`,
        ],
        conceptExplanation: 'Angles around a point always add up to 360°.',
        workedSolution: `360° − (80° + 110° + 75°) = ${p2}°.`,
      },
    ];
  }

  // Advanced multi-step problems
  const adv1 = computeComplement(38); // if vertically opp = 38, then complement = 52
  const adv2 = computeRemainingAroundPoint([90, 118, 42]);
  const adv3 = computeSupplement(44 + 39); // straight line with two adjacent known angles
  const adv4 = computeRemainingAroundPoint([135, 135]);
  return [
    {
      id: 'missing-a-1',
      conceptId: 'angles-around-point',
      rewardConceptId: 'missing-angles',
      difficulty: 'advanced',
      miniGameId: 'missing-angle',
      inputMode: 'numeric',
      prompt: 'Question 1 (Multi-step): Around a vertex, one corner is a 90° right angle, and two others are 118° and 42°. Find the fourth angle x.',
      diagram: { kind: 'around-point', anglesDeg: [90, 118, 42, adv2], unknownIndex: 3 },
      correctValue: String(adv2),
      toleranceDeg: 0,
      hints: [
        'Use both the right-angle fact (90°) and the full-turn around a point rule (360°).',
        'Sum all known angles: 90° + 118° + 42° = 250°.',
        `360° − 250° = ${adv2}°.`,
      ],
      conceptExplanation: 'Combining a 90° right corner with angles around a point allows finding the remaining rotation out of 360°.',
      workedSolution: `360° − (90° + 118° + 42°) = ${adv2}°.`,
    },
    {
      id: 'missing-a-2',
      conceptId: 'supplementary-angles',
      rewardConceptId: 'missing-angles',
      difficulty: 'advanced',
      miniGameId: 'missing-angle',
      inputMode: 'numeric',
      prompt: 'Question 2 (Multi-step): Three adjacent angles form a straight 180° line. The first two measure 44° and 39°. What is the third angle?',
      diagram: { kind: 'supplementary-pair', angleADeg: 83, unknownSide: 'b' },
      correctValue: String(adv3),
      toleranceDeg: 0,
      hints: [
        'First combine the two adjacent known angles on the straight line.',
        '44° + 39° = 83°, and all three angles together form a 180° straight angle.',
        `180° − 83° = ${adv3}°.`,
      ],
      conceptExplanation: 'Combining adjacent angle addition (44° + 39°) with the 180° straight-angle sum yields the remaining angle.',
      workedSolution: `180° − (44° + 39°) = 180° − 83° = ${adv3}°.`,
    },
    {
      id: 'missing-a-3',
      conceptId: 'complementary-angles',
      rewardConceptId: 'missing-angles',
      difficulty: 'advanced',
      miniGameId: 'missing-angle',
      inputMode: 'numeric',
      prompt: 'Question 3 (Multi-step): Angle A is vertically opposite to a 38° angle. What is the complement of Angle A?',
      diagram: { kind: 'complementary-pair', angleADeg: 38, unknownSide: 'b' },
      correctValue: String(adv1),
      toleranceDeg: 0,
      hints: [
        'Step 1: Find Angle A using vertically opposite angles.',
        'Angle A = 38°. Step 2: Complementary angles sum to 90°.',
        `90° − 38° = ${adv1}°.`,
      ],
      conceptExplanation: 'Vertically opposite angles keep the measure 38°, and its complement satisfies 90° − 38°.',
      workedSolution: `Angle A = 38°; complement = 90° − 38° = ${adv1}°.`,
    },
    {
      id: 'missing-a-4',
      conceptId: 'angles-around-point',
      rewardConceptId: 'missing-angles',
      difficulty: 'advanced',
      miniGameId: 'missing-angle',
      inputMode: 'numeric',
      prompt: 'Question 4: Two angles around a point each measure 135°. Find the third remaining angle.',
      diagram: { kind: 'around-point', anglesDeg: [135, 135, adv4], unknownIndex: 2 },
      correctValue: String(adv4),
      toleranceDeg: 0,
      hints: [
        'Angles meeting completely around a point total 360°.',
        '135° + 135° = 270°.',
        `360° − 270° = ${adv4}° (a right angle!).`,
      ],
      conceptExplanation: 'Two 135° angles occupy 270°, leaving 90° to complete the 360° circle.',
      workedSolution: `360° − (135° + 135°) = ${adv4}°.`,
    },
  ];
}

export function generateParallelDetectiveQuestions(difficulty: DifficultyTier): GeometryQuestion[] {
  if (difficulty === 'beginner') {
    const t1 = computeTransversalAngles(58);
    const t2 = computeTransversalAngles(72);
    const t3 = computeTransversalAngles(65);
    return [
      {
        id: 'par-b-1',
        conceptId: 'corresponding-angles',
        rewardConceptId: 'missing-angles',
        difficulty: 'beginner',
        miniGameId: 'parallel-detective',
        inputMode: 'multiple-choice',
        prompt: 'Question 1: Identify the geometric relationship between the two marked angles on these parallel lines.',
        diagram: {
          kind: 'parallel-transversal',
          transversalDeg: 58,
          focusRelation: 'corresponding',
          showSecondAngle: true,
          askForUnknown: true,
        },
        choices: [
          { value: 'corresponding', label: 'Corresponding Angles (F-pattern, equal)' },
          { value: 'alternate-interior', label: 'Alternate Interior (Z-pattern, equal)' },
          { value: 'co-interior', label: 'Co-Interior (C-pattern, sum 180°)' },
          { value: 'complementary', label: 'Complementary (sum 90°)' },
        ],
        correctValue: 'corresponding',
        hints: [
          'Check whether both angles sit in the same corner position at each intersection.',
          'Both angles are in the upper-right position above each parallel line.',
          'Matching corner positions are Corresponding Angles.',
        ],
        conceptExplanation: 'Angles in matching positions at parallel-line intersections are corresponding angles.',
        workedSolution: `Both sit upper-right along the transversal -> Corresponding Angles (${t1.corresponding}°).`,
      },
      {
        id: 'par-b-2',
        conceptId: 'corresponding-angles',
        rewardConceptId: 'missing-angles',
        difficulty: 'beginner',
        miniGameId: 'parallel-detective',
        inputMode: 'numeric',
        prompt: 'Question 2: The lines are parallel. Find the value of corresponding angle x.',
        diagram: {
          kind: 'parallel-transversal',
          transversalDeg: 72,
          focusRelation: 'corresponding',
          showSecondAngle: true,
          askForUnknown: true,
        },
        correctValue: String(t2.corresponding),
        toleranceDeg: 0,
        hints: [
          'The two marked angles sit in matching positions (corresponding angles).',
          'Corresponding angles on parallel lines are equal.',
          `Therefore x = ${t2.corresponding}°.`,
        ],
        conceptExplanation: 'Parallel lines guarantee that corresponding angles are equal in measure.',
        workedSolution: `x = ${t2.corresponding}°.`,
      },
      {
        id: 'par-b-3',
        conceptId: 'alternate-interior-angles',
        rewardConceptId: 'missing-angles',
        difficulty: 'beginner',
        miniGameId: 'parallel-detective',
        inputMode: 'numeric',
        prompt: 'Question 3: These parallel lines form a Z-pattern. Find alternate interior angle x.',
        diagram: {
          kind: 'parallel-transversal',
          transversalDeg: 65,
          focusRelation: 'alternate-interior',
          showSecondAngle: true,
          askForUnknown: true,
        },
        correctValue: String(t3.alternateInterior),
        toleranceDeg: 0,
        hints: [
          'Both angles are inside the parallel track on opposite sides of the transversal.',
          'Alternate interior angles on parallel lines are equal.',
          `Since the given interior angle is 65°, x = ${t3.alternateInterior}°.`,
        ],
        conceptExplanation: 'Alternate interior angles on parallel lines are always congruent.',
        workedSolution: `x = ${t3.alternateInterior}°.`,
      },
    ];
  }

  if (difficulty === 'intermediate') {
    const t1 = computeTransversalAngles(64);
    const t2 = computeTransversalAngles(118);
    const t3 = computeTransversalAngles(52);
    return [
      {
        id: 'par-i-1',
        conceptId: 'co-interior-angles',
        rewardConceptId: 'missing-angles',
        difficulty: 'intermediate',
        miniGameId: 'parallel-detective',
        inputMode: 'numeric',
        prompt: 'Question 1: Using co-interior (same-side interior) angles between the parallel lines, calculate x.',
        diagram: {
          kind: 'parallel-transversal',
          transversalDeg: 64,
          focusRelation: 'co-interior',
          showSecondAngle: true,
          askForUnknown: true,
        },
        correctValue: String(t1.coInterior),
        toleranceDeg: 0,
        hints: [
          'Both angles lie inside the parallel lines on the same right side.',
          'Co-interior angles on parallel lines sum to 180°.',
          `180° − 64° = ${t1.coInterior}°.`,
        ],
        conceptExplanation: 'Same-side co-interior angles are supplementary and total 180°.',
        workedSolution: `180° − 64° = ${t1.coInterior}°.`,
      },
      {
        id: 'par-i-2',
        conceptId: 'alternate-interior-angles',
        rewardConceptId: 'missing-angles',
        difficulty: 'intermediate',
        miniGameId: 'parallel-detective',
        inputMode: 'multiple-choice',
        prompt: 'Question 2: Which statement correctly describes the two interior angles shown?',
        diagram: {
          kind: 'parallel-transversal',
          transversalDeg: 118,
          focusRelation: 'alternate-interior',
          showSecondAngle: true,
          askForUnknown: true,
        },
        choices: [
          { value: 'alt-eq', label: 'Alternate interior angles: equal (118°)' },
          { value: 'co-180', label: 'Co-interior angles: supplementary (62°)' },
          { value: 'comp-90', label: 'Complementary angles: sum to 90°' },
          { value: 'reflex', label: 'Reflex angles: greater than 180°' },
        ],
        correctValue: 'alt-eq',
        hints: [
          'Trace the Z-shape between the two parallel lines.',
          'The angles sit on opposite sides of the transversal inside the parallel lines.',
          'They are alternate interior angles, so x also equals 118°.',
        ],
        conceptExplanation: 'Alternate interior angles sit on opposite sides of the transversal inside parallel lines and are equal.',
        workedSolution: `Alternate interior angles are equal -> ${t2.alternateInterior}°.`,
      },
      {
        id: 'par-i-3',
        conceptId: 'co-interior-angles',
        rewardConceptId: 'missing-angles',
        difficulty: 'intermediate',
        miniGameId: 'parallel-detective',
        inputMode: 'numeric',
        prompt: 'Question 3: One interior angle on the right of the transversal is 52°. Find its co-interior partner x.',
        diagram: {
          kind: 'parallel-transversal',
          transversalDeg: 52,
          focusRelation: 'co-interior',
          showSecondAngle: true,
          askForUnknown: true,
        },
        correctValue: String(t3.coInterior),
        toleranceDeg: 0,
        hints: [
          'Co-interior angles lie between the parallel lines on the same side of the transversal.',
          'They add up to 180°.',
          `180° − 52° = ${t3.coInterior}°.`,
        ],
        conceptExplanation: 'Co-interior angles on parallel lines sum to 180°.',
        workedSolution: `180° − 52° = ${t3.coInterior}°.`,
      },
    ];
  }

  // Advanced multi-step parallel line reasoning
  const t1 = computeTransversalAngles(74); // upper-right = 74, co-interior obtuse = 106
  const t2 = computeTransversalAngles(55); // if given acute = 55, supplementary to its co-interior is 125
  const t3 = computeTransversalAngles(82);
  return [
    {
      id: 'par-a-1',
      conceptId: 'co-interior-angles',
      rewardConceptId: 'missing-angles',
      difficulty: 'advanced',
      miniGameId: 'parallel-detective',
      inputMode: 'numeric',
      prompt: 'Question 1 (Multi-step): An interior angle on the parallel track measures 74°. Find the obtuse co-interior angle x, then verify it is supplementary to 74°.',
      diagram: {
        kind: 'parallel-transversal',
        transversalDeg: 74,
        focusRelation: 'co-interior',
        showSecondAngle: true,
        askForUnknown: true,
      },
      correctValue: String(t1.coInterior),
      toleranceDeg: 0,
      hints: [
        'Use the C-pattern (co-interior) rule on parallel lines.',
        'Co-interior angles add up to 180°.',
        `180° − 74° = ${t1.coInterior}°. Check: 74° + 106° = 180°.`,
      ],
      conceptExplanation: 'Co-interior angles between parallel lines are always supplementary (sum to 180°).',
      workedSolution: `x = 180° − 74° = ${t1.coInterior}°.`,
    },
    {
      id: 'par-a-2',
      conceptId: 'corresponding-angles',
      rewardConceptId: 'missing-angles',
      difficulty: 'advanced',
      miniGameId: 'parallel-detective',
      inputMode: 'numeric',
      prompt: 'Question 2 (Multi-step): On parallel lines, a corresponding angle pair both measure 55°. What is the supplementary obtuse angle sitting next to x on the lower parallel line?',
      diagram: {
        kind: 'parallel-transversal',
        transversalDeg: 55,
        focusRelation: 'corresponding',
        showSecondAngle: true,
        askForUnknown: true,
      },
      correctValue: String(t2.supplementary),
      toleranceDeg: 0,
      hints: [
        'Step 1: Corresponding angle x equals 55°.',
        'Step 2: An adjacent angle sitting next to x along the lower horizontal line sums with x to 180°.',
        `180° − 55° = ${t2.supplementary}°.`,
      ],
      conceptExplanation: 'Transferring 55° via corresponding angles lets you find its adjacent linear-pair supplement on the lower line.',
      workedSolution: `Corresponding x = 55°; linear supplement = 180° − 55° = ${t2.supplementary}°.`,
    },
    {
      id: 'par-a-3',
      conceptId: 'alternate-interior-angles',
      rewardConceptId: 'missing-angles',
      difficulty: 'advanced',
      miniGameId: 'parallel-detective',
      inputMode: 'numeric',
      prompt: 'Question 3 (Multi-step): Two parallel lines have an alternate interior angle pair where the first angle is 82°. What is the complement of angle x?',
      diagram: {
        kind: 'parallel-transversal',
        transversalDeg: 82,
        focusRelation: 'alternate-interior',
        showSecondAngle: true,
        askForUnknown: true,
      },
      correctValue: String(computeComplement(t3.alternateInterior)),
      toleranceDeg: 0,
      hints: [
        'Step 1: Find x using alternate interior angles (equal to 82°).',
        'Step 2: The complement of x satisfies 90° − x.',
        `90° − 82° = ${computeComplement(82)}°.`,
      ],
      conceptExplanation: 'First apply alternate interior equality (x = 82°), then subtract from 90° to find its complement.',
      workedSolution: `x = 82°; complement = 90° − 82° = ${computeComplement(82)}°.`,
    },
  ];
}

/**
 * Generates the comprehensive Stage 1 Challenge assessment (8 deterministic multi-concept questions)
 * spanning terminology, angle classification, missing angles, angle relationships, parallel lines,
 * and multi-step Grade 8 geometry problems.
 */
export function generateFoundationsChallengeQuestions(): GeometryQuestion[] {
  return [
    {
      id: 'chal-mm01-1',
      conceptId: 'points-lines-rays',
      rewardConceptId: 'geometry-foundations-challenge',
      difficulty: 'beginner',
      miniGameId: 'challenge',
      inputMode: 'multiple-choice',
      prompt: '1. Which geometric term describes the straight path between two fixed endpoints A and B?',
      diagram: { kind: 'basic-element', element: 'segment', labels: ['A', 'B'] },
      choices: [
        { value: 'line', label: 'Line' },
        { value: 'ray', label: 'Ray' },
        { value: 'segment', label: 'Line Segment' },
        { value: 'vertex', label: 'Vertex' },
      ],
      correctValue: 'segment',
      hints: [
        'Notice that both ends stop at solid dots with no arrows.',
        'A finite piece of a line bounded by two endpoints has a specific name.',
        'A path connecting two endpoints is a line segment.',
      ],
      conceptExplanation: 'A line segment has a definite length bounded by two endpoints.',
      workedSolution: 'Two endpoints A and B define Line Segment AB.',
    },
    {
      id: 'chal-mm01-2',
      conceptId: 'angle-types',
      rewardConceptId: 'geometry-foundations-challenge',
      difficulty: 'beginner',
      miniGameId: 'challenge',
      inputMode: 'multiple-choice',
      prompt: '2. Classify an angle measuring 142°.',
      diagram: { kind: 'single-angle', angleDeg: 142, baseRotationDeg: 20, showMeasurement: true },
      choices: ANGLE_CLASS_CHOICES,
      correctValue: 'obtuse',
      hints: [
        'Compare 142° to 90° and 180°.',
        'Angles strictly between 90° and 180° are wider than a square corner but less than a straight line.',
        '142° is an obtuse angle.',
      ],
      conceptExplanation: 'Any angle greater than 90° and less than 180° is obtuse.',
      workedSolution: '90° < 142° < 180° -> Obtuse.',
    },
    {
      id: 'chal-mm01-3',
      conceptId: 'complementary-angles',
      rewardConceptId: 'geometry-foundations-challenge',
      difficulty: 'beginner',
      miniGameId: 'challenge',
      inputMode: 'numeric',
      prompt: '3. Angle a and 29° are complementary. Calculate angle a in degrees.',
      diagram: { kind: 'complementary-pair', angleADeg: 29, unknownSide: 'b' },
      correctValue: '61',
      toleranceDeg: 0,
      hints: [
        'Complementary angles form a 90° right corner.',
        'Use a + 29° = 90°.',
        '90° − 29° = 61°.',
      ],
      conceptExplanation: 'Complementary angles always add to 90°.',
      workedSolution: '90° − 29° = 61°.',
    },
    {
      id: 'chal-mm01-4',
      conceptId: 'supplementary-angles',
      rewardConceptId: 'geometry-foundations-challenge',
      difficulty: 'intermediate',
      miniGameId: 'challenge',
      inputMode: 'numeric',
      prompt: '4. Two angles lie on a straight 180° line. If one angle is 134°, find the unknown angle b.',
      diagram: { kind: 'supplementary-pair', angleADeg: 134, unknownSide: 'b' },
      correctValue: '46',
      toleranceDeg: 0,
      hints: [
        'A straight line equals 180°.',
        'Supplementary angles satisfy a + b = 180°.',
        '180° − 134° = 46°.',
      ],
      conceptExplanation: 'Adjacent angles on a straight line are supplementary and add up to 180°.',
      workedSolution: '180° − 134° = 46°.',
    },
    {
      id: 'chal-mm01-5',
      conceptId: 'vertically-opposite-angles',
      rewardConceptId: 'geometry-foundations-challenge',
      difficulty: 'intermediate',
      miniGameId: 'challenge',
      inputMode: 'numeric',
      prompt: '5. Two straight lines cross as shown, creating a 53° angle. Find vertically opposite angle x.',
      diagram: { kind: 'vertically-opposite', angleADeg: 53, highlightPair: 'opposite', askFor: 'opposite' },
      correctValue: '53',
      toleranceDeg: 0,
      hints: [
        'Examine the angles directly opposite across the crossing vertex.',
        'Vertically opposite angles are equal.',
        'Therefore x = 53°.',
      ],
      conceptExplanation: 'Vertically opposite angles formed by intersecting lines are always equal.',
      workedSolution: 'x = 53°.',
    },
    {
      id: 'chal-mm01-6',
      conceptId: 'angles-around-point',
      rewardConceptId: 'geometry-foundations-challenge',
      difficulty: 'intermediate',
      miniGameId: 'challenge',
      inputMode: 'numeric',
      prompt: '6. Three angles meet completely around one point: 105°, 125°, and x. Find x.',
      diagram: { kind: 'around-point', anglesDeg: [105, 125, 130], unknownIndex: 2 },
      correctValue: '130',
      toleranceDeg: 0,
      hints: [
        'Angles completing a circle around a point total 360°.',
        'Add 105° + 125° = 230°.',
        '360° − 230° = 130°.',
      ],
      conceptExplanation: 'A full rotation around a single point equals 360°.',
      workedSolution: '360° − (105° + 125°) = 130°.',
    },
    {
      id: 'chal-mm01-7',
      conceptId: 'co-interior-angles',
      rewardConceptId: 'geometry-foundations-challenge',
      difficulty: 'advanced',
      miniGameId: 'challenge',
      inputMode: 'numeric',
      prompt: '7. Two parallel lines are cut by a transversal. Find co-interior angle x when its same-side interior partner is 76°.',
      diagram: {
        kind: 'parallel-transversal',
        transversalDeg: 76,
        focusRelation: 'co-interior',
        showSecondAngle: true,
        askForUnknown: true,
      },
      correctValue: '104',
      toleranceDeg: 0,
      hints: [
        'Look at the two interior angles on the right side of the transversal.',
        'Co-interior (same-side interior) angles on parallel lines sum to 180°.',
        '180° − 76° = 104°.',
      ],
      conceptExplanation: 'Co-interior angles between parallel lines are supplementary and add up to 180°.',
      workedSolution: '180° − 76° = 104°.',
    },
    {
      id: 'chal-mm01-8',
      conceptId: 'alternate-interior-angles',
      rewardConceptId: 'geometry-foundations-challenge',
      difficulty: 'advanced',
      miniGameId: 'challenge',
      inputMode: 'numeric',
      prompt: '8. (Multi-step): On parallel lines, an interior angle is 63°. Angle x is its alternate interior partner. What is the supplement of angle x?',
      diagram: {
        kind: 'parallel-transversal',
        transversalDeg: 63,
        focusRelation: 'alternate-interior',
        showSecondAngle: true,
        askForUnknown: true,
      },
      correctValue: '117',
      toleranceDeg: 0,
      hints: [
        'Step 1: Find x using alternate interior equality on parallel lines.',
        'x = 63°. Step 2: Supplementary angles add up to 180°.',
        '180° − 63° = 117°.',
      ],
      conceptExplanation: 'Alternate interior angles preserve 63°, and its supplement is 180° − 63° = 117°.',
      workedSolution: 'x = 63°; supplement = 180° − 63° = 117°.',
    },
  ];
}
