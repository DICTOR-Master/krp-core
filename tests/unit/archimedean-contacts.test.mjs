// The truncated icosahedron assembled from its 180 #126 heptahedra (src/polyhedra/archimedean-contacts.js) and the true-contact
// colours and edge marks of archimedean-hepta.js (as the Penta-die's). Checks: 180 pieces (60 P, 60 HP, 60 HH), 270 contacts in 4
// classes up to Ih and 5 up to its rotations, as in ARCH_TI_CONTACT_CLASSES; each face's class as in ARCH_TI_FACE_CONTACT; every true
// contact pairs equal colours and aligned marks; the false placements that would fit a congruent face (a piece's mirror image across
// a contact face, HP in HH's place and back) fail; the recipes (body 180, flips 180, shell 1 540) on the exact corners, all distinct,
// each step meeting the build.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POLYHEDRA, archHeptaId } from '../../src/polyhedra/index.js';
import { ARCH_TI_CONTACT_CLASSES, ARCH_TI_FACE_CONTACT, ARCH_TI_OPEN_COLOURS, ARCH_HEPTA_PIECE_KEYS } from '../../src/polyhedra/archimedean-hepta.js';
import { tiAssembly, tiContactClasses, tiSymmetries, tiMarksAlign, tiRecipes, flipCorners, TI_FLIP_KIND } from '../../src/polyhedra/archimedean-contacts.js';
import { matchRotation, placedCorners, quatOf } from '../../src/polyhedra/penta-die-contacts.js';

const S = (k) => POLYHEDRA[archHeptaId(k)];
const sub = (a, b) => a.map((x, i) => x - b[i]);
const dot = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
const cross = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const mean = (P) => P.reduce((s, p) => s.map((x, i) => x + p[i] / P.length), [0, 0, 0]);
const keyOf = (V) => V.map((v) => v.map((x) => (Math.abs(x) < 5e-7 ? 0 : x).toFixed(6)).join(',')).sort().join(';');
const { pieces, contacts } = tiAssembly();
const place = (p) => ({ spec: S(p.kind), position: p.t, quaternion: quatOf(p.Q) });

test('180 pieces, 60 of each building kind; the symmetry group has 120 elements; 270 contacts, all pentagon on pentagon', () => {
  assert.equal(pieces.length, 180);
  for (const k of ARCH_HEPTA_PIECE_KEYS) assert.equal(pieces.filter((p) => p.kind === k).length, 60, k);
  assert.equal(tiSymmetries().length, 120);
  assert.equal(contacts.length, 270);
  for (const c of contacts) { assert.equal(pieces[c.a[0]].faces[c.a[1]].length, 5); assert.equal(pieces[c.b[0]].faces[c.b[1]].length, 5); }
});

test('4 contact classes up to Ih, 5 up to its rotations, as tabled; each face in its class; open faces: hexagon and pit triangles', () => {
  const full = tiContactClasses();
  assert.deepEqual(full.classes.map((c) => [c.faces.map(([k]) => k).join('-'), c.where, c.size]), [['P-P', 'spoke', 60], ['P-HP', 'edge', 60], ['HP-HH', 'spoke', 120], ['HH-HH', 'edge', 30]]);
  const { classes, faceClass } = tiContactClasses({ rotationsOnly: true });
  assert.equal(classes.length, ARCH_TI_CONTACT_CLASSES.length);
  classes.forEach((cl, i) => {
    const T = ARCH_TI_CONTACT_CLASSES[i];
    assert.equal(cl.size, T.id === 'HHe' ? 30 : 60, T.id);
    assert.deepEqual(cl.faces.map(([k]) => k), T.pair, T.id);
    const m = cl.members[0], hexN = (p) => { const h = p.faces.find((g) => g.length === 6); return cross(sub(h[1], h[0]), sub(h[2], h[0])); };
    const na = hexN(pieces[m.a[0]]), nb = hexN(pieces[m.b[0]]), cos = dot(na, nb) / Math.hypot(...na) / Math.hypot(...nb);
    assert.equal(cos > 1 - 1e-9 ? 'spoke' : 'edge', T.where, T.id);
  });
  for (const k of ARCH_HEPTA_PIECE_KEYS) {
    const s = S(k);
    s.faces.forEach((f, fi) => {
      const want = ARCH_TI_FACE_CONTACT[k][fi];
      if (f.length === 5) assert.equal(faceClass[k][fi], want, `${k}:${fi}`);
      else { assert.equal(faceClass[k][fi], null); assert.ok(f.length === 6 ? want === 'hex' : ['cornerPit', 'facePit'].includes(want)); }
      assert.equal(s.faceColours[fi], typeof want === 'number' ? ARCH_TI_CONTACT_CLASSES[want].colour : ARCH_TI_OPEN_COLOURS[want]);
    });
  }
  // the colours: distinct, apart from the open faces', none of the five solids' colours and none of the Penta-die's contact colours
  const cols = ARCH_TI_CONTACT_CLASSES.map((c) => c.colour), banned = [0x8a5cc4, 0x3a70cd, 0x488e48, 0xcd3e28, 0xe8c852];
  const penta = [0xf28e2b, 0x3fb8af, 0xff8fb1, 0xd9b77e, 0x9c6a3c, 0xa3a83a, 0x8fa8c8, 0x9b3d63, 0xbfe3ea];
  assert.equal(new Set([...cols, ...Object.values(ARCH_TI_OPEN_COLOURS)]).size, cols.length + 3);
  assert.ok(cols.every((c) => !banned.includes(c) && !penta.includes(c)));
});

