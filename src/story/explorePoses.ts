import { helixRadius } from '../layout/barLayouts';
import type { CameraPose } from './cameraPath';
import { POSE, spinFarPose } from './sceneState';

export type ExploreView = 'skyline' | 'helix' | 'scatter' | 'polar';
export const HELIX_MODULI = [6, 30, 210] as const;
export type HelixModulus = (typeof HELIX_MODULI)[number];

const HELIX_DISTANCE_BASE = 60;
const HELIX_DISTANCE_PER_RADIUS = 6;

export function explorePose(settings: { view: ExploreView; modulus: number }, limit: number): CameraPose {
  switch (settings.view) {
    case 'skyline':
      return POSE.skyline;
    case 'scatter':
      return POSE.scatter;
    case 'polar':
      return spinFarPose(limit);
    case 'helix': {
      const radius = helixRadius(settings.modulus);
      return { ...POSE.coil, target: [radius * 8, 0, 0], distance: HELIX_DISTANCE_BASE + radius * HELIX_DISTANCE_PER_RADIUS };
    }
  }
}
