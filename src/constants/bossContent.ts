import { validateCongruenceQuestionAnswer } from '../algorithms/congruenceMath';
import { generateStage7ChallengeQuestions } from '../algorithms/congruenceQuestionGenerator';
import { validateGeometryQuestionAnswer } from '../algorithms/geometryMath';
import { generateFoundationsChallengeQuestions } from '../algorithms/geometryQuestionGenerator';
import { validateProofQuestionAnswer } from '../algorithms/proofEngine';
import {
  generateCongruenceProofBuilderQuestions,
  generateIndependentProofQuestions,
  generateStage11ChallengeQuestions,
} from '../algorithms/proofQuestionGenerator';
import { validatePythagoreanQuestionAnswer } from '../algorithms/pythagoreanMath';
import { generateStage9ChallengeQuestions } from '../algorithms/pythagoreanQuestionGenerator';
import { validateQuadrilateralQuestionAnswer } from '../algorithms/quadrilateralMath';
import { generateStage10ChallengeQuestions } from '../algorithms/quadrilateralQuestionGenerator';
import { validateSimilarityQuestionAnswer } from '../algorithms/similarityMath';
import { generateStage8ChallengeQuestions } from '../algorithms/similarityQuestionGenerator';
import { validateSpecialLineQuestionAnswer } from '../algorithms/specialLinesMath';
import {
  generateAltitudeArchitectQuestions,
  generateAngleSplitterQuestions,
  generatePropertyDetectiveStage4Questions,
  generatePropertyDetectiveStage5Questions,
  generateStage4ChallengeQuestions,
  generateStage5ChallengeQuestions,
} from '../algorithms/specialLinesQuestionGenerator';
import { validateCenterQuestionAnswer } from '../algorithms/triangleCentersMath';
import { generateStage6ChallengeQuestions } from '../algorithms/triangleCentersQuestionGenerator';
import { validateTriangleQuestionAnswer } from '../algorithms/triangleMath';
import { generateTriangleChallengeQuestions } from '../algorithms/triangleQuestionGenerator';
import { validateTrianglePropertyAnswer } from '../algorithms/trianglePropertiesMath';
import { generateTrianglePropertiesChallengeQuestions } from '../algorithms/trianglePropertiesQuestionGenerator';
import {
  BossEncounterMeta,
  CongruenceQuestion,
  GeometryConceptId,
  GeometryQuestion,
  ProofQuestion,
  PythagoreanQuestion,
  QuadrilateralQuestion,
  SimilarityQuestion,
  SpecialLineQuestion,
  SummitChapterDefinition,
  TriangleCenterQuestion,
  TrianglePropertyQuestion,
  TriangleQuestion,
} from '../types';

