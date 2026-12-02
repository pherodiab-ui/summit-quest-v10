import type {
  ConceptRegistryEntry,
  MisconceptionDefinition,
  MisconceptionId,
} from '../types/adaptive';
import type { DifficultyTier, GeometryConceptId } from '../types/activity';
import type { EducationalConceptId, EducationalDomain, SupportiveConceptId } from '../types/supportive';
import type { WorldId, WorldNodeProgress } from '../types/world';

const CORE_STAGES: { stageType: 'discover' | 'explore' | 'practice' | 'challenge'; label: string }[] = [
  { stageType: 'discover', label: 'Discover Lessons' },
  { stageType: 'explore', label: 'Explore Lab' },
  { stageType: 'practice', label: 'Practice Suite' },
  { stageType: 'challenge', label: 'Stage Challenge' },
];

const ALL_TIERS: DifficultyTier[] = ['beginner', 'intermediate', 'advanced'];

function entry(
  conceptId: GeometryConceptId,
  displayName: string,
  shortDescription: string,
  levelId: string,
  stageNumber: number,
  prerequisiteConceptIds: GeometryConceptId[] = [],
  options?: { isCoreAssessed?: boolean; generatorSupport?: boolean; isBoss?: boolean }
): ConceptRegistryEntry {
  return {
    conceptId,
    displayName,
    shortDescription,
    worldId: 'math-mountain',
    levelId,
    stageNumber,
    prerequisiteConceptIds,
    availableActivities: options?.isBoss
      ? [
          { stageType: 'discover', label: 'Summit Synthesis Review' },
          { stageType: 'explore', label: 'Summit Exploration Lab' },
          { stageType: 'boss-battle', label: 'Summit Warden Boss' },
        ]
      : CORE_STAGES,
    supportedDifficulties: ALL_TIERS,
    generatorSupport: options?.generatorSupport ?? !options?.isBoss,
    isCoreAssessed: options?.isCoreAssessed ?? true,
  };
}

/**
 * Authoritative registry of all 85 Math Mountain Grade 8 Geometry concepts (Stages 01–12).
 * Every stable concept identifier from Phase 5A–8 is preserved verbatim so no prior
 * mastery records or achievements are discarded or split.
 */
