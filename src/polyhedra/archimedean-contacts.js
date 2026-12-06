/**
 * The truncated icosahedron assembled from its 180 #126 heptahedra (archimedean-hepta.js), every face-to-face contact inside it, and
 * its programmed builds: as penta-die-contacts.js for the Penta-die.
 *
 * Built as in the study 2026-12-06-truncated-icosahedron-heptahedra (scripts/ti_hepta.py): the solid cut from its centre O into the 180
 * tetrahedra (O, F, a, b), each cut as in #126 (heptaPiece). Each placed piece takes its kind from its place (P on a pentagon; HP, HH
 * on a hexagon over a pentagon-hexagon or a hexagon-hexagon edge) and is matched to that shape by a rotation and a translation, so its
 * faces carry the shape's own face indices. Contacts are sorted into classes up to the solid's symmetry group Ih (120 elements, found as
 * the orthogonal maps that carry its corners onto themselves).
 */
import { heptaPiece } from './hepta.js';
import { ARCH_HEPTA_ADDITIONS, ARCH_HEPTA_PIECE_KEYS, archHeptaId, tiTetrahedra } from './archimedean-hepta.js';
import { matchRotation, quatOf, placedCorners } from './penta-die-contacts.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => Math.hypot(...a);
const unit = (a) => a.map((x) => x / norm(a));
const mean = (P) => P.reduce((s, p) => s.map((x, i) => x + p[i] / P.length), [0, 0, 0]);
const mulMV = (M, v) => M.map((r) => dot(r, v));
const mulMM = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
const det = (M) => dot(M[0], cross(M[1], M[2]));
const key = (p) => p.map((x) => (Math.abs(x) < 5e-7 ? 0 : x).toFixed(6)).join(',');
const setKey = (P) => P.map(key).sort().join(';');
const spec = (k) => ARCH_HEPTA_ADDITIONS[archHeptaId(k)];

/** The solid's symmetry group Ih as 3x3 matrices: every orthogonal map carrying its corners onto themselves. */
export function tiSymmetries() {
  const V = spec('TI').vertices, have = new Set(V.map(key)), PHI = (1 + Math.sqrt(5)) / 2;
  const rot = (ax, t) => { const [x, y, z] = unit(ax), c = Math.cos(t), s = Math.sin(t), C = 1 - c;
    return [[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]]; };
  const gens = [rot([0, 1, PHI], (2 * Math.PI) / 5), rot([1, 1, 1], (2 * Math.PI) / 3), [[-1, 0, 0], [0, -1, 0], [0, 0, -1]]];
  const mkey = (M) => M.flat().map((x) => (Math.abs(x) < 1e-9 ? 0 : x).toFixed(6)).join(',');
  const G = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]], seen = new Set([mkey(G[0])]);
  for (let i = 0; i < G.length; i++) for (const g of gens) { const M = mulMM(g, G[i]), k = mkey(M); if (!seen.has(k)) { seen.add(k); G.push(M); } }
  for (const M of G) if (!V.every((v) => have.has(key(mulMV(M, v))))) throw new Error('not a symmetry of the truncated icosahedron');
  return G;
}

let cache = null;
/** The 180 placed pieces [{ kind, Q, t, vertices, faces, face, T }] (world = Q * shape vertex + t) and the contacts [{ a: [piece, face], b }]. */
export function tiAssembly() {
  if (cache) return cache;
  const pieces = tiTetrahedra().map(({ kind, face, T }) => {
    const H = heptaPiece(T), c = mean(H.vertices), W = H.vertices.map((v) => sub(v, c)), s = spec(kind);
    const r = matchRotation(s.vertices, W);
    if (!r) throw new Error(`a piece that is not a ${kind}`);
    const vertices = s.vertices.map((p) => add(mulMV(r.Q, p), c));
    return { kind, Q: r.Q, t: c, vertices, faces: s.faces.map((g) => g.map((i) => vertices[i])), face, T };
  });
  const at = new Map(), contacts = [];
  pieces.forEach((p, pi) => p.faces.forEach((g, fi) => { const k = setKey(g); if (at.has(k)) contacts.push({ a: at.get(k), b: [pi, fi] }); else at.set(k, [pi, fi]); }));
  cache = { pieces, contacts };
  return cache;
}

/** The contact classes up to Ih (or its 60 rotations, `rotationsOnly`): [{ size, faces: [[kind, face], [kind, face]], members, where }]
 *  and `faceClass`: per kind, face index -> class index (null: no partner inside the solid). */