export const STAGE_BOSS_ENCOUNTERS: Record<string, BossEncounterMeta> = {
  'mm-01-angles': {
    levelId: 'mm-01-angles',
    stageNumber: 1,
    bossName: 'Angle Guardian',
    guardianTitle: 'Warden of Basecamp Rays & Parallel Lines',
    subtitle: 'Synthesize angle pairs, vertical angles, and parallel transversals.',
    introNarrative:
      'Step up calmly, explorer! Show the Angle Guardian how complementary, supplementary, and parallel-line angle facts fit together.',
    victoryMessage: 'Angle Guardian Defeated! You mastered Grade 8 Angle Foundations.',
    crestKind: 'angles',
    roundCount: 4,
  },
  'mm-02-triangle-classification': {
    levelId: 'mm-02-triangle-classification',
    stageNumber: 2,
    bossName: 'Triangle Guardian',
    guardianTitle: 'Keeper of Rotated & Scaled Triangles',
    subtitle: 'Classify tilted triangles accurately by both sides and angles.',
    introNarrative:
      'Tilted or flipped triangles cannot trick a trained geometer. Read the side ticks and angle markers carefully!',
    victoryMessage: 'Triangle Guardian Defeated! Rotation and scaling no longer fool your eye.',
    crestKind: 'triangle',
    roundCount: 4,
  },
  'mm-03-triangle-properties': {
    levelId: 'mm-03-triangle-properties',
    stageNumber: 3,
    bossName: 'Property Guardian',
    guardianTitle: 'Archivist of Sums, Exterior Angles & Bounds',
    subtitle: 'Combine 180° interior sums, exterior angles, and the triangle inequality.',
    introNarrative:
      'Test your command of interior sums, exterior sums, isosceles symmetry, and impossible side lengths!',
    victoryMessage: 'Property Guardian Defeated! Every triangle law is under your command.',
    crestKind: 'triangle',
    roundCount: 4,
  },
  'mm-04-altitudes-medians': {
    levelId: 'mm-04-altitudes-medians',
    stageNumber: 4,
    bossName: 'Altitude & Median Guardian',
    guardianTitle: 'Surveyor of Heights and Midpoints',
    subtitle: 'Distinguish perpendicular heights from midpoint-splitting medians.',
    introNarrative:
      'Even when an obtuse altitude drops outside a triangle, a median stays safely inside. Show you know why!',
    victoryMessage: 'Altitude & Median Guardian Defeated! Heights and midpoints mastered.',
    crestKind: 'compass',
    roundCount: 4,
  },
  'mm-05-bisectors': {
    levelId: 'mm-05-bisectors',
    stageNumber: 5,
    bossName: 'Bisector Guardian',
    guardianTitle: 'Sentinel of Equidistance & Equal Halves',
    subtitle: 'Apply angle bisectors, perpendicular bisectors, and equidistance theorems.',
    introNarrative:
      'Every point on a perpendicular bisector is equidistant from the endpoints. Use that invariance to pass!',
    victoryMessage: 'Bisector Guardian Defeated! Bisector symmetry unlocked.',
    crestKind: 'compass',
    roundCount: 4,
  },
  'mm-06-triangle-centers': {
    levelId: 'mm-06-triangle-centers',
    stageNumber: 6,
    bossName: 'Centers Guardian',
    guardianTitle: 'Navigator of Concurrency & the Euler Line',
    subtitle: 'Synthesize centroid 2:1 ratios, orthocenters, circumcircles, and incircles.',
    introNarrative:
      'Four distinct concurrencies govern every triangle. Identify each center and its exact position!',
    victoryMessage: 'Centers Guardian Defeated! Triangle Concurrency & Centers Mastered.',
    crestKind: 'prism',
    roundCount: 4,
  },
  'mm-07-congruence': {
    levelId: 'mm-07-congruence',
    stageNumber: 7,
    bossName: 'Congruence Guardian',
    guardianTitle: 'Mirror Master of Rigid Transformations & CPCTC',
    subtitle: 'Prove congruence with SSS, SAS, ASA, AAS, RHS while rejecting SSA & AAA.',
    introNarrative:
      'Align corresponding vertices with precision and filter out insufficient SSA or AAA evidence!',
    victoryMessage: 'Congruence Guardian Defeated! Rigid symmetry & CPCTC mastered.',
    crestKind: 'prism',
    roundCount: 4,
  },
  'mm-08-similarity': {
    levelId: 'mm-08-similarity',
    stageNumber: 8,
    bossName: 'Similarity Guardian',
    guardianTitle: 'Cartographer of Scale Factors & k² Area',
    subtitle: 'Solve proportions, parallel-cut triangles, indirect heights, and area scaling.',
    introNarrative:
      'Remember: side lengths scale by k while areas scale by k². Solve every proportional challenge calmly!',
    victoryMessage: 'Similarity Guardian Defeated! Scale factors & proportions mastered.',
    crestKind: 'scale',
    roundCount: 4,
  },
  'mm-09-pythagorean': {
    levelId: 'mm-09-pythagorean',
    stageNumber: 9,
    bossName: 'Pythagorean Guardian',
    guardianTitle: 'Keeper of the Right-Angle Spire',
    subtitle: 'Solve hypotenuse, leg, converse, coordinate distance, and radical problems.',
    introNarrative:
      'Verify the right angle and locate the hypotenuse opposite 90° before computing a² + b² = c²!',
    victoryMessage: 'Pythagorean Guardian Defeated! Right-triangle mastery achieved.',
    crestKind: 'pythagoras',
    roundCount: 4,
  },
  'mm-10-quadrilaterals': {
    levelId: 'mm-10-quadrilaterals',
    stageNumber: 10,
    bossName: 'Quadrilateral Guardian',
    guardianTitle: 'Warden of the Inclusive Hierarchy Terrace',
    subtitle: 'Synthesize family inclusions, diagonals, angles, and polygon areas.',
    introNarrative:
      'Apply the inclusive hierarchy cleanly: every square is a rectangle, rhombus, parallelogram, and trapezoid!',
    victoryMessage: 'Quadrilateral Guardian Defeated! Polygon taxonomy and area mastered.',
    crestKind: 'quad',
    roundCount: 4,
  },
  'mm-11-proofs': {
    levelId: 'mm-11-proofs',
    stageNumber: 11,
    bossName: 'Logic Guardian',
    guardianTitle: 'Magister of the Hall of Mathematical Proofs',
    subtitle: 'Construct a deductive two-column proof and spot subtle reasoning flaws.',
    introNarrative:
      'No guesswork allowed inside the Hall of Proofs—assemble valid deductive steps from Givens to Conclusion!',
    victoryMessage: 'Logic Guardian Defeated! Formal Deductive Proof Mastered.',
    crestKind: 'proof',
    roundCount: 4,
  },
  'mm-12-summit-boss': {
    levelId: 'mm-12-summit-boss',
    stageNumber: 12,
    bossName: 'Summit Warden',
    guardianTitle: 'Grand Guardian of Math Mountain',
    subtitle: '6-Chapter Cumulative Grade 8 Geometry & Mathematical Proof Capstone.',
    introNarrative:
      'Welcome to the Summit! Progress calmly through all 6 chapters synthesizing every Grade 8 geometry domain—pause and save whenever you need.',
    victoryMessage: 'Math Mountain Summit Conquered! Grade 8 Geometry Mastery Complete.',
    crestKind: 'summit',
    roundCount: 12,
  },
};

