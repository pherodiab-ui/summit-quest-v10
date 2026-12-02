import {
  TriangleCenterDiscoverLesson,
  TriangleCenterExploreMission,
  TriangleVertices,
} from '../types';
import { SPECIAL_LINES_PRESETS } from './specialLinesContent';

export const CENTERS_PRESETS: Record<
  'acute-scalene' | 'rotated-acute' | 'right-6-8-10' | 'obtuse-external' | 'isosceles' | 'equilateral',
  TriangleVertices
> = {
  'acute-scalene': SPECIAL_LINES_PRESETS['acute-scalene'],
  'rotated-acute': SPECIAL_LINES_PRESETS['rotated-acute'],
  'right-6-8-10': SPECIAL_LINES_PRESETS['right-6-8-10'],
  'obtuse-external': SPECIAL_LINES_PRESETS['obtuse-external'],
  isosceles: SPECIAL_LINES_PRESETS.isosceles,
  equilateral: SPECIAL_LINES_PRESETS.equilateral,
};

// ============================================================
// Stage 06: mm-06-triangle-centers — 8 Discover Lessons
// ============================================================

export const CENTERS_DISCOVER_LESSONS: TriangleCenterDiscoverLesson[] = [
  {
    id: 's6-les-01-centroid-def',
    stageLevelId: 'mm-06-triangle-centers',
    order: 1,
    conceptId: 'centroid',
    title: '1. The Centroid (G): Balance Point of Medians',
    definition:
      'The centroid (G) is the single point where all three medians of a triangle intersect (are concurrent). Because every median connects a vertex to the opposite side midpoint, the centroid always lies strictly inside the triangle and acts as its physical center of mass.',
    keyConditions: [
      'Formed by intersecting the 3 medians (vertex to opposite midpoint).',
      'Always lies strictly inside any triangle (acute, right, or obtuse).',
      'Acts as the balance point of a flat, uniform triangular cutout.',
    ],
    workedExample:
      'In △ABC, midpoint M_BC splits BC into equal halves, M_CA splits CA, and M_AB splits AB. All three medians meet cleanly at one interior point G.',
    readAloudText:
      'The centroid G is the point where all three medians meet. Because medians stay inside the triangle from vertices to opposite midpoints, the centroid is always inside the triangle and is its exact balance point.',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showCenters: ['centroid'],
      showConstructionLines: { medians: true },
      showLaminaBalance: true,
      showVertexLabels: true,
      caption: 'All 3 medians meet at Centroid G inside △ABC',
    },
    checkQuestion: {
      id: 's6-les-01-q',
      stageLevelId: 'mm-06-triangle-centers',
      conceptId: 'centroid',
      rewardConceptId: 'centroid',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Which special line family intersects to create the centroid G?',
      diagram: {
        vertices: CENTERS_PRESETS['rotated-acute'],
        showCenters: ['centroid'],
        showConstructionLines: { medians: true },
        showVertexLabels: true,
      },
      choices: [
        { value: 'medians', label: 'The three medians (vertex to opposite midpoint)' },
        { value: 'altitudes', label: 'The three altitudes (vertex at 90° to opposite line)' },
        { value: 'angle-bisectors', label: 'The three internal angle bisectors' },
        { value: 'perp-bisectors', label: 'The three perpendicular bisectors' },
      ],
      correctValue: 'medians',
      hints: [
        'Each dashed green line starts at a vertex and hits a midpoint.',
        'A segment from a vertex to the opposite midpoint is a median.',
        'Medians meet at the Centroid (G).',
      ],
      conceptExplanation:
        'The three medians are always concurrent at the centroid G, which never leaves the interior of the triangle.',
      workedSolution: 'Medians connect vertices to midpoints; their point of concurrency is the centroid G.',
    },
  },
  {
    id: 's6-les-02-centroid-ratios-area',
    stageLevelId: 'mm-06-triangle-centers',
    order: 2,
    conceptId: 'centroid',
    title: '2. Centroid 2:1 Ratio & Six Equal-Area Parts',
    definition:
      'The centroid G divides every median in a fixed 2:1 ratio measured from the vertex: the vertex-to-centroid piece is 2/3 of the full median, and the centroid-to-midpoint piece is 1/3. Furthermore, drawing all three medians splits any triangle into 6 smaller triangles of identical area!',
    keyConditions: [
      'VG = (2/3) × m and GM = (1/3) × m, so VG = 2 × GM.',
      'From vertex to G is ALWAYS the longer 2-part piece.',
      'All 6 sub-triangles around G each have area = (Total Area) ÷ 6.',
    ],
    workedExample:
      'If full median AM = 15 cm, then AG = (2/3) × 15 = 10 cm and GM = (1/3) × 15 = 5 cm (note 10 = 2 × 5). If △ABC has area 48 u², each of the 6 inner triangles has area 48 ÷ 6 = 8 u².',
    readAloudText:
      'The centroid divides every median in a two to one ratio from the vertex, so the vertex segment is twice as long as the midpoint segment. The three medians also split the triangle into six triangles of equal area.',
    diagram: {
      vertices: CENTERS_PRESETS['acute-scalene'],
      showCenters: ['centroid'],
      showConstructionLines: { medians: true },
      showCentroidSubdivision: true,
      showCentroidRatios: true,
      showVertexLabels: true,
      caption: '2:1 ratio along medians and 6 equal-area triangles (1/6 Area each)',
    },
    checkQuestion: {
      id: 's6-les-02-q',
      stageLevelId: 'mm-06-triangle-centers',
      conceptId: 'centroid',
      rewardConceptId: 'centroid',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'In △ABC, centroid G sits on median AM. If the short piece GM = 4 cm, how long is the vertex piece AG (in cm)?',
      diagram: {
        vertices: CENTERS_PRESETS['acute-scalene'],
        showCenters: ['centroid'],
        showConstructionLines: { medians: true },
        showCentroidRatios: true,
        showVertexLabels: true,
      },
      correctValue: '8',
      unitSuffix: ' cm',
      misconceptionHints: [
        { triggerValue: '2', message: 'Check which segment is longer: vertex-to-G (AG) is TWICE as long as G-to-midpoint (GM).' },
        { triggerValue: '12', message: '12 cm is the whole median AM (4 + 8). The question asks only for AG.' },
      ],
      hints: [
        'Recall the 2:1 ratio: AG is twice as long as GM.',
        'Multiply the centroid-to-midpoint length GM by 2.',
        'AG = 2 × 4 = 8 cm.',
      ],
      conceptExplanation:
        'Because AG : GM = 2 : 1, knowing GM = 4 cm gives AG = 8 cm immediately (and full median AM = 12 cm).',
      workedSolution: 'AG = 2 × GM = 2 × 4 = 8 cm.',
    },
  },
  {
    id: 's6-les-03-orthocenter',
    stageLevelId: 'mm-06-triangle-centers',
    order: 3,
    conceptId: 'orthocenter',
    title: '3. The Orthocenter (H): Where Altitude Lines Meet',
    definition:
      'The orthocenter (H) is where the three altitude lines of a triangle intersect. In acute triangles H is inside; in right triangles H sits right on the 90° vertex; in obtuse triangles the altitude lines must be extended so H lies outside the triangle!',
    keyConditions: [
      'Formed by extending/intersecting all 3 perpendicular altitudes.',
      'Acute triangle → H is INSIDE.',
      'Right triangle → H is ON the 90° vertex.',
      'Obtuse triangle → H is OUTSIDE (altitude lines extend past the sides).',
    ],
    workedExample:
      'In a right triangle with ∠B = 90°, leg AB is already the altitude from A to BC, and leg CB is the altitude from C to AB. They intersect right at vertex B, so H = B!',
    readAloudText:
      'The orthocenter H is the intersection of the three altitude lines. It sits inside an acute triangle, directly on the ninety-degree vertex of a right triangle, and outside an obtuse triangle when the altitudes are extended.',
    diagram: {
      vertices: CENTERS_PRESETS['acute-scalene'],
      showCenters: ['orthocenter'],
      showConstructionLines: { altitudes: true },
      showVertexLabels: true,
      caption: 'Acute triangle: altitudes meet at interior Orthocenter H',
    },
    comparisonDiagram: {
      vertices: CENTERS_PRESETS['obtuse-external'],
      showCenters: ['orthocenter'],
      showConstructionLines: { altitudes: true },
      showExternalExtensions: true,
      showVertexLabels: true,
      caption: 'Obtuse triangle: extended altitude lines meet at external Orthocenter H',
    },
    checkQuestion: {
      id: 's6-les-03-q',
      stageLevelId: 'mm-06-triangle-centers',
      conceptId: 'orthocenter',
      rewardConceptId: 'orthocenter',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Where is the orthocenter H located for every obtuse triangle?',
      diagram: {
        vertices: CENTERS_PRESETS['obtuse-external'],
        showCenters: ['orthocenter'],
        showConstructionLines: { altitudes: true },
        showExternalExtensions: true,
        showVertexLabels: true,
      },
      choices: [
        { value: 'outside', label: 'Outside the triangle' },
        { value: 'inside', label: 'Always strictly inside the triangle' },
        { value: 'hypotenuse-mid', label: 'At the midpoint of the longest side' },
        { value: 'obtuse-vertex', label: 'On the obtuse vertex itself' },
      ],
      correctValue: 'outside',
      hints: [
        'Think about where external altitudes from the two acute vertices drop.',
        'Look at the comparison diagram on the right for an obtuse triangle.',
        'Extending the three altitude lines meets outside the obtuse triangle.',
      ],
      conceptExplanation:
        'Only acute triangles keep H inside; obtuse triangles always place the orthocenter H outside.',
      workedSolution: 'Because two altitudes drop outside an obtuse triangle, all three altitude lines meet outside at H.',
    },
  },
  {
    id: 's6-les-04-circumcenter',
    stageLevelId: 'mm-06-triangle-centers',
    order: 4,
    conceptId: 'circumcenter',
    title: '4. The Circumcenter (O) & Circumscribed Circle',
    definition:
      'The circumcenter (O) is where the three perpendicular bisectors of the sides meet. Because every point on a perpendicular bisector is equidistant from that side’s endpoints, O is the exact same distance R from all three vertices (OA = OB = OC = R)—making O the center of the circumcircle!',
    keyConditions: [
      'Intersection of the 3 perpendicular bisectors (midpoint + 90°).',
      'Equidistant from all 3 vertices: OA = OB = OC = circumradius R.',
      'Circumcircle passes cleanly through vertices A, B, and C.',
      'Location: Inside (Acute), Midpoint of Hypotenuse (Right), Outside (Obtuse).',
    ],
    workedExample:
      'In a 6–8–10 right triangle, the hypotenuse is 10 units long. Its circumcenter O sits right at the midpoint of the hypotenuse, so R = 10 ÷ 2 = 5 units!',
    readAloudText:
      'The circumcenter O is where the three perpendicular bisectors meet. It is equidistant from all three vertices, so it is the center of the circumcircle passing through A, B, and C. In a right triangle, O is always the midpoint of the hypotenuse.',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showCenters: ['circumcenter'],
      showConstructionLines: { perpendicularBisectors: true },
      showCircumcircle: true,
      showCircumradiusSegments: true,
      showVertexLabels: true,
      caption: 'Circumcenter O with OA = OB = OC = R (circumcircle touches all 3 vertices)',
    },
    comparisonDiagram: {
      vertices: CENTERS_PRESETS['right-6-8-10'],
      showCenters: ['circumcenter'],
      showCircumcircle: true,
      showCircumradiusSegments: true,
      showVertexLabels: true,
      caption: 'Right triangle: Circumcenter O sits at the hypotenuse midpoint',
    },
    checkQuestion: {
      id: 's6-les-04-q',
      stageLevelId: 'mm-06-triangle-centers',
      conceptId: 'circumcenter',
      rewardConceptId: 'circumcenter',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'A right triangle has legs 6 cm and 8 cm and hypotenuse 10 cm. What is its circumradius R (in cm)?',
      diagram: {
        vertices: CENTERS_PRESETS['right-6-8-10'],
        showCenters: ['circumcenter'],
        showCircumcircle: true,
        showCircumradiusSegments: true,
        showVertexLabels: true,
      },
      correctValue: '5',
      unitSuffix: ' cm',
      misconceptionHints: [
        { triggerValue: '10', message: '10 cm is the hypotenuse diameter across the circle; the radius R is half of that.' },
      ],
      hints: [
        'In any right triangle, where does the circumcenter sit?',
        'O is at the midpoint of the hypotenuse, so the hypotenuse is a diameter (2R).',
        'R = 10 ÷ 2 = 5 cm.',
      ],
      conceptExplanation:
        'Because the circumcenter of a right triangle is the midpoint of its hypotenuse, R = hypotenuse / 2.',
      workedSolution: 'Hypotenuse = 10 cm → Circumradius R = 10 / 2 = 5 cm.',
    },
  },
  {
    id: 's6-les-05-incenter',
    stageLevelId: 'mm-06-triangle-centers',
    order: 5,
    conceptId: 'incenter',
    title: '5. The Incenter (I) & Inscribed Circle (Incircle)',
    definition:
      'The incenter (I) is where the three internal angle bisectors intersect. Because every point on an angle bisector is equidistant from both angle sides, I has the exact same perpendicular distance r to all three sides—making I the center of the inscribed circle (incircle) tangent to all 3 sides inside the triangle!',
    keyConditions: [
      'Intersection of the 3 internal angle bisectors.',
      'ALWAYS lies strictly inside any triangle.',
      'Equal perpendicular distance r (90° radius) to all 3 sides.',
      'Two tangent segments drawn from the same vertex to the incircle always have equal length.',
    ],
    workedExample:
      'In △ABC, perpendicular radii from I hit sides AB, BC, and CA at three tangency points T_AB, T_BC, T_CA at exact right angles (∟), all of length r.',
    readAloudText:
      'The incenter I is where the three internal angle bisectors meet. It is always inside the triangle and sits at equal perpendicular distance r from all three sides, forming the center of the inscribed circle tangent to every side.',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showCenters: ['incenter'],
      showConstructionLines: { angleBisectors: true },
      showIncircle: true,
      showInradiusSegments: true,
      showTangencyPoints: true,
      showVertexLabels: true,
      caption: 'Incenter I with 3 perpendicular inradii r touching all 3 sides inside △ABC',
    },
    checkQuestion: {
      id: 's6-les-05-q',
      stageLevelId: 'mm-06-triangle-centers',
      conceptId: 'incenter',
      rewardConceptId: 'incenter',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'What is always equal from the incenter I of any triangle?',
      diagram: {
        vertices: CENTERS_PRESETS['rotated-acute'],
        showCenters: ['incenter'],
        showIncircle: true,
        showInradiusSegments: true,
        showTangencyPoints: true,
        showVertexLabels: true,
      },
      choices: [
        { value: 'perpendicular-sides', label: 'Its perpendicular (90°) distances to all three sides' },
        { value: 'vertices', label: 'Its straight-line distances to all three vertices' },
        { value: 'midpoints', label: 'Its distances to the three side midpoints' },
        { value: 'outside', label: 'It sits outside obtuse triangles' },
      ],
      correctValue: 'perpendicular-sides',
      hints: [
        'Each dashed segment inside the circle meets a triangle side at 90°.',
        'Those three perpendicular segments are all radii r of the incircle.',
        'Circumcenter is equidistant from vertices; Incenter is equidistant from sides!',
      ],
      conceptExplanation:
        'Circumcenter O equalizes distance to VERTICES; Incenter I equalizes perpendicular distance to SIDES.',
      workedSolution: 'Angle bisectors keep I equidistant (at 90° distance r) from all three sides of the triangle.',
    },
  },
  {
    id: 's6-les-06-inradius-area',
    stageLevelId: 'mm-06-triangle-centers',
    order: 6,
    conceptId: 'incenter',
    title: '6. Inradius & Area Connection (Area = r × s)',
    definition:
      'Connecting the incenter I to vertices A, B, and C splits △ABC into three triangles whose bases are sides a, b, c and whose heights are all equal to the inradius r! Adding them yields Area = r × s, where s = (a + b + c) / 2 is the semiperimeter.',
    keyConditions: [
      'Semiperimeter s = (a + b + c) / 2 (half the perimeter).',
      'Area = (1/2)ar + (1/2)br + (1/2)cr = r × s.',
      'Solving for inradius: r = Area ÷ s.',
    ],
    workedExample:
      'For a 6–8–10 right triangle: Area = (6 × 8)/2 = 24 u². Perimeter = 6 + 8 + 10 = 24 u, so s = 12 u. Therefore inradius r = 24 ÷ 12 = 2 u!',
    readAloudText:
      'Connecting the incenter to all three vertices creates three sub-triangles each with height equal to the inradius r. Therefore triangle area equals inradius times semiperimeter s, giving r equals Area divided by s.',
    diagram: {
      vertices: CENTERS_PRESETS['right-6-8-10'],
      showCenters: ['incenter'],
      showIncircle: true,
      showInradiusSegments: true,
      showSideLengths: true,
      showVertexLabels: true,
      caption: '6–8–10 right triangle: Area = 24, s = 12 → Inradius r = 24 / 12 = 2',
    },
    checkQuestion: {
      id: 's6-les-06-q',
      stageLevelId: 'mm-06-triangle-centers',
      conceptId: 'incenter',
      rewardConceptId: 'incenter',
      difficulty: 'intermediate',
      miniGameId: 'discover-check',
      inputMode: 'numeric',
      prompt: 'A triangle has sides 5, 12, 13 (perimeter = 30) and Area = 30 u². Using r = Area ÷ s, find the inradius r.',
      diagram: {
        vertices: CENTERS_PRESETS['right-6-8-10'],
        showCenters: ['incenter'],
        showIncircle: true,
        showInradiusSegments: true,
        showVertexLabels: true,
        notToScale: true,
      },
      correctValue: '2',
      unitSuffix: ' u',
      misconceptionHints: [
        { triggerValue: '1', message: 'Check semiperimeter s: s is HALF the perimeter (30 ÷ 2 = 15), not 30!' },
      ],
      hints: [
        'First find the semiperimeter s = Perimeter ÷ 2.',
        'Perimeter = 30, so s = 15.',
        'r = Area ÷ s = 30 ÷ 15 = 2.',
      ],
      conceptExplanation:
        'Using Area = r × s makes finding the inradius direct once Area and perimeter are known.',
      workedSolution: 's = 30 / 2 = 15. Then r = 30 / 15 = 2.',
    },
  },
  {
    id: 's6-les-07-comparing-centers',
    stageLevelId: 'mm-06-triangle-centers',
    order: 7,
    conceptId: 'triangle-centers-comparison',
    title: '7. Comparing All Four Centers & Symmetry',
    definition:
      'In a scalene triangle all four centers (G, H, O, I) sit in distinct positions. In an isosceles triangle they all line up along the symmetry axis (typically still distinct!). In an equilateral triangle, all four centers coincide at the exact same point!',
    keyConditions: [
      'Always Inside: Centroid (G) and Incenter (I).',
      'Inside / On Boundary / Outside: Orthocenter (H) and Circumcenter (O).',
      'Isosceles Triangle: All 4 centers lie on the symmetry line.',
      'Equilateral Triangle: G = H = O = I (all 4 coincide, and circumcircle + incircle are concentric!).',
    ],
    workedExample:
      'In an equilateral triangle, every median is also an altitude, angle bisector, and perpendicular bisector—forcing G, H, O, and I to land on the exact same point.',
    readAloudText:
      'In a scalene triangle all four centers sit apart. In an isosceles triangle they all fall along the symmetry axis. In an equilateral triangle all four centers coincide at one point.',
    diagram: {
      vertices: CENTERS_PRESETS['isosceles'],
      showCenters: ['centroid', 'orthocenter', 'circumcenter', 'incenter'],
      showVertexLabels: true,
      showEqualSideTicks: ['ab', 'ca'],
      caption: 'Isosceles △ABC: G, H, O, I all align vertically along the symmetry axis',
    },
    comparisonDiagram: {
      vertices: CENTERS_PRESETS['equilateral'],
      showCenters: ['centroid', 'orthocenter', 'circumcenter', 'incenter'],
      showCircumcircle: true,
      showIncircle: true,
      showVertexLabels: true,
      showEqualSideTicks: ['ab', 'bc', 'ca'],
      caption: 'Equilateral △ABC: G = H = O = I all coincide!',
    },
    checkQuestion: {
      id: 's6-les-07-q',
      stageLevelId: 'mm-06-triangle-centers',
      conceptId: 'triangle-centers-comparison',
      rewardConceptId: 'triangle-centers-comparison',
      difficulty: 'beginner',
      miniGameId: 'discover-check',
      inputMode: 'multi-select-centers',
      prompt: 'Select ALL triangle centers that ALWAYS lie strictly inside ANY non-degenerate triangle.',
      diagram: {
        vertices: CENTERS_PRESETS['obtuse-external'],
        showCenters: ['centroid', 'orthocenter', 'circumcenter', 'incenter'],
        showVertexLabels: true,
      },
      choices: [
        { value: 'centroid', label: 'Centroid (G)' },
        { value: 'incenter', label: 'Incenter (I)' },
        { value: 'orthocenter', label: 'Orthocenter (H)' },
        { value: 'circumcenter', label: 'Circumcenter (O)' },
      ],
      correctValue: 'centroid|incenter',
      hints: [
        'Test an obtuse triangle mentally (or look at the diagram).',
        'Both H and O move outside when an angle exceeds 90°.',
        'Only Centroid (G) and Incenter (I) always stay inside.',
      ],
      conceptExplanation:
        'Medians (G) and internal angle bisectors (I) stay strictly inside every triangle, whereas H and O step onto the boundary in right triangles and outside in obtuse triangles.',
      workedSolution: 'Correct pair: Centroid (G) and Incenter (I).',
    },
  },
  {
    id: 's6-les-08-euler-line',
    stageLevelId: 'mm-06-triangle-centers',
    order: 8,
    conceptId: 'euler-line',
    title: '8. Optional Enrichment: The Euler Line (H, G, O)',
    definition:
      'In every non-equilateral triangle, the Orthocenter (H), Centroid (G), and Circumcenter (O) always lie on one straight line called the Euler Line—with G sitting between H and O such that GH = 2 × GO! The Incenter (I) is NOT generally on this line (except along isosceles symmetry axes).',
    keyConditions: [
      'H, G, and O are ALWAYS collinear with GH = 2 × GO.',
      'Incenter I does NOT generally lie on the Euler line in scalene triangles.',
      'In an equilateral triangle, H = G = O = I coincide, so no unique Euler line exists.',
    ],
    workedExample:
      'If GO = 3 units along the Euler line in a scalene triangle, then GH = 2 × 3 = 6 units, and total OH = 9 units.',
    readAloudText:
      'In every non-equilateral triangle, the orthocenter, centroid, and circumcenter lie on one straight Euler line, with GH equal to twice GO. The incenter is generally not on this line unless the triangle has symmetry.',
    diagram: {
      vertices: CENTERS_PRESETS['rotated-acute'],
      showCenters: ['orthocenter', 'centroid', 'circumcenter', 'incenter'],
      showEulerLine: true,
      showVertexLabels: true,
      caption: 'Euler Line joins H — G — O with GH = 2·GO (notice I sits off the line!)',
    },
    checkQuestion: {
      id: 's6-les-08-q',
      stageLevelId: 'mm-06-triangle-centers',
      conceptId: 'euler-line',
      rewardConceptId: 'euler-line',
      difficulty: 'intermediate',
      miniGameId: 'discover-check',
      inputMode: 'multiple-choice',
      prompt: 'Which three centers ALWAYS lie on the Euler line of a scalene triangle?',
      diagram: {
        vertices: CENTERS_PRESETS['rotated-acute'],
        showCenters: ['orthocenter', 'centroid', 'circumcenter', 'incenter'],
        showEulerLine: true,
        showVertexLabels: true,
      },
      choices: [
        { value: 'HGO', label: 'Orthocenter (H), Centroid (G), and Circumcenter (O)' },
        { value: 'HGI', label: 'Orthocenter (H), Centroid (G), and Incenter (I)' },
        { value: 'GOI', label: 'Centroid (G), Circumcenter (O), and Incenter (I)' },
        { value: 'ALL4', label: 'All four centers lie on one line in every scalene triangle' },
      ],
      correctValue: 'HGO',
      hints: [
        'Look closely at the dashed Euler line in the diagram—which marker sits slightly off it?',
        'Incenter I sits off the line in non-isosceles triangles.',
        'H, G, and O always align with GH = 2 × GO.',
      ],
      conceptExplanation:
        'H, G, and O are collinear in every non-equilateral triangle (GH = 2·GO), while I only joins that line in isosceles/equilateral cases.',
      workedSolution: 'Orthocenter (H), Centroid (G), and Circumcenter (O) define the Euler line.',
    },
  },
];

