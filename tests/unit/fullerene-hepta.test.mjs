// Fullerene heptahedra (study; src/polyhedra/fullerene-hepta.js; DICTO 2026-12-06): C60 first, DICTO's "C60 (proportions) - Pentakis
// heptahedron": the pentakis dodecahedron over the dodecahedron of edge 1 with apexes at t = (3 - phi) 139/145 times the face centres,
// cut into 60 #126 heptahedra, one per carbon atom. Checks: the family right after the Catalan heptahedra with a symbol of its own; faces
// closed, flat, convex, wound outward; the dodecahedron (edge 1, inradius); the apex: the atoms (hexagon-face centres) give 6-5 / 6-6 =
// 1.45 / 1.39, the same t found by bisection on the bonds, equal bonds at t = 3 - phi; 60 tetrahedra, one kind, 60 heptahedra = 8/9 of
// the solid (study values); chirality tested by searching improper symmetries: one mirror, achiral.
import { test } from 'node:test';
// Go-live order (DICTO 2026-12-07, krp-core ec055be): DICTO, Archimedean, Catalan, Penta-die, GBFCK; '(study)' dropped; the RD heptahedra in
// the Catalan family; the families built up (DICTO 2026-12-10, family-hepta.js) join the Archimedean and Catalan families.

import assert from 'node:assert/strict';
import { POLYHEDRA, POLYHEDRON_IDS, FULL_HEPTA_ADDITION_IDS, FULLERENE_CAGES, fullHeptaId } from '../../src/polyhedra/index.js';
import { FAMILY_ORDER, FAMILY_META, familiesFor, familyIds } from '../../src/polyhedra/families.js';
import { C60_APEX_T, dodecahedronEdge1, pentakisDodecahedron, cageAtoms, FULL_HEPTA_PIECE_IDS } from '../../src/polyhedra/fullerene-hepta.js';

const sub = (a, b) => a.map((x, i) => x - b[i]);
const dot = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
const cross = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const len = (a) => Math.hypot(...a);
const mean = (P) => P.reduce((s, p) => s.map((x, i) => x + p[i] / P.length), [0, 0, 0]);
const volume = ({ vertices: V, faces: F }) => F.reduce((t, f) => { for (let m = 1; m + 1 < f.length; m++) t += dot(V[f[0]], cross(V[f[m]], V[f[m + 1]])); return t; }, 0) / 6;
const S = (k) => POLYHEDRA[fullHeptaId('C60', k)];
const PHI = (1 + Math.sqrt(5)) / 2;

test('registered in their own family, right after the Penta-die heptahedra, with a symbol of their own; one entry per cage', () => {
  assert.deepEqual(FULL_HEPTA_ADDITION_IDS, Object.keys(FULLERENE_CAGES).flatMap((c) => FULLERENE_CAGES[c].keys.map((k) => fullHeptaId(c, k))));
  assert.deepEqual(FULL_HEPTA_ADDITION_IDS.slice(0, 2), ['FULL_HEPTA_C60_SOLID', 'FULL_HEPTA_C60_K']);
  assert.deepEqual(FULL_HEPTA_PIECE_IDS, ['FULL_HEPTA_C60_K']);
  assert.equal(FAMILY_ORDER[FAMILY_ORDER.indexOf('PENTA_DIE_HEPTAHEDRA') + 1], 'FULLERENE_HEPTAHEDRA');
  assert.equal(FAMILY_META.FULLERENE_HEPTAHEDRA.label, 'GBFCK group');
  const sym = FAMILY_META.FULLERENE_HEPTAHEDRA.symbol;
  assert.equal(Object.values(FAMILY_META).filter((m) => m.symbol === sym).length, 1);
  assert.deepEqual([...familyIds('FULLERENE_HEPTAHEDRA')].sort(), [...FULL_HEPTA_ADDITION_IDS].sort());
  for (const id of FULL_HEPTA_ADDITION_IDS) { assert.ok(POLYHEDRON_IDS.includes(id)); assert.deepEqual(familiesFor(id), ['FULLERENE_HEPTAHEDRA']); }
  assert.equal(S('K').name, 'C60 GBFCK-Heptahedron');   // renamed by DICTO (krp-core f8df2f7)
  assert.equal(S('SOLID').name, 'Pentakis dodecahedron, C60 proportions');
});