export const CONCEPT_REGISTRY: Record<GeometryConceptId, ConceptRegistryEntry> = {
  // Stage 01: mm-01-angles
  'points-lines-rays': entry(
    'points-lines-rays',
    'Points, Lines & Rays',
    'Distinguish endpoints, infinite lines, segments, and directional rays.',
    'mm-01-angles',
    1
  ),
  'parallel-perpendicular': entry(
    'parallel-perpendicular',
    'Parallel & Perpendicular Lines',
    'Recognize lines that stay equidistant versus lines meeting at 90°.',
    'mm-01-angles',
    1,
    ['points-lines-rays']
  ),
  'vertices-and-angles': entry(
    'vertices-and-angles',
    'Vertices & Angle Measure',
    'Read angle vertex labels and measure turns in degrees.',
    'mm-01-angles',
    1,
    ['points-lines-rays']
  ),
  'angle-types': entry(
    'angle-types',
    'Acute, Right, Obtuse & Reflex Angles',
    'Classify angles accurately against 90°, 180°, and 360° boundaries.',
    'mm-01-angles',
    1,
    ['vertices-and-angles']
  ),
  'complementary-angles': entry(
    'complementary-angles',
    'Complementary Angles (90°)',
    'Find unknown partners in angle pairs that sum to 90°.',
    'mm-01-angles',
    1,
    ['angle-types']
  ),
  'supplementary-angles': entry(
    'supplementary-angles',
    'Supplementary Angles (180°)',
    'Solve straight-line and supplementary pairs summing to 180°.',
    'mm-01-angles',
    1,
    ['angle-types']
  ),
  'vertically-opposite-angles': entry(
    'vertically-opposite-angles',
    'Vertically Opposite Angles',
    'Use equal opposite angles formed by two intersecting lines.',
    'mm-01-angles',
    1,
    ['supplementary-angles']
  ),
  'adjacent-angles': entry(
    'adjacent-angles',
    'Adjacent Angles',
    'Add or subtract adjacent angles sharing a vertex and interior ray.',
    'mm-01-angles',
    1,
    ['vertices-and-angles']
  ),
  'angles-around-point': entry(
    'angles-around-point',
    'Angles Around a Point (360°)',
    'Compute missing angles inside a complete 360° rotation.',
    'mm-01-angles',
    1,
    ['supplementary-angles']
  ),
  'corresponding-angles': entry(
    'corresponding-angles',
    'Corresponding Angles (F-Pattern)',
    'Identify equal matching-corner angles along parallel lines.',
    'mm-01-angles',
    1,
    ['parallel-perpendicular', 'supplementary-angles']
  ),
  'alternate-interior-angles': entry(
    'alternate-interior-angles',
    'Alternate Interior Angles (Z-Pattern)',
    'Solve equal Z-pattern interior angles between parallel lines.',
    'mm-01-angles',
    1,
    ['parallel-perpendicular', 'vertically-opposite-angles']
  ),
  'co-interior-angles': entry(
    'co-interior-angles',
    'Co-Interior Angles (C-Pattern)',
    'Use C-pattern same-side interior angles summing to 180°.',
    'mm-01-angles',
    1,
    ['parallel-perpendicular', 'supplementary-angles']
  ),

  // Stage 02: mm-02-triangle-classification
  'triangle-terminology': entry(
    'triangle-terminology',
    'Triangle Sides & Markings',
    'Interpret tick marks, right-angle boxes, and vertex conventions.',
    'mm-02-triangle-classification',
    2,
    ['angle-types']
  ),
  'equilateral-triangles': entry(
    'equilateral-triangles',
    'Equilateral Triangles',
    'Identify three equal sides (and equal 60° angles) across orientations.',
    'mm-02-triangle-classification',
    2,
    ['triangle-terminology']
  ),
  'isosceles-triangles': entry(
    'isosceles-triangles',
    'Isosceles Triangles',
    'Recognize triangles with two equal sides (and equilateral special cases).',
    'mm-02-triangle-classification',
    2,
    ['triangle-terminology']
  ),
  'scalene-triangles': entry(
    'scalene-triangles',
    'Scalene Triangles',
    'Classify triangles with three distinct side lengths.',
    'mm-02-triangle-classification',
    2,
    ['triangle-terminology']
  ),
  'acute-triangles': entry(
    'acute-triangles',
    'Acute Triangles',
    'Verify that all three interior angles measure strictly less than 90°.',
    'mm-02-triangle-classification',
    2,
    ['angle-types', 'triangle-terminology']
  ),
  'right-triangles': entry(
    'right-triangles',
    'Right Triangles',
    'Locate the 90° angle regardless of triangle rotation or orientation.',
    'mm-02-triangle-classification',
    2,
    ['angle-types', 'triangle-terminology']
  ),
  'obtuse-triangles': entry(
    'obtuse-triangles',
    'Obtuse Triangles',
    'Identify triangles containing one interior angle greater than 90°.',
    'mm-02-triangle-classification',
    2,
    ['angle-types', 'triangle-terminology']
  ),
  'triangle-double-classification': entry(
    'triangle-double-classification',
    'Combined Side & Angle Classification',
    'Pair side and angle types (e.g., Right Isosceles) and rule out impossible pairs.',
    'mm-02-triangle-classification',
    2,
    ['isosceles-triangles', 'right-triangles']
  ),
  'triangle-invariance': entry(
    'triangle-invariance',
    'Transform Invariance',
    'Recognize triangle type remains unchanged under rotation, reflection, or uniform scaling.',
    'mm-02-triangle-classification',
    2,
    ['triangle-double-classification']
  ),
  'triangle-detective': entry(
    'triangle-detective',
    'Triangle Classification Reasoning',
    'Decide when markings are sufficient versus insufficient to classify.',
    'mm-02-triangle-classification',
    2,
    ['triangle-double-classification']
  ),

  // Stage 03: mm-03-triangle-properties
  'interior-angle-sum': entry(
    'interior-angle-sum',
    'Interior Angle Sum (180°)',
    'Solve numeric and algebraic interior angles summing to 180°.',
    'mm-03-triangle-properties',
    3,
    ['supplementary-angles', 'alternate-interior-angles']
  ),
  'exterior-angle-theorem': entry(
    'exterior-angle-theorem',
    'Exterior Angle Theorem',
    'Relate an exterior angle to the sum of the two remote interior angles.',
    'mm-03-triangle-properties',
    3,
    ['interior-angle-sum', 'supplementary-angles']
  ),
  'isosceles-properties': entry(
    'isosceles-properties',
    'Isosceles Base Angles & Converse',
    'Connect equal sides to equal opposite base angles.',
    'mm-03-triangle-properties',
    3,
    ['isosceles-triangles', 'interior-angle-sum']
  ),
  'equilateral-properties': entry(
    'equilateral-properties',
    'Equilateral 60° Property',
    'Deduce 60° angles in equilateral triangles and rotated diagrams.',
    'mm-03-triangle-properties',
    3,
    ['equilateral-triangles', 'interior-angle-sum']
  ),
  'triangle-inequality': entry(
    'triangle-inequality',
    'Triangle Inequality Theorem',
    'Verify a + b > c and solve valid third-side intervals.',
    'mm-03-triangle-properties',
    3,
    ['triangle-terminology']
  ),
  'side-angle-relationships': entry(
    'side-angle-relationships',
    'Side–Angle Ordering',
    'Order triangle sides from opposite angles (and detect equal ties).',
    'mm-03-triangle-properties',
    3,
    ['interior-angle-sum']
  ),
  'combined-triangle-reasoning': entry(
    'combined-triangle-reasoning',
    'Multi-Step Triangle Reasoning',
    'Combine parallel lines, exterior angles, and isosceles facts.',
    'mm-03-triangle-properties',
    3,
    ['exterior-angle-theorem', 'isosceles-properties']
  ),

  // Stage 04: mm-04-altitudes-medians
  altitudes: entry(
    'altitudes',
    'Triangle Altitudes (Height)',
    'Construct perpendicular height segments inside, on legs, or outside obtuse triangles.',
    'mm-04-altitudes-medians',
    4,
    ['parallel-perpendicular', 'obtuse-triangles']
  ),
  medians: entry(
    'medians',
    'Triangle Medians & Equal Area',
    'Connect a vertex to the opposite midpoint and split triangle area in half.',
    'mm-04-altitudes-medians',
    4,
    ['triangle-terminology']
  ),

  // Stage 05: mm-05-bisectors
  'angle-bisectors': entry(
    'angle-bisectors',
    'Angle Bisectors',
    'Split an interior angle cleanly into two equal angles.',
    'mm-05-bisectors',
    5,
    ['interior-angle-sum']
  ),
  'perpendicular-bisectors': entry(
    'perpendicular-bisectors',
    'Perpendicular Bisectors & Equidistance',
    'Find the line bisecting a segment at 90°, equidistant from both endpoints.',
    'mm-05-bisectors',
    5,
    ['altitudes', 'medians']
  ),
  'special-lines-comparison': entry(
    'special-lines-comparison',
    'Comparing Special Triangle Lines',
    'Distinguish altitudes, medians, angle bisectors, and perpendicular bisectors.',
    'mm-05-bisectors',
    5,
    ['angle-bisectors', 'perpendicular-bisectors']
  ),

  // Stage 06: mm-06-triangle-centers
  centroid: entry(
    'centroid',
    'Centroid (2:1 Median Point)',
    'Find the balance point of medians and compute 2:1 segment ratios.',
    'mm-06-triangle-centers',
    6,
    ['medians']
  ),
  orthocenter: entry(
    'orthocenter',
    'Orthocenter (Altitude Intersection)',
    'Locate altitude concurrency inside acute, at right vertex, or outside obtuse triangles.',
    'mm-06-triangle-centers',
    6,
    ['altitudes']
  ),
  circumcenter: entry(
    'circumcenter',
    'Circumcenter & Circumcircle',
    'Construct perpendicular bisector concurrency equidistant from all 3 vertices.',
    'mm-06-triangle-centers',
    6,
    ['perpendicular-bisectors']
  ),
  incenter: entry(
    'incenter',
    'Incenter & Incircle',
    'Construct angle bisector concurrency equidistant from all 3 triangle sides.',
    'mm-06-triangle-centers',
    6,
    ['angle-bisectors']
  ),
  'triangle-centers-comparison': entry(
    'triangle-centers-comparison',
    'Four Triangle Centers Comparison',
    'Match each center to its defining lines, circle, and inside/outside location.',
    'mm-06-triangle-centers',
    6,
    ['centroid', 'orthocenter', 'circumcenter', 'incenter']
  ),
  'euler-line': entry(
    'euler-line',
    'Euler Line (O–G–H)',
    'Apply collinearity of circumcenter, centroid, and orthocenter (HG = 2 GO).',
    'mm-06-triangle-centers',
    6,
    ['centroid', 'orthocenter', 'circumcenter']
  ),

  // Stage 07: mm-07-congruence
  'congruence-definition': entry(
    'congruence-definition',
    'Triangle Congruence Foundations',
    'Verify identical size and shape across translations, rotations, and reflections.',
    'mm-07-congruence',
    7,
    ['triangle-invariance']
  ),
  'rigid-transformations': entry(
    'rigid-transformations',
    'Rigid Transformations',
    'Align congruent triangles via translation, rotation, and reflection.',
    'mm-07-congruence',
    7,
    ['congruence-definition']
  ),
  'vertex-correspondence': entry(
    'vertex-correspondence',
    'Ordered Vertex Correspondence',
    'Match exact vertices in congruence statements such as △ABC ≅ △DEF.',
    'mm-07-congruence',
    7,
    ['congruence-definition']
  ),
  'congruence-sss': entry(
    'congruence-sss',
    'SSS Congruence',
    'Establish triangle congruence from three corresponding equal sides.',
    'mm-07-congruence',
    7,
    ['vertex-correspondence']
  ),
  'congruence-sas': entry(
    'congruence-sas',
    'SAS Congruence (Included Angle)',
    'Confirm the equal angle sits strictly between the two equal sides.',
    'mm-07-congruence',
    7,
    ['vertex-correspondence']
  ),
  'congruence-asa': entry(
    'congruence-asa',
    'ASA Congruence',
    'Establish congruence from two angles and their included side.',
    'mm-07-congruence',
    7,
    ['vertex-correspondence']
  ),
  'congruence-aas': entry(
    'congruence-aas',
    'AAS Congruence',
    'Establish congruence from two angles and a corresponding non-included side.',
    'mm-07-congruence',
    7,
    ['congruence-asa', 'interior-angle-sum']
  ),
  'congruence-rhs': entry(
    'congruence-rhs',
    'RHS / HL Right-Triangle Congruence',
    'Verify right angle, hypotenuse, and one corresponding leg.',
    'mm-07-congruence',
    7,
    ['right-triangles', 'vertex-correspondence']
  ),
  'insufficient-congruence': entry(
    'insufficient-congruence',
    'Why SSA & AAA Are Insufficient',
    'Recognize non-unique SSA triangles and same-angle scaled AAA triangles.',
    'mm-07-congruence',
    7,
    ['congruence-sas']
  ),
  'cpctc-reasoning': entry(
    'cpctc-reasoning',
    'CPCTC Deductions',
    'Find unknown sides and angles using corresponding parts of congruent triangles.',
    'mm-07-congruence',
    7,
    ['congruence-sss', 'congruence-sas', 'congruence-asa']
  ),

  // Stage 08: mm-08-similarity
  'similarity-definition': entry(
    'similarity-definition',
    'Similarity & Uniform Dilation',
    'Distinguish uniform scaling from non-uniform stretching.',
    'mm-08-similarity',
    8,
    ['congruence-definition']
  ),
  'scale-factor': entry(
    'scale-factor',
    'Scale Factor (k)',
    'Compute enlargement and reduction scale factors cleanly in order.',
    'mm-08-similarity',
    8,
    ['similarity-definition']
  ),
  'aa-similarity': entry(
    'aa-similarity',
    'AA Similarity',
    'Prove similarity from two pairs of equal corresponding angles.',
    'mm-08-similarity',
    8,
    ['interior-angle-sum', 'insufficient-congruence']
  ),
  'sas-similarity': entry(
    'sas-similarity',
    'SAS Similarity',
    'Verify equal included angles and proportional adjacent side pairs.',
    'mm-08-similarity',
    8,
    ['scale-factor', 'congruence-sas']
  ),
  'sss-similarity': entry(
    'sss-similarity',
    'SSS Similarity',
    'Check that all three pairs of corresponding sides share one ratio.',
    'mm-08-similarity',
    8,
    ['scale-factor']
  ),
  'corresponding-proportions': entry(
    'corresponding-proportions',
    'Corresponding Side Proportions',
    'Solve unknown side lengths cleanly from matched similarity proportions.',
    'mm-08-similarity',
    8,
    ['aa-similarity', 'scale-factor']
  ),
  'parallel-line-proportionality': entry(
    'parallel-line-proportionality',
    'Parallel-Line Triangle Splits',
    'Use DE ∥ BC to split triangle sides proportionally.',
    'mm-08-similarity',
    8,
    ['corresponding-angles', 'aa-similarity']
  ),
  'indirect-measurement': entry(
    'indirect-measurement',
    'Indirect Shadow & Mirror Measurement',
    'Find inaccessible heights using similar right-triangle ratios.',
    'mm-08-similarity',
    8,
    ['corresponding-proportions']
  ),
  'area-scaling': entry(
    'area-scaling',
    'Perimeter (k) vs Area (k²) Scaling',
    'Apply linear scaling to perimeters and squared scaling to areas.',
    'mm-08-similarity',
    8,
    ['scale-factor']
  ),
  'similarity-reasoning': entry(
    'similarity-reasoning',
    'Combined Similarity Reasoning',
    'Connect similarity criteria with indirect measurement and scaling.',
    'mm-08-similarity',
    8,
    ['aa-similarity', 'area-scaling']
  ),

  // Stage 09: mm-09-pythagorean
  'right-triangle-terminology': entry(
    'right-triangle-terminology',
    'Hypotenuse & Right-Triangle Legs',
    'Locate the hypotenuse opposite 90° regardless of orientation.',
    'mm-09-pythagorean',
    9,
    ['right-triangles']
  ),
  'pythagorean-theorem': entry(
    'pythagorean-theorem',
    'Pythagorean Theorem (a² + b² = c²)',
    'Connect square areas on the legs to the square area on the hypotenuse.',
    'mm-09-pythagorean',
    9,
    ['right-triangle-terminology']
  ),
  'missing-hypotenuse': entry(
    'missing-hypotenuse',
    'Solving Missing Hypotenuse',
    'Compute exact integer or simplified radical hypotenuses from two legs.',
    'mm-09-pythagorean',
    9,
    ['pythagorean-theorem']
  ),
  'missing-leg': entry(
    'missing-leg',
    'Solving Missing Leg',
    'Rearrange c² − a² = b² when the hypotenuse and one leg are known.',
    'mm-09-pythagorean',
    9,
    ['missing-hypotenuse']
  ),
  'pythagorean-converse': entry(
    'pythagorean-converse',
    'Pythagorean Converse Test',
    'Determine if three side lengths form a valid right triangle.',
    'mm-09-pythagorean',
    9,
    ['pythagorean-theorem', 'triangle-inequality']
  ),
  'squared-length-classification': entry(
    'squared-length-classification',
    'Acute / Right / Obtuse by Side Squares',
    'Compare a² + b² against c² for acute (>), right (=), or obtuse (<) triangles.',
    'mm-09-pythagorean',
    9,
    ['pythagorean-converse']
  ),
  'pythagorean-triples': entry(
    'pythagorean-triples',
    'Pythagorean Triples & Scaled Families',
    'Recognize and scale integer triples like (3,4,5), (5,12,13), and (8,15,17).',
    'mm-09-pythagorean',
    9,
    ['pythagorean-theorem']
  ),
  'pythagorean-applications': entry(
    'pythagorean-applications',
    'Coordinate Distance & Real-World Right Triangles',
    'Calculate horizontal/vertical coordinate distances and diagonal lengths.',
    'mm-09-pythagorean',
    9,
    ['missing-hypotenuse', 'missing-leg']
  ),

  // Stage 10: mm-10-quadrilaterals
  'quadrilateral-basics': entry(
    'quadrilateral-basics',
    'Quadrilateral Sum (360°) & Simple Shapes',
    'Solve 360° interior angles and distinguish simple polygons from bowties.',
    'mm-10-quadrilaterals',
    10,
    ['interior-angle-sum']
  ),
  parallelograms: entry(
    'parallelograms',
    'Parallelograms',
    'Use opposite parallel/equal sides, opposite equal angles, and bisecting diagonals.',
    'mm-10-quadrilaterals',
    10,
    ['quadrilateral-basics', 'alternate-interior-angles']
  ),
  rectangles: entry(
    'rectangles',
    'Rectangles',
    'Identify four 90° angles and equal bisecting diagonals.',
    'mm-10-quadrilaterals',
    10,
    ['parallelograms']
  ),
  rhombuses: entry(
    'rhombuses',
    'Rhombuses',
    'Apply four equal sides and perpendicular bisecting diagonals.',
    'mm-10-quadrilaterals',
    10,
    ['parallelograms', 'pythagorean-theorem']
  ),
  squares: entry(
    'squares',
    'Squares (Rectangle ∩ Rhombus)',
    'Combine equal sides, 90° angles, and equal perpendicular diagonals.',
    'mm-10-quadrilaterals',
    10,
    ['rectangles', 'rhombuses']
  ),
  trapezoids: entry(
    'trapezoids',
    'Trapezoids (Inclusive) & Isosceles Trapezoids',
    'Apply at least one pair of parallel sides and co-interior leg pairs.',
    'mm-10-quadrilaterals',
    10,
    ['quadrilateral-basics', 'co-interior-angles']
  ),
  kites: entry(
    'kites',
    'Kites',
    'Use two pairs of adjacent equal sides and perpendicular diagonals (main diagonal bisects).',
    'mm-10-quadrilaterals',
    10,
    ['quadrilateral-basics', 'isosceles-properties']
  ),
  'quadrilateral-hierarchy': entry(
    'quadrilateral-hierarchy',
    'Inclusive Quadrilateral Hierarchy',
    'Evaluate "All / Some / Never" family relationships accurately.',
    'mm-10-quadrilaterals',
    10,
    ['squares', 'trapezoids', 'kites']
  ),
  'quadrilateral-area-perimeter': entry(
    'quadrilateral-area-perimeter',
    'Quadrilateral Area & Perimeter',
    'Separate perpendicular height from slanted side and compute diagonal areas.',
    'mm-10-quadrilaterals',
    10,
    ['parallelograms', 'trapezoids', 'altitudes']
  ),

  // Stage 11: mm-11-proofs
  'proof-structure': entry(
    'proof-structure',
    'Two-Column Proof Structure & Logical Order',
    'Pair statements with valid theorems, cite premises, and avoid visual-only guesses.',
    'mm-11-proofs',
    11,
    ['vertex-correspondence']
  ),
  'angle-theorem-proofs': entry(
    'angle-theorem-proofs',
    'Angle & Parallel-Line Proofs',
    'Sequence deductive steps proving vertical, linear-pair, and triangle sum theorems.',
    'mm-11-proofs',
    11,
    ['proof-structure', 'interior-angle-sum']
  ),
  'triangle-proofs': entry(
    'triangle-proofs',
    'Triangle Property Proofs',
    'Prove exterior angle and isosceles triangle relationships deductively.',
    'mm-11-proofs',
    11,
    ['angle-theorem-proofs', 'isosceles-properties']
  ),
  'congruence-proofs': entry(
    'congruence-proofs',
    'Triangle Congruence & CPCTC Proofs',
    'Construct full multi-step SSS, SAS, ASA, AAS, and CPCTC deductions.',
    'mm-11-proofs',
    11,
    ['proof-structure', 'cpctc-reasoning']
  ),
  'similarity-proofs': entry(
    'similarity-proofs',
    'Triangle Similarity & Proportion Proofs',
    'Prove AA/SAS similarity and deduce equal ratios cleanly.',
    'mm-11-proofs',
    11,
    ['proof-structure', 'aa-similarity']
  ),
  'quadrilateral-proofs': entry(
    'quadrilateral-proofs',
    'Quadrilateral Property Proofs',
    'Prove parallelogram, rectangle, and rhombus properties using congruent triangles.',
    'mm-11-proofs',
    11,
    ['congruence-proofs', 'quadrilateral-hierarchy']
  ),
  'pythagorean-proofs': entry(
    'pythagorean-proofs',
    'Pythagorean Reasoning Proofs',
    'Justify right-triangle converse and perpendicular relationships deductively.',
    'mm-11-proofs',
    11,
    ['proof-structure', 'pythagorean-converse']
  ),

  // Stage 12: mm-12-summit-boss
  'summit-synthesis': entry(
    'summit-synthesis',
    'Summit Geometry Synthesis',
    'Integrate angle theorems, triangle properties, congruence, similarity, Pythagoras, quadrilaterals, and proof.',
    'mm-12-summit-boss',
    12,
    ['congruence-proofs', 'similarity-proofs', 'quadrilateral-proofs'],
    { isCoreAssessed: true, generatorSupport: false, isBoss: true }
  ),
};

