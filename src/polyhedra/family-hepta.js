/**
 * The heptahedra families built up (DICTO 2026-12-10: "go ahead and build the families up properly"): every Archimedean solid and every
 * Catalan solid not yet built (the truncated icosahedron, the pentagonal hexecontahedron and the rhombic dodecahedron have their own
 * modules) cut into DICTO Heptahedra as #126: the solid cut from its centre O into the tetrahedra (O, F, a, b), F where the face touches
 * the insphere (the foot of the perpendicular from O), ab an edge of that face; each cut at F, a, b by a third, O kept (heptaPiece).
 * Research study 2026-12-11-heptahedra-families (scripts/exact.py: exact in Q(√2), the tribonacci field and Q(ξ); 52 checks):
 *   - a shape is the tetrahedron up to congruence with O kept; an Archimedean solid gives one shape per kind of face, all achiral;
 *   - a piece is achiral exactly when its edge's two ends lie at one distance from O; otherwise both hands occur in the solid, and the
 *     mirror twin is a piece of its own (as the hexecontahedron's L and L′);
 *   - every piece fills space (#126 Corollary 2): achiral ones by congruent copies, chiral ones with the twin.
 * One entry per destination shape (DICTO 2026-12-10): FAM_HEPTA_DESTINATIONS maps each destination to its pieces. Here the shapes are
 * found from the solids' own corners in double precision (tolerance 1e-9 of the scale); the unit test checks every count against the
 * exact study. Neutral tones only (no element colours); a twin a shade darker. Contact colours and edge marks: to follow, per solid.
 */
import { specOf } from './stellaJewel.js';
import { heptaPiece } from './hepta.js';
import { ARCHIMEDEAN_ADDITIONS } from './archimedean.js';
import { CATALAN_ADDITIONS } from './catalan.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mean = (P) => P.reduce((s, p) => s.map((x, i) => x + p[i] / P.length), [0, 0, 0]);
const d2 = (a, b) => { const d = sub(a, b); return dot(d, d); };

/** The destinations, Archimedean solid then its Catalan dual, in the study's order (the three built elsewhere left out). */
export const FAM_HEPTA_SOLIDS = [
  ['TRUNCATED_TETRAHEDRON', 'A'], ['TRIAKIS_TETRAHEDRON', 'C'], ['CUBOCTAHEDRON', 'A'], ['TRUNCATED_CUBE', 'A'], ['TRIAKIS_OCTAHEDRON', 'C'],
  ['TRUNCATED_OCTAHEDRON', 'A'], ['TETRAKIS_HEXAHEDRON', 'C'], ['RHOMBICUBOCTAHEDRON', 'A'], ['DELTOIDAL_ICOSITETRAHEDRON', 'C'],
  ['TRUNCATED_CUBOCTAHEDRON', 'A'], ['DISDYAKIS_DODECAHEDRON', 'C'], ['SNUB_CUBE', 'A'], ['PENTAGONAL_ICOSITETRAHEDRON', 'C'],
  ['ICOSIDODECAHEDRON', 'A'], ['RHOMBIC_TRIACONTAHEDRON', 'C'], ['TRUNCATED_DODECAHEDRON', 'A'], ['TRIAKIS_ICOSAHEDRON', 'C'],
  ['PENTAKIS_DODECAHEDRON', 'C'], ['RHOMBICOSIDODECAHEDRON', 'A'], ['DELTOIDAL_HEXECONTAHEDRON', 'C'], ['TRUNCATED_ICOSIDODECAHEDRON', 'A'],
  ['DISDYAKIS_TRIACONTAHEDRON', 'C'], ['SNUB_DODECAHEDRON', 'A'],
];
const POLYGON = { 3: ['triangle', 'TRI'], 4: ['square', 'SQ'], 5: ['pentagon', 'PENT'], 6: ['hexagon', 'HEX'], 8: ['octagon', 'OCT'], 10: ['decagon', 'DEC'] };
const PERMS = [[0, 1, 2, 0], [0, 2, 1, 1], [1, 0, 2, 1], [1, 2, 0, 0], [2, 0, 1, 0], [2, 1, 0, 1]];   // [F,a,b] order, odd?

