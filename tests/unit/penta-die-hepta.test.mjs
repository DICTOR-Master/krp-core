// Penta-die heptahedra (study; src/polyhedra/penta-die-hepta.js; DICTO 2026-12-05): the Penta-die, its symmetry heptahedron and its
// four #126 heptahedra R, S, A, B, registered under their own family right after the DICTO Heptahedra, with a symbol of their own.
// Checks: faces closed, flat, convex and wound outward; the die 72 pentagons and 110 corners, its regular pentagons of edge 1;
// 60 symmetry heptahedra = the die's volume; 60 R + 60 S + 120 A + 120 B = 8/9 of the die's volume (the #126 cut).
import { test } from 'node:test';
// Go-live order (DICTO 2026-12-07, krp-core ec055be): DICTO, Archimedean, Catalan, Penta-die, GBFCK; '(study)' dropped; the RD heptahedra in
// the Catalan family; the families built up (DICTO 2026-12-10, family-hepta.js) join the Archimedean and Catalan families.

import assert from 'node:assert/strict';
import { POLYHEDRA, POLYHEDRON_IDS, PENTA_HEPTA_ADDITION_IDS, PENTA_HEPTA_KEYS, pentaHeptaId } from '../../src/polyhedra/index.js';
import { FAMILY_ORDER, FAMILY_META, familiesFor, familyIds } from '../../src/polyhedra/families.js';

const sub = (a, b) => a.map((x, i) => x - b[i]);
const dot = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
const cross = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const volume = ({ vertices: V, faces: F }) => F.reduce((t, f) => { for (let m = 1; m + 1 < f.length; m++) t += dot(V[f[0]], cross(V[f[m]], V[f[m + 1]])); return t; }, 0) / 6;
const S = (k) => POLYHEDRA[pentaHeptaId(k)];

test('registered in their own family, right after the Catalan heptahedra, with a symbol of their own', () => {
  assert.deepEqual(PENTA_HEPTA_ADDITION_IDS, PENTA_HEPTA_KEYS.map(pentaHeptaId));
  assert.equal(FAMILY_ORDER[FAMILY_ORDER.indexOf('CATALAN_HEPTAHEDRA') + 1], 'PENTA_DIE_HEPTAHEDRA');
  assert.equal(FAMILY_META.PENTA_DIE_HEPTAHEDRA.label, 'Penta-die heptahedra');
  const sym = FAMILY_META.PENTA_DIE_HEPTAHEDRA.symbol;
  assert.equal(Object.values(FAMILY_META).filter((m) => m.symbol === sym).length, 1);
  assert.deepEqual([...familyIds('PENTA_DIE_HEPTAHEDRA')].sort(), PENTA_HEPTA_ADDITION_IDS.filter((id) => !/RD_H/.test(id)).sort());
  for (const id of PENTA_HEPTA_ADDITION_IDS) { assert.ok(POLYHEDRON_IDS.includes(id)); assert.deepEqual(familiesFor(id), [/RD_H/.test(id) ? 'CATALAN_HEPTAHEDRA' : 'PENTA_DIE_HEPTAHEDRA']); }
});

test('faces closed, flat, convex, wound outward; face types', () => {
  const want = { DIE: null, SYM: '3344446', R: '3335556', S: '3335556', A: '3335556', B: '3335556', A_TWIN: '3335556', B_TWIN: '3335556' };
  for (const k of PENTA_HEPTA_KEYS) {
    const s = S(k), V = s.vertices, edges = new Map();
    if (want[k]) assert.equal(s.faces.map((f) => f.length).sort().join(''), want[k], k);
    assert.equal(s.pentaHepta.key, k);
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

test('the die: 72 pentagons, 110 corners, regular pentagons of edge 1; volumes 60 x symmetry piece and 8/9 for the #126 pieces', () => {
  const D = S('DIE');
  assert.equal(D.vertices.length, 110);
  assert.equal(D.faces.length, 72);
  assert.ok(D.faces.every((f) => f.length === 5));
  const reg = D.faces.filter((f) => { const e = f.map((a, i) => Math.hypot(...sub(D.vertices[a], D.vertices[f[(i + 1) % 5]]))); return e.every((x) => Math.abs(x - 1) < 1e-9); });
  assert.equal(reg.length, 12);
  const vD = volume(D);
  assert.ok(Math.abs(60 * volume(S('SYM')) - vD) < 1e-9 * vD, 'sixty symmetry heptahedra make the die');
  const v126 = 60 * volume(S('R')) + 60 * volume(S('S')) + 120 * volume(S('A')) + 120 * volume(S('B'));
  assert.ok(Math.abs(v126 - (8 / 9) * vD) < 1e-9 * vD, 'the 360 #126 heptahedra are 8/9 of the die');
});

test("the twins A' and B': mirror images of A and B (same volume and edge lengths, not directly congruent)", () => {
  const edgeLens = (s) => s.edges.map(([a, b]) => Math.hypot(...sub(s.vertices[a], s.vertices[b]))).sort((x, y) => x - y);
  // a chirality sign: the triple product of the kept corner -> the three cut triangles' centres, in triangle order by area
  const sign = (s) => { const V = s.vertices, tri = s.faces.filter((f) => f.length === 3), hex = s.faces.find((f) => f.length === 6);
    const kept = V.findIndex((_, i) => !hex.includes(i) && s.faces.filter((f) => f.includes(i)).every((f) => f.length === 5));
    const area = (f) => Math.hypot(...cross(sub(V[f[1]], V[f[0]]), sub(V[f[2]], V[f[0]])));
    const c = tri.sort((f, g) => area(f) - area(g)).map((f) => sub(f.reduce((t, i) => t.map((x, k) => x + V[i][k] / 3), [0, 0, 0]), V[kept]));
    return Math.sign(dot(c[0], cross(c[1], c[2]))); };
  for (const [k, kt] of [['A', 'A_TWIN'], ['B', 'B_TWIN']]) {
    assert.ok(Math.abs(volume(S(k)) - volume(S(kt))) < 1e-12, kt);
    assert.ok(edgeLens(S(k)).every((x, i) => Math.abs(x - edgeLens(S(kt))[i]) < 1e-12), kt);
    assert.equal(sign(S(k)), -sign(S(kt)), `${kt} the other hand`);
  }
});