export const SUMMIT_CHAPTERS: SummitChapterDefinition[] = [
  {
    id: 'summit-ch-1',
    chapterNumber: 1,
    title: 'Chapter 1: Foundations & Angle Theorems',
    subtitle: 'Stage 01 Synthesis',
    coveredStageIds: ['mm-01-angles'],
    conceptIds: ['supplementary-angles', 'vertically-opposite-angles', 'alternate-interior-angles'],
    description: 'Supplementary pairs, vertical angles, and parallel-line transversal deductions.',
  },
  {
    id: 'summit-ch-2',
    chapterNumber: 2,
    title: 'Chapter 2: Triangle Classification & Properties',
    subtitle: 'Stages 02–03 Synthesis',
    coveredStageIds: ['mm-02-triangle-classification', 'mm-03-triangle-properties'],
    conceptIds: ['triangle-double-classification', 'interior-angle-sum', 'exterior-angle-theorem', 'triangle-inequality'],
    description: 'Double classification, interior/exterior angle sums, and triangle inequality bounds.',
  },
  {
    id: 'summit-ch-3',
    chapterNumber: 3,
    title: 'Chapter 3: Special Lines & Triangle Centers',
    subtitle: 'Stages 04–06 Synthesis',
    coveredStageIds: ['mm-04-altitudes-medians', 'mm-05-bisectors', 'mm-06-triangle-centers'],
    conceptIds: ['altitudes', 'medians', 'perpendicular-bisectors', 'centroid', 'circumcenter', 'incenter'],
    description: 'Altitudes, medians, perpendicular bisectors, 2:1 centroid ratios, and concurrency points.',
  },
  {
    id: 'summit-ch-4',
    chapterNumber: 4,
    title: 'Chapter 4: Congruence & Similarity',
    subtitle: 'Stages 07–08 Synthesis',
    coveredStageIds: ['mm-07-congruence', 'mm-08-similarity'],
    conceptIds: ['congruence-sas', 'insufficient-congruence', 'aa-similarity', 'area-scaling'],
    description: 'SSS/SAS/ASA/AAS/RHS vs. SSA/AAA traps, AA similarity proportions, and k² area scaling.',
  },
  {
    id: 'summit-ch-5',
    chapterNumber: 5,
    title: 'Chapter 5: Pythagorean Theorem & Quadrilaterals',
    subtitle: 'Stages 09–10 Synthesis',
    coveredStageIds: ['mm-09-pythagorean', 'mm-10-quadrilaterals'],
    conceptIds: ['pythagorean-theorem', 'pythagorean-converse', 'quadrilateral-hierarchy', 'quadrilateral-area-perimeter'],
    description: 'Right-triangle solving, Pythagorean converse, inclusive quad hierarchy, and polygon area.',
  },
  {
    id: 'summit-ch-6',
    chapterNumber: 6,
    title: 'Chapter 6: Mathematical Proofs & Deduction',
    subtitle: 'Stage 11 Capstone Synthesis',
    coveredStageIds: ['mm-11-proofs'],
    conceptIds: ['proof-structure', 'congruence-proofs', 'angle-theorem-proofs', 'quadrilateral-proofs'],
    description: 'Flaw detection and full live Two-Column Proof construction with validated steps.',
  },
];

