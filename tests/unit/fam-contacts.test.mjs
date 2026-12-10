// Contact colours and edge marks of the families built up (DICTO 2026-12-11): every solid rebuilt from its pieces; at every contact
// the two faces have one colour and their marks lie on the same edge; the truncated icosahedron's hand-made classes (5) come out of
// the generic rule; and the look-alikes: placements of the neighbour on that face, turned, that also show one colour with marks lined
// up (0 except where a place meets itself across a mirror pentagon, as HH on HH in the truncated icosahedron).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ARCHIMEDEAN_ADDITIONS } from '../../src/polyhedra/archimedean.js';
import { CATALAN_ADDITIONS } from '../../src/polyhedra/catalan.js';
import { heptaPiece } from '../../src/polyhedra/hepta.js';
import { FAM_HEPTA_SOLIDS, FAM_HEPTA_DESTINATIONS, FAM_HEPTA_ADDITIONS, contactsOf } from '../../src/polyhedra/family-hepta.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const tet = (V, F0, P) => { const f = F0[P.face], a0 = V[f[0]], n = cross(sub(V[f[1]], a0), sub(V[f[2]], a0)), k = dot(n, a0) / dot(n, n); return [[0, 0, 0], n.map((x) => x * k), V[P.a], V[P.b]]; };
const near = (u, w, t) => Math.hypot(...sub(u, w)) < t;
const sameEdge = (P, Q, t) => (near(P[0], Q[0], t) && near(P[1], Q[1], t)) || (near(P[0], Q[1], t) && near(P[1], Q[0], t));
// rigid placements of polygon g (pts) onto polygon f (pts), face to face (normals opposite), as corner maps
function placements(f, g) {
  const n = f.length, out = [];
  for (let s = 0; s < n; s++) out.push(g.map((_, i) => (s - i + 2 * n) % n));   // g reversed against f (face to face), each turn
  return out;
}
test('every contact: one colour, marks on the same edge; look-alikes counted', () => {
  let looks = 0;
  for (const [solid, kind] of FAM_HEPTA_SOLIDS) {
    const S = (kind === 'A' ? ARCHIMEDEAN_ADDITIONS : CATALAN_ADDITIONS)[solid];
    const { A, places } = contactsOf(S.vertices, S.faces), tol = 1e-6 * Math.sqrt(Math.max(...S.vertices.map((v) => dot(v, v))));
    const H = A.pieces.map((P) => heptaPiece(tet(S.vertices, A.F0, P)));
    for (const [i, r, j, s] of A.contacts) {
      const pi = places[A.place[i]], pj = places[A.place[j]];
      assert.equal(pi.contact[r], pj.contact[s], `${solid}: colours at a contact`);
      const mi = pi.marks[r].map((k) => H[i].vertices[k]), mj = pj.marks[s].map((k) => H[j].vertices[k]);
      assert.ok(sameEdge(mi, mj, tol), `${solid}: marks on one edge at a contact`);
      // look-alikes: the same-coloured face of the WRONG side (the side's own copy), placed face to face, marks lined up
      if (A.place[i] === A.place[j] && r === s) continue;
      for (const [x, rr] of [[i, r], [j, s]]) {
        const P = H[x].faces[rr].map((k) => H[x].vertices[k]), mk = places[A.place[x]].marks[rr], face = H[x].faces[rr];
        for (let t = 0; t < 5; t++) {
          const map = face.map((_, k) => (t - k + 10) % 5);      // corner k of the copy onto corner map[k] of the face, reversed (face to face)
          const fits = [1, 2].every((d) => face.every((_, k) => Math.abs(Math.hypot(...sub(P[k], P[(k + d) % 5])) - Math.hypot(...sub(P[map[k]], P[map[(k + d) % 5]]))) < tol));
          if (!fits) continue;
          const img = mk.map((v) => face[map[face.indexOf(v)]]);
          if (img.every((v) => mk.includes(v))) looks++;
        }
      }
    }
  }
  assert.equal(looks, 0, `${looks} look-alike placements (a wrong piece of the same colour with its marks lined up)`);
  console.log('look-alike placements of a wrong piece: 0');
});
test('control: the truncated icosahedron by the generic rule gives its 3 places and 5 classes', () => {
  const ti = ARCHIMEDEAN_ADDITIONS.TRUNCATED_ICOSAHEDRON, { A, classes } = contactsOf(ti.vertices, ti.faces);
  assert.equal(A.G.length, 60); assert.equal(A.nPlaces, 3); assert.equal(classes.length, 5);
});
test('every piece of a destination carries its contact colours and marks', () => {
  for (const [dest, ps] of Object.entries(FAM_HEPTA_DESTINATIONS)) for (const id of ps) {
    const s = FAM_HEPTA_ADDITIONS[id];
    assert.equal(s.faceColours.length, 7, id); assert.equal(s.faceMarks.filter(Boolean).length, 3, id);
    assert.deepEqual(s.faces.map((f) => f.length).slice(3, 6), [5, 5, 5], id);
  }
});
