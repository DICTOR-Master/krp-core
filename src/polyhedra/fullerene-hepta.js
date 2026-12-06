/**
 * Fullerene heptahedra (study; DICTO 2026-12-06, family name by DICTO): solids cut into DICTO Heptahedra as #126 so that the pieces, one
 * per carbon atom, carry a real fullerene cage with its real bond proportions. One entry per cage in FULLERENE_CAGES (C60 first; C80,
 * C140 and others to follow), each with its solid, its tetrahedra (O, A, a, b), its building pieces and its true contacts.
 *
 * C60 (DICTO's "C60 (proportions) - Pentakis heptahedron"; studies 2026-12-06-atomic-correlation, last section, and
 * 2026-12-06-c60-proportioned-heptahedra, scripts/c60_hepta.py, exact in Q(sqrt 5)):
 *   - the pentakis dodecahedron over the dodecahedron of edge 1 (corners (+-1, +-1, +-1) and the cyclic (0, +-1/phi, +-phi), scaled by
 *     phi/2), each face's apex at A = t c, c the face centre, t = a / inradius = (3 - phi) 139/145 = 1.324781210784584;
 *   - atoms at the centres of the 60 heptahedra's hexagon faces (the centroids of the outer triangles (A, a, b)): the 6-5 bond (two
 *     pieces of one face) is (v_i - v_i+2)/3, the 6-6 bond (pieces across a dodecahedron edge) t (c_f - c_g)/3, so the ratio is
 *     (3 - phi)/t, and t is chosen for the real C60 ratio 1.45 / 1.39 (exact; equal bonds at t = 3 - phi, the rhombic triacontahedron);
 *   - 60 pieces, one kind, one place (one orbit under the 60 rotations), achiral (|Oa| = |Ob|, |Aa| = |Ab|: the mirror through O, A and
 *     the midpoint of ab is a mirror of the dodecahedron, for every apex height); it fills space by #126 Corollary 2 (it has a mirror
 *     plane, so with congruent copies);
 *   - 90 contacts, all pentagon on pentagon, one per bond: 60 round the faces (the 6-5 bonds), 30 across the dodecahedron edges (6-6).
 * Building: every face of every shape can be attached in the free build. Each shape is centred on the mean of its corners (the solid on
 * its centre); faces wound outward. `fullHepta` = { cage, key } names the shape.
 */
import { specOf } from './stellaJewel.js';
import { heptaPiece } from './hepta.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => Math.hypot(...a);
const mean = (P) => P.reduce((s, p) => s.map((x, i) => x + p[i] / P.length), [0, 0, 0]);
const PHI = (1 + Math.sqrt(5)) / 2;

/** The C60 build's apex height over the dodecahedron's inradius: (3 - phi) 139/145 (6-5 / 6-6 = 1.45 / 1.39). */
export const C60_APEX_T = ((3 - PHI) * 139) / 145;

/** The dodecahedron, edge 1: { vertices, faces } (faces wound counter-clockwise seen from outside). */
export function dodecahedronEdge1() {
  const ip = 1 / PHI, raw = [];
  for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) raw.push([x, y, z]);
  for (const s1 of [1, -1]) for (const s2 of [1, -1]) raw.push([0, s1 * ip, s2 * PHI], [s1 * ip, s2 * PHI, 0], [s2 * PHI, 0, s1 * ip]);
  const V = raw.map((v) => v.map((x) => (x * PHI) / 2));
  // the 12 face normals (the five-fold axes): (0, +-phi, +-1) and cyclic; each face = the five corners farthest along it
  const faces = [];
  for (const s1 of [1, -1]) for (const s2 of [1, -1]) for (const u of [[0, s1 * PHI, s2], [s1 * PHI, s2, 0], [s2, 0, s1 * PHI]]) {
    const top = Math.max(...V.map((v) => dot(v, u))), f = V.map((_, i) => i).filter((i) => dot(V[i], u) > top - 1e-9), c = mean(f.map((i) => V[i]));
    const e1 = sub(V[f[0]], c), e2 = cross(u, e1);
    f.sort((a, b) => Math.atan2(dot(sub(V[a], c), e2), dot(sub(V[a], c), e1)) - Math.atan2(dot(sub(V[b], c), e2), dot(sub(V[b], c), e1)));
    faces.push(f);
  }
  return { vertices: V, faces };
}

/** The pentakis dodecahedron with apexes t c (c a face centre): { vertices (20 dodecahedron corners, then the 12 apexes), faces (60
 *  triangles (apex, v_i, v_i+1)), tetrahedra [{ kind: 'K', face, T: [O, A, a, b] }] }. */
export function pentakisDodecahedron(t = C60_APEX_T) {
  const D = dodecahedronEdge1(), apex = D.faces.map((f) => mean(f.map((i) => D.vertices[i])).map((x) => x * t));
  const vertices = [...D.vertices, ...apex], faces = [], tetrahedra = [];
  D.faces.forEach((f, fi) => f.forEach((a, k) => {
    const b = f[(k + 1) % 5];
    faces.push([20 + fi, a, b]);
    tetrahedra.push({ kind: 'K', face: fi, T: [[0, 0, 0], apex[fi], D.vertices[a], D.vertices[b]] });
  }));
  return { vertices, faces, tetrahedra };
}