test('faces closed, flat, convex, wound outward; face types', () => {
  for (const k of ['SOLID', 'K']) {
    const s = S(k), V = s.vertices, edges = new Map();
    assert.equal(s.faces.map((f) => f.length).sort().join(''), k === 'SOLID' ? '3'.repeat(60) : '3335556', k);
    assert.deepEqual([s.fullHepta.cage, s.fullHepta.key], ['C60', k]);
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

test('the dodecahedron: edge 1, 12 pentagons, inradius sqrt((25 + 11 sqrt 5)/40)', () => {
  const { vertices: V, faces } = dodecahedronEdge1();
  assert.equal(V.length, 20); assert.equal(faces.length, 12);
  for (const f of faces) f.forEach((a, i) => assert.ok(Math.abs(len(sub(V[a], V[f[(i + 1) % 5]])) - 1) < 1e-12));
  for (const f of faces) assert.ok(Math.abs(len(mean(f.map((i) => V[i]))) - Math.sqrt((25 + 11 * Math.sqrt(5)) / 40)) < 1e-12);
});

// the bonds: atoms at the pieces' hexagon-face centres; 6-5 between pieces of one face sharing a corner, 6-6 across an edge
function bonds(t) {
  const { tetrahedra: T } = pentakisDodecahedron(t), A = cageAtoms(T), shared = (i, j) => T[i].T.slice(2).filter((p) => T[j].T.slice(2).some((q) => len(sub(p, q)) < 1e-9)).length;
  let b65 = null, b66 = null;
  for (let i = 0; i < 60; i++) for (let j = 0; j < i; j++) {
    const s = shared(i, j);
    if (T[i].face === T[j].face && s === 1) { const d = len(sub(A[i], A[j])); if (b65 === null) b65 = d; else assert.ok(Math.abs(d - b65) < 1e-12); }
    if (T[i].face !== T[j].face && s === 2) { const d = len(sub(A[i], A[j])); if (b66 === null) b66 = d; else assert.ok(Math.abs(d - b66) < 1e-12); }
  }
  return { b65, b66 };
}

test('the apex: atoms at the hexagon-face centres give 6-5 / 6-6 = 1.45 / 1.39; bisection on the bonds finds the same t; equal bonds at 3 - phi', () => {
  assert.ok(Math.abs(C60_APEX_T - 1.324781210784584) < 1e-14, 'study value (exact closed form (3 - phi) 139/145)');
  const { b65, b66 } = bonds(C60_APEX_T);
  assert.ok(Math.abs(b65 / b66 - 145 / 139) < 1e-13);
  assert.ok(Math.abs(b65 - 0.539344662917) < 1e-11 && Math.abs(b66 - 0.517026952727) < 1e-11, 'study bond lengths');
  let lo = 1, hi = 1.5; const r = (t) => { const b = bonds(t); return b.b65 / b.b66; };
  while (hi - lo > 1e-13) { const m = (lo + hi) / 2; if (r(m) > 145 / 139) lo = m; else hi = m; }
  assert.ok(Math.abs((lo + hi) / 2 - C60_APEX_T) < 1e-12, 'bisection agrees');
  assert.ok(Math.abs(r(3 - PHI) - 1) < 1e-13, 'equal bonds at t = 3 - phi');
  assert.ok(Math.abs(r(1) - (3 - PHI)) < 1e-13, 'the dodecahedron itself (t = 1): 3 - phi');
});

test('60 tetrahedra, one kind; 60 heptahedra = 8/9 of the solid; study values', () => {
  const { tetrahedra: T } = pentakisDodecahedron();
  assert.equal(T.length, 60);
  const sig = (t) => { const [O, A, a, b] = t.T; return [len(sub(A, O)), len(sub(a, O)), len(sub(b, O)), len(sub(a, A)), len(sub(b, A)), len(sub(a, b))]; };
  const s0 = sig(T[0]);
  for (const t of T) sig(t).forEach((x, i) => assert.ok(Math.abs(x - s0[i]) < 1e-12));
  assert.ok(Math.abs(s0[1] - s0[2]) < 1e-12 && Math.abs(s0[3] - s0[4]) < 1e-12, '|Oa| = |Ob|, |Aa| = |Ab|');
  const vP = volume(S('SOLID'));
  assert.ok(Math.abs(vP - 10.151956015043) < 1e-10, 'solid volume (study)');
  assert.ok(Math.abs(60 * volume(S('K')) - (8 / 9) * vP) < 1e-10, 'the 60 heptahedra are 8/9 of the solid');
  assert.ok(Math.abs(volume(S('K')) - 0.150399348371) < 1e-11, 'heptahedron volume (study)');
});

// all isometries carrying the corners of P onto themselves (about the centroid), as determinants (as catalan-hepta.test.mjs)
function maps(P) {
  const c = mean(P), W = P.map((p) => sub(p, c));
  const key = (p) => p.map((x) => (Math.abs(x) < 5e-7 ? 0 : x).toFixed(6)).join(',');
  const have = new Set(W.map(key)), found = [];
  const inv = (m) => { const [[p, q, r], [s, t, u], [v, w, x]] = m, D = p * (t * x - u * w) - q * (s * x - u * v) + r * (s * w - t * v);
    return [[t * x - u * w, r * w - q * x, q * u - r * t], [u * v - s * x, p * x - r * v, r * s - p * u], [s * w - t * v, q * v - p * w, p * t - q * s]].map((row) => row.map((y) => y / D)); };
  const base = [0, 1, 2].map((i) => W[i]), Ai = inv([0, 1, 2].map((i) => base.map((col) => col[i])));
  for (const p of W) for (const q of W) for (const r of W) {
    if (new Set([p, q, r]).size < 3) continue;
    const Bm = [0, 1, 2].map((i) => [p, q, r].map((col) => col[i])), M = Bm.map((row) => [0, 1, 2].map((j) => row.reduce((t, y, k) => t + y * Ai[k][j], 0)));
    const orth = [0, 1, 2].every((i) => [0, 1, 2].every((j) => Math.abs(dot(M.map((row) => row[i]), M.map((row) => row[j])) - (i === j ? 1 : 0)) < 1e-9));
    if (orth && W.every((w) => have.has(key(M.map((row) => dot(row, w)))))) found.push(Math.round(dot(M[0], cross(M[1], M[2]))));
  }
  return found;
}

test('chirality, tested: the piece has exactly one improper symmetry (a mirror): achiral; its mirror image is a turned copy', () => {
  const s = maps(S('K').vertices);
  assert.deepEqual(s.sort(), [-1, 1]);
});
