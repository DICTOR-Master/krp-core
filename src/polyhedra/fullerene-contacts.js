/**
 * A fullerene cage's solid assembled from its #126 heptahedra (fullerene-hepta.js), every face-to-face contact inside it, and its
 * programmed builds: as catalan-contacts.js for the pentagonal hexecontahedron, for any cage in FULLERENE_CAGES.
 *
 * Built as in the study 2026-12-06-c60-proportioned-heptahedra (scripts/c60_hepta.py): the solid cut from its centre O into the
 * tetrahedra (O, A, a, b), each cut as in #126 (heptaPiece). Each placed piece takes its kind from its tetrahedron and is matched to that
 * shape by a rotation and a translation, so its faces carry the shape's own face indices. Contacts are sorted into classes up to the
 * solid's rotations (found from its corners: the proper orthogonal maps carrying the corners onto themselves).
 */
import { heptaPiece } from './hepta.js';
import { FULLERENE_CAGES, FULL_HEPTA_ADDITIONS, fullHeptaId, cageBuild } from './fullerene-hepta.js';
import { matchRotation, quatOf, placedCorners } from './penta-die-contacts.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => Math.hypot(...a);
const mean = (P) => P.reduce((s, p) => s.map((x, i) => x + p[i] / P.length), [0, 0, 0]);
const mulMV = (M, v) => M.map((r) => dot(r, v));
const mulMM = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
const key = (p) => p.map((x) => (Math.abs(x) < 5e-7 ? 0 : x).toFixed(6)).join(',');
const setKey = (P) => P.map(key).sort().join(';');
const spec = (cage, k) => FULL_HEPTA_ADDITIONS[fullHeptaId(cage, k)];

/** The solid's rotations, found from its corners: every proper orthogonal map carrying three fixed corners farthest from the centre onto
 *  three such corners and all corners onto corners (60 for an icosahedral cage; checked by the unit test). */
const symCache = {};
export function cageSymmetries(cage) {
  if (symCache[cage]) return symCache[cage];
  const V = spec(cage, 'SOLID').vertices, have = new Set(V.map(key)), R = Math.max(...V.map(norm));
  const far = V.filter((v) => norm(v) > R - 1e-9), [p, q] = [far[0], far.find((v) => Math.abs(dot(v, far[0])) < R * R - 1e-6)];
  const frame = (a, b) => { const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; return [a, b, c]; };
  const F0 = frame(p, q), inv = invert3(F0), G = [], seen = new Set();
  for (const a of far) for (const b of far) {
    if (Math.abs(dot(a, b) - dot(p, q)) > 1e-9) continue;
    const F1 = frame(a, b), M = [0, 1, 2].map((i) => [0, 1, 2].map((j) => F1[0][i] * inv[0][j] + F1[1][i] * inv[1][j] + F1[2][i] * inv[2][j]));
    if (!V.every((v) => have.has(key(mulMV(M, v))))) continue;
    const k = M.flat().map((x) => x.toFixed(6)).join(','); if (!seen.has(k)) { seen.add(k); G.push(M); }
  }
  symCache[cage] = G;
  return G;
}
// the inverse of the matrix whose ROWS are the frame vectors, returned so that M = sum_k F1[k] (x) inv[k] maps F0[k] to F1[k]
function invert3(F) {
  // columns of the inverse of A (A has rows F[k]): x . F[k] = delta; inv[k] is the dual vector of F[k]
  const [a, b, c] = F, cr = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], d = dot(a, cr(b, c));
  return [cr(b, c), cr(c, a), cr(a, b)].map((u) => u.map((x) => x / d));
}

const cache = {};
/** The placed pieces [{ kind, Q, t, vertices, faces, face, T }] (world = Q * shape vertex + t) and the contacts [{ a: [piece, face], b }]. */
export function cageAssembly(cage) {
  if (cache[cage]) return cache[cage];
  const pieces = cageBuild(cage).tetrahedra.map(({ kind, face, T }) => {
    const H = heptaPiece(T), c = mean(H.vertices), W = H.vertices.map((v) => sub(v, c)), s = spec(cage, kind);
    const r = matchRotation(s.vertices, W);
    if (!r) throw new Error(`a piece that is not a ${kind}`);
    const vertices = s.vertices.map((p) => add(mulMV(r.Q, p), c));
    return { kind, Q: r.Q, t: c, vertices, faces: s.faces.map((g) => g.map((i) => vertices[i])), face, T };
  });
  const at = new Map(), contacts = [];
  pieces.forEach((p, pi) => p.faces.forEach((g, fi) => { const k = setKey(g); if (at.has(k)) contacts.push({ a: at.get(k), b: [pi, fi] }); else at.set(k, [pi, fi]); }));
  cache[cage] = { pieces, contacts };
  return cache[cage];
}

