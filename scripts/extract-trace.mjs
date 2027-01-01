/**
 * Extracts a compact Cα trace from a PDB biological assembly for the home-page
 * structure render.
 *
 * Run manually when the featured structure changes:
 *   node scripts/extract-trace.mjs
 *
 * The output is committed, so the site build has no PDB-parsing step and no
 * network dependency.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

const ASSEMBLY = resolve(root, 'scratch/6cu2_assembly.pdb');
const ASYM = resolve(root, 'scratch/6cu2.pdb');
const OUT = resolve(root, 'src/data/structure-trace.json');

/* ── Parse ────────────────────────────────────────────────── */

/** Cα coordinates for each MODEL in the assembly (one model per protomer). */
function parseChains(text) {
  const chains = [];
  let current = null;

  for (const line of text.split('\n')) {
    if (line.startsWith('MODEL')) {
      current = [];
      continue;
    }
    if (line.startsWith('ENDMDL')) {
      if (current?.length) chains.push(current);
      current = null;
      continue;
    }
    if (!line.startsWith('ATOM')) continue;
    if (line.slice(12, 16).trim() !== 'CA') continue;
    // Skip alternate conformations other than the first.
    const alt = line[16];
    if (alt !== ' ' && alt !== 'A') continue;

    const point = {
      resSeq: parseInt(line.slice(22, 26), 10),
      x: parseFloat(line.slice(30, 38)),
      y: parseFloat(line.slice(38, 46)),
      z: parseFloat(line.slice(46, 54)),
    };

    if (current) current.push(point);
    else {
      // File without MODEL records — treat as a single chain.
      if (!chains.length) chains.push([]);
      chains[0].push(point);
    }
  }

  return chains;
}

/** Per-residue secondary structure from HELIX / SHEET records. */
function parseSecondaryStructure(text) {
  const ss = new Map();

  for (const line of text.split('\n')) {
    if (line.startsWith('HELIX')) {
      const from = parseInt(line.slice(21, 25), 10);
      const to = parseInt(line.slice(33, 37), 10);
      for (let r = from; r <= to; r++) ss.set(r, 'H');
    } else if (line.startsWith('SHEET')) {
      const from = parseInt(line.slice(22, 26), 10);
      const to = parseInt(line.slice(33, 37), 10);
      for (let r = from; r <= to; r++) ss.set(r, 'E');
    }
  }

  return ss;
}

/* ── Orient ───────────────────────────────────────────────── */

/** Jacobi eigen-decomposition of a symmetric 3×3 matrix. */
function eigen3(m) {
  let a = m.map((row) => row.slice());
  let v = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];

  for (let sweep = 0; sweep < 64; sweep++) {
    const off = Math.abs(a[0][1]) + Math.abs(a[0][2]) + Math.abs(a[1][2]);
    if (off < 1e-12) break;

    for (const [p, q] of [
      [0, 1],
      [0, 2],
      [1, 2],
    ]) {
      if (Math.abs(a[p][q]) < 1e-15) continue;

      const theta = (a[q][q] - a[p][p]) / (2 * a[p][q]);
      const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
      const c = 1 / Math.sqrt(t * t + 1);
      const s = t * c;

      const rot = (mat) => {
        for (let k = 0; k < 3; k++) {
          const kp = mat[k][p];
          const kq = mat[k][q];
          mat[k][p] = c * kp - s * kq;
          mat[k][q] = s * kp + c * kq;
        }
      };

      rot(a);
      // Symmetric update of rows to match the column rotation above.
      for (let k = 0; k < 3; k++) {
        const pk = a[p][k];
        const qk = a[q][k];
        a[p][k] = c * pk - s * qk;
        a[q][k] = s * pk + c * qk;
      }
      rot(v);
    }
  }

  const values = [a[0][0], a[1][1], a[2][2]];
  const vectors = [0, 1, 2].map((i) => [v[0][i], v[1][i], v[2][i]]);

  return [0, 1, 2]
    .sort((i, j) => values[j] - values[i])
    .map((i) => ({ value: values[i], vector: vectors[i] }));
}

/**
 * Rotates the molecule so its longest dimension runs vertically, which stands
 * this elongated fibre upright instead of leaving it at an arbitrary angle.
 */
function orient(chains) {
  const all = chains.flat();
  const n = all.length;

  const mean = all.reduce(
    (acc, p) => ({ x: acc.x + p.x / n, y: acc.y + p.y / n, z: acc.z + p.z / n }),
    { x: 0, y: 0, z: 0 },
  );

  const cov = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (const p of all) {
    const d = [p.x - mean.x, p.y - mean.y, p.z - mean.z];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) cov[i][j] += (d[i] * d[j]) / n;
  }

  const [major, mid, minor] = eigen3(cov);
  // Longest axis → Y (vertical), next → X, shortest → Z (depth).
  const basis = [mid.vector, major.vector, minor.vector];

  const project = (p) => {
    const d = [p.x - mean.x, p.y - mean.y, p.z - mean.z];
    return basis.map((axis) => axis[0] * d[0] + axis[1] * d[1] + axis[2] * d[2]);
  };

  const rotated = chains.map((chain) =>
    chain.map((p) => ({ resSeq: p.resSeq, c: project(p) })),
  );

  // Uniform scale to the unit box, preserving aspect ratio.
  let extent = 0;
  for (const chain of rotated) {
    for (const p of chain) {
      extent = Math.max(extent, Math.abs(p.c[0]), Math.abs(p.c[1]), Math.abs(p.c[2]));
    }
  }

  return rotated.map((chain) =>
    chain.map((p) => ({
      resSeq: p.resSeq,
      c: p.c.map((v) => Math.round((v / extent) * 1000) / 1000),
    })),
  );
}

/* ── Build ────────────────────────────────────────────────── */

const assemblyText = readFileSync(ASSEMBLY, 'utf8');
const asymText = readFileSync(ASYM, 'utf8');

const chains = parseChains(assemblyText);
if (!chains.length) throw new Error('No Cα atoms parsed from the assembly file.');

const ssMap = parseSecondaryStructure(asymText);
const oriented = orient(chains);

const payload = {
  pdbId: '6CU2',
  title: 'N-truncated R2-type pyocin tail fiber',
  resolution: 2.58,
  chainCount: oriented.length,
  residueCount: oriented[0].length,
  // Secondary structure is identical across protomers, so store it once.
  ss: oriented[0].map((p) => ssMap.get(p.resSeq) ?? 'C').join(''),
  chains: oriented.map((chain) => chain.map((p) => p.c)),
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(payload));

const kb = (JSON.stringify(payload).length / 1024).toFixed(1);
console.log(
  `Wrote ${OUT}\n  ${payload.chainCount} chains x ${payload.residueCount} residues  (${kb} kB)\n  secondary structure: ${
    (payload.ss.match(/H/g) || []).length
  } helix, ${(payload.ss.match(/E/g) || []).length} strand, ${
    (payload.ss.match(/C/g) || []).length
  } coil`,
);
