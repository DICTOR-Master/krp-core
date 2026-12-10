/**
 * Placement by registration (DICTO 2026-12-11, C60: "isn't offering accurate placement on third placement (inverted) positions"; the
 * Penta-die is the guideline and keeps its own rule). A verified build E (body, flips, shell 1: { shape, position, quaternion }) is one
 * fixed arrangement. A build is registered when one rigid motion carries every built piece onto a piece of E of its shape; a placement
 * is offered only if, under some registration, it lands on a free piece of E. A pairwise check (is this pose between two pieces
 * somewhere in E?) cannot tell E's layers apart when the family has a single piece kind; a registration of the whole build can.
 */
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rot = (q, v) => { const u = [q[0], q[1], q[2]], c1 = cross(u, v), c2 = cross(u, c1); return [0, 1, 2].map((i) => v[i] + 2 * (q[3] * c1[i] + c2[i])); };
const placed = (spec, p, q) => spec.vertices.map((v) => add(rot(q, v), p));
const mean = (P) => P.reduce((s, x) => add(s, x.map((y) => y / P.length)), [0, 0, 0]);
/** A rigid motion as a 3×3 matrix (rows) and a translation. */
const apply = (g, x) => add([dot(g.R[0], x), dot(g.R[1], x), dot(g.R[2], x)], g.t);
function frame(P) { // an orthonormal frame from the first point and the next one not in line with it, about the centroid
  const c = mean(P), a = sub(P[0], c), e1 = a.map((x) => x / Math.hypot(...a));
  const b = P.map((x) => sub(x, c)).find((y) => Math.hypot(...cross(e1, y)) > 1e-6 * Math.hypot(...y));
  const b2 = sub(b, e1.map((x) => x * dot(b, e1))), e2 = b2.map((x) => x / Math.hypot(...b2));
  return { c, e: [e1, e2, cross(e1, e2)] };
}
/** The rigid motion carrying the points P onto Q, index by index, or null. */
function rigidFrom(P, Q, tol) {
  const F = frame(P), G = frame(Q);
  const R = [0, 1, 2].map((r) => [0, 1, 2].map((c) => F.e[0][c] * G.e[0][r] + F.e[1][c] * G.e[1][r] + F.e[2][c] * G.e[2][r]));
  const g = { R, t: [0, 0, 0] }; g.t = sub(G.c, apply(g, F.c));
  return P.every((p, k) => Math.hypot(...sub(apply(g, p), Q[k])) < tol) ? g : null;
}
/** The verified build, indexed by centroid. */
export function arrangementOf(entries, specs) {
  const E = entries.map((e) => { const C = placed(specs[e.shape], e.position, e.quaternion); return { shape: e.shape, C, c: mean(C) }; });
  const s = Math.max(...E.map((e) => Math.max(...e.C.map((p) => Math.hypot(...sub(p, e.c)))))) / 4, grid = new Map();
  E.forEach((e, i) => { const k = e.c.map((x) => Math.round(x / s)).join(','); grid.set(k, [...(grid.get(k) ?? []), i]); });
  return { E, grid, s, specs };
}
function findAt(A, C, tol) {
  const c = mean(C).map((x) => Math.round(x / A.s));
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let d = -1; d <= 1; d++)
    for (const n of A.grid.get(`${c[0] + a},${c[1] + b},${c[2] + d}`) ?? []) {
      const D = A.E[n].C; if (D.length === C.length && C.every((p) => D.some((x) => Math.hypot(...sub(p, x)) < tol))) return n;
    }
  return -1;
}
/** Registrations of a build (nodes: { shape, position, quaternion }) into the verified build: [{ g, used }]. */
export function registrations(A, nodes, tol = 1e-5) {
  if (!nodes.length) return [];
  const n0 = nodes[0], W = placed(A.specs[n0.shape], n0.position, n0.quaternion), out = [];
  A.E.forEach((e, i) => {
    if (e.shape !== n0.shape) return;
    const g = rigidFrom(W, e.C, tol); if (!g) return;
    const used = new Set([i]);
    for (const n of nodes.slice(1)) {
      const j = findAt(A, placed(A.specs[n.shape], n.position, n.quaternion).map((p) => apply(g, p)), tol);
      if (j < 0 || A.E[j].shape !== n.shape || used.has(j)) return;
      used.add(j);
    }
    out.push({ g, used });
  });
  return out;
}
/** Does a placement of `shape` land on a free piece of the verified build under one of the registrations? */
export function isRegisteredPlacement(A, regs, shape, position, quaternion, tol = 1e-5) {
  const P = placed(A.specs[shape], position, quaternion);
  return regs.some(({ g, used }) => { const j = findAt(A, P.map((p) => apply(g, p)), tol); return j >= 0 && A.E[j].shape === shape && !used.has(j); });
}
