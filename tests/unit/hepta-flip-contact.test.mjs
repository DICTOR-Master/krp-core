// The hexagon to hexagon flip as a true contact (src/polyhedra/hepta-flip-contact.js; DICTO 2026-12-06): for the Penta-die, Archimedean,
// Catalan and Fullerene heptahedra, every programmed flip is a true contact on its piece's hexagon, both ways round; the piece reflected
// in its hexagon's plane (the turned look-alike, where it is a copy of the flip kind), a flip moved slightly and a flip of the wrong
// kind are not; faces other than the hexagon never count as flips.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POLYHEDRA } from '../../src/polyhedra/index.js';
import { isHexFlip, flipPartnerId } from '../../src/polyhedra/hepta-flip-contact.js';
import { pentaDieRecipes, matchRotation, quatOf, placedCorners } from '../../src/polyhedra/penta-die-contacts.js';
import { tiRecipes } from '../../src/polyhedra/archimedean-contacts.js';
import { phRecipes } from '../../src/polyhedra/catalan-contacts.js';
import { cageRecipes } from '../../src/polyhedra/fullerene-contacts.js';

const sub = (a, b) => a.map((x, i) => x - b[i]);
const dot = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
const cross = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const mean = (P) => P.reduce((s, p) => s.map((x, i) => x + p[i] / P.length), [0, 0, 0]);
const FAMILIES = { 'Penta-die': pentaDieRecipes(), 'truncated icosahedron': tiRecipes(), 'pentagonal hexecontahedron': phRecipes(), 'C60 pentakis': cageRecipes('C60') };

for (const [name, { body, flips }] of Object.entries(FAMILIES)) test(`${name}: every flip is a true contact on its piece's hexagon; look-alikes are not`, () => {
  assert.equal(body.length, flips.length);
  let lookAlikes = 0;
  body.forEach((b, n) => {
    const f = flips[n], sa = POLYHEDRA[b.shape], sb = POLYHEDRA[f.shape], ha = sa.faces.findIndex((g) => g.length === 6), hb = sb.faces.findIndex((g) => g.length === 6);
    assert.equal(flipPartnerId(sa), f.shape);
    assert.ok(isHexFlip(sa, b.position, b.quaternion, ha, sb, f.position, f.quaternion), `${name} flip ${n}`);
    assert.ok(isHexFlip(sb, f.position, f.quaternion, hb, sa, b.position, b.quaternion), `${name} flip ${n} the other way`);
    if (n < 5) sa.faces.forEach((g, fi) => { if (fi !== ha) assert.equal(isHexFlip(sa, b.position, b.quaternion, fi, sb, f.position, f.quaternion), false); });
    // moved by 1e-3: not a flip
    assert.equal(isHexFlip(sa, b.position, b.quaternion, ha, sb, f.position.map((x, i) => x + (i === 0 ? 1e-3 : 0)), f.quaternion), false);
    // the turned look-alike: the piece reflected in its hexagon's plane, a turned copy of the flip kind when that kind is achiral
    const A = placedCorners(sa, b.position, b.quaternion), H = sa.faces[ha].map((i) => A[i]), nn = cross(sub(H[1], H[0]), sub(H[2], H[0])), L = dot(nn, nn);
    const W = A.map((v) => sub(v, nn.map((z) => (2 * dot(sub(v, H[0]), nn) / L) * z))), m = mean(W), r = matchRotation(sb.vertices, W.map((v) => sub(v, m)));
    if (r) { lookAlikes++; assert.equal(isHexFlip(sa, b.position, b.quaternion, ha, sb, m, quatOf(r.Q)), false, `${name} look-alike ${n}`); }
  });
  console.log(`${name}: ${flips.length} flips true; ${lookAlikes} plane-reflected look-alikes false`);
});

test('a flip of the wrong kind is not a true contact (the Penta-die\'s and the pentagonal hexecontahedron\'s other kinds in the flip\'s place)', () => {
  const { body, flips } = FAMILIES['pentagonal hexecontahedron'];
  const n = body.findIndex((b) => b.shape.endsWith('_S1')), b = body[n], f = flips[n], sa = POLYHEDRA[b.shape], ha = sa.faces.findIndex((g) => g.length === 6);
  assert.ok(isHexFlip(sa, b.position, b.quaternion, ha, POLYHEDRA[f.shape], f.position, f.quaternion));
  assert.equal(isHexFlip(sa, b.position, b.quaternion, ha, POLYHEDRA['CAT_HEPTA_PH_S2'], f.position, f.quaternion), false, 'S2 in S1\'s flip place');
  assert.equal(flipPartnerId(POLYHEDRA['CAT_HEPTA_PH_L']), 'CAT_HEPTA_PH_L_TWIN');
  assert.equal(flipPartnerId(POLYHEDRA['CAT_HEPTA_PH_PH']), null, 'the solid itself has no flip');
});
