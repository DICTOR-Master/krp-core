// The Penta-die assembled from its 360 #126 heptahedra (src/polyhedra/penta-die-contacts.js) and the true-contact colours and edge
// marks of penta-die-hepta.js (DICTO 2026-12-05: "difficult without a colour map"; approved: true-contact colours plus edge marks).
// Checks: 360 pieces (60 of each building kind), 540 contacts in 7 classes up to Ih and 9 up to its rotations, as in PENTA_DIE_CONTACT_CLASSES; each face's class
// as in PENTA_DIE_FACE_CONTACT; every true contact pairs equal colours and aligned marks; negative controls (a mark moved by one edge,
// a face of another class); the programmed builds (360 body + 1080 shell 1) on the exact pieces, each step meeting the build; the 360
// flips (point reflections through the parallelepiped centres) on the exact flipped pieces, R->R, S->S, A->A', B->B', each meeting
// its piece hexagon to hexagon, none coinciding with a body or shell piece (negative control: A's own shape misses A's flip).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POLYHEDRA, pentaHeptaId } from '../../src/polyhedra/index.js';
import { PENTA_DIE_CONTACT_CLASSES, PENTA_DIE_FACE_CONTACT, PENTA_DIE_OPEN_COLOURS } from '../../src/polyhedra/penta-die-hepta.js';
import { pentaDieAssembly, pentaDieContactClasses, pentaDieSymmetries, pentaDieMarksAlign, pentaDieRecipes, placedCorners, quatOf, PENTA_DIE_PIECE_KEYS, PENTA_DIE_FLIP_KIND, flipCorners } from '../../src/polyhedra/penta-die-contacts.js';

const S = (k) => POLYHEDRA[pentaHeptaId(k)];
const sub = (a, b) => a.map((x, i) => x - b[i]);
const dot = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
const cross = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const { pieces, contacts } = pentaDieAssembly();
const place = (p) => ({ spec: S(p.kind), position: p.t, quaternion: quatOf(p.Q) });

test('360 pieces, 60 of each kind; the symmetry group has 120 elements; 540 contacts, all pentagon on pentagon', () => {
  assert.equal(pieces.length, 360);
  for (const k of PENTA_DIE_PIECE_KEYS) assert.equal(pieces.filter((p) => p.kind === k).length, 60, k);
  assert.equal(pentaDieSymmetries().length, 120);
  assert.equal(contacts.length, 540);
  for (const c of contacts) { assert.equal(pieces[c.a[0]].faces[c.a[1]].length, 5); assert.equal(pieces[c.b[0]].faces[c.b[1]].length, 5); }
});

test('7 contact classes up to Ih, 9 up to its rotations, as tabled; each face in its class; open faces: hexagon and pit triangles', () => {
  const full = pentaDieContactClasses();
  assert.equal(full.classes.length, 7);
  assert.deepEqual(full.classes.map((c) => c.size), [60, 60, 120, 120, 60, 60, 60]);
  const { classes, faceClass } = pentaDieContactClasses({ rotationsOnly: true });
  assert.equal(classes.length, 9);
  assert.equal(classes.length, PENTA_DIE_CONTACT_CLASSES.length);
  classes.forEach((cl, i) => {
    const T = PENTA_DIE_CONTACT_CLASSES[i];
    assert.equal(cl.size, 60, T.id);
    assert.deepEqual(cl.faces.map(([k]) => k), T.pair, T.id);
    // spoke: both pieces in one die face (hexagons coplanar); edge: two die faces
    const m = cl.members[0], hexN = (p) => { const h = p.faces.find((g) => g.length === 6); return cross(sub(h[1], h[0]), sub(h[2], h[0])); };
    const na = hexN(pieces[m.a[0]]), nb = hexN(pieces[m.b[0]]), cos = dot(na, nb) / Math.hypot(...na) / Math.hypot(...nb);
    assert.equal(cos > 1 - 1e-9 ? 'spoke' : 'edge', T.where, T.id);
  });
  for (const k of PENTA_DIE_PIECE_KEYS) {
    const s = S(k);
    s.faces.forEach((f, fi) => {
      const want = PENTA_DIE_FACE_CONTACT[k][fi];
      if (f.length === 5) assert.equal(faceClass[k][fi], want, `${k}:${fi}`);
      else { assert.equal(faceClass[k][fi], null); assert.equal(want, f.length === 6 ? 'hex' : want); assert.ok(f.length === 6 || ['cornerPit', 'facePit'].includes(want)); }
      assert.equal(s.faceColours[fi], typeof want === 'number' ? PENTA_DIE_CONTACT_CLASSES[want].colour : PENTA_DIE_OPEN_COLOURS[want]);
    });
  }
  // the colours: seven distinct, apart from the open faces' and none of the five solids' colours
  const cols = PENTA_DIE_CONTACT_CLASSES.map((c) => c.colour), banned = [0x8a5cc4, 0x3a70cd, 0x488e48, 0xcd3e28, 0xe8c852];
  assert.equal(new Set([...cols, ...Object.values(PENTA_DIE_OPEN_COLOURS)]).size, cols.length + 3);
  assert.ok(cols.every((c) => !banned.includes(c)));
});

