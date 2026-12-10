// Catalan heptahedra (study; src/polyhedra/catalan-hepta.js; DICTO 2026-12-06): the pentagonal hexecontahedron and its #126 heptahedra
// S (on the three short edges of each face: S1, S2, S3, the same shape in three places) and L, L' (on the two long edges; mirror twins),
// in their own family right after the Archimedean heptahedra. Checks: faces closed, flat, convex and wound outward; the snub
// dodecahedron (all 150 edges equal, the published edge 2 xi sqrt(1 - xi)); the solid's 60 congruent faces (two long edges, three short,
// insphere point on the mirror line, corners B..E on a circle round it); 300 tetrahedra, 60 per place; 180 S + 120 L = 8/9 of the solid;
// S1 = S2 = S3 one shape; chirality tested by searching improper symmetries: S has a mirror, L and L' have none and are mirror images.
import { test } from 'node:test';
// Go-live order (DICTO 2026-12-07, krp-core ec055be): DICTO, Archimedean, Catalan, Penta-die, GBFCK; '(study)' dropped; the RD heptahedra in
// the Catalan family; the families built up (DICTO 2026-12-10, family-hepta.js) join the Archimedean and Catalan families.
import { FAM_HEPTA_CAT_IDS } from '../../src/polyhedra/family-hepta.js';
import { PENTA_HEPTA_ADDITION_IDS } from '../../src/polyhedra/penta-die-hepta.js';
import assert from 'node:assert/strict';
import { POLYHEDRA, POLYHEDRON_IDS, CAT_HEPTA_ADDITION_IDS, CAT_HEPTA_KEYS, catHeptaId } from '../../src/polyhedra/index.js';
import { FAMILY_ORDER, FAMILY_META, familiesFor, familyIds } from '../../src/polyhedra/families.js';
import { phTetrahedra, snubDodecahedron, pentagonalHexecontahedron, icosahedralRotations, SNUB_XI } from '../../src/polyhedra/catalan-hepta.js';

const sub = (a, b) => a.map((x, i) => x - b[i]);
const dot = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
const cross = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const len = (a) => Math.hypot(...a);
const mean = (P) => P.reduce((s, p) => s.map((x, i) => x + p[i] / P.length), [0, 0, 0]);
const volume = ({ vertices: V, faces: F }) => F.reduce((t, f) => { for (let m = 1; m + 1 < f.length; m++) t += dot(V[f[0]], cross(V[f[m]], V[f[m + 1]])); return t; }, 0) / 6;
const S = (k) => POLYHEDRA[catHeptaId(k)];

test('registered in their own family, right after the Archimedean heptahedra, with a symbol of their own', () => {
  assert.deepEqual(CAT_HEPTA_ADDITION_IDS, CAT_HEPTA_KEYS.map(catHeptaId));
  assert.equal(FAMILY_ORDER[FAMILY_ORDER.indexOf('ARCHIMEDEAN_HEPTAHEDRA') + 1], 'CATALAN_HEPTAHEDRA');
  assert.equal(FAMILY_META.CATALAN_HEPTAHEDRA.label, 'Catalan heptahedra');
  const sym = FAMILY_META.CATALAN_HEPTAHEDRA.symbol;
  assert.equal(Object.values(FAMILY_META).filter((m) => m.symbol === sym).length, 1);
  assert.deepEqual([...familyIds('CATALAN_HEPTAHEDRA')].sort(), [...CAT_HEPTA_ADDITION_IDS, ...PENTA_HEPTA_ADDITION_IDS.filter((id) => /RD_H/.test(id)), ...FAM_HEPTA_CAT_IDS].sort());
  for (const id of CAT_HEPTA_ADDITION_IDS) { assert.ok(POLYHEDRON_IDS.includes(id)); assert.deepEqual(familiesFor(id), ['CATALAN_HEPTAHEDRA']); }
});