export type UnifiedBossRound =
  | { id: string; chapterId?: string; conceptId: GeometryConceptId; kind: 'stage-01'; question: GeometryQuestion }
  | { id: string; chapterId?: string; conceptId: GeometryConceptId; kind: 'stage-02'; question: TriangleQuestion }
  | { id: string; chapterId?: string; conceptId: GeometryConceptId; kind: 'stage-03'; question: TrianglePropertyQuestion }
  | { id: string; chapterId?: string; conceptId: GeometryConceptId; kind: 'stage-04-05'; question: SpecialLineQuestion }
  | { id: string; chapterId?: string; conceptId: GeometryConceptId; kind: 'stage-06'; question: TriangleCenterQuestion }
  | { id: string; chapterId?: string; conceptId: GeometryConceptId; kind: 'stage-07'; question: CongruenceQuestion }
  | { id: string; chapterId?: string; conceptId: GeometryConceptId; kind: 'stage-08'; question: SimilarityQuestion }
  | { id: string; chapterId?: string; conceptId: GeometryConceptId; kind: 'stage-09'; question: PythagoreanQuestion }
  | { id: string; chapterId?: string; conceptId: GeometryConceptId; kind: 'stage-10'; question: QuadrilateralQuestion }
  | { id: string; chapterId?: string; conceptId: GeometryConceptId; kind: 'stage-11'; question: ProofQuestion };

function pickNonCanvas<T extends { inputMode: string }>(items: T[], count: number): T[] {
  const nonCanvas = items.filter(
    (q) => q.inputMode === 'multiple-choice' || q.inputMode === 'numeric'
  );
  return nonCanvas.slice(0, count);
}

export function getBossRoundsForStage(levelId: string): UnifiedBossRound[] {
  switch (levelId) {
    case 'mm-01-angles': {
      const qs = pickNonCanvas(generateFoundationsChallengeQuestions().slice().reverse(), 4);
      return qs.map((q, idx) => ({
        id: `boss-s1-${idx + 1}`,
        conceptId: q.conceptId,
        kind: 'stage-01',
        question: { ...q, id: `boss-s1-${idx + 1}-${q.id}` },
      }));
    }
    case 'mm-02-triangle-classification': {
      const qs = pickNonCanvas(generateTriangleChallengeQuestions().slice().reverse(), 4);
      return qs.map((q, idx) => ({
        id: `boss-s2-${idx + 1}`,
        conceptId: q.conceptId,
        kind: 'stage-02',
        question: { ...q, id: `boss-s2-${idx + 1}-${q.id}` },
      }));
    }
    case 'mm-03-triangle-properties': {
      const qs = pickNonCanvas(generateTrianglePropertiesChallengeQuestions('advanced'), 4);
      return qs.map((q, idx) => ({
        id: `boss-s3-${idx + 1}`,
        conceptId: q.conceptId,
        kind: 'stage-03',
        question: { ...q, id: `boss-s3-${idx + 1}-${q.id}` },
      }));
    }
    case 'mm-04-altitudes-medians': {
      const pool = [
        ...generateStage4ChallengeQuestions('advanced'),
        ...generatePropertyDetectiveStage4Questions('advanced'),
        ...generateAltitudeArchitectQuestions('intermediate'),
      ];
      const unique = pool.filter(
        (item, idx, arr) => arr.findIndex((other) => other.prompt === item.prompt) === idx
      );
      const qs = pickNonCanvas(unique, 4);
      return qs.map((q, idx) => ({
        id: `boss-s4-${idx + 1}`,
        conceptId: q.conceptId,
        kind: 'stage-04-05',
        question: { ...q, id: `boss-s4-${idx + 1}-${q.id}` },
      }));
    }
    case 'mm-05-bisectors': {
      const pool = [
        ...generateStage5ChallengeQuestions('advanced'),
        ...generatePropertyDetectiveStage5Questions('advanced'),
        ...generateAngleSplitterQuestions('intermediate'),
      ];
      const unique = pool.filter(
        (item, idx, arr) => arr.findIndex((other) => other.prompt === item.prompt) === idx
      );
      const qs = pickNonCanvas(unique, 4);
      return qs.map((q, idx) => ({
        id: `boss-s5-${idx + 1}`,
        conceptId: q.conceptId,
        kind: 'stage-04-05',
        question: { ...q, id: `boss-s5-${idx + 1}-${q.id}` },
      }));
    }
    case 'mm-06-triangle-centers': {
      const qs = pickNonCanvas(generateStage6ChallengeQuestions('advanced'), 4);
      return qs.map((q, idx) => ({
        id: `boss-s6-${idx + 1}`,
        conceptId: q.conceptId,
        kind: 'stage-06',
        question: { ...q, id: `boss-s6-${idx + 1}-${q.id}` },
      }));
    }
    case 'mm-07-congruence': {
      const qs = generateStage7ChallengeQuestions('intermediate').slice(0, 4);
      return qs.map((q, idx) => ({
        id: `boss-s7-${idx + 1}`,
        conceptId: q.conceptId,
        kind: 'stage-07',
        question: { ...q, id: `boss-s7-${idx + 1}-${q.id}` },
      }));
    }
    case 'mm-08-similarity': {
      const qs = generateStage8ChallengeQuestions('intermediate').slice(0, 4);
      return qs.map((q, idx) => ({
        id: `boss-s8-${idx + 1}`,
        conceptId: q.conceptId,
        kind: 'stage-08',
        question: { ...q, id: `boss-s8-${idx + 1}-${q.id}` },
      }));
    }
    case 'mm-09-pythagorean': {
      const qs = generateStage9ChallengeQuestions('intermediate').slice(0, 4);
      return qs.map((q, idx) => ({
        id: `boss-s9-${idx + 1}`,
        conceptId: q.conceptId,
        kind: 'stage-09',
        question: { ...q, id: `boss-s9-${idx + 1}-${q.id}` },
      }));
    }
    case 'mm-10-quadrilaterals': {
      const qs = generateStage10ChallengeQuestions('intermediate').slice(0, 4);
      return qs.map((q, idx) => ({
        id: `boss-s10-${idx + 1}`,
        conceptId: q.conceptId,
        kind: 'stage-10',
        question: { ...q, id: `boss-s10-${idx + 1}-${q.id}` },
      }));
    }
    case 'mm-11-proofs': {
      const ch = generateStage11ChallengeQuestions('intermediate');
      const selected = [ch[0], ch[2], ch[3], ch[5]];
      return selected.map((q, idx) => ({
        id: `boss-s11-${idx + 1}`,
        conceptId: q.conceptId,
        kind: 'stage-11',
        question: { ...q, id: `boss-s11-${idx + 1}-${q.id}` },
      }));
    }
    default:
      return getSummitChapterRounds();
  }
}

