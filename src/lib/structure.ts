/**
 * Shared geometry for the featured-structure render.
 *
 * The same projection runs at build time (to emit the static SVG that ships in
 * the HTML) and at runtime (to animate the canvas), so the two never disagree.
 */

export interface Trace {
  pdbId: string;
  title: string;
  resolution: number;
  chainCount: number;
  residueCount: number;
  ss: string;
  chains: number[][][];
}

export interface ViewBox {
  width: number;
  height: number;
}

/** Half-height the molecule occupies, as a fraction of the viewBox height. */
const FILL = 0.46;
/** Weak perspective — enough to read depth, not enough to distort. */
const PERSPECTIVE = 0.22;

export interface Projected {
  x: number;
  y: number;
  /** Rotated z in [-1, 1]; larger is nearer the viewer. */
  z: number;
}

/**
 * Rotates a point about the vertical axis and projects it into viewBox space.
 */
export function project(
  point: number[],
  cos: number,
  sin: number,
  view: ViewBox,
): Projected {
  const [x, y, z] = point as [number, number, number];

  const rx = x * cos + z * sin;
  const rz = z * cos - x * sin;

  const scale = view.height * FILL;
  const depth = 1 / (1 + rz * PERSPECTIVE);

  return {
    x: view.width / 2 + rx * scale * depth,
    y: view.height / 2 - y * scale * depth,
    z: rz,
  };
}

/** SVG path data for one chain at a given rotation, in degrees. */
export function chainPath(chain: number[][], angleDeg: number, view: ViewBox): string {
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  let d = '';
  for (let i = 0; i < chain.length; i++) {
    const p = project(chain[i], cos, sin, view);
    d += `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }
  return d;
}

/**
 * The five N→C spectrum stops, as CSS custom property names.
 * Kept in one place so the SVG gradient and the canvas agree.
 */
export const SPECTRUM_VARS = ['--spec-n', '--spec-1', '--spec-2', '--spec-3', '--spec-c'] as const;

/** Stroke weight multiplier per DSSP-style secondary structure code. */
export function ssWeight(code: string): number {
  if (code === 'H') return 1.55;
  if (code === 'E') return 1.3;
  return 0.85;
}
