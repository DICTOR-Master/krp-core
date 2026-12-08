/**
 * Penta-die heptahedra (study; DICTO 2026-12-05: "a study branch, an odd branch for now, to be settled exactly later").
 * The Penta-die (DICTO's name): the first certified closing die of O ⊂ rTI (#35; research study 2026-12-04-gap-R14-L4),
 * 72 pentagons (12 regular, 60 irregular) and 110 corners. Its pieces, from the research study 2026-12-05-penta-die-heptahedra
 * (data/penta_die_heptahedra.json, data/symmetry_heptahedron.json; double precision, one representative member of the
 * certified bracket, s = (411/625 + 3289/5000)/2, depth 1.001814023056679):
 *   - the symmetry heptahedron: the die cut by the cone from its centre over the spherical triangle of two neighbouring
 *     five-fold axes and the three-fold axis between them; 2 triangles, 4 quadrilaterals, 1 hexagon; the 60 rotations of the
 *     icosahedral group carry it onto 60 pieces that make the die. It does NOT fill space: an edge-closure obstruction (its
 *     edges of 75.74, 155.22 and 158.22 degrees close around no edge, with or without its mirror image);
 *   - the four #126 heptahedra R, S, A, B (DICTO's construction, as hepta.js): the tetrahedron (centre, face point, edge),
 *     face point the corner mean, its three outer corners cut a third of the way along the edges; 3 triangles, 3 pentagons,
 *     1 hexagon. R from the 12 regular faces (60 pieces), S, A, B from the 60 irregular faces (60, 60 + 60, 60 + 60). All
 *     four fill space by #126 Corollary 2 (Lean `corollary2`): R and S (each with a mirror plane) with copies of themselves;
 *     A and B are chiral and fill space together with their mirror twins A' and B' (also pieces of the die; here as pieces of
 *     their own, A_TWIN and B_TWIN, so both hands can be placed).
 * Building: every face of every shape can be attached in Polyhedraverse's free build (all faces eligible, none routed through
 * the DICTO Heptahedra recipes); a face takes any piece with a congruent face.
 * Scale: the die's regular pentagons have the app's edge 1. Each shape is centred on the mean of its corners (the die on its
 * centre); faces wound outward (all are convex). `pentaHepta.key` names the shape (the app's names in seven languages).
 * Not yet exact: double-precision coordinates of one member, to be settled exactly later.
 */
import { specOf } from './stellaJewel.js';
import { heptaPiece } from './hepta.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mean = (P) => P.reduce((s, p) => s.map((x, i) => x + p[i] / P.length), [0, 0, 0]);