/**
 * Generates the 6-Chapter Cumulative Grade 8 Geometry & Proof Summit Assessment (12 questions, 2 per chapter).
 */
export function getSummitChapterRounds(): UnifiedBossRound[] {
  const s1 = pickNonCanvas(generateFoundationsChallengeQuestions().slice().reverse(), 2);
  const s2 = pickNonCanvas(generateTriangleChallengeQuestions().slice().reverse(), 1);
  const s3 = pickNonCanvas(generateStage3PropPair(), 1);
  const s4 = pickNonCanvas(generateStage4ChallengeQuestions('intermediate'), 1);
  const s6 = pickNonCanvas(generateStage6ChallengeQuestions('intermediate'), 1);
  const s7 = generateStage7ChallengeQuestions('intermediate').filter((q) => q.inputMode !== 'triangle-replica').slice(0, 1);
  const s8 = generateStage8ChallengeQuestions('intermediate').filter((q) => q.inputMode !== 'scale-construct').slice(0, 1);
  const s9 = generateStage9ChallengeQuestions('intermediate').slice(0, 1);
  const s10 = generateStage10ChallengeQuestions('intermediate').filter((q) => q.inputMode !== 'quad-construct').slice(0, 1);
  const s11Det = generateStage11ChallengeQuestions('intermediate')[3];
  const s11CongProof = generateCongruenceProofBuilderQuestions('beginner')[0];
  const s11ParProof = generateIndependentProofQuestions('beginner')[0];

  const ch6Proof1 = s11CongProof ?? s11Det;
  const ch6Proof2 = s11ParProof ?? s11Det;

  return [
    // Chapter 1: Foundations & Angle Theorems
    { id: 'sum-c1-1', chapterId: 'summit-ch-1', conceptId: s1[0].conceptId, kind: 'stage-01', question: { ...s1[0], id: 'sum-c1-q1' } },
    { id: 'sum-c1-2', chapterId: 'summit-ch-1', conceptId: s1[1].conceptId, kind: 'stage-01', question: { ...s1[1], id: 'sum-c1-q2' } },
    // Chapter 2: Triangle Classification & Properties
    { id: 'sum-c2-1', chapterId: 'summit-ch-2', conceptId: s2[0].conceptId, kind: 'stage-02', question: { ...s2[0], id: 'sum-c2-q1' } },
    { id: 'sum-c2-2', chapterId: 'summit-ch-2', conceptId: s3[0].conceptId, kind: 'stage-03', question: { ...s3[0], id: 'sum-c2-q2' } },
    // Chapter 3: Special Lines & Triangle Centers
    { id: 'sum-c3-1', chapterId: 'summit-ch-3', conceptId: s4[0].conceptId, kind: 'stage-04-05', question: { ...s4[0], id: 'sum-c3-q1' } },
    { id: 'sum-c3-2', chapterId: 'summit-ch-3', conceptId: s6[0].conceptId, kind: 'stage-06', question: { ...s6[0], id: 'sum-c3-q2' } },
    // Chapter 4: Congruence & Similarity
    { id: 'sum-c4-1', chapterId: 'summit-ch-4', conceptId: s7[0].conceptId, kind: 'stage-07', question: { ...s7[0], id: 'sum-c4-q1' } },
    { id: 'sum-c4-2', chapterId: 'summit-ch-4', conceptId: s8[0].conceptId, kind: 'stage-08', question: { ...s8[0], id: 'sum-c4-q2' } },
    // Chapter 5: Pythagorean & Quadrilaterals
    { id: 'sum-c5-1', chapterId: 'summit-ch-5', conceptId: s9[0].conceptId, kind: 'stage-09', question: { ...s9[0], id: 'sum-c5-q1' } },
    { id: 'sum-c5-2', chapterId: 'summit-ch-5', conceptId: s10[0].conceptId, kind: 'stage-10', question: { ...s10[0], id: 'sum-c5-q2' } },
    // Chapter 6: Mathematical Proofs & Deduction
    {
      id: 'sum-c6-1',
      chapterId: 'summit-ch-6',
      conceptId: s11Det.conceptId,
      kind: 'stage-11',
      question: { ...s11Det, id: 'sum-c6-q1', stageLevelId: 'mm-12-summit-boss' },
    },
    {
      id: 'sum-c6-2',
      chapterId: 'summit-ch-6',
      conceptId: ch6Proof1.conceptId,
      kind: 'stage-11',
      question: {
        ...(ch6Proof1 ?? ch6Proof2),
        id: 'sum-c6-q2',
        stageLevelId: 'mm-12-summit-boss',
      },
    },
  ];
}