/** A solid cut as #126: its shapes, each { count, achiral, hands, tet (a '+' one), twin (a '−' one), faceSize, ends: [deg a, deg b] }. */
export function cutSolid(V, faces) {
  const deg = V.map((_, i) => faces.filter((f) => f.includes(i)).length);
  const scale = Math.max(...V.map((v) => dot(v, v))), tol = 1e-9 * scale;
  const shapes = [];
  for (const f of faces) {
    const a0 = V[f[0]], n = cross(sub(V[f[1]], a0), sub(V[f[2]], a0)), k = dot(n, a0) / dot(n, n), F = n.map((x) => x * k);
    f.forEach((ia, i) => {
      const ib = f[(i + 1) % f.length], a = V[ia], b = V[ib], Q = [F, a, b];
      const key = (q) => [dot(q[0], q[0]), dot(q[1], q[1]), dot(q[2], q[2]), d2(q[0], q[1]), d2(q[0], q[2]), d2(q[1], q[2])];
      const k0 = key(Q), hand = Math.sign(dot(F, cross(a, b)));
      for (const S of shapes) {
        const p = PERMS.find(([x, y, z]) => key([Q[x], Q[y], Q[z]]).every((v, j) => Math.abs(v - S.key[j]) < tol));
        if (p) { const h = hand * (p[3] ? -1 : 1); S.m.push(h); if (h < 0 && !S.twin) S.twin = [[0, 0, 0], F, a, b]; return; }
      }
      const achiral = PERMS.some(([x, y, z, odd]) => odd && key([Q[x], Q[y], Q[z]]).every((v, j) => Math.abs(v - k0[j]) < tol));
      shapes.push({ key: k0, m: [1], tet: hand > 0 ? [[0, 0, 0], F, a, b] : [[0, 0, 0], F, b, a], twin: null, achiral, faceSize: f.length,
                    ends: [deg[ia], deg[ib]].sort((x, y) => x - y) });
      if (hand < 0) shapes[shapes.length - 1].twin = [[0, 0, 0], F, a, b];
    });
  }
  return shapes.map((S) => ({ count: S.m.length, achiral: S.achiral, hands: { '+': S.m.filter((h) => h > 0).length, '-': S.m.filter((h) => h < 0).length },
                              tet: S.tet, twin: S.achiral ? null : S.twin, faceSize: S.faceSize, ends: S.ends }));
}
const cap = (s) => s.charAt(0) + s.slice(1).toLowerCase().replaceAll('_', ' ');
function outward(V, faces) {
  const c = mean(V);
  return faces.map((f) => { const [a, b, d] = f.map((i) => V[i]); return dot(cross(sub(b, a), sub(d, a)), sub(a, c)) < 0 ? [...f].reverse() : f; });
}
const TONES = [0xcebb96, 0x8c98aa, 0xb8a37a, 0x9fb0a0];   // neutral; a twin a shade darker (as the Penta-die's)
const darker = (c) => [16, 8, 0].reduce((s, sh) => s + (Math.round(((c >> sh) & 255) * 0.82) << sh), 0);

export const FAM_HEPTA_ADDITIONS = {};
/** Each destination's id → its piece ids (one entry per destination shape in the family lists). */
export const FAM_HEPTA_DESTINATIONS = {};
/** Whether copies of a piece fill space (#126 Corollary 2): true, or 'with its mirror twin'. */
export const FAM_HEPTA_FILLS = {};
export const FAM_HEPTA_ARCH_IDS = [], FAM_HEPTA_CAT_IDS = [];
for (const [solid, kind] of FAM_HEPTA_SOLIDS) {
  const S = (kind === 'A' ? ARCHIMEDEAN_ADDITIONS : CATALAN_ADDITIONS)[solid];
  const name = cap(solid), dest = `FAM_HEPTA_${solid}`, pieces = [];
  FAM_HEPTA_ADDITIONS[dest] = { ...specOf(dest, name, S.vertices, outward(S.vertices, S.faces), true, 1), faceColours: S.faces.map(() => TONES[0]), famHepta: { solid, dest: true } };
  const shapes = cutSolid(S.vertices, S.faces), labels = new Set();
  shapes.forEach((sh, si) => {
    const [word, code] = kind === 'A' ? POLYGON[sh.faceSize] : [`edge ${sh.ends.join('–')}`, `E${sh.ends.join('_')}`];
    if (labels.has(code)) throw new Error(`${solid}: two shapes labelled ${code}`);
    labels.add(code);
    const add = (id, label, T, tone, fills) => {
      const { vertices, faces } = heptaPiece(T), c = mean(vertices), W = vertices.map((v) => sub(v, c));
      const spec = specOf(id, label, W, outward(W, faces), true, 1);
      FAM_HEPTA_ADDITIONS[id] = { ...spec, faceColours: spec.faces.map(() => tone), famHepta: { solid, count: sh.count } };
      FAM_HEPTA_FILLS[id] = fills; pieces.push(id);
    };
    const tone = TONES[(si + 1) % TONES.length];
    add(`${dest}_${code}`, `${name} heptahedron (${word})`, sh.tet, tone, sh.achiral ? true : 'with its mirror twin');
    if (!sh.achiral) add(`${dest}_${code}_TWIN`, `${name} heptahedron (${word}, mirror twin)`, sh.twin, darker(tone), 'with its mirror twin');
  });
  FAM_HEPTA_DESTINATIONS[dest] = pieces;
  (kind === 'A' ? FAM_HEPTA_ARCH_IDS : FAM_HEPTA_CAT_IDS).push(...pieces, dest);
}
export const FAM_HEPTA_ADDITION_IDS = Object.keys(FAM_HEPTA_ADDITIONS);
