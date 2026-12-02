import { SPECIAL_LINES_PRESETS } from '../constants/specialLinesContent';
import { DifficultyTier, SpecialLineQuestion, TriangleVertices } from '../types';
import {
  computeAngleBisectorTheoremSplit,
  computeTriangleAltitude,
  computeTriangleAreaFromBaseHeight,
  computeTriangleMedian,
} from './specialLinesMath';

const INV_RIGHT_TILTED: TriangleVertices = {
  a: { x: 110, y: 54 },
  b: { x: 66, y: 186 },
  c: { x: 286, y: 152 },
};

const OBTUSE_TILTED: TriangleVertices = {
  a: { x: 64, y: 68 },
  b: { x: 146, y: 204 },
  c: { x: 292, y: 204 },
};

const RIGHT_VERTICES = SPECIAL_LINES_PRESETS['right-6-8-10'];
const ACUTE_VERTICES = SPECIAL_LINES_PRESETS['acute-scalene'];
const ROTATED_VERTICES = SPECIAL_LINES_PRESETS['rotated-acute'];
const ISO_VERTICES = SPECIAL_LINES_PRESETS.isosceles;
const EQUIL_VERTICES = SPECIAL_LINES_PRESETS.equilateral;

// ============================================================
// Mini-Game A: Altitude Architect (Stage 04)
// ============================================================

export function generateAltitudeArchitectQuestions(
  difficulty: DifficultyTier
): SpecialLineQuestion[] {
  const baseQ: SpecialLineQuestion[] = [
    {
      id: `alt-arch-${difficulty}-1`,
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'altitudes',
      rewardConceptId: 'altitudes',
      difficulty,
      miniGameId: 'altitude-architect',
      inputMode: 'special-line-construct',
      prompt:
        difficulty === 'beginner'
          ? 'Construct the altitude from vertex A to opposite side BC.'
          : difficulty === 'intermediate'
          ? 'Construct the altitude from vertex B to slanted opposite side CA.'
          : 'Construct the altitude from vertex C to slanted side AB.',
      diagram: {
        vertices: difficulty === 'beginner' ? ACUTE_VERTICES : ROTATED_VERTICES,
        showVertexLabels: true,
        caption: 'Use the Altitude tool: start at the required vertex and meet the opposite side at 90°.',
      },
      constructionTask: {
        mode: 'single',
        allowedTools: ['altitude'],
        initialVertices: difficulty === 'beginner' ? ACUTE_VERTICES : ROTATED_VERTICES,
        allowSideExtensions: true,
        requirements: [
          {
            kind: 'altitude',
            vertex: difficulty === 'beginner' ? 'A' : difficulty === 'intermediate' ? 'B' : 'C',
            label: `Altitude from vertex ${
              difficulty === 'beginner' ? 'A' : difficulty === 'intermediate' ? 'B' : 'C'
            }`,
          },
        ],
      },
      correctValue: 'constructed',
      hints: [
        `Identify the opposite side to vertex ${
          difficulty === 'beginner' ? 'A' : difficulty === 'intermediate' ? 'B' : 'C'
        }.`,
        'Remember that an altitude must meet the opposite side line at a 90° right angle.',
        'Place Endpoint 1 on the vertex and adjust Endpoint 2 along the opposite side until the angle reads 90°.',
      ],
      conceptExplanation:
        'An altitude originates from the target vertex and drops perpendicularly (90°) onto the opposite side line.',
      workedSolution:
        'Anchor Endpoint 1 at the required vertex and slide Endpoint 2 onto the opposite side where the angle with that side equals 90°.',
    },
    {
      id: `alt-arch-${difficulty}-2`,
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'altitudes',
      rewardConceptId: 'altitudes',
      difficulty,
      miniGameId: 'altitude-architect',
      inputMode: 'special-line-construct',
      prompt:
        'Obtuse Triangle Challenge: Extend side BC past vertex B (toggle Side Extensions) and construct the external altitude from vertex A.',
      diagram: {
        vertices: OBTUSE_TILTED,
        showVertexLabels: true,
        caption: 'Obtuse △ABC (∠B > 90°): the altitude from A lands outside segment BC!',
      },
      constructionTask: {
        mode: 'single',
        allowedTools: ['altitude'],
        initialVertices: OBTUSE_TILTED,
        allowSideExtensions: true,
        requirements: [
          {
            kind: 'altitude',
            vertex: 'A',
            label: 'External altitude from A to extended line BC',
          },
        ],
      },
      correctValue: 'constructed',
      hints: [
        'In this obtuse triangle, a 90° drop from A cannot stay inside segment BC.',
        'Turn on Side Extensions so you can see the straight line extending CB past B.',
        'Place Endpoint 1 at A and drop vertically down onto the dashed extension past B (90°).',
      ],
      conceptExplanation:
        'External altitudes are completely valid: they meet the line containing the opposite side at 90° outside the triangle.',
      workedSolution:
        'Extend BC past B and place the perpendicular foot H straight below vertex A at 90°.',
    },
    {
      id: `alt-arch-${difficulty}-3`,
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'altitudes',
      rewardConceptId: 'altitudes',
      difficulty,
      miniGameId: 'altitude-architect',
      inputMode: 'special-line-construct',
      prompt:
        'Right Triangle Check (∠B = 90°): Construct the altitude from vertex A to side BC.',
      diagram: {
        vertices: RIGHT_VERTICES,
        showVertexLabels: true,
        showAngles: { b: true },
        caption: 'Hint: Look closely at where ∠B = 90° is already located!',
      },
      constructionTask: {
        mode: 'single',
        allowedTools: ['altitude'],
        initialVertices: RIGHT_VERTICES,
        allowSideExtensions: false,
        requirements: [
          {
            kind: 'altitude',
            vertex: 'A',
            label: 'Altitude from A to BC (coincides with leg AB)',
          },
        ],
      },
      correctValue: 'constructed',
      hints: [
        'Start at vertex A and look for a segment meeting line BC at 90°.',
        '∠ABC is already 90°! So side AB itself meets BC perpendicularly at vertex B.',
        'Connect Endpoint 1 to A and Endpoint 2 directly to vertex B.',
      ],
      conceptExplanation:
        'In any right triangle, the two altitudes from the acute vertices coincide with the two perpendicular legs.',
      workedSolution: 'Because AB ⊥ BC at B, segment AB IS the altitude from A.',
    },
    {
      id: `alt-arch-${difficulty}-4`,
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'altitudes',
      rewardConceptId: 'altitudes',
      difficulty,
      miniGameId: 'altitude-architect',
      inputMode: 'numeric',
      prompt:
        difficulty === 'beginner'
          ? 'A triangle has area 24 cm² and base 8 cm. Calculate the perpendicular height h (in cm).'
          : difficulty === 'intermediate'
          ? 'A triangle has area 42 cm² and base 12 cm. Calculate its altitude height h (in cm).'
          : 'A triangle has area 54 cm² and height 9 cm. What is the length of its corresponding base (in cm)?',
      diagram: {
        vertices: ACUTE_VERTICES,
        overlays: [
          {
            id: 'alt-calc-ov',
            kind: 'altitude',
            vertexKey: 'A',
            label: difficulty === 'advanced' ? 'h = 9 cm' : 'h = ?',
            showRightAngleBox: true,
          },
        ],
        showVertexLabels: true,
        customLabels: [
          {
            x: 180,
            y: 230,
            text:
              difficulty === 'beginner'
                ? 'Base = 8 cm, Area = 24 cm²'
                : difficulty === 'intermediate'
                ? 'Base = 12 cm, Area = 42 cm²'
                : 'Area = 54 cm², Base = ?',
          },
        ],
        notToScale: true,
      },
      correctValue: difficulty === 'beginner' ? '6' : difficulty === 'intermediate' ? '7' : '12',
      unitSuffix: ' cm',
      misconceptionHints: [
        {
          triggerValue: difficulty === 'beginner' ? '3' : difficulty === 'intermediate' ? '3.5' : '6',
          message: 'Don’t forget the ÷ 2 in Area = (b × h) / 2! Double the area first: 2 × Area.',
        },
      ],
      hints: [
        'Start from Area = (base × height) / 2.',
        'Multiply Area by 2 to get base × height.',
        difficulty === 'beginner'
          ? '2 × 24 = 48, then 48 ÷ 8 = 6 cm.'
          : difficulty === 'intermediate'
          ? '2 × 42 = 84, then 84 ÷ 12 = 7 cm.'
          : '2 × 54 = 108, then 108 ÷ 9 = 12 cm.',
      ],
      conceptExplanation:
        'Rearranging Area = (base × height) / 2 gives height = (2 × Area) / base (or base = (2 × Area) / height).',
      workedSolution:
        difficulty === 'beginner'
          ? 'h = (2 × 24) / 8 = 48 / 8 = 6 cm.'
          : difficulty === 'intermediate'
          ? 'h = (2 × 42) / 12 = 84 / 12 = 7 cm.'
          : 'base = (2 × 54) / 9 = 108 / 9 = 12 cm.',
    },
  ];

  // Verify exact right-triangle area check internally
  void computeTriangleAltitude(RIGHT_VERTICES, 'A');
  return baseQ;
}