function generateStage3PropPair(): TrianglePropertyQuestion[] {
  return generateTrianglePropertiesChallengeQuestions('intermediate');
}

export function validateUnifiedBossRound(
  round: UnifiedBossRound,
  submittedAnswer: string
): {
  isCorrect: boolean;
  feedbackTitle: string;
  feedbackBody: string;
  workedSolution: string;
} {
  switch (round.kind) {
    case 'stage-01':
      return validateGeometryQuestionAnswer(round.question, submittedAnswer);
    case 'stage-02':
      return validateTriangleQuestionAnswer(round.question, submittedAnswer);
    case 'stage-03':
      return validateTrianglePropertyAnswer(round.question, submittedAnswer);
    case 'stage-04-05':
      return validateSpecialLineQuestionAnswer(round.question, submittedAnswer);
    case 'stage-06':
      return validateCenterQuestionAnswer(round.question, submittedAnswer);
    case 'stage-07':
      return validateCongruenceQuestionAnswer(round.question, submittedAnswer);
    case 'stage-08':
      return validateSimilarityQuestionAnswer(round.question, submittedAnswer);
    case 'stage-09': {
      const res = validatePythagoreanQuestionAnswer(round.question, submittedAnswer);
      return {
        isCorrect: res.correct,
        feedbackTitle: res.feedbackTitle,
        feedbackBody: res.feedbackBody,
        workedSolution: round.question.workedSolution,
      };
    }
    case 'stage-10': {
      const res = validateQuadrilateralQuestionAnswer(round.question, submittedAnswer);
      return {
        isCorrect: res.correct,
        feedbackTitle: res.feedbackTitle,
        feedbackBody: res.feedbackBody,
        workedSolution: round.question.workedSolution,
      };
    }
    case 'stage-11': {
      const res = validateProofQuestionAnswer(round.question, submittedAnswer);
      return { ...res, workedSolution: round.question.workedSolution };
    }
  }
}
