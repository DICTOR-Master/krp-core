/**
 * The Penta-die assembled from its 360 #126 heptahedra (penta-die-hepta.js), and every face-to-face contact inside it.
 *
 * Built as in the study 2026-12-05-penta-die-heptahedra (scripts/penta_hepta.py): the die cut from its centre O into the 360
 * tetrahedra (O, F, a, b), F the mean of a face's corners and ab one of its edges; each cut as in #126 (heptaPiece). Each placed
 * piece is matched to its kind (R, S, A, B, A', B' as the app's shapes) by a rotation and a translation, so its faces carry the
 * shape's own face indices. Two pieces touch where a face of one coincides with a face of the other (the pentagons through O);
 * the hexagons lie on the die's surface and the triangles are the pit walls. The contacts are sorted into classes up to the die's
 * symmetry group Ih (120 elements, found as the orthogonal maps that carry the die's corners onto themselves).
 *
 * Used by the unit tests (each true contact pairs equal colours and aligned marks) and by `pentaDieTrueFit` (penta-die-hepta.js
 * has the colours and marks themselves; this module only checks them and gives the true placements).
 */
import { heptaPiece } from './hepta.js';
import { PENTA_HEPTA_ADDITIONS, pentaHeptaId } from './penta-die-hepta.js';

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

/** The six building kinds of the die (the app's shapes), in the order R, S, A, B, A', B'. */
export const PENTA_DIE_PIECE_KEYS = ['R', 'S', 'A', 'B', 'A_TWIN', 'B_TWIN'];

// An orthonormal frame (rows) from two vectors, right-handed.
const frame = (u, v) => { const e1 = unit(u), e3 = unit(cross(u, v)); return [e1, cross(e3, e1), e3]; };

// The rotation Q (proper) with Q * P[i] = W[perm[i]] for all i (both point sets centred), or null (also used by archimedean-contacts.js).
export function matchRotation(P, W, tol = 1e-7) {
  const a = 0;
  let b = 1; P.forEach((p, i) => { if (norm(sub(p, P[a])) > norm(sub(P[b], P[a]))) b = i; });
  let c = -1, best = 0;
  P.forEach((p, i) => { const s = norm(cross(sub(P[b], P[a]), sub(p, P[a]))); if (s > best) { best = s; c = i; } });
  const dPab = norm(sub(P[a], P[b])), dPac = norm(sub(P[a], P[c])), dPbc = norm(sub(P[b], P[c]));
  const Fp = frame(sub(P[b], P[a]), sub(P[c], P[a]));
  for (let i = 0; i < W.length; i++) {
    if (Math.abs(norm(W[i]) - norm(P[a])) > tol) continue;
    for (let j = 0; j < W.length; j++) {
      if (j === i || Math.abs(norm(sub(W[i], W[j])) - dPab) > tol) continue;
      for (let k = 0; k < W.length; k++) {
        if (k === i || k === j || Math.abs(norm(sub(W[i], W[k])) - dPac) > tol || Math.abs(norm(sub(W[j], W[k])) - dPbc) > tol) continue;
        const Fw = frame(sub(W[j], W[i]), sub(W[k], W[i]));
        const Q = mulMM([[Fw[0][0], Fw[1][0], Fw[2][0]], [Fw[0][1], Fw[1][1], Fw[2][1]], [Fw[0][2], Fw[1][2], Fw[2][2]]], Fp); // Fw^T Fp
        const perm = P.map((p) => { const q = mulMV(Q, p); const m = W.findIndex((w) => norm(sub(w, q)) < tol); return m; });
        if (perm.every((m) => m >= 0) && new Set(perm).size === P.length) return { Q, perm };
      }
    }
  }
  return null;
}