/** Atoms at the hexagon-face centres of the pieces (= the outer triangles' centroids), one per tetrahedron, in tetrahedron order. */
export const cageAtoms = (tetrahedra) => tetrahedra.map(({ T }) => [0, 1, 2].map((x) => (T[1][x] + T[2][x] + T[3][x]) / 3));

// Faces with no partner inside the solid: the hexagon (on the surface) and the triangles (pit walls), as for the Penta-die.
const OPEN_COLOURS = { hex: 0xd2cdc4, cornerPit: 0x6e6e76, facePit: 0x50505a };
const T3 = ['facePit', 'cornerPit', 'cornerPit'];

/**
 * The cages. Each: label (the family's shape names live in i18n under fullHepta.name.<cage>.<key>), keys (the solid first, then the
 * building pieces), pieceKeys, fills (#126 Corollary 2), build() -> { solid: { vertices, faces }, tetrahedra }, contactClasses (one
 * colour per class: a neutral categorical palette, labels only; none of the five solids' colours, none used by the other study
 * families), faceContact (per piece, heptaPiece's face order: triangles at A, a, b; pentagons Aa, ab, bA; the hexagon), flipKind,
 * solidTone.
 */
export const FULLERENE_CAGES = {
  C60: {
    keys: ['SOLID', 'K'],
    pieceKeys: ['K'],
    names: { SOLID: 'Pentakis dodecahedron, C60 proportions', K: 'C60 (proportions) - Pentakis heptahedron' },
    fills: { SOLID: false, K: true },
    build: () => { const P = pentakisDodecahedron(); return { solid: { vertices: P.vertices, faces: P.faces }, tetrahedra: P.tetrahedra }; },
    // 90 contacts, all pentagon on pentagon, in 2 classes up to the solid's rotations (and up to all its 120 symmetries), one per bond
    contactClasses: [
      { id: 'KK65', pair: ['K', 'K'], where: 'spoke', bond: '6-5', colour: 0x8a5a44 },   // sienna: round a face, a 6-5 bond (60)
      { id: 'KK66', pair: ['K', 'K'], where: 'edge', bond: '6-6', colour: 0x6b7a8f },    // slate blue-grey: across an edge, a 6-6 bond (30)
    ],
    faceContact: { K: [...T3, 0, 1, 0, 'hex'] },
    flipKind: { K: 'K' },
    solidTone: 0xb8b0a2,
  },
};
export const FULLERENE_CAGE_KEYS = Object.keys(FULLERENE_CAGES);

/** The Polyhedraverse id of a cage's shape. */
export const fullHeptaId = (cage, key) => `FULL_HEPTA_${cage}_${key}`;

// A pentagon's marked edge, as [i, j] (corner indices in face order): the one it shares with the hexagon (on the solid's surface).
function markedEdge(spec, fi) {
  const f = spec.faces[fi], n = f.length, hex = spec.faces.find((g) => g.length === 6);
  for (let i = 0; i < n; i++) { const a = f[i], b = f[(i + 1) % n]; if (hex.includes(a) && hex.includes(b)) return [a, b]; }
  return null;
}
function outward(V, faces) {
  const c = mean(V);
  return faces.map((f) => { const [a, b, d] = f.map((i) => V[i]); return dot(cross(sub(b, a), sub(d, a)), sub(a, c)) < 0 ? [...f].reverse() : f; });
}

const BUILT = {};
/** A cage's solid and tetrahedra (built once). */
export function cageBuild(cage) { return (BUILT[cage] ??= FULLERENE_CAGES[cage].build()); }

export const FULL_HEPTA_ADDITIONS = {};
for (const cage of FULLERENE_CAGE_KEYS) {
  const C = FULLERENE_CAGES[cage], B = cageBuild(cage);
  for (const k of C.keys) {
    const id = fullHeptaId(cage, k);
    const raw = k === 'SOLID' ? B.solid : heptaPiece(B.tetrahedra.find((t) => t.kind === k).T);
    const c = k === 'SOLID' ? [0, 0, 0] : mean(raw.vertices), V = raw.vertices.map((v) => sub(v, c));
    const spec = specOf(id, C.names[k], V, outward(V, raw.faces), true, 1);
    const contact = C.faceContact[k];
    if (!contact) { FULL_HEPTA_ADDITIONS[id] = { ...spec, faceColours: spec.faces.map(() => C.solidTone), fullHepta: { cage, key: k } }; continue; }
    const faceColours = contact.map((x) => (typeof x === 'number' ? C.contactClasses[x].colour : OPEN_COLOURS[x]));
    const faceMarks = spec.faces.map((f, fi) => (typeof contact[fi] === 'number' ? markedEdge(spec, fi) : null));
    FULL_HEPTA_ADDITIONS[id] = { ...spec, faceColours, faceMarks, fullHepta: { cage, key: k, contact } };
  }
}
export const FULL_HEPTA_ADDITION_IDS = Object.keys(FULL_HEPTA_ADDITIONS);
/** All building-piece ids of every cage. */
export const FULL_HEPTA_PIECE_IDS = FULLERENE_CAGE_KEYS.flatMap((cage) => FULLERENE_CAGES[cage].pieceKeys.map((k) => fullHeptaId(cage, k)));
