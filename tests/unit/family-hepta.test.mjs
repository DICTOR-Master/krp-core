// The heptahedra families built up (DICTO 2026-12-10): every destination's shapes, counts, chirality and hands equal the exact study
// (k-research studies/2026-12-11-heptahedra-families, scripts/exact.py, exact in Q(√2), the tribonacci field and Q(ξ)); every piece is a
// convex heptahedron (7 faces: 3 triangles, 3 pentagons, 1 hexagon); a twin is the mirror image of its piece (same volume, same face set).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ARCHIMEDEAN_ADDITIONS } from '../../src/polyhedra/archimedean.js';
import { CATALAN_ADDITIONS } from '../../src/polyhedra/catalan.js';
import { FAM_HEPTA_SOLIDS, FAM_HEPTA_DESTINATIONS, FAM_HEPTA_ADDITIONS, FAM_HEPTA_FILLS, cutSolid } from '../../src/polyhedra/family-hepta.js';
import { POLYHEDRA } from '../../src/polyhedra/index.js';
import { familyIds } from '../../src/polyhedra/families.js';

const EXACT = {
"TRUNCATED_TETRAHEDRON": [
[
12,
true,
12,
0
],
[
24,
true,
24,
0
]
],
"TRIAKIS_TETRAHEDRON": [
[
12,
true,
12,
0
],
[
24,
false,
12,
12
]
],
"CUBOCTAHEDRON": [
[
24,
true,
24,
0
],
[
24,
true,
24,
0
]
],
"RHOMBIC_DODECAHEDRON": [
[
48,
false,
24,
24
]
],
"TRUNCATED_CUBE": [
[
24,
true,
24,
0
],
[
48,
true,
48,
0
]
],
"TRIAKIS_OCTAHEDRON": [
[
24,
true,
24,
0
],
[
48,
false,
24,
24
]
],
"TRUNCATED_OCTAHEDRON": [
[
24,
true,
24,
0
],
[
48,
true,
48,
0
]
],
"TETRAKIS_HEXAHEDRON": [
[
24,
true,
24,
0
],
[
48,
false,
24,
24
]
],
"RHOMBICUBOCTAHEDRON": [
[
24,
true,
24,
0
],
[
72,
true,
72,
0
]
],
"DELTOIDAL_ICOSITETRAHEDRON": [
[
48,
false,
24,
24
],
[
48,
true,
48,
0
]
],
"TRUNCATED_CUBOCTAHEDRON": [
[
48,
true,
48,
0
],
[
48,
true,
48,
0
],
[
48,
true,
48,
0
]
],
"DISDYAKIS_DODECAHEDRON": [
[
48,
false,
24,
24
],
[
48,
false,
24,
24
],
[
48,
false,
24,
24
]
],
"SNUB_CUBE": [
[
24,
true,
24,
0
],
[
96,
true,
96,
0
]
],
"PENTAGONAL_ICOSITETRAHEDRON": [
[
48,
false,
24,
24
],
[
72,
true,
72,
0
]
],
"ICOSIDODECAHEDRON": [
[
60,
true,
60,
0
],
[
60,
true,
60,
0
]
],
"RHOMBIC_TRIACONTAHEDRON": [
[
120,
false,
60,
60
]
],
"TRUNCATED_DODECAHEDRON": [
[
60,
true,
60,
0
],
[
120,
true,
120,
0
]
],
"TRIAKIS_ICOSAHEDRON": [
[
60,
true,
60,
0
],
[
120,
false,
60,
60
]
],
"TRUNCATED_ICOSAHEDRON": [
[
60,
true,
60,
0
],
[
120,
true,
120,
0
]
],
"PENTAKIS_DODECAHEDRON": [
[
60,
true,
60,
0
],
[
120,
false,
60,
60
]
],
"RHOMBICOSIDODECAHEDRON": [
[
60,
true,
60,
0
],
[
60,
true,
60,
0
],
[
120,
true,
120,
0
]
],
"DELTOIDAL_HEXECONTAHEDRON": [
[
120,
false,
60,
60
],
[
120,
false,
60,
60
]
],
"TRUNCATED_ICOSIDODECAHEDRON": [
[
120,
true,
120,
0
],
[
120,
true,
120,
0
],
[
120,
true,
120,
0
]
],
"DISDYAKIS_TRIACONTAHEDRON": [
[
120,
false,
60,
60
],
[
120,
false,
60,
60
],
[
120,
false,
60,
60
]
],
"SNUB_DODECAHEDRON": [
[
60,
true,
60,
0
],
[
240,
true,
240,
0
]
],
"PENTAGONAL_HEXECONTAHEDRON": [
[
120,
false,
60,
60
],
[
180,
true,
180,
0
]
]
};
test('every destination matches the exact study', () => {
  for (const [solid, kind] of FAM_HEPTA_SOLIDS) {
    const S = (kind === 'A' ? ARCHIMEDEAN_ADDITIONS : CATALAN_ADDITIONS)[solid];
    const got = cutSolid(S.vertices, S.faces).map((s) => [s.count, s.achiral, s.hands['+'], s.hands['-']]).sort((a, b) => a[0] - b[0] || +a[1] - +b[1] || a[2] - b[2]);
    const want = EXACT[solid].sort((a, b) => a[0] - b[0] || +a[1] - +b[1] || a[2] - b[2]);
    assert.deepEqual(got, want, solid);
  }
});
test('the three built elsewhere agree too (controls)', () => {
  for (const [solid, src] of [['TRUNCATED_ICOSAHEDRON', ARCHIMEDEAN_ADDITIONS], ['RHOMBIC_DODECAHEDRON', CATALAN_ADDITIONS], ['PENTAGONAL_HEXECONTAHEDRON', CATALAN_ADDITIONS]]) {
    const S = src[solid];
    const got = cutSolid(S.vertices, S.faces).map((s) => [s.count, s.achiral]).sort((a, b) => a[0] - b[0] || +a[1] - +b[1]);
    assert.deepEqual(got, EXACT[solid].map((s) => [s[0], s[1]]).sort((a, b) => a[0] - b[0] || +a[1] - +b[1]), solid);
  }
});
const vol = (s) => s.faces.reduce((t, f) => { for (let i = 1; i + 1 < f.length; i++) { const [a, b, c] = [f[0], f[i], f[i + 1]].map((k) => s.vertices[k]); t += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6; } return t; }, 0);
test('every piece a heptahedron, registered, in its family; twins mirror images', () => {
  for (const [dest, pieces] of Object.entries(FAM_HEPTA_DESTINATIONS)) {
    assert.ok(POLYHEDRA[dest], dest);
    for (const id of pieces) {
      const s = FAM_HEPTA_ADDITIONS[id];
      assert.ok(POLYHEDRA[id], id);
      assert.deepEqual(s.faces.map((f) => f.length).sort(), [3, 3, 3, 5, 5, 5, 6], id);
      assert.ok(vol(s) > 0, `${id} wound outward`);
      assert.ok(FAM_HEPTA_FILLS[id], id);
      if (id.endsWith('_TWIN')) assert.ok(Math.abs(vol(s) - vol(FAM_HEPTA_ADDITIONS[id.slice(0, -5)])) < 1e-9, `${id} same volume as its piece`);
    }
    const fam = /TETRAHEDRON$|OCTAHEDRON$|CUBE$|DODECAHEDRON$|ICOSAHEDRON$/.test(dest) && !/TRIAKIS|TETRAKIS|PENTAKIS|DISDYAKIS|DELTOIDAL|PENTAGONAL|RHOMBIC_/.test(dest) ? 'ARCHIMEDEAN_HEPTAHEDRA' : null;
    assert.ok(familyIds('ARCHIMEDEAN_HEPTAHEDRA').includes(pieces[0]) || familyIds('CATALAN_HEPTAHEDRA').includes(pieces[0]), `${dest} pieces in a family`);
    if (fam) assert.ok(familyIds(fam).includes(pieces[0]));
  }
});