export const ALL_CONCEPT_IDS: GeometryConceptId[] = Object.keys(
  CONCEPT_REGISTRY
) as GeometryConceptId[];

function supportiveEntry(
  conceptId: SupportiveConceptId,
  domain: Exclude<EducationalDomain, 'geometry'>,
  worldId: Exclude<WorldId, 'math-mountain'>,
  displayName: string,
  shortDescription: string,
  levelId: string,
  stageNumber: number,
  prerequisiteConceptIds: SupportiveConceptId[] = [],
  options?: { isBoss?: boolean }
): ConceptRegistryEntry {
  return {
    conceptId,
    domain,
    displayName,
    shortDescription,
    worldId,
    levelId,
    stageNumber,
    prerequisiteConceptIds,
    availableActivities: options?.isBoss
      ? [
          { stageType: 'discover', label: 'Capstone Review' },
          { stageType: 'explore', label: 'Interactive Capstone Lab' },
          { stageType: 'boss-battle', label: 'World Capstone Encounter' },
        ]
      : CORE_STAGES,
    supportedDifficulties: ALL_TIERS,
    generatorSupport: true,
    isCoreAssessed: true,
  };
}

export const SUPPORTIVE_CONCEPT_REGISTRY: Record<SupportiveConceptId, ConceptRegistryEntry> = {
  // World 1: Sound Island (10 concepts)
  'syllable-segmentation': supportiveEntry(
    'syllable-segmentation',
    'phonics',
    'sound-island',
    'Syllable Segmentation',
    'Break multisyllabic words into spoken beats cleanly distinct from phoneme counts.',
    'si-01-syllables',
    1
  ),
  'stress-syllable-patterns': supportiveEntry(
    'stress-syllable-patterns',
    'phonics',
    'sound-island',
    'Syllable Stress & Word Structure',
    'Identify primary stressed syllables and open/closed syllable divisions.',
    'si-01-syllables',
    1,
    ['syllable-segmentation']
  ),
  'vowel-team-patterns': supportiveEntry(
    'vowel-team-patterns',
    'phonics',
    'sound-island',
    'Vowel Teams & Long Vowels',
    'Recognize common English vowel pairs while respecting regional pronunciation differences.',
    'si-02-phoneme-patterns',
    2,
    ['syllable-segmentation']
  ),
  'consonant-blends-digraphs': supportiveEntry(
    'consonant-blends-digraphs',
    'phonics',
    'sound-island',
    'Consonant Blends & Digraphs',
    'Contrast multi-sound consonant clusters (bl, str) with single-sound digraphs (sh, ch, th).',
    'si-02-phoneme-patterns',
    2,
    ['syllable-segmentation']
  ),
  'rhyme-discrimination': supportiveEntry(
    'rhyme-discrimination',
    'phonics',
    'sound-island',
    'Spoken Rhyme Discrimination',
    'Match words by shared spoken ending sounds rather than spelling endings alone.',
    'si-03-rhymes-blends',
    3,
    ['vowel-team-patterns']
  ),
  'sound-letter-correspondence': supportiveEntry(
    'sound-letter-correspondence',
    'phonics',
    'sound-island',
    'Sound-to-Grapheme Mapping',
    'Connect speech sounds to valid single letters and multi-letter graphemes.',
    'si-03-rhymes-blends',
    3,
    ['consonant-blends-digraphs']
  ),
  'phoneme-blending': supportiveEntry(
    'phoneme-blending',
    'phonics',
    'sound-island',
    'Phoneme Blending',
    'Combine individual speech sound units into complete spoken and written words.',
    'si-04-phoneme-manipulation',
    4,
    ['sound-letter-correspondence']
  ),
  'phoneme-segmentation': supportiveEntry(
    'phoneme-segmentation',
    'phonics',
    'sound-island',
    'Phoneme Segmentation',
    'Split words into exact constituent speech sounds rather than letter counts.',
    'si-04-phoneme-manipulation',
    4,
    ['phoneme-blending']
  ),
  'initial-final-phonemes': supportiveEntry(
    'initial-final-phonemes',
    'phonics',
    'sound-island',
    'Initial & Final Phonemes',
    'Identify opening and closing speech sounds including multi-letter graphemes.',
    'si-04-phoneme-manipulation',
    4,
    ['consonant-blends-digraphs']
  ),
  'acoustic-summit-synthesis': supportiveEntry(
    'acoustic-summit-synthesis',
    'phonics',
    'sound-island',
    'Sound Island Synthesis',
    'Combine syllables, rhymes, sound-letter patterns, blending, and segmentation.',
    'si-05-acoustic-summit',
    5,
    ['rhyme-discrimination', 'phoneme-segmentation'],
    { isBoss: true }
  ),

  // World 2: Word Forest (9 concepts)
  'greek-latin-roots': supportiveEntry(
    'greek-latin-roots',
    'literacy',
    'word-forest',
    'Greek & Latin Roots',
    'Decode Grade 8 academic, science, and everyday words using core root morphemes.',
    'wf-01-geometry-roots',
    1
  ),
  'affixes-prefixes-suffixes': supportiveEntry(
    'affixes-prefixes-suffixes',
    'literacy',
    'word-forest',
    'Prefixes & Suffixes',
    'Understand how prefixes and suffixes shift base meanings and parts of speech.',
    'wf-01-geometry-roots',
    1,
    ['greek-latin-roots']
  ),
  'compound-word-structure': supportiveEntry(
    'compound-word-structure',
    'literacy',
    'word-forest',
    'Compound Word Structure',
    'Build and interpret closed and meaningful compound words across contexts.',
    'wf-02-fluency-trails',
    2,
    ['greek-latin-roots']
  ),
  'context-vocabulary': supportiveEntry(
    'context-vocabulary',
    'literacy',
    'word-forest',
    'Contextual Vocabulary',
    'Infer precise meanings of Grade 8 words using surrounding sentence clues.',
    'wf-02-fluency-trails',
    2,
    ['affixes-prefixes-suffixes']
  ),
  'english-spelling-patterns': supportiveEntry(
    'english-spelling-patterns',
    'literacy',
    'word-forest',
    'English Spelling Patterns',
    'Apply structured spelling rules including suffix doubling, silent-e, and US/UK variants.',
    'wf-03-spelling-patterns',
    3,
    ['affixes-prefixes-suffixes']
  ),
  'orthographic-repair': supportiveEntry(
    'orthographic-repair',
    'literacy',
    'word-forest',
    'Sentence Spelling & Word Repair',
    'Locate and correct misspelled words or wrong word forms inside realistic sentences.',
    'wf-03-spelling-patterns',
    3,
    ['english-spelling-patterns']
  ),
  'homophones-usage': supportiveEntry(
    'homophones-usage',
    'literacy',
    'word-forest',
    'Contextual Homophones',
    'Select the correct sound-alike word based on grammar and sentence meaning.',
    'wf-04-homophones-context',
    4,
    ['context-vocabulary']
  ),
  'synonyms-antonyms-nuance': supportiveEntry(
    'synonyms-antonyms-nuance',
    'literacy',
    'word-forest',
    'Synonyms & Antonyms in Context',
    'Match context-appropriate synonyms and antonyms without over-generalizing swaps.',
    'wf-04-homophones-context',
    4,
    ['context-vocabulary']
  ),
  'lexicon-synthesis': supportiveEntry(
    'lexicon-synthesis',
    'literacy',
    'word-forest',
    'Word Forest Lexicon Synthesis',
    'Integrate morphology, spelling rules, homophones, and contextual vocabulary.',
    'wf-05-lexicon-guardian',
    5,
    ['orthographic-repair', 'homophones-usage'],
    { isBoss: true }
  ),

  // World 3: Memory Valley (9 concepts)
  'spatial-position-recall': supportiveEntry(
    'spatial-position-recall',
    'memory',
    'memory-valley',
    'Spatial Grid Recall',
    'Recall target positions on an accessible grid at a student-controlled pace.',
    'mv-01-spatial-grid',
    1
  ),
  'visual-pair-matching': supportiveEntry(
    'visual-pair-matching',
    'memory',
    'memory-valley',
    'Visual & Symbol Pair Matching',
    'Track and match previously observed pairs of symbols, terms, and shapes.',
    'mv-01-spatial-grid',
    1
  ),
  'sequence-order-recall': supportiveEntry(
    'sequence-order-recall',
    'memory',
    'memory-valley',
    'Ordered Sequence Reconstruction',
    'Rebuild ordered steps or item sequences after self-paced observation.',
    'mv-02-rule-sequence',
    2,
    ['spatial-position-recall']
  ),
  'verbal-list-recall': supportiveEntry(
    'verbal-list-recall',
    'memory',
    'memory-valley',
    'Verbal Basket Recognition',
    'Recognize and recall presented word sets accurately from similar distractors.',
    'mv-02-rule-sequence',
    2,
    ['visual-pair-matching']
  ),
  'pattern-reproduction': supportiveEntry(
    'pattern-reproduction',
    'memory',
    'memory-valley',
    'Pattern Reproduction',
    'Observe and extend or reproduce structured visual and numerical patterns.',
    'mv-03-pattern-matching',
    3,
    ['sequence-order-recall']
  ),
  'change-detection-recall': supportiveEntry(
    'change-detection-recall',
    'memory',
    'memory-valley',
    'Detail Change Detection',
    'Compare two presentations to spot which item, order, or position shifted.',
    'mv-03-pattern-matching',
    3,
    ['visual-pair-matching']
  ),
  'semantic-chunking-strategy': supportiveEntry(
    'semantic-chunking-strategy',
    'memory',
    'memory-valley',
    'Semantic Chunking Strategy',
    'Group items into meaningful categories to make multi-item recall easier.',
    'mv-04-chunking-recall',
    4,
    ['verbal-list-recall']
  ),
  'narrative-order-memory': supportiveEntry(
    'narrative-order-memory',
    'memory',
    'memory-valley',
    'Story Event Order Recall',
    'Recall and reorder short story events using beginning-middle-end anchors.',
    'mv-04-chunking-recall',
    4,
    ['sequence-order-recall']
  ),
  'memory-citadel-synthesis': supportiveEntry(
    'memory-citadel-synthesis',
    'memory',
    'memory-valley',
    'Memory Valley Synthesis',
    'Apply spatial recall, grouping, pattern reproduction, and order reconstruction together.',
    'mv-05-memory-citadel',
    5,
    ['semantic-chunking-strategy', 'change-detection-recall'],
    { isBoss: true }
  ),

  // World 4: Story Kingdom (10 concepts)
  'literal-detail-location': supportiveEntry(
    'literal-detail-location',
    'comprehension',
    'story-kingdom',
    'Literal Detail Location',
    'Locate explicit measurements, names, and stated facts directly in the passage.',
    'sk-01-word-problem-map',
    1
  ),
  'passage-evidence-mapping': supportiveEntry(
    'passage-evidence-mapping',
    'comprehension',
    'story-kingdom',
    'Supporting Text Evidence',
    'Select exact sentences or details that prove a claim from the text.',
    'sk-01-word-problem-map',
    1,
    ['literal-detail-location']
  ),
  'main-idea-identification': supportiveEntry(
    'main-idea-identification',
    'comprehension',
    'story-kingdom',
    'Main Idea Identification',
    'Identify the overarching message of a passage rather than a single isolated detail.',
    'sk-02-main-idea-details',
    2,
    ['literal-detail-location']
  ),
  'chronological-sequencing': supportiveEntry(
    'chronological-sequencing',
    'comprehension',
    'story-kingdom',
    'Chronological Event Sequencing',
    'Order story and informational events logically using explicit time cues.',
    'sk-02-main-idea-details',
    2,
    ['literal-detail-location']
  ),
  'textual-inference': supportiveEntry(
    'textual-inference',
    'comprehension',
    'story-kingdom',
    'Evidence-Based Inference',
    'Combine passage clues and stated logic without inventing unsupported guesses.',
    'sk-03-inference-character',
    3,
    ['passage-evidence-mapping']
  ),
  'character-motivation': supportiveEntry(
    'character-motivation',
    'comprehension',
    'story-kingdom',
    'Character Motivation & Decisions',
    'Explain character goals, reactions, and choices grounded in narrative evidence.',
    'sk-03-inference-character',
    3,
    ['textual-inference']
  ),
  'cause-effect-relations': supportiveEntry(
    'cause-effect-relations',
    'comprehension',
    'story-kingdom',
    'Cause & Effect Relationships',
    'Distinguish what triggered an outcome from what resulted afterward.',
    'sk-04-cause-fact-summary',
    4,
    ['chronological-sequencing']
  ),
  'fact-vs-opinion': supportiveEntry(
    'fact-vs-opinion',
    'comprehension',
    'story-kingdom',
    'Fact, Opinion & Unsupported Claims',
    'Differentiate verifiable factual statements from opinions or unverified claims.',
    'sk-04-cause-fact-summary',
    4,
    ['passage-evidence-mapping']
  ),
  'concise-summarization': supportiveEntry(
    'concise-summarization',
    'comprehension',
    'story-kingdom',
    'Structured Summarization',
    'Assemble concise summaries that keep core points and leave out minor trivia.',
    'sk-04-cause-fact-summary',
    4,
    ['main-idea-identification']
  ),
  'chronicle-crown-synthesis': supportiveEntry(
    'chronicle-crown-synthesis',
    'comprehension',
    'story-kingdom',
    'Story Kingdom Comprehension Synthesis',
    'Synthesize literal recall, inference, causal logic, and summarization across genres.',
    'sk-05-chronicle-crown',
    5,
    ['concise-summarization', 'textual-inference'],
    { isBoss: true }
  ),

  // World 5: Focus City (9 concepts)
  'rule-switching-flexibility': supportiveEntry(
    'rule-switching-flexibility',
    'executive-function',
    'focus-city',
    'Explicit Rule Switching',
    'Pause to inspect the active rule banner before classifying or sorting items.',
    'fc-01-impulse-gate',
    1
  ),
  'relevant-info-filtering': supportiveEntry(
    'relevant-info-filtering',
    'executive-function',
    'focus-city',
    'Relevant Information Filtering',
    'Separate necessary problem facts from extra irrelevant details.',
    'fc-01-impulse-gate',
    1
  ),
  'task-sequencing-steps': supportiveEntry(
    'task-sequencing-steps',
    'executive-function',
    'focus-city',
    'Task Step Sequencing',
    'Arrange project and study tasks into practical chronological step order.',
    'fc-02-task-planning',
    2,
    ['rule-switching-flexibility']
  ),
  'priority-dependency-ordering': supportiveEntry(
    'priority-dependency-ordering',
    'executive-function',
    'focus-city',
    'Priority & Dependency Ordering',
    'Respect prerequisite dependencies and deadlines while allowing valid alternate orders.',
    'fc-02-task-planning',
    2,
    ['task-sequencing-steps']
  ),
  'multistep-instruction-following': supportiveEntry(
    'multistep-instruction-following',
    'executive-function',
    'focus-city',
    'Multistep Instruction Navigation',
    'Follow sequential constraints carefully without skipping conditional steps.',
    'fc-03-instruction-filtering',
    3,
    ['relevant-info-filtering']
  ),
  'information-categorization': supportiveEntry(
    'information-categorization',
    'executive-function',
    'focus-city',
    'Material & Task Categorization',
    'Organize tools, notes, and school supplies into clear functional groups.',
    'fc-03-instruction-filtering',
    3,
    ['relevant-info-filtering']
  ),
  'goal-decomposition': supportiveEntry(
    'goal-decomposition',
    'executive-function',
    'focus-city',
    'Goal Decomposition',
    'Break a broad project objective into concrete, realistic action steps.',
    'fc-04-goal-organization',
    4,
    ['priority-dependency-ordering']
  ),
  'self-checking-review': supportiveEntry(
    'self-checking-review',
    'executive-function',
    'focus-city',
    'Pre-Submission Self-Check',
    'Audit a draft plan or solution to catch omitted constraints or missing steps.',
    'fc-04-goal-organization',
    4,
    ['multistep-instruction-following']
  ),
  'observatory-capstone-synthesis': supportiveEntry(
    'observatory-capstone-synthesis',
    'executive-function',
    'focus-city',
    'Focus City Planning Synthesis',
    'Coordinate goal breakdown, priority dependencies, filtering, and self-checking.',
    'fc-05-observatory-capstone',
    5,
    ['goal-decomposition', 'self-checking-review'],
    { isBoss: true }
  ),
};

