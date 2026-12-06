/**
 * Archimedean heptahedra (study; DICTO 2026-12-06: "Can we start to build a truncated icosahedron on the research branch ... it may
 * become the first of several constructions in its group"; family name approved by DICTO). The first: the truncated icosahedron cut
 * into DICTO Heptahedra, as the Penta-die (penta-die-hepta.js) and as #126: the solid (12 regular pentagons, 20 regular hexagons,
 * edge 1) cut from its centre O into the 180 tetrahedra (O, F, a, b), F the centre of a face and ab one of its edges (a pentagon gives
 * 5, a hexagon 6); each cut at its three outer corners F, a, b by a third, O kept (heptaPiece). Research study
 * 2026-12-06-truncated-icosahedron-heptahedra (scripts/ti_hepta.py, exact in Q(sqrt 5)):
 *   - 2 kinds: P, from the pentagons (60, all congruent), and H, from the hexagons (120, all congruent); each piece 3 triangles,
 *     3 pentagons, 1 hexagon; each has a mirror (the plane through O, F and the midpoint of ab, a mirror of the solid): achiral;
 *   - H lies in two places: over a pentagon-hexagon edge (60) and over a hexagon-hexagon edge (60). One shape, two building pieces
 *     here (HP and HH, the same corners), because their true contacts differ (penta-die-contacts.js's colours: one colour per contact);
 *   - both kinds fill space by #126 Corollary 2 (Lean `corollary2`: every tetrahedron cut so tiles space by translates of the piece and
 *     of its point reflection; with a mirror plane the point reflection is a turned copy, so congruent copies alone fill space).
 * Exact corners: the even permutations of (0, +-1, +-3 phi), (+-1, +-(2 + phi), +-2 phi), (+-phi, +-2, +-(2 phi + 1)), halved (edge 1).
 * Building: every face of every shape can be attached in the free build; a face takes any piece with a congruent face.
 * Each shape is centred on the mean of its corners (the solid on its centre); faces wound outward. `archHepta.key` names the shape.
 */
import { specOf } from './stellaJewel.js';
import { heptaPiece } from './hepta.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => Math.hypot(...a);
const mean = (P) => P.reduce((s, p) => s.map((x, i) => x + p[i] / P.length), [0, 0, 0]);
const PHI = (1 + Math.sqrt(5)) / 2;

/** The truncated icosahedron, edge 1: { vertices, faces } (faces wound outward; the 12 pentagons first, then the 20 hexagons). */
export function truncatedIcosahedron() {
  const V = [], seen = new Set();
  for (const base of [[0, 1, 3 * PHI], [1, 2 + PHI, 2 * PHI], [PHI, 2, 2 * PHI + 1]]) {
    for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) {
      const p = [sx * base[0], sy * base[1], sz * base[2]].map((x) => x / 2);
      for (const e of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) {
        const q = e.map((i) => p[i] + 0), k = q.map((x) => x.toFixed(9)).join(',');
        if (!seen.has(k)) { seen.add(k); V.push(q); }
      }
    }
  }
  // neighbours (edge 1), in turn round each corner seen from outside; then each face as the walk that keeps turning the same way
  const nb = V.map((v, i) => V.map((_, j) => j).filter((j) => j !== i && Math.abs(norm(sub(V[j], v)) - 1) < 1e-9));
  const order = nb.map((ns, i) => { const n = V[i], e1 = sub(V[ns[0]], V[i]), e2 = cross(n, e1);
    return [...ns].sort((a, b) => Math.atan2(dot(sub(V[a], V[i]), e2), dot(sub(V[a], V[i]), e1)) - Math.atan2(dot(sub(V[b], V[i]), e2), dot(sub(V[b], V[i]), e1))); });
  const used = new Set(), faces = [];
  for (let u = 0; u < V.length; u++) for (const v of nb[u]) {
    if (used.has(`${u}>${v}`)) continue;
    const f = [u]; let a = u, b = v;
    while (b !== u) { used.add(`${a}>${b}`); f.push(b); const o = order[b], c = o[(o.indexOf(a) + o.length - 1) % o.length]; a = b; b = c; }
    used.add(`${a}>${b}`); faces.push(f);
  }
  const wound = faces.map((f) => (dot(cross(sub(V[f[1]], V[f[0]]), sub(V[f[2]], V[f[0]])), mean(f.map((i) => V[i]))) < 0 ? [...f].reverse() : f));
  return { vertices: V, faces: [...wound.filter((f) => f.length === 5), ...wound.filter((f) => f.length === 6)] };
}

