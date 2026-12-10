// Archimedean heptahedra (study; src/polyhedra/archimedean-hepta.js; DICTO 2026-12-06): the truncated icosahedron and its #126
// heptahedra P (from the pentagons) and H (from the hexagons; HP and HH: the same shape in its two places), in their own family right
// after the Penta-die heptahedra. Checks: faces closed, flat, convex and wound outward; the solid 12 regular pentagons and 20 regular
// hexagons of edge 1, 60 corners; 60 P + 120 H = 8/9 of the solid's volume (125 + 43 sqrt 5)/4; HP and HH the same corners; each piece
// has a mirror (achiral, tested by searching its improper symmetries); P and H are not congruent.
import { test } from 'node:test';
// Go-live order (DICTO 2026-12-07, krp-core ec055be): DICTO, Archimedean, Catalan, Penta-die, GBFCK; '(study)' dropped; the RD heptahedra in
// the Catalan family; the families built up (DICTO 2026-12-10, family-hepta.js) join the Archimedean and Catalan families.
import { FAM_HEPTA_ARCH_IDS } from '../../src/polyhedra/family-hepta.js';
import assert from 'node:assert/strict';
import { POLYHEDRA, POLYHEDRON_IDS, ARCH_HEPTA_ADDITION_IDS, ARCH_HEPTA_KEYS, archHeptaId } from '../../src/polyhedra/index.js';
import { FAMILY_ORDER, FAMILY_META, familiesFor, familyIds } from '../../src/polyhedra/families.js';
import { tiTetrahedra } from '../../src/polyhedra/archimedean-hepta.js';

const sub = (a, b) => a.map((x, i) => x - b[i]);
const dot = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
const cross = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const volume = ({ vertices: V, faces: F }) => F.reduce((t, f) => { for (let m = 1; m + 1 < f.length; m++) t += dot(V[f[0]], cross(V[f[m]], V[f[m + 1]])); return t; }, 0) / 6;
const S = (k) => POLYHEDRA[archHeptaId(k)];

test('registered in their own family, right after the DICTO Heptahedra, with a symbol of their own', () => {
  assert.deepEqual(ARCH_HEPTA_ADDITION_IDS, ARCH_HEPTA_KEYS.map(archHeptaId));
  assert.equal(FAMILY_ORDER[FAMILY_ORDER.indexOf('DICTO_HEPTAHEDRA') + 1], 'ARCHIMEDEAN_HEPTAHEDRA');
  assert.equal(FAMILY_META.ARCHIMEDEAN_HEPTAHEDRA.label, 'Archimedean heptahedra');
  const sym = FAMILY_META.ARCHIMEDEAN_HEPTAHEDRA.symbol;
  assert.equal(Object.values(FAMILY_META).filter((m) => m.symbol === sym).length, 1);
  assert.deepEqual([...familyIds('ARCHIMEDEAN_HEPTAHEDRA')].sort(), [...ARCH_HEPTA_ADDITION_IDS, ...FAM_HEPTA_ARCH_IDS].sort());
  for (const id of ARCH_HEPTA_ADDITION_IDS) { assert.ok(POLYHEDRON_IDS.includes(id)); assert.deepEqual(familiesFor(id), ['ARCHIMEDEAN_HEPTAHEDRA']); }
});

test('faces closed, flat, convex, wound outward; face types', () => {
  const want = { TI: '55555555555566666666666666666666', P: '3335556', HP: '3335556', HH: '3335556' };
  for (const k of ARCH_HEPTA_KEYS) {
    const s = S(k), V = s.vertices, edges = new Map();
    assert.equal(s.faces.map((f) => f.length).sort().join(''), want[k], k);
    assert.equal(s.archHepta.key, k);
    for (const f of s.faces) {
      f.forEach((a, i) => { const b = f[(i + 1) % f.length], key = `${a}>${b}`; assert.ok(!edges.has(key), `${k} edge twice one way`); edges.set(key, 1); });
      let n = [0, 0, 0]; for (let m = 1; m + 1 < f.length; m++) n = n.map((x, i) => x + cross(sub(V[f[m]], V[f[0]]), sub(V[f[m + 1]], V[f[0]]))[i]);
      const d = dot(n, V[f[0]]), L = Math.hypot(...n);
      assert.ok(f.every((i) => Math.abs(dot(n, V[i]) - d) / L < 1e-9), `${k} flat`);
      assert.ok(V.every((v) => (dot(n, v) - d) / L < 1e-9), `${k} convex, outward`);
    }
    for (const key of edges.keys()) { const [a, b] = key.split('>'); assert.ok(edges.has(`${b}>${a}`), `${k} closed`); }
    assert.ok(volume(s) > 0, k);
  }
});

