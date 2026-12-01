/**
 * The DICTO Heptahedra (DICTO, 2026-11-30; paper #126, The DICTO Heptahedra; names by DICTO), one piece for each Platonic
 * solid, listed D, I, C, T, O. Take a tetrahedron from the solid's centre O: the centre-to-face pyramid of the tetrahedron,
 * octahedron and icosahedron (the icosahedron's is DICTO's Cleo-Icos), and for the cube and dodecahedron the tetrahedron
 * (centre, face centre, two ends of one edge). Keep O and cut each outer corner Xi by the plane parallel to the opposite
 * face, a third of the way along its edges: the piece has the vertices O and (2/3)Xi + (1/3)Xj (j != i, j over all four
 * corners), 3 triangles (the cuts), 3 pentagons (the faces through O) and 1 hexagon (the face X1 X2 X3 cut at its corners),
 * and 8/9 of its tetrahedron's volume. It is the half {s + t + r <= 3/2} of the parallelepiped O + s a1 + t a2 + r a3,
 * ai = (2/3)(Xi - O) (#126, Proposition 3); the point reflection through the parallelepiped's centre is the other half,
 * the two meeting in the hexagon, and the translates of both fill space (Corollary 2). Each piece has a mirror plane, so
 * its point reflection is the piece turned (a half-turn times the mirror): no mirror twins. The regular-tetrahedron case
 * is Conway and Torquato's (PNAS 2006); the octahedron's piece is half a cube.
 * Coordinates as in the research study 2026-11-30-heptahedron-spacefiller (layer2.py solids()): solid edge 3 for I, C, T,
 * O and the dodecahedron inside the cube of side 3, so every cut edge on a Platonic face is 1, the app's edge: the T, I
 * and O pieces' hexagons are regular of edge 1 and sit on the truncated tetrahedron's, icosahedron's and octahedron's.
 * Each piece is centred on the mean of its corners; each face in its solid's element colour (faceColours); `hepta.key` names
 * its solid (the app's names in seven languages).
 * Checked in scripts/verify-hepta.mjs.
 */
import { specOf } from './stellaJewel.js';

const PHI = (1 + Math.sqrt(5)) / 2;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = (a, b, s) => a.map((x, i) => (1 - s) * x + s * b[i]);
const dist = (a, b) => Math.hypot(...sub(a, b));
const mean = (P) => P.reduce((s, p) => s.map((x, i) => x + p[i] / P.length), [0, 0, 0]);
const O = [0, 0, 0];

/** The five solids, D I C T O. */
export const HEPTA_SOLID_KEYS = ['D', 'I', 'C', 'T', 'O'];
/** The element colours (DICTO's square, 2026-10-22), each only for its own solid. */
export const HEPTA_COLOURS = { D: 0x8a5cc4, I: 0x3a70cd, C: 0x488e48, T: 0xcd3e28, O: 0xe8c852 };
const SOLID = { D: 'dodecahedron', I: 'icosahedron', C: 'cube', T: 'tetrahedron', O: 'octahedron' };

function edgesOf(V) {
  let e = Infinity;
  for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) e = Math.min(e, dist(V[i], V[j]));
  const E = [];
  for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) if (Math.abs(dist(V[i], V[j]) - e) < 1e-9) E.push([i, j]);
  return E;
}
// A convex solid's faces with k corners: the corners furthest along a direction, k of them on one plane above the rest.
function facesAlong(V, dirs, k) {
  const F = [];
  for (const d of dirs) {
    const s = V.map((v, i) => [dot(v, d), i]).sort((a, b) => b[0] - a[0]);
    if (Math.abs(s[0][0] - s[k - 1][0]) < 1e-9 && s[k - 1][0] - s[k][0] > 1e-3) F.push(s.slice(0, k).map((x) => x[1]));
  }
  return F;
}
const cyc = (x, y, z) => [[x, y, z], [y, z, x], [z, x, y]];
const signs = (f) => [1, -1].flatMap((a) => [1, -1].flatMap((b) => f(a, b)));