test('the pit triangles: two at corners, one at the face point', () => {
  const D = S('DIE'), mean = (P) => P.reduce((s, p) => s.map((x, i) => x + p[i] / P.length), [0, 0, 0]);
  const Fs = D.faces.map((f) => mean(f.map((i) => D.vertices[i]))), near = (p, L) => Math.min(...L.map((q) => Math.hypot(...sub(p, q))));
  for (const p of pieces) p.faces.forEach((g, fi) => {
    if (g.length !== 3) return;
    const c = mean(g), want = PENTA_DIE_FACE_CONTACT[p.kind][fi];
    assert.equal(near(c, Fs) < near(c, D.vertices) ? 'facePit' : 'cornerPit', want);
  });
});

test('every true contact: equal colours, marks lined up (both ways round)', () => {
  for (const c of contacts) {
    const a = place(pieces[c.a[0]]), b = place(pieces[c.b[0]]);
    assert.ok(pentaDieMarksAlign(a.spec, a.position, a.quaternion, c.a[1], b.spec, b.position, b.quaternion));
    assert.ok(pentaDieMarksAlign(b.spec, b.position, b.quaternion, c.b[1], a.spec, a.position, a.quaternion));
  }
});

test('negative controls: a mark moved by one edge fails; a face of another class fails; a hexagon has no mark', () => {
  let failed = 0;
  for (const c of contacts.slice(0, 60)) {
    const a = place(pieces[c.a[0]]), b = place(pieces[c.b[0]]), fb = c.b[1], f = b.spec.faces[fb];
    const [i] = b.spec.faceMarks[fb], k = f.indexOf(i);
    const turned = { ...b.spec, faceMarks: b.spec.faceMarks.map((m, j) => (j === fb ? [f[(k + 1) % 5], f[(k + 2) % 5]] : m)) };
    if (!pentaDieMarksAlign(a.spec, a.position, a.quaternion, c.a[1], turned, b.position, b.quaternion)) failed++;
    const recoloured = { ...b.spec, faceColours: b.spec.faceColours.map((x, j) => (j === fb ? 0x000001 : x)) };
    assert.equal(pentaDieMarksAlign(a.spec, a.position, a.quaternion, c.a[1], recoloured, b.position, b.quaternion), false);
  }
  assert.equal(failed, 60, 'every contact turned by one edge fails the mark test');
  const r = place(pieces[0]), hex = r.spec.faces.findIndex((g) => g.length === 6);
  assert.equal(r.spec.faceMarks[hex], null);
  assert.equal(pentaDieMarksAlign(r.spec, r.position, r.quaternion, hex, r.spec, r.position, r.quaternion), false);
});