test('the pit triangles: one at the face point, two at corners', () => {
  const T = S('TI'), Fs = T.faces.map((f) => mean(f.map((i) => T.vertices[i]))), near = (p, L) => Math.min(...L.map((q) => Math.hypot(...sub(p, q))));
  for (const p of pieces) p.faces.forEach((g, fi) => {
    if (g.length !== 3) return;
    assert.equal(near(mean(g), Fs) < near(mean(g), T.vertices) ? 'facePit' : 'cornerPit', ARCH_TI_FACE_CONTACT[p.kind][fi]);
  });
});

test('every true contact: equal colours, marks lined up (both ways round)', () => {
  for (const c of contacts) {
    const a = place(pieces[c.a[0]]), b = place(pieces[c.b[0]]);
    assert.ok(tiMarksAlign(a.spec, a.position, a.quaternion, c.a[1], b.spec, b.position, b.quaternion));
    assert.ok(tiMarksAlign(b.spec, b.position, b.quaternion, c.b[1], a.spec, a.position, a.quaternion));
  }
});

test('false placements fail: a piece mirrored across a contact face is true only where it is the real neighbour; HP and HH swapped fail', () => {
  let falseTried = 0, trueFound = 0;
  for (const c of contacts) for (const [x, y] of [[c.a, c.b], [c.b, c.a]]) {
    const p = pieces[x[0]], q = pieces[y[0]], g = p.faces[x[1]], n = cross(sub(g[1], g[0]), sub(g[2], g[0])), L = dot(n, n);
    // the mirror image of p across its face: a congruent copy (every piece is achiral), placed by a rotation
    const W = p.vertices.map((v) => sub(v, n.map((z) => (2 * dot(sub(v, g[0]), n) / L) * z))), m = mean(W);
    const r = matchRotation(S(p.kind).vertices, W.map((v) => sub(v, m)));
    assert.ok(r, 'the mirror image is a turned copy');
    const a = place(p), real = keyOf(W) === keyOf(q.vertices) && p.kind === q.kind;
    const got = tiMarksAlign(a.spec, a.position, a.quaternion, x[1], S(p.kind), m, quatOf(r.Q));
    assert.equal(got, real, `${p.kind}:${x[1]} mirrored`);
    if (real) trueFound++; else falseTried++;
    // the same place, the piece's other hexagon colouring
    if (q.kind !== 'P') {
      const other = q.kind === 'HP' ? 'HH' : 'HP';
      assert.equal(tiMarksAlign(a.spec, a.position, a.quaternion, x[1], S(other), q.t, quatOf(q.Q)), false, `${other} in ${q.kind}'s place`);
    }
  }
  // the mirrors that give the real neighbour: P round a pentagon (120 ways) and HH across a hexagon-hexagon edge (60)
  assert.equal(trueFound, 180);
  assert.equal(falseTried, 360);
});

