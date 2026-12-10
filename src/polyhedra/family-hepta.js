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
import { placedCorners } from './penta-die-contacts.js';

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

/* ---------- contact colours and edge marks (DICTO 2026-12-11: "go ahead with contact colours and edge marks") ----------
 * As the truncated icosahedron's (archimedean-hepta.js): in the assembled solid every piece meets three others on its three pentagons
 * (two round its own face, "spoke"; one across the edge, "edge"); a contact class is a pair (place, pentagon) meeting (place, pentagon);
 * one colour per class (a neutral categorical palette, labels only: none of the five solids' colours). Places are the orbits of the
 * pieces under the solid's rotations, so a shape that sits in places with different contacts is one building piece per place (as H in
 * HP and HH). Marks: on each contact pentagon the edge it shares with the hexagon (the same physical edge seen from both sides); where
 * the pentagon has a mirror (the two outer corners at one distance from O) and the two sides differ, the mark is instead the edge from
 * O towards one outer corner, the same physical edge from both sides, so a turned look-alike does not line up (as P on HP). A place
 * meeting itself across a mirror pentagon keeps the hexagon mark (as HH on HH). */
const CONTACT_PALETTE = [0x2bb5c9, 0xf4a261, 0xe56b8f, 0x6c9a9a, 0x4f5d75, 0xb5838d, 0x8d99ae, 0xd4a373, 0x84a59d, 0xa98467, 0x9a8c98, 0xc9ada7];
export const FAM_OPEN_COLOURS = { hex: 0xd2cdc4, cornerPit: 0x6e6e76, facePit: 0x50505a };
const OPEN = ['facePit', 'cornerPit', 'cornerPit'];
const close = (u, w, tol) => Math.abs(u[0] - w[0]) < tol && Math.abs(u[1] - w[1]) < tol && Math.abs(u[2] - w[2]) < tol;
const mulM = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2], M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2], M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2]];
function invRows(A) {   // the inverse of the matrix whose COLUMNS are A[0], A[1], A[2]: its rows are (A1×A2, A2×A0, A0×A1) / det
  const [a, b, c] = A, d = dot(a, cross(b, c));
  return [cross(b, c), cross(c, a), cross(a, b)].map((x) => x.map((y) => y / d));
}
/** The solid's rotations, as vertex permutations (maps fixing O that carry corners to corners, orthogonal, determinant 1). */
export function rotationsOf(V, tol) {
  const n0 = 0, d0 = dot(V[n0], V[n0]);
  const nb = (i) => V.map((_, j) => j).filter((j) => j !== i).sort((x, y) => d2(V[i], V[x]) - d2(V[i], V[y]));
  const cand = nb(n0), m1 = cand[0], m2 = cand.slice(1).find((j) => Math.abs(dot(V[n0], cross(V[m1], V[j]))) > 1e-6 * d0 * Math.sqrt(d0));
  const Ri = invRows([V[n0], V[m1], V[m2]]), out = [];
  for (let a = 0; a < V.length; a++) {
    if (Math.abs(dot(V[a], V[a]) - d0) > tol) continue;
    for (let b = 0; b < V.length; b++) {
      if (Math.abs(d2(V[a], V[b]) - d2(V[n0], V[m1])) > tol || Math.abs(dot(V[b], V[b]) - dot(V[m1], V[m1])) > tol) continue;
      for (let c = 0; c < V.length; c++) {
        if (Math.abs(d2(V[a], V[c]) - d2(V[n0], V[m2])) > tol || Math.abs(d2(V[b], V[c]) - d2(V[m1], V[m2])) > tol) continue;
        // M with M·V[n0] = V[a], M·V[m1] = V[b], M·V[m2] = V[c]: M = W · Ri, W columns the images
        const W = [V[a], V[b], V[c]], M = [0, 1, 2].map((r) => [0, 1, 2].map((k) => W[0][r] * Ri[0][k] + W[1][r] * Ri[1][k] + W[2][r] * Ri[2][k]));
        const det = dot(M[0], cross(M[1], M[2]));
        if (Math.abs(det - 1) > 1e-6) continue;
        const perm = V.map((v) => { const w = mulM(M, v); return V.findIndex((u) => close(u, w, 1e-6 * Math.sqrt(d0))); });
        if (perm.every((j) => j >= 0) && new Set(perm).size === V.length && !out.some((p) => p.every((x, i) => x === perm[i]))) out.push(perm);
      }
    }
  }
  return out;
}
/** The assembled solid as #126 cuts it: its pieces (face, edge) with their places (rotation orbits), their contacts and the classes. */
export function assemble(V, faces) {
  const F0 = outward(V, faces), scale = Math.sqrt(Math.max(...V.map((v) => dot(v, v)))), tol = 1e-7 * scale * scale;
  const G = rotationsOf(V, tol);
  const at = new Map();   // "a>b" (directed edge in its face's outward order) → piece index
  const pieces = [];
  F0.forEach((f, fi) => f.forEach((a, k) => { const b = f[(k + 1) % f.length]; at.set(`${a}>${b}`, pieces.length); pieces.push({ face: fi, k, a, b }); }));
  const faceKey = F0.map((f) => [...f].sort((x, y) => x - y).join(','));
  const faceOf = new Map(faceKey.map((k, i) => [k, i]));
  // a rotation (vertex permutation) acts on pieces: piece (a > b in face f) goes to (perm a > perm b)
  const place = new Array(pieces.length).fill(-1); let np = 0;
  for (let i = 0; i < pieces.length; i++) {
    if (place[i] >= 0) continue;
    for (const p of G) { const j = at.get(`${p[pieces[i].a]}>${p[pieces[i].b]}`); if (j !== undefined && place[j] < 0) place[j] = np; }
    np++;
  }
  const contacts = [];   // [piece, role, piece, role]; roles 3 (O,F,a), 4 (O,a,b), 5 (O,b,F) as heptaPiece's face order
  pieces.forEach((P, i) => {
    const f = F0[P.face], n = f.length;
    contacts.push([i, 5, at.get(`${P.b}>${f[(P.k + 2) % n]}`), 3]);        // spoke at b: the next piece round the face
    if (i < at.get(`${P.b}>${P.a}`)) contacts.push([i, 4, at.get(`${P.b}>${P.a}`), 4]);   // across the edge (once per edge)
  });
  return { F0, G, pieces, place, nPlaces: np, contacts };
}
function tetOf(V, F0, P) {
  const f = F0[P.face], a0 = V[f[0]], nrm = cross(sub(V[f[1]], a0), sub(V[f[2]], a0)), k = dot(nrm, a0) / dot(nrm, nrm);
  return [[0, 0, 0], nrm.map((x) => x * k), V[P.a], V[P.b]];
}
/** Contact colours and edge marks for every place of a solid: { [place]: { contact: [7 entries], marks: [7 entries] } } and the classes. */
export function contactsOf(V, faces) {
  const A = assemble(V, faces), { F0, pieces, place, contacts } = A;
  const scale = Math.sqrt(Math.max(...V.map((v) => dot(v, v)))), tol = 1e-6 * scale;
  const classes = new Map(), slot = {};   // slot["place:role"] = class index
  for (const [i, r, j, s] of contacts) {
    const ka = `${place[i]}:${r}`, kb = `${place[j]}:${s}`, key = [ka, kb].sort().join('|');
    if (!classes.has(key)) classes.set(key, { id: classes.size, a: [i, r], b: [j, s], self: ka === kb });
    slot[ka] = classes.get(key).id; slot[kb] = classes.get(key).id;
  }
  const marks = {};   // "place:role" → [i, j] local corner indices
  const H = (i) => heptaPiece(tetOf(V, F0, pieces[i]));
  for (const C of classes.values()) {
    const [i, r] = C.a, [j, s] = C.b, hi = H(i), hj = H(j), fa = hi.faces[r], fb = hj.faces[s];
    // the pentagon (O, X, Y): heptaPiece's face r keeps O = local 0; its two outer corners X, Y are the tetrahedron's corners
    const T = tetOf(V, F0, pieces[i]), XY = { 3: [1, 2], 4: [2, 3], 5: [3, 1] }[r], X = T[XY[0]], Y = T[XY[1]];
    const mirror = Math.abs(dot(X, X) - dot(Y, Y)) < tol * scale;
    const edges = (f) => f.map((u, k) => [u, f[(k + 1) % f.length]]);
    const hexEdge = (h, f) => edges(f).find(([u, w]) => h.faces[6].includes(u) && h.faces[6].includes(w));
    const phys = (h, e) => e.map((u) => h.vertices[u]);
    const sameEdge = (P, Q) => (close(P[0], Q[0], tol) && close(P[1], Q[1], tol)) || (close(P[0], Q[1], tol) && close(P[1], Q[0], tol));
    let ea = hexEdge(hi, fa), eb = hexEdge(hj, fb);
    if (mirror && !C.self) {   // the edge from O towards X, the same physical edge from both sides
      ea = edges(fa).find(([u, w]) => (u === 0 || w === 0) && [u, w].some((z) => z !== 0 && dot(sub(hi.vertices[z], X), sub(hi.vertices[z], X)) < dot(sub(hi.vertices[z], Y), sub(hi.vertices[z], Y))));
      eb = edges(fb).find((e) => sameEdge(phys(hj, e), phys(hi, ea)));
    }
    if (!sameEdge(phys(hi, ea), phys(hj, eb))) throw new Error('marks do not meet');
    marks[`${place[i]}:${r}`] = ea; marks[`${place[j]}:${s}`] = eb;
  }
  const out = {};
  for (let p = 0; p < A.nPlaces; p++) out[p] = {
    rep: place.indexOf(p),
    contact: [...OPEN, slot[`${p}:3`], slot[`${p}:4`], slot[`${p}:5`], 'hex'],
    marks: [null, null, null, marks[`${p}:3`], marks[`${p}:4`], marks[`${p}:5`], null],
  };
  return { A, classes: [...classes.values()], places: out };
}
export const FAM_HEPTA_ADDITIONS = {};
/** Each destination's id → its piece ids (one entry per destination shape in the family lists). */
export const FAM_HEPTA_DESTINATIONS = {};
/** Whether copies of a piece fill space (#126 Corollary 2): true, or 'with its mirror twin'. */
export const FAM_HEPTA_FILLS = {};
/** Each solid's contact classes: [{ id, colour, a: [piece id, pentagon], b: [...], self }] (for the hint and the tests). */
export const FAM_HEPTA_CONTACT_CLASSES = {};
export const FAM_HEPTA_ARCH_IDS = [], FAM_HEPTA_CAT_IDS = [];
const NAMES = { 3: 'triangle', 4: 'square', 5: 'pentagon', 6: 'hexagon', 8: 'octagon', 10: 'decagon' };
for (const [solid, kind] of FAM_HEPTA_SOLIDS) {
  const S = (kind === 'A' ? ARCHIMEDEAN_ADDITIONS : CATALAN_ADDITIONS)[solid];
  const name = cap(solid), dest = `FAM_HEPTA_${solid}`, pieces = [];
  FAM_HEPTA_ADDITIONS[dest] = { ...specOf(dest, name, S.vertices, outward(S.vertices, S.faces), true, 1), faceColours: S.faces.map(() => TONES[0]), famHepta: { solid, dest: true } };
  const shapes = cutSolid(S.vertices, S.faces);
  const { A, classes, places } = contactsOf(S.vertices, S.faces);
  const deg = S.vertices.map((_, i) => A.F0.filter((f) => f.includes(i)).length);
  const scale = Math.max(...S.vertices.map((v) => dot(v, v))), tol = 1e-9 * scale;
  const key = (q) => [dot(q[0], q[0]), dot(q[1], q[1]), dot(q[2], q[2]), d2(q[0], q[1]), d2(q[0], q[2]), d2(q[1], q[2])];
  // each place: its shape (index into shapes), its hand against the shape's first piece, its code and words
  const info = Object.entries(places).map(([p, P]) => {
    const T = tetOf(S.vertices, A.F0, A.pieces[P.rep]), Q = T.slice(1), k0 = key(Q), hand = Math.sign(dot(Q[0], cross(Q[1], Q[2])));
    let si = -1, h = 1;
    shapes.forEach((sh, j) => { if (si >= 0) return; const R = sh.tet.slice(1), kr = key(R);
      const m = PERMS.find(([x, y, z]) => key([Q[x], Q[y], Q[z]]).every((v, t) => Math.abs(v - kr[t]) < tol));
      if (m) { si = j; h = hand * (m[3] ? -1 : 1) * Math.sign(dot(R[0], cross(R[1], R[2]))); } });
    const sh = shapes[si], P0 = A.pieces[P.rep], f = A.F0[P0.face];
    const across = A.F0.find((g) => g.includes(P0.a) && g.includes(P0.b) && g !== f);
    const code = kind === 'A' ? POLYGON[sh.faceSize][1] : `E${sh.ends.join('_')}`;
    const word = kind === 'A' ? POLYGON[sh.faceSize][0] : `edge ${sh.ends.join('–')}`;
    return { p: +p, P, T, si, twin: !sh.achiral && h < 0, code, word, acrossName: NAMES[across.length] };
  });
  // numbering: places of one code and hand in a row; Archimedean ones named by the face across the edge when that tells them apart
  const groups = new Map();
  for (const x of info) { const g = `${x.code}|${x.twin}`; groups.set(g, [...(groups.get(g) ?? []), x]); }
  const ids = {};
  for (const [g, xs] of groups) xs.forEach((x, n) => {
    const across = kind === 'A' && xs.length > 1 && new Set(xs.map((y) => y.acrossName)).size === xs.length;
    const suf = xs.length > 1 ? `_${across ? POLYGON[A.F0.find((h) => h.length && NAMES[h.length] === x.acrossName).length][1] : n + 1}` : '';
    ids[x.p] = `${dest}_${x.code}${suf}${x.twin ? '_TWIN' : ''}`;
    x.label = `${name} heptahedron (${x.word}${xs.length > 1 ? (across ? `, ${x.acrossName} edge` : `, place ${n + 1}`) : ''}${x.twin ? ', mirror twin' : ''})`;
  });
  FAM_HEPTA_CONTACT_CLASSES[dest] = classes.map((C) => ({ id: C.id, colour: CONTACT_PALETTE[C.id % CONTACT_PALETTE.length], self: C.self }));
  for (const x of info.sort((u, w) => u.si - w.si || +u.twin - +w.twin || ids[u.p].localeCompare(ids[w.p]))) {
    const id = ids[x.p], { vertices, faces } = heptaPiece(x.T), c = mean(vertices), W = vertices.map((v) => sub(v, c));
    const spec = specOf(id, x.label, W, outward(W, faces), true, 1);
    const faceColours = x.P.contact.map((k) => (typeof k === 'number' ? CONTACT_PALETTE[k % CONTACT_PALETTE.length] : FAM_OPEN_COLOURS[k]));
    FAM_HEPTA_ADDITIONS[id] = { ...spec, faceColours, faceMarks: x.P.marks, famHepta: { solid, place: x.p, contact: x.P.contact, count: A.place.filter((q) => q === x.p).length } };
    FAM_HEPTA_FILLS[id] = shapes[x.si].achiral ? true : 'with its mirror twin';
    pieces.push(id);
  }
  // each piece's flip (its point reflection, #126): an achiral piece's is a turned copy of itself, a chiral one's is its mirror twin
  for (const id of pieces) { const tw = id.endsWith('_TWIN') ? id.slice(0, -5) : `${id}_TWIN`; FAM_HEPTA_ADDITIONS[id].famHepta.flip = FAM_HEPTA_FILLS[id] === true ? id : (pieces.includes(tw) ? tw : id); }
  FAM_HEPTA_DESTINATIONS[dest] = pieces;
  (kind === 'A' ? FAM_HEPTA_ARCH_IDS : FAM_HEPTA_CAT_IDS).push(...pieces, dest);
}
export const FAM_HEPTA_ADDITION_IDS = Object.keys(FAM_HEPTA_ADDITIONS);

/** A true contact between two family pieces: the faces meet, one colour, marks on the same edge (as phMarksAlign). */
export function famMarksAlign(sa, pa, qa, fa, sb, pb, qb, tol = 1e-6) {
  if (!sa.famHepta?.contact || !sb.famHepta?.contact || sa.famHepta.solid !== sb.famHepta.solid || !sa.faceMarks?.[fa]) return false;
  const A = placedCorners(sa, pa, qa), B = placedCorners(sb, pb, qb), same = (u, w) => Math.hypot(u[0] - w[0], u[1] - w[1], u[2] - w[2]) < tol;
  const fb = sb.faces.findIndex((g) => g.length === sa.faces[fa].length && g.every((i) => sa.faces[fa].some((j) => same(B[i], A[j]))));
  if (fb < 0 || sa.faceColours[fa] !== sb.faceColours[fb] || !sb.faceMarks[fb]) return false;
  const [a0, a1] = sa.faceMarks[fa].map((i) => A[i]), [b0, b1] = sb.faceMarks[fb].map((i) => B[i]);
  return (same(a0, b0) && same(a1, b1)) || (same(a0, b1) && same(a1, b0));
}
