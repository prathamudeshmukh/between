import { BufferGeometry, Line, LineBasicMaterial, Vector3 } from 'three';
import { SCATTER_GAP_SCALE, SCATTER_WIDTH } from '../layout/pointLayouts';
import { PALETTE } from './palette';

const SAMPLES = 240;
const START_P = 3;

/** y = ln p, drawn in the (p, gap) scatter's coordinates. */
export class GrowthCurve {
  readonly object: Line;
  private readonly material: LineBasicMaterial;

  constructor(limit: number) {
    const points = Array.from({ length: SAMPLES }, (_, i) => {
      const p = START_P + ((limit - START_P) * i) / (SAMPLES - 1);
      return new Vector3((p / limit) * SCATTER_WIDTH, Math.log(p) * SCATTER_GAP_SCALE, 0.1);
    });
    this.material = new LineBasicMaterial({ color: PALETTE.curve, transparent: true, opacity: 0, depthWrite: false });
    this.object = new Line(new BufferGeometry().setFromPoints(points), this.material);
  }

  setOpacity(opacity: number): void {
    this.material.opacity = opacity;
    this.object.visible = opacity > 0.001;
  }
}
