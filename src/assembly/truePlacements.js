/**
 * Verified placements (DICTO 2026-12-06: in the heptahedra study families, Best fits and face attach offer only placements from the
 * verified build; look-alikes, such as a piece over a pit the wrong way up or a turned copy on a hexagon, are dropped).
 *
 * From a verified set of placed pieces (a family's programmed builds: body, flips, shell 1, each checked free of overlaps in its research
 * study), the table of relative placements: for every two pieces whose centres lie within reach (twice the larger piece's radius), the
 * pose of the second in the first one's frame, by kinds (shape ids). A placement of piece b next to a placed piece a is verified when its
 * pose relative to a is in the table (to 1e-6). The relation is local, so it holds anywhere the build is moved or turned.
 */
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/** The rotation matrix of a quaternion [x, y, z, w]. */
export function matOfQuat([x, y, z, w]) {
  return [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
    [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
    [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]];
}
const T = (M) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => M[j][i]));
const mulMM = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
const mulMV = (M, v) => M.map((r) => dot(r, v));
const radiusOf = (spec) => Math.max(...spec.vertices.map((v) => Math.hypot(...v)));

/** The relative pose of (sb at pb, qb) in the frame of (pa, qa): { Q, t }. */
export function relativePose(pa, qa, pb, qb) {
  const Ai = T(matOfQuat(qa));
  return { Q: mulMM(Ai, matOfQuat(qb)), t: mulMV(Ai, sub(pb, pa)) };
}

/**
 * The table of verified relative placements from entries [{ shape, position, quaternion }]: Map `${shapeA}>${shapeB}` -> [{ Q, t }]
 * (duplicates removed). `specs` gives each shape's corners (for its reach).
 */
export function verifiedPoseTable(entries, specs) {
  const out = new Map(), seen = new Set(), R = Math.max(...entries.map((e) => radiusOf(specs[e.shape])));
  const cell = 2 * R, grid = new Map(), ck = (p) => p.map((x) => Math.floor(x / cell));
  entries.forEach((e, i) => { const k = ck(e.position).join(','); grid.set(k, [...(grid.get(k) ?? []), i]); });
  entries.forEach((a, i) => {
    const [cx, cy, cz] = ck(a.position);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (const j of grid.get(`${cx + dx},${cy + dy},${cz + dz}`) ?? []) {
      if (j === i) continue;
      const b = entries[j];
      if (Math.hypot(...sub(b.position, a.position)) > radiusOf(specs[a.shape]) + radiusOf(specs[b.shape]) + 1e-6) continue;
      const r = relativePose(a.position, a.quaternion, b.position, b.quaternion), key = `${a.shape}>${b.shape}`;
      const h = `${key}|${[...r.Q.flat(), ...r.t].map((x) => (Math.abs(x) < 5e-6 ? 0 : x).toFixed(5)).join(',')}`;
      if (seen.has(h)) continue;
      seen.add(h); out.set(key, [...(out.get(key) ?? []), r]);
    }
  });
  return out;
}

/** Is b (shape, position, quaternion) placed next to a in a verified relative placement? */
export function isVerifiedPlacement(table, shapeA, pa, qa, shapeB, pb, qb, tol = 1e-6) {
  const list = table.get(`${shapeA}>${shapeB}`);
  if (!list) return false;
  const r = relativePose(pa, qa, pb, qb);
  return list.some((v) => v.t.every((x, i) => Math.abs(x - r.t[i]) < tol) && v.Q.every((row, i) => row.every((x, j) => Math.abs(x - r.Q[i][j]) < tol)));
}