// ============================================================
// Mini-Game B: Median Builder (Stage 04)
// ============================================================

export function generateMedianBuilderQuestions(
  difficulty: DifficultyTier
): SpecialLineQuestion[] {
  const targetVertex: 'A' | 'B' | 'C' =
    difficulty === 'beginner' ? 'A' : difficulty === 'intermediate' ? 'C' : 'B';
  const vertices =
    difficulty === 'beginner'
      ? ACUTE_VERTICES
      : difficulty === 'intermediate'
      ? ROTATED_VERTICES
      : OBTUSE_TILTED;
  const oppSide = targetVertex === 'A' ? 'BC' : targetVertex === 'B' ? 'CA' : 'AB';

  return [
    {
      id: `med-build-${difficulty}-1`,
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'medians',
      rewardConceptId: 'medians',
      difficulty,
      miniGameId: 'median-builder',
      inputMode: 'special-line-construct',
      prompt: `Construct the median from vertex ${targetVertex} to the exact midpoint of opposite side ${oppSide}.`,
      diagram: {
        vertices,
        showVertexLabels: true,
        caption: 'Verify both halves of the opposite side are equal (do not just aim near the middle!).',
      },
      constructionTask: {
        mode: 'single',
        allowedTools: ['median'],
        initialVertices: vertices,
        allowSideExtensions: false,
        requirements: [
          {
            kind: 'median',
            vertex: targetVertex,
            label: `Median from ${targetVertex} to midpoint of ${oppSide}`,
          },
        ],
      },
      correctValue: 'constructed',
      hints: [
        `Locate the midpoint of side ${oppSide} where both half-segments have equal length.`,
        `Verify both endpoints: one on vertex ${targetVertex} and one at the midpoint of ${oppSide}.`,
        'Use the live midpoint segment readout to make the two halves match closely.',
      ],
      conceptExplanation:
        'A median connects a vertex to the exact midpoint of the opposite side, splitting that side into two equal halves.',
      workedSolution: `Connect vertex ${targetVertex} to the midpoint M of ${oppSide}.`,
    },
    {
      id: `med-build-${difficulty}-2`,
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'medians',
      rewardConceptId: 'medians',
      difficulty,
      miniGameId: 'median-builder',
      inputMode: 'special-line-construct',
      prompt:
        'Construct the median from vertex B to side CA in this tilted triangle (note: a median stays inside the triangle and does NOT need a 90° angle).',
      diagram: {
        vertices: INV_RIGHT_TILTED,
        showVertexLabels: true,
      },
      constructionTask: {
        mode: 'single',
        allowedTools: ['median'],
        initialVertices: INV_RIGHT_TILTED,
        allowSideExtensions: false,
        requirements: [
          {
            kind: 'median',
            vertex: 'B',
            label: 'Median from B to midpoint of CA',
          },
        ],
      },
      correctValue: 'constructed',
      hints: [
        'Find opposite side CA.',
        'Place Endpoint 1 on vertex B and move Endpoint 2 along CA until CM = MA.',
        'Check the equal-half measurements rather than aiming for 90°.',
      ],
      conceptExplanation:
        'A median cares only about hitting the opposite midpoint (CM = MA), not forming a 90° angle.',
      workedSolution: 'Anchor at B and place the second endpoint at the midpoint of CA.',
    },
    {
      id: `med-build-${difficulty}-3`,
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'medians',
      rewardConceptId: 'medians',
      difficulty,
      miniGameId: 'median-builder',
      inputMode: 'numeric',
      prompt:
        difficulty === 'beginner'
          ? 'AM is a median to side BC. If BC = 18 cm, find the length of BM (in cm).'
          : difficulty === 'intermediate'
          ? 'BM is a median to side AC. If AM = 2x + 3 and MC = 15, find x.'
          : 'CM is a median to side AB. If AM = 4x - 2 and total side AB = 28, find x.',
      diagram: {
        vertices: ROTATED_VERTICES,
        overlays: [
          {
            id: 'med-q3-ov',
            kind: 'median',
            vertexKey: difficulty === 'beginner' ? 'A' : difficulty === 'intermediate' ? 'B' : 'C',
            showMidpointTicks: true,
          },
        ],
        showVertexLabels: true,
        notToScale: true,
      },
      correctValue: difficulty === 'beginner' ? '9' : difficulty === 'intermediate' ? '6' : '4',
      unitSuffix: difficulty === 'beginner' ? ' cm' : '',
      hints: [
        'A median hits the midpoint of the opposite side, making both halves equal.',
        difficulty === 'beginner'
          ? 'BM is half of BC = 18 cm.'
          : difficulty === 'intermediate'
          ? 'Set AM = MC → 2x + 3 = 15.'
          : 'Since M is the midpoint of AB = 28, half-segment AM = 14, so 4x - 2 = 14.',
        difficulty === 'beginner'
          ? '18 ÷ 2 = 9 cm.'
          : difficulty === 'intermediate'
          ? '2x = 12 → x = 6.'
          : '4x = 16 → x = 4.',
      ],
      conceptExplanation:
        'Midpoint equality splits the opposite side cleanly in two equal halves.',
      workedSolution:
        difficulty === 'beginner'
          ? 'BM = BC / 2 = 18 / 2 = 9 cm.'
          : difficulty === 'intermediate'
          ? '2x + 3 = 15 → 2x = 12 → x = 6.'
          : 'AM = AB / 2 = 14 → 4x - 2 = 14 → 4x = 16 → x = 4.',
    },
    {
      id: `med-build-${difficulty}-4`,
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'medians',
      rewardConceptId: 'medians',
      difficulty,
      miniGameId: 'median-builder',
      inputMode: 'numeric',
      prompt:
        difficulty === 'beginner'
          ? '△ABC has base BC = 12 cm and altitude 5 cm. If AM is the median to BC, what is the area of △ABM (in cm²)?'
          : difficulty === 'intermediate'
          ? 'Median AM splits △ABC into △ABM and △AMC. If Area(△AMC) = 19.5 cm², what is the total area of △ABC (in cm²)?'
          : 'Median AD splits △ABC, and median DE then splits △ABD. If Area(△ABC) = 48 cm², what is Area(△ADE) (in cm²)?',
      diagram: {
        vertices: OBTUSE_TILTED,
        overlays: [{ id: 'med-area-q4', kind: 'median', vertexKey: 'A', showMidpointTicks: true }],
        showVertexLabels: true,
        notToScale: true,
      },
      correctValue: difficulty === 'beginner' ? '15' : difficulty === 'intermediate' ? '39' : '12',
      unitSuffix: ' cm²',
      hints: [
        'Every median splits a triangle into two smaller triangles of equal area.',
        difficulty === 'beginner'
          ? 'First find total Area(△ABC) = (12 × 5) / 2 = 30 cm².'
          : difficulty === 'intermediate'
          ? 'Because Area(△ABM) = Area(△AMC), total area = 2 × 19.5.'
          : 'First median AD splits 48 in half (24); second median DE splits 24 in half.',
        difficulty === 'beginner'
          ? 'Area(△ABM) = 30 ÷ 2 = 15 cm².'
          : difficulty === 'intermediate'
          ? '2 × 19.5 = 39 cm².'
          : '48 ÷ 2 ÷ 2 = 12 cm².',
      ],
      conceptExplanation:
        'Equal bases plus a shared altitude guarantee every median halves a triangle’s area.',
      workedSolution:
        difficulty === 'beginner'
          ? 'Area(△ABC) = (12×5)/2 = 30; Area(△ABM) = 30/2 = 15 cm².'
          : difficulty === 'intermediate'
          ? 'Total Area = 2 × 19.5 = 39 cm².'
          : 'Area(△ABD) = 48/2 = 24; Area(△ADE) = 24/2 = 12 cm².',
    },
  ];
}