export function tiContactClasses({ rotationsOnly = false } = {}) {
  const { pieces, contacts } = tiAssembly(), G = tiSymmetries().filter((g) => !rotationsOnly || det(g) > 0);
  const pieceAt = new Map(pieces.map((p, i) => [setKey(p.vertices), i]));
  const faceAt = new Map(); pieces.forEach((p, pi) => p.faces.forEach((g, fi) => faceAt.set(`${pi}|${setKey(g)}`, fi)));
  const cKey = (x, y) => [`${x[0]}:${x[1]}`, `${y[0]}:${y[1]}`].sort().join('~');
  const index = new Map(contacts.map((c, i) => [cKey(c.a, c.b), i]));
  const parent = contacts.map((_, i) => i), find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const image = (g, [pi, fi]) => { const p = pieces[pi], q = pieceAt.get(setKey(p.vertices.map((v) => mulMV(g, v))));
    return [q, faceAt.get(`${q}|${setKey(p.faces[fi].map((v) => mulMV(g, v)))}`)]; };
  contacts.forEach((c, i) => { for (const g of G) { const j = index.get(cKey(image(g, c.a), image(g, c.b))); if (j === undefined) throw new Error('image not a contact'); parent[find(j)] = find(i); } });
  const order = (k) => ARCH_HEPTA_PIECE_KEYS.indexOf(k);
  const classes = [...new Set(contacts.map((_, i) => find(i)))].map((r) => {
    const members = contacts.filter((_, i) => find(i) === r);
    const rep = members.map((c) => [[pieces[c.a[0]].kind, c.a[1]], [pieces[c.b[0]].kind, c.b[1]]].sort((x, y) => order(x[0]) - order(y[0]) || x[1] - y[1]))
      .sort((x, y) => order(x[0][0]) - order(y[0][0]) || order(x[1][0]) - order(y[1][0]) || x[0][1] - y[0][1] || x[1][1] - y[1][1])[0];
    const c0 = members[0], where = pieces[c0.a[0]].face === pieces[c0.b[0]].face ? 'spoke' : 'edge';
    return { size: members.length, faces: rep, members, where };
  }).sort((x, y) => order(x.faces[0][0]) - order(y.faces[0][0]) || order(x.faces[1][0]) - order(y.faces[1][0]) || x.faces[0][1] - y.faces[0][1] || x.faces[1][1] - y.faces[1][1]);
  const faceClass = Object.fromEntries(ARCH_HEPTA_PIECE_KEYS.map((k) => [k, spec(k).faces.map(() => null)]));
  classes.forEach((cl, ci) => cl.members.forEach((c) => [c.a, c.b].forEach(([pi, fi]) => {
    const k = pieces[pi].kind, was = faceClass[k][fi];
    if (was !== null && was !== ci) throw new Error(`face ${k}:${fi} in two classes`);
    faceClass[k][fi] = ci;
  })));
  return { classes, faceClass };
}

/** The relative placements that are true contacts: for a placed piece of kind X and its face i, the poses (Q, t relative to the X
 *  piece's own frame) of the piece across that face in the solid. Keyed `${X}:${i}` -> [{ kind, Q, t }]. */
let poses = null;
export function tiContactPoses() {
  if (poses) return poses;
  const { pieces, contacts } = tiAssembly(), out = new Map(), T = (M) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => M[j][i]));
  const put = ([pi, fi], [qi]) => {
    const p = pieces[pi], q = pieces[qi], Qi = T(p.Q), rel = { kind: q.kind, Q: mulMM(Qi, q.Q), t: mulMV(Qi, sub(q.t, p.t)) };
    const k = `${p.kind}:${fi}`, list = out.get(k) ?? [];
    if (!list.some((r) => r.kind === rel.kind && norm(sub(r.t, rel.t)) < 1e-6 && r.Q.every((row, a) => row.every((x, b) => Math.abs(x - rel.Q[a][b]) < 1e-6)))) list.push(rel);
    out.set(k, list);
  };
  for (const c of contacts) { put(c.a, c.b); put(c.b, c.a); }
  poses = out;
  return out;
}

/**
 * Is this a true contact of the assembled truncated icosahedron? Piece `a` (shape spec, position, quaternion) with its face `fa`, piece
 * `b` placed against it: true when a face of b lies on fa, both carry the same contact colour, and their marked edges coincide (same
 * colour, marks lined up). Specs without true-contact colours (archHepta.contact) give false.
 */
export function tiMarksAlign(sa, pa, qa, fa, sb, pb, qb, tol = 1e-6) {
  if (!sa.archHepta?.contact || !sb.archHepta?.contact || !sa.faceMarks?.[fa]) return false;
  const A = placedCorners(sa, pa, qa), B = placedCorners(sb, pb, qb), same = (u, w) => norm(sub(u, w)) < tol;
  const fb = sb.faces.findIndex((g) => g.length === sa.faces[fa].length && g.every((i) => sa.faces[fa].some((j) => same(B[i], A[j]))));
  if (fb < 0 || sa.faceColours[fa] !== sb.faceColours[fb] || !sb.faceMarks[fb]) return false;
  const [a0, a1] = sa.faceMarks[fa].map((i) => A[i]), [b0, b1] = sb.faceMarks[fb].map((i) => B[i]);
  return (same(a0, b0) && same(a1, b1)) || (same(a0, b1) && same(a1, b0));
}