test('the truncated icosahedron: 60 corners, regular faces of edge 1; 180 tetrahedra 60 P + 60 HP + 60 HH; volumes', () => {
  const T = S('TI'), V = T.vertices;
  assert.equal(V.length, 60);
  for (const f of T.faces) {
    const e = f.map((a, i) => Math.hypot(...sub(V[a], V[f[(i + 1) % f.length]])));
    assert.ok(e.every((x) => Math.abs(x - 1) < 1e-12));
    const c = f.reduce((s, i) => s.map((x, k) => x + V[i][k] / f.length), [0, 0, 0]), r = f.map((i) => Math.hypot(...sub(V[i], c)));
    assert.ok(r.every((x) => Math.abs(x - r[0]) < 1e-12), 'regular');
  }
  const vT = volume(T), PHI5 = Math.sqrt(5);
  assert.ok(Math.abs(vT - (125 + 43 * PHI5) / 4) < 1e-9);
  const tt = tiTetrahedra();
  assert.deepEqual(['P', 'HP', 'HH'].map((k) => tt.filter((t) => t.kind === k).length), [60, 60, 60]);
  const v = 60 * volume(S('P')) + 60 * volume(S('HP')) + 60 * volume(S('HH'));
  assert.ok(Math.abs(v - (8 / 9) * vT) < 1e-9 * vT, 'the 180 heptahedra are 8/9 of the solid');
  // the study's exact volumes: P (13 sqrt 5)/270 + 7/54, H sqrt 5/18 + 1/6
  assert.ok(Math.abs(volume(S('P')) - (13 * PHI5 / 270 + 7 / 54)) < 1e-12);
  assert.ok(Math.abs(volume(S('HP')) - (PHI5 / 18 + 1 / 6)) < 1e-12);
});

test('HP and HH: one shape (the same corners and faces); P is another', () => {
  assert.deepEqual(S('HP').vertices, S('HH').vertices);
  assert.deepEqual(S('HP').faces, S('HH').faces);
  assert.notDeepEqual(S('HP').faceColours, S('HH').faceColours);
  const lens = (s) => s.edges.map(([a, b]) => Math.hypot(...sub(s.vertices[a], s.vertices[b]))).sort((x, y) => x - y);
  assert.ok(lens(S('P')).some((x, i) => Math.abs(x - lens(S('HP'))[i]) > 1e-3));
});

test('chirality, tested: each piece has an improper symmetry (a mirror), found by search; a chiral control has none', () => {
  // all isometries fixing the centroid that carry the corners onto themselves, through three corners and their images; det -1 = mirror
  const improper = (V) => {
    const c = V.reduce((s, p) => s.map((x, k) => x + p[k] / V.length), [0, 0, 0]), W = V.map((p) => sub(p, c)), key = (p) => p.map((x) => x.toFixed(6)).join(',');
    const have = new Set(W.map(key)), [a, b, d] = [0, 1, 2].map((i) => W[i]), found = [];
    const solve = (A, B) => { // M with M A_i = B_i (columns)
      const inv = (m) => { const [[p, q, r], [s, t, u], [v, w, x]] = m, D = p * (t * x - u * w) - q * (s * x - u * v) + r * (s * w - t * v);
        return [[t * x - u * w, r * w - q * x, q * u - r * t], [u * v - s * x, p * x - r * v, r * s - p * u], [s * w - t * v, q * v - p * w, p * t - q * s]].map((row) => row.map((y) => y / D)); };
      const Am = [0, 1, 2].map((i) => A.map((col) => col[i])), Bm = [0, 1, 2].map((i) => B.map((col) => col[i])), Ai = inv(Am);
      return Bm.map((row) => [0, 1, 2].map((j) => row.reduce((t, y, k) => t + y * Ai[k][j], 0))); };
    for (const p of W) for (const q of W) for (const r of W) {
      if (new Set([p, q, r]).size < 3) continue;
      const M = solve([a, b, d], [p, q, r]);
      const orth = [0, 1, 2].every((i) => [0, 1, 2].every((j) => Math.abs(dot(M.map((row) => row[i]), M.map((row) => row[j])) - (i === j ? 1 : 0)) < 1e-9));
      if (!orth) continue;
      if (W.every((w) => have.has(key(M.map((row) => dot(row, w)))))) found.push(dot(M[0], cross(M[1], M[2])));
    }
    return found.filter((x) => x < 0).length;
  };
  for (const k of ['P', 'HP']) assert.ok(improper(S(k).vertices) > 0, `${k} has a mirror`);
  // control: a #126 piece of a scalene tetrahedron (chiral) has no improper symmetry
  const scalene = POLYHEDRA.PENTA_DIE_HEPTA_A;
  assert.equal(improper(scalene.vertices), 0, 'chiral control');
});