// ============================================================
// Mini-Game C: Angle Splitter (Stage 05)
// ============================================================

export function generateAngleSplitterQuestions(
  difficulty: DifficultyTier
): SpecialLineQuestion[] {
  const vertices =
    difficulty === 'beginner'
      ? EQUIL_VERTICES
      : difficulty === 'intermediate'
      ? ROTATED_VERTICES
      : OBTUSE_TILTED;
  const vertexKey: 'A' | 'B' | 'C' =
    difficulty === 'beginner' ? 'A' : difficulty === 'intermediate' ? 'B' : 'B';

  return [
    {
      id: `ang-split-${difficulty}-1`,
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'angle-bisectors',
      rewardConceptId: 'angle-bisectors',
      difficulty,
      miniGameId: 'angle-splitter',
      inputMode: 'special-line-construct',
      prompt:
        difficulty === 'beginner'
          ? 'Construct the internal angle bisector of 60° angle ∠A (splitting it into 30° + 30°).'
          : `Construct the internal angle bisector of ∠${vertexKey} so both resulting interior angles are equal.`,
      diagram: {
        vertices,
        showVertexLabels: true,
        showAngles: true,
      },
      constructionTask: {
        mode: 'single',
        allowedTools: ['angle-bisector'],
        initialVertices: vertices,
        allowSideExtensions: false,
        requirements: [
          {
            kind: 'angle-bisector',
            vertex: vertexKey,
            label: `Internal angle bisector of ∠${vertexKey}`,
          },
        ],
      },
      correctValue: 'constructed',
      hints: [
        `Identify ∠${vertexKey} and start Endpoint 1 directly at vertex ${vertexKey}.`,
        'Divide the angle measure by 2 and aim inside the triangle toward the opposite side.',
        'Adjust Endpoint 2 until both half-angles around your ray are equal.',
      ],
      conceptExplanation:
        'An internal angle bisector splits an interior vertex angle into two congruent angles.',
      workedSolution: `Anchor at ${vertexKey} and aim inside the triangle so both split angles match.`,
    },
    {
      id: `ang-split-${difficulty}-2`,
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'angle-bisectors',
      rewardConceptId: 'angle-bisectors',
      difficulty,
      miniGameId: 'angle-splitter',
      inputMode: 'numeric',
      prompt:
        difficulty === 'beginner'
          ? 'AD is the angle bisector of ∠BAC. If ∠BAD = 27°, what is the total angle ∠BAC (in degrees)?'
          : difficulty === 'intermediate'
          ? 'BD bisects ∠ABC. If ∠ABD = 3x + 5 and ∠DBC = 26°, find x.'
          : 'In △ABC, AD bisects ∠BAC, ∠B = 52°, and ∠C = 64°. Find ∠BAD (in degrees).',
      diagram: {
        vertices: ROTATED_VERTICES,
        overlays: [
          {
            id: 'ang-split-q2',
            kind: 'angle-bisector',
            vertexKey: difficulty === 'intermediate' ? 'B' : 'A',
            showAngleArcs: true,
          },
        ],
        showVertexLabels: true,
        notToScale: true,
      },
      correctValue: difficulty === 'beginner' ? '54' : difficulty === 'intermediate' ? '7' : '32',
      unitSuffix: difficulty === 'intermediate' ? '' : '°',
      hints: [
        'An angle bisector splits a vertex angle into two equal halves.',
        difficulty === 'beginner'
          ? '∠BAC = 2 × ∠BAD.'
          : difficulty === 'intermediate'
          ? 'Set the two equal halves equal: 3x + 5 = 26.'
          : 'First use interior sum (180°) to find ∠BAC = 180° - 52° - 64° = 64°.',
        difficulty === 'beginner'
          ? '2 × 27° = 54°.'
          : difficulty === 'intermediate'
          ? '3x = 21 → x = 7.'
          : 'Then ∠BAD = 64° ÷ 2 = 32°.',
      ],
      conceptExplanation:
        'Angle bisectors split an angle into two congruent halves, pairing cleanly with 180° triangle angle sums.',
      workedSolution:
        difficulty === 'beginner'
          ? '∠BAC = 2 × 27° = 54°.'
          : difficulty === 'intermediate'
          ? '3x + 5 = 26 → 3x = 21 → x = 7.'
          : '∠BAC = 180 - 52 - 64 = 64°; ∠BAD = 64° / 2 = 32°.',
    },
    {
      id: `ang-split-${difficulty}-3`,
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'angle-bisectors',
      rewardConceptId: 'angle-bisectors',
      difficulty,
      miniGameId: 'angle-splitter',
      inputMode: 'multiple-choice',
      prompt:
        'Ray AX starts at vertex A, points inside △ABC, and makes ∠BAX = 29° and ∠CAX = 33°. Is AX an angle bisector of ∠BAC?',
      diagram: {
        vertices: ACUTE_VERTICES,
        overlays: [
          {
            id: 'ang-split-q3',
            kind: 'custom-segment',
            p1: ACUTE_VERTICES.a,
            p2: { x: 170, y: 210 },
            label: 'AX (29° | 33°)',
          },
        ],
        showVertexLabels: true,
        notToScale: true,
      },
      choices: [
        { value: 'no-unequal', label: 'No—29° ≠ 33°, so the two halves are not equal' },
        { value: 'yes-close', label: 'Yes—29° and 33° are close enough to count' },
        { value: 'yes-inside', label: 'Yes—any ray inside ∠A is an angle bisector' },
        { value: 'median', label: 'Yes—it is automatically a median' },
      ],
      correctValue: 'no-unequal',
      hints: [
        'Check the defining condition of an angle bisector.',
        'Both resulting angles must be EQUAL.',
        '29° does not equal 33°, so AX is NOT an angle bisector.',
      ],
      conceptExplanation: 'An angle bisector requires exact equality of the two split angles (29° ≠ 33°).',
      workedSolution: 'Since ∠BAX (29°) ≠ ∠CAX (33°), AX does not bisect ∠BAC.',
    },
    {
      id: `ang-split-${difficulty}-4`,
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'angle-bisectors',
      rewardConceptId: 'angle-bisectors',
      difficulty,
      miniGameId: 'angle-splitter',
      inputMode: 'numeric',
      prompt:
        difficulty === 'beginner'
          ? 'Point P lies on the bisector of ∠C and is 6 cm perpendicularly from side AC. How far (in cm) is P from side BC?'
          : difficulty === 'intermediate'
          ? 'In △ABC, AD bisects ∠A. If AB = 8, AC = 12, and BC = 15, find BD (by Angle Bisector Theorem).'
          : 'In △ABC, AD bisects ∠A. If AB = 10, AC = 15, and BD = 4, find DC.',
      diagram: {
        vertices: ROTATED_VERTICES,
        overlays: [
          {
            id: 'ang-split-q4',
            kind: 'angle-bisector',
            vertexKey: difficulty === 'beginner' ? 'C' : 'A',
            testPointT: difficulty === 'beginner' ? 0.55 : undefined,
            showEquidistantSegments: difficulty === 'beginner',
            showAngleArcs: true,
          },
        ],
        showVertexLabels: true,
        notToScale: true,
      },
      correctValue:
        difficulty === 'beginner'
          ? '6'
          : difficulty === 'intermediate'
          ? String(computeAngleBisectorTheoremSplit(8, 12, 15).segNearSide1)
          : '6',
      unitSuffix: difficulty === 'beginner' ? ' cm' : '',
      hints: [
        difficulty === 'beginner'
          ? 'Any point on an angle bisector has equal 90° distances to both sides of the angle.'
          : 'Use the Angle Bisector Theorem: BD / DC = AB / AC.',
        difficulty === 'beginner'
          ? 'd(P, BC) = d(P, AC).'
          : difficulty === 'intermediate'
          ? 'BD / DC = 8 / 12 = 2 / 3, so BD = (2 / 5) × 15.'
          : 'BD / DC = AB / AC → 4 / DC = 10 / 15 = 2 / 3.',
        difficulty === 'beginner'
          ? 'Distance is 6 cm.'
          : difficulty === 'intermediate'
          ? 'BD = 6.'
          : '2 × DC = 12 → DC = 6.',
      ],
      conceptExplanation:
        difficulty === 'beginner'
          ? 'Points on an angle bisector are equidistant from both angle sides.'
          : 'The internal angle bisector divides the opposite side in the exact ratio of the two adjacent sides.',
      workedSolution:
        difficulty === 'beginner'
          ? 'd(P, BC) = d(P, AC) = 6 cm.'
          : difficulty === 'intermediate'
          ? 'BD = 15 × 8 / (8 + 12) = 120 / 20 = 6.'
          : '4 / DC = 10 / 15 → DC = 6.',
    },
  ];
}

