/**
 * The combined registry across every polyhedron family. Individual family
 * files (deltahedra.ts, platonic.ts, archimedean.ts, johnson.ts, catalan.ts,
 * prisms.ts) stay independently importable for family-specific logic (the
 * D10<->D12 rewrite rule only ever needs DELTAHEDRA, for instance) — this
 * file is for anything that should work across all of them, like the shape
 * picker and the assembly graph's validation.
 */
import { DELTAHEDRA, DELTAHEDRON_IDS } from './deltahedra.js';
import { PLATONIC_ADDITIONS, PLATONIC_ADDITION_IDS } from './platonic.js';
import { ARCHIMEDEAN_ADDITIONS, ARCHIMEDEAN_ADDITION_IDS } from './archimedean.js';
import { JOHNSON_ADDITIONS, JOHNSON_ADDITION_IDS } from './johnson.js';
import { CATALAN_ADDITIONS, CATALAN_ADDITION_IDS } from './catalan.js';
import { PRISM_ANTIPRISM_ADDITIONS, PRISM_ANTIPRISM_ADDITION_IDS } from './prisms.js';
import { MISCELLANEOUS_ADDITIONS, MISCELLANEOUS_ADDITION_IDS } from './miscellaneous/index.js';
import { APERIODIC_ADDITIONS, APERIODIC_ADDITION_IDS } from './aperiodic.js';
import { STELLA_JEWEL_ADDITIONS, STELLA_JEWEL_ADDITION_IDS } from './stellaJewel.js';
import { SUNSTAR_ADDITIONS, SUNSTAR_ADDITION_IDS } from './sunstar.js';
import { HEXA_ADDITIONS, HEXA_ADDITION_IDS } from './hexa.js';
import { DODECA13_ADDITIONS, DODECA13_ADDITION_IDS } from './dodeca13.js';
import { EDGE_ROOF_ADDITIONS, EDGE_ROOF_ADDITION_IDS } from './edgeRoof.js';
import { UNBORN_ADDITIONS, UNBORN_ADDITION_IDS } from './unborn.js';
import { GOLDEN_SPLIT_ADDITIONS, GOLDEN_SPLIT_ADDITION_IDS } from './golden-split.js';
import { DELIAN_BOND_ADDITIONS, DELIAN_BOND_ADDITION_IDS } from './delian-bond.js';
import { KIT13_ADDITIONS, KIT13_ADDITION_IDS, KITS13 as KITS13_BASE } from './kits13.js';
import { CLEO_SPHERE_ADDITIONS, CLEO_SPHERE_ADDITION_IDS, CLEO_SPHERE_KITS } from './cleo-sphere.js';
import { CLEO_TOWERS_ADDITIONS, CLEO_TOWERS_KITS } from './cleo-towers.js';
import { SCURVE_OCTET_ADDITIONS, SCURVE_OCTET_KITS } from './scurve-octet.js';
import { BALL_SET_ADDITIONS, BALL_SET_KITS } from './ball-set.js';
import { TETOKTJIRU_ADDITIONS, TETOKTJIRU_KITS } from './tetoktjiru.js';
import { TETRAPOD_ADDITIONS } from './tetrapod-pieces.js';
import { STAR_CORES_ADDITIONS } from './star-cores-solids.js';
import { STAR_CORES_SHAPE_ADDITIONS } from './star-cores-shapes.js';
import { NARCISSUS_ADDITIONS } from './narcissus.js';
import { GREAT_ICO_ADDITIONS, GREAT_ICO_KITS } from './great-icosahedron.js';
import { STAR_KITS } from './star-kits.js';
import { MOSSERI_SADOC_ADDITIONS, MOSSERI_SADOC_ADDITION_IDS } from './mosseri-sadoc.js';
import { REULEAUX_ADDITIONS, REULEAUX_ADDITION_IDS } from './reuleaux.js';
import { HEPTA_ADDITIONS, HEPTA_ADDITION_IDS } from './hepta.js';
import { PENTA_HEPTA_ADDITIONS, PENTA_HEPTA_ADDITION_IDS } from './penta-die-hepta.js';
import { ARCH_HEPTA_ADDITIONS, ARCH_HEPTA_ADDITION_IDS } from './archimedean-hepta.js';
import { CAT_HEPTA_ADDITIONS, CAT_HEPTA_ADDITION_IDS } from './catalan-hepta.js';
import { FAM_HEPTA_ADDITIONS, FAM_HEPTA_ADDITION_IDS } from './family-hepta.js';
import { FULL_HEPTA_ADDITIONS, FULL_HEPTA_ADDITION_IDS } from './fullerene-hepta.js';
import { TRANSITIONAL_ADDITIONS, TRANSITIONAL_IDS } from './transitional.js';
import { BRIDGE_ADDITIONS, BRIDGE_ADDITION_IDS } from './bridges.js';
import { STELLATION_ADDITIONS, STELLATION_IDS } from './stellations/index.js';
export * from './core.js';
export { DELTAHEDRA, DELTAHEDRON_IDS } from './deltahedra.js';
export { PLATONIC_ADDITIONS, PLATONIC_ADDITION_IDS } from './platonic.js';
export { ARCHIMEDEAN_ADDITIONS, ARCHIMEDEAN_ADDITION_IDS } from './archimedean.js';
export { JOHNSON_ADDITIONS, JOHNSON_ADDITION_IDS } from './johnson.js';
export { CATALAN_ADDITIONS, CATALAN_ADDITION_IDS } from './catalan.js';
export { PRISM_ANTIPRISM_ADDITIONS, PRISM_ANTIPRISM_ADDITION_IDS } from './prisms.js';
export { MISCELLANEOUS_ADDITIONS, MISCELLANEOUS_ADDITION_IDS } from './miscellaneous/index.js';
export { APERIODIC_ADDITIONS, APERIODIC_ADDITION_IDS, APERIODIC_PAIRS } from './aperiodic.js';
export { STELLA_JEWEL_ADDITIONS, STELLA_JEWEL_ADDITION_IDS } from './stellaJewel.js';
export { SUNSTAR_ADDITIONS, SUNSTAR_ADDITION_IDS } from './sunstar.js';
export { HEXA_ADDITIONS, HEXA_ADDITION_IDS, HEXA_PARTS, HEXA_VOLUMES } from './hexa.js';
export { DODECA13_ADDITIONS, DODECA13_ADDITION_IDS, DODECA13_PARTS, DODECA13_VOLUMES } from './dodeca13.js';
export { EDGE_ROOF_ADDITIONS, EDGE_ROOF_ADDITION_IDS } from './edgeRoof.js';
export { UNBORN_ADDITIONS, UNBORN_ADDITION_IDS } from './unborn.js';
export { GOLDEN_SPLIT_ADDITIONS, GOLDEN_SPLIT_ADDITION_IDS } from './golden-split.js';
export { DELIAN_BOND_ADDITIONS, DELIAN_BOND_ADDITION_IDS } from './delian-bond.js';
export { KIT13_ADDITIONS, KIT13_ADDITION_IDS } from './kits13.js';
export { CLEO_SPHERE_ADDITIONS, CLEO_SPHERE_ADDITION_IDS } from './cleo-sphere.js';
export { CLEO_TOWERS_ADDITIONS, CLEO_TOWERS_ADDITION_IDS, CLEO_TOWERS_VOLUMES } from './cleo-towers.js';
export { SCURVE_OCTET_ADDITIONS, SCURVE_OCTET_ADDITION_IDS, SCURVE_OCTET_VOLUMES } from './scurve-octet.js';
export { BALL_SET_ADDITIONS, BALL_SET_ADDITION_IDS, BALL_SET_VOLUMES } from './ball-set.js';
export { TETOKTJIRU_ADDITIONS, TETOKTJIRU_ADDITION_IDS, TETOKTJIRU_VOLUMES } from './tetoktjiru.js';
export { TETRAPOD_ADDITIONS, TETRAPOD_ADDITION_IDS } from './tetrapod-pieces.js';
// DICTO's four Star Cores solids (D106–D109) and Kagemusha's crests (DICTO 2026-10-31, 2026-11-01).
export { STAR_CORES_ADDITIONS, STAR_CORES_SOLID_IDS, KAGEMUSHA_CREST_IDS } from './star-cores-solids.js';
export { STAR_CORES_SHAPE_ADDITIONS, STAR_CORES_SHAPE_IDS, STAR_CORES_LIST } from './star-cores-shapes.js';
export { NARCISSUS_ADDITIONS, NARCISSUS_IDS } from './narcissus.js';
export { GREAT_ICO_ADDITIONS, GREAT_ICO_ADDITION_IDS } from './great-icosahedron.js';
// The Mosseri–Sadoc tiles (DICTO 2026-10-23): t1 and t5, and Hound Tooth (t2) and Tricap (t3) from the DICTO Icosa world; AXE (t6) and Cleo (t4) are kit pieces.
// The Reuleaux Platonic Solids (DICTO 2026-10-21; DICTO's idea, paper #45): curved bodies, drawn from `curved`, fitted by their corners.
export { REULEAUX_ADDITIONS, REULEAUX_ADDITION_IDS, REULEAUX_RAW, REULEAUX_Q, reuleauxId } from './reuleaux.js';
// The DICTO Heptahedra (DICTO 2026-11-30, paper #126): one space-filling heptahedron for each Platonic solid, D I C T O.
export { HEPTA_ADDITIONS, HEPTA_ADDITION_IDS, HEPTA_SOLID_KEYS, HEPTA_COLOURS, HEPTA_TETRAHEDRON, heptaTetrahedra, heptaPiece, heptaCell, heptaReflected, heptaId } from './hepta.js';
// Penta-die heptahedra (study; DICTO 2026-12-05): the Penta-die, its symmetry heptahedron and its four #126 heptahedra.
export { PENTA_HEPTA_ADDITIONS, PENTA_HEPTA_ADDITION_IDS, PENTA_HEPTA_KEYS, PENTA_HEPTA_FILLS, PENTA_DIE_SCALE, pentaHeptaId } from './penta-die-hepta.js';
// Archimedean heptahedra (study; DICTO 2026-12-06): the truncated icosahedron and its #126 heptahedra P and H (H in two places).
export { ARCH_HEPTA_ADDITIONS, ARCH_HEPTA_ADDITION_IDS, ARCH_HEPTA_KEYS, ARCH_HEPTA_PIECE_KEYS, ARCH_HEPTA_FILLS, archHeptaId } from './archimedean-hepta.js';
// Catalan heptahedra (study; DICTO 2026-12-06): the pentagonal hexecontahedron and its #126 heptahedra S (three places) and L, L'.
export { FAM_HEPTA_ADDITIONS, FAM_HEPTA_ADDITION_IDS, FAM_HEPTA_DESTINATIONS, FAM_HEPTA_FILLS, FAM_HEPTA_SOLIDS, FAM_HEPTA_ARCH_IDS, FAM_HEPTA_CAT_IDS, FAM_HEPTA_CONTACT_CLASSES, FAM_OPEN_COLOURS, cutSolid, contactsOf, famMarksAlign } from './family-hepta.js';
export { CAT_HEPTA_ADDITIONS, CAT_HEPTA_ADDITION_IDS, CAT_HEPTA_KEYS, CAT_HEPTA_PIECE_KEYS, CAT_HEPTA_FILLS, catHeptaId } from './catalan-hepta.js';
// Fullerene heptahedra (study; DICTO 2026-12-06): one entry per cage, C60 first (the C60-proportioned pentakis dodecahedron and its piece).
export { FULL_HEPTA_ADDITIONS, FULL_HEPTA_ADDITION_IDS, FULL_HEPTA_PIECE_IDS, FULLERENE_CAGES, FULLERENE_CAGE_KEYS, fullHeptaId } from './fullerene-hepta.js';
export { MOSSERI_SADOC_ADDITIONS, MOSSERI_SADOC_ADDITION_IDS, MOSSERI_SADOC_TILES, MOSSERI_SADOC_IDS, mosseriSadocTile } from './mosseri-sadoc.js';
// The kits: the 13s and the octet's (kits13.js), the CLEO sphere's (DICTO 2026-10-14, cleo-sphere.js), and Cleo Towers and the OG core
// of Aktis beside it (DICTO 2026-10-20, cleo-towers.js).
export const KITS13 = { ...KITS13_BASE, ...CLEO_SPHERE_KITS, ...CLEO_TOWERS_KITS, ...TETOKTJIRU_KITS, ...BALL_SET_KITS, ...SCURVE_OCTET_KITS, ...STAR_KITS, ...GREAT_ICO_KITS };
export { TRANSITIONAL_ADDITIONS, TRANSITIONAL_IDS } from './transitional.js';
export { BRIDGE_ADDITIONS, BRIDGE_ADDITION_IDS, BRIDGES_3D_IDS } from './bridges.js';
export { STELLATION_ADDITIONS, STELLATION_IDS, stellationInfo } from './stellations/index.js';
export { isFaceEligibleForAttach } from './attachEligibility.js';
export const POLYHEDRA = {
  ...DELTAHEDRA,
  ...PLATONIC_ADDITIONS,
  ...ARCHIMEDEAN_ADDITIONS,
  ...JOHNSON_ADDITIONS,
  ...CATALAN_ADDITIONS,
  ...PRISM_ANTIPRISM_ADDITIONS,
  ...MISCELLANEOUS_ADDITIONS,
  ...APERIODIC_ADDITIONS,
  ...STELLA_JEWEL_ADDITIONS,
  ...SUNSTAR_ADDITIONS,
  ...HEXA_ADDITIONS,
  ...DODECA13_ADDITIONS,
  ...EDGE_ROOF_ADDITIONS,
  ...UNBORN_ADDITIONS,
  ...GOLDEN_SPLIT_ADDITIONS,
  ...DELIAN_BOND_ADDITIONS,
  ...KIT13_ADDITIONS,
  ...CLEO_SPHERE_ADDITIONS,
  ...CLEO_TOWERS_ADDITIONS,
  ...BALL_SET_ADDITIONS,
  ...TETOKTJIRU_ADDITIONS,
  ...SCURVE_OCTET_ADDITIONS,
  ...TETRAPOD_ADDITIONS,
  ...STAR_CORES_ADDITIONS,
  ...NARCISSUS_ADDITIONS,
  ...STAR_CORES_SHAPE_ADDITIONS,
  ...GREAT_ICO_ADDITIONS,
  ...MOSSERI_SADOC_ADDITIONS,
  ...REULEAUX_ADDITIONS,
  ...HEPTA_ADDITIONS,
  ...PENTA_HEPTA_ADDITIONS,
  ...ARCH_HEPTA_ADDITIONS,
  ...CAT_HEPTA_ADDITIONS,
  ...FAM_HEPTA_ADDITIONS,
  ...FULL_HEPTA_ADDITIONS,
  ...TRANSITIONAL_ADDITIONS,
  ...BRIDGE_ADDITIONS,
  ...STELLATION_ADDITIONS,
};
export const POLYHEDRON_IDS = [
  ...DELTAHEDRON_IDS,
  ...PLATONIC_ADDITION_IDS,
  ...ARCHIMEDEAN_ADDITION_IDS,
  ...JOHNSON_ADDITION_IDS,
  ...CATALAN_ADDITION_IDS,
  ...PRISM_ANTIPRISM_ADDITION_IDS,
  ...MISCELLANEOUS_ADDITION_IDS,
  ...APERIODIC_ADDITION_IDS,
  ...STELLA_JEWEL_ADDITION_IDS,
  ...SUNSTAR_ADDITION_IDS,
  ...HEXA_ADDITION_IDS,
  ...DODECA13_ADDITION_IDS,
  ...EDGE_ROOF_ADDITION_IDS,
  ...UNBORN_ADDITION_IDS,
  ...GOLDEN_SPLIT_ADDITION_IDS,
  ...DELIAN_BOND_ADDITION_IDS,
  ...KIT13_ADDITION_IDS,
  ...MOSSERI_SADOC_ADDITION_IDS,
  ...REULEAUX_ADDITION_IDS,
  ...HEPTA_ADDITION_IDS,
  ...PENTA_HEPTA_ADDITION_IDS,
  ...ARCH_HEPTA_ADDITION_IDS,
  ...CAT_HEPTA_ADDITION_IDS,
  ...FAM_HEPTA_ADDITION_IDS,
  ...FULL_HEPTA_ADDITION_IDS,
  ...TRANSITIONAL_IDS,
  ...BRIDGE_ADDITION_IDS,
  ...STELLATION_IDS,
];
