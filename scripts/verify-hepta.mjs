// Verifies the DICTO Heptahedra (polyhedra/hepta.js; DICTO 2026-11-30, paper #126), one piece for each Platonic solid, D I C T O:
//   - the solid's tetrahedra from its centre: their number, and their volumes adding up to the solid's exact volume;
//   - each catalogued piece: 10 corners, 15 edges, 3 triangles + 3 pentagons + 1 hexagon, every face flat, convex, closed and
//     wound outward, the same corners as the piece cut from its tetrahedron, volume 8/9 of the tetrahedron, a mirror plane (so
//     its point reflection is the piece turned: no mirror twin needed);
//   - piece + point reflection = the parallelepiped of edges (2/3)(Xi - O): every corner of the piece in its half s+t+r <= 3/2,
//     of the reflection in the other, no overlap, the two sharing the hexagon, the 8 parallelepiped corners among their corners,
//     so the hull of the two is the parallelepiped, of volume 2 x piece;
//   - the body (all the solid's pieces) without overlaps, 8/9 of the solid; a 2 x 2 x 2 block of parallelepipeds without overlaps;
//   - attaching in Polyhedraverse (assembly/faceAttach.js, as the app does): the T, I and O pieces' regular hexagons sit flush
//     on the truncated tetrahedron's, truncated icosahedron's and truncated octahedron's hexagons without overlap; a piece's
//     hexagon on a second copy's hexagon gives, among its turns, exactly the point reflection (the parallelepiped);
//   - negative controls: cut at 1/4 the piece leaves its half of the parallelepiped; cut at 2/5 two pieces fall short of it.
import * as THREE from 'three';
import { POLYHEDRA, HEPTA_ADDITION_IDS, HEPTA_SOLID_KEYS, HEPTA_TETRAHEDRON, heptaTetrahedra, heptaPiece, heptaCell, heptaReflected, heptaId } from '../src/polyhedra/index.js';
import { faceAttachOptions } from '../src/assembly/faceAttach.js';

let failures = 0;
const check = (label, ok) => { console.log(`${ok ? 'OK  ' : 'FAIL'} ${label}`); if (!ok) failures++; };
const PHI = (1 + Math.sqrt(5)) / 2, S5 = Math.sqrt(5);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(...a);
const unit = (a) => { const l = len(a); return a.map((x) => x / l); };
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps * Math.max(1, Math.abs(b));
const samePoint = (p, q) => len(sub(p, q)) < 1e-9;
const sameSet = (P, Q) => P.length === Q.length && P.every((p) => Q.some((q) => samePoint(p, q)));
const tetVol = (T) => Math.abs(dot(sub(T[1], T[0]), cross(sub(T[2], T[0]), sub(T[3], T[0])))) / 6;
function measure({ vertices: V, faces: F }) {
  let vol = 0; const area = [0, 0, 0];
  for (const f of F) for (let m = 1; m + 1 < f.length; m++) {
    const a = V[f[0]], b = V[f[m]], c = V[f[m + 1]];
    vol += dot(a, cross(b, c)) / 6; const n = cross(sub(b, a), sub(c, a)); area[0] += n[0]; area[1] += n[1]; area[2] += n[2];
  }
  const E = new Map(); for (const f of F) f.forEach((a, i) => { const b = f[(i + 1) % f.length]; const k = a < b ? `${a}-${b}` : `${b}-${a}`; E.set(k, (E.get(k) ?? 0) + 1); });
  return { vol, open: len(area), edges: E.size, closed: [...E.values()].every((n) => n === 2) };
}
const planes = (P) => P.faces.map((f) => { const a = P.vertices[f[0]]; let n = [0, 0, 0]; for (let m = 1; m + 1 < f.length; m++) n = add(n, cross(sub(P.vertices[f[m]], a), sub(P.vertices[f[m + 1]], a))); n = unit(n); return { n, d: dot(n, a) }; });
const flat = (P) => P.faces.every((f) => { const [{ n, d }] = planes({ vertices: P.vertices, faces: [f] }); return f.every((i) => Math.abs(dot(n, P.vertices[i]) - d) < 1e-9); });
const convex = (P) => planes(P).every(({ n, d }) => P.vertices.every((v) => dot(n, v) <= d + 1e-9));
// Separating axes: convex A and B have a common interior point iff no face normal or edge cross product separates them.
function overlap(A, B) {
  const axes = [...planes(A).map((p) => p.n), ...planes(B).map((p) => p.n)];
  const edges = (P) => P.faces.flatMap((f) => f.map((a, i) => unit(sub(P.vertices[f[(i + 1) % f.length]], P.vertices[a]))));
  for (const x of edges(A)) for (const y of edges(B)) { const c = cross(x, y); if (len(c) > 1e-6) axes.push(unit(c)); }
  for (const ax of axes) {
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const v of A.vertices) { const t = dot(v, ax); a0 = Math.min(a0, t); a1 = Math.max(a1, t); }
    for (const v of B.vertices) { const t = dot(v, ax); b0 = Math.min(b0, t); b1 = Math.max(b1, t); }
    if (a1 <= b0 + 1e-7 || b1 <= a0 + 1e-7) return false;
  }
  return true;
}
const overlaps = (parts) => { let n = 0; for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) if (overlap(parts[i], parts[j])) n++; return n; };
// A mirror plane: some perpendicular bisector of two corners maps the corner set onto itself.
function hasMirror(V) {
  for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) {
    const n = unit(sub(V[j], V[i])), d = dot(n, V[i].map((x, k) => (x + V[j][k]) / 2));
    if (sameSet(V.map((v) => sub(v, n.map((x) => 2 * (dot(n, v) - d) * x))), V)) return true;
  }
  return false;
}
// Coordinates (s, t, r) of p in the parallelepiped O + s a1 + t a2 + r a3.
function coords(p, O, a) {
  const det = dot(a[0], cross(a[1], a[2])), q = sub(p, O);
  return [dot(q, cross(a[1], a[2])) / det, dot(a[0], cross(q, a[2])) / det, dot(a[0], cross(a[1], q)) / det];
}

