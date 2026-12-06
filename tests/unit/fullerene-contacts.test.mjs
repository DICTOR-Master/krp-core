// A fullerene cage's solid assembled from its #126 heptahedra (src/polyhedra/fullerene-contacts.js), C60 first, and the true-contact
// colours and edge marks of fullerene-hepta.js (as the Penta-die's). Checks: 60 pieces, the solid's 60 rotations; 90 contacts, all
// pentagon on pentagon, in 2 classes (60 round the faces, 30 across the edges) as tabled, one per C60 bond (the atoms' distances are the
// 6-5 and 6-6 bonds); each face's class; every true contact pairs equal colours and aligned marks; mirrored placements are true only where
// they are the real neighbour; negative controls; the recipes (body 60, flips 60, shell 1 180) on the exact corners, all distinct, each
// step meeting the build.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POLYHEDRA, fullHeptaId } from '../../src/polyhedra/index.js';
import { FULLERENE_CAGES, cageAtoms, pentakisDodecahedron } from '../../src/polyhedra/fullerene-hepta.js';
import { cageAssembly, cageContactClasses, cageSymmetries, cageMarksAlign, cageRecipes, flipCorners } from '../../src/polyhedra/fullerene-contacts.js';
import { matchRotation, placedCorners, quatOf } from '../../src/polyhedra/penta-die-contacts.js';
import { ARCH_TI_CONTACT_CLASSES } from '../../src/polyhedra/archimedean-hepta.js';
import { CAT_PH_CONTACT_CLASSES } from '../../src/polyhedra/catalan-hepta.js';

const C = FULLERENE_CAGES.C60, S = (k) => POLYHEDRA[fullHeptaId('C60', k)];
const sub = (a, b) => a.map((x, i) => x - b[i]);
const dot = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
const cross = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const mean = (P) => P.reduce((s, p) => s.map((x, i) => x + p[i] / P.length), [0, 0, 0]);
const keyOf = (V) => V.map((v) => v.map((x) => (Math.abs(x) < 5e-7 ? 0 : x).toFixed(6)).join(',')).sort().join(';');
const { pieces, contacts } = cageAssembly('C60');
const place = (p) => ({ spec: S(p.kind), position: p.t, quaternion: quatOf(p.Q) });

test('60 pieces; the symmetry group: 60 rotations; 90 contacts, all pentagon on pentagon', () => {
  assert.equal(pieces.length, 60);
  const G = cageSymmetries('C60');
  assert.equal(G.length, 60);
  for (const M of G) assert.ok(Math.abs(dot(M[0], cross(M[1], M[2])) - 1) < 1e-9, 'proper');
  assert.equal(contacts.length, 90);
  for (const c of contacts) { assert.equal(pieces[c.a[0]].faces[c.a[1]].length, 5); assert.equal(pieces[c.b[0]].faces[c.b[1]].length, 5); }
});

test('2 contact classes, as tabled; each face in its class; colours of their own; one contact per C60 bond', () => {
  const { classes, faceClass } = cageContactClasses('C60');
  assert.equal(classes.length, 2);
  classes.forEach((cl, i) => { const T = C.contactClasses[i]; assert.equal(cl.size, T.where === 'spoke' ? 60 : 30); assert.equal(cl.where, T.where); assert.deepEqual(cl.faces.map(([k]) => k), T.pair); });
  const s = S('K');
  s.faces.forEach((f, fi) => {
    const want = C.faceContact.K[fi];
    if (f.length === 5) assert.equal(faceClass.K[fi], want); else assert.equal(faceClass.K[fi], null);
    if (typeof want === 'number') assert.equal(s.faceColours[fi], C.contactClasses[want].colour);
  });
  const cols = C.contactClasses.map((c) => c.colour), banned = [0x8a5cc4, 0x3a70cd, 0x488e48, 0xcd3e28, 0xe8c852];
  const others = [0xf28e2b, 0x3fb8af, 0xff8fb1, 0xd9b77e, 0x9c6a3c, 0xa3a83a, 0x8fa8c8, 0x9b3d63, 0xbfe3ea, ...ARCH_TI_CONTACT_CLASSES.map((c) => c.colour), ...CAT_PH_CONTACT_CLASSES.map((c) => c.colour)];
  assert.equal(new Set(cols).size, 2);
  assert.ok(cols.every((c) => !banned.includes(c) && !others.includes(c)));
  // the atoms: one per piece (in tetrahedron order = piece order); each contact joins two atoms at the 6-5 (spoke) or 6-6 (edge) bond
  const A = cageAtoms(pentakisDodecahedron().tetrahedra), d = { spoke: new Set(), edge: new Set() };
  for (const cl of classes) for (const c of cl.members) d[cl.where].add(Math.hypot(...sub(A[c.a[0]], A[c.b[0]])).toFixed(10));
  assert.deepEqual([...d.spoke], ['0.5393446629']); assert.deepEqual([...d.edge], ['0.5170269527']);
  const deg = A.map(() => 0); for (const c of contacts) { deg[c.a[0]]++; deg[c.b[0]]++; }
  assert.ok(deg.every((x) => x === 3), 'every atom has three bonds');
});

test('every true contact: equal colours, marks lined up (both ways round)', () => {
  for (const c of contacts) {
    const a = place(pieces[c.a[0]]), b = place(pieces[c.b[0]]);
    assert.ok(cageMarksAlign(a.spec, a.position, a.quaternion, c.a[1], b.spec, b.position, b.quaternion));
    assert.ok(cageMarksAlign(b.spec, b.position, b.quaternion, c.b[1], a.spec, a.position, a.quaternion));
  }
});