/** The die's symmetry group Ih as 3x3 matrices (in the app's frame): every orthogonal map carrying the die's corners onto themselves. */
export function pentaDieSymmetries() {
  const D = PENTA_HEPTA_ADDITIONS[pentaHeptaId('DIE')], V = D.vertices, have = new Set(V.map(key));
  const PHI = (1 + Math.sqrt(5)) / 2;
  const rot = (ax, t) => { const [x, y, z] = unit(ax), c = Math.cos(t), s = Math.sin(t), C = 1 - c;
    return [[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]]; };
  const gens = [rot([0, PHI, 1], (2 * Math.PI) / 5), rot([1, 1, 1], (2 * Math.PI) / 3), [[-1, 0, 0], [0, -1, 0], [0, 0, -1]]];
  const mkey = (M) => M.flat().map((x) => (Math.abs(x) < 1e-9 ? 0 : x).toFixed(6)).join(',');
  const G = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]], seen = new Set([mkey(G[0])]);
  for (let i = 0; i < G.length; i++) for (const g of gens) {
    const M = mulMM(g, G[i]), k = mkey(M);
    if (!seen.has(k)) { seen.add(k); G.push(M); }
  }
  for (const M of G) if (!V.every((v) => have.has(key(mulMV(M, v))))) throw new Error('not a symmetry of the die');
  return G;
}

let cache = null;
/**
 * The 360 placed pieces: [{ kind, Q, t, vertices (world), faces (world polygons, by the shape's own face indices) }], with
 * world = Q * (shape vertex) + t, and the contacts [{ a: [piece, face], b: [piece, face] }].
 */
export function pentaDieAssembly() {
  if (cache) return cache;
  const D = PENTA_HEPTA_ADDITIONS[pentaHeptaId('DIE')], V = D.vertices;
  const kinds = PENTA_DIE_PIECE_KEYS.map((k) => ({ k, spec: PENTA_HEPTA_ADDITIONS[pentaHeptaId(k)] }));
  const pieces = [];
  for (const f of D.faces) {
    const F = mean(f.map((i) => V[i]));
    f.forEach((ia, m) => {
      const H = heptaPiece([[0, 0, 0], F, V[ia], V[f[(m + 1) % f.length]]]), c = mean(H.vertices), W = H.vertices.map((v) => sub(v, c));
      let hit = null;
      for (const { k, spec } of kinds) { const r = matchRotation(spec.vertices, W); if (r) { hit = { kind: k, ...r }; break; } }
      if (!hit) throw new Error('a piece of no kind');
      const spec = PENTA_HEPTA_ADDITIONS[pentaHeptaId(hit.kind)];
      const vertices = spec.vertices.map((p) => add(mulMV(hit.Q, p), c));
      pieces.push({ kind: hit.kind, Q: hit.Q, t: c, vertices, faces: spec.faces.map((g) => g.map((i) => vertices[i])) });
    });
  }
  const at = new Map(), contacts = [];
  pieces.forEach((p, pi) => p.faces.forEach((g, fi) => {
    const k = setKey(g);
    if (at.has(k)) contacts.push({ a: at.get(k), b: [pi, fi] }); else at.set(k, [pi, fi]);
  }));
  cache = { pieces, contacts };
  return cache;
}

/**
 * The contact classes up to Ih (or up to its 60 rotations, `rotationsOnly`): [{ size, faces: [[kind, face], [kind, face]] (one representative, kinds in R S A B order), members }].
 * Also `faceClass`: for each kind, its face index -> class index (or null: no partner in the die).
 */