/** The study's coordinates (the die's support number 1 on its five-fold directions). */
const RAW = {
  DIE: {
    vertices: [[0.8956315438740371, -0.45295075320557265, -0.26332181226268037], [-0.9962115261791623, -0.2902089232480168, 0], [-0.895631543874037, -0.4529507532055725, -0.26332181226268087], [-0.16274182995755573, -0.7328897139164817, -0.7162725654682529], [-0.7328897139164818, -0.7162725654682526, -0.16274182995755587], [-0.7162725654682529, -0.16274182995755548, 0.7328897139164816], [-0.5926686538652182, -0.592668653865218, 0.5926686538652183], [-0.7328897139164818, -0.7162725654682526, 0.16274182995755548], [-0.8956315438740372, -0.45295075320557227, 0.26332181226268053], [-0.5269409728810054, -0.8526084041864035, 0.32566743130539827], [-0.8526084041864036, -0.32566743130539794, 0.5269409728810055], [-0.45295075320557265, -0.26332181226268064, 0.895631543874037], [-0.29020892324801717, 0, 0.9962115261791621], [0.5926686538652182, 0.5926686538652182, 0.5926686538652182], [0.8526084041864036, 0.3256674313053983, 0.5269409728810057], [0.5269409728810056, 0.8526084041864036, 0.32566743130539827], [0.4529507532055727, 0.26332181226268064, -0.895631543874037], [0.32566743130539844, 0.5269409728810052, -0.8526084041864037], [-0.895631543874037, 0.45295075320557254, -0.2633218122626807], [-0.5926686538652183, -0.5926686538652183, -0.5926686538652179], [-0.45295075320557254, -0.2633218122626807, -0.8956315438740371], [-0.32566743130539855, -0.5269409728810054, -0.8526084041864036], [0.7162725654682528, 0.16274182995755573, 0.7328897139164816], [0.7328897139164817, -0.7162725654682528, -0.1627418299575552], [-0.36628937215535107, -0.9589580260205699, 0], [-0.26332181226268075, -0.895631543874037, -0.4529507532055726], [-0.5269409728810059, -0.8526084041864032, -0.3256674313053986], [-0.2633218122626807, -0.895631543874037, 0.45295075320557254], [0, -0.9962115261791621, 0.29020892324801706], [0.9589580260205699, 0, -0.3662893721553512], [0.7162725654682529, -0.1627418299575557, -0.7328897139164816], [0.716272565468253, 0.1627418299575557, -0.7328897139164818], [0.8526084041864035, -0.32566743130539816, -0.5269409728810055], [0.45295075320557265, -0.2633218122626809, -0.8956315438740369], [0, -0.36628937215535123, -0.9589580260205698], [0.2902089232480171, 0, -0.9962115261791621], [-0.9589580260205698, 0, 0.3662893721553516], [-0.9962115261791621, 0.29020892324801717, 0], [-1.053881945762011, 0, 0], [-0.5926686538652178, 0.5926686538652186, -0.592668653865218], [0.7328897139164816, 0.7162725654682528, 0.16274182995755573], [0.9962115261791621, 0.29020892324801706, 0], [0.895631543874037, 0.4529507532055726, 0.26332181226268075], [0.26332181226268075, 0.895631543874037, 0.4529507532055726], [0.16274182995755573, 0.7328897139164816, 0.7162725654682529], [-0.29020892324801695, 0, -0.9962115261791621], [0, 0.3662893721553512, -0.9589580260205698], [-0.45295075320557265, 0.26332181226268075, -0.8956315438740369], [0, 0, -1.053881945762011], [-0.3256674313053982, 0.5269409728810057, -0.8526084041864035], [0.3662893721553517, 0.9589580260205697, 0], [-0.7162725654682529, 0.16274182995755557, -0.7328897139164817], [-0.9589580260205697, 0, -0.36628937215535173], [-0.7162725654682529, -0.16274182995755565, -0.7328897139164815], [-0.8526084041864036, 0.32566743130539816, -0.5269409728810056], [-0.8526084041864036, -0.32566743130539816, -0.5269409728810057], [0.4529507532055726, 0.26332181226268075, 0.895631543874037], [0, 0.36628937215535173, 0.9589580260205698], [0.29020892324801706, 0, 0.9962115261791621], [0.3256674313053982, 0.5269409728810057, 0.8526084041864036], [0, 0, 1.053881945762011], [0.5926686538652177, -0.5926686538652185, -0.5926686538652184], [0.1627418299575556, -0.7328897139164816, -0.716272565468253], [0.32566743130539827, -0.5269409728810057, -0.8526084041864035], [0.366289372155351, -0.9589580260205699, 0], [0, -0.9962115261791622, -0.290208923248017], [0.26332181226268064, -0.8956315438740371, -0.45295075320557243], [0, -1.053881945762011, 0], [0.5269409728810053, -0.8526084041864036, -0.32566743130539827], [0.9589580260205697, 0, 0.3662893721553517], [0.9962115261791621, -0.2902089232480173, 0], [1.053881945762011, 0, 0], [0, -0.3662893721553512, 0.9589580260205699], [-0.16274182995755554, -0.7328897139164817, 0.7162725654682529], [-0.32566743130539844, -0.5269409728810054, 0.8526084041864036], [0.5926686538652182, 0.592668653865218, -0.5926686538652183], [0.895631543874037, 0.45295075320557227, -0.26332181226268037], [0.7328897139164817, 0.7162725654682529, -0.16274182995755537], [0.8526084041864036, 0.32566743130539844, -0.5269409728810056], [0.5269409728810057, 0.8526084041864035, -0.32566743130539816], [0, 0.9962115261791622, 0.290208923248017], [0, 1.053881945762011, 0], [0.16274182995755562, 0.7328897139164818, -0.7162725654682527], [-0.2633218122626804, 0.8956315438740372, -0.4529507532055723], [-0.16274182995755543, 0.7328897139164818, -0.7162725654682528], [0.2633218122626807, 0.895631543874037, -0.45295075320557254], [0, 0.9962115261791621, -0.29020892324801706], [0.7328897139164817, -0.7162725654682528, 0.1627418299575558], [0.8956315438740369, -0.4529507532055726, 0.2633218122626805], [-0.36628937215535107, 0.9589580260205699, 0], [-0.7328897139164817, 0.7162725654682527, -0.1627418299575558], [-0.5269409728810057, 0.8526084041864036, -0.32566743130539777], [-0.45295075320557254, 0.2633218122626806, 0.895631543874037], [-0.7162725654682528, 0.16274182995755554, 0.7328897139164816], [0.45295075320557243, -0.2633218122626807, 0.8956315438740371], [0.7162725654682528, -0.1627418299575556, 0.7328897139164816], [0.8526084041864034, -0.325667431305398, 0.5269409728810057], [-0.7328897139164817, 0.7162725654682528, 0.16274182995755518], [-0.8956315438740371, 0.45295075320557254, 0.2633218122626805], [-0.8526084041864035, 0.32566743130539827, 0.5269409728810054], [0.16274182995755537, -0.7328897139164817, 0.7162725654682529], [0.5926686538652179, -0.592668653865218, 0.5926686538652185], [0.26332181226268037, -0.8956315438740371, 0.4529507532055723], [0.32566743130539816, -0.5269409728810055, 0.8526084041864036], [0.5269409728810052, -0.8526084041864037, 0.3256674313053988], [-0.26332181226268064, 0.895631543874037, 0.4529507532055724], [-0.5926686538652178, 0.5926686538652184, 0.5926686538652183], [-0.1627418299575556, 0.7328897139164816, 0.7162725654682528], [-0.5269409728810053, 0.8526084041864037, 0.3256674313053981], [-0.3256674313053981, 0.5269409728810057, 0.8526084041864035]],
    faces: [[107, 44, 43, 80, 105], [94, 95, 22, 56, 58], [100, 73, 27, 28, 102], [65, 25, 3, 62, 66], [76, 77, 40, 42, 41], [92, 93, 5, 11, 12], [47, 45, 20, 53, 51], [33, 35, 16, 31, 30], [86, 85, 82, 84, 83], [87, 23, 0, 70, 88], [7, 8, 1, 2, 4], [97, 90, 18, 37, 98], [80, 43, 15, 50, 81], [60, 58, 56, 59, 57], [28, 27, 9, 24, 67], [65, 67, 24, 26, 25], [108, 105, 80, 81, 89], [41, 42, 14, 69, 71], [60, 12, 11, 74, 72], [34, 21, 20, 45, 48], [40, 15, 13, 14, 42], [48, 35, 33, 63, 34], [86, 81, 50, 79, 85], [64, 68, 23, 87, 104], [66, 68, 64, 67, 65], [103, 94, 58, 60, 72], [104, 102, 28, 67, 64], [109, 107, 105, 108, 106], [36, 38, 1, 8, 10], [55, 2, 1, 38, 52], [79, 75, 17, 82, 85], [71, 70, 0, 32, 29], [46, 17, 16, 35, 48], [96, 69, 14, 22, 95], [26, 4, 2, 55, 19], [44, 59, 13, 15, 43], [7, 9, 6, 10, 8], [38, 37, 18, 54, 52], [46, 48, 45, 47, 49], [109, 92, 12, 60, 57], [20, 21, 19, 55, 53], [97, 108, 89, 91, 90], [84, 82, 17, 46, 49], [63, 33, 30, 32, 61], [91, 89, 81, 86, 83], [62, 63, 61, 68, 66], [41, 71, 29, 78, 76], [61, 32, 0, 23, 68], [96, 95, 94, 103, 101], [101, 103, 100, 102, 104], [57, 59, 44, 107, 109], [100, 103, 72, 74, 73], [73, 74, 6, 9, 27], [99, 93, 92, 109, 106], [19, 21, 3, 25, 26], [39, 54, 18, 90, 91], [37, 38, 36, 99, 98], [52, 54, 51, 53, 55], [79, 50, 15, 40, 77], [36, 10, 5, 93, 99], [76, 78, 75, 79, 77], [22, 14, 13, 59, 56], [70, 71, 69, 96, 88], [74, 11, 5, 10, 6], [78, 31, 16, 17, 75], [9, 7, 4, 26, 24], [63, 62, 3, 21, 34], [51, 54, 39, 49, 47], [106, 108, 97, 98, 99], [84, 49, 39, 91, 83], [31, 78, 29, 32, 30], [101, 104, 87, 88, 96]],
  },
  SYM: {
    vertices: [[0, 0, 0], [0, 0.8506508083520399, 0.5257311121191336], [0.8506508083520397, 0.5257311121191335, 0], [0.21303182111011765, 0.8142606288952594, 0.5846116593369127], [0.2633218122626798, 0.895631543874037, 0.45295075320557254], [0.8142606288952592, 0.5846116593369127, 0.2130318211101186], [0.7328897139164813, 0.7162725654682534, 0.16274182995755576], [0.5269409728810068, 0.8526084041864032, 0.3256674313053972], [0.592668653865218, 0.5926686538652182, 0.5926686538652182]],
    faces: [[4, 1, 3], [5, 2, 6], [3, 1, 0, 8], [8, 0, 2, 5], [4, 3, 8, 7], [7, 6, 2, 0, 1, 4], [7, 8, 5, 6]],
  },
  R: {
    vertices: [[0, 0, 0], [0, 0.5671005389013599, 0.35048740807942236], [-0.0542472766525185, 0.8113971102068538, 0.5892449299021733], [0.054247276652518606, 0.8113971102068538, 0.5892449299021734], [-0.10849455330503706, 0.48859314261098774, 0.47751504364550185], [-0.10849455330503704, 0.7721434120616677, 0.652758747685213], [-0.05424727665251848, 0.7328897139164816, 0.7162725654682528], [0.10849455330503716, 0.48859314261098774, 0.4775150436455019], [0.10849455330503717, 0.7721434120616677, 0.652758747685213], [0.054247276652518626, 0.7328897139164816, 0.7162725654682528]],
    faces: [[7, 8, 9], [5, 4, 6], [3, 1, 2], [2, 1, 0, 4, 5], [6, 4, 0, 7, 9], [9, 8, 3, 2, 5, 6], [8, 7, 0, 1, 3]],
  },
  S: {
    vertices: [[0, 0, 0], [0.1542069543065384, 0.6343055261362911, 0.14251028103453173], [0.1542069543065384, 0.9663760348626784, 0.23924658878387073], [0.24198089172743198, 0.9328493740943034, 0.2934938654363892], [0, 0.6641410174527748, 0.193472615498678], [0.07710347715326918, 0.9812937805209203, 0.2647277560159439], [0.08777393742089355, 0.9626848654107871, 0.34445619990053555], [0.17554787484178716, 0.5970876959160246, 0.30196716880371505], [0.2526513519950564, 0.9142404589841702, 0.3732223093209809], [0.17554787484178716, 0.9291582046424121, 0.39870347655305405]],
    faces: [[7, 8, 9], [5, 4, 6], [3, 1, 2], [6, 4, 0, 7, 9], [8, 7, 0, 1, 3], [2, 1, 0, 4, 5], [8, 3, 2, 5, 6, 9]],
  },
  A: {
    vertices: [[0, 0, 0], [0.1542069543065384, 0.6343055261362911, 0.14251028103453173], [0.24198089172743198, 0.9328493740943034, 0.2934938654363892], [0.3298539452668736, 0.9185083275317589, 0.25106609146966447], [0.17554787484178716, 0.5970876959160246, 0.30196716880371505], [0.2526513519950564, 0.9142404589841702, 0.3732223093209809], [0.35119486580212234, 0.8812904973114924, 0.4105229792388478], [0.3512939819206704, 0.5684056027909357, 0.2171116208702655], [0.4283974590739396, 0.8855583658590812, 0.28836676138753137], [0.439067919341564, 0.8669494507489479, 0.368095205272123]],
    faces: [[7, 8, 9], [5, 4, 6], [3, 1, 2], [6, 4, 0, 7, 9], [2, 1, 0, 4, 5], [9, 8, 3, 2, 5, 6], [8, 7, 0, 1, 3]],
  },
  B: {
    vertices: [[0, 0, 0], [0.1542069543065384, 0.6343055261362911, 0.14251028103453173], [0.3298539452668736, 0.9185083275317589, 0.25106609146966447], [0.2763034116916556, 0.9539582014764809, 0.14251028103453175], [0.3512939819206704, 0.5684056027909357, 0.2171116208702655], [0.4283974590739396, 0.8855583658590812, 0.28836676138753137], [0.4733904393057876, 0.8880582781311255, 0.21711162087026553], [0.24419291477023444, 0.6393053506803797, 0], [0.3212963919235037, 0.9564581137485253, 0.07125514051726593], [0.4198399057305696, 0.9235081520758476, 0.10855581043513282]],
    faces: [[5, 4, 6], [7, 8, 9], [3, 1, 2], [2, 1, 0, 4, 5], [6, 4, 0, 7, 9], [8, 7, 0, 1, 3], [9, 8, 3, 2, 5, 6]],
  },
};