/** The solid's tetrahedra from its centre, each [O, X1, X2, X3] (kept corner first): D 60, I 20, C 24, T 4, O 8. */
export function heptaTetrahedra(key) {
  if (key === 'I') {
    const V = signs((a, b) => cyc(0, a, b * PHI)).map((v) => v.map((x) => 1.5 * x));
    const E = new Set(edgesOf(V).map(([i, j]) => `${i}-${j}`)), adj = (i, j) => E.has(`${i}-${j}`);
    const T = [];
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if (adj(i, j) && adj(j, k) && adj(i, k)) T.push([O, V[i], V[j], V[k]]);
    return T;
  }
  if (key === 'O') {
    const a = 3 / Math.SQRT2, T = [];
    for (const x of [a, -a]) for (const y of [a, -a]) for (const z of [a, -a]) T.push([O, [x, 0, 0], [0, y, 0], [0, 0, z]]);
    return T;
  }
  if (key === 'T') {
    const s = 3 / (2 * Math.SQRT2), V = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((v) => v.map((x) => s * x));
    return [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]].map((f) => [O, ...f.map((i) => V[i])]);
  }
  if (key === 'C') {
    const T = [];
    for (let ax = 0; ax < 3; ax++) for (const sg of [1.5, -1.5]) {
      const f = [];
      for (const x of [1.5, -1.5]) for (const y of [1.5, -1.5]) { const v = [0, 0, 0]; v[ax] = sg; v[(ax + 1) % 3] = x; v[(ax + 2) % 3] = y; f.push(v); }
      const C = mean(f);
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (Math.abs(dist(f[i], f[j]) - 3) < 1e-9) T.push([O, C, f[i], f[j]]);
    }
    return T;
  }
  if (key === 'D') {
    const V = [];
    for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) V.push([x, y, z]);
    V.push(...signs((a, b) => cyc(0, a / PHI, b * PHI)));
    const D = V.map((v) => v.map((x) => 1.5 * x));
    const dirs = [...signs((a, b) => cyc(0, a, b * PHI)), ...signs((a, b) => cyc(0, a * PHI, b))];
    const F = facesAlong(D, dirs, 5), E = edgesOf(D), T = [];
    for (const f of F) {
      const C = mean(f.map((i) => D[i]));
      for (const [i, j] of E) if (f.includes(i) && f.includes(j)) T.push([O, C, D[i], D[j]]);
    }
    return T;
  }
  throw new Error(`hepta: no solid ${key}`);
}

// Wind every face outward (the piece is convex: outward = away from its centroid).
function outward(vertices, faces) {
  const c = mean(vertices);
  return faces.map((f) => {
    const [a, b, d] = f.map((i) => vertices[i]);
    return dot(cross(sub(b, a), sub(d, a)), sub(a, c)) < 0 ? [...f].reverse() : f;
  });
}

/** The piece of a tetrahedron [O, X1, X2, X3] cut at `cut` (a third; another value only for the checks' negative control):
 *  { vertices, faces } in the tetrahedron's frame. Vertices: 0 = O, then (1 - cut) Xi + cut Xj, i = 1..3, j the other three
 *  corners (O first). Faces: the 3 triangles, the 3 pentagons, the hexagon, wound outward. */
export function heptaPiece(T, cut = 1 / 3) {
  const V = [T[0]], at = {};
  for (let i = 1; i <= 3; i++) for (const j of [0, 1, 2, 3]) if (j !== i) { at[`${i}${j}`] = V.length; V.push(mix(T[i], T[j], cut)); }
  const p = (i, j) => at[`${i}${j}`];
  const faces = [
    ...[1, 2, 3].map((i) => [0, 1, 2, 3].filter((j) => j !== i).map((j) => p(i, j))),
    ...[[1, 2], [2, 3], [3, 1]].map(([i, j]) => [0, p(i, 0), p(i, j), p(j, i), p(j, 0)]),
    [p(1, 2), p(2, 1), p(2, 3), p(3, 2), p(3, 1), p(1, 3)],
  ];
  return { vertices: V, faces: outward(V, faces) };
}

/** The piece's parallelepiped: edges ai = (2/3)(Xi - O) and its centre O + (a1 + a2 + a3)/2. */
export function heptaCell(T) {
  const a = [1, 2, 3].map((i) => sub(T[i], T[0]).map((x) => (2 / 3) * x));
  return { a, centre: T[0].map((x, k) => x + (a[0][k] + a[1][k] + a[2][k]) / 2) };
}

/** The point reflection of the piece through its parallelepiped's centre (the other half), in the same frame. */
export function heptaReflected(T) {
  const { centre } = heptaCell(T), H = heptaPiece(T);
  const V = H.vertices.map((v) => v.map((x, k) => 2 * centre[k] - x));
  return { vertices: V, faces: outward(V, H.faces) };
}

/** The Polyhedraverse id of a solid's piece. */
export const heptaId = (key) => `DICTO_HEPTA_${key}`;
/** Each piece's own tetrahedron (the solid's first; all of a solid's pieces are congruent). */
export const HEPTA_TETRAHEDRON = Object.fromEntries(HEPTA_SOLID_KEYS.map((k) => [k, heptaTetrahedra(k)[0]]));

export const HEPTA_ADDITIONS = Object.fromEntries(HEPTA_SOLID_KEYS.map((k) => {
  const id = heptaId(k), H = heptaPiece(HEPTA_TETRAHEDRON[k]), c = mean(H.vertices);
  const spec = specOf(id, `DICTO Heptahedron ${k} (${SOLID[k]})`, H.vertices.map((v) => sub(v, c)), H.faces, true, 1);
  return [id, { ...spec, faceColours: spec.faces.map(() => HEPTA_COLOURS[k]), hepta: { key: k } }];
}));
export const HEPTA_ADDITION_IDS = Object.keys(HEPTA_ADDITIONS);