/** The contact classes up to the solid's rotations: [{ size, faces: [[kind, face], [kind, face]], members, where }] and `faceClass`:
 *  per kind, face index -> class index (null: no partner inside the solid). */
export function cageContactClasses(cage) {
  const { pieces, contacts } = cageAssembly(cage), G = cageSymmetries(cage), K = FULLERENE_CAGES[cage].pieceKeys;
  const pieceAt = new Map(pieces.map((p, i) => [setKey(p.vertices), i]));
  const faceAt = new Map(); pieces.forEach((p, pi) => p.faces.forEach((g, fi) => faceAt.set(`${pi}|${setKey(g)}`, fi)));
  const cKey = (x, y) => [`${x[0]}:${x[1]}`, `${y[0]}:${y[1]}`].sort().join('~');
  const index = new Map(contacts.map((c, i) => [cKey(c.a, c.b), i]));
  const parent = contacts.map((_, i) => i), find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const image = (g, [pi, fi]) => { const p = pieces[pi], q = pieceAt.get(setKey(p.vertices.map((v) => mulMV(g, v))));
    return [q, faceAt.get(`${q}|${setKey(p.faces[fi].map((v) => mulMV(g, v)))}`)]; };
  contacts.forEach((c, i) => { for (const g of G) { const j = index.get(cKey(image(g, c.a), image(g, c.b))); if (j === undefined) throw new Error('image not a contact'); parent[find(j)] = find(i); } });
  const order = (k) => K.indexOf(k);
  const classes = [...new Set(contacts.map((_, i) => find(i)))].map((r) => {
    const members = contacts.filter((_, i) => find(i) === r);
    const rep = members.map((c) => [[pieces[c.a[0]].kind, c.a[1]], [pieces[c.b[0]].kind, c.b[1]]].sort((x, y) => order(x[0]) - order(y[0]) || x[1] - y[1]))
      .sort((x, y) => order(x[0][0]) - order(y[0][0]) || order(x[1][0]) - order(y[1][0]) || x[0][1] - y[0][1] || x[1][1] - y[1][1])[0];
    const c0 = members[0], where = pieces[c0.a[0]].face === pieces[c0.b[0]].face ? 'spoke' : 'edge';
    return { size: members.length, faces: rep, members, where };
  }).sort((x, y) => order(x.faces[0][0]) - order(y.faces[0][0]) || order(x.faces[1][0]) - order(y.faces[1][0]) || x.faces[0][1] - y.faces[0][1] || x.faces[1][1] - y.faces[1][1]);
  const faceClass = Object.fromEntries(K.map((k) => [k, spec(cage, k).faces.map(() => null)]));
  classes.forEach((cl, ci) => cl.members.forEach((c) => [c.a, c.b].forEach(([pi, fi]) => {
    const k = pieces[pi].kind, was = faceClass[k][fi];
    if (was !== null && was !== ci) throw new Error(`face ${k}:${fi} in two classes`);
    faceClass[k][fi] = ci;
  })));
  return { classes, faceClass };
}

/** The relative placements that are true contacts, keyed `${X}:${i}` -> [{ kind, Q, t }] (relative to the X piece's own frame). */
const posesCache = {};
export function cageContactPoses(cage) {
  if (posesCache[cage]) return posesCache[cage];
  const { pieces, contacts } = cageAssembly(cage), out = new Map(), T = (M) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => M[j][i]));
  const put = ([pi, fi], [qi]) => {
    const p = pieces[pi], q = pieces[qi], Qi = T(p.Q), rel = { kind: q.kind, Q: mulMM(Qi, q.Q), t: mulMV(Qi, sub(q.t, p.t)) };
    const k = `${p.kind}:${fi}`, list = out.get(k) ?? [];
    if (!list.some((r) => r.kind === rel.kind && norm(sub(r.t, rel.t)) < 1e-6 && r.Q.every((row, a) => row.every((x, b) => Math.abs(x - rel.Q[a][b]) < 1e-6)))) list.push(rel);
    out.set(k, list);
  };
  for (const c of contacts) { put(c.a, c.b); put(c.b, c.a); }
  posesCache[cage] = out;
  return out;
}