/** Scale to the app's edge: the die's regular pentagon edge (0.3254836599151113 in the study frame) becomes 1. */
export const PENTA_DIE_SCALE = 3.072350852453877;
/** The shapes, in list order: the die, the symmetry heptahedron, the #126 kinds R, S, A, B, and the mirror twins A' and B' as
 *  pieces of their own (both hands, to build with; DICTO 2026-12-05). */
export const PENTA_HEPTA_KEYS = ['DIE', 'SYM', 'R', 'S', 'A', 'B', 'A_TWIN', 'B_TWIN', 'RD_H', 'RD_H_TWIN', 'RT_H', 'RT_H_TWIN'];
// The rhombic dodecahedron's own DICTO heptahedron (DICTO 2026-12-05: "an alternative RD heptahedron that builds the RD and is different
// to the cube one"; "build that on the same study branch"): each of the RD's 12 rhombi split into 4 triangles from its centre gives 48
// congruent tetrahedra from the RD's centre (24 and 24 mirror images; corners on a 2-, 4- and 3-fold axis: the RD's smallest symmetry
// pieces), cut as in #126 (outer corners by a third). RD corners (+-1,+-1,+-1) and (+-2,0,0) etc., edge sqrt 3; shown at edge 1.
// Fills space with its mirror twin by #126 Corollary 2; 48 of them (24 + 24) build the RD with pits at the cut corners (8/9 of it).
const RD_TET = [[0, 0, 0], [1, 1, 0], [2, 0, 0], [1, 1, 1]];
// The rhombic triacontahedron's DICTO heptahedron (DICTO 2026-12-09: "go ahead draft the paper and add app pieces"; research study
// 2026-12-08-rt-pyramid, scripts rt_hepta_kinds.py and rt_hepta_chirality.py): each of the RT's 30 golden rhombi split into 4 triangles
// from its centre gives 120 congruent tetrahedra from the RT's centre (60 and 60 mirror images; corners on a 2-, 3- and 5-fold axis),
// cut as in #126 (outer corners by a third). Exact: RT face centre (phi^2, 0, 0), a 3-fold corner (phi^2, 1, 0) and a 5-fold corner
// (phi^2, 0, phi) (the RT as the zonohedron of the six vectors (0, +-1, phi) and their cyclic shifts, edge sqrt(1 + phi^2)); shown at
// edge 1. The piece is chiral; it fills space with its mirror twin by #126 Corollary 2; 120 of them (60 + 60) build the RT with pits at
// the cut corners (8/9 of it), although neither the RT nor its centre pyramid fills space.
const PHI = (1 + Math.sqrt(5)) / 2;
const RT_TET = [[0, 0, 0], [PHI * PHI, 0, 0], [PHI * PHI, 1, 0], [PHI * PHI, 0, PHI]];
const NAME = { DIE: 'Penta-die', SYM: 'Penta-die symmetry heptahedron', R: 'Penta-die heptahedron R', S: 'Penta-die heptahedron S', A: 'Penta-die heptahedron A', B: 'Penta-die heptahedron B', A_TWIN: "Penta-die heptahedron A′ (mirror twin of A)", B_TWIN: "Penta-die heptahedron B′ (mirror twin of B)" , RD_H: 'RD heptahedron', RD_H_TWIN: 'RD heptahedron (mirror twin)', RT_H: 'RT heptahedron', RT_H_TWIN: 'RT heptahedron (mirror twin)' };
// Neutral tones (no element colours): slate for the die's regular-face kind R, tans for the others.
const TONE = { DIE: 0xcebb96, SYM: 0xcebb96, R: 0x8c98aa, S: 0xdecca6, A: 0xc9b084, B: 0xb09268, A_TWIN: 0xa18d6a, B_TWIN: 0x8d7553, RD_H: 0x9fb0a0, RD_H_TWIN: 0x7e8f80, RT_H: 0xb4a896, RT_H_TWIN: 0x938776 };   // twins a shade darker, as in the study's render
/** Whether copies of the shape (with its mirror twin where named) fill space. */
export const PENTA_HEPTA_FILLS = { DIE: false, SYM: false, R: true, S: true, A: 'with its mirror twin', B: 'with its mirror twin', A_TWIN: 'with its mirror twin', B_TWIN: 'with its mirror twin', RD_H: 'with its mirror twin', RD_H_TWIN: 'with its mirror twin', RT_H: 'with its mirror twin', RT_H_TWIN: 'with its mirror twin' };
// A mirror twin: the piece reflected in a plane (x -> -x); its faces are wound outward again below. Any reflection gives the
// twin up to a turn (the die's own A' and B' are the images of A and B in the face's mirror).
const twin = ({ vertices, faces }) => ({ vertices: vertices.map(([x, y, z]) => [-x, y, z]), faces });
RAW.A_TWIN = twin(RAW.A);
RAW.B_TWIN = twin(RAW.B);
RAW.RD_H = heptaPiece(RD_TET);
RAW.RD_H_TWIN = twin(RAW.RD_H);
RAW.RT_H = heptaPiece(RT_TET);
RAW.RT_H_TWIN = twin(RAW.RT_H);