export const UNIVERSE_CONCEPT_REGISTRY: Record<EducationalConceptId, ConceptRegistryEntry> = {
  ...CONCEPT_REGISTRY,
  ...SUPPORTIVE_CONCEPT_REGISTRY,
};

export const ALL_UNIVERSE_CONCEPT_IDS: EducationalConceptId[] = Object.keys(
  UNIVERSE_CONCEPT_REGISTRY
) as EducationalConceptId[];

export function isRegisteredConceptId(value: string): value is EducationalConceptId {
  return Object.prototype.hasOwnProperty.call(UNIVERSE_CONCEPT_REGISTRY, value);
}

export function getConceptDefinition(conceptId: EducationalConceptId): ConceptRegistryEntry {
  return UNIVERSE_CONCEPT_REGISTRY[conceptId];
}

export function getConceptDomain(conceptId: EducationalConceptId): EducationalDomain {
  const def = UNIVERSE_CONCEPT_REGISTRY[conceptId];
  if (def?.domain) return def.domain;
  if (!def || def.worldId === 'math-mountain') return 'geometry';
  switch (def.worldId) {
    case 'sound-island':
      return 'phonics';
    case 'word-forest':
      return 'literacy';
    case 'memory-valley':
      return 'memory';
    case 'story-kingdom':
      return 'comprehension';
    case 'focus-city':
      return 'executive-function';
  }
}