// Exact volumes: tetrahedron, octahedron, cube, icosahedron at edge 3; the dodecahedron at edge 3/phi.
const a3 = 27, dE = 3 / PHI;
const SOLID_VOLUME = { T: a3 / (6 * Math.SQRT2), O: (Math.SQRT2 / 3) * a3, C: a3, I: (5 * (3 + S5) / 12) * a3, D: ((15 + 7 * S5) / 4) * dE ** 3 };
const COUNT = { D: 60, I: 20, C: 24, T: 4, O: 8 };

check('ids in D I C T O order', JSON.stringify(HEPTA_ADDITION_IDS) === JSON.stringify(HEPTA_SOLID_KEYS.map(heptaId)));
for (const k of HEPTA_SOLID_KEYS) {
  const tets = heptaTetrahedra(k), T = HEPTA_TETRAHEDRON[k], vT = tetVol(T);
  check(`${k}: ${tets.length} tetrahedra from the centre (want ${COUNT[k]}), all congruent in volume, adding up to the solid (${SOLID_VOLUME[k].toFixed(6)})`,
    tets.length === COUNT[k] && tets.every((t) => near(tetVol(t), vT)) && near(tets.reduce((s, t) => s + tetVol(t), 0), SOLID_VOLUME[k]));
  const spec = POLYHEDRA[heptaId(k)], m = measure(spec), sizes = spec.faces.map((f) => f.length).sort().join('');
  check(`${k}: 10 corners, 15 edges, 3 triangles + 3 pentagons + 1 hexagon, flat faces, convex, closed, wound outward`,
    spec.vertices.length === 10 && m.edges === 15 && spec.edges.length === 15 && sizes === '3335556' && flat(spec) && convex(spec) && m.closed && m.open < 1e-9 && m.vol > 0);
  check(`${k}: volume ${m.vol.toFixed(9)} = 8/9 of its tetrahedron (${(8 / 9 * vT).toFixed(9)})`, near(m.vol, (8 / 9) * vT));
  const H = heptaPiece(T), c = H.vertices.reduce((s, p) => s.map((x, i) => x + p[i] / 10), [0, 0, 0]);
  check(`${k}: the catalogued piece is the piece cut from its tetrahedron (corners O, (2/3)Xi + (1/3)Xj), moved to its centre`, sameSet(spec.vertices, H.vertices.map((v) => sub(v, c))));
  check(`${k}: has a mirror plane (point reflection = the piece turned; no mirror twin)`, hasMirror(spec.vertices));
  check(`${k}: every face in its solid's element colour`, spec.faceColours.length === 7 && new Set(spec.faceColours).size === 1);
  // the parallelepiped
  const { a } = heptaCell(T), R = heptaReflected(T), det = Math.abs(dot(a[0], cross(a[1], a[2])));
  const inHalf = (P, lo) => P.vertices.every((v) => { const s = coords(v, T[0], a); return s.every((x) => x > -1e-9 && x < 1 + 1e-9) && (lo ? s[0] + s[1] + s[2] <= 1.5 + 1e-9 : s[0] + s[1] + s[2] >= 1.5 - 1e-9); });
  const corners = [0, 1].flatMap((i) => [0, 1].flatMap((j) => [0, 1].map((l) => [0, 1, 2].map((q) => T[0][q] + i * a[0][q] + j * a[1][q] + l * a[2][q]))));
  const all = [...H.vertices, ...R.vertices], hex = (P) => P.faces.find((f) => f.length === 6).map((i) => P.vertices[i]);
  check(`${k}: piece in the half s+t+r <= 3/2, reflection in the other, no overlap, sharing the hexagon`, inHalf(H, true) && inHalf(R, false) && !overlap(H, R) && sameSet(hex(H), hex(R)));
  check(`${k}: the 8 parallelepiped corners are corners of the two, so their hull is the parallelepiped: volume ${det.toFixed(9)} = 2 x piece`,
    corners.every((p) => all.some((q) => samePoint(p, q))) && near(det, 2 * m.vol) && near(measure(R).vol, m.vol));
  // the body and a block of the tiling
  const body = tets.map((t) => heptaPiece(t));
  check(`${k}: body of ${body.length} pieces, no overlaps, volume 8/9 of the solid`, overlaps(body) === 0 && near(body.reduce((s, P) => s + measure(P).vol, 0), (8 / 9) * SOLID_VOLUME[k]));
  const block = [];
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let l = 0; l < 2; l++) {
    const t = [0, 1, 2].map((q) => i * a[0][q] + j * a[1][q] + l * a[2][q]);
    for (const P of [H, R]) block.push({ vertices: P.vertices.map((v) => add(v, t)), faces: P.faces });
  }
  check(`${k}: 2 x 2 x 2 parallelepipeds (16 pieces) without overlaps`, overlaps(block) === 0);
}