export function pentaDieContactClasses({ rotationsOnly = false } = {}) {
  const { pieces, contacts } = pentaDieAssembly(), G = pentaDieSymmetries().filter((g) => !rotationsOnly || det(g) > 0);
  const pieceAt = new Map(pieces.map((p, i) => [setKey(p.vertices), i]));
  const faceAt = new Map(); pieces.forEach((p, pi) => p.faces.forEach((g, fi) => faceAt.set(`${pi}|${setKey(g)}`, fi)));
  const cKey = (x, y) => [`${x[0]}:${x[1]}`, `${y[0]}:${y[1]}`].sort().join('~');
  const index = new Map(contacts.map((c, i) => [cKey(c.a, c.b), i]));
  const parent = contacts.map((_, i) => i), find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const image = (g, [pi, fi]) => { const p = pieces[pi], q = pieceAt.get(setKey(p.vertices.map((v) => mulMV(g, v))));
    return [q, faceAt.get(`${q}|${setKey(p.faces[fi].map((v) => mulMV(g, v)))}`)]; };
  contacts.forEach((c, i) => { for (const g of G) { const j = index.get(cKey(image(g, c.a), image(g, c.b))); if (j === undefined) throw new Error('image not a contact'); parent[find(j)] = find(i); } });
  const roots = [...new Set(contacts.map((_, i) => find(i)))];
  const order = (k) => PENTA_DIE_PIECE_KEYS.indexOf(k);
  const classes = roots.map((r) => {
    const members = contacts.filter((_, i) => find(i) === r);
    const rep = members.map((c) => [[pieces[c.a[0]].kind, c.a[1]], [pieces[c.b[0]].kind, c.b[1]]].sort((x, y) => order(x[0]) - order(y[0]) || x[1] - y[1]))
      .sort((x, y) => order(x[0][0]) - order(y[0][0]) || order(x[1][0]) - order(y[1][0]) || x[0][1] - y[0][1] || x[1][1] - y[1][1])[0];
    return { size: members.length, faces: rep, members };
  }).sort((x, y) => order(x.faces[0][0]) - order(y.faces[0][0]) || order(x.faces[1][0]) - order(y.faces[1][0]) || x.faces[0][1] - y.faces[0][1]);
  const faceClass = Object.fromEntries(PENTA_DIE_PIECE_KEYS.map((k) => [k, PENTA_HEPTA_ADDITIONS[pentaHeptaId(k)].faces.map(() => null)]));
  classes.forEach((cl, ci) => cl.members.forEach((c) => for2(c, (pi, fi) => {
    const k = pieces[pi].kind, was = faceClass[k][fi];
    if (was !== null && was !== ci) throw new Error(`face ${k}:${fi} in two classes`);
    faceClass[k][fi] = ci;
  })));
  return { classes, faceClass };
}
const for2 = (c, fn) => { fn(...c.a); fn(...c.b); };

/** The relative placements that are true die contacts: for a placed piece of kind X and its face i, the poses (Q, t relative to
 *  the X piece's own frame) of the piece across that face in the die. Keyed `${X}:${i}` -> [{ kind, Q, t }]. */
let poses = null;
export function pentaDieContactPoses() {
  if (poses) return poses;
  const { pieces, contacts } = pentaDieAssembly(), out = new Map();
  const T = (M) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => M[j][i]));
  const put = ([pi, fi], [qi]) => {
    const p = pieces[pi], q = pieces[qi], Qi = T(p.Q);
    const rel = { kind: q.kind, Q: mulMM(Qi, q.Q), t: mulMV(Qi, sub(q.t, p.t)) };
    const k = `${p.kind}:${fi}`, list = out.get(k) ?? [];
    if (!list.some((r) => r.kind === rel.kind && norm(sub(r.t, rel.t)) < 1e-6 && r.Q.every((row, a) => row.every((x, b) => Math.abs(x - rel.Q[a][b]) < 1e-6)))) list.push(rel);
    out.set(k, list);
  };
  for (const c of contacts) { put(c.a, c.b); put(c.b, c.a); }
  poses = out;
  return out;
}

// ---- placements as the app stores them: position + quaternion [x, y, z, w]
const rotq = (q, v) => { const [x, y, z, w] = q, [a, b, c] = v;
  const ix = w * a + y * c - z * b, iy = w * b + z * a - x * c, iz = w * c + x * b - y * a, iw = -x * a - y * b - z * c;
  return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x]; };