test('negative controls: a mark moved by one edge fails; a face of another colour fails; a hexagon has no mark', () => {
  let failed = 0;
  for (const c of contacts.slice(0, 60)) {
    const a = place(pieces[c.a[0]]), b = place(pieces[c.b[0]]), fb = c.b[1], f = b.spec.faces[fb];
    const [i] = b.spec.faceMarks[fb], k = f.indexOf(i);
    const turned = { ...b.spec, faceMarks: b.spec.faceMarks.map((mk, j) => (j === fb ? [f[(k + 1) % 5], f[(k + 2) % 5]] : mk)) };
    if (!tiMarksAlign(a.spec, a.position, a.quaternion, c.a[1], turned, b.position, b.quaternion)) failed++;
    const recoloured = { ...b.spec, faceColours: b.spec.faceColours.map((x, j) => (j === fb ? 0x000001 : x)) };
    assert.equal(tiMarksAlign(a.spec, a.position, a.quaternion, c.a[1], recoloured, b.position, b.quaternion), false);
  }
  assert.equal(failed, 60);
  const r = place(pieces[0]), hex = r.spec.faces.findIndex((g) => g.length === 6);
  assert.equal(r.spec.faceMarks[hex], null);
  assert.equal(tiMarksAlign(r.spec, r.position, r.quaternion, hex, r.spec, r.position, r.quaternion), false);
});

test('the programmed builds: body 180, flips 180, shell 1 540, on the exact pieces, all 900 distinct, each step meeting the build', () => {
  const { body, flips, shell1 } = tiRecipes();
  assert.equal(body.length, 180); assert.equal(flips.length, 180); assert.equal(shell1.length, 540);
  const err = (e) => Math.max(...placedCorners(POLYHEDRA[e.shape], e.position, e.quaternion).map((p, i) => Math.hypot(...sub(p, e.exact[i]))));
  for (const e of [...body, ...flips, ...shell1]) assert.ok(err(e) < 1e-6);
  const e0 = body[0], q = e0.quaternion, l = Math.hypot(q[0] + 0.01, q[1], q[2], q[3]);
  assert.ok(err({ ...e0, quaternion: [(q[0] + 0.01) / l, q[1] / l, q[2] / l, q[3] / l] }) > 1e-3);
  assert.equal(new Set([...body, ...flips, ...shell1].map((e) => keyOf(e.exact))).size, 900);
  assert.deepEqual(body.slice(0, 5).map((e) => e.shape), Array(5).fill(archHeptaId('P')));
  // body: each later piece shares a face with an earlier one
  const index = new Map(pieces.map((p, i) => [keyOf(p.vertices), i])), at = body.map((e) => index.get(keyOf(e.exact)));
  const touch = pieces.map(() => new Set()); for (const c of contacts) { touch[c.a[0]].add(c.b[0]); touch[c.b[0]].add(c.a[0]); }
  at.forEach((i, n) => { if (n) assert.ok(at.slice(0, n).some((j) => touch[i].has(j)), `body step ${n}`); });
  // the body's shapes match their places
  at.forEach((i, n) => assert.equal(body[n].shape, archHeptaId(pieces[i].kind)));
  // flips: the exact point reflection of each body piece, its own kind, meeting it hexagon to hexagon
  const hexOf = (V, F) => keyOf(F.find((f) => f.length === 6).map((i) => V[i]));
  body.forEach((b, n) => {
    const p = pieces[at[n]], fl = flips[n];
    assert.equal(fl.shape, archHeptaId(TI_FLIP_KIND[p.kind]));
    assert.equal(keyOf(fl.exact), keyOf(flipCorners(p.vertices, p.T.slice(1))));
    assert.equal(hexOf(fl.exact, POLYHEDRA[fl.shape].faces), hexOf(p.vertices, POLYHEDRA[archHeptaId(p.kind)].faces));
  });
  assert.ok(err({ ...flips[0], quaternion: body[0].quaternion }) > 1e-3, 'a flip placed by its piece\'s own turn misses');
  // shell 1: each copy meets the build: some earlier piece's pit triangle lies on one of the copy's faces
  const placed = [...body, ...shell1].map((e) => ({ V: e.exact, F: POLYHEDRA[e.shape].faces }));
  const tris = (P) => P.F.filter((f) => f.length === 3).map((f) => f.map((i) => P.V[i]));
  const onFace = (P, x) => P.F.some((f) => { const [A, B, C] = f.map((i) => P.V[i]), nn = cross(sub(B, A), sub(C, A)), L = Math.hypot(...nn);
    return Math.abs(dot(nn, sub(x, A))) / L < 1e-9 && P.F.every((g) => { const [a, b, c] = g.map((i) => P.V[i]), mm = cross(sub(b, a), sub(c, a)); return dot(mm, sub(x, a)) / Math.hypot(...mm) < 1e-9; }); });
  for (let n = 180; n < placed.length; n++) {
    const P = placed[n];
    assert.ok(placed.slice(0, n).some((Q) => Math.hypot(...sub(mean(Q.V), mean(P.V))) < 4 && tris(Q).some((T) => onFace(P, mean(T)))), `shell step ${n}`);
  }
});