// Attaching as the app does (faceAttach.js): flush, and without overlap.
const placed = (spec, o) => ({ vertices: spec.vertices.map((v) => new THREE.Vector3(...v).applyQuaternion(o.quaternion).add(o.position).toArray()), faces: spec.faces });
const hexOf = (spec) => spec.faces.findIndex((f) => f.length === 6);
for (const [k, target] of [['T', 'TRUNCATED_TETRAHEDRON'], ['I', 'TRUNCATED_ICOSAHEDRON'], ['O', 'TRUNCATED_OCTAHEDRON']]) {
  const spec = POLYHEDRA[heptaId(k)], tgt = POLYHEDRA[target], ti = tgt.faces.findIndex((f) => f.length === 6);
  const opts = faceAttachOptions(tgt, ti, new THREE.Matrix4(), spec, [hexOf(spec)]);
  check(`${k}: its regular hexagon (edge 1) sits flush on the ${target.toLowerCase().replaceAll('_', ' ')}'s hexagon, ${opts.length} turns, none overlapping`,
    opts.length > 0 && opts.every((o) => !overlap(placed(spec, o), tgt)));
}
// What does not fit (stated, not hidden): the T piece's triangles are isosceles, sides 1, sqrt(6)/4, sqrt(6)/4 (the cut corner is
// similar to the opposite face, which has two centre edges), so a regular tetrahedron's face takes none of them.
{
  const spec = POLYHEDRA[heptaId('T')], tri = spec.faces.map((f, i) => [f, i]).filter(([f]) => f.length === 3);
  const sides = tri[0][0].map((v, i) => len(sub(spec.vertices[v], spec.vertices[tri[0][0][(i + 1) % 3]]))).sort();
  const opts = faceAttachOptions(POLYHEDRA.D4, 0, new THREE.Matrix4(), spec, tri.map(([, i]) => i));
  check(`T: triangles ${sides.map((x) => x.toFixed(4)).join(', ')} (1, sqrt6/4, sqrt6/4): no flush turn on a regular tetrahedron's face`,
    near(sides[0], Math.sqrt(6) / 4) && near(sides[2], 1) && opts.length === 0);
}
for (const k of HEPTA_SOLID_KEYS) {
  const spec = POLYHEDRA[heptaId(k)], hi = hexOf(spec);
  const opts = faceAttachOptions(spec, hi, new THREE.Matrix4(), spec, [hi]);
  const T = HEPTA_TETRAHEDRON[k], { centre } = heptaCell(T), H = heptaPiece(T), hc = H.vertices.reduce((s, p) => s.map((x, i) => x + p[i] / 10), [0, 0, 0]);
  const want = H.vertices.map((v) => sub(sub(centre.map((x) => 2 * x), v), hc)); // the reflection, in the catalogued frame
  check(`${k}: hexagon on a second copy's hexagon: ${opts.length} turns, one of them the point reflection (the parallelepiped)`,
    opts.some((o) => sameSet(placed(spec, o).vertices, want)));
}
// negative controls: at another cut the piece is no longer half the parallelepiped (the checks can fail)
{
  const T = HEPTA_TETRAHEDRON.T, { a } = heptaCell(T), det = Math.abs(dot(a[0], cross(a[1], a[2])));
  const lowHalf = (P) => P.vertices.every((v) => { const s = coords(v, T[0], a); return s.every((x) => x > -1e-9 && x < 1 + 1e-9) && s[0] + s[1] + s[2] <= 1.5 + 1e-9; });
  check('negative control: cut at 1/4, the piece leaves its half of the parallelepiped', !lowHalf(heptaPiece(T, 1 / 4)) && lowHalf(heptaPiece(T)));
  check('negative control: cut at 2/5, piece + reflection fall short of the parallelepiped', !near(2 * measure(heptaPiece(T, 2 / 5)).vol, det));
}
console.log(failures ? `\n${failures} FAILED` : '\nAll DICTO Heptahedra checks pass.');
process.exit(failures ? 1 : 0);