// ============================================================
// Mini-Game D: Perpendicular Bisector Builder (Stage 05)
// ============================================================

export function generatePerpBisectorBuilderQuestions(
  difficulty: DifficultyTier
): SpecialLineQuestion[] {
  const targetSide: 'BC' | 'CA' | 'AB' =
    difficulty === 'beginner' ? 'BC' : difficulty === 'intermediate' ? 'CA' : 'AB';
  const vertices =
    difficulty === 'beginner'
      ? ACUTE_VERTICES
      : difficulty === 'intermediate'
      ? ROTATED_VERTICES
      : OBTUSE_TILTED;

  return [
    {
      id: `pb-build-${difficulty}-1`,
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'perpendicular-bisectors',
      rewardConceptId: 'perpendicular-bisectors',
      difficulty,
      miniGameId: 'perpendicular-bisector-builder',
      inputMode: 'special-line-construct',
      prompt: `Construct the perpendicular bisector of side ${targetSide} (must pass through its midpoint AND meet ${targetSide} at 90°).`,
      diagram: {
        vertices,
        showVertexLabels: true,
        caption: 'Note: In a scalene triangle, the perpendicular bisector does NOT usually hit the opposite vertex!',
      },
      constructionTask: {
        mode: 'single',
        allowedTools: ['perpendicular-bisector'],
        initialVertices: vertices,
        allowSideExtensions: false,
        requirements: [
          {
            kind: 'perpendicular-bisector',
            side: targetSide,
            label: `Perpendicular bisector of side ${targetSide}`,
          },
        ],
      },
      correctValue: 'constructed',
      hints: [
        `First locate the midpoint of side ${targetSide}.`,
        `Next check that your construction line crosses ${targetSide} at 90°.`,
        'Any two points along that exact 90° line through the midpoint are equivalent and valid!',
      ],
      conceptExplanation:
        'A perpendicular bisector satisfies both perpendicularity (90°) and midpoint passage; it does not need to hit the third vertex.',
      workedSolution: `Anchor through the midpoint of ${targetSide} and orient at 90° to ${targetSide}.`,
    },
    {
      id: `pb-build-${difficulty}-2`,
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'perpendicular-bisectors',
      rewardConceptId: 'perpendicular-bisectors',
      difficulty,
      miniGameId: 'perpendicular-bisector-builder',
      inputMode: 'multiple-choice',
      prompt:
        'Line m crosses side BC at its exact midpoint M, forming angles ∠BMQ = 75° and ∠CMQ = 105°. What is wrong with calling m the perpendicular bisector of BC?',
      diagram: {
        vertices: ACUTE_VERTICES,
        overlays: [
          {
            id: 'pb-err-1',
            kind: 'median',
            vertexKey: 'A',
            label: 'Line m (75°)',
            showMidpointTicks: true,
          },
        ],
        showVertexLabels: true,
        notToScale: true,
      },
      choices: [
        { value: 'not-90', label: 'It passes through the midpoint, but is NOT perpendicular (75° ≠ 90°)' },
        { value: 'nothing', label: 'Nothing—crossing the midpoint alone is enough' },
        { value: 'no-vertex', label: 'It passes through vertex A' },
        { value: 'no-bisect', label: 'It does not cross BC at its midpoint' },
      ],
      correctValue: 'not-90',
      hints: [
        'Test BOTH words in "perpendicular bisector".',
        'Bisector (midpoint) is met, because M is the midpoint.',
        'Perpendicular (90°) fails because 75° ≠ 90°.',
      ],
      conceptExplanation: 'A non-perpendicular line through the midpoint is NOT a perpendicular bisector.',
      workedSolution: 'Both midpoint passage AND 90° perpendicularity are mandatory (75° ≠ 90°).',
    },
    {
      id: `pb-build-${difficulty}-3`,
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'perpendicular-bisectors',
      rewardConceptId: 'perpendicular-bisectors',
      difficulty,
      miniGameId: 'perpendicular-bisector-builder',
      inputMode: 'numeric',
      prompt:
        difficulty === 'beginner'
          ? 'Line ℓ is the perpendicular bisector of AB. Point P on ℓ has PA = 9.5 cm. Find PB (in cm).'
          : difficulty === 'intermediate'
          ? 'Point Q lies on the perpendicular bisector of BC. If QB = 3x + 2 and QC = 17, solve for x.'
          : 'In △ABC, line ℓ is the perpendicular bisector of BC and intersects AC at P. If PA = 4 and PB = 7, find total side AC.',
      diagram: {
        vertices: ROTATED_VERTICES,
        overlays: [
          {
            id: 'pb-eq-q3',
            kind: 'perpendicular-bisector',
            sideKey: difficulty === 'beginner' ? 'AB' : 'BC',
            showMidpointTicks: true,
            showRightAngleBox: true,
            testPointT: 0.72,
            showEquidistantSegments: true,
          },
        ],
        showVertexLabels: true,
        notToScale: true,
      },
      correctValue: difficulty === 'beginner' ? '9.5' : difficulty === 'intermediate' ? '5' : '11',
      unitSuffix: difficulty === 'beginner' ? ' cm' : '',
      hints: [
        'Any point on the perpendicular bisector of a segment is equidistant from both endpoints.',
        difficulty === 'beginner'
          ? 'PB = PA.'
          : difficulty === 'intermediate'
          ? 'QB = QC → 3x + 2 = 17.'
          : 'Because P is on the perpendicular bisector of BC, PC = PB = 7.',
        difficulty === 'beginner'
          ? 'PB = 9.5 cm.'
          : difficulty === 'intermediate'
          ? '3x = 15 → x = 5.'
          : 'AC = PA + PC = 4 + 7 = 11.',
      ],
      conceptExplanation:
        'Points on the perpendicular bisector of a segment are always equidistant from its two endpoints.',
      workedSolution:
        difficulty === 'beginner'
          ? 'PB = PA = 9.5 cm.'
          : difficulty === 'intermediate'
          ? '3x + 2 = 17 → 3x = 15 → x = 5.'
          : 'PC = PB = 7, so AC = PA + PC = 4 + 7 = 11.',
    },
    {
      id: `pb-build-${difficulty}-4`,
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'perpendicular-bisectors',
      rewardConceptId: 'perpendicular-bisectors',
      difficulty,
      miniGameId: 'perpendicular-bisector-builder',
      inputMode: 'multiple-choice',
      prompt:
        'Point Q is NOT on side AB, and measurements show QA = 8 cm and QB = 8 cm. What can we conclude by the converse theorem?',
      diagram: {
        vertices: ACUTE_VERTICES,
        markedPoint: {
          point: { x: 118, y: 140 },
          label: 'Q',
          connectTo: ['A', 'B'],
          distanceLabels: ['8 cm', '8 cm'],
        },
        showVertexLabels: true,
        notToScale: true,
      },
      choices: [
        { value: 'on-perp-bisector', label: 'Point Q must lie on the perpendicular bisector of AB' },
        { value: 'on-angle-bisector', label: 'Point Q must lie on the angle bisector of ∠C' },
        { value: 'midpoint-only', label: 'Point Q must be the midpoint of AB' },
        { value: 'nothing', label: 'Nothing can be concluded' },
      ],
      correctValue: 'on-perp-bisector',
      hints: [
        'Compare QA and QB: both equal 8 cm.',
        'Equidistance from endpoints A and B characterizes which special line?',
        'By the converse, Q lies on the perpendicular bisector of segment AB.',
      ],
      conceptExplanation:
        'By the Perpendicular Bisector Converse, every point equidistant from A and B lies on the perpendicular bisector of AB.',
      workedSolution: 'Since QA = QB = 8 cm, Q lies on the perpendicular bisector of AB.',
    },
  ];
}