/** The 180 tetrahedra (O, F, a, b) in face order, each with its kind: P (pentagon), HP (hexagon, over a pentagon-hexagon edge),
 *  HH (hexagon, over a hexagon-hexagon edge). */
export function tiTetrahedra() {
  const { vertices: V, faces } = truncatedIcosahedron(), byEdge = new Map(), ek = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  faces.forEach((f, fi) => f.forEach((a, i) => { const k = ek(a, f[(i + 1) % f.length]); byEdge.set(k, [...(byEdge.get(k) ?? []), fi]); }));
  const out = [];
  faces.forEach((f, fi) => {
    const F = mean(f.map((i) => V[i]));
    f.forEach((a, i) => {
      const b = f[(i + 1) % f.length], other = byEdge.get(ek(a, b)).find((g) => g !== fi);
      const kind = f.length === 5 ? 'P' : faces[other].length === 5 ? 'HP' : 'HH';
      out.push({ kind, face: fi, T: [[0, 0, 0], F, V[a], V[b]] });
    });
  });
  return out;
}

/** The shapes, in list order: the truncated icosahedron, its pentagon piece P and its hexagon piece H in its two places. */
export const ARCH_HEPTA_KEYS = ['TI', 'P', 'HP', 'HH'];
/** The building pieces (the true-contact coloured ones). */
export const ARCH_HEPTA_PIECE_KEYS = ['P', 'HP', 'HH'];
const NAME = { TI: 'Truncated icosahedron', P: 'Truncated icosahedron heptahedron P', HP: 'Truncated icosahedron heptahedron H (pentagon edge)', HH: 'Truncated icosahedron heptahedron H (hexagon edge)' };
/** Whether copies of the shape fill space (#126 Corollary 2; each piece has a mirror plane). */
export const ARCH_HEPTA_FILLS = { TI: false, P: true, HP: true, HH: true };

const RAW = { TI: truncatedIcosahedron() };
{
  const T = tiTetrahedra();
  RAW.P = heptaPiece(T.find((t) => t.kind === 'P').T);
  RAW.HP = heptaPiece(T.find((t) => t.kind === 'HP').T);
  RAW.HH = RAW.HP;                                       // one shape: the same corners and faces, coloured for its other place
}

/**
 * The contacts inside the assembled truncated icosahedron (180 pieces; archimedean-contacts.js finds them, the unit test checks this
 * table): 270 face-to-face contacts, all pentagon on pentagon: 4 classes up to the solid's full symmetry Ih, 5 up to its rotations (the
 * H-H spoke contacts split into two mirror-image classes, so that an HP never passes for an HH there). "Spoke": two pieces of one face,
 * meeting on the triangle (centre, face point, corner); "edge": pieces of two neighbouring faces, meeting on the triangle (centre, the
 * edge). Colours: a neutral categorical palette, labels only (none of the five solids' colours; not the Penta-die's).
 */