/** Is this a true contact of an assembled cage solid? As phMarksAlign: a face of b lies on fa, both carry the same contact colour, and
 *  their marked edges coincide. Specs without true-contact colours (fullHepta.contact) give false. */
export function cageMarksAlign(sa, pa, qa, fa, sb, pb, qb, tol = 1e-6) {
  if (!sa.fullHepta?.contact || !sb.fullHepta?.contact || !sa.faceMarks?.[fa]) return false;
  const A = placedCorners(sa, pa, qa), B = placedCorners(sb, pb, qb), same = (u, w) => norm(sub(u, w)) < tol;
  const fb = sb.faces.findIndex((g) => g.length === sa.faces[fa].length && g.every((i) => sa.faces[fa].some((j) => same(B[i], A[j]))));
  if (fb < 0 || sa.faceColours[fa] !== sb.faceColours[fb] || !sb.faceMarks[fb]) return false;
  const [a0, a1] = sa.faceMarks[fa].map((i) => A[i]), [b0, b1] = sb.faceMarks[fb].map((i) => B[i]);
  return (same(a0, b0) && same(a1, b1)) || (same(a0, b1) && same(a1, b0));
}

/** A piece's flip, for checks: its corners reflected through the centre of its parallelepiped (O = 0, cut corners X). */
export const flipCorners = (vertices, X) => { const c = X.reduce((s, x) => add(s, x.map((y) => y / 3)), [0, 0, 0]); return vertices.map((v) => sub(c.map((x) => 2 * x), v)); };

/**
 * The programmed builds, one step at a time (as phRecipes):
 *  - body: all pieces, starting from one face's pieces (face 0, round the face), then face by face outward (breadth first over faces
 *    that share a contact), in each face its pieces in turn, each next to one already built, so every step meets the build;
 *  - flips: each body piece's flip (its point reflection through the centre of its parallelepiped, turned over onto its own hexagon),
 *    in body order, each meeting its piece hexagon to hexagon;
 *  - shell1: DICTO's shell rule (each piece's copy moved by (2/3)(X - O) for its three cut corners X), pit by pit in the order the body
 *    opens them, each copy after its piece, which it meets on that piece's pit wall.
 * Entries { shape, position, quaternion, move } in the app's frame; also `exact`: the placed corners from the tetrahedra.
 */
export function cageRecipes(cage) {
  const { pieces, contacts } = cageAssembly(cage), C = FULLERENE_CAGES[cage];
  const touch = pieces.map(() => new Set()), faceNb = new Map();
  for (const c of contacts) {
    const i = c.a[0], j = c.b[0]; touch[i].add(j); touch[j].add(i);
    const fi = pieces[i].face, fj = pieces[j].face;
    if (fi !== fj) { faceNb.set(fi, new Set([...(faceNb.get(fi) ?? []), fj])); faceNb.set(fj, new Set([...(faceNb.get(fj) ?? []), fi])); }
  }
  const faceOrder = [0], seenF = new Set([0]);
  for (let i = 0; i < faceOrder.length; i++) for (const g of [...(faceNb.get(faceOrder[i]) ?? [])].sort((x, y) => x - y)) if (!seenF.has(g)) { seenF.add(g); faceOrder.push(g); }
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
  const entry = (kind, Q, t, move, exact) => ({ shape: fullHeptaId(cage, kind), position: t.map((x) => +x.toFixed(12)), quaternion: quatOf(Q).map((x) => +x.toFixed(12)), move, exact });
  const bodyEntries = body.map((i, n) => entry(pieces[i].kind, pieces[i].Q, pieces[i].t, n ? 'body' : 'start', pieces[i].vertices));
  const cornersOf = (i) => pieces[i].T.slice(1);
  const flips = body.map((i) => {
    const p = pieces[i], W = flipCorners(p.vertices, cornersOf(i)), m = mean(W), kind = C.flipKind[p.kind];
    const r = matchRotation(spec(cage, kind).vertices, W.map((v) => sub(v, m)));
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
