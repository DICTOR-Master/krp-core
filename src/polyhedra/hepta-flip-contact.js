/**
 * The hexagon to hexagon flip as a true contact (DICTO 2026-12-06: Best fits offered two placements on a piece's hexagon, the true flip
 * and a turned look-alike, since the hexagon fits in more than one turn). For the study families with true contacts (Penta-die,
 * Archimedean, Catalan and Fullerene heptahedra), a placement of piece b on the hexagon of piece a is true exactly when it is a's flip:
 * b is a's flip kind (the piece itself, or its mirror twin for a chiral piece) and b's corners are a's corners point-reflected through
 * the centre of a's hexagon (= the centre of a's parallelepiped, #126: the centroid of the three cut corners).
 */
import { PENTA_DIE_FLIP_KIND, placedCorners } from './penta-die-contacts.js';
import { TI_FLIP_KIND } from './archimedean-contacts.js';
import { PH_FLIP_KIND } from './catalan-contacts.js';
import { pentaHeptaId } from './penta-die-hepta.js';
import { archHeptaId } from './archimedean-hepta.js';
import { catHeptaId } from './catalan-hepta.js';
import { FULLERENE_CAGES, fullHeptaId } from './fullerene-hepta.js';

/** The id of a building piece's flip (its point reflection), or null when the spec is not such a piece. */
export function flipPartnerId(spec) {
  if (spec?.pentaHepta?.contact) return pentaHeptaId(PENTA_DIE_FLIP_KIND[spec.pentaHepta.key]);
  if (spec?.archHepta?.contact) return archHeptaId(TI_FLIP_KIND[spec.archHepta.key]);
  if (spec?.catHepta?.contact) return catHeptaId(PH_FLIP_KIND[spec.catHepta.key]);
  if (spec?.famHepta?.contact) return spec.famHepta.flip;   // the families built up (family-hepta.js)
  if (spec?.fullHepta?.contact) return fullHeptaId(spec.fullHepta.cage, FULLERENE_CAGES[spec.fullHepta.cage].flipKind[spec.fullHepta.key]);
  return null;
}

/** Is piece b (spec, position, quaternion) placed on the hexagon fa of piece a exactly a's flip? */
export function isHexFlip(sa, pa, qa, fa, sb, pb, qb, tol = 1e-6) {
  if (sa?.faces?.[fa]?.length !== 6 || !sb || flipPartnerId(sa) !== sb.id) return false;
  const A = placedCorners(sa, pa, qa), B = placedCorners(sb, pb, qb), H = sa.faces[fa].map((i) => A[i]);
  const c = H.reduce((s, p) => s.map((x, k) => x + p[k] / 6), [0, 0, 0]);
  const R = A.map((p) => p.map((x, k) => 2 * c[k] - x));
  return R.length === B.length && R.every((r) => B.some((b) => Math.hypot(b[0] - r[0], b[1] - r[1], b[2] - r[2]) < tol));
}