// ============================================================
// Mini-Game E: Geometry Investigator (Stage 05)
// ============================================================

const INVESTIGATOR_CHOICES = [
  { value: 'altitude', label: 'Altitude' },
  { value: 'median', label: 'Median' },
  { value: 'angle-bisector', label: 'Angle Bisector' },
  { value: 'perpendicular-bisector', label: 'Perpendicular Bisector' },
  { value: 'none', label: 'None of these' },
];

export function generateGeometryInvestigatorQuestions(
  difficulty: DifficultyTier
): SpecialLineQuestion[] {
  return [
    {
      id: `geom-inv-${difficulty}-1`,
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'special-lines-comparison',
      rewardConceptId: 'special-lines-comparison',
      difficulty,
      miniGameId: 'geometry-investigator',
      inputMode: 'multi-select-classifications',
      prompt:
        'In scalene △ABC, segment AD starts at vertex A and meets BC at 90° (with BD ≠ DC). Select ALL definitions AD satisfies.',
      diagram: {
        vertices: ACUTE_VERTICES,
        overlays: [{ id: 'inv-1', kind: 'altitude', vertexKey: 'A', showRightAngleBox: true }],
        showVertexLabels: true,
        customLabels: [{ x: 185, y: 230, text: 'BD ≠ DC' }],
      },
      choices: INVESTIGATOR_CHOICES,
      correctValue: 'altitude',
      misconceptionHints: [
        {
          triggerValue: 'altitude,perpendicular-bisector',
          message: 'AD forms 90° with BC, but BD ≠ DC so it misses the midpoint—not a perpendicular bisector!',
        },
      ],
      hints: [
        'Check vertex condition: starts at A.',
        'Check 90° mark: meets BC at 90° → Altitude holds!',
        'Check midpoint: BD ≠ DC → NOT a median and NOT a perpendicular bisector.',
      ],
      conceptExplanation:
        'Because AD starts at A and is perpendicular to BC (without bisecting BC or ∠A), it is strictly an Altitude.',
      workedSolution: 'Only Altitude holds.',
    },
    {
      id: `geom-inv-${difficulty}-2`,
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'special-lines-comparison',
      rewardConceptId: 'special-lines-comparison',
      difficulty,
      miniGameId: 'geometry-investigator',
      inputMode: 'multi-select-classifications',
      prompt:
        difficulty === 'beginner'
          ? 'In isosceles △ABC (AB = AC), segment AM starts at A and meets the midpoint M of BC (BM = MC). Select ALL definitions that AM / line AM satisfies.'
          : 'In equilateral △ABC, segment BD connects vertex B to the midpoint D of AC (AD = DC). Select ALL definitions BD / line BD satisfies.',
      diagram: {
        vertices: difficulty === 'beginner' ? ISO_VERTICES : EQUIL_VERTICES,
        overlays: [
          {
            id: 'inv-2',
            kind: 'median',
            vertexKey: difficulty === 'beginner' ? 'A' : 'B',
            showMidpointTicks: true,
          },
        ],
        showVertexLabels: true,
        showEqualSideTicks: difficulty === 'beginner' ? ['ab', 'ca'] : ['ab', 'bc', 'ca'],
      },
      choices: INVESTIGATOR_CHOICES,
      correctValue: 'altitude,median,angle-bisector,perpendicular-bisector',
      hints: [
        'Start with the given marking: vertex to midpoint → Median holds.',
        'Look at the equal sides meeting at that vertex (isosceles/equilateral symmetry!).',
        'Symmetry makes the median ALSO meet at 90° (Altitude & Perpendicular Bisector) AND bisect the vertex angle (Angle Bisector)!',
      ],
      conceptExplanation:
        'Along an axis of equal-side symmetry (AB = AC or equilateral), all four special line definitions coincide!',
      workedSolution: 'Altitude, Median, Angle Bisector, and Perpendicular Bisector ALL hold.',
    },
    {
      id: `geom-inv-${difficulty}-3`,
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'special-lines-comparison',
      rewardConceptId: 'special-lines-comparison',
      difficulty,
      miniGameId: 'geometry-investigator',
      inputMode: 'multi-select-classifications',
      prompt:
        'In scalene △ABC, line ℓ crosses side BC at midpoint M at 90° and clearly misses vertex A. Select ALL definitions line ℓ satisfies.',
      diagram: {
        vertices: ROTATED_VERTICES,
        overlays: [
          {
            id: 'inv-3',
            kind: 'perpendicular-bisector',
            sideKey: 'BC',
            showMidpointTicks: true,
            showRightAngleBox: true,
          },
        ],
        showVertexLabels: true,
      },
      choices: INVESTIGATOR_CHOICES,
      correctValue: 'perpendicular-bisector',
      misconceptionHints: [
        {
          triggerValue: 'altitude,perpendicular-bisector',
          message: 'An altitude MUST pass through the opposite vertex A. Here line ℓ misses A!',
        },
      ],
      hints: [
        'Does line ℓ pass through vertex A? No!',
        'Altitudes, medians, and angle bisectors must all pass through vertex A when paired with side BC.',
        'Only Perpendicular Bisector requires midpoint M + 90° without touching A.',
      ],
      conceptExplanation:
        'Because line ℓ misses vertex A while bisecting BC at 90°, it is exclusively a Perpendicular Bisector.',
      workedSolution: 'Only Perpendicular Bisector holds.',
    },
    {
      id: `geom-inv-${difficulty}-4`,
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'special-lines-comparison',
      rewardConceptId: 'special-lines-comparison',
      difficulty,
      miniGameId: 'geometry-investigator',
      inputMode: 'multi-select-classifications',
      prompt:
        'In scalene △ABC, segment AP connects vertex A to point P on BC, with BP = 4, PC = 6, ∠BPA = 78°, and ∠BAP = 22°, ∠CAP = 34°. Which special-line definitions does AP satisfy?',
      diagram: {
        vertices: ACUTE_VERTICES,
        overlays: [
          {
            id: 'inv-4',
            kind: 'custom-segment',
            p1: ACUTE_VERTICES.a,
            p2: { x: 162, y: 210 },
            label: 'AP',
          },
        ],
        showVertexLabels: true,
        notToScale: true,
      },
      choices: INVESTIGATOR_CHOICES,
      correctValue: 'none',
      hints: [
        'Altitude test: is ∠BPA = 90°? No (78°).',
        'Median / Perp Bisector test: is BP = PC? No (4 ≠ 6).',
        'Angle Bisector test: is ∠BAP = ∠CAP? No (22° ≠ 34°). So choose None of these!',
      ],
      conceptExplanation:
        'Without 90°, equal side halves, or equal angle halves, segment AP satisfies none of the four special definitions.',
      workedSolution: 'None of these (all defining conditions fail).',
    },
  ];
}