// Wind every face outward (each shape is convex: outward = away from its centroid).
function outward(V, faces) {
  const c = mean(V);
  return faces.map((f) => {
    const [a, b, d] = f.map((i) => V[i]);
    return dot(cross(sub(b, a), sub(d, a)), sub(a, c)) < 0 ? [...f].reverse() : f;
  });
}

/**
 * The contacts inside the assembled Penta-die (360 pieces; penta-die-contacts.js finds them and the unit test checks this table):
 * 540 face-to-face contacts, all pentagon on pentagon: 7 classes up to the die's full symmetry Ih, 9 up to its rotations (S on A and
 * S on A', A on B and A' on B' are mirror images of each other). Coloured by the 9: a piece and its mirror twin then differ in colour
 * on the two faces where they would otherwise pass for each other (A on S's face that takes A', and so on). "Spoke": two pieces of
 * one die face, meeting on the triangle (centre, face point, corner); "edge": pieces of two neighbouring die faces, meeting on the
 * triangle (centre, the die edge). Colours: a neutral categorical palette, labels only (none of the five solids' colours).
 */
export const PENTA_DIE_CONTACT_CLASSES = [
  { id: 'RR', pair: ['R', 'R'], where: 'spoke', colour: 0xf28e2b },          // orange: R on R round a regular face
  { id: 'RS', pair: ['R', 'S'], where: 'edge', colour: 0x3fb8af },           // teal: R on S across a regular face's edge
  { id: 'SA', pair: ['S', 'A'], where: 'spoke', colour: 0xff8fb1 },          // pink: S on A in an irregular face
  { id: "SA'", pair: ['S', 'A_TWIN'], where: 'spoke', colour: 0xd9b77e },    // sand: S on A' (the mirror image of S on A)
  { id: 'AB', pair: ['A', 'B'], where: 'spoke', colour: 0x9c6a3c },          // brown: A on B in an irregular face
  { id: "AA'", pair: ['A', 'A_TWIN'], where: 'edge', colour: 0xa3a83a },     // olive: A on A' across an edge of two irregular faces
  { id: "BB'e", pair: ['B', 'B_TWIN'], where: 'edge', colour: 0x8fa8c8 },    // slate: B on B' across an edge of two irregular faces
  { id: "BB's", pair: ['B', 'B_TWIN'], where: 'spoke', colour: 0x9b3d63 },   // wine: B on B' at an irregular face's mirror corner
  { id: "A'B'", pair: ['A_TWIN', 'B_TWIN'], where: 'spoke', colour: 0xbfe3ea }, // ice: A' on B' (the mirror image of A on B)
];
/** Faces with no partner inside the die: the hexagon (on the die's surface) and the triangles (pit walls: at a corner, at a face point). */
export const PENTA_DIE_OPEN_COLOURS = { hex: 0xd2cdc4, cornerPit: 0x6e6e76, facePit: 0x50505a };
/** Each building piece's faces (the shape's own face indices): its contact class (index into PENTA_DIE_CONTACT_CLASSES) or open kind. */
const T3 = ['cornerPit', 'cornerPit', 'facePit'];
export const PENTA_DIE_FACE_CONTACT = {
  R: [...T3, 0, 1, 'hex', 0],
  S: [...T3, 1, 2, 3, 'hex'],
  A: [...T3, 5, 2, 'hex', 4],
  B: [...T3, 4, 6, 7, 'hex'],
  A_TWIN: [...T3, 5, 3, 'hex', 8],
  B_TWIN: [...T3, 8, 6, 7, 'hex'],
};
// A pentagon's marked edge, as [i, j] (corner indices in face order): the one it shares with the piece's hexagon (on the die's surface).
// The R-S face is the one mirror-symmetric pentagon (its two edges from the centre are equal), and R and S each have a mirror there, so
// a surface mark would also line up for R on R or S on S across it: there the mark is the edge from the centre, leaving the kept corner
// on R's side and entering it on S's (one edge of the die, seen from its two sides).
function markedEdge(k, spec, fi) {
  const f = spec.faces[fi], n = f.length;
  if ((k === 'R' && fi === 4) || (k === 'S' && fi === 3)) {
    const kept = spec.vertices.findIndex((_, i) => spec.faces.every((g) => !g.includes(i) || g.length === 5)), at = f.indexOf(kept);
    return k === 'R' ? [kept, f[(at + 1) % n]] : [f[(at + n - 1) % n], kept];
  }
  const hex = spec.faces.find((g) => g.length === 6);
  for (let i = 0; i < n; i++) { const a = f[i], b = f[(i + 1) % n]; if (hex.includes(a) && hex.includes(b)) return [a, b]; }
  return null;
}