/** The kind of a piece's flip (its point reflection): every piece has a mirror plane, so each flip is a turned copy of its own kind. */
export const TI_FLIP_KIND = { P: 'P', HP: 'HP', HH: 'HH' };

/**
 * The programmed builds, one step at a time (as pentaDieRecipes):
 *  - body: all 180 pieces, starting from one P: a pentagon's ring of 5 P, then face by face outward (the faces in breadth-first order
 *    from that pentagon; in each face its pieces in turn, each next to one already built), so every step meets the build face to face;
 *  - flips: each body piece's flip (its point reflection through the centre of its parallelepiped, turned over onto its own hexagon),
 *    in body order, each meeting its piece hexagon to hexagon;
 *  - shell1: DICTO's shell rule (each piece's copy moved by (2/3)(X - O) for its three cut corners X), pit by pit in the order the body
 *    opens them, each copy after its piece, which it meets on that piece's pit wall.
 * Entries { shape, position, quaternion, move } in the app's frame; also `exact`: the placed corners from the tetrahedra.
 */
export function tiRecipes() {
  const { pieces, contacts } = tiAssembly();
  const touch = pieces.map(() => new Set());
  for (const c of contacts) { touch[c.a[0]].add(c.b[0]); touch[c.b[0]].add(c.a[0]); }
  // the solid's faces as tiTetrahedra numbers them (its own order: the 12 pentagons, then the 20 hexagons), breadth first from face 0
  const byEdge = new Map(), ek = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  const solidFaces = tiFaces();
  solidFaces.forEach((f, di) => f.forEach((a, i) => { const k = ek(a, f[(i + 1) % f.length]); byEdge.set(k, [...(byEdge.get(k) ?? []), di]); }));
  const faceOrder = [0], seenF = new Set([0]);
  for (let i = 0; i < faceOrder.length; i++) { const f = solidFaces[faceOrder[i]];
    f.forEach((a, m) => { for (const g of byEdge.get(ek(a, f[(m + 1) % f.length]))) if (!seenF.has(g)) { seenF.add(g); faceOrder.push(g); } }); }
  const body = [], built = new Set();
  for (const di of faceOrder) {
    const mine = pieces.map((_, i) => i).filter((i) => pieces[i].face === di);
    while (mine.some((i) => !built.has(i))) {
      const free = mine.filter((j) => !built.has(j)), last = body.at(-1);
      const i = free.find((j) => last !== undefined && touch[j].has(last)) ?? free.find((j) => built.size === 0 || [...touch[j]].some((x) => built.has(x)));
      if (i === undefined) throw new Error('a step meets nothing');
      built.add(i); body.push(i);
    }
  }
  const entry = (kind, Q, t, move, exact) => ({ shape: archHeptaId(kind), position: t.map((x) => +x.toFixed(12)), quaternion: quatOf(Q).map((x) => +x.toFixed(12)), move, exact });
  const bodyEntries = body.map((i, n) => entry(pieces[i].kind, pieces[i].Q, pieces[i].t, n ? 'body' : 'start', pieces[i].vertices));
  const cornersOf = (i) => pieces[i].T.slice(1);
  const flips = body.map((i) => {
    const p = pieces[i], W = flipCorners(p.vertices, cornersOf(i)), m = mean(W), kind = TI_FLIP_KIND[p.kind];
    const r = matchRotation(spec(kind).vertices, W.map((v) => sub(v, m)));
    if (!r) throw new Error(`the flip of ${p.kind} is not a ${kind}`);
    return entry(kind, r.Q, m, 'flip', r.perm.map((j) => W[j]));
  });
  const pits = [], copies = new Map();
  for (const i of body) cornersOf(i).forEach((X) => { const k = key(X); if (!copies.has(k)) { copies.set(k, []); pits.push(k); } copies.get(k).push([i, X]); });
  const shell = [];
  for (const k of pits) for (const [i, X] of copies.get(k)) {
    const d = X.map((x) => (2 / 3) * x), p = pieces[i];
    shell.push(entry(p.kind, p.Q, add(p.t, d), 'shell', p.vertices.map((v) => add(v, d))));
  }
  return { body: bodyEntries, flips, shell1: shell, faceOrder };
}
// The solid's faces in tiTetrahedra's order (the shape's own faces were re-wound by specOf; the order is kept).
function tiFaces() { return spec('TI').faces; }
/** A piece's flip, for checks: its corners reflected through the centre of its parallelepiped (O = 0, cut corners X). */
export const flipCorners = (vertices, X) => { const c = X.reduce((s, x) => add(s, x.map((y) => y / 3)), [0, 0, 0]); return vertices.map((v) => sub(c.map((x) => 2 * x), v)); };