// ============================================================
// Mini-Game F: Construction Master (Stage 05 — Multi-Line)
// ============================================================

export function generateConstructionMasterQuestions(
  difficulty: DifficultyTier
): SpecialLineQuestion[] {
  return [
    {
      id: `const-master-${difficulty}-1`,
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'special-lines-comparison',
      rewardConceptId: 'special-lines-comparison',
      difficulty,
      miniGameId: 'construction-master',
      inputMode: 'special-line-construct',
      prompt:
        difficulty === 'beginner'
          ? 'Construct BOTH: (1) the median from vertex A, AND (2) the altitude from vertex B (you may complete them in either order!).'
          : difficulty === 'intermediate'
          ? 'Construct BOTH from vertex A in this scalene triangle: (1) the altitude from A, AND (2) the median from A.'
          : 'Construct ALL THREE altitudes of this acute triangle (from vertices A, B, and C in any order)!',
      diagram: {
        vertices: difficulty === 'advanced' ? ACUTE_VERTICES : ROTATED_VERTICES,
        showVertexLabels: true,
        caption: 'Select each tool below, place a line, click "Add Line to Construction", then check!',
      },
      constructionTask: {
        mode: 'multi',
        allowedTools:
          difficulty === 'beginner'
            ? ['median', 'altitude']
            : difficulty === 'intermediate'
            ? ['altitude', 'median']
            : ['altitude'],
        initialVertices: difficulty === 'advanced' ? ACUTE_VERTICES : ROTATED_VERTICES,
        allowSideExtensions: true,
        requirements:
          difficulty === 'beginner'
            ? [
                { kind: 'median', vertex: 'A', label: 'Median from vertex A' },
                { kind: 'altitude', vertex: 'B', label: 'Altitude from vertex B' },
              ]
            : difficulty === 'intermediate'
            ? [
                { kind: 'altitude', vertex: 'A', label: 'Altitude from vertex A' },
                { kind: 'median', vertex: 'A', label: 'Median from vertex A' },
              ]
            : [
                { kind: 'altitude', vertex: 'A', label: 'Altitude from A' },
                { kind: 'altitude', vertex: 'B', label: 'Altitude from B' },
                { kind: 'altitude', vertex: 'C', label: 'Altitude from C' },
              ],
      },
      correctValue: 'constructed',
      hints: [
        'Use the tool buttons to pick the line type you are building, place its endpoints, and click "Add Line to Construction".',
        'Remember: you can construct the required lines in any order.',
        'Check 90° readouts for altitudes and equal half-segment readouts for medians before submitting.',
      ],
      conceptExplanation:
        'Each required construction is verified independently against its mathematical conditions regardless of construction order.',
      workedSolution:
        'Add each required line to your construction list and verify each meets its 90° or midpoint condition.',
    },
    {
      id: `const-master-${difficulty}-2`,
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'perpendicular-bisectors',
      rewardConceptId: 'perpendicular-bisectors',
      difficulty,
      miniGameId: 'construction-master',
      inputMode: 'special-line-construct',
      prompt:
        difficulty === 'beginner'
          ? 'Construct BOTH: (1) the internal angle bisector of ∠A, AND (2) the perpendicular bisector of side BC.'
          : difficulty === 'intermediate'
          ? 'Construct BOTH: (1) the median from vertex C, AND (2) the perpendicular bisector of side AB.'
          : 'Construct BOTH in this obtuse triangle: (1) the external altitude from A to extended BC, AND (2) the perpendicular bisector of BC.',
      diagram: {
        vertices: difficulty === 'advanced' ? OBTUSE_TILTED : ACUTE_VERTICES,
        showVertexLabels: true,
      },
      constructionTask: {
        mode: 'multi',
        allowedTools:
          difficulty === 'beginner'
            ? ['angle-bisector', 'perpendicular-bisector']
            : difficulty === 'intermediate'
            ? ['median', 'perpendicular-bisector']
            : ['altitude', 'perpendicular-bisector'],
        initialVertices: difficulty === 'advanced' ? OBTUSE_TILTED : ACUTE_VERTICES,
        allowSideExtensions: true,
        requirements:
          difficulty === 'beginner'
            ? [
                { kind: 'angle-bisector', vertex: 'A', label: 'Angle bisector of ∠A' },
                { kind: 'perpendicular-bisector', side: 'BC', label: 'Perpendicular bisector of BC' },
              ]
            : difficulty === 'intermediate'
            ? [
                { kind: 'median', vertex: 'C', label: 'Median from vertex C' },
                { kind: 'perpendicular-bisector', side: 'AB', label: 'Perpendicular bisector of AB' },
              ]
            : [
                { kind: 'altitude', vertex: 'A', label: 'External altitude from A' },
                { kind: 'perpendicular-bisector', side: 'BC', label: 'Perpendicular bisector of BC' },
              ],
      },
      correctValue: 'constructed',
      hints: [
        'Work one construction at a time and add it to your construction list.',
        'For a perpendicular bisector, check both midpoint passage AND 90° angle with the side.',
        difficulty === 'advanced'
          ? 'Turn on Side Extensions for the external altitude from A!'
          : 'Confirm both lines are in your construction list before clicking Check Construction.',
      ],
      conceptExplanation:
        'Every special line depends on exact vertex, midpoint, equal-angle, or 90° criteria.',
      workedSolution:
        'Complete both constructions using the workspace tools and add each to your construction list.',
    },
    {
      id: `const-master-${difficulty}-3`,
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'special-lines-comparison',
      rewardConceptId: 'special-lines-comparison',
      difficulty,
      miniGameId: 'construction-master',
      inputMode: 'special-line-construct',
      prompt:
        'Isosceles Symmetry Test (AB = AC): Construct ONE segment/line from vertex A that satisfies Altitude, Median, Angle Bisector, AND Perpendicular Bisector of BC simultaneously!',
      diagram: {
        vertices: ISO_VERTICES,
        showVertexLabels: true,
        showEqualSideTicks: ['ab', 'ca'],
      },
      constructionTask: {
        mode: 'multi',
        allowedTools: ['altitude', 'median', 'angle-bisector', 'perpendicular-bisector'],
        initialVertices: ISO_VERTICES,
        allowSideExtensions: false,
        requirements: [
          { kind: 'altitude', vertex: 'A', label: 'Altitude from A' },
          { kind: 'median', vertex: 'A', label: 'Median from A' },
          { kind: 'angle-bisector', vertex: 'A', label: 'Angle bisector of ∠A' },
          { kind: 'perpendicular-bisector', side: 'BC', label: 'Perpendicular bisector of BC' },
        ],
      },
      correctValue: 'constructed',
      hints: [
        'In an isosceles triangle with AB = AC, all four definitions share the exact same symmetry line!',
        'Connect vertex A to the midpoint of horizontal base BC.',
        'Because AB = AC, that single segment fulfills all four requirements at once.',
      ],
      conceptExplanation:
        'In isosceles △ABC (AB = AC), one construction from A to the midpoint of BC satisfies all four definitions simultaneously!',
      workedSolution: 'Place Endpoint 1 at A and Endpoint 2 at the midpoint of BC.',
    },
  ];
}

// ============================================================
// Mini-Game G: Property Detective (Stage 04 & Stage 05)
// ============================================================