export function getConceptsByLevelId(levelId: string): ConceptRegistryEntry[] {
  return ALL_UNIVERSE_CONCEPT_IDS.map((id) => UNIVERSE_CONCEPT_REGISTRY[id]).filter(
    (item) => item.levelId === levelId
  );
}

export function getConceptsGroupedByStage(worldId: WorldId | 'all' = 'math-mountain'): {
  worldId: WorldId;
  stageNumber: number;
  levelId: string;
  concepts: ConceptRegistryEntry[];
}[] {
  const byKey = new Map<
    string,
    { worldId: WorldId; stageNumber: number; levelId: string; concepts: ConceptRegistryEntry[] }
  >();
  for (const id of ALL_UNIVERSE_CONCEPT_IDS) {
    const def = UNIVERSE_CONCEPT_REGISTRY[id];
    if (worldId !== 'all' && def.worldId !== worldId) continue;
    const key = `${def.worldId}::${def.stageNumber}`;
    const bucket = byKey.get(key);
    if (bucket) {
      bucket.concepts.push(def);
    } else {
      byKey.set(key, {
        worldId: def.worldId,
        stageNumber: def.stageNumber,
        levelId: def.levelId,
        concepts: [def],
      });
    }
  }
  return Array.from(byKey.values()).sort((a, b) =>
    a.worldId === b.worldId
      ? a.stageNumber - b.stageNumber
      : a.worldId.localeCompare(b.worldId)
  );
}