// ============================================================
// Stage 06: Explore Missions Across 5 Interactive Labs
// ============================================================

export const CENTERS_EXPLORE_MISSIONS: TriangleCenterExploreMission[] = [
  {
    id: 's6-exp-01-centroid-subdivision',
    stageLevelId: 'mm-06-triangle-centers',
    labId: 'centroid-lab',
    title: 'Mission 1: Six Equal Areas & 2:1 Ratio',
    instruction:
      'In the Centroid Laboratory, turn on "Show All 3 Medians" and "Show 6 Equal-Area Regions", then drag any vertex to verify that all 6 regions always remain equal.',
    targetDescription: 'All 3 medians + 6 regions inspected after moving a vertex.',
  },
  {
    id: 's6-exp-02-orthocenter-obtuse',
    stageLevelId: 'mm-06-triangle-centers',
    labId: 'orthocenter-lab',
    title: 'Mission 2: Outside Orthocenter',
    instruction:
      'In the Orthocenter Laboratory, make the triangle obtuse (drag a vertex or tap Obtuse) so H moves completely outside the triangle along extended altitude lines.',
    targetDescription: 'Observe an obtuse triangle with external orthocenter H.',
  },
  {
    id: 's6-exp-03-circumcenter-right',
    stageLevelId: 'mm-06-triangle-centers',
    labId: 'circumcenter-lab',
    title: 'Mission 3: Hypotenuse Midpoint & Circumcircle',
    instruction:
      'In the Circumcenter Laboratory, switch to or drag a Right triangle while showing the Circumcircle to see O land right on the hypotenuse midpoint with OA = OB = OC.',
    targetDescription: 'Inspect circumcircle on a right triangle (O at hypotenuse midpoint).',
  },
  {
    id: 's6-exp-04-incenter-tangency',
    stageLevelId: 'mm-06-triangle-centers',
    labId: 'incenter-lab',
    title: 'Mission 4: Incircle Tangency & Equal Radii',
    instruction:
      'In the Incenter Laboratory, enable Perpendicular Inradii & Tangency Points and test at least two triangle shapes to confirm r stays equal to all 3 sides.',
    targetDescription: 'Verify perpendicular inradii & tangency points across 2+ shapes.',
  },
  {
    id: 's6-exp-05-compare-equilateral-euler',
    stageLevelId: 'mm-06-triangle-centers',
    labId: 'centers-comparison-lab',
    title: 'Mission 5: Compare Centers & Euler Line',
    instruction:
      'In the Comparison Laboratory, compare Equilateral (all 4 coincide) with a non-equilateral triangle with the Euler Line toggle turned on.',
    targetDescription: 'View both Equilateral coincidence and non-equilateral Euler line.',
  },
];
