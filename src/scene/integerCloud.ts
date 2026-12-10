import { BufferAttribute, BufferGeometry, Points, PointsMaterial } from 'three';
import { wrapAngle } from '../layout/angle';
import { toWorld } from '../layout/toWorld';

const INTEGER_COUNT = 30_000;
const DOT_PX = 2;
const DOT_COLOR = '#7d8db5';
const MAX_OPACITY = 0.6;

/** Every integer at (r = n, θ = n): the spiral families the primes pick from. */
export class IntegerCloud {
  readonly object: Points;
  private readonly material: PointsMaterial;

  constructor() {
    const positions = new Float32Array(INTEGER_COUNT * 3);
    for (let n = 1; n <= INTEGER_COUNT; n++) positions.set(toWorld(0, wrapAngle(n), n), (n - 1) * 3);
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    this.material = new PointsMaterial({ size: DOT_PX, sizeAttenuation: false, color: DOT_COLOR, transparent: true, opacity: 0, depthWrite: false });
    this.object = new Points(geometry, this.material);
    this.object.frustumCulled = false;
  }

  setOpacity(opacity: number): void {
    this.material.opacity = opacity * MAX_OPACITY;
    this.object.visible = opacity > 0.001;
  }
}