export function getUnlockedConceptDefinitions(
  nodeProgress: Record<string, WorldNodeProgress>,
  worldId: WorldId | 'all' = 'all'
): ConceptRegistryEntry[] {
  return ALL_UNIVERSE_CONCEPT_IDS.map((id) => UNIVERSE_CONCEPT_REGISTRY[id]).filter((def) => {
    if (worldId !== 'all' && def.worldId !== worldId) return false;
    const prog = nodeProgress[def.levelId];
    return prog && prog.status !== 'locked';
  });
}

/**
 * Supportive misconception definitions mapped to mathematical concepts & interventions.
 * Written intentionally without shaming, clinical claims, or negative labels.
 */
export const MISCONCEPTION_DEFINITIONS: Record<MisconceptionId, MisconceptionDefinition> = {
  'acute-obtuse-swap': {
    id: 'acute-obtuse-swap',
    label: 'Acute vs. Obtuse Thresholds',
    studentSummary: 'Acute (< 90°) and obtuse (between 90° and 180°) benchmarks.',
    supportiveGuidance: "Let's practice comparing angles against a 90° square corner again.",
    conceptIds: ['angle-types'],
    levelId: 'mm-01-angles',
    recommendedIntervention: 'explore',
  },
  'complementary-supplementary-swap': {
    id: 'complementary-supplementary-swap',
    label: '90° vs. 180° Angle Sums',
    studentSummary: 'Separating complementary pairs (90°) from supplementary pairs (180°).',
    supportiveGuidance: "Let's practice pairing right-angle complements (90°) and straight-line pairs (180°).",
    conceptIds: ['complementary-angles', 'supplementary-angles'],
    levelId: 'mm-01-angles',
    recommendedIntervention: 'guided-practice',
  },
  'vertical-adjacent-swap': {
    id: 'vertical-adjacent-swap',
    label: 'Opposite vs. Straight-Line Angles',
    studentSummary: 'Equal vertically opposite angles versus 180° adjacent linear pairs.',
    supportiveGuidance: "Let's check whether two angles sit across an X (equal) or side-by-side on a straight line (180°).",
    conceptIds: ['vertically-opposite-angles', 'adjacent-angles'],
    levelId: 'mm-01-angles',
    recommendedIntervention: 'lesson',
  },
  'parallel-transversal-mixup': {
    id: 'parallel-transversal-mixup',
    label: 'Parallel-Line Angle Relationships',
    studentSummary: 'Distinguishing equal (F / Z) from 180° co-interior (C) pairs.',
    supportiveGuidance: "Let's explore how F, Z, and C angle patterns behave along parallel lines.",
    conceptIds: ['corresponding-angles', 'alternate-interior-angles', 'co-interior-angles'],
    levelId: 'mm-01-angles',
    recommendedIntervention: 'explore',
  },
  'equilateral-not-isosceles': {
    id: 'equilateral-not-isosceles',
    label: 'Inclusive Isosceles Definition',
    studentSummary: 'At least two equal sides includes equilateral triangles (3 equal sides).',
    supportiveGuidance: "Let's revisit how equilateral triangles satisfy 'at least two equal sides'.",
    conceptIds: ['equilateral-triangles', 'isosceles-triangles'],
    levelId: 'mm-02-triangle-classification',
    recommendedIntervention: 'lesson',
  },
  'angle-sum-180-error': {
    id: 'angle-sum-180-error',
    label: 'Triangle Interior Angle Sum',
    studentSummary: 'Ensuring all three interior angles of a triangle total 180°.',
    supportiveGuidance: "Let's practice balancing all three interior angles to 180°.",
    conceptIds: ['interior-angle-sum'],
    levelId: 'mm-03-triangle-properties',
    recommendedIntervention: 'guided-practice',
  },
  'exterior-adjacent-confusion': {
    id: 'exterior-adjacent-confusion',
    label: 'Remote vs. Adjacent Exterior Angle',
    studentSummary: 'Exterior angle equals the two non-adjacent (remote) interior angles.',
    supportiveGuidance: "Let's practice spotting the two remote interior angles across from an exterior angle.",
    conceptIds: ['exterior-angle-theorem'],
    levelId: 'mm-03-triangle-properties',
    recommendedIntervention: 'explore',
  },
  'triangle-inequality-equality': {
    id: 'triangle-inequality-equality',
    label: 'Strict Triangle Inequality Boundary',
    studentSummary: 'The sum of two shorter sides must be strictly greater than the longest side.',
    supportiveGuidance: "Let's test side triplets in the lab to see why equal sums flatten into a line.",
    conceptIds: ['triangle-inequality'],
    levelId: 'mm-03-triangle-properties',
    recommendedIntervention: 'explore',
  },
  'median-altitude-swap': {
    id: 'median-altitude-swap',
    label: 'Altitude vs. Median Segments',
    studentSummary: 'Altitudes meet a side at 90°, while medians connect a vertex to the midpoint.',
    supportiveGuidance: "Let's practice distinguishing perpendicular height (altitude) from midpoint splits (median).",
    conceptIds: ['altitudes', 'medians', 'special-lines-comparison'],
    levelId: 'mm-04-altitudes-medians',
    recommendedIntervention: 'explore',
  },
  'bisector-swap': {
    id: 'bisector-swap',
    label: 'Angle Bisector vs. Perpendicular Bisector',
    studentSummary: 'Angle bisectors halve a vertex angle; perpendicular bisectors halve a side at 90°.',
    supportiveGuidance: "Let's compare equal-angle rays with 90° midpoint lines in a short revision.",
    conceptIds: ['angle-bisectors', 'perpendicular-bisectors', 'special-lines-comparison'],
    levelId: 'mm-05-bisectors',
    recommendedIntervention: 'lesson',
  },
  'incenter-circumcenter-swap': {
    id: 'incenter-circumcenter-swap',
    label: 'Incenter vs. Circumcenter',
    studentSummary: 'Incenter sits equidistant from sides (incircle); circumcenter sits equidistant from vertices (circumcircle).',
    supportiveGuidance: "Let's revisit which special lines build the inside circle versus the outside vertex circle.",
    conceptIds: ['incenter', 'circumcenter', 'triangle-centers-comparison'],
    levelId: 'mm-06-triangle-centers',
    recommendedIntervention: 'explore',
  },
  'correspondence-order-error': {
    id: 'correspondence-order-error',
    label: 'Ordered Vertex Matching',
    studentSummary: 'Matching vertices in exact corresponding order (e.g., △ABC ≅ △DEF).',
    supportiveGuidance: "Let's practice pairing equal-angle corners in matching vertex order.",
    conceptIds: ['vertex-correspondence', 'cpctc-reasoning'],
    levelId: 'mm-07-congruence',
    recommendedIntervention: 'guided-practice',
  },
  'sas-non-included-angle': {
    id: 'sas-non-included-angle',
    label: 'Included Angle in SAS vs. SSA',
    studentSummary: 'SAS requires the angle tucked directly between the two marked sides.',
    supportiveGuidance: "Let's explore why a side-side-angle pair (SSA) can leave the triangle ambiguous.",
    conceptIds: ['congruence-sas', 'insufficient-congruence'],
    levelId: 'mm-07-congruence',
    recommendedIntervention: 'explore',
  },
  'congruence-similarity-confusion': {
    id: 'congruence-similarity-confusion',
    label: 'Congruence vs. Similarity',
    studentSummary: 'Congruent triangles have equal side lengths (k = 1); similar triangles allow uniform scaling.',
    supportiveGuidance: "Let's practice checking whether sides must be identical (≅) or scaled proportionally (~).",
    conceptIds: ['congruence-definition', 'similarity-definition', 'aa-similarity'],
    levelId: 'mm-08-similarity',
    recommendedIntervention: 'lesson',
  },
  'ssa-aaa-invalid-evidence': {
    id: 'ssa-aaa-invalid-evidence',
    label: 'Insufficient Congruence Criteria (SSA / AAA)',
    studentSummary: 'AAA establishes similarity (shape), not necessarily equal size (congruence).',
    supportiveGuidance: "Let's practice spotting when angle-only information proves similarity rather than congruence.",
    conceptIds: ['insufficient-congruence', 'aa-similarity'],
    levelId: 'mm-07-congruence',
    recommendedIntervention: 'worked-example',
  },
  'scale-factor-inversion': {
    id: 'scale-factor-inversion',
    label: 'Scale Factor Direction (New / Original)',
    studentSummary: 'Computing k in the stated direction (enlargement k > 1 vs reduction 0 < k < 1).',
    supportiveGuidance: "Let's practice checking which triangle is the original and which is the scaled image.",
    conceptIds: ['scale-factor', 'corresponding-proportions'],
    levelId: 'mm-08-similarity',
    recommendedIntervention: 'guided-practice',
  },
  'area-linear-scaling-error': {
    id: 'area-linear-scaling-error',
    label: 'Area Scales by k², Perimeter by k',
    studentSummary: 'Doubling lengths multiplies perimeter by 2, while multiplying area by 2² = 4.',
    supportiveGuidance: "Let's explore the unit-square grid in the lab to see why area grows by k².",
    conceptIds: ['area-scaling'],
    levelId: 'mm-08-similarity',
    recommendedIntervention: 'explore',
  },
  'hypotenuse-leg-confusion': {
    id: 'hypotenuse-leg-confusion',
    label: 'Hypotenuse Identification',
    studentSummary: 'The hypotenuse is always opposite the 90° angle and is the longest side (c).',
    supportiveGuidance: "Let's practice finding the 90° corner first so c² = a² + b² is set up the right way.",
    conceptIds: ['right-triangle-terminology', 'missing-hypotenuse', 'missing-leg'],
    levelId: 'mm-09-pythagorean',
    recommendedIntervention: 'guided-practice',
  },
  'pythagorean-non-right-application': {
    id: 'pythagorean-non-right-application',
    label: 'Right-Triangle Condition for Pythagoras',
    studentSummary: 'a² + b² = c² holds only when a triangle contains a 90° angle.',
    supportiveGuidance: "Let's check the Pythagorean Converse to test when a triangle is right, acute, or obtuse.",
    conceptIds: ['pythagorean-theorem', 'pythagorean-converse', 'squared-length-classification'],
    levelId: 'mm-09-pythagorean',
    recommendedIntervention: 'explore',
  },
  'inclined-side-height-confusion': {
    id: 'inclined-side-height-confusion',
    label: 'Perpendicular Height vs. Slanted Side',
    studentSummary: 'Area uses perpendicular height (90°), whereas perimeter sums the outer slanted sides.',
    supportiveGuidance: "Let's practice separating perpendicular altitude from slanted edges when finding area.",
    conceptIds: ['quadrilateral-area-perimeter', 'parallelograms'],
    levelId: 'mm-10-quadrilaterals',
    recommendedIntervention: 'explore',
  },
  'quadrilateral-hierarchy-exclusion': {
    id: 'quadrilateral-hierarchy-exclusion',
    label: 'Inclusive Quadrilateral Family Rules',
    studentSummary: 'Squares belong to both the rectangle and rhombus families, and parallelograms satisfy ≥ 1 parallel pair.',
    supportiveGuidance: "Let's review how special quadrilaterals inherit properties down the family tree.",
    conceptIds: ['quadrilateral-hierarchy', 'squares', 'trapezoids'],
    levelId: 'mm-10-quadrilaterals',
    recommendedIntervention: 'lesson',
  },
  'rectangle-diagonals-alone': {
    id: 'rectangle-diagonals-alone',
    label: 'Equal Diagonals Without Bisecting',
    studentSummary: 'An isosceles trapezoid also has equal diagonals; bisecting equal diagonals make a rectangle.',
    supportiveGuidance: "Let's inspect diagonal properties together so no extra clues get missed.",
    conceptIds: ['rectangles', 'trapezoids', 'quadrilateral-hierarchy'],
    levelId: 'mm-10-quadrilaterals',
    recommendedIntervention: 'worked-example',
  },
  'visual-diagram-assumption': {
    id: 'visual-diagram-assumption',
    label: 'Given Evidence vs. Visual Appearance',
    studentSummary: 'Geometric deductions rely on written givens and markings rather than "looks equal".',
    supportiveGuidance: "Let's practice checking every step against labeled markings and given facts.",
    conceptIds: ['proof-structure', 'triangle-detective'],
    levelId: 'mm-11-proofs',
    recommendedIntervention: 'explore',
  },
  'unsupported-theorem-premise': {
    id: 'unsupported-theorem-premise',
    label: 'Checking Required Theorem Premises',
    studentSummary: 'Every theorem (SAS, AA, CPCTC, Pythagoras) needs its prerequisite facts proved first.',
    supportiveGuidance: "Let's practice linking each proof reason directly back to its earlier premise rows.",
    conceptIds: ['proof-structure', 'congruence-proofs', 'similarity-proofs'],
    levelId: 'mm-11-proofs',
    recommendedIntervention: 'guided-practice',
  },
  'circular-proof-dependency': {
    id: 'circular-proof-dependency',
    label: 'Forward Deductive Ordering',
    studentSummary: 'Each new proof line can only cite Givens or lines that appear earlier in the proof.',
    supportiveGuidance: "Let's walk through a short dependency tree to order proof steps cleanly.",
    conceptIds: ['proof-structure', 'angle-theorem-proofs'],
    levelId: 'mm-11-proofs',
    recommendedIntervention: 'worked-example',
  },
  'letter-vs-phoneme-count-confusion': {
    id: 'letter-vs-phoneme-count-confusion',
    label: 'Letters vs. Speech Sounds (Phonemes)',
    studentSummary: 'One speech sound can be spelled with multiple letters (such as sh, th, igh, or oa).',
    supportiveGuidance: "Let's count distinct spoken sounds carefully instead of counting alphabet letters.",
    conceptIds: ['phoneme-segmentation', 'sound-letter-correspondence', 'consonant-blends-digraphs'],
    levelId: 'si-04-phoneme-manipulation',
    recommendedIntervention: 'explore',
  },
  'spelling-over-sound-rhyme': {
    id: 'spelling-over-sound-rhyme',
    label: 'Spoken Rhyme vs. Matching Spelling',
    studentSummary: 'Words rhyme by matching their stressed vowel-to-end sound, not merely spelling (e.g. rough/bough).',
    supportiveGuidance: "Let's test ending sounds side by side rather than matching only the final letters.",
    conceptIds: ['rhyme-discrimination', 'vowel-team-patterns'],
    levelId: 'si-03-rhymes-blends',
    recommendedIntervention: 'guided-practice',
  },
  'homophone-context-swap': {
    id: 'homophone-context-swap',
    label: 'Homophone Meaning in Context',
    studentSummary: 'Homophones sound alike (e.g., principle / principal) and are chosen by sentence meaning.',
    supportiveGuidance: "Let's check the role of the word in the sentence before selecting its spelling.",
    conceptIds: ['homophones-usage', 'context-vocabulary'],
    levelId: 'wf-04-homophones-context',
    recommendedIntervention: 'guided-practice',
  },
  'affix-root-meaning-mixup': {
    id: 'affix-root-meaning-mixup',
    label: 'Prefix, Root & Suffix Shifts',
    studentSummary: 'Adding a prefix or suffix systematically shifts a root word meaning or part of speech.',
    supportiveGuidance: "Let's break the word into prefix + root + suffix inside the Morphology Lab.",
    conceptIds: ['greek-latin-roots', 'affixes-prefixes-suffixes'],
    levelId: 'wf-01-geometry-roots',
    recommendedIntervention: 'explore',
  },
  'sequence-order-reversal': {
    id: 'sequence-order-reversal',
    label: 'Step Order Preservation',
    studentSummary: 'Preserving exact step order after switching from observation to recall.',
    supportiveGuidance: "Let's try grouping the sequence into 2–3 anchors before clicking Start Recall.",
    conceptIds: ['sequence-order-recall', 'narrative-order-memory'],
    levelId: 'mv-02-rule-sequence',
    recommendedIntervention: 'explore',
  },
  'unsupported-passage-inference': {
    id: 'unsupported-passage-inference',
    label: 'Evidence-Supported Inferences',
    studentSummary: 'Inferences must connect directly to written clues rather than outside assumptions.',
    supportiveGuidance: "Let's match the question back to the exact sentence clue in the passage.",
    conceptIds: ['textual-inference', 'passage-evidence-mapping', 'character-motivation'],
    levelId: 'sk-03-inference-character',
    recommendedIntervention: 'guided-practice',
  },
  'fact-opinion-blur': {
    id: 'fact-opinion-blur',
    label: 'Verifiable Facts vs. Opinions',
    studentSummary: 'Facts can be checked against evidence in the passage; opinions express judgments or preferences.',
    supportiveGuidance: "Let's look for judgment words and compare what can be verified directly.",
    conceptIds: ['fact-vs-opinion', 'concise-summarization'],
    levelId: 'sk-04-cause-fact-summary',
    recommendedIntervention: 'lesson',
  },
  'dependency-order-violation': {
    id: 'dependency-order-violation',
    label: 'Prerequisite Dependency Ordering',
    studentSummary: 'Some steps can happen in flexible order, while dependent steps must wait for their prerequisites.',
    supportiveGuidance: "Let's check each 'requires before' note calmly before locking in the plan.",
    conceptIds: ['priority-dependency-ordering', 'task-sequencing-steps'],
    levelId: 'fc-02-task-planning',
    recommendedIntervention: 'explore',
  },
  'irrelevant-detail-selection': {
    id: 'irrelevant-detail-selection',
    label: 'Essential Clues vs. Extra Details',
    studentSummary: 'Filtering out interesting background facts that are not required to solve the target goal.',
    supportiveGuidance: "Let's highlight the goal question first, then keep only the numbers or facts it needs.",
    conceptIds: ['relevant-info-filtering', 'self-checking-review'],
    levelId: 'fc-01-impulse-gate',
    recommendedIntervention: 'guided-practice',
  },
};