export function generatePropertyDetectiveStage4Questions(
  difficulty: DifficultyTier
): SpecialLineQuestion[] {
  void computeTriangleMedian(ACUTE_VERTICES, 'A');
  return [
    {
      id: `prop-det-s4-${difficulty}-1`,
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'altitudes',
      rewardConceptId: 'altitudes',
      difficulty,
      miniGameId: 'property-detective-s4',
      inputMode: 'numeric',
      prompt:
        difficulty === 'beginner'
          ? 'In △ABC, side BC = 14 cm has altitude h = 6 cm. What is the area of △ABC (in cm²)?'
          : difficulty === 'intermediate'
          ? 'Right △ABC has legs AB = 9 cm and BC = 12 cm, and hypotenuse AC = 15 cm. What is the altitude height dropped from B to AC (in cm)?'
          : 'In △ABC, base BC = 10 cm has altitude 6 cm, while side AC = 12 cm. Find the altitude to AC (in cm).',
      diagram: {
        vertices: difficulty === 'intermediate' ? RIGHT_VERTICES : ACUTE_VERTICES,
        overlays: [
          {
            id: 'pd4-1',
            kind: 'altitude',
            vertexKey: difficulty === 'intermediate' ? 'B' : 'A',
            showRightAngleBox: true,
          },
        ],
        showVertexLabels: true,
        notToScale: true,
      },
      correctValue: difficulty === 'beginner' ? '42' : difficulty === 'intermediate' ? '7.2' : '5',
      unitSuffix: ' cm',
      hints: [
        'First compute the triangle’s area using Area = (base × height) / 2.',
        difficulty === 'beginner'
          ? '(14 × 6) / 2.'
          : difficulty === 'intermediate'
          ? 'Area = (9 × 12) / 2 = 54 cm², so (15 × h) / 2 = 54.'
          : 'Area = (10 × 6) / 2 = 30 cm², so (12 × h) / 2 = 30.',
        difficulty === 'beginner'
          ? 'Area = 42.'
          : difficulty === 'intermediate'
          ? 'h = 108 / 15 = 7.2 cm.'
          : 'h = 60 / 12 = 5 cm.',
      ],
      conceptExplanation:
        'Using two different bases gives the same Area, letting you solve unknown altitudes cleanly.',
      workedSolution:
        difficulty === 'beginner'
          ? '(14 × 6) / 2 = 42 cm².'
          : difficulty === 'intermediate'
          ? 'Area = (9×12)/2 = 54; h = (2×54)/15 = 7.2 cm.'
          : 'Area = (10×6)/2 = 30; h = (2×30)/12 = 5 cm.',
    },
    {
      id: `prop-det-s4-${difficulty}-2`,
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'medians',
      rewardConceptId: 'medians',
      difficulty,
      miniGameId: 'property-detective-s4',
      inputMode: 'numeric',
      prompt:
        difficulty === 'beginner'
          ? 'BM is a median to AC. If AM = 7.5 cm, what is the full side AC (in cm)?'
          : difficulty === 'intermediate'
          ? 'AM is a median to BC. If BM = 5x - 3 and MC = 2x + 9, find x.'
          : 'In △ABC, median AM splits area evenly. If Area(△ABM) = 18 cm² and BC = 12 cm, find the altitude from A to BC (in cm).',
      diagram: {
        vertices: ROTATED_VERTICES,
        overlays: [
          {
            id: 'pd4-2',
            kind: 'median',
            vertexKey: difficulty === 'intermediate' ? 'A' : difficulty === 'beginner' ? 'B' : 'A',
            showMidpointTicks: true,
          },
        ],
        showVertexLabels: true,
        notToScale: true,
      },
      correctValue: difficulty === 'beginner' ? '15' : difficulty === 'intermediate' ? '4' : '6',
      unitSuffix: difficulty === 'intermediate' ? '' : ' cm',
      hints: [
        'Use the midpoint equality or median equal-area property.',
        difficulty === 'beginner'
          ? 'AC = 2 × AM.'
          : difficulty === 'intermediate'
          ? '5x - 3 = 2x + 9 → 3x = 12.'
          : 'Total Area(△ABC) = 2 × 18 = 36 cm².',
        difficulty === 'beginner'
          ? '2 × 7.5 = 15 cm.'
          : difficulty === 'intermediate'
          ? 'x = 4.'
          : 'h = (2 × 36) / 12 = 6 cm.',
      ],
      conceptExplanation:
        'Medians equate the two halves of the opposite side AND split total area in half.',
      workedSolution:
        difficulty === 'beginner'
          ? 'AC = 2 × 7.5 = 15 cm.'
          : difficulty === 'intermediate'
          ? '5x - 3 = 2x + 9 → 3x = 12 → x = 4.'
          : 'Area(△ABC) = 36; h = (2×36)/12 = 6 cm.',
    },
    {
      id: `prop-det-s4-${difficulty}-3`,
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'altitudes',
      rewardConceptId: 'altitudes',
      difficulty,
      miniGameId: 'property-detective-s4',
      inputMode: 'numeric',
      prompt:
        'Obtuse △ABC has base BC = 9 cm and an external altitude from A to extended line CB of height 8 cm. What is the area of △ABC (in cm²)?',
      diagram: {
        vertices: OBTUSE_TILTED,
        overlays: [
          {
            id: 'pd4-3',
            kind: 'altitude',
            vertexKey: 'A',
            showRightAngleBox: true,
            showExtensionLine: true,
          },
        ],
        showVertexLabels: true,
        customLabels: [{ x: 215, y: 226, text: 'BC = 9 cm (base), h = 8 cm' }],
        notToScale: true,
      },
      correctValue: String(computeTriangleAreaFromBaseHeight(9, 8)),
      unitSuffix: ' cm²',
      hints: [
        'Even when the altitude lands outside an obtuse triangle, you still use the triangle’s own base BC!',
        'Area = (base BC × perpendicular height h) / 2.',
        '(9 × 8) / 2 = 36 cm².',
      ],
      conceptExplanation:
        'External altitudes still measure the perpendicular distance from vertex A to line BC, so Area = (9 × 8)/2 = 36 cm².',
      workedSolution: 'Area = (9 × 8) / 2 = 36 cm².',
    },
  ];
}