test('the programmed builds: 360 body + 1080 shell 1 on the exact pieces, all distinct, each step meeting the build', () => {
  const { body, shell1 } = pentaDieRecipes();
  assert.equal(body.length, 360); assert.equal(shell1.length, 1080);
  const err = (e) => Math.max(...placedCorners(POLYHEDRA[e.shape], e.position, e.quaternion).map((p, i) => Math.hypot(...sub(p, e.exact[i]))));
  for (const e of [...body, ...shell1]) assert.ok(err(e) < 1e-6);
  // negative control: a quaternion turned a little, or the mirror twin's shape in place of the piece, misses the exact corners
  const e0 = body[0], q = e0.quaternion, l = Math.hypot(q[0] + 0.01, q[1], q[2], q[3]);
  assert.ok(err({ ...e0, quaternion: [(q[0] + 0.01) / l, q[1] / l, q[2] / l, q[3] / l] }) > 1e-3);
  const a = body.find((e) => e.shape === pentaHeptaId('A'));
  assert.ok(err({ ...a, shape: pentaHeptaId('A_TWIN') }) > 1e-3);
  const keyOf = (e) => e.exact.map((v) => v.map((x) => x.toFixed(5)).join(',')).sort().join(';');
  assert.equal(new Set([...body, ...shell1].map(keyOf)).size, 1440);
  // body: the first 5 are the R ring of one regular face; each later piece shares a face with an earlier one
  assert.deepEqual(body.slice(0, 5).map((e) => e.shape), Array(5).fill(pentaHeptaId('R')));
  const index = new Map(pieces.map((p, i) => [keyOf({ exact: p.vertices }), i])), at = body.map((e) => index.get(keyOf(e)));
  const touch = pieces.map(() => new Set()); for (const c of contacts) { touch[c.a[0]].add(c.b[0]); touch[c.b[0]].add(c.a[0]); }
  at.forEach((i, n) => { if (n) assert.ok(at.slice(0, n).some((j) => touch[i].has(j)), `body step ${n}`); });
  // shell 1: each copy meets the build: some earlier piece's pit triangle lies on one of the copy's faces
  const placed = [...body, ...shell1].map((e) => ({ V: e.exact, F: POLYHEDRA[e.shape].faces }));
  const tris = (P) => P.F.filter((f) => f.length === 3).map((f) => f.map((i) => P.V[i]));
  const onFace = (P, x) => P.F.some((f) => { const [A, B, C] = f.map((i) => P.V[i]), n = cross(sub(B, A), sub(C, A)), L = Math.hypot(...n);
    return Math.abs(dot(n, sub(x, A))) / L < 1e-9 && P.F.every((g) => { const [a, b, c] = g.map((i) => P.V[i]), m = cross(sub(b, a), sub(c, a)); return dot(m, sub(x, a)) / Math.hypot(...m) < 1e-9; }); });
  const centre = (T) => T.reduce((s, p) => s.map((x, i) => x + p[i] / 3), [0, 0, 0]);
  for (let n = 360; n < placed.length; n++) {
    const P = placed[n], d = Math.hypot(...P.V[0]);
    assert.ok(placed.slice(0, n).some((Q) => Math.abs(Math.hypot(...Q.V[0]) - d) < 4 && tris(Q).some((T) => onFace(P, centre(T)))), `shell step ${n}`);
  }
});

test('the flips: 360, each its piece turned over onto its own hexagon, the kind R->R, S->S, A->A\u2032, B->B\u2032, on the exact flipped corners', () => {
  const { body, shell1, flips } = pentaDieRecipes();
  assert.equal(flips.length, 360);
  const err = (e, exact = e.exact) => Math.max(...placedCorners(POLYHEDRA[e.shape], e.position, e.quaternion).map((p, i) => Math.hypot(...sub(p, exact[i]))));
  const keyOf = (V) => V.map((v) => v.map((x) => (Math.abs(x) < 5e-7 ? 0 : x).toFixed(6)).join(',')).sort().join(';');
  // the exact flip of each body piece, from its tetrahedron's cut corners (F, a, b: the corners of the piece's die face triangle)
  const D = POLYHEDRA[pentaHeptaId('DIE')], cut = [];
  D.faces.forEach((f) => { const F = f.reduce((s, i) => s.map((x, k) => x + D.vertices[i][k] / f.length), [0, 0, 0]); f.forEach((ia, m) => cut.push([F, D.vertices[ia], D.vertices[f[(m + 1) % f.length]]])); });
  const index = new Map(pieces.map((p, i) => [keyOf(p.vertices), i]));
  const hexOf = (V, F) => keyOf(F.find((f) => f.length === 6).map((i) => V[i]));
  body.forEach((b, n) => {
    const i = index.get(keyOf(b.exact)), p = pieces[i], fl = flips[n];
    assert.equal(fl.shape, pentaHeptaId(PENTA_DIE_FLIP_KIND[p.kind]));
    assert.equal(keyOf(fl.exact), keyOf(flipCorners(p.vertices, cut[i])), `flip ${n} is the exact flipped piece`);
    assert.ok(err(fl) < 1e-9, `flip ${n} placed to 1e-9`);
    // meets its piece hexagon to hexagon
    assert.equal(hexOf(fl.exact, POLYHEDRA[fl.shape].faces), hexOf(p.vertices, POLYHEDRA[pentaHeptaId(p.kind)].faces));
  });
  assert.deepEqual(Object.fromEntries(['R', 'S', 'A', 'B', 'A_TWIN', 'B_TWIN'].map((k) => [k, flips.filter((e) => e.shape === pentaHeptaId(k)).length])), { R: 60, S: 60, A: 60, B: 60, A_TWIN: 60, B_TWIN: 60 });
  assert.equal(new Set([...body, ...shell1, ...flips].map((e) => keyOf(e.exact))).size, 1800);
  // negative controls: the flip of an A placed as an A (not A') misses its corners; a flip placed by the piece's own quaternion misses
  const n = body.findIndex((e) => e.shape === pentaHeptaId('A')), fa = flips[n];
  assert.ok(err({ ...fa, shape: pentaHeptaId('A') }) > 1e-3);
  assert.ok(err({ ...fa, quaternion: body[n].quaternion }) > 1e-3);
});
