import { Color } from 'three';

/** Two cool hues for the p ≡ 1 / 5 (mod 6) families; amber is reserved for records and callouts. */
export const PALETTE = {
  background: '#060912',
  familyOne: '#62d0ff',
  familyFive: '#9d8cff',
  neutral: '#c9d2e6',
  record: '#ffb347',
  gapLow: '#1d3f8f',
  gapHigh: '#f2f7ff',
  coil: '#5f7bb5',
  curve: '#e8edf8',
} as const;

export function colorUniforms() {
  return {
    uFamilyOne: { value: new Color(PALETTE.familyOne) },
    uFamilyFive: { value: new Color(PALETTE.familyFive) },
    uNeutral: { value: new Color(PALETTE.neutral) },
    uRecord: { value: new Color(PALETTE.record) },
    uGapLow: { value: new Color(PALETTE.gapLow) },
    uGapHigh: { value: new Color(PALETTE.gapHigh) },
  };
}

/** 0 for 2 and 3, 1 for p ≡ 1 (mod 6), 2 for p ≡ 5 (mod 6). */
export function familyOf(prime: number): number {
  const residue = prime % 6;
  if (residue === 1) return 1;
  if (residue === 5) return 2;
  return 0;
}