/** The Polyhedraverse id of a shape. */
export const pentaHeptaId = (key) => `PENTA_DIE_HEPTA_${key}`;

export const PENTA_HEPTA_ADDITIONS = Object.fromEntries(PENTA_HEPTA_KEYS.map((k) => {
  const id = pentaHeptaId(k), { vertices, faces } = RAW[k];
  const c = k === 'DIE' ? [0, 0, 0] : mean(vertices);
  const scale = k.startsWith('RD_') ? 1 / Math.sqrt(3) : k.startsWith('RT_') ? 1 / Math.sqrt(1 + PHI * PHI) : PENTA_DIE_SCALE;
  const V = vertices.map((v) => sub(v, c).map((x) => x * scale));
  const spec = specOf(id, NAME[k], V, outward(V, faces), true, 1);
  const contact = PENTA_DIE_FACE_CONTACT[k];
  if (!contact) return [id, { ...spec, faceColours: spec.faces.map(() => TONE[k]), pentaHepta: { key: k } }];
  // True-contact colours (DICTO 2026-12-05, approved: "TRUE-CONTACT colours plus edge marks"): each pentagon in its contact class's
  // colour, the hexagon (die surface) light, the triangles (pit walls) dark; each pentagon's mark on one edge (markedEdge).
  const faceColours = contact.map((c) => (typeof c === 'number' ? PENTA_DIE_CONTACT_CLASSES[c].colour : PENTA_DIE_OPEN_COLOURS[c]));
  const faceMarks = spec.faces.map((f, fi) => (typeof contact[fi] === 'number' ? markedEdge(k, spec, fi) : null));
  return [id, { ...spec, faceColours, faceMarks, pentaHepta: { key: k, contact } }];
}));
export const PENTA_HEPTA_ADDITION_IDS = Object.keys(PENTA_HEPTA_ADDITIONS);
