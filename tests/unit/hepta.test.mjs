// The DICTO Heptahedra (src/polyhedra/hepta.js; DICTO 2026-11-30, paper #126): the five pieces registered in D I C T O order under
// their own family, third in the family order after DICTO's Transitional Shells and the Reuleaux Platonic Solids; each 3 triangles +
// 3 pentagons + 1 hexagon, 8/9 of its tetrahedron, in its solid's element colour. The full geometry: scripts/verify-hepta.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POLYHEDRA, POLYHEDRON_IDS, HEPTA_ADDITION_IDS, HEPTA_TETRAHEDRON, HEPTA_COLOURS } from '../../src/polyhedra/index.js';
import { FAMILY_ORDER, FAMILY_META, familiesFor, familyIds } from '../../src/polyhedra/families.js';

const sub = (a, b) => a.map((x, i) => x - b[i]);
const dot = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
const cross = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const volume = ({ vertices: V, faces: F }) => F.reduce((t, f) => { for (let m = 1; m + 1 < f.length; m++) t += dot(V[f[0]], cross(V[f[m]], V[f[m + 1]])); return t; }, 0) / 6;

test('registered, D I C T O, in their own family', () => {
  assert.deepEqual(HEPTA_ADDITION_IDS, ['DICTO_HEPTA_D', 'DICTO_HEPTA_I', 'DICTO_HEPTA_C', 'DICTO_HEPTA_T', 'DICTO_HEPTA_O']);
  assert.equal(FAMILY_ORDER[2], 'DICTO_HEPTAHEDRA');
  assert.equal(FAMILY_META.DICTO_HEPTAHEDRA.label, 'DICTO Heptahedra (#126)');
  assert.deepEqual([...familyIds('DICTO_HEPTAHEDRA')], HEPTA_ADDITION_IDS);
  for (const id of HEPTA_ADDITION_IDS) { assert.ok(POLYHEDRON_IDS.includes(id)); assert.deepEqual(familiesFor(id), ['DICTO_HEPTAHEDRA']); }
});

test('faces 3 + 3 + 1, volume 8/9 of the tetrahedron, element colours', () => {
  for (const id of HEPTA_ADDITION_IDS) {
    const s = POLYHEDRA[id], k = s.hepta.key, T = HEPTA_TETRAHEDRON[k];
    assert.equal(s.faces.map((f) => f.length).sort().join(''), '3335556', id);
    const vt = Math.abs(dot(sub(T[1], T[0]), cross(sub(T[2], T[0]), sub(T[3], T[0])))) / 6;
    assert.ok(Math.abs(volume(s) - (8 / 9) * vt) < 1e-9, `${id} volume`);
    assert.ok(s.faceColours.every((c) => c === HEPTA_COLOURS[k]), `${id} colour`);
  }
  assert.deepEqual(HEPTA_COLOURS, { D: 0x8a5cc4, I: 0x3a70cd, C: 0x488e48, T: 0xcd3e28, O: 0xe8c852 });
});