test('mirrored placements: the piece mirrored across a contact face is a turned copy, and it is the real neighbour (the contact planes are mirrors of the solid)', () => {
  let n = 0;
  for (const c of contacts) for (const [x, y] of [[c.a, c.b], [c.b, c.a]]) {
    const p = pieces[x[0]], q = pieces[y[0]], g = p.faces[x[1]], nn = cross(sub(g[1], g[0]), sub(g[2], g[0])), L = dot(nn, nn);
    const W = p.vertices.map((v) => sub(v, nn.map((z) => (2 * dot(sub(v, g[0]), nn) / L) * z))), m = mean(W);
    const r = matchRotation(S('K').vertices, W.map((v) => sub(v, m)));
    assert.ok(r, 'the mirror image is a turned copy (achiral)');
    assert.equal(keyOf(W), keyOf(q.vertices), 'the mirror image is the neighbour');
    const a = place(p);
    assert.ok(cageMarksAlign(a.spec, a.position, a.quaternion, x[1], S('K'), m, quatOf(r.Q)));
    n++;
  }
  assert.equal(n, 180);
});

test('negative controls: a mark moved by one edge fails; a face of another colour fails; a hexagon has no mark', () => {
  let failed = 0;
  for (const c of contacts) {
    const a = place(pieces[c.a[0]]), b = place(pieces[c.b[0]]), fb = c.b[1], f = b.spec.faces[fb];
    const [i] = b.spec.faceMarks[fb], k = f.indexOf(i);
    const turned = { ...b.spec, faceMarks: b.spec.faceMarks.map((mk, j) => (j === fb ? [f[(k + 1) % 5], f[(k + 2) % 5]] : mk)) };
    if (!cageMarksAlign(a.spec, a.position, a.quaternion, c.a[1], turned, b.position, b.quaternion)) failed++;
    const recoloured = { ...b.spec, faceColours: b.spec.faceColours.map((x, j) => (j === fb ? 0x000001 : x)) };
    assert.equal(cageMarksAlign(a.spec, a.position, a.quaternion, c.a[1], recoloured, b.position, b.quaternion), false);
  }
  assert.equal(failed, 90);
  const r = place(pieces[0]), hex = r.spec.faces.findIndex((g) => g.length === 6);
  assert.equal(r.spec.faceMarks[hex], null);
  assert.equal(cageMarksAlign(r.spec, r.position, r.quaternion, hex, r.spec, r.position, r.quaternion), false);
});

test('the programmed builds: body 60, flips 60, shell 1 180, on the exact pieces, all 300 distinct, each step meeting the build', () => {
  const { body, flips, shell1 } = cageRecipes('C60');
  assert.equal(body.length, 60); assert.equal(flips.length, 60); assert.equal(shell1.length, 180);
  const err = (e) => Math.max(...placedCorners(POLYHEDRA[e.shape], e.position, e.quaternion).map((p, i) => Math.hypot(...sub(p, e.exact[i]))));
  for (const e of [...body, ...flips, ...shell1]) assert.ok(err(e) < 1e-6);
  const e0 = body[0], q = e0.quaternion, l = Math.hypot(q[0] + 0.01, q[1], q[2], q[3]);
  assert.ok(err({ ...e0, quaternion: [(q[0] + 0.01) / l, q[1] / l, q[2] / l, q[3] / l] }) > 1e-3);
  assert.equal(new Set([...body, ...flips, ...shell1].map((e) => keyOf(e.exact))).size, 300);
  const index = new Map(pieces.map((p, i) => [keyOf(p.vertices), i])), at = body.map((e) => index.get(keyOf(e.exact)));
  assert.deepEqual(at.slice(0, 5).map((i) => pieces[i].face), [0, 0, 0, 0, 0], 'one face first');
  const touch = pieces.map(() => new Set()); for (const c of contacts) { touch[c.a[0]].add(c.b[0]); touch[c.b[0]].add(c.a[0]); }
  at.forEach((i, n) => { if (n) assert.ok(at.slice(0, n).some((j) => touch[i].has(j)), `body step ${n}`); });
  const hexOf = (V, F) => keyOf(F.find((f) => f.length === 6).map((i) => V[i]));
  body.forEach((b, n) => {
    const p = pieces[at[n]], fl = flips[n];
    assert.equal(fl.shape, fullHeptaId('C60', 'K'));
    assert.equal(keyOf(fl.exact), keyOf(flipCorners(p.vertices, p.T.slice(1))));
    assert.equal(hexOf(fl.exact, POLYHEDRA[fl.shape].faces), hexOf(p.vertices, POLYHEDRA[fullHeptaId('C60', p.kind)].faces));
  });
  const placed = [...body, ...shell1].map((e) => ({ V: e.exact, F: POLYHEDRA[e.shape].faces }));
  const tris = (P) => P.F.filter((f) => f.length === 3).map((f) => f.map((i) => P.V[i]));
  const onFace = (P, x) => P.F.some((f) => { const [A, B, Cc] = f.map((i) => P.V[i]), nn = cross(sub(B, A), sub(Cc, A)), L = Math.hypot(...nn);
    return Math.abs(dot(nn, sub(x, A))) / L < 1e-9 && P.F.every((g) => { const [a, b, c] = g.map((i) => P.V[i]), mm = cross(sub(b, a), sub(c, a)); return dot(mm, sub(x, a)) / Math.hypot(...mm) < 1e-9; }); });
  for (let n = 60; n < placed.length; n++) {
    const P = placed[n];
    assert.ok(placed.slice(0, n).some((Q) => tris(Q).some((T) => onFace(P, mean(T)))), `shell step ${n}`);
  }
});