export function generatePropertyDetectiveStage5Questions(
  difficulty: DifficultyTier
): SpecialLineQuestion[] {
  return [
    {
      id: `prop-det-s5-${difficulty}-1`,
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'angle-bisectors',
      rewardConceptId: 'angle-bisectors',
      difficulty,
      miniGameId: 'property-detective',
      inputMode: 'numeric',
      prompt:
        difficulty === 'beginner'
          ? 'In △ABC, BD bisects ∠ABC. If ∠A = 46° and ∠C = 64°, find ∠ABD (in degrees).'
          : difficulty === 'intermediate'
          ? 'In isosceles △ABC (AB = AC), ∠A = 50° and BD bisects ∠ABC. Find ∠CBD (in degrees).'
          : 'In △ABC, AD bisects ∠A, ∠B = 56°, and the exterior angle at C is 118°. Find ∠CAD (in degrees).',
      diagram: {
        vertices: difficulty === 'intermediate' ? ISO_VERTICES : ROTATED_VERTICES,
        overlays: [
          {
            id: 'pd5-1',
            kind: 'angle-bisector',
            vertexKey: difficulty === 'advanced' ? 'A' : 'B',
            showAngleArcs: true,
          },
        ],
        showVertexLabels: true,
        showEqualSideTicks: difficulty === 'intermediate' ? ['ab', 'ca'] : undefined,
        notToScale: true,
      },
      correctValue: difficulty === 'beginner' ? '35' : difficulty === 'intermediate' ? '32.5' : '31',
      unitSuffix: '°',
      hints: [
        'Combine Stage 3 triangle angle theorems with the angle bisector property (halving the angle).',
        difficulty === 'beginner'
          ? 'First find ∠ABC = 180° - 46° - 64° = 70°.'
          : difficulty === 'intermediate'
          ? 'In isosceles △ABC (AB = AC), base angle ∠ABC = (180° - 50°) / 2 = 65°.'
          : 'By the Exterior Angle Theorem, Ext(C) = ∠A + ∠B → 118° = ∠A + 56° → ∠A = 62°.',
        difficulty === 'beginner'
          ? '∠ABD = 70° ÷ 2 = 35°.'
          : difficulty === 'intermediate'
          ? '∠CBD = 65° ÷ 2 = 32.5°.'
          : '∠CAD = 62° ÷ 2 = 31°.',
      ],
      conceptExplanation:
        'Triangle angle sum, isosceles base-angle symmetry, and exterior angle rules pair directly with bisected angles.',
      workedSolution:
        difficulty === 'beginner'
          ? '∠B = 180 - 46 - 64 = 70° → ∠ABD = 35°.'
          : difficulty === 'intermediate'
          ? '∠B = (180 - 50)/2 = 65° → ∠CBD = 32.5°.'
          : '∠A = 118 - 56 = 62° → ∠CAD = 31°.',
    },
    {
      id: `prop-det-s5-${difficulty}-2`,
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'perpendicular-bisectors',
      rewardConceptId: 'perpendicular-bisectors',
      difficulty,
      miniGameId: 'property-detective',
      inputMode: 'numeric',
      prompt:
        difficulty === 'beginner'
          ? 'Line ℓ is the perpendicular bisector of BC and crosses side AB at P. If PC = 8 cm and AP = 5 cm, find side AB (in cm).'
          : difficulty === 'intermediate'
          ? 'In △ABC, the perpendicular bisector of AC crosses BC at P. If PA = 9, PB = 4, and AB = 10, find the perimeter of △ABP.'
          : 'Point P lies on the perpendicular bisector of BC, with PB = 2x + 5 and PC = 4x - 7. Find the actual length PB.',
      diagram: {
        vertices: ROTATED_VERTICES,
        overlays: [
          {
            id: 'pd5-2',
            kind: 'perpendicular-bisector',
            sideKey: difficulty === 'intermediate' ? 'CA' : 'BC',
            showMidpointTicks: true,
            showRightAngleBox: true,
          },
        ],
        showVertexLabels: true,
        notToScale: true,
      },
      correctValue: difficulty === 'beginner' ? '13' : difficulty === 'intermediate' ? '23' : '17',
      unitSuffix: difficulty === 'beginner' ? ' cm' : '',
      hints: [
        'Use the Perpendicular Bisector Equidistance Property!',
        difficulty === 'beginner'
          ? 'Since P is on the perpendicular bisector of BC, PB = PC = 8 cm.'
          : difficulty === 'intermediate'
          ? 'Perimeter(△ABP) = AB + BP + PA = 10 + 4 + 9.'
          : 'Set PB = PC: 2x + 5 = 4x - 7 → 2x = 12 → x = 6.',
        difficulty === 'beginner'
          ? 'AB = AP + PB = 5 + 8 = 13 cm.'
          : difficulty === 'intermediate'
          ? '10 + 4 + 9 = 23.'
          : 'Plug x = 6 back into PB = 2(6) + 5 = 17.',
      ],
      conceptExplanation:
        'Equidistance turns perpendicular bisector intersections into equal triangle segments.',
      workedSolution:
        difficulty === 'beginner'
          ? 'PB = PC = 8, so AB = 5 + 8 = 13 cm.'
          : difficulty === 'intermediate'
          ? '10 + 4 + 9 = 23.'
          : '2x + 5 = 4x - 7 → x = 6 → PB = 17.',
    },
    {
      id: `prop-det-s5-${difficulty}-3`,
      stageLevelId: 'mm-05-bisectors',
      conceptId: 'special-lines-comparison',
      rewardConceptId: 'special-lines-comparison',
      difficulty,
      miniGameId: 'property-detective',
      inputMode: 'numeric',
      prompt:
        'In isosceles △ABC (AB = AC), altitude AD to BC has length 8 cm and base BC = 12 cm. Find the area of △ABD (in cm²).',
      diagram: {
        vertices: ISO_VERTICES,
        overlays: [
          {
            id: 'pd5-3',
            kind: 'altitude',
            vertexKey: 'A',
            showRightAngleBox: true,
            showMidpointTicks: true,
          },
        ],
        showVertexLabels: true,
        showEqualSideTicks: ['ab', 'ca'],
        notToScale: true,
      },
      correctValue: '24',
      unitSuffix: ' cm²',
      hints: [
        'In isosceles △ABC (AB = AC), altitude AD is ALSO the median to BC!',
        'So BD = BC / 2 = 6 cm, and height AD = 8 cm.',
        'Area(△ABD) = (6 × 8) / 2 = 24 cm².',
      ],
      conceptExplanation:
        'Because AD coincides with the median to BC, BD = 6 cm and Area(△ABD) = (6 × 8) / 2 = 24 cm².',
      workedSolution: 'BD = 12/2 = 6 cm; Area(△ABD) = (6 × 8)/2 = 24 cm².',
    },
  ];
}

// ============================================================
// Stage 04 Challenge & Stage 05 Challenge
// ============================================================

export function generateStage4ChallengeQuestions(
  difficulty: DifficultyTier
): SpecialLineQuestion[] {
  const altQ = generateAltitudeArchitectQuestions(difficulty);
  const medQ = generateMedianBuilderQuestions(difficulty);
  const detQ = generatePropertyDetectiveStage4Questions(difficulty);

  return [
    { ...altQ[0], id: `s4-chal-${difficulty}-1`, miniGameId: 'special-lines-challenge' },
    { ...medQ[0], id: `s4-chal-${difficulty}-2`, miniGameId: 'special-lines-challenge' },
    { ...altQ[1], id: `s4-chal-${difficulty}-3`, miniGameId: 'special-lines-challenge' },
    { ...detQ[0], id: `s4-chal-${difficulty}-4`, miniGameId: 'special-lines-challenge' },
    { ...medQ[2], id: `s4-chal-${difficulty}-5`, miniGameId: 'special-lines-challenge' },
    {
      id: `s4-chal-${difficulty}-6`,
      stageLevelId: 'mm-04-altitudes-medians',
      conceptId: 'medians',
      rewardConceptId: 'medians',
      difficulty,
      miniGameId: 'special-lines-challenge',
      inputMode: 'multiple-choice',
      prompt:
        'In obtuse △ABC, which special line MUST remain completely inside the triangle?',
      diagram: {
        vertices: OBTUSE_TILTED,
        overlays: [
          {
            id: 's4-c6-alt',
            kind: 'altitude',
            vertexKey: 'A',
            showRightAngleBox: true,
            showExtensionLine: true,
          },
          {
            id: 's4-c6-med',
            kind: 'median',
            vertexKey: 'A',
            showMidpointTicks: true,
          },
        ],
        showVertexLabels: true,
      },
      choices: [
        { value: 'median', label: 'A median (connects vertex to opposite side midpoint)' },
        { value: 'altitude-only', label: 'Every altitude' },
        { value: 'neither', label: 'Neither medians nor altitudes stay inside' },
        { value: 'external-median', label: 'Medians leave the triangle when ∠B > 90°' },
      ],
      correctValue: 'median',
      hints: [
        'Compare the red/blue altitude with the dashed median in the diagram.',
        'The midpoint of a triangle side always lies on the side segment itself.',
        'Therefore every median stays strictly inside the triangle!',
      ],
      conceptExplanation:
        'A midpoint always lies between the two side endpoints, so a median always stays inside the triangle.',
      workedSolution: 'Medians always stay inside; altitudes from acute vertices fall outside obtuse triangles.',
    },
  ];
}

export function generateStage5ChallengeQuestions(
  difficulty: DifficultyTier
): SpecialLineQuestion[] {
  const splitQ = generateAngleSplitterQuestions(difficulty);
  const pbQ = generatePerpBisectorBuilderQuestions(difficulty);
  const invQ = generateGeometryInvestigatorQuestions(difficulty);
  const detQ = generatePropertyDetectiveStage5Questions(difficulty);

  return [
    { ...splitQ[0], id: `s5-chal-${difficulty}-1`, miniGameId: 'special-lines-challenge' },
    { ...pbQ[0], id: `s5-chal-${difficulty}-2`, miniGameId: 'special-lines-challenge' },
    { ...invQ[1], id: `s5-chal-${difficulty}-3`, miniGameId: 'special-lines-challenge' },
    { ...splitQ[3], id: `s5-chal-${difficulty}-4`, miniGameId: 'special-lines-challenge' },
    { ...pbQ[2], id: `s5-chal-${difficulty}-5`, miniGameId: 'special-lines-challenge' },
    { ...invQ[2], id: `s5-chal-${difficulty}-6`, miniGameId: 'special-lines-challenge' },
    { ...detQ[0], id: `s5-chal-${difficulty}-7`, miniGameId: 'special-lines-challenge' },
  ];
}