export const ARCH_TI_CONTACT_CLASSES = [
  { id: 'PP', pair: ['P', 'P'], where: 'spoke', colour: 0x2bb5c9 },        // cyan: P on P round a pentagon
  { id: 'PH', pair: ['P', 'HP'], where: 'edge', colour: 0xf4a261 },        // peach: P on H across a pentagon-hexagon edge
  { id: 'HH1', pair: ['HP', 'HH'], where: 'spoke', colour: 0xe56b8f },     // rose: H on H round a hexagon (one hand)
  { id: 'HH2', pair: ['HP', 'HH'], where: 'spoke', colour: 0x6c9a9a },     // sage: H on H round a hexagon (the other hand)
  { id: 'HHe', pair: ['HH', 'HH'], where: 'edge', colour: 0x4f5d75 },      // slate navy: H on H across a hexagon-hexagon edge
];
/** Faces with no partner inside the solid: the hexagon (on the surface) and the triangles (pit walls), as for the Penta-die. */
export const ARCH_TI_OPEN_COLOURS = { hex: 0xd2cdc4, cornerPit: 0x6e6e76, facePit: 0x50505a };
/** Each building piece's faces (heptaPiece's order: triangles at F, a, b; pentagons Fa, ab, bF; the hexagon): class index or open kind. */
const T3 = ['facePit', 'cornerPit', 'cornerPit'];
export const ARCH_TI_FACE_CONTACT = {
  P: [...T3, 0, 1, 0, 'hex'],
  HP: [...T3, 2, 1, 3, 'hex'],
  HH: [...T3, 3, 4, 2, 'hex'],
};
// A pentagon's marked edge, as [i, j] (corner indices in face order): the one it shares with the hexagon (on the solid's surface).
// The edge face (centre, a, b) is mirror-symmetric and is the same pentagon on P, HP and HH; P and HP each have their mirror there, so
// a surface mark would also line up for P on P or HP on HP across it: there the mark is an edge from the centre, leaving the kept
// corner on P's side and entering it on HP's (as the Penta-die's R-S face). HH on HH keeps the surface mark (it meets itself there).
function markedEdge(k, spec, fi) {
  const f = spec.faces[fi], n = f.length;
  if ((k === 'P' || k === 'HP') && fi === 4) {
    const kept = spec.vertices.findIndex((_, i) => spec.faces.every((g) => !g.includes(i) || g.length === 5)), at = f.indexOf(kept);
    return k === 'P' ? [kept, f[(at + 1) % n]] : [f[(at + n - 1) % n], kept];
  }
  const hex = spec.faces.find((g) => g.length === 6);
  for (let i = 0; i < n; i++) { const a = f[i], b = f[(i + 1) % n]; if (hex.includes(a) && hex.includes(b)) return [a, b]; }
  return null;
}

// Neutral tone for the solid itself (no element colours).
const TI_TONE = 0xcebb96;
/** The Polyhedraverse id of a shape. */
export const archHeptaId = (key) => `ARCH_HEPTA_TI_${key}`;

// Wind every face outward (each shape is convex: outward = away from its centroid).
function outward(V, faces) {
  const c = mean(V);
  return faces.map((f) => { const [a, b, d] = f.map((i) => V[i]); return dot(cross(sub(b, a), sub(d, a)), sub(a, c)) < 0 ? [...f].reverse() : f; });
}

export const ARCH_HEPTA_ADDITIONS = Object.fromEntries(ARCH_HEPTA_KEYS.map((k) => {
  const id = archHeptaId(k), { vertices, faces } = RAW[k];
  const c = k === 'TI' ? [0, 0, 0] : mean(vertices);
  const V = vertices.map((v) => sub(v, c));
  const spec = specOf(id, NAME[k], V, outward(V, faces), true, 1);
  const contact = ARCH_TI_FACE_CONTACT[k];
  if (!contact) return [id, { ...spec, faceColours: spec.faces.map(() => TI_TONE), archHepta: { key: k } }];
  // True-contact colours and edge marks, as the Penta-die's (DICTO 2026-12-05: "TRUE-CONTACT colours plus edge marks").
  const faceColours = contact.map((x) => (typeof x === 'number' ? ARCH_TI_CONTACT_CLASSES[x].colour : ARCH_TI_OPEN_COLOURS[x]));
  const faceMarks = spec.faces.map((f, fi) => (typeof contact[fi] === 'number' ? markedEdge(k, spec, fi) : null));
  return [id, { ...spec, faceColours, faceMarks, archHepta: { key: k, contact } }];
}));
export const ARCH_HEPTA_ADDITION_IDS = Object.keys(ARCH_HEPTA_ADDITIONS);