test('faces closed, flat, convex, wound outward; face types', () => {
  for (const k of CAT_HEPTA_KEYS) {
    const s = S(k), V = s.vertices, edges = new Map();
    assert.equal(s.faces.map((f) => f.length).sort().join(''), k === 'PH' ? '5'.repeat(60) : '3335556', k);
    assert.equal(s.catHepta.key, k);
    for (const f of s.faces) {
      f.forEach((a, i) => { const b = f[(i + 1) % f.length], key = `${a}>${b}`; assert.ok(!edges.has(key), `${k} edge twice one way`); edges.set(key, 1); });
      let n = [0, 0, 0]; for (let m = 1; m + 1 < f.length; m++) n = n.map((x, i) => x + cross(sub(V[f[m]], V[f[0]]), sub(V[f[m + 1]], V[f[0]]))[i]);
      const d = dot(n, V[f[0]]), L = len(n);
      assert.ok(f.every((i) => Math.abs(dot(n, V[i]) - d) / L < 1e-9), `${k} flat`);
      assert.ok(V.every((v) => (dot(n, v) - d) / L < 1e-9), `${k} convex, outward`);
    }
    for (const key of edges.keys()) { const [a, b] = key.split('>'); assert.ok(edges.has(`${b}>${a}`), `${k} closed`); }
    assert.ok(volume(s) > 0, k);
  }
});

test('the snub dodecahedron: 60 rotations, 60 corners on a sphere, 150 edges all 2 xi sqrt(1 - xi)', () => {
  assert.ok(Math.abs(SNUB_XI - 0.94315125924) < 1e-11);
  const G = icosahedralRotations();
  assert.equal(G.length, 60);
  const Sn = snubDodecahedron(), e = 2 * SNUB_XI * Math.sqrt(1 - SNUB_XI);
  assert.equal(Sn.length, 60);
  assert.ok(Sn.every((v) => Math.abs(len(v) - len(Sn[0])) < 1e-12));
  let edges = 0; for (let i = 0; i < 60; i++) for (let j = 0; j < i; j++) { const d = len(sub(Sn[i], Sn[j])); if (d < e * 1.05) { assert.ok(Math.abs(d - e) < 1e-12); edges++; } }
  assert.equal(edges, 150);
});

test('the pentagonal hexecontahedron: 92 corners (12 of degree 5), 60 faces from the apex, long-long-short-short-short, insphere point on the mirror line', () => {
  const { vertices: V, faces, touch } = pentagonalHexecontahedron();
  assert.equal(V.length, 92); assert.equal(faces.length, 60);
  const deg = V.map((_, i) => faces.filter((f) => f.includes(i)).length);
  assert.equal(deg.filter((d) => d === 5).length, 12); assert.equal(deg.filter((d) => d === 3).length, 80);
  const r = len(touch[0]);
  for (const [fi, f] of faces.entries()) {
    const P = f.map((i) => V[i]), E = P.map((p, i) => len(sub(p, P[(i + 1) % 5])));
    assert.ok(Math.abs(E[1] - 1) < 1e-12 && Math.abs(E[2] - 1) < 1e-12 && Math.abs(E[3] - 1) < 1e-12, 'short edges 1');
    assert.ok(Math.abs(E[0] - 1.749852566736) < 1e-9 && Math.abs(E[4] - E[0]) < 1e-12, 'long edges');
    assert.equal(deg[f[0]], 5, 'apex of degree 5');
    const F = touch[fi];
    assert.ok(Math.abs(len(F) - r) < 1e-12, 'one insphere');
    P.forEach((p, i) => assert.ok(Math.abs(dot(F, sub(p, F))) < 1e-9, 'F is the foot of the perpendicular'));
    const d = P.slice(1).map((p) => len(sub(p, F)));
    assert.ok(d.every((x) => Math.abs(x - d[0]) < 1e-12), 'B, C, D, E on a circle round F');
    const m = mean([P[2], P[3]]); assert.ok(len(cross(sub(F, P[0]), sub(m, P[0]))) < 1e-9, 'F on the mirror line (A, midpoint of CD)');
  }
  assert.ok(Math.abs(r - 3.4995278489) < 1e-9, 'inradius at short edge 1 (study)');
  // the hand: the corner of each face on a three-fold axis is D (fixed by a turn of order 3)
  const G = icosahedralRotations(), fixed = (v) => G.filter((g) => len(sub(g.map((row) => dot(row, v)), v)) < 1e-9).length;
  for (const f of faces) assert.deepEqual(f.map((i) => fixed(V[i]) === 3), [false, false, false, true, false]);
});

