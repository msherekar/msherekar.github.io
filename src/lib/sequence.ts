/**
 * The mature R2-type pyocin tail fiber sequence from PDB 6CU2, chain A.
 *
 * The expression construct's N-terminal His-tag and TEV site
 * (MHHHHHHSSGVDLGTENLYFQSN) are trimmed — what remains is the protein itself.
 */
export const TAIL_FIBER_SEQUENCE =
  'AGSFTKEADGELPGGVNLDSMVTSGWWSQSFTAQAASGANYPIVRAGLLHVYAASSNFIYQTYQAYDGESFYFRCRHSNTWFPWRRMWHGGDFNPSDYLLKSGFYWNALPGKPATFPPSAHNHDVGQLTSGILPLARGGVGSNTAAGARSTIGAGVPATASLGASGWWRDNDTGLIRQWGQVTCPADADASITFPIPFPTLCLGGYANQTSAFHPGTDASTGFRGATTTTAVIRNGYFAQAVLSWEAFGR';

/** Kyte-Doolittle hydropathy index, -4.5 (most hydrophilic) to 4.5 (most hydrophobic). */
const KYTE_DOOLITTLE: Record<string, number> = {
  A: 1.8, R: -4.5, N: -3.5, D: -3.5, C: 2.5,
  Q: -3.5, E: -3.5, G: -0.4, H: -3.2, I: 4.5,
  L: 3.8, K: -3.9, M: 1.9, F: 2.8, P: -1.6,
  S: -0.8, T: -0.7, W: -0.9, Y: -1.3, V: 4.2,
};

/**
 * Buckets a residue into one of five hydropathy bands.
 *
 * Band 0 is the most hydrophilic and band 4 the most hydrophobic, which maps
 * onto the same five spectrum stops the rest of the site uses — so the colour
 * of every letter is reporting real chemistry.
 */
export function hydropathyBand(residue: string): number {
  const value = KYTE_DOOLITTLE[residue.toUpperCase()];
  if (value === undefined) return 2;
  const normalised = (value + 4.5) / 9; // → [0, 1]
  return Math.min(4, Math.max(0, Math.floor(normalised * 5)));
}

/**
 * A slice of the sequence, repeated as needed to fill `length` characters.
 * Different offsets give each divider on the page a different stretch.
 */
export function sequenceSlice(length: number, offset = 0): string {
  const source = TAIL_FIBER_SEQUENCE;
  let out = '';
  for (let i = 0; i < length; i++) {
    out += source[(i + offset) % source.length];
  }
  return out;
}
