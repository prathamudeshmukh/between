import { BufferAttribute, BufferGeometry, Group, Line, LineBasicMaterial } from 'three';
import { isCoprime, spiralArm } from '../layout/spiralGuides';

const SAMPLES_PER_STEP = 6;
const OPEN_ARM = { color: '#dfe8ff', opacity: 0.32 } as const;
const CLOSED_ARM = { color: '#55617f', opacity: 0.18 } as const;

/** Every residue class mod m drawn as its spiral arm; arms that can hold primes are brighter. */
export class SpiralGuides {
  readonly object = new Group();
  private readonly open = new LineBasicMaterial({ color: OPEN_ARM.color, transparent: true, depthWrite: false });
  private readonly closed = new LineBasicMaterial({ color: CLOSED_ARM.color, transparent: true, depthWrite: false });

  constructor(modulus: number, maxRadius: number) {
    for (let residue = 0; residue < modulus; residue++) {
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new BufferAttribute(spiralArm({ residue, modulus, maxRadius, samplesPerStep: SAMPLES_PER_STEP }), 3));
      const line = new Line(geometry, isCoprime(residue, modulus) ? this.open : this.closed);
      line.frustumCulled = false;
      this.object.add(line);
    }
    this.setOpacity(0);
  }

  setOpacity(opacity: number): void {
    this.open.opacity = OPEN_ARM.opacity * opacity;
    this.closed.opacity = CLOSED_ARM.opacity * opacity;
    this.object.visible = opacity > 0.001;
  }
}