test('300 tetrahedra, 60 in each place; 180 S + 120 L = 8/9 of the solid; S1, S2, S3 one shape; L and L\' the same volume, not the same shape as S', () => {
  const tt = phTetrahedra();
  assert.deepEqual(['S1', 'S2', 'S3', 'L', 'L_TWIN'].map((k) => tt.filter((t) => t.kind === k).length), [60, 60, 60, 60, 60]);
  const vP = volume(S('PH'));
  assert.ok(Math.abs(vP - 189.7898520674) < 1e-8, 'solid volume at short edge 1 (study)');
  const v = 60 * (volume(S('S1')) + volume(S('S2')) + volume(S('S3')) + volume(S('L')) + volume(S('L_TWIN')));
  assert.ok(Math.abs(v - (8 / 9) * vP) < 1e-9 * vP, 'the 300 heptahedra are 8/9 of the solid');
  assert.ok(Math.abs(volume(S('S1')) - 0.4325890874) < 1e-9 && Math.abs(volume(S('L')) - 0.7569671249) < 1e-9, 'study volumes');
  assert.ok(Math.abs(volume(S('L')) - volume(S('L_TWIN'))) < 1e-12);
  for (const k of ['S2', 'S3']) { assert.deepEqual(S(k).vertices, S('S1').vertices); assert.deepEqual(S(k).faces, S('S1').faces); assert.notDeepEqual(S(k).faceColours, S('S1').faceColours); }
  const lens = (s) => s.edges.map(([a, b]) => len(sub(s.vertices[a], s.vertices[b]))).sort((x, y) => x - y);
  assert.ok(lens(S('L')).some((x, i) => Math.abs(x - lens(S('S1'))[i]) > 1e-3));
  assert.ok(lens(S('L')).every((x, i) => Math.abs(x - lens(S('L_TWIN'))[i]) < 1e-9), 'L and L\' have the same edge lengths');
});

// all isometries carrying the corners of P (about its centroid) onto those of Q (about its centroid), found through three corners and
// their images; returned as their determinants (+1 a turn, -1 a mirror). maps(V, V): the symmetries of V.
function maps(P, Qv) {
  const ctr = (V) => { const c = mean(V); return V.map((p) => sub(p, c)); }, W = ctr(P), U = ctr(Qv);
  const key = (p) => p.map((x) => (Math.abs(x) < 5e-7 ? 0 : x).toFixed(6)).join(',');
  const have = new Set(U.map(key)), found = [];
  const inv = (m) => { const [[p, q, r], [s, t, u], [v, w, x]] = m, D = p * (t * x - u * w) - q * (s * x - u * v) + r * (s * w - t * v);
    return [[t * x - u * w, r * w - q * x, q * u - r * t], [u * v - s * x, p * x - r * v, r * s - p * u], [s * w - t * v, q * v - p * w, p * t - q * s]].map((row) => row.map((y) => y / D)); };
  const base = [0, 1, 2].map((i) => W[i]), Ai = inv([0, 1, 2].map((i) => base.map((col) => col[i])));
  for (const p of U) for (const q of U) for (const r of U) {
    if (new Set([p, q, r]).size < 3) continue;
    const Bm = [0, 1, 2].map((i) => [p, q, r].map((col) => col[i])), M = Bm.map((row) => [0, 1, 2].map((j) => row.reduce((t, y, k) => t + y * Ai[k][j], 0)));
    const orth = [0, 1, 2].every((i) => [0, 1, 2].every((j) => Math.abs(dot(M.map((row) => row[i]), M.map((row) => row[j])) - (i === j ? 1 : 0)) < 1e-9));
    if (orth && W.every((w) => have.has(key(M.map((row) => dot(row, w)))))) found.push(Math.round(dot(M[0], cross(M[1], M[2]))));
  }
  return found;
}

test('chirality, tested: S has an improper symmetry (a mirror); L and L\' have none (chiral) and are mirror images, not turned copies', () => {
  const sS = maps(S('S1').vertices, S('S1').vertices), sL = maps(S('L').vertices, S('L').vertices), sL2 = maps(S('L_TWIN').vertices, S('L_TWIN').vertices);
  assert.equal(sS.filter((x) => x < 0).length, 1, 'S: one mirror');
  assert.equal(sS.length, 2, 'S: the identity and its mirror');
  assert.deepEqual(sL, [1], 'L: the identity only');
  assert.deepEqual(sL2, [1], 'L\': the identity only');
  // L' is the mirror image of L: L reflected (x -> -x) matches L' by a turn, and L itself does not
  const congruentByTurn = (P, Qv) => maps(P, Qv).includes(1);
  const mirror = (V) => V.map(([x, y, z]) => [-x, y, z]);
  assert.ok(congruentByTurn(mirror(S('L').vertices), S('L_TWIN').vertices), 'L reflected is L\'');
  assert.equal(congruentByTurn(S('L').vertices, S('L_TWIN').vertices), false, 'L is not a turned L\'');
  assert.ok(congruentByTurn(mirror(S('S1').vertices), S('S1').vertices), 'S reflected is a turned S');
});