/** A rotation matrix as a unit quaternion [x, y, z, w]. */
export function quatOf(M) {
  const [[m00, m01, m02], [m10, m11, m12], [m20, m21, m22]] = M, tr = m00 + m11 + m22;
  let q;
  if (tr > 0) { const s = 2 * Math.sqrt(tr + 1); q = [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, s / 4]; }
  else if (m00 > m11 && m00 > m22) { const s = 2 * Math.sqrt(1 + m00 - m11 - m22); q = [s / 4, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; }
  else if (m11 > m22) { const s = 2 * Math.sqrt(1 + m11 - m00 - m22); q = [(m01 + m10) / s, s / 4, (m12 + m21) / s, (m02 - m20) / s]; }
  else { const s = 2 * Math.sqrt(1 + m22 - m00 - m11); q = [(m02 + m20) / s, (m12 + m21) / s, s / 4, (m10 - m01) / s]; }
  const l = Math.hypot(...q); return q.map((x) => x / l);
}
/** A shape's corners placed at position p, quaternion q. */
export const placedCorners = (spec, p, q) => spec.vertices.map((v) => add(rotq(q, v), p));

/**
 * Is this a true die contact? Piece `a` (shape spec, position, quaternion) with its face `fa`, piece `b` placed against it: true when a
 * face of b lies on fa, both carry the same contact colour, and their marked edges coincide (DICTO's check by eye: same colour, marks
 * lined up). Specs without true-contact colours (pentaHepta.contact) give false.
 */
export function pentaDieMarksAlign(sa, pa, qa, fa, sb, pb, qb, tol = 1e-6) {
  if (!sa.pentaHepta?.contact || !sb.pentaHepta?.contact || !sa.faceMarks?.[fa]) return false;
  const A = placedCorners(sa, pa, qa), B = placedCorners(sb, pb, qb), same = (u, w) => norm(sub(u, w)) < tol;
  const fb = sb.faces.findIndex((g) => g.length === sa.faces[fa].length && g.every((i) => sa.faces[fa].some((j) => same(B[i], A[j]))));
  if (fb < 0 || sa.faceColours[fa] !== sb.faceColours[fb] || !sb.faceMarks[fb]) return false;
  const [a0, a1] = sa.faceMarks[fa].map((i) => A[i]), [b0, b1] = sb.faceMarks[fb].map((i) => B[i]);
  return (same(a0, b0) && same(a1, b1)) || (same(a0, b1) && same(a1, b0));
}

/**
 * The programmed builds (DICTO 2026-12-05: "too difficult and confusing without programmed selection"), one step at a time:
 *  - body: all 360 pieces, starting from one R: a regular face's ring of 5 R, then face by face outward (the die's faces in
 *    breadth-first order from that face; in each face, its pieces in turn, each next to one already built), so every step meets
 *    the build face to face;
 *  - shell1: then DICTO's shell rule (study 2026-12-05-penta-die-heptahedra, penta_shells.py: each piece's copy moved by (2/3)(X - O)
 *    for its three cut corners X, 1080 new pieces, no overlaps); pit by pit (the pits in the order the body opens them), each copy
 *    after its piece, which it meets on that piece's pit wall;
 *  - flips: each body piece's flip (turned over onto its own hexagon), in body order, each meeting its piece hexagon to hexagon.
 * Entries { shape, position, quaternion, move } in the app's frame and scale; also `exact`: the placed corners from the tetrahedra.
 */
export function pentaDieRecipes() {
  const { pieces, contacts } = pentaDieAssembly(), D = PENTA_HEPTA_ADDITIONS[pentaHeptaId('DIE')], V = D.vertices;
  const faceOf = [], cornersOf = []; // per piece: its die face, and its tetrahedron's outer corners [F, a, b]
  D.faces.forEach((f, di) => { const F = mean(f.map((i) => V[i])); f.forEach((ia, m) => { faceOf.push(di); cornersOf.push([F, V[ia], V[f[(m + 1) % f.length]]]); }); });
  const touch = pieces.map(() => new Set());
  for (const c of contacts) { touch[c.a[0]].add(c.b[0]); touch[c.b[0]].add(c.a[0]); }
  // the die's faces, breadth first from the first regular face (neighbours: faces sharing an edge)
  const regular = (f) => f.every((a, i) => Math.abs(norm(sub(V[a], V[f[(i + 1) % f.length]])) - 1) < 1e-9);
  const start = D.faces.findIndex(regular), edgeKey = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`), byEdge = new Map();
  D.faces.forEach((f, di) => f.forEach((a, i) => { const k = edgeKey(a, f[(i + 1) % f.length]); byEdge.set(k, [...(byEdge.get(k) ?? []), di]); }));
  const faceOrder = [start], seenF = new Set([start]);
  for (let i = 0; i < faceOrder.length; i++) { const f = D.faces[faceOrder[i]];
    f.forEach((a, m) => { for (const g of byEdge.get(edgeKey(a, f[(m + 1) % f.length]))) if (!seenF.has(g)) { seenF.add(g); faceOrder.push(g); } }); }
  const body = [], built = new Set();
  for (const di of faceOrder) {
    const mine = pieces.map((_, i) => i).filter((i) => faceOf[i] === di);
    while (mine.some((i) => !built.has(i))) {
      // next: a piece of this face meeting the build (the first piece of all: the start face's first)
      // (round the face: one meeting the piece placed last, if there is one)
      const free = mine.filter((j) => !built.has(j)), last = body.at(-1);
      const i = free.find((j) => last !== undefined && touch[j].has(last)) ?? free.find((j) => built.size === 0 || [...touch[j]].some((x) => built.has(x)));
      if (i === undefined) throw new Error('a step meets nothing');
      built.add(i); body.push(i);
    }
  }
  const entry = (kind, Q, t, move, exact) => ({ shape: pentaHeptaId(kind), position: t.map((x) => +x.toFixed(12)), quaternion: quatOf(Q).map((x) => +x.toFixed(12)), move, exact });
  const bodyEntries = body.map((i, n) => entry(pieces[i].kind, pieces[i].Q, pieces[i].t, n ? 'body' : 'start', pieces[i].vertices));
  // shell 1: pits in the order the body opens them (corner points and face points), each pit's copies in body order
  const pitKey = (X) => key(X), pits = [], copies = new Map();
  for (const i of body) cornersOf[i].forEach((X) => { const k = pitKey(X); if (!copies.has(k)) { copies.set(k, []); pits.push(k); } copies.get(k).push([i, X]); });
  const shell = [];
  for (const k of pits) for (const [i, X] of copies.get(k)) {
    const d = X.map((x) => (2 / 3) * x), p = pieces[i];
    shell.push(entry(p.kind, p.Q, add(p.t, d), 'shell', p.vertices.map((v) => add(v, d))));
  }
  // flips: each body piece turned over onto its own hexagon, its point reflection through the centre of its parallelepiped,
  // c = (a1 + a2 + a3)/2 with ai = (2/3)(Xi - O), O the die's centre (study penta_flips.py: 360 flips, no overlaps with the body, each
  // other or shell 1). A point reflection reverses handedness: the flip of R is an R, of S an S, of A an A', of B a B' (and back).
  const flips = body.map((i) => {
    const p = pieces[i], c = cornersOf[i].reduce((s, X) => add(s, X.map((x) => x / 3)), [0, 0, 0]);
    const W = p.vertices.map((v) => sub(c.map((x) => 2 * x), v)), m = mean(W);
    const kind = PENTA_DIE_FLIP_KIND[p.kind], spec = PENTA_HEPTA_ADDITIONS[pentaHeptaId(kind)];
    const r = matchRotation(spec.vertices, W.map((v) => sub(v, m)));
    if (!r) throw new Error(`the flip of ${p.kind} is not a ${kind}`);
    return entry(kind, r.Q, m, 'flip', r.perm.map((j) => W[j]));
  });
  return { body: bodyEntries, shell1: shell, flips, faceOrder };
}
/** The kind of a piece's flip (its point reflection): R and S are their own mirror images, A and B swap with their twins. */
export const PENTA_DIE_FLIP_KIND = { R: 'R', S: 'S', A: 'A_TWIN', B: 'B_TWIN', A_TWIN: 'A', B_TWIN: 'B' };
/** A piece's flip, for checks: its corners reflected through the centre of its parallelepiped (O = 0, cut corners X). */
export const flipCorners = (vertices, X) => { const c = X.reduce((s, x) => add(s, x.map((y) => y / 3)), [0, 0, 0]); return vertices.map((v) => sub(c.map((x) => 2 * x), v)); };
